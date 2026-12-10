import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm";
import { SUPABASE_URL, SUPABASE_KEY } from "./config.js";

export const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

/* ---------- utilitaires ---------- */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const NAMES = { c: "Cleyton", g: "Garence" };
export const IL = { c: "Ma vie va apprécier", g: "Ma vie va apprécier" };
export const APP = "Nous";
export const START = "2025-11-11"; // premier jour du couple
export function dayCount(d = new Date()) {
  const a = new Date(2025, 10, 11), b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((b - a) / 864e5) + 1;
}
export const ABBEY = { lat: 48.6797, lng: 1.9518, name: "Abbaye des Vaux de Cernay" };

/* catégories de missions */
const ic = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
export const CATS = {
  libre: { l: "Libre", i: ic("M12 21s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z") },
  resto: { l: "Resto", i: ic("M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1-3 4-3 7h3") },
  salle: { l: "Salle", i: ic("M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12") },
  cine: { l: "Ciné", i: ic("M4 8h16v11H4zM4 8l3-4M10 8l3-4M16 8l3-4") },
  abbaye: { l: "Abbaye", i: ic("M4 21V11l8-7 8 7v10M12 4V1M10.5 2.5h3M10 21v-5h4v5") },
  apero: { l: "Apéro", i: ic("M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M9 21h6M10 6h4") },
  intime: { l: "Intime", i: ic("M12 21c-4 0-7-3-7-7 0-3 2-5 3.5-6.5C9 9 10 10 11 10c-.5-3 1-6 3-7 0 3 2 4 3.5 6S19 12 19 14c0 4-3 7-7 7z") },
  mensi: { l: "Mensiversaire", i: ic("M12 3l2.5 5 5.5.8-4 3.9 1 5.5L12 15.6 7 18.2l1-5.5-4-3.9 5.5-.8z") },
};
export const GRAD = {
  resto: "#FF9F0A,#FF375F", salle: "#34C759,#30B0C7", cine: "#BF5AF2,#5E5CE6", abbaye: "#5E5CE6,#0A84FF",
  apero: "#FFD60A,#FF9F0A", libre: "#FF375F,#BF5AF2", mensi: "#FF375F,#FF9F0A", intime: "#FF2D55,#AF52DE",
};
export const tile = (k, size = "") => `<span class="tile ${size}" style="background:linear-gradient(160deg,${GRAD[k] || GRAD.libre})">${(CATS[k] || CATS.libre).i}</span>`;
// pastille ronde de couleur avec pictogramme (listes façon iOS)
export const glyph = (svg, col) => `<span class="tile sm" style="background:${col}">${svg}</span>`;
export const calTile = (d) => `<span class="caltile"><i>${d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "")}</i><b>${d.getDate()}</b></span>`;
export const avatar = () => `<a class="me" href="#profil" aria-label="Compte, trophées et réglages"><span class="av ${state.me === "g" ? "g" : ""}">${state.me === "g" ? "G" : "C"}</span></a>`;
export const other = (s) => (s === "c" ? "g" : "c");
export const ini = (s) => (s === "c" ? "C" : "G");
export const name = (s) => state.members[s]?.name || NAMES[s];

export const ICON = {
  heart: '<svg viewBox="0 0 24 24" fill="#FF375F"><path d="M12 21s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M12 5v14M5 12h14"/></svg>',
  cam: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
};

/* dates (heure locale de l'iPhone) */
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export const parseDay = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const fmtDay = (s, o = { day: "numeric", month: "short" }) => (s ? parseDay(s).toLocaleDateString("fr-FR", o) : "");
export const fmtDT = (iso, o = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) => new Date(iso).toLocaleString("fr-FR", o);
export const fmtTime = (iso) => new Date(iso).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ");
export const euro = (n) => Number(n || 0).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
export function startOfWeek(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
export function startOfMonth(d = new Date()) { return new Date(d.getFullYear(), d.getMonth(), 1); }
export function relDays(date) {
  const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(date); b.setHours(0, 0, 0, 0);
  const n = Math.round((b - a) / 864e5);
  return n === 0 ? "aujourd’hui" : n === 1 ? "demain" : n === -1 ? "hier" : n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
}

/* ---------- état et données ---------- */
export const state = { me: null, email: null, members: {}, quests: [], memories: [], expenses: [], goals: [], goal_contribs: [], events: [], rewards: [] };
const ORDER = { quests: "created_at", memories: "day", expenses: "day", goals: "created_at", goal_contribs: "created_at", events: "starts_at", rewards: "redeemed_at" };
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);
export const emit = () => listeners.forEach((f) => f());

