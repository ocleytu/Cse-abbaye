import { esc, state, name, ICON, dayCount, levelInfo, questScore, startOfWeek, fmtTime, relDays, balance, euro } from "../core.js";
import { sky } from "../scene.js";
import { questCard } from "./missions.js";
import { nextOccurrence } from "./agenda.js";
import { pushState } from "../push.js";

const WEEK_GOAL = 5; // missions par semaine pour fermer son anneau

// anneaux concentriques : [progression 0..1, couleur]
function rings(list) {
  const R = [44, 33, 22];
  return `<svg class="rings" viewBox="0 0 100 100" aria-hidden="true">${list.map(([p, col], i) => {
    const r = R[i], c = 2 * Math.PI * r, v = Math.min(p, 1) * c;
    return `<circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="9"/>
      <circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${v.toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/>`;
  }).join("")}</svg>`;
}

export function render(root) {
  const lv = levelInfo(), wk = startOfWeek();
  const c = questScore("c", wk), g = questScore("g", wk);
  const active = state.quests.filter((q) => q.category !== "mensi" && (q.to_slot === state.me || q.to_slot === "both") && (q.status === "new" || q.status === "accepted")).slice(0, 3);
  const mensi = state.quests.find((q) => q.category === "mensi" && q.status !== "validated");
  const toValidate = state.quests.filter((q) => q.status === "done" && q.from_slot === state.me);
  const now = new Date();
  const next = state.events.filter((e) => e.kind !== "idee" && e.starts_at)
    .map((e) => ({ e, at: nextOccurrence(e) })).filter((x) => x.at >= new Date(now - 2 * 3600e3)).sort((a, b) => a.at - b.at)[0];
  const bal = balance(), owe = Math.abs(bal) < 0.01 ? null : bal > 0 ? "g" : "c";
  const ps = pushState();
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const today = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  root.innerHTML = `
  <div class="page">
    <div class="ah"><div><div class="today">${esc(today)}</div><h1>Ma Vie</h1></div>
      <a class="me" href="#profil" aria-label="Profil et trophées"><span class="av ${state.me === "g" ? "g" : ""}">${state.me === "g" ? "G" : "C"}</span></a></div>

    <a class="memory" href="#carte" aria-label="Ouvrir la carte des souvenirs">${sky()}
      <div class="mtxt"><div class="mk">Ensemble depuis le 11 novembre 2025</div>
        <div class="md">Jour ${dayCount()}</div></div></a>

    ${!standalone ? `<div class="banner"><p>Ajoute Ma Vie à l’écran d’accueil : bouton Partager de Safari, puis « Sur l’écran d’accueil ». Les notifications ne marchent qu’ainsi.</p></div>`
      : ps === "off" ? `<div class="banner"><p>Active les notifications pour savoir quand ${esc(name(state.me === "c" ? "g" : "c"))} t’envoie une mission.</p><a class="btn" href="#profil">Activer</a></div>` : ""}

    <h2>Résumé</h2>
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

    ${mensi ? `<h2>Aujourd’hui</h2>${questCard(mensi, true)}` : ""}
    ${toValidate.length ? `<h2>À valider <a href="#missions">Voir</a></h2>${toValidate.slice(0, 2).map((q) => questCard(q, true)).join("")}` : ""}
    <h2>Missions en cours <a href="#missions">Tout voir</a></h2>
    ${active.length ? active.map((q) => questCard(q, true)).join("") : `<div class="empty">Aucune mission en cours. <a href="#missions">Envoie-en une</a>.</div>`}
  </div>`;
}
