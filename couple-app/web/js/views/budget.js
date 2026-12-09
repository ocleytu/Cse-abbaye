import { glyph, tile, avatar, $, esc, state, name, other, ini, db, sb, notify, toast, blip, win, checkLevelUp, sheet, chip, chipVal, confirmTap, euro, today, fmtDay, balance, goalSaved, startOfMonth, emit } from "../core.js";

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

  const CI = { Resto: ["#FF9F0A", "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1-3 4-3 7h3"], Courses: ["#30D158", "M4 5h2l2 11h10l2-8H7"], Sorties: ["#BF5AF2", "M4 8h16v11H4zM4 8l3-4M10 8l3-4M16 8l3-4"],
    Voyage: ["#0A84FF", "M2 16l20-8-8 12-2-5z"], Maison: ["#FF9F0A", "M4 11l8-7 8 7v9H4z"], Transport: ["#64D2FF", "M6 4h12v12H6zM6 12h12M8 20l1-4M16 20l-1-4"], Cadeaux: ["#FF375F", "M4 10h16v10H4zM2 7h20v3H2zM12 7v13"], Autre: ["#8E8E93", "M5 12h.01M12 12h.01M19 12h.01"] };
  const ci = (c) => { const [col, d] = CI[c] || CI.Autre; return glyph(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`, col); };
  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Budget</h1>${avatar()}</div>
    <div class="promo" style="background:linear-gradient(135deg,#30D158,#0A84FF)">
      <span class="pe">Solde entre nous</span>
      ${Math.abs(bal) < 0.01 ? `<span class="pt">Tout est réglé</span><span class="ps">Personne ne doit rien à personne.</span>`
        : `<span class="pt big2">${euro(Math.abs(bal))}</span><span class="ps">${esc(name(debtor))} doit à ${esc(name(creditor))}</span><button class="get lt" data-a="settle">Marquer comme réglé</button>`}
    </div>

    <div class="stats"><div><span>Ce mois-ci</span><b>${euro(total)}</b></div><div><span>Dépenses</span><b>${month.length}</b></div><div><span>Projets</span><b>${goals.length}</b></div></div>

    <h2>Nos projets <a href="#" data-a="goal">Nouveau</a></h2>
    ${goals.length ? `<div class="shelf${goals.length === 1 ? " one" : ""}">${goals.map((g) => { const s = goalSaved(g.id), p = Math.min(100, (s / g.target) * 100);
      return `<div class="col"><div class="gcard">
        <div class="qh">${tile("libre")}<div class="qhead"><div class="qt">${esc(g.title)}</div><div class="qs">${g.note ? esc(g.note) : g.deadline ? "Pour " + fmtDay(g.deadline, { month: "long", year: "numeric" }) : "Projet commun"}</div></div><span class="band">${p >= 100 ? "Financé" : Math.round(p) + " %"}</span></div>
        <div class="prog"><i style="width:${p}%"></i></div>
        <div class="row"><b>${euro(s)} <span class="sub2">sur ${euro(g.target)}</span></b><span class="phr"><button class="get" data-a="gdel" data-id="${g.id}" style="min-width:0;color:var(--mute)">${p >= 100 ? "Archiver" : "Retirer"}</button><button class="get" data-a="contrib" data-id="${g.id}">Épargner</button></span></div></div></div>`; }).join("")}</div>`
      : `<div class="empty">Un voyage, un canapé, un week-end… Créez votre premier projet et financez-le ensemble.</div>`}

    <h2>Par catégorie</h2>
    ${byCat.length ? `<div class="lst">${byCat.map(([c, v]) => `<div class="ar">${ci(c)}<span class="at"><b>${c}</b><span class="tr"><i style="width:${(v / max) * 100}%;background:${(CI[c] || CI.Autre)[0]}"></i></span></span><span class="amt">${euro(v)}</span></div>`).join("")}</div>` : `<div class="empty">Aucune dépense ce mois-ci.</div>`}

    <h2>Dépenses</h2>
    ${list.length ? `<div class="lst">${list.map((e) => `<div class="ar">${ci(e.split === "settle" ? "Autre" : e.category)}
      <span class="at"><b>${esc(e.label)}</b><span>${esc(name(e.paid_by))} · ${fmtDay(e.day)} · ${e.split === "half" ? "50/50" : e.split === "settle" ? "remboursement" : "pour " + esc(name(other(e.paid_by)))}</span></span>
      <span class="amtc"><span class="amt">${euro(e.amount)}</span><button class="del" data-a="edel" data-id="${e.id}">Supprimer</button></span></div>`).join("")}</div>` : `<div class="empty">Ajoutez votre première dépense partagée.</div>`}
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
    <div class="ttl">Nouveau projet</div>
    <label><span class="lbl">Objectif</span><input name="title" required maxlength="60" placeholder="Week-end à Lisbonne"></label>
    <div class="two"><label><span class="lbl">Montant visé (€)</span><input name="target" inputmode="decimal" required placeholder="800"></label>
      <label><span class="lbl">Pour quand ?</span><input name="deadline" type="date"></label></div>
    <label><span class="lbl">Le plan</span><textarea name="note" maxlength="200" placeholder="Billets, hôtel, et un bon resto"></textarea></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Créer le projet</button></div>`,
  async (f) => {
    const target = Number(f.target.value.replace(/\s/g, "").replace(",", "."));
    if (!f.title.value.trim() || !(target > 0)) { $("#ferr", f).textContent = "Indique un objectif et un montant."; return false; }
    await db(sb.from("goals").insert({ title: f.title.value.trim(), target: target.toFixed(2), deadline: f.deadline.value || null, note: f.note.value.trim() || null }));
    blip(); toast("Projet créé");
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
      const before = win("Projet financé", g.title, 5);
      notify("Projet financé", `${g.title} : ${euro(g.target)} réunis`, "/#budget");
      checkLevelUp(before);
    } else { blip(); toast(`+${euro(a)} pour « ${g.title} »`); }
  });
}