export async function load(table) {
  const { data, error } = await sb.from(table).select("*").order(ORDER[table], { ascending: false, nullsFirst: false }).limit(2000);
  if (error) { console.error(table, error); return; }
  state[table] = data;
}
export async function loadAll() {
  const { data: m } = await sb.from("members").select("*");
  for (const r of m || []) state.members[r.slot] = r;
  await Promise.all(Object.keys(ORDER).map(load));
}

export async function db(op) {
  const { data, error } = await op;
  if (error) { console.error(error); toast("Oups, ça n’a pas été enregistré. Réessaie."); throw error; }
  refresh();
  return data;
}
// recharge tout (petit volume de données) puis redessine ; regroupe les appels rapprochés
export function refresh(delay = 250) {
  clearTimeout(refresh.t);
  refresh.t = setTimeout(async () => { await loadAll(); emit(); }, delay);
}

/* notification push à l'autre */
export function notify(title, body, url = "/", tag) {
  sb.functions.invoke("notify", { body: { title, body, url, tag } }).catch(() => {});
}

/* ---------- progression ---------- */
export const DIFF = [["Facile", 10], ["Moyenne", 25], ["Difficile", 50], ["Légendaire", 100]];
const need = (L) => 200 + 50 * (L - 1);
// parcours du couple : [niveau, étape, récompense débloquée]
export const STAGES = [
  [1, "Nouveaux complices", null],
  [3, "Amoureux", "Bon pour un petit-déjeuner au lit, servi par l’autre"],
  [5, "Inséparables", "Bon pour une soirée surprise, organisée par celui qui a le moins de points"],
  [7, "Complices pour la vie", "Bon pour un dîner dans le restaurant de vos rêves"],
  [10, "Âmes sœurs", "Bon pour un week-end surprise, destination secrète"],
  [13, "Fiancés de cœur", "Bon pour une séance photo de couple"],
  [16, "Prêts pour le mariage", "Bon pour aller regarder les alliances, juste pour rêver"],
  [20, "Mariage", "Le grand oui. La suite, c’est à vous de l’écrire."],
];
export const TITLES = STAGES.map(([l, t]) => [l, t]);
/* Un bon « expérience » à CHAQUE niveau (2 → 20) : petites attentions fréquentes,
   grandes récompenses aux paliers. coquin:true = bon intime, affiché avec tact. */
