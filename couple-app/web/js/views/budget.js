import { glyph, tile, avatar, $, esc, state, name, other, ini, db, sb, notify, toast, blip, win, checkLevelUp, sheet, chip, chipVal, confirmTap, euro, today, fmtDay, balance, goalSaved, startOfMonth, emit } from "../core.js";

const CATS = ["Resto", "Courses", "Sorties", "Voyage", "Maison", "Transport", "Cadeaux", "Autre"];
let showAll = false;

const GG = [["#FF375F", "#BF5AF2", "#0A84FF"], ["#FF9F0A", "#FF375F", "#BF5AF2"], ["#30D158", "#64D2FF", "#0A84FF"], ["#5E5CE6", "#BF5AF2", "#FF375F"], ["#FFD60A", "#FF9F0A", "#FF453A"]];
const gcol = (g) => GG[[...String(g.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % GG.length];
const DAY = 864e5;
const featured = (goals) => {
  const pick = localStorage.getItem("nous-goal");
  return goals.find((g) => g.id === pick) || [...goals].sort((a, b) => (goalSaved(a.id) >= a.target) - (goalSaved(b.id) >= b.target) || (a.deadline || "9999").localeCompare(b.deadline || "9999"))[0];
};

// Anneau façon Activité, avec dégradé
function ring(p, [a, b, c], id) {
  const r = 52, L = 2 * Math.PI * r, v = Math.min(p, 100) / 100;
  return `<svg class="pring" viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
    <circle cx="64" cy="64" r="${r}" fill="none" stroke="#ffffff1f" stroke-width="14"/>
    <circle cx="64" cy="64" r="${r}" fill="none" stroke="url(#${id})" stroke-width="14" stroke-linecap="round" stroke-dasharray="${L * v} ${L}" transform="rotate(-90 64 64)"/></svg>`;
}

// Courbe d'épargne cumulée, façon Apple Card Épargne
function curve(g) {
  const cs = state.goal_contribs.filter((c) => c.goal_id === g.id).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  if (cs.length < 2) return "";
  let acc = 0; const pts = cs.map((c) => [new Date(c.created_at).getTime(), (acc += Number(c.amount))]);
  const t0 = pts[0][0], t1 = Math.max(pts.at(-1)[0], t0 + DAY), top = Math.max(Number(g.target), acc);
  const xy = pts.map(([t, v]) => [((t - t0) / (t1 - t0)) * 300, 64 - (v / top) * 60]);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
  return `<svg class="curve" viewBox="0 0 300 66" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cv${g.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="${line}L300 ${xy.at(-1)[1].toFixed(1)}L300 66L0 66Z" fill="url(#cv${g.id})"/><path d="${line}L300 ${xy.at(-1)[1].toFixed(1)}" fill="none" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}

function hero(g) {
  const s = goalSaved(g.id), T = Number(g.target), p = (s / T) * 100, rest = Math.max(0, T - s), col = gcol(g);
  const by = (k) => state.goal_contribs.filter((c) => c.goal_id === g.id && c.by_slot === k).reduce((a, c) => a + Number(c.amount), 0);
  const bc = by("c"), bg = by("g"), tot = bc + bg || 1;
  const days = g.deadline ? Math.ceil((new Date(g.deadline + "T12:00") - Date.now()) / DAY) : null;
  let tip;
  if (p >= 100) tip = `<b>Objectif atteint.</b> Il ne reste plus qu’à en profiter.`;
  else if (days != null && days > 0) { const w = Math.max(1, Math.ceil(days / 7)); tip = `<b>${euro(Math.ceil(rest / w / 2))} chacun par semaine</b> et vous y êtes le ${fmtDay(g.deadline, { day: "numeric", month: "long" })}.`; }
  else if (days != null) tip = `<b>L’échéance est passée.</b> Encore ${euro(rest)} à réunir.`;
  else tip = `<b>Encore ${euro(rest)}</b> à réunir. Ajoutez une date pour avoir un rythme conseillé.`;
  const steps = [25, 50, 75, 100].map((m) => `<span class="${p >= m ? "on" : ""}">${m === 100 ? "🎉" : m + " %"}</span>`).join("");
  return `<section class="pj" style="--a:${col[0]};--b:${col[1]};--c:${col[2]}">
    <div class="pj-top"><span class="pe">Notre projet</span>${days != null && p < 100 ? `<span class="cd">${days > 0 ? `J-${days}` : "Échéance"}</span>` : ""}</div>
    <h2 class="pj-t">${esc(g.title)}</h2>${g.note ? `<p class="pj-n">${esc(g.note)}</p>` : ""}
    <div class="pj-m">${ring(p, col, "rg" + g.id)}<div class="pj-pc"><b>${Math.min(100, Math.round(p))}<small>%</small></b></div>
      <div class="pj-v"><span>Épargné</span><b>${euro(s)}</b><span>sur ${euro(T)}</span></div></div>
    ${curve(g)}
    <div class="split" role="img" aria-label="${esc(name("c"))} ${euro(bc)}, ${esc(name("g"))} ${euro(bg)}"><i style="flex:${bc / tot || 0.0001}"></i><i style="flex:${bg / tot || 0.0001}"></i></div>
    <div class="splitl"><span><i></i>${esc(name("c"))} ${euro(bc)}</span><span><i></i>${esc(name("g"))} ${euro(bg)}</span></div>
    <div class="miles">${steps}</div>
    <p class="tip">${tip}</p>
    ${p < 100 ? `<div class="quick">${[10, 20, 50].map((a) => `<button class="qa" data-a="quick" data-id="${g.id}" data-v="${a}">+${a} €</button>`).join("")}<button class="qa" data-a="contrib" data-id="${g.id}">Autre</button></div>`
      : `<div class="quick"><button class="qa" data-a="gdel" data-id="${g.id}">Archiver le projet</button></div>`}
  </section>`;
}

export function render(root) {
  const bal = balance(), m0 = startOfMonth();
  const month = state.expenses.filter((e) => e.split !== "settle" && new Date(e.day) >= m0);
  const total = month.reduce((s, e) => s + Number(e.amount), 0);
  const byCat = CATS.map((c) => [c, month.filter((e) => e.category === c).reduce((s, e) => s + Number(e.amount), 0)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const debtor = bal > 0 ? "g" : "c", creditor = other(debtor);
  const goals = state.goals.filter((g) => !g.archived);
  const main = featured(goals), others = goals.filter((g) => g !== main);
  const list = showAll ? state.expenses : state.expenses.slice(0, 15);

  const CI = { Resto: ["#FF9F0A", "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1-3 4-3 7h3"], Courses: ["#30D158", "M4 5h2l2 11h10l2-8H7"], Sorties: ["#BF5AF2", "M4 8h16v11H4zM4 8l3-4M10 8l3-4M16 8l3-4"],
    Voyage: ["#0A84FF", "M2 16l20-8-8 12-2-5z"], Maison: ["#FFD60A", "M4 11l8-7 8 7v9H4z"], Transport: ["#64D2FF", "M6 4h12v12H6zM6 12h12M8 20l1-4M16 20l-1-4"], Cadeaux: ["#FF375F", "M4 10h16v10H4zM2 7h20v3H2zM12 7v13"], Autre: ["#8E8E93", "M5 12h.01M12 12h.01M19 12h.01"] };
  const cc = (c) => (CI[c] || CI.Autre)[0];
  const ci = (c) => { const [col, d] = CI[c] || CI.Autre; return glyph(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`, col); };
  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Budget</h1>${avatar()}</div>

    ${main ? hero(main) : `<section class="pj empty-pj" style="--a:#FF375F;--b:#BF5AF2;--c:#0A84FF"><span class="pe">Notre projet</span><h2 class="pj-t">Un rêve à deux ?</h2><p class="pj-n">Un voyage, un canapé, un week-end… Fixez un montant, épargnez ensemble et suivez votre anneau se remplir.</p><div class="quick"><button class="qa" data-a="goal">Créer notre projet</button></div></section>`}

    ${others.length ? `<h2>Autres projets <a href="#" data-a="goal">Nouveau</a></h2>
    <div class="wallet">${others.map((g) => { const s = goalSaved(g.id), p = Math.min(100, (s / g.target) * 100), c = gcol(g);
      return `<button class="wcard" data-a="feature" data-id="${g.id}" style="--a:${c[0]};--b:${c[1]};--c:${c[2]}"><span class="wt">${esc(g.title)}</span><span class="wp">${p >= 100 ? "Financé" : Math.round(p) + " %"}</span><span class="wb"><i style="width:${p}%"></i></span><span class="wv">${euro(s)} sur ${euro(g.target)}</span></button>`; }).join("")}
</div>` : main ? `<button class="btn g" data-a="goal" style="width:100%;margin-top:14px">Nouveau projet</button>` : ""}

    <h2>Ce mois-ci</h2>
    <div class="spend"><div class="sh"><b>${euro(total)}</b><span>${month.length} dépense${month.length > 1 ? "s" : ""}</span></div>
      ${byCat.length ? `<div class="sbar">${byCat.map(([c, v]) => `<i style="flex:${v};background:${cc(c)}"></i>`).join("")}</div>
      <div class="sleg">${byCat.map(([c, v]) => `<span><i style="background:${cc(c)}"></i>${c}<b>${euro(v)}</b></span>`).join("")}</div>` : `<p class="sub2">Aucune dépense ce mois-ci.</p>`}</div>

    <div class="cash${Math.abs(bal) < 0.01 ? " ok" : ""}">
      <span class="cash-i">${Math.abs(bal) < 0.01 ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>` : "€"}</span>
      <span class="at"><b>${Math.abs(bal) < 0.01 ? "Entre nous, tout est réglé" : euro(Math.abs(bal))}</b><span>${Math.abs(bal) < 0.01 ? "Personne ne doit rien à personne." : `${esc(name(debtor))} doit à ${esc(name(creditor))}`}</span></span>
      ${Math.abs(bal) < 0.01 ? "" : `<button class="get" data-a="settle">Régler</button>`}</div>

    <h2>Dépenses</h2>
    ${list.length ? `<div class="lst">${list.map((e) => `<div class="ar">${ci(e.split === "settle" ? "Autre" : e.category)}
      <span class="at"><b>${esc(e.label)}</b><span>${esc(name(e.paid_by))} · ${fmtDay(e.day)} · ${e.split === "half" ? "50/50" : e.split === "settle" ? "remboursement" : "pour " + esc(name(other(e.paid_by)))}</span></span>
      <span class="amtc"><span class="amt">${euro(e.amount)}</span><button class="del" data-a="edel" data-id="${e.id}">Supprimer</button></span></div>`).join("")}</div>` : `<div class="empty">Ajoutez votre première dépense partagée.</div>`}
    ${!showAll && state.expenses.length > 15 ? `<button class="btn g" data-a="all" style="width:100%;margin-top:10px">Tout afficher (${state.expenses.length})</button>` : ""}
    ${main ? `<button class="btn g" data-a="gdel" data-id="${main.id}" style="width:100%;margin-top:22px;color:var(--mute)">${goalSaved(main.id) >= main.target ? "Archiver" : "Retirer"} « ${esc(main.title)} »</button>` : ""}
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
    if (A === "feature") { localStorage.setItem("nous-goal", b.dataset.id); blip("tick"); render(root); root.querySelector(".pj")?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (A === "quick") {
      const g = state.goals.find((x) => x.id === b.dataset.id);
      if (!confirmTap(b, `Ajouter ${b.dataset.v} € ?`)) return;
      await addContrib(g, Number(b.dataset.v));
    }
    if (A === "settle") {
      const bal = balance(), debtor = bal > 0 ? "g" : "c";
      if (!confirmTap(b, `Confirmer : ${name(debtor)} a remboursé ${euro(Math.abs(bal))}`)) return;
      await db(sb.from("expenses").insert({ label: "Remboursement", amount: Math.abs(bal).toFixed(2), paid_by: debtor, category: "Autre", split: "settle", day: today() }));
      blip("pay"); toast("Comptes remis à zéro");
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
    blip("pay"); toast("Dépense ajoutée"); location.hash = "budget"; emit();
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
    await addContrib(g, a);
  });
}

async function addContrib(g, a) {
  const was = goalSaved(g.id), T = Number(g.target);
  await db(sb.from("goal_contribs").insert({ goal_id: g.id, amount: a.toFixed(2) }));
  const crossed = [50, 75].find((m) => was < (T * m) / 100 && was + a >= (T * m) / 100);
  if (was < T && was + a >= T) {
    const before = win("Projet financé", g.title, 5);
    notify("Projet financé", `${g.title} : ${euro(T)} réunis`, "/#budget");
    checkLevelUp(before);
  } else if (crossed) { blip(); toast(`${crossed} % de « ${g.title} » ✨`); notify("Notre projet avance", `${g.title} : ${crossed} % atteints`, "/#budget"); }
  else { blip("pay"); toast(`+${euro(a)} pour « ${g.title} »`); }
}
