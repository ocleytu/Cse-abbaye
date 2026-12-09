import { $, esc, state, name, other, ini, db, sb, notify, toast, blip, win, checkLevelUp, sheet, chip, chipVal, confirmTap, euro, today, fmtDay, balance, goalSaved, startOfMonth, emit } from "../core.js";

const CATS = ["Resto", "Courses", "Sorties", "Voyage", "Maison", "Transport", "Cadeaux", "Autre"];
let showAll = false;

export function render(root) {
  const bal = balance(), m0 = startOfMonth();
  const month = state.expenses.filter((e) => e.split !== "settle" && new Date(e.day) >= m0);
  const total = month.reduce((s, e) => s + Number(e.amount), 0);
  const byCat = CATS.map((c) => [c, month.filter((e) => e.category === c).reduce((s, e) => s + Number(e.amount), 0)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const max = byCat[0]?.[1] || 1;
  const debtor = bal > 0 ? "g" : "c", creditor = other(debtor);
  const goals = state.goals.filter((g) => !g.archived);
  const list = showAll ? state.expenses : state.expenses.slice(0, 15);

  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Budget</h1></div>
    <div class="card" style="background:linear-gradient(120deg,#3a1460,#1b1838 70%)">
      <div class="lbl">Solde entre nous</div>
      ${Math.abs(bal) < 0.01 ? `<div class="big pos">Tout est réglé</div><div class="sub2">Personne ne doit rien à personne.</div>`
        : `<div class="big ${state.me === debtor ? "neg" : "pos"}">${euro(Math.abs(bal))}</div><div class="sub2">${esc(name(debtor))} doit à ${esc(name(creditor))}</div>
           <div class="acts"><button class="btn t" data-a="settle">Marquer comme réglé</button></div>`}
    </div>

    <h2>Gros coups à financer <a href="#" data-a="goal">+ Nouveau</a></h2>
    ${goals.length ? goals.map((g) => { const s = goalSaved(g.id), p = Math.min(100, (s / g.target) * 100);
      return `<div class="goal" style="margin-bottom:12px"><span class="band">${p >= 100 ? "Financé" : "Gros coup"}</span>
        <div class="qt">${esc(g.title)}</div>${g.note ? `<div class="sub2">${esc(g.note)}</div>` : ""}
        <div class="prog"><i style="width:${p}%"></i></div>
        <div class="row"><b>${euro(s)} <span class="sub2">sur ${euro(g.target)}</span></b><span class="xpb">${Math.round(p)} %${g.deadline ? " · " + fmtDay(g.deadline, { month: "short", year: "numeric" }) : ""}</span></div>
        <div class="acts"><button class="btn o" data-a="contrib" data-id="${g.id}">Mettre de côté</button><button class="btn g" data-a="gdel" data-id="${g.id}">${p >= 100 ? "Archiver" : "Supprimer"}</button></div></div>`; }).join("")
      : `<div class="empty">Un voyage, un canapé, un week-end… Créez votre premier gros coup et financez-le ensemble.</div>`}

    <h2>Ce mois-ci <span class="lbl">${euro(total)}</span></h2>
    ${byCat.length ? `<div class="card bars">${byCat.map(([c, v]) => `<div class="b"><span>${c}</span><span class="tr"><i style="width:${(v / max) * 100}%"></i></span><span>${euro(v)}</span></div>`).join("")}</div>` : `<div class="empty">Aucune dépense ce mois-ci.</div>`}

    <h2>Dépenses</h2>
    <div class="list">${list.map((e) => `<div class="item"><span class="av ${e.paid_by === "g" ? "g" : ""}" style="width:40px;height:40px">${ini(e.paid_by)}</span>
      <div><div class="t">${esc(e.label)}</div><div class="s">${e.split === "settle" ? "Remboursement" : esc(e.category)} · ${fmtDay(e.day)} · ${e.split === "half" ? "50/50" : e.split === "settle" ? `${esc(name(e.paid_by))} → ${esc(name(other(e.paid_by)))}` : "pour " + esc(name(other(e.paid_by)))}</div></div>
      <div><div class="amt">${euro(e.amount)}</div><button class="del" data-a="edel" data-id="${e.id}">Supprimer</button></div></div>`).join("") || `<div class="empty">Ajoutez votre première dépense partagée.</div>`}</div>
    ${!showAll && state.expenses.length > 15 ? `<button class="btn g" data-a="all" style="width:100%;margin-top:10px">Tout afficher (${state.expenses.length})</button>` : ""}
  </div>`;
}

export function bind(root) {
  root.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-a]");
    if (!b) return;
    ev.preventDefault();
    const A = b.dataset.a;
    if (A === "all") { showAll = true; render(root); }
    if (A === "goal") newGoal();
    if (A === "contrib") contrib(state.goals.find((g) => g.id === b.dataset.id));
    if (A === "settle") {
      const bal = balance(), debtor = bal > 0 ? "g" : "c";
      if (!confirmTap(b, `Confirmer : ${name(debtor)} a remboursé ${euro(Math.abs(bal))}`)) return;
      await db(sb.from("expenses").insert({ label: "Remboursement", amount: Math.abs(bal).toFixed(2), paid_by: debtor, category: "Autre", split: "settle", day: today() }));
      blip(); toast("Comptes remis à zéro");
    }
    if (A === "edel") { if (!confirmTap(b, "Confirmer")) return; await db(sb.from("expenses").delete().eq("id", b.dataset.id)); }
    if (A === "gdel") {
      const g = state.goals.find((x) => x.id === b.dataset.id);
      if (!confirmTap(b, "Confirmer")) return;
      if (goalSaved(g.id) >= g.target) await db(sb.from("goals").update({ archived: true }).eq("id", g.id));
      else await db(sb.from("goals").delete().eq("id", g.id));
    }
  });
}

export function newExpense() {
  sheet(`
    <div class="ttl">Nouvelle dépense</div>
    <div class="two"><label><span class="lbl">Libellé</span><input name="label" required maxlength="60" placeholder="Courses du week-end"></label>
      <label><span class="lbl">Montant (€)</span><input name="amount" inputmode="decimal" required placeholder="42,50"></label></div>
    <div><div class="lbl" style="margin-bottom:6px">Payé par</div><div class="chips">${chip("by", "c", name("c"), state.me === "c")}${chip("by", "g", name("g"), state.me === "g")}</div></div>
    <div><div class="lbl" style="margin-bottom:6px">Partage</div><div class="chips">${chip("split", "half", "Moitié-moitié", true)}${chip("split", "other", "Entièrement pour l’autre", false)}</div></div>
    <div><div class="lbl" style="margin-bottom:6px">Catégorie</div><div class="chips">${CATS.map((c, i) => chip("cat", c, c, i === 0)).join("")}</div></div>
    <label><span class="lbl">Date</span><input name="day" type="date" value="${today()}"></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Ajouter</button></div>`,
  async (f) => {
    const amount = Number(f.amount.value.replace(/\s/g, "").replace(",", "."));
    const label = f.label.value.trim();
    if (!label || !(amount > 0)) { $("#ferr", f).textContent = "Indique un libellé et un montant valide."; return false; }
    await db(sb.from("expenses").insert({ label, amount: amount.toFixed(2), paid_by: chipVal(f, "by"), split: chipVal(f, "split"), category: chipVal(f, "cat"), day: f.day.value || today() }));
    blip(); toast("Dépense ajoutée"); location.hash = "budget"; emit();
  });
}

function newGoal() {
  sheet(`
    <div class="ttl">Nouveau gros coup</div>
    <label><span class="lbl">Objectif</span><input name="title" required maxlength="60" placeholder="Week-end à Lisbonne"></label>
    <div class="two"><label><span class="lbl">Montant visé (€)</span><input name="target" inputmode="decimal" required placeholder="800"></label>
      <label><span class="lbl">Pour quand ?</span><input name="deadline" type="date"></label></div>
    <label><span class="lbl">Le plan</span><textarea name="note" maxlength="200" placeholder="Billets, hôtel, et un bon resto"></textarea></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Lancer le coup</button></div>`,
  async (f) => {
    const target = Number(f.target.value.replace(/\s/g, "").replace(",", "."));
    if (!f.title.value.trim() || !(target > 0)) { $("#ferr", f).textContent = "Indique un objectif et un montant."; return false; }
    await db(sb.from("goals").insert({ title: f.title.value.trim(), target: target.toFixed(2), deadline: f.deadline.value || null, note: f.note.value.trim() || null }));
    blip(); toast("Gros coup lancé");
  });
}

function contrib(g) {
  sheet(`
    <div class="ttl">Mettre de côté</div><div class="sub2">${esc(g.title)} · ${euro(goalSaved(g.id))} sur ${euro(g.target)}</div>
    <label><span class="lbl">Montant (€)</span><input name="amount" inputmode="decimal" required placeholder="50"></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn o">Ajouter</button></div>`,
  async (f) => {
    const a = Number(f.amount.value.replace(/\s/g, "").replace(",", "."));
    if (!(a > 0)) { $("#ferr", f).textContent = "Montant invalide."; return false; }
    const was = goalSaved(g.id);
    await db(sb.from("goal_contribs").insert({ goal_id: g.id, amount: a.toFixed(2) }));
    if (was < g.target && was + a >= g.target) {
      const before = win("Coup financé", g.title, 5);
      notify("Gros coup financé", `${g.title} : ${euro(g.target)} réunis`, "/#budget");
      checkLevelUp(before);
    } else { blip(); toast(`+${euro(a)} pour « ${g.title} »`); }
  });
}