export const LEVEL_REWARDS = {
  2:  ["Massage express", "Un massage de 15 minutes, sans téléphone."],
  3:  ["Petit-déjeuner au lit", "Servi par l’autre, un matin tranquille."],
  4:  ["Soirée « oui à tout »", "L’autre choisit tout : film, dîner, plaid."],
  5:  ["Soirée surprise", "Organisée par celui qui a le moins de points."],
  6:  ["Cadeau surprise", "Un petit cadeau, budget fixé ensemble."],
  7:  ["Dîner de rêve", "Le restaurant dont vous rêvez tous les deux."],
  8:  ["Carte coquine", "Une soirée à deux, l’autre mène le jeu.", true],
  9:  ["Bain à deux", "Bougies, musique, rien que vous."],
  10: ["Week-end surprise", "Destination secrète, préparée par l’un pour l’autre."],
  11: ["« Tu commandes ce soir »", "L’autre dit oui à une envie.", true],
  12: ["Journée sans écrans", "24 heures rien que vous deux."],
  13: ["Séance photo", "Un vrai moment de couple en images."],
  14: ["Nuit à l’hôtel", "Changer de décor, juste une nuit."],
  15: ["Un fantasme", "Choisi par celui qui franchit le palier.", true],
  16: ["Les alliances", "Aller les regarder, juste pour rêver."],
  17: ["Lettre d’amour", "Écrite à la main, lue à voix haute."],
  18: ["Mini lune de miel", "Un week-end rien que pour l’amour."],
  19: ["Première date, encore", "Refaire votre tout premier rendez-vous."],
  20: ["Mariage", "Le grand oui. La suite, c’est à vous de l’écrire."],
};
export function rewardList(L = levelInfo().L) {
  const used = new Set(state.rewards.map((r) => r.stage));
  return Object.entries(LEVEL_REWARDS).map(([lv, [t, d, coquin]]) => {
    const l = +lv;
    return { level: l, title: t, desc: d, coquin: !!coquin, state: used.has(l) ? "used" : L >= l ? "ready" : "locked" };
  });
}
export function stageInfo(L = levelInfo().L) {
  const i = STAGES.findLastIndex(([l]) => L >= l);
  return { cur: STAGES[i], next: STAGES[i + 1] || null, idx: i, unlocked: STAGES.slice(1, i + 1).filter((s) => s[2]) };
}
/* Rythme du couple : les points se gagnent par semaine, avec un plafond (on ne
   monte pas de niveau trop vite), et le couple perd des points pour chaque semaine
   complète passée sans la moindre avancée (« si on n'avance pas, on recule »). */
export const WEEK_CAP = 120;     // points du couple comptés au maximum par semaine
export const IDLE_PENALTY = 30;  // points perdus par semaine complète sans rien faire
const WEEK_MS = 6048e5;
const weekIndex = (t) => Math.floor(startOfWeek(new Date(t)).getTime() / WEEK_MS);

// tous les gestes qui rapportent des points, datés (mission validée, souvenir, rendez-vous passé, euro mis de côté)
function pointEvents() {
  const ev = [], now = Date.now();
  for (const q of state.quests) if (q.status === "validated" && (q.xp || 0) > 0) ev.push({ t: +new Date(q.validated_at || q.done_at || q.created_at), v: q.xp });
  for (const m of state.memories) if (m.day) ev.push({ t: +parseDay(m.day), v: 15 });
  for (const e of state.events) if (e.kind === "rdv" && e.starts_at && +new Date(e.starts_at) < now) ev.push({ t: +new Date(e.starts_at), v: 20 });
  for (const c of state.goal_contribs) if (c.created_at) ev.push({ t: +new Date(c.created_at), v: 5 });
  return ev.filter((e) => e.t && isFinite(e.t)).sort((a, b) => a.t - b.t);
}

export function paceInfo() {
  const ev = pointEvents();
  const nowW = weekIndex(Date.now());
  const weeks = new Map();
  for (const e of ev) { const w = weekIndex(e.t); weeks.set(w, (weeks.get(w) || 0) + e.v); }
  let earned = 0; for (const v of weeks.values()) earned += Math.min(v, WEEK_CAP);
  // on ne punit que l'inactivité ACTUELLE : les semaines complètes consécutives sans
  // rien juste avant maintenant (la semaine en cours a toujours un sursis). Reprendre une
  // mission remet le compteur à zéro — c'est une pression, pas une punition du passé.
  let idleStreak = 0, firstW = null;
  if (ev.length) {
    firstW = weekIndex(ev[0].t);
    if (!weeks.get(nowW)) for (let w = nowW - 1; w >= firstW && !weeks.get(w); w--) idleStreak++;
  }
  const penalty = idleStreak * IDLE_PENALTY;
  const xp = Math.max(0, earned - penalty);
  const weekRaw = weeks.get(nowW) || 0;
  return {
    xp, earned, penalty, idleStreak, started: ev.length > 0,
    weekPts: Math.min(weekRaw, WEEK_CAP), weekRaw, weekCap: WEEK_CAP,
    weekLeft: Math.max(0, WEEK_CAP - weekRaw), atCap: weekRaw >= WEEK_CAP,
  };
}
export function coupleXP() { return paceInfo().xp; }

