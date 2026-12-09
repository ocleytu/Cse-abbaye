import { sb, $, $$, esc, state, loadAll, onChange, refresh, toast, closeSheet, ICON } from "./core.js";
import { refreshPush } from "./push.js";
import * as home from "./views/home.js";
import * as missions from "./views/missions.js";
import * as budget from "./views/budget.js";
import * as agenda from "./views/agenda.js";
import * as profil from "./views/profile.js";

const VIEWS = { accueil: home, missions, budget, agenda, profil };
const FAB = {
  missions: ["Nouvelle mission", () => missions.newQuest()],
  budget: ["Dépense", () => budget.newExpense()],
  agenda: ["Date", () => agenda.newEvent()],
};
const app = $("#app");
let current = null;

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

/* Pas de zoom, comme une app native : on bloque le pincement de Safari et le double-tap */
["gesturestart", "gesturechange", "gestureend"].forEach((ev) => document.addEventListener(ev, (e) => e.preventDefault(), { passive: false }));
let lastTap = 0;
document.addEventListener("touchend", (e) => { const n = Date.now(); if (n - lastTap < 350) e.preventDefault(); lastTap = n; }, { passive: false });

/* ---------- connexion par mot de passe (un nom + un mot de passe, sans e-mail) ---------- */
// Identifiants internes : ne servent qu'à la connexion, aucun e-mail n'est envoyé.
const ACCOUNTS = [
  { slot: "c", name: "Cleyton", email: "cleyton@nous.app" },
  { slot: "g", name: "Garence", email: "garence@nous.app" },
];
const LAST = "nous-who";

function loginScreen(msg = "") {
  $("#nav").hidden = true; $("#fab").hidden = true;
  let who = ACCOUNTS.find((a) => a.slot === localStorage.getItem(LAST)) || ACCOUNTS[0];
  app.innerHTML = `<div class="login"><div class="hello"><span class="appicon xl" aria-hidden="true"></span><h1 class="wordmark">Nous<i></i></h1><p>Cleyton & Garence · depuis le 11.11.2025</p></div>
    <form id="lf"><div class="lbl">Qui se connecte ?</div>
      <div class="who" role="group" aria-label="Qui se connecte">
        ${ACCOUNTS.map((a) => `<button type="button" class="whob${a.slot === who.slot ? " on" : ""}" data-slot="${a.slot}" aria-pressed="${a.slot === who.slot}"><span class="wa" aria-hidden="true">${esc(a.name[0])}</span>${esc(a.name)}</button>`).join("")}
      </div>
      <label><span class="sub2">Mot de passe</span>
        <span class="pwrap"><input name="pw" type="password" autocomplete="current-password" required minlength="6" placeholder="Votre mot de passe">
        <button type="button" class="peye" id="peye" aria-label="Afficher le mot de passe">👁</button></span></label>
      <button class="btn">Entrer</button>
      <div class="hint" id="lhint">Première fois ? Le mot de passe que vous tapez devient le vôtre.</div>
      <div class="err" id="lerr">${esc(msg)}</div></form></div>`;

  const setWho = (slot) => { who = ACCOUNTS.find((a) => a.slot === slot); $$(".whob", app).forEach((b) => { const on = b.dataset.slot === slot; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); };
  $$(".whob", app).forEach((b) => (b.onclick = () => setWho(b.dataset.slot)));
  $("#peye").onclick = () => { const i = $("input[name=pw]", app); i.type = i.type === "password" ? "text" : "password"; };

  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const pw = e.target.pw.value;
    if (pw.length < 6) { $("#lerr").textContent = "Le mot de passe fait au moins 6 caractères."; return; }
    const btn = $("button.btn", e.target); btn.disabled = true; btn.textContent = "Connexion…";
    $("#lerr").textContent = "";
    localStorage.setItem(LAST, who.slot);
    const err = await signIn(who.email, pw);
    btn.disabled = false; btn.textContent = "Entrer";
    if (err) $("#lerr").textContent = err;
  };
}

