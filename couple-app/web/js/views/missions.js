import { $, $$, esc, state, name, other, ini, IL, ICON, DIFF, db, sb, notify, toast, blip, win, checkLevelUp, sheet, chip, chipVal, uploadPhoto, fillPhotos, confirmTap, today, fmtDay, relDays, parseDay, emit } from "../core.js";

const BAND = { new: "Nouvelle quête", accepted: "Acceptée", done: "À valider", validated: "Validée" };
const IDEAS = [
  ["Rapporte-moi un café", "Comme je l’aime, sans que j’aie à le demander deux fois", 0],
  ["Récupère mon colis", "Il m’attend au point relais", 0],
  ["Dîner sans téléphone", "Les deux téléphones dans le tiroir, tout le repas", 1, true],
  ["Coucher de soleil sur les quais", "30 minutes de marche, main dans la main", 1, true],
  ["Playlist pour nous deux", "10 morceaux qui nous ressemblent", 1],
  ["Lettre à la main", "Au moins une demi-page, rien de copié", 2],
  ["Cuisine-moi un plat jamais tenté", "Entrée, plat ou dessert, à toi de voir", 2],
  ["Massage de 10 minutes", "Les épaules, chronométré, sans se presser", 1],
  ["Un musée qu’on n’a jamais fait", "On choisit au hasard dans la liste", 2, true],
  ["Petit-déjeuner au lit", "Simple, mais avec amour", 1],
  ["Vaisselle surprise", "Toute la vaisselle du jour, sans qu’on te le demande", 0],
  ["Pique-nique au parc", "Chacun apporte une surprise", 1, true],
  ["Organise un week-end", "Destination secrète, budget raisonnable", 3],
  ["Une question jamais posée", "Pose-moi une question profonde, et écoute vraiment", 0, true],
];
let tab = "moi";
const TABS = [
  ["moi", "Pour moi", (q) => (q.to_slot === state.me) && q.status !== "validated"],
  ["envoyees", "Envoyées", (q) => q.from_slot === state.me && q.to_slot !== "both" && q.status !== "validated"],
  ["ensemble", "Ensemble", (q) => q.to_slot === "both" && q.status !== "validated"],
  ["finies", "Terminées", (q) => q.status === "validated"],
];

export function dueLabel(q) {
  if (!q.due) return "Sans échéance";
  const late = q.due < today() && q.status !== "validated";
  return (late ? "En retard · " : "") + (Math.abs((parseDay(q.due) - new Date()) / 864e5) < 6 ? relDays(parseDay(q.due)) : fmtDay(q.due));
}

export function questCard(q, compact = false) {
  const me = state.me, both = q.to_slot === "both";
  const mine = q.to_slot === me || both, isSender = q.from_slot === me;
  let a = "";
  if (!compact) {
    if (q.status === "new" && mine && !(both && isSender)) a = `<button class="btn" data-a="accept" data-id="${q.id}">Accepter</button>`;
    else if (q.status === "new" && both && isSender) a = `<button class="btn" data-a="accept" data-id="${q.id}">On y va</button><button class="btn g" data-a="del" data-id="${q.id}">Annuler</button>`;
    else if (q.status === "accepted" && mine) a = `<button class="btn o" data-a="done" data-id="${q.id}">Accomplie</button><label class="btn g" aria-label="Ajouter une preuve photo" style="display:grid;place-items:center">${ICON.cam}<input type="file" accept="image/*" data-a="proof" data-id="${q.id}" hidden></label>`;
    else if (q.status === "done" && isSender) a = `<button class="btn t" data-a="validate" data-id="${q.id}">Valider · +${q.xp} XP</button><button class="btn g" data-a="reject" data-id="${q.id}">Pas encore</button>`;
    else if (q.status === "done") a = `<div class="lbl" style="padding:6px 0">En attente de validation par ${esc(name(q.from_slot))}</div>`;
    else if (q.status === "new" && isSender) a = `<div class="lbl" style="padding:6px 0;flex:1">Envoyée · en attente</div><button class="btn g" data-a="del" data-id="${q.id}">Annuler</button>`;
    else if (q.status === "accepted" && isSender) a = `<div class="lbl" style="padding:6px 0">Acceptée par ${esc(name(q.to_slot))} · en cours</div>`;
  }
  const band = both && q.status === "new" ? "Quête du couple" : BAND[q.status];
  return `<article class="q" data-st="${q.status}"><span class="band">${band}</span>
  <div class="qh"><span class="av ${q.from_slot === "g" ? "g" : ""}">${ini(q.from_slot)}</span><div class="qt">${esc(q.title)}</div></div>
  <div class="like">+${ICON.heart}<b>${both ? "Bon pour le couple" : IL[q.from_slot]}</b></div>
  ${q.message && !compact ? `<p class="msg">${esc(q.message)}</p>` : ""}
  ${q.proof_path && !compact ? `<img class="photo" style="margin-top:10px;max-height:240px" data-photo="${esc(q.proof_path)}" alt="Preuve photo">` : ""}
  <div class="foot"><span>${q.place ? ICON.pin + esc(q.place) : ICON.clock + esc(dueLabel(q))}</span>${q.place && q.due ? `<span>${ICON.clock}${esc(dueLabel(q))}</span>` : ""}<span class="xpb">${DIFF[q.difficulty][0]} · ${q.xp} XP</span></div>
  ${a ? `<div class="acts">${a}</div>` : ""}</article>`;
}