/* Statut du moment : on lit l'activité récente du couple (missions demandées,
   validées, souvenirs) et on en tire une humeur, affichée de façon attirante.
   Ex. : une série de missions coquines coup sur coup → « en feu » 🔥. */
export function moodNow() {
  const now = Date.now(), H = 3600e3, D = 24 * H;
  const Q = state.quests || [];
  const madeAge = (q) => now - +new Date(q.created_at || now);
  const sentIntime = (slot, win) => Q.filter((q) => q.category === "intime" && q.from_slot === slot && q.created_at && madeAge(q) <= win).length;
  const g3 = sentIntime("g", 3 * D), c3 = sentIntime("c", 3 * D), g1 = sentIntime("g", H * 24), c1 = sentIntime("c", H * 24);
  const gHot = g3 >= 3 || g1 >= 2, cHot = c3 >= 3 || c1 >= 2;

  // 🔥 l'un·e ou les deux : des idées coquines coup sur coup
  if (gHot && cHot)
    return { key: "hot", emoji: "🔥", title: "Vous êtes en feu tous les deux", sub: "Les idées coquines fusent des deux côtés… la soirée promet.", grad: "#FF2D55,#BF5AF2", href: "#missions" };
  if (gHot || cHot) {
    const s = gHot ? "g" : "c", n = gHot ? g3 : c3;
    return { key: "hot", emoji: "🔥", slot: s, title: `${name(s)} est d’humeur coquine`,
      sub: n >= 4 ? "Plusieurs attentions brûlantes en très peu de temps. Carrément en feu." : "Des idées coquines coup sur coup… ça chauffe entre vous.", grad: "#FF375F,#FF2D55", href: "#missions" };
  }
  // 💕 une parenthèse intime validée récemment
  if (Q.some((q) => q.category === "intime" && q.status === "validated" && q.validated_at && now - +new Date(q.validated_at) <= 5 * D))
    return { key: "love", emoji: "💕", title: "Vous filez le parfait amour", sub: "Une parenthèse rien qu’à vous, tout récemment.", grad: "#FF375F,#BF5AF2", href: "#accueil" };
  // 🥂 un apéro se prépare
  if (Q.some((q) => q.category === "apero" && q.created_at && madeAge(q) <= 3 * D))
    return { key: "fete", emoji: "🥂", title: "Ambiance bulles", sub: "Un apéro se prépare. Au champagne, forcément.", grad: "#FFD60A,#FF9F0A", href: "#missions" };
  // ⭐ semaine productive
  const valWeek = Q.filter((q) => q.status === "validated" && q.validated_at && new Date(q.validated_at) >= startOfWeek()).length;
  if (valWeek >= 4)
    return { key: "top", emoji: "⭐", title: "Au sommet cette semaine", sub: `${valWeek} missions validées. Quel duo.`, grad: "#30D158,#0A84FF", href: "#profil" };
  // 🍽️ gourmands
  if (Q.some((q) => q.category === "resto" && q.created_at && madeAge(q) <= 7 * D))
    return { key: "food", emoji: "🍽️", title: "Mode gourmand", sub: "Une belle table en vue.", grad: "#FF9F0A,#FF375F", href: "#missions" };
  // 🌸 souvenirs récents
  if ((state.memories || []).some((m) => m.day && now - +parseDay(m.day) <= 7 * D))
    return { key: "soft", emoji: "🌸", title: "Des souvenirs plein la tête", sub: "Vous avez immortalisé un moment tout récemment.", grad: "#BF5AF2,#5E5CE6", href: "#agenda" };
  // 🌙 tout calme
  return { key: "calm", emoji: "🌙", title: "Tout doux en ce moment", sub: "Un petit geste, et l’étincelle repart.", grad: "#5E5CE6,#30B0C7", href: "#missions" };
}
export function levelInfo(xp = coupleXP()) {
  let L = 1, rest = xp;
  while (rest >= need(L)) { rest -= need(L); L++; }
  const title = [...TITLES].reverse().find(([l]) => L >= l)[1];
  return { L, cur: rest, need: need(L), title, xp };
}
const credited = (q) => (q.to_slot === "both" ? ["c", "g"] : [q.done_by || q.to_slot]);
export function questScore(slot, since) {
  return state.quests.filter((q) => q.status === "validated" && q.validated_at && new Date(q.validated_at) >= since && credited(q).includes(slot)).length;
}
export function balance() {
  // > 0 : Garence doit à Cleyton ; < 0 : Cleyton doit à Garence
  return state.expenses.reduce((s, e) => {
    const a = Number(e.amount) * (e.split === "half" ? 0.5 : 1);
    return s + (e.paid_by === "c" ? a : -a);
  }, 0);
}
export const goalSaved = (id) => state.goal_contribs.filter((c) => c.goal_id === id).reduce((s, c) => s + Number(c.amount), 0);

