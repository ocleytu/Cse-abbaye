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
export const IL = { c: "Il va apprécier", g: "Elle va apprécier" };
export const other = (s) => (s === "c" ? "g" : "c");
export const ini = (s) => (s === "c" ? "C" : "G");
export const name = (s) => state.members[s]?.name || NAMES[s];

export const ICON = {
  heart: '<svg viewBox="0 0 24 24" fill="#ff2e88"><path d="M12 21s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z"/></svg>',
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
export const state = { me: null, email: null, members: {}, quests: [], memories: [], expenses: [], goals: [], goal_contribs: [], events: [] };
const ORDER = { quests: "created_at", memories: "day", expenses: "day", goals: "created_at", goal_contribs: "created_at", events: "starts_at" };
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
export const TITLES = [[1, "Nouveaux complices"], [3, "Duo en rodage"], [5, "Duo de choc"], [8, "Les inséparables"], [12, "Légendes de Paris"], [16, "Couple mythique"]];
export function coupleXP() {
  const q = state.quests.filter((x) => x.status === "validated").reduce((s, x) => s + (x.xp || 0), 0);
  const now = Date.now();
  const dates = state.events.filter((e) => e.kind === "rdv" && e.starts_at && new Date(e.starts_at) < now).length;
  return q + state.memories.length * 15 + dates * 20 + state.goal_contribs.length * 5;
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
  const m0 = startOfMonth();
  const datesMonth = state.events.filter((e) => e.kind === "rdv" && e.starts_at && new Date(e.starts_at) >= m0 && new Date(e.starts_at) <= new Date()).length;
  const reached = state.goals.some((g) => goalSaved(g.id) >= Number(g.target));
  const coffee = V.filter((q) => /caf[ée]|latte|cappu|expresso|espresso/i.test(q.title)).length;
  return [
    ["Premier pas", "Une quête validée", V.length >= 1, "M24 8l4 10h10l-8 7 3 11-9-6-9 6 3-11-8-7h10z"],
    ["Livreur de café", "3 quêtes café validées", coffee >= 3, "M12 18h20v10a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8zM32 21h3a4 4 0 0 1 0 8h-3M17 10c0 2 2 2 2 4M23 10c0 2 2 2 2 4"],
    ["Chasseurs de quêtes", "25 quêtes validées", V.length >= 25, "M10 38l14-28 14 28zM24 22v7M24 33v1"],
    ["Légendaire", "Une quête légendaire", V.some((q) => q.difficulty === 3), "M24 6l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z"],
    ["Inséparables", "5 quêtes du couple", V.filter((q) => q.to_slot === "both").length >= 5, "M17 34s-9-5.5-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12zM31 34s-9-5.5-9-12"],
    ["10 dates ce mois-ci", "10 rendez-vous ce mois", datesMonth >= 10, "M9 12h30v26H9zM9 19h30M16 8v7M32 8v7M17 28l5 4 9-9"],
    ["Explorateurs", "10 souvenirs sur la carte", state.memories.length >= 10, "M24 6a10 10 0 0 0-10 10c0 8 10 22 10 22s10-14 10-22A10 10 0 0 0 24 6zM24 20a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"],
    ["Globe-trotteurs", "3 voyages", state.memories.filter((m) => m.kind === "voyage").length >= 3, "M24 8a16 16 0 1 0 0 32 16 16 0 0 0 0-32zM8 24h32M24 8c-6 6-6 26 0 32M24 8c6 6 6 26 0 32"],
    ["Économes", "Un gros coup financé", reached, "M10 30h28v8H10zM14 30V20h20v10M24 20v-8M19 14h10"],
    ["Comptes clairs", "Solde à zéro, 10 dépenses", state.expenses.length >= 10 && Math.abs(balance()) < 1, "M24 8v32M16 16h12a4 4 0 0 1 0 8h-8a4 4 0 0 0 0 8h12"],
    ["Mémoire d’éléphant", "5 anniversaires notés", state.events.filter((e) => e.kind === "anniv").length >= 5, "M12 22h24v16H12zM10 16h28v6H10zM24 16v22M24 16c-4-6-10-6-8-1M24 16c4-6 10-6 8-1"],
    ["Niveau 10", "Le couple atteint le niveau 10", levelInfo().L >= 10, "M8 36l6-20 10 10 10-10 6 20z"],
  ];
}
export const badgeSvg = (d, on) => `<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="${on ? "#2c1458" : "#1b1838"}" stroke="${on ? "#ffd447" : "#343062"}" stroke-width="2"/><path d="${d}" fill="none" stroke="${on ? "#ffd447" : "#aea3d4"}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;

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
let ac = null;
export function blip(kind = "tick") {
  if (!soundOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime, notes = kind === "win" ? [523, 659, 784, 1047] : [660];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "square"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.08, t + i * 0.11 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.11 + (kind === "win" && i === 3 ? 0.5 : 0.12));
      o.connect(g).connect(ac.destination); o.start(t + i * 0.11); o.stop(t + i * 0.11 + 0.6);
    });
  } catch {}
}

export function win(title, sub, xp) {
  const before = levelInfo().L;
  $("#winT").innerHTML = esc(title).replace(" ", "<br>");
  $("#winS").textContent = sub; $("#winX").textContent = "0";
  $("#win").classList.add("on"); blip("win");
  if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let n = 0; const step = () => { n = Math.min(xp, n + Math.ceil(xp / 18)); $("#winX").textContent = n; if (n < xp) setTimeout(step, reduce ? 0 : 40); };
  setTimeout(step, reduce ? 0 : 350);
  clearTimeout(win.t);
  win.t = setTimeout(() => { $("#win").classList.remove("on"); }, 2600);
  return before;
}
export function checkLevelUp(before) {
  const L = levelInfo().L;
  if (L > before) setTimeout(() => { toast(`Niveau ${L} débloqué pour le couple`); blip("win"); }, 2800);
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
