import { STAGES, $, esc, state, name, sb, levelInfo, questScore, startOfWeek, startOfMonth, badges, badgeSvg, sound, blip, sheet, toast, paceInfo, IDLE_PENALTY, rewardList, PALETTES, activePalette, paletteUnlocked, setPalette, coupleName, setCoupleName, CNAME_LEVEL } from "../core.js";
import { pushState, enablePush, disablePush } from "../push.js";
import { redeem } from "./home.js";

export function render(root) {
  const wk = startOfWeek(), mo = startOfMonth(), lv = levelInfo(), pace = paceInfo();
  const B = badges(), got = B.filter((b) => b[2]).length;
  const RW = rewardList(lv.L), rdy = RW.filter((r) => r.state === "ready").length;
  const total = (s) => questScore(s, new Date(0));
  const lead = (a, b) => (a > b ? "c" : b > a ? "g" : null);
  const lw = lead(questScore("c", wk), questScore("g", wk)), lm = lead(questScore("c", mo), questScore("g", mo));
  const ps = pushState();
  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Compte</h1><a class="done" href="#accueil">OK</a></div>
    <div class="acct"><span class="av big ${state.me === "g" ? "g" : ""}">${state.me === "g" ? "G" : "C"}</span><div><b>${esc(name(state.me))}</b><span>Connecté·e sur cet iPhone</span></div></div>
    <div class="card hl">
      <div class="row"><div><div class="lbl">Couple</div><div class="big">Niveau ${lv.L}</div><div class="sub2">${esc(lv.title)} · ${lv.xp} pts au total</div></div>
      <div style="text-align:right"><div class="big">${got}/${B.length}</div><div class="sub2">trophées</div></div></div>
      <div class="xp"><i style="width:${(lv.cur / lv.need) * 100}%"></i></div>
      <div class="sub2" style="margin-top:8px">Cette semaine : ${pace.weekPts}/${pace.weekCap} pts${pace.atCap ? " · plafond atteint" : ""}${pace.penalty ? ` · −${pace.penalty} pts (semaines sans mission)` : ""}</div></div>

    <h2>Notre parcours</h2>
    <div class="lst steps">${STAGES.map(([l, t]) => { const on = lv.L >= l;
      return `<div class="ar step ${on ? "on" : ""} ${l === 20 ? "final" : ""}"><span class="sn">${on ? "✓" : l}</span>
        <span class="at"><b>${esc(t)}</b><span>${l === 1 ? "Le début de l’aventure" : `Niveau ${l}`}</span></span>
        ${!on ? `<span class="lock">🔒</span>` : ""}</div>`; }).join("")}</div>
    <div class="sub2" style="margin-top:6px">Chaque mission validée, chaque date et chaque euro mis de côté vous font avancer. Au bout du chemin : le mariage.</div>

    <h2>Les bons du couple <span class="lbl">${rdy ? `${rdy} à utiliser` : "un par niveau"}</span></h2>
    <div class="lst steps">${RW.map((r) => `<div class="ar step ${r.state !== "locked" ? "on" : ""}${r.coquin ? " coquin" : ""}"><span class="sn">${r.state === "used" ? "✓" : r.level}</span>
      <span class="at"><b>${esc(r.title)}${r.coquin ? ' <span class="hot">🔥</span>' : ""}</b><span>Niveau ${r.level} · ${esc(r.desc)}</span></span>
      ${r.state === "ready" ? `<button class="get" data-redeem="${r.level}">Utiliser</button>` : r.state === "used" ? `<span class="get used">Utilisé</span>` : `<span class="lock">🔒</span>`}</div>`).join("")}</div>
    <div class="sub2" style="margin-top:6px">Un bon se débloque à chaque niveau. À vous de décider qui l’offre — et quand.</div>

    <h2>Thème du couple</h2>
    <div class="pals">${PALETTES.map((p) => { const unl = paletteUnlocked(p, lv.L), on = activePalette().id === p.id;
      return `<button class="pal ${on ? "on" : ""}" data-pal="${p.id}" ${unl ? "" : "disabled"} aria-pressed="${on}">
        <span class="paldot" style="background:conic-gradient(from 160deg,${p.c},${p.g},${p.c})"></span>
        <span class="palt"><b>${esc(p.name)}</b><span>${unl ? (on ? "Thème actuel" : "Appliquer") : `🔒 Niveau ${p.lvl}`}</span></span></button>`; }).join("")}</div>
    <div class="sub2" style="margin-top:6px">L’emblème « Notre lien » et la barre de progression prennent ces couleurs. Choix gardé sur cet iPhone.</div>

    <h2>Nom du couple</h2>
    <div class="card">${lv.L >= CNAME_LEVEL
      ? `<div class="tog"><div style="flex:1;min-width:0"><b>${coupleName() ? esc(coupleName()) : "Pas encore de nom"}</b><div class="sub2">Un petit nom rien qu’à vous, affiché sur « Notre lien ».</div></div>
        <button class="btn g" id="cname" style="flex:none;min-height:40px">${coupleName() ? "Modifier" : "Choisir"}</button></div>`
      : `<div class="tog"><div><b>🔒 Niveau ${CNAME_LEVEL}</b><div class="sub2">Un nom de couple personnalisé se débloque au niveau ${CNAME_LEVEL}.</div></div></div>`}</div>

    <h2>Qui a accompli le plus</h2>
    <div class="grid2">${["c", "g"].map((s) => `<div class="card">
      <div class="row"><span class="av ${s === "g" ? "g" : ""}">${s.toUpperCase()}</span><div class="lbl">${esc(name(s))}</div></div>
      <div style="margin-top:10px" class="row"><span class="sub2">Semaine</span><b>${questScore(s, wk)}${lw === s ? ' <span style="color:var(--gold)">●</span>' : ""}</b></div>
      <div class="row"><span class="sub2">Mois</span><b>${questScore(s, mo)}${lm === s ? ' <span style="color:var(--gold)">●</span>' : ""}</b></div>
      <div class="row"><span class="sub2">Total</span><b>${total(s)}</b></div></div>`).join("")}</div>
    <div class="sub2" style="margin-top:6px">Missions validées. Les missions du couple comptent pour les deux.</div>

    <h2>Trophées</h2>
    <div class="badges">${B.map(([t, d, on, p, secret]) => secret && !on ? `<div class="badge off secret">${badgeSvg("M19 19a5 5 0 1 1 7 4.6c-1.3.6-2 1.6-2 3V28M24 33v1", false)}<b>? ? ?</b>Badge secret</div>` : `<div class="badge ${on ? "on" : "off"}">${badgeSvg(p, on)}<b>${esc(t)}</b>${esc(d)}</div>`).join("")}</div>

    <h2>Réglages</h2>
    <div class="card">
      <div class="tog"><div><b>Notifications</b><div class="sub2">${ps === "unsupported" ? "Ajoute l’app à l’écran d’accueil (iOS 16.4+) pour les activer." : ps === "denied" ? "Refusées : Réglages iPhone › Notifications › Nous." : "Missions, validations, souvenirs, dates et rappels."}</div></div>
        <button class="sw" id="push" aria-pressed="${ps === "on"}" aria-label="Notifications" ${ps === "unsupported" || ps === "denied" ? "disabled" : ""}></button></div>
      <div class="tog"><div><b>Sons</b><div class="sub2">Sons doux façon iPhone : clic, envoi, paiement, réussite</div></div><button class="sw" id="snd" aria-pressed="${sound.on}" aria-label="Sons"></button></div>
      <div class="tog"><div><b>Mot de passe</b><div class="sub2">Pour entrer dans Nous sur un iPhone.</div></div><button class="btn g" id="pw" style="flex:none;min-height:40px">Modifier</button></div>
      <div class="tog"><div><b>Compte</b><div class="sub2">Connecté·e en tant que ${esc(name(state.me))}.</div></div><button class="btn g" id="out" style="flex:none;min-height:40px">Déconnexion</button></div>
    </div>
  </div>`;
  root.querySelectorAll("[data-redeem]").forEach((b) => (b.onclick = () => redeem(+b.dataset.redeem)));
  root.querySelectorAll("[data-pal]").forEach((b) => (b.onclick = () => { if (b.disabled) return; setPalette(b.dataset.pal); blip("tick"); render(root); }));
  { const cn = $("#cname", root); if (cn) cn.onclick = () => changeCname(root); }
  $("#push", root).onclick = async () => { if (ps === "on") await disablePush(); else await enablePush(); render(root); };
  $("#snd", root).onclick = () => { sound.on = !sound.on; blip("tick"); render(root); };
  $("#pw", root).onclick = changePw;
  $("#out", root).onclick = async () => { await disablePush().catch(() => {}); await sb.auth.signOut(); location.reload(); };
}

function changeCname(root) {
  sheet(`
    <div class="ttl">Nom du couple</div>
    <div class="sub2">Un petit nom rien qu’à vous (24 caractères max). Laissez vide pour l’enlever.</div>
    <label><span class="lbl">Votre nom de couple</span><input name="cn" type="text" maxlength="24" autocomplete="off" placeholder="Cleyton &amp; Garence" value="${esc(coupleName())}"></label>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Enregistrer</button></div>`,
  async (f) => { setCoupleName(f.cn.value); blip("pay"); toast(coupleName() ? "Nom enregistré" : "Nom enlevé"); render(root); });
}

function changePw() {
  sheet(`
    <div class="ttl">Changer le mot de passe</div>
    <div class="sub2">Choisis un mot de passe que vous êtes seuls à connaître, d’au moins 6 caractères.</div>
    <label><span class="lbl">Nouveau mot de passe</span><input name="p1" type="password" autocomplete="new-password" required minlength="6" placeholder="••••••••"></label>
    <label><span class="lbl">Encore une fois</span><input name="p2" type="password" autocomplete="new-password" required minlength="6" placeholder="••••••••"></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Enregistrer</button></div>`,
  async (f) => {
    const p1 = f.p1.value, p2 = f.p2.value;
    if (p1.length < 6) { $("#ferr", f).textContent = "Au moins 6 caractères."; return false; }
    if (p1 !== p2) { $("#ferr", f).textContent = "Les deux mots de passe ne sont pas identiques."; return false; }
    const { error } = await sb.auth.updateUser({ password: p1 });
    if (error) { $("#ferr", f).textContent = /same|différent|should be different/i.test(error.message) ? "C’est déjà ton mot de passe actuel." : "Impossible pour l’instant. Réessaie."; return false; }
    blip("pay"); toast("Mot de passe changé");
  });
}