export function badges() {
  const V = state.quests.filter((q) => q.status === "validated");
  const cat = (c) => V.filter((q) => q.category === c);
  const restos = state.quests.filter((q) => q.category === "resto" && q.rating).length;
  const reached = state.goals.some((g) => goalSaved(g.id) >= Number(g.target));
  const coffee = V.filter((q) => /caf[ée]|latte|cappu|expresso|espresso/i.test(q.title)).length;
  const champagne = cat("apero").some((q) => /champ|bulles/i.test(q.title + " " + (q.message || "")));
  const laughs = state.quests.filter((q) => /fou rire|mdr|ptdr|😂|🤣|haha/i.test(q.title + " " + (q.message || ""))).length;
  const leg = V.some((q) => (q.xp || 0) >= 100);
  const triedAll = ["resto", "salle", "cine", "abbaye", "apero", "intime"].every((c) => cat(c).length >= 1);
  const wkm = new Map();
  for (const e of pointEvents()) wkm.set(weekIndex(e.t), (wkm.get(weekIndex(e.t)) || 0) + e.v);
  let bestCap = 0, run = 0, prev = null;
  for (const w of [...wkm.keys()].sort((a, b) => a - b)) {
    if ((wkm.get(w) || 0) < WEEK_CAP) { run = 0; prev = w; continue; }
    run = (prev !== null && w === prev + 1) ? run + 1 : 1; prev = w; if (run > bestCap) bestCap = run;
  }
  // [titre, description, débloqué, dessin, secret]
  return [
    ["Premier pas", "Une mission validée", V.length >= 1, "M24 8l4 10h10l-8 7 3 11-9-6-9 6 3-11-8-7h10z"],
    ["Critique gastronomique", "10 restos notés", restos >= 10, "M17 8v14M14 8v8a3 3 0 0 0 6 0V8M17 22v18M32 40V8c-4 2-6 8-6 14h6"],
    ["Duo de choc", "10 séances de salle", cat("salle").length >= 10, "M8 20v8M13 15v18M35 15v18M40 20v8M13 24h22"],
    ["Cinéphiles", "20 films ensemble", cat("cine").length >= 20, "M9 16h30v22H9zM9 16l6-8M19 16l6-8M29 16l6-8"],
    ["Bulles d’or", "Une soirée champagne", champagne, "M18 6h12l-2 14a4 4 0 0 1-8 0zM24 24v14M19 40h10M21 11h1M26 14h1M23 17h1"],
    ["Collègues & amoureux", "5 missions à l’Abbaye", cat("abbaye").length >= 5, "M10 40V22l14-12 14 12v18M24 10V5M21.5 7h5M20 40v-9h8v9"],
    ["Fou rire", "Badge secret", laughs >= 3, "M16 20h2M30 20h2M15 28c4 6 14 6 18 0M24 6a18 18 0 1 0 0 36 18 18 0 0 0 0-36z", true],
    ["Livreur de café", "3 missions café", coffee >= 3, "M12 18h20v10a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8zM32 21h3a4 4 0 0 1 0 8h-3M17 10c0 2 2 2 2 4M23 10c0 2 2 2 2 4"],
    ["Mensiversaires", "6 mensiversaires fêtés", cat("mensi").length >= 6, "M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z"],
    ["Habitués des dates", "10 rendez-vous passés", state.events.filter((e) => e.kind === "rdv" && e.starts_at && new Date(e.starts_at) < new Date()).length >= 10, "M10 12h28v26H10zM10 20h28M17 8v8M31 8v8"],
    ["Économes", "Un projet financé", reached, "M10 30h28v8H10zM14 30V20h20v10M24 20v-8M19 14h10"],
    ["Complicité", "10 missions intimes", cat("intime").length >= 10, "M24 40c-8 0-14-6-14-13 0-6 4-10 7-13 1 3 3 4 5 4-1-6 2-11 6-13 0 6 4 8 7 12 2 3 3 6 3 10 0 7-6 13-14 13z"],
    ["Âmes sœurs", "Atteindre l’étape Âmes sœurs", levelInfo().L >= 10, "M8 36l6-20 10 10 10-10 6 20z"],
    ["Prêts pour le mariage", "Atteindre le niveau 16", levelInfo().L >= 16, "M18 28a8 8 0 1 0 0 .1M30 28a8 8 0 1 0 0 .1M20 12l4-5 4 5-4 4z"],
    ["En feu", "4 semaines d’affilée au plafond", bestCap >= 4, "M24 8c3 5 1 8 4 11 2 2 4 5 4 8a8 8 0 0 1-16 0c0-3 1-5 3-7 1 2 2 3 4 3-2-4-2-9 1-15z"],
    ["Marathon de l’amour", "12 semaines d’affilée au plafond", bestCap >= 12, "M18 6l6 11 6-11M24 19a11 11 0 1 0 0 22 11 11 0 0 0 0-22zM24 25l2 4 4 .6-3 3 .7 4-3.7-2-3.7 2 .7-4-3-3 4-.6z"],
    ["Légende", "Une mission légendaire validée", leg, "M9 32l2-16 7 7 6-13 6 13 7-7 2 16zM9 34h30v4H9z"],
    ["Increvables", "50 missions validées", V.length >= 50, "M24 6a18 18 0 1 0 0 36 18 18 0 0 0 0-36zM15 24l6 6 11-13"],
    ["Centurions", "100 missions validées", V.length >= 100, "M14 10c-4 8-4 20 10 28M34 10c4 8 4 20-10 28M24 20v18"],
    ["Touche-à-tout", "Toutes les catégories essayées", triedAll, "M24 6a18 18 0 1 0 2 36c3 0 3-4 1-5s-1-5 2-5h4a8 8 0 0 0 8-9C40 14 33 6 24 6zM16 21a2 2 0 1 0 0 .1M21 15a2 2 0 1 0 0 .1M28 15a2 2 0 1 0 0 .1M33 21a2 2 0 1 0 0 .1"],
  ];
}
export const badgeSvg = (d, on) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="${on ? "#3a3000" : "#1c1c1e"}" stroke="${on ? "#FFD60A" : "#38383a"}" stroke-width="1.5"/><path d="${d}" fill="none" stroke="${on ? "#FFD60A" : "#636366"}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