export function render(root) {
  const counts = (f) => state.quests.filter(f).filter((q) => (q.status === "new" && q.from_slot !== state.me) || (q.status === "done" && q.from_slot === state.me)).length;
  const L = state.quests.filter(TABS.find((t) => t[0] === tab)[2]);
  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Missions</h1></div>
    <div class="seg">${TABS.map(([k, l, f]) => { const n = k === "finies" ? 0 : counts(f); return `<button data-t="${k}" aria-pressed="${k === tab}">${l}${n ? `<em>${n}</em>` : ""}</button>`; }).join("")}</div>
    <div>${L.length ? L.map((q) => questCard(q)).join("") : `<div class="empty">${tab === "finies" ? "Aucune quête validée pour l’instant. La première est la plus belle." : "Rien sur le radar. Envoie une quête pour lancer la partie."}</div>`}</div>
  </div>`;
  fillPhotos(root);
}

export function bind(root) {
  root.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-t]");
    if (t) { tab = t.dataset.t; render(root); return; }
    const b = e.target.closest("button[data-a]");
    if (b) await act(b);
  });
  root.addEventListener("change", async (e) => {
    const i = e.target.closest('input[data-a="proof"]');
    if (!i || !i.files[0]) return;
    toast("Envoi de la photo…");
    const path = await uploadPhoto(i.files[0]);
    await db(sb.from("quests").update({ proof_path: path }).eq("id", i.dataset.id));
    toast("Preuve photo ajoutée");
  });
}

async function act(b) {
  const q = state.quests.find((x) => x.id === b.dataset.id);
  if (!q) return;
  const A = b.dataset.a, me = state.me, now = new Date().toISOString();
  blip();
  if (A === "accept") {
    await db(sb.from("quests").update({ status: "accepted", accepted_at: now }).eq("id", q.id));
    if (q.from_slot !== me) notify(`${name(me)} a accepté ta quête`, q.title, "/#missions", "q-" + q.id);
    toast("Quête acceptée");
  }
  if (A === "del") {
    if (!confirmTap(b, "Confirmer")) return;
    await db(sb.from("quests").delete().eq("id", q.id));
    toast("Quête annulée");
  }
  if (A === "done") {
    if (q.to_slot === "both") {
      const before = win("Mission accomplie", q.title, q.xp);
      await db(sb.from("quests").update({ status: "validated", done_by: me, done_at: now, validated_at: now }).eq("id", q.id));
      notify("Quête du couple accomplie", `${q.title} · +${q.xp} XP pour le couple`, "/#missions", "q-" + q.id);
      checkLevelUp(before);
    } else {
      await db(sb.from("quests").update({ status: "done", done_by: me, done_at: now }).eq("id", q.id));
      notify(`${name(me)} a accompli ta quête`, `${q.title} · à toi de valider`, "/#missions", "q-" + q.id);
      toast(`Envoyée à ${name(q.from_slot)} pour validation`);
    }
  }
  if (A === "validate") {
    const before = win("Mission accomplie", `${q.title} · par ${name(q.done_by || q.to_slot)}`, q.xp);
    await db(sb.from("quests").update({ status: "validated", validated_at: now }).eq("id", q.id));
    notify("Quête validée", `${q.title} · +${q.xp} XP`, "/#missions", "q-" + q.id);
    checkLevelUp(before);
  }
  if (A === "reject") {
    await db(sb.from("quests").update({ status: "accepted", done_at: null }).eq("id", q.id));
    notify(`${name(me)} attend encore un peu`, `${q.title} · pas tout à fait accomplie`, "/#missions", "q-" + q.id);
    toast("Renvoyée en cours");
  }
}

export function newQuest(preset = {}) {
  let idea = Math.floor(Math.random() * IDEAS.length);
  const o = other(state.me);
  const f = sheet(`
    <div class="ttl">Nouvelle quête</div>
    <div class="chips">${chip("to", o, "Pour " + name(o), !preset.both)}${chip("to", "both", "À faire ensemble", preset.both)}</div>
    <div class="card" style="padding:10px 12px"><div class="row"><div><div class="lbl">Idée au hasard</div><div class="qt" id="idea" style="font-size:18px"></div></div>
      <button type="button" class="btn g" id="ideaNext" style="min-height:40px">Autre</button></div>
      <button type="button" class="btn" id="ideaUse" style="min-height:40px;margin-top:8px;width:100%">Utiliser cette idée</button></div>
    <label><span class="lbl">Titre</span><input name="title" required maxlength="80" placeholder="Rapporte-moi un iced latte"></label>
    <label><span class="lbl">Message</span><textarea name="message" maxlength="400" placeholder="Je suis trop fatigué(e), s’il te plaît"></textarea></label>
    <div class="two"><label><span class="lbl">Lieu (optionnel)</span><input name="place" maxlength="60" placeholder="Rue Oberkampf"></label>
      <label><span class="lbl">Échéance</span><input name="due" type="date" min="${today()}"></label></div>
    <div><div class="lbl" style="margin-bottom:6px">Difficulté</div><div class="chips">${DIFF.map(([l, x], i) => chip("diff", i, `${l} · ${x} XP`, i === 1)).join("")}</div></div>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Envoyer la quête</button></div>`,
  async (f) => {
    const title = f.title.value.trim();
    if (!title) { $("#ferr", f).textContent = "Donne un titre à la quête."; return false; }
    const to = chipVal(f, "to"), d = Number(chipVal(f, "diff"));
    const row = { to_slot: to, from_slot: state.me, title, message: f.message.value.trim() || null, place: f.place.value.trim() || null, due: f.due.value || null, difficulty: d, xp: DIFF[d][1] };
    await db(sb.from("quests").insert(row));
    notify(to === "both" ? `${name(state.me)} propose une quête à deux` : `Nouvelle quête de ${name(state.me)}`, title, "/#missions");
    blip(); toast(to === "both" ? "Quête du couple créée" : `Quête envoyée à ${name(o)}`);
    tab = to === "both" ? "ensemble" : "envoyees";
    location.hash = "missions"; emit();
  });
  const show = () => ($("#idea", f).textContent = IDEAS[idea][0]);
  show();
  $("#ideaNext", f).onclick = () => { idea = (idea + 1 + Math.floor(Math.random() * (IDEAS.length - 1))) % IDEAS.length; show(); };
  $("#ideaUse", f).onclick = () => {
    const [t, m, d, both] = IDEAS[idea];
    f.title.value = t; f.message.value = m;
    for (const c of $$('[data-chip="diff"]', f)) c.setAttribute("aria-pressed", c.dataset.v == d);
    for (const c of $$('[data-chip="to"]', f)) c.setAttribute("aria-pressed", both ? c.dataset.v === "both" : c.dataset.v !== "both");
  };
}
