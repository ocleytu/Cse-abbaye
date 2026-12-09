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

/* ---------- connexion par e-mail (code à 6 chiffres ou lien magique) ---------- */
function loginScreen(msg = "") {
  $("#nav").hidden = true; $("#fab").hidden = true;
  app.innerHTML = `<div class="login"><div class="hello"><span class="appicon xl" aria-hidden="true"></span><h1 class="wordmark">Nous<i></i></h1><p>Cleyton & Garence · depuis le 11.11.2025</p></div>
    <form id="lf"><div class="lbl">Connexion</div>
      <label><span class="sub2">Ton adresse e-mail</span><input name="email" type="email" autocomplete="email" required placeholder="toi@exemple.fr"></label>
      <button class="btn">Recevoir mon code</button><div class="err" id="lerr">${esc(msg)}</div></form></div>`;
  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim().toLowerCase();
    const btn = $("button", e.target); btn.disabled = true; btn.textContent = "Envoi…";
    const err = await sendCode(email);
    btn.disabled = false; btn.textContent = "Recevoir mon code";
    if (err) { $("#lerr").textContent = err; return; }
    codeScreen(email);
  };
}
// Code en attente gardé 1 h : sur iPhone, l'app peut se recharger pendant qu'on lit l'e-mail
const PENDING = "nous-pending";
const pending = () => { try { const p = JSON.parse(localStorage.getItem(PENDING)); return p && Date.now() - p.t < 36e5 ? p : null; } catch { return null; } };
async function sendCode(email) {
  const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin } });
  if (error) return /database|not allowed|autoris/i.test(error.message) ? "Cette adresse n’est pas autorisée." : /rate|seconds|security/i.test(error.message) ? "Trop de demandes. Réessaie dans une minute." : "Envoi impossible. Vérifie l’adresse.";
  localStorage.setItem(PENDING, JSON.stringify({ email, t: Date.now() }));
  return "";
}
function codeScreen(email) {
  app.innerHTML = `<div class="login"><div class="hello"><span class="appicon xl" aria-hidden="true"></span><h1 class="wordmark">Nous<i></i></h1><p>Cleyton & Garence · depuis le 11.11.2025</p></div>
    <form id="cf"><div class="lbl">Code reçu par e-mail</div>
      <div class="sub2">Envoyé à ${esc(email)}. Tape les chiffres du <b>dernier</b> e-mail reçu (vérifie aussi les spams).</div>
      <input name="code" inputmode="numeric" pattern="[0-9 ]*" autocomplete="one-time-code" maxlength="10" required placeholder="123456" style="font-size:28px;letter-spacing:6px;text-align:center">
      <button class="btn">Entrer</button><button type="button" class="btn g" id="again">Renvoyer un code</button><button type="button" class="btn g" id="back">Changer d’adresse</button><div class="err" id="lerr"></div></form></div>`;
  $("#back").onclick = () => { localStorage.removeItem(PENDING); loginScreen(); };
  const again = $("#again");
  const cool = (n) => { again.disabled = n > 0; again.textContent = n > 0 ? `Renvoyer un code (${n} s)` : "Renvoyer un code"; if (n > 0) setTimeout(() => cool(n - 1), 1000); };
  cool(Math.max(0, 60 - Math.round((Date.now() - (pending()?.t || 0)) / 1000)));
  again.onclick = async () => {
    again.disabled = true;
    const err = await sendCode(email);
    $("#lerr").textContent = err || "Nouveau code envoyé. Utilise celui-ci, l’ancien ne marche plus.";
    if (!err) cool(60); else again.disabled = false;
  };
  $("#cf").onsubmit = async (e) => {
    e.preventDefault();
    const token = e.target.code.value.replace(/\D/g, "");
    if (token.length < 6) { $("#lerr").textContent = "Le code contient au moins 6 chiffres."; return; }
    const btn = $("button", e.target); btn.disabled = true; btn.textContent = "Vérification…";
    let error;
    for (const type of ["email", "magiclink", "signup"]) {
      ({ error } = await sb.auth.verifyOtp({ email, token, type }));
      if (!error || /rate|seconds/i.test(error.message)) break;
    }
    btn.disabled = false; btn.textContent = "Entrer";
    if (error) $("#lerr").textContent = /rate|seconds/i.test(error.message) ? "Trop d’essais. Attends une minute." : "Ce code ne marche pas. Vérifie que c’est celui du dernier e-mail, ou demande-en un nouveau.";
    else localStorage.removeItem(PENDING);
  };
}

/* ---------- démarrage ---------- */
let started = false;
async function start(session) {
  if (started) return; started = true;
  app.innerHTML = '<div class="spinner">Chargement de la partie…</div>';
  state.email = session.user.email;
  const { data: slot } = await sb.rpc("my_slot");
  if (!slot) { await sb.auth.signOut(); started = false; return loginScreen("Cette adresse n’a pas accès à Nous."); }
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

function route() {
  if (!state.me) return;
  const v = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "accueil";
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
if (session) start(session); else if (pending()) codeScreen(pending().email); else loginScreen();
addEventListener("offline", () => toast("Hors connexion : les changements ne seront pas enregistrés"));