// 1re connexion d'un compte = création du mot de passe ; ensuite = vérification.
async function signIn(email, password) {
  let { error } = await sb.auth.signInWithPassword({ email, password });
  if (!error) return "";
  if (/confirm/i.test(error.message)) return "Compte à activer côté réglages. Préviens Cleyton.";
  if (!/invalid login|credentials/i.test(error.message)) return "Connexion impossible. Réessaie dans un instant.";
  // Identifiants refusés : soit c'est la toute première fois (on crée le compte), soit le mot de passe est faux.
  const up = await sb.auth.signUp({ email, password });
  if (!up.error) {
    if (up.data.session) return "";                 // compte créé et connecté
    return "Compte presque prêt : il reste à activer la connexion côté réglages (je t’explique).";
  }
  if (/already|registered|exists/i.test(up.error.message)) return "Mot de passe incorrect.";
  if (/not allowed|autoris|member/i.test(up.error.message)) return "Ce compte n’a pas accès à Nous.";
  if (/at least|6 char|weak|short/i.test(up.error.message)) return "Mot de passe trop court (6 caractères minimum).";
  return "Connexion impossible. Réessaie dans un instant.";
}

/* ---------- démarrage ---------- */
let started = false;
async function start(session) {
  if (started) return; started = true;
  app.innerHTML = '<div class="spinner">Chargement de la partie…</div>';
  state.email = session.user.email;
  const { data: slot, error: slotErr } = await sb.rpc("my_slot");
  // Erreur réseau : on NE déconnecte PAS (la session reste), on propose de réessayer.
  if (slotErr) {
    started = false;
    app.innerHTML = `<div class="login"><div class="hello"><span class="appicon xl" aria-hidden="true"></span><h1 class="wordmark">Nous<i></i></h1><p>Connexion un peu lente…</p></div>
      <button class="btn" id="retry" style="max-width:280px;margin:0 auto">Réessayer</button></div>`;
    $("#retry").onclick = () => start(session);
    return;
  }
  // Compte réellement sans accès : là seulement on se déconnecte.
  if (!slot) { await sb.auth.signOut(); started = false; return loginScreen("Ce compte n’a pas accès à Nous."); }
  state.me = slot;
  await loadAll();
  app.innerHTML = Object.keys(VIEWS).map((k) => `<section class="view" id="v-${k}" hidden></section>`).join("");
  for (const [k, v] of Object.entries(VIEWS)) v.bind && v.bind($("#v-" + k));
  $("#nav").hidden = false;
  route();
  onChange(() => current && VIEWS[current].render($("#v-" + current)));
  sb.channel("duo").on("postgres_changes", { event: "*", schema: "public" }, () => refresh(150)).subscribe();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(0); });
  refreshPush().catch(() => {});
}

const VIEW_PREF = "nous-view";
function route() {
  if (!state.me) return;
  const h = location.hash.slice(1);
  // Pas de hash à l'ouverture : on rouvre là où l'utilisateur s'était arrêté (réglage mémorisé)
  let v = VIEWS[h] ? h : (VIEWS[localStorage.getItem(VIEW_PREF)] ? localStorage.getItem(VIEW_PREF) : "accueil");
  if (v === "profil" && !h) v = "accueil"; // on ne rouvre pas sur l'écran Compte
  try { localStorage.setItem(VIEW_PREF, v); } catch {}
  const changed = v !== current; current = v;
  for (const s of $$(".view")) s.hidden = s.id !== "v-" + v;
  for (const b of $$("#nav button")) b.dataset.v === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  const fab = FAB[v];
  $("#fab").hidden = !fab;
  if (fab) $("#fab").innerHTML = ICON.plus + esc(fab[0]);
  $(".wrap").classList.toggle("fabpad", !!fab);
  VIEWS[v].render($("#v-" + v));
  if (changed) window.scrollTo(0, 0);
}
addEventListener("hashchange", () => { closeSheet(); route(); });
$("#nav").onclick = (e) => { const b = e.target.closest("button"); if (b) location.hash = b.dataset.v; };
$("#fab").onclick = () => FAB[current]?.[1]();
$("#sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") closeSheet(); });
$("#win").onclick = () => $("#win").classList.remove("on");

sb.auth.onAuthStateChange((ev, session) => { if (session && !started) start(session); });
const { data: { session } } = await sb.auth.getSession();
if (session) start(session); else loginScreen();
addEventListener("offline", () => toast("Hors connexion : les changements ne seront pas enregistrés"));
