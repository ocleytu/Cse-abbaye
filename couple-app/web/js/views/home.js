import { STAGES, stageInfo, sb, db, toast, GRAD, tile, avatar, esc, state, name, CATS, dayCount, levelInfo, questScore, startOfWeek, fmtTime, relDays, balance, euro } from "../core.js";
import { newQuest } from "./missions.js";
import { nextOccurrence } from "./agenda.js";
import { pushState } from "../push.js";

const WEEK_GOAL = 5; // missions par semaine pour fermer son anneau
const PITCH = {
  resto: "Une table à tester, une note sur 5", salle: "On s’entraîne à deux", cine: "Un film, un plaid, nous",
  abbaye: "Petites quêtes au travail", apero: "Champagne ou gin ?", intime: "Rien que nous deux", libre: "Tout ce qui fait plaisir",
};

function rings(list) {
  const R = [44, 33, 22];
  return `<svg class="rings" viewBox="0 0 100 100" aria-hidden="true">${list.map(([p, col], i) => {
    const r = R[i], c = 2 * Math.PI * r, v = Math.min(p, 1) * c;
    return `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="9"/>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${v.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/>`;
  }).join("")}</svg>`;
}

// ligne façon App Store : icône, titre, sous-titre, bouton capsule
const row = (q) => {
  const from = q.auto ? "Défi de la semaine" : q.to_slot === "both" ? "À deux" : q.from_slot === state.me ? "Pour " + name(q.to_slot) : "De " + name(q.from_slot);
  const cta = { new: "Accepter", accepted: "Accomplir", done: "Valider" }[q.status] || "Voir";
  return `<a class="ar" href="#missions">${tile(q.category)}<span class="at"><b>${esc(q.title)}</b><span>${esc(from)} · ${esc((CATS[q.category] || CATS.libre).l)}</span></span><span class="get">${cta}</span></a>`;
};
const shelf = (list) => {
  const cols = []; for (let i = 0; i < list.length; i += 3) cols.push(list.slice(i, i + 3));
  return `<div class="shelf">${cols.map((c) => `<div class="col">${c.map(row).join("")}</div>`).join("")}</div>`;
};

// carte « Notre parcours » : étape actuelle, prochaine étape, récompense à utiliser
export function parcours(lv) {
  const st = stageInfo(lv.L), used = new Set(state.rewards.map((r) => r.stage));
  const ready = STAGES.filter(([l, , r]) => r && lv.L >= l && !used.has(l));
  let left = 0; if (st.next) { left = lv.need - lv.cur; for (let L = lv.L + 1; L < st.next[0]; L++) left += 200 + 50 * (L - 1); }
  const from = st.cur[0], to = st.next ? st.next[0] : from, pct = st.next ? ((lv.L - from) + lv.cur / lv.need) / (to - from) * 100 : 100;
  return `${ready.map(([l, t, r]) => `<div class="promo reward" style="background:linear-gradient(135deg,#FFD60A,#FF9F0A)">
      <span class="pe">Récompense débloquée · ${esc(t)}</span><span class="pt">${esc(r)}</span>
      <button class="get lt" data-redeem="${l}">Utiliser le bon</button></div>`).join("")}
    <h2>Notre parcours <a href="#profil">Voir tout</a></h2>
    <a class="path" href="#profil">
      <div class="pst">${STAGES.map(([l, t], i) => `<i class="${i < st.idx ? "ok" : i === st.idx ? "now" : ""}${l === 20 ? " ring" : ""}" title="${esc(t)}"></i>`).join("")}</div>
      <div class="pnow"><span>Étape actuelle</span><b>${esc(st.cur[1])}</b></div>
      ${st.next ? `<div class="pbar"><i style="width:${Math.min(100, pct)}%"></i></div>
      <div class="pnext">Prochaine étape : <b>${esc(st.next[1])}</b> · niveau ${st.next[0]} · encore ${left} pts</div>`
      : `<div class="pnext">Vous êtes allés jusqu’au bout. Félicitations aux mariés.</div>`}
    </a>`;
}
export async function redeem(stage) {
  await db(sb.from("rewards").insert({ stage, redeemed_by: state.me }));
  toast("Bon utilisé. Profitez-en !");
}

export function render(root) {
  const lv = levelInfo(), wk = startOfWeek();
  const c = questScore("c", wk), g = questScore("g", wk);
  const defi = state.quests.find((q) => q.auto && q.to_slot === state.me && q.status !== "validated");
  const mine = state.quests.filter((q) => q !== defi && q.category !== "mensi" && (q.to_slot === state.me || q.to_slot === "both") && (q.status === "new" || q.status === "accepted"));
  const mensi = state.quests.find((q) => q.category === "mensi" && q.status !== "validated");
  const toValidate = state.quests.filter((q) => q.status === "done" && q.from_slot === state.me);
  const now = new Date();
  const next = state.events.filter((e) => e.kind !== "idee" && e.starts_at)
    .map((e) => ({ e, at: nextOccurrence(e) })).filter((x) => x.at >= new Date(now - 2 * 3600e3)).sort((a, b) => a.at - b.at)[0];
  const bal = balance(), owe = Math.abs(bal) < 0.01 ? null : bal > 0 ? "g" : "c";
  const ps = pushState();
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const today = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  // prochain mensiversaire (le 11)
  const n11 = new Date(now.getFullYear(), now.getMonth() + (now.getDate() > 11 ? 1 : 0), 11);
  const months = (n11.getFullYear() - 2025) * 12 + n11.getMonth() - 10;
  const inDays = Math.round((n11 - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);

  root.innerHTML = `
  <div class="page">
    <div class="ah"><div><div class="today">${esc(today)}</div><h1>Aujourd’hui</h1></div>
      ${avatar()}</div>

    <a class="feat" href="#agenda">
      <div class="art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="fe">Ensemble depuis le 11 novembre 2025</div>
      <div class="fd">Jour<br>${dayCount()}</div>
      <div class="fbar"><span class="appicon" aria-hidden="true"></span>
        <span class="at"><b>${inDays === 0 ? "Joyeux mensiversaire" : `Mensiversaire n° ${months}`}</b><span>${inDays === 0 ? `${months} mois aujourd’hui` : `Dans ${inDays} jour${inDays > 1 ? "s" : ""} · le 11`}</span></span>
        <span class="get lt">Voir</span></div></a>

    ${!standalone ? `<div class="banner"><p>Ajoute Nous à l’écran d’accueil : bouton Partager de Safari, puis « Sur l’écran d’accueil ». Les notifications ne marchent qu’ainsi.</p></div>`
      : ps === "off" ? `<div class="banner"><p>Active les notifications pour savoir quand ${esc(name(state.me === "c" ? "g" : "c"))} t’envoie une mission.</p><a class="btn" href="#profil">Activer</a></div>` : ""}

    ${defi ? `<a class="promo" href="#missions" style="background:linear-gradient(135deg,#0A84FF,#5E5CE6)">
      <span class="pe">Ton défi de la semaine · ${defi.status === "done" ? "en attente de validation" : "jusqu’à vendredi"}</span><span class="pt">${esc(defi.title)}</span><span class="ps">${esc(defi.message || "")}</span>
      <span class="get lt">${{ new: "Accepter", accepted: "Accomplir", done: "Voir" }[defi.status] || "Voir"} · ${defi.xp} pts</span></a>` : ""}
    ${mensi ? `<a class="promo" href="#missions" style="background:linear-gradient(135deg,${GRAD.mensi})">
      <span class="pe">Mission du jour</span><span class="pt">${esc(mensi.title)}</span><span class="ps">${esc(mensi.message || "")}</span>
      <span class="get lt">Ouvrir</span></a>` : ""}

    ${mine.length ? `<h2>Pour toi <a href="#missions">Tout voir</a></h2>${shelf(mine)}` : ""}
    ${toValidate.length ? `<h2>À valider <a href="#missions">Tout voir</a></h2>${shelf(toValidate)}` : ""}

    <h2>Envoie une mission</h2>
    <div class="cards">${["resto", "salle", "cine", "abbaye", "apero", "intime", "libre"].map((k) => `
      <button class="cc" data-cat="${k}" style="background:linear-gradient(160deg,${GRAD[k]})">${CATS[k].i}<b>${CATS[k].l}</b><span>${PITCH[k]}</span></button>`).join("")}</div>

    ${parcours(lv)}

    <h2>Résumé <a href="#profil">Trophées</a></h2>
    <a class="act" href="#profil" aria-label="Progression du couple">
      ${rings([[lv.cur / lv.need, "#FF375F"], [c / WEEK_GOAL, "#30D158"], [g / WEEK_GOAL, "#0A84FF"]])}
      <div class="al">
        <div><span>Couple · niveau ${lv.L}</span><b style="color:#FF375F">${lv.cur}<small>/${lv.need} pts</small></b></div>
        <div><span>${esc(name("c"))} · semaine</span><b style="color:#30D158">${c}<small>/${WEEK_GOAL} missions</small></b></div>
        <div><span>${esc(name("g"))} · semaine</span><b style="color:#0A84FF">${g}<small>/${WEEK_GOAL} missions</small></b></div>
      </div></a>

    <div class="wg">
      <a class="w" href="#agenda">
        <div class="wh" style="color:#FF453A">${next ? esc(next.at.toLocaleDateString("fr-FR", { weekday: "long" })) : "Agenda"}</div>
        ${next ? `<div class="wn">${next.at.getDate()}</div><div class="wt">${esc(next.e.title)}</div>
          <div class="ws">${next.e.kind === "anniv" ? "Anniversaire" : fmtTime(next.at.toISOString())} · ${relDays(next.at)}</div>`
        : `<div class="wn">–</div><div class="ws">Rien de prévu</div>`}</a>
      <a class="w" href="#budget">
        <div class="wh" style="color:#30D158">Budget</div>
        <div class="wn sm">${owe ? euro(Math.abs(bal)) : "0 €"}</div>
        <div class="ws">${owe ? `${esc(name(owe))} doit à ${esc(name(owe === "c" ? "g" : "c"))}` : "Vous êtes à l’équilibre"}</div></a>
    </div>
  </div>`;
  root.querySelectorAll("[data-redeem]").forEach((b) => (b.onclick = () => redeem(+b.dataset.redeem)));
  root.querySelectorAll(".cc").forEach((b) => (b.onclick = () => newQuest({ cat: b.dataset.cat, both: ["resto", "salle", "cine", "apero", "intime"].includes(b.dataset.cat) })));
}
