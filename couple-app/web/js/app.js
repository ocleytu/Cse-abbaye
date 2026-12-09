import { sb, $, $$, esc, state, loadAll, onChange, refresh, toast, closeSheet, ICON } from "./core.js";
import { refreshPush } from "./push.js";
import * as home from "./views/home.js";
import * as missions from "./views/missions.js";
import * as carte from "./views/map.js";
import * as budget from "./views/budget.js";
import * as agenda from "./views/agenda.js";
import * as profil from "./views/profile.js";

const VIEWS = { accueil: home, missions, carte, budget, agenda, profil };
const FAB = {
  missions: ["Nouvelle mission", () => missions.newQuest()],
  carte: ["Souvenir", () => carte.addMemory()],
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
    const { error } = await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin } });
    btn.disabled = false; btn.textContent = "Recevoir mon code";
    if (error) { $("#lerr").textContent = /database|not allowed|autoris/i.test(error.message) ? "Cette adresse n’est pas autorisée." : /rate|seconds/i.test(error.message) ? "Trop de demandes. Réessaie dans une minute." : "Envoi impossible. Vérifie l’adresse."; return; }
    codeScreen(email);
  };
}
function codeScreen(email) {
  app.innerHTML = `<div class="login"><div class="hello"><span class="appicon xl" aria-hidden="true"></span><h1 class="wordmark">Nous<i></i></h1><p>Cleyton & Garence · depuis le 11.11.2025</p></div>
    <form id="cf"><div class="lbl">Code reçu par e-mail</div>
      <div class="sub2">Envoyé à ${esc(email)}. Tape le code ici (ou ouvre le lien de l’e-mail sur cet appareil).</div>
      <input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" required placeholder="123456" style="font-size:28px;letter-spacing:6px;text-align:center">
      <button class="btn">Entrer</button><button type="button" class="btn g" id="back">Changer d’adresse</button><div class="err" id="lerr"></div></form></div>`;
  $("#back").onclick = () => loginScreen();
  $("#cf").onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.verifyOtp({ email, token: e.target.code.value.replace(/\D/g, ""), type: "email" });
    if (error) $("#lerr").textContent = "Code invalide ou expiré.";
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
if (session) start(session); else loginScreen();
addEventListener("offline", () => toast("Hors connexion : les changements ne seront pas enregistrés"));
