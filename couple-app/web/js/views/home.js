import { esc, state, name, ICON, levelInfo, questScore, startOfWeek, fmtDT, fmtTime, relDays, sound, blip, $ } from "../core.js";
import { sky, minimap } from "../scene.js";
import { questCard } from "./missions.js";
import { nextOccurrence } from "./agenda.js";
import { pushState } from "../push.js";

export function render(root) {
  const lv = levelInfo(), wk = startOfWeek();
  const c = questScore("c", wk), g = questScore("g", wk);
  const active = state.quests.filter((q) => (q.to_slot === state.me || q.to_slot === "both") && (q.status === "new" || q.status === "accepted")).slice(0, 3);
  const toValidate = state.quests.filter((q) => q.status === "done" && q.from_slot === state.me);
  const now = new Date();
  const next = state.events.filter((e) => e.kind !== "idee" && e.starts_at)
    .map((e) => ({ e, at: nextOccurrence(e) })).filter((x) => x.at >= new Date(now - 2 * 3600e3)).sort((a, b) => a.at - b.at)[0];
  const blips = state.memories.slice(0, 5).map((m) => ({ date: "#ff2e88", voyage: "#22e3d0", moment: "#ff8a3d" }[m.kind]));
  const ps = pushState();
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;

  root.innerHTML = `
  <div class="hero">${sky()}
    <div class="topbar"><div class="hi">Salut ${esc(name(state.me))}</div>
      <button class="icb" id="snd" aria-pressed="${sound.on}" aria-label="Son des animations"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" opacity="${sound.on ? 1 : 0.3}"/></svg></button></div>
    <div class="lvl"><div>
      <div class="lbl" style="color:#fff">Niveau du couple</div>
      <h1>Niveau ${lv.L}<small>${esc(lv.title)}</small></h1>
      <div class="xp"><i style="width:${(lv.cur / lv.need) * 100}%"></i></div>
      <div class="xpn">${lv.cur} / ${lv.need} XP · encore ${lv.need - lv.cur} avant le niveau ${lv.L + 1}</div></div>
      <a class="mm" href="#carte" aria-label="Ouvrir la carte des souvenirs">${minimap(blips)}</a></div>
  </div>
  ${!standalone ? `<div class="banner"><p>Ajoute Duo à l’écran d’accueil : bouton Partager de Safari, puis « Sur l’écran d’accueil ». Les notifications ne marchent qu’ainsi.</p></div>`
    : ps === "off" ? `<div class="banner"><p>Active les notifications pour savoir quand ${esc(name(state.me === "c" ? "g" : "c"))} t’envoie une quête.</p><a class="btn" href="#profil">Activer</a></div>` : ""}
  <a class="duo" href="#profil" style="color:inherit;text-decoration:none" aria-label="Score de la semaine">
    <div class="p"><span class="av">C</span><div><div class="sc">${c}</div><div class="lbl">${esc(name("c"))}</div></div></div>
    <div class="vs">Quêtes<br>cette semaine</div>
    <div class="p r"><span class="av g">G</span><div><div class="sc">${g}</div><div class="lbl">${esc(name("g"))}</div></div></div>
  </a>
  ${toValidate.length ? `<h2>À valider <a href="#missions">Voir</a></h2>${toValidate.slice(0, 2).map((q) => questCard(q, true)).join("")}` : ""}
  <h2>Missions en cours <a href="#missions">Tout voir</a></h2>
  ${active.length ? active.map((q) => questCard(q, true)).join("") : `<div class="empty">Aucune mission en cours. <a href="#missions" style="color:var(--teal)">Envoie-en une</a>.</div>`}
  <h2>Prochaine date <a href="#agenda">Agenda</a></h2>
  ${next ? `<a class="date" href="#agenda" style="color:inherit;text-decoration:none">
    <div class="cal"><span>${next.at.toLocaleDateString("fr-FR", { weekday: "short" })}</span><b>${next.at.getDate()}</b><span>${next.at.toLocaleDateString("fr-FR", { month: "short" })}</span></div>
    <div><div class="ttl">${esc(next.e.title)}</div>
      <div class="meta">${ICON.clock}${next.e.kind === "anniv" ? "Anniversaire" : fmtTime(next.at.toISOString())} · ${relDays(next.at)}</div>
      ${next.e.place ? `<div class="meta">${ICON.pin}${esc(next.e.place)}</div>` : ""}</div></a>`
    : `<div class="empty">Rien de prévu. <a href="#agenda" style="color:var(--teal)">Planifie une date</a>.</div>`}
  `;
  $("#snd", root).onclick = () => { sound.on = !sound.on; blip(); render(root); };
}