/* ---------- photos ---------- */
const urlCache = new Map();
export async function photoUrl(path) {
  if (!path) return null;
  const c = urlCache.get(path);
  if (c && c.exp > Date.now()) return c.url;
  const { data } = await sb.storage.from("photos").createSignedUrl(path, 3600 * 6);
  if (data?.signedUrl) urlCache.set(path, { url: data.signedUrl, exp: Date.now() + 3600 * 5e3 });
  return data?.signedUrl || null;
}
export async function uploadPhoto(file) {
  const img = await createImageBitmap(file).catch(() => null);
  let blob = file;
  if (img) {
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    blob = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.82));
  }
  const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.jpg`;
  const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg" });
  if (error) { toast("La photo n’a pas pu être envoyée."); throw error; }
  return path;
}
export async function fillPhotos(root) {
  for (const el of $$("[data-photo]", root)) {
    const u = await photoUrl(el.dataset.photo);
    if (!u) continue;
    if (el.tagName === "IMG") el.src = u; else el.style.backgroundImage = `url("${u}")`;
  }
}

/* ---------- interface commune ---------- */
export function toast(t) {
  const el = $("#toast"); el.textContent = t; el.style.display = "block";
  clearTimeout(toast.t); toast.t = setTimeout(() => (el.style.display = "none"), 2600);
}

let soundOn = false;
try { soundOn = localStorage.getItem("duo-sound") === "1"; } catch {}
export const sound = { get on() { return soundOn; }, set on(v) { soundOn = v; try { localStorage.setItem("duo-sound", v ? "1" : "0"); } catch {} } };

/* Personnalisation du couple : des palettes de l'emblème « Notre lien » et un nom
   de couple se débloquent en montant de niveau. Choix gardé sur cet appareil. */
export const PALETTES = [
  { id: "ocean", name: "Océan & Rose", c: "#0A84FF", g: "#FF375F", lvl: 1 },
  { id: "crepuscule", name: "Crépuscule", c: "#FF9F0A", g: "#BF5AF2", lvl: 5 },
  { id: "neon", name: "Néon", c: "#64D2FF", g: "#FF2D55", lvl: 8 },
  { id: "foret", name: "Forêt & Or", c: "#30D158", g: "#FFD60A", lvl: 11 },
  { id: "amethyste", name: "Améthyste", c: "#5E5CE6", g: "#FF375F", lvl: 14 },
  { id: "orrose", name: "Or rose", c: "#FFD60A", g: "#FF8FA3", lvl: 20 },
];
export const CNAME_LEVEL = 6; // niveau qui débloque le nom du couple personnalisé
let paletteId = "ocean", cname = "";
try { paletteId = localStorage.getItem("nous-palette") || "ocean"; } catch {}
try { cname = localStorage.getItem("nous-cname") || ""; } catch {}
export const activePalette = () => PALETTES.find((p) => p.id === paletteId) || PALETTES[0];
export const paletteUnlocked = (p, L = levelInfo().L) => L >= p.lvl;
export function applyPalette() { const p = activePalette(), s = document.documentElement && document.documentElement.style; if (!s) return; s.setProperty("--cc", p.c); s.setProperty("--gc", p.g); }
export function setPalette(id) { if (!PALETTES.some((p) => p.id === id)) return; paletteId = id; try { localStorage.setItem("nous-palette", id); } catch {} applyPalette(); }
export const coupleName = () => cname;
export function setCoupleName(v) { cname = String(v || "").trim().slice(0, 24); try { localStorage.setItem("nous-cname", cname); } catch {} }
applyPalette();
// Sons synthétisés dans l'esprit des sons système Apple : doux, cristallins, très courts
let ac = null, bus = null;
function audio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    bus = ac.createGain(); bus.gain.value = 0.9; bus.connect(comp);
    // petite réverbération « pièce » pour l'espace et la brillance
    const len = ac.sampleRate * 0.9, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const rv = ac.createConvolver(); rv.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.22;
    bus.connect(rv).connect(wet).connect(comp);
  }
  if (ac.state === "suspended") ac.resume();
  return ac;
}
// Cloche de verre : fondamentale + partiels inharmoniques qui s'éteignent vite
function bell(f, at, dur, vol, parts = [[1, 1], [2.76, 0.28], [5.4, 0.08]]) {
  parts.forEach(([m, v]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = f * m;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol * v, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur / (m > 1 ? m * 0.7 : 1));
    o.connect(g).connect(bus); o.start(at); o.stop(at + dur + 0.05);
  });
}
function noise(at, dur, vol, f0, f1, q = 1.2) {
  const n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = buf;
  const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q;
  bp.frequency.setValueAtTime(f0, at); bp.frequency.exponentialRampToValueAtTime(f1, at + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  n.connect(bp).connect(g).connect(bus); n.start(at); n.stop(at + dur);
}
const SOUNDS = {
  // clic de clavier / interrupteur
  tick: (t) => { bell(1800, t, 0.035, 0.05, [[1, 1]]); noise(t, 0.02, 0.05, 4000, 3000, 0.8); },
  // validation douce, deux notes montantes
  done: (t) => { bell(1318.5, t, 0.45, 0.11); bell(1975.5, t + 0.085, 0.7, 0.1); },
  // paiement réussi : ding clair et net
  pay: (t) => { bell(1567.98, t, 0.5, 0.1); bell(2093, t + 0.11, 0.9, 0.12); },
  // envoi : « swoosh » descendant comme l'envoi d'un e-mail
  send: (t) => { noise(t, 0.38, 0.22, 2600, 500, 0.9); bell(880, t + 0.26, 0.25, 0.03, [[1, 1]]); },
  // réussite : petit arpège cristallin et une étincelle
  win: (t) => {
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => bell(f, t + i * 0.075, i === 3 ? 1.6 : 0.6, 0.1));
    bell(4186, t + 0.34, 0.9, 0.025, [[1, 1], [1.5, 0.4]]);
  },
};
export function blip(kind = "done") {
  if (!soundOn) return;
  try { audio(); (SOUNDS[kind] || SOUNDS.done)(ac.currentTime + 0.01); } catch {}
}

export function win(title, sub, xp) {
  const before = levelInfo().L;
  $("#winT").textContent = title;
  $("#winS").textContent = sub; $("#winX").textContent = "0";
  $("#win .gain").hidden = !xp;
  const bub = $("#win .bubbles");
  if (bub && !bub.children.length) bub.innerHTML = Array.from({ length: 22 }, () => { const z = 4 + Math.random() * 9; return `<i style="left:${Math.random() * 100}%;width:${z}px;height:${z}px;--d:${(1.6 + Math.random() * 1.6).toFixed(2)}s;--w:${(Math.random() * 1.2).toFixed(2)}s;--x:${(Math.random() * 40 - 20).toFixed(0)}px"></i>`; }).join("");
  $("#win").classList.add("on"); blip("win");
  if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let n = 0; const step = () => { n = Math.min(xp, n + Math.ceil(xp / 18)); $("#winX").textContent = n; if (n < xp) setTimeout(step, reduce ? 0 : 40); };
  setTimeout(step, reduce ? 0 : 350);
  clearTimeout(win.t);
  win.t = setTimeout(() => { $("#win").classList.remove("on"); }, 2800);
  return before;
}
export function checkLevelUp(before) {
  const L = levelInfo().L;
  if (L <= before) return;
  const st = STAGES.find(([l]) => l > before && l <= L);
  setTimeout(() => {
    if (st) win(`Nouvelle étape : ${st[1]}`, st[2] ? `Récompense débloquée · ${st[2]}` : "", 0);
    else { toast(`Niveau ${L} débloqué pour le couple`); blip("win"); }
  }, 2900);
}

/* feuille en bas d'écran : html du formulaire, onSubmit(form) */
export function sheet(html, onSubmit, onReady) {
  const s = $("#sheet");
  s.innerHTML = `<form novalidate><div class="grab"></div>${html}</form>`;
  s.classList.add("on");
  const f = $("form", s);
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("button[type=submit]", f) || $("button:not([type])", f);
    if (btn) btn.disabled = true;
    try { if ((await onSubmit(f)) !== false) closeSheet(); } catch {} finally { if (btn) btn.disabled = false; }
  });
  f.addEventListener("click", (e) => {
    const c = e.target.closest("[data-chip]");
    if (c) { for (const x of $$(`[data-chip="${c.dataset.chip}"]`, f)) x.setAttribute("aria-pressed", x === c); f.dispatchEvent(new Event("chipchange")); }
    if (e.target.closest("[data-close]")) closeSheet();
  });
  onReady && onReady(f);
  return f;
}
export function closeSheet() { $("#sheet").classList.remove("on"); $("#sheet").innerHTML = ""; }
export const chip = (group, value, label, on) => `<button type="button" class="chip" data-chip="${group}" data-v="${esc(value)}" aria-pressed="${!!on}">${esc(label)}</button>`;
export const chipVal = (f, group) => $(`[data-chip="${group}"][aria-pressed=true]`, f)?.dataset.v;

/* bouton qui demande une confirmation par second appui */
export function confirmTap(btn, label = "Toucher encore pour confirmer") {
  if (btn.dataset.armed) return true;
  btn.dataset.armed = "1"; const old = btn.textContent; btn.textContent = label;
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = old; }, 3000);
  return false;
}
