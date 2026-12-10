import { STAGES, stageInfo, sb, db, toast, GRAD, tile, avatar, esc, state, name, CATS, dayCount, levelInfo, questScore, startOfWeek, fmtTime, relDays, balance, euro, win, paceInfo, IDLE_PENALTY, moodNow, rewardList, activePalette, coupleName } from "../core.js";
import { newQuest } from "./missions.js";
import { nextOccurrence } from "./agenda.js";
import { pushState } from "../push.js";

const WEEK_GOAL = 5; // missions par semaine pour fermer son anneau
const PITCH = {
  resto: "Une table à tester, une note sur 5", salle: "On s’entraîne à deux", cine: "Un film, un plaid, nous",
  abbaye: "Petites quêtes au travail", apero: "Champagne ou gin ?", intime: "Rien que nous deux", libre: "Tout ce qui fait plaisir",
};

// Emblème « Notre lien » : deux anneaux entrelacés (Cleyton, Garence) formant le
// symbole du couple — comme l'icône de Nous — avec un cœur au centre. Signature maison.
function bond(cp, gp) {
  const r = 26, C = 2 * Math.PI * r;
  const ring = (cx, col, p) => {
    const v = Math.min(Math.max(p, 0), 1) * C;
    return `<circle cx="${cx}" cy="42" r="${r}" fill="none" stroke="${col}" stroke-opacity=".16" stroke-width="7.5"/>
      <circle cx="${cx}" cy="42" r="${r}" fill="none" stroke="${col}" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="${v.toFixed(1)} ${(C - v).toFixed(1)}" transform="rotate(-90 ${cx} 42)"/>`;
  };
  const pal = activePalette();
  return `<svg class="bondsvg" viewBox="0 0 120 84" aria-hidden="true">
    ${ring(40, pal.c, cp)}${ring(80, pal.g, gp)}
    <g transform="translate(48 30)"><path class="bh" d="M12 21s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z" fill="#dcc38e"/></g>
  </svg>`;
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
  const st = stageInfo(lv.L);
  const ready = rewardList(lv.L).filter((r) => r.state === "ready");
  const top = ready[ready.length - 1], more = ready.length - 1;
  let left = 0; if (st.next) { left = lv.need - lv.cur; for (let L = lv.L + 1; L < st.next[0]; L++) left += 200 + 50 * (L - 1); }
  const from = st.cur[0], to = st.next ? st.next[0] : from, pct = st.next ? ((lv.L - from) + lv.cur / lv.need) / (to - from) * 100 : 100;
  return `${top ? `<div class="promo reward${top.coquin ? " coquin" : ""}" style="background:linear-gradient(135deg,${top.coquin ? "#FF2D55,#BF5AF2" : "#FFD60A,#FF9F0A"})">
      <span class="pe">Récompense débloquée · niveau ${top.level}</span><span class="pt">${esc(top.title)} · ${esc(top.desc)}</span>
      <button class="get lt" data-redeem="${top.level}">Utiliser le bon</button>
      ${more > 0 ? `<span class="pe" style="opacity:.85;margin-top:2px">+ ${more} autre${more > 1 ? "s" : ""} bon${more > 1 ? "s" : ""} à utiliser dans Compte</span>` : ""}</div>` : ""}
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
  const lv = levelInfo(), wk = startOfWeek(), pace = paceInfo(), mood = moodNow();
  const c = questScore("c", wk), g = questScore("g", wk);
  const defi = state.quests.find((q) => q.auto && q.to_slot === state.me && q.status !== "validated");
  const coupleDefi = state.quests.find((q) => q.auto && q.to_slot === "both" && q.status !== "validated");
  const mine = state.quests.filter((q) => q !== defi && q !== coupleDefi && q.category !== "mensi" && (q.to_slot === state.me || q.to_slot === "both") && (q.status === "new" || q.status === "accepted"));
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
  // anniversaire annuel : le 11 novembre
  const A = (() => {
    const m = now.getMonth(), d = now.getDate(), y = now.getFullYear();
    const today0 = new Date(y, m, d);
    const todayIsAnniv = m === 10 && d === 11;
    const ny = today0 > new Date(y, 10, 11) ? y + 1 : y;
    return { todayIsAnniv, years: y - 2025, nextYears: ny - 2025, days: Math.round((new Date(ny, 10, 11) - today0) / 864e5) };
  })();
  const yl = (n) => `${n} an${n > 1 ? "s" : ""}`;

  root.innerHTML = `
  <div class="page">
    <div class="ah"><div><div class="today">${esc(today)}</div><h1>Aujourd’hui</h1></div>
      ${avatar()}</div>

    ${A.todayIsAnniv ? `<a class="feat anniv" href="#agenda">
      <div class="art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="hearts" aria-hidden="true">${Array.from({ length: 14 }, (_, i) => `<span style="left:${(i * 7 + 3) % 100}%;--d:${(3 + (i % 5) * .6).toFixed(1)}s;--delay:${(i * .4).toFixed(1)}s;--s:${(10 + (i % 4) * 5)}px"></span>`).join("")}</div>
      <div class="fe">11 novembre ${now.getFullYear()} · votre anniversaire</div>
      <div class="fd big">${A.years}<small>${A.years > 1 ? "ans" : "an"}</small></div>
      <div class="fsub">ensemble — et ce n’est que le début</div>
      <div class="fbar"><span class="appicon" aria-hidden="true"></span>
        <span class="at"><b>Joyeux anniversaire ❤️</b><span>Jour ${dayCount()} · depuis le 11.11.2025</span></span>
        <span class="get lt">Fêter</span></div></a>`
    : `<a class="feat" href="#agenda">
      <div class="art" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="fe">Ensemble depuis le 11 novembre 2025</div>
      <div class="fd">Jour<br>${dayCount()}</div>
      <div class="fbar"><span class="appicon" aria-hidden="true"></span>
        <span class="at"><b>${A.days <= 14 ? `Votre ${yl(A.nextYears)} approche` : inDays === 0 ? "Joyeux mensiversaire" : `Mensiversaire n° ${months}`}</b><span>${A.days <= 14 ? `Dans ${A.days} jour${A.days > 1 ? "s" : ""} · le 11 novembre` : inDays === 0 ? `${months} mois aujourd’hui` : `Dans ${inDays} jour${inDays > 1 ? "s" : ""} · le 11`}</span></span>
        <span class="get lt">Voir</span></div></a>`}

    <a class="mood ${mood.key}" href="${mood.href}">
      <span class="memo" aria-hidden="true">${mood.emoji}</span>
      <span class="mtx"><span class="ml">Statut du moment</span><b>${esc(mood.title)}</b><span class="ms">${esc(mood.sub)}</span></span>
      <span class="mglow" aria-hidden="true" style="background:radial-gradient(circle,${mood.grad.split(",")[0]}66,transparent 70%)"></span></a>

    ${A.todayIsAnniv ? `<a class="promo anniv" href="#missions" style="background:linear-gradient(135deg,#FF375F,#FF9F0A 55%,#BF5AF2)">
      <span class="pe">Votre jour</span><span class="pt">Fêtez vos ${yl(A.years)} ensemble</span><span class="ps">Une attention, un souvenir, un moment rien qu’à vous. Aujourd’hui mérite d’être marqué.</span>
      <span class="get lt">Créer un moment</span></a>` : A.days > 0 && A.days <= 14 ? `<a class="promo" href="#agenda" style="background:linear-gradient(135deg,#5E5CE6,#FF375F)">
      <span class="pe">Bientôt</span><span class="pt">Dans ${A.days} jour${A.days > 1 ? "s" : ""} : votre ${yl(A.nextYears)}</span><span class="ps">Le 11 novembre. De quoi préparer une petite surprise…</span>
      <span class="get lt">Noter une idée</span></a>` : ""}

    ${!standalone ? `<div class="banner"><p>Ajoute Nous à l’écran d’accueil : bouton Partager de Safari, puis « Sur l’écran d’accueil ». Les notifications ne marchent qu’ainsi.</p></div>`
      : ps === "off" ? `<div class="banner"><p>Active les notifications pour savoir quand ${esc(name(state.me === "c" ? "g" : "c"))} t’envoie une mission.</p><a class="btn" href="#profil">Activer</a></div>` : ""}

    ${defi ? `<a class="promo" href="#missions" style="background:linear-gradient(135deg,#0A84FF,#5E5CE6)">
      <span class="pe">Ton défi de la semaine · ${defi.status === "done" ? "en attente de validation" : "jusqu’à vendredi"}</span><span class="pt">${esc(defi.title)}</span><span class="ps">${esc(defi.message || "")}</span>
      <span class="get lt">${{ new: "Accepter", accepted: "Accomplir", done: "Voir" }[defi.status] || "Voir"} · ${defi.xp} pts</span></a>` : ""}
    ${coupleDefi ? `<a class="promo" href="#missions" style="background:linear-gradient(135deg,#FF2D55,#BF5AF2)">
      <span class="pe">Votre défi du couple · proposé par Nous</span><span class="pt">${esc(coupleDefi.title)}</span><span class="ps">${esc(coupleDefi.message || "")}</span>
      <span class="get lt">${{ new: "On y va", accepted: "Accomplir", done: "Voir" }[coupleDefi.status] || "Voir"} · ${coupleDefi.xp} pts, à deux</span></a>` : ""}
    ${mensi ? `<a class="promo" href="#missions" style="background:linear-gradient(135deg,${GRAD.mensi})">
      <span class="pe">Mission du jour</span><span class="pt">${esc(mensi.title)}</span><span class="ps">${esc(mensi.message || "")}</span>
      <span class="get lt">Ouvrir</span></a>` : ""}
    ${pace.started && pace.idleStreak >= 1 ? `<a class="promo" href="#missions" style="background:linear-gradient(135deg,#FF453A,#FF9F0A)">
      <span class="pe">Attention au rythme</span><span class="pt">−${pace.idleStreak * IDLE_PENALTY} pts</span>
      <span class="ps">${pace.idleStreak} semaine${pace.idleStreak > 1 ? "s" : ""} sans mission. Relancez-en une pour arrêter la perte.</span>
      <span class="get lt">Créer une mission</span></a>` : ""}

    ${mine.length ? `<h2>Pour toi <a href="#missions">Tout voir</a></h2>${shelf(mine)}` : ""}
    ${toValidate.length ? `<h2>À valider <a href="#missions">Tout voir</a></h2>${shelf(toValidate)}` : ""}

    <h2>Envoie une mission</h2>
    <div class="cards">${["resto", "salle", "cine", "abbaye", "apero", "intime", "libre"].map((k) => `
      <button class="cc" data-cat="${k}" style="background:linear-gradient(160deg,${GRAD[k]})">${CATS[k].i}<b>${CATS[k].l}</b><span>${PITCH[k]}</span></button>`).join("")}</div>
    <div class="sub2" style="margin-top:6px">Nous s’en charge aussi : un défi pour chacun le vendredi, un défi à deux le jeudi matin, et la mission du mensiversaire le 11.</div>

    ${parcours(lv)}

    <h2>Notre lien${coupleName() ? ` · ${esc(coupleName())}` : ""} <a href="#profil">Trophées</a></h2>
    <a class="bond" href="#profil" aria-label="Progression du couple">
      <div class="bonde">${bond(c / WEEK_GOAL, g / WEEK_GOAL)}</div>
      <div class="bondtx">
        <div class="bl"><span>Niveau du couple</span><b>${lv.L} · ${esc(lv.title)}</b></div>
        <div class="bstat"><span class="d c"></span>${esc(name("c"))}<b>${c}</b><small>/${WEEK_GOAL}</small></div>
        <div class="bstat"><span class="d g"></span>${esc(name("g"))}<b>${g}</b><small>/${WEEK_GOAL}</small></div>
        <div class="bweek">${lv.cur}/${lv.need} pts · cette semaine ${pace.weekPts}/${pace.weekCap}</div>
      </div></a>
    <div class="sub2" style="margin-top:6px">Chaque semaine compte : jusqu’à ${pace.weekCap} pts, pas plus (on ne monte pas de niveau en une soirée). Une semaine entière sans mission, et le couple perd ${IDLE_PENALTY} pts.</div>

    <div class="wg">
      <a class="w wev" href="#agenda">
        <div class="wh">${next ? esc(next.at.toLocaleDateString("fr-FR", { weekday: "long" })) : "Agenda"}</div>
        ${next ? `<div class="wn">${next.at.getDate()}</div><div class="wt">${esc(next.e.title)}</div>
          <div class="ws">${next.e.kind === "anniv" ? "Anniversaire" : fmtTime(next.at.toISOString())} · ${relDays(next.at)}</div>`
        : `<div class="wn">–</div><div class="ws">Rien de prévu</div>`}</a>
      <a class="w wbg" href="#budget">
        <div class="wh">Budget</div>
        <div class="wn sm">${owe ? euro(Math.abs(bal)) : "0 €"}</div>
        <div class="ws">${owe ? `${esc(name(owe))} doit à ${esc(name(owe === "c" ? "g" : "c"))}` : "Vous êtes à l’équilibre"}</div></a>
    </div>
  </div>`;
  root.querySelectorAll("[data-redeem]").forEach((b) => (b.onclick = () => redeem(+b.dataset.redeem)));
  root.querySelectorAll(".cc").forEach((b) => (b.onclick = () => newQuest({ cat: b.dataset.cat, both: ["resto", "salle", "cine", "apero", "intime"].includes(b.dataset.cat) })));
  // le jour de l'anniversaire : une petite fête, une seule fois dans la journée
  if (A.todayIsAnniv) {
    const k = "nous-anniv-" + now.getFullYear();
    try { if (!localStorage.getItem(k)) { localStorage.setItem(k, "1"); setTimeout(() => win("Joyeux anniversaire 💕", `${yl(A.years)} ensemble, ma vie`, 0), 450); } } catch {}
  }
}
