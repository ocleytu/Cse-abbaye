import { tile, avatar, $, $$, esc, state, name, other, ini, IL, ICON, DIFF, CATS, ABBEY, db, sb, notify, toast, blip, win, checkLevelUp, sheet, chip, chipVal, uploadPhoto, fillPhotos, confirmTap, today, fmtDay, relDays, parseDay, emit } from "../core.js";

const BAND = { new: "Nouvelle", accepted: "En cours", done: "À valider", validated: "Validée" };
// idées par catégorie : [titre, message, difficulté, à deux ?]
const IDEAS = {
  libre: [["Rapporte-moi un café", "Comme je l’aime, sans que j’aie à le demander deux fois", 0], ["Lettre à la main", "Au moins une demi-page, rien de copié", 2],
    ["Coucher de soleil sur les quais", "30 minutes de marche, main dans la main", 1, true], ["Petit-déjeuner au lit", "Simple, mais avec amour", 1],
    ["Organise un week-end", "Destination secrète, budget raisonnable", 3], ["Une question jamais posée", "Pose-moi une question profonde, et écoute vraiment", 0, true]],
  resto: [["Un resto qu’on n’a jamais testé", "Tu choisis, je note. Entrée, plat, dessert.", 2, true], ["Le meilleur brunch du quartier", "On compare et on note sur 5", 1, true],
    ["Une table étoilée (ou presque)", "Pour une grande occasion", 3, true], ["Cuisine du monde", "Un pays qu’on n’a jamais goûté", 1, true], ["Trouve-moi une pépite", "Un petit bistrot que personne ne connaît", 2]],
  salle: [["Séance jambes ensemble", "Pas d’excuse, on y va tous les deux", 1, true], ["Cardio du dimanche", "45 minutes, puis on s’étire", 1, true],
    ["Nouveau cours collectif", "On teste un cours qu’on n’a jamais fait", 2, true], ["Record perso", "Bats ton record, je t’encourage", 2]],
  cine: [["Soirée film à la maison", "Plaid, pop-corn, téléphones rangés", 0, true], ["Séance au cinéma", "Tu choisis le film, je choisis la place", 1, true],
    ["Marathon d’une saga", "Tous les épisodes, un dimanche", 2, true], ["Un classique que je n’ai jamais vu", "Fais-moi découvrir ton film culte", 1]],
  abbaye: [["Pause café surprise", "Un café posé sur mon bureau à 10 h", 0], ["Mot caché", "Cache un petit mot que je trouverai dans la journée", 1],
    ["Déjeuner dans le parc de l’Abbaye", "Midi, au bord de l’étang", 1, true], ["Clin d’œil en réunion", "Discret, mais je dois le voir", 0], ["Balade de fin de journée", "Le tour de l’Abbaye avant de rentrer", 1, true]],
  intime: [["Soirée sans écrans", "Téléphones dans un tiroir, bougies allumées, juste nous deux", 1, true], ["Massage aux huiles", "Trente minutes, musique douce, sans regarder l’heure", 1],
    ["Bain à deux", "Mousse, bougies, et une coupe chacun", 1, true], ["Lettre d’amour", "Écris ce que tu n’oses jamais dire à voix haute", 2],
    ["Slow dans le salon", "Une chanson, la lumière tamisée, on danse", 0, true], ["Nuit à l’hôtel", "Une chambre rien que pour nous, à Paris ou ailleurs", 3, true],
    ["Message qui donne hâte", "Un message dans la journée qui me donne envie de rentrer vite", 0], ["Comme au premier soir", "On rejoue notre premier rendez-vous, du premier verre au dernier baiser", 2, true],
    ["Les 36 questions", "Les 36 questions pour tomber amoureux, puis quatre minutes les yeux dans les yeux", 1, true], ["Tenue surprise", "Choisis ce que je porte ce soir", 1]],
  apero: [["Soirée champagne", "Une bouteille, deux coupes, et nous", 1, true], ["Gin tonic maison", "Tu me prépares ta meilleure recette", 1],
    ["Apéro sur un toit de Paris", "Avec vue sur les toits en zinc", 2, true], ["Dégustation à l’aveugle", "Trois gins, je devine lequel est lequel", 2, true]],
};
const CAT_ORDER = ["resto", "salle", "cine", "abbaye", "apero", "intime", "libre"];
// Quêtes express : un tap remplit la mission (émoji, libellé, catégorie, titre, message, à deux ?)
const QUICK = [
  { e: "🌸", l: "Fleurs", cat: "libre", t: "Rapporte-moi des fleurs", m: "Mes préférées si tu les trouves" },
  { e: "☕", l: "Café", cat: "libre", t: "Rapporte-moi un café", m: "Comme je l’aime, je suis fatigué·e" },
  { e: "🍰", l: "Dessert", cat: "resto", t: "Ramène-moi un dessert", m: "Une petite douceur en rentrant" },
  { e: "🍽️", l: "Dîner", cat: "resto", t: "On se réserve un dîner", m: "Un endroit qu’on n’a jamais testé", both: true },
  { e: "❤️", l: "Soirée", cat: "intime", t: "Une soirée rien qu’à nous", m: "Téléphones rangés, juste nous deux", both: true },
  { e: "🚗", l: "Viens me chercher", cat: "libre", t: "Viens me chercher", m: "Je t’attends, fais vite" },
  { e: "🛒", l: "Courses", cat: "libre", t: "Passe faire les courses", m: "La liste est sur le frigo" },
  { e: "🚶", l: "Balade", cat: "libre", t: "On va marcher ensemble", m: "Un tour, main dans la main", both: true },
];
// titre affiché sur l'écran verrouillé : les missions intimes restent discrètes
const pub = (q) => (q.category === "intime" ? "Mission intime · à découvrir dans l’app" : q.title);
const star = (on) => `<svg viewBox="0 0 24 24" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6"><path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/></svg>`;
export const stars = (n) => `<span class="stars" aria-label="${n} sur 5">${[1, 2, 3, 4, 5].map((i) => star(i <= n)).join("")}</span>`;
let tab = "moi";
const TABS = [
  ["moi", "Pour moi", (q) => (q.to_slot === state.me) && q.status !== "validated"],
  ["envoyees", "Envoyées", (q) => q.from_slot === state.me && q.to_slot !== "both" && q.status !== "validated"],
  ["ensemble", "Ensemble", (q) => q.to_slot === "both" && q.status !== "validated"],
  ["finies", "Validées", (q) => q.status === "validated"],
];

export function dueLabel(q) {
  if (!q.due) return "Sans échéance";
  const late = q.due < today() && q.status !== "validated";
  return (late ? "En retard · " : "") + (Math.abs((parseDay(q.due) - new Date()) / 864e5) < 6 ? relDays(parseDay(q.due)) : fmtDay(q.due));
}

const HEART = '<svg class="qhrt" viewBox="0 0 24 24" fill="#FF375F"><path d="M12 21s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z"/></svg>';

export function questCard(q, compact = false) {
  const me = state.me, both = q.to_slot === "both";
  const mine = q.to_slot === me || both, isSender = q.from_slot === me;
  let a = "";
  if (!compact) {
    if (q.status === "new" && mine && !(both && isSender)) a = `<button class="btn" data-a="accept" data-id="${q.id}">Accepter la quête</button>`;
    else if (q.status === "new" && both && isSender) a = `<button class="btn" data-a="accept" data-id="${q.id}">On y va</button><button class="btn g" data-a="del" data-id="${q.id}">Annuler</button>`;
    else if (q.status === "accepted" && mine) a = `<button class="btn o" data-a="done" data-id="${q.id}">Quête accomplie</button><label class="btn g" aria-label="Ajouter une preuve photo" style="display:grid;place-items:center">${ICON.cam}<input type="file" accept="image/*" data-a="proof" data-id="${q.id}" hidden></label>`;
    else if (q.status === "done" && isSender) a = `<button class="btn t" data-a="validate" data-id="${q.id}">Valider · +${q.xp} pts</button><button class="btn g" data-a="reject" data-id="${q.id}">Pas encore</button>`;
    else if (q.status === "done") a = `<div class="lbl" style="padding:6px 0">En attente de validation par ${esc(name(q.from_slot))}</div>`;
    else if (q.status === "new" && isSender) a = `<div class="lbl" style="padding:6px 0;flex:1">Envoyée · en attente</div><button class="btn g" data-a="del" data-id="${q.id}">Annuler</button>`;
    else if (q.status === "accepted" && isSender) a = `<div class="lbl" style="padding:6px 0">Acceptée par ${esc(name(q.to_slot))} · en cours</div>`;
  }
  const band = q.auto && q.status === "new" ? "Défi" : q.status === "new" ? "Nouveau" : BAND[q.status];
  const c = CATS[q.category] || CATS.libre;
  const who = q.auto ? (isSender ? `Défi de la semaine de ${name(q.to_slot)} · tu valides` : `Défi de la semaine · validé par ${name(q.from_slot)}`) : both ? (isSender ? "À deux · proposée par toi" : "À deux · de " + name(q.from_slot)) : isSender ? "Pour " + name(q.to_slot) : "De " + name(q.from_slot);
  const nh = Math.min(4, (q.difficulty ?? 1) + 1);
  const hearts = Array.from({ length: nh }, () => HEART).join("");
  const appr = both ? "Bon pour vous deux" : `${esc(name(q.from_slot))} va adorer ça`;
  const loc = [c.l, q.place ? `${ICON.pin} ${esc(q.place)}` : "", q.due ? esc(dueLabel(q)) : "Sans échéance"].filter(Boolean);
  return `<article class="quest st-${q.status}${q.auto ? " defi" : ""}" data-cat="${esc(q.category)}">
  <div class="qtop">
    <span class="qpin"><span class="qpin-b"><span class="qpin-i">${c.i}</span></span><span class="qpin-h">${HEART}</span></span>
    <div class="qmain">
      <div class="qtitle"><span class="qbadge">${ini(q.from_slot)}</span><h3>${esc(q.title)}</h3></div>
      <div class="qappr"><span class="qhearts">+${hearts}</span>${esc(appr)}</div>
      ${q.message && !compact ? `<p class="qdesc">${esc(q.message)}</p>` : ""}
      ${q.proof_path && !compact ? `<img class="qphoto" data-photo="${esc(q.proof_path)}" alt="Preuve photo">` : ""}
      ${q.rating ? `<div class="qrate">${stars(q.rating)}${q.dish ? `<span>${esc(q.dish)}</span>` : ""}</div>` : ""}
      <div class="qloc"><span class="qpts">+${q.xp} pts</span>${loc.map((x) => `<span>${x}</span>`).join("")}</div>
      <div class="qby">${esc(who)}</div>
    </div>
    <span class="qribbon">${esc(band)}</span>
  </div>
  ${a ? `<div class="acts">${a}</div>` : ""}</article>`;
}

export function render(root) {
  const counts = (f) => state.quests.filter(f).filter((q) => (q.status === "new" && q.from_slot !== state.me) || (q.status === "done" && q.from_slot === state.me)).length;
  const L = state.quests.filter(TABS.find((t) => t[0] === tab)[2]);
  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Missions</h1>${avatar()}</div>
    <div class="seg">${TABS.map(([k, l, f]) => { const n = k === "finies" ? 0 : counts(f); return `<button data-t="${k}" aria-pressed="${k === tab}">${l}${n ? `<em>${n}</em>` : ""}</button>`; }).join("")}</div>
    <div>${L.length ? L.map((q) => questCard(q)).join("") : `<div class="empty">${tab === "finies" ? "Aucune mission validée pour l’instant. La première est la plus belle." : "Rien sur le radar. Envoie une mission pour lancer la partie."}</div>`}</div>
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
  blip(A === "accept" ? "tick" : "done");
  if (A === "accept") {
    await db(sb.from("quests").update({ status: "accepted", accepted_at: now }).eq("id", q.id));
    if (q.from_slot !== me) notify(q.auto ? `${name(me)} relève son défi de la semaine` : `${name(me)} a accepté ta mission`, pub(q), "/#missions", "q-" + q.id);
    toast("Mission acceptée");
  }
  if (A === "del") {
    if (!confirmTap(b, "Confirmer")) return;
    await db(sb.from("quests").delete().eq("id", q.id));
    toast("Mission annulée");
  }
  if (A === "done") {
    if (q.category === "resto" && !q.rating) return restoSheet(q, () => act(b));
    if (q.to_slot === "both") {
      const before = win("Mission accomplie", q.title, q.xp);
      await db(sb.from("quests").update({ status: "validated", done_by: me, done_at: now, validated_at: now }).eq("id", q.id));
      notify("Mission du couple accomplie", `${pub(q)} · +${q.xp} pts pour le couple`, "/#missions", "q-" + q.id);
      checkLevelUp(before);
    } else {
      await db(sb.from("quests").update({ status: "done", done_by: me, done_at: now }).eq("id", q.id));
      notify(q.auto ? `${name(me)} a relevé son défi` : `${name(me)} a accompli ta mission`, `${pub(q)} · à toi de valider`, "/#missions", "q-" + q.id);
      toast(`Envoyée à ${name(q.from_slot)} pour validation`);
    }
  }
  if (A === "validate") {
    const before = win("Mission accomplie", `${q.title} · par ${name(q.done_by || q.to_slot)}`, q.xp);
    await db(sb.from("quests").update({ status: "validated", validated_at: now }).eq("id", q.id));
    notify("Mission validée", `${pub(q)} · +${q.xp} pts`, "/#missions", "q-" + q.id);
    checkLevelUp(before);
  }
  if (A === "reject") {
    await db(sb.from("quests").update({ status: "accepted", done_at: null }).eq("id", q.id));
    notify(`${name(me)} attend encore un peu`, `${pub(q)} · pas tout à fait accomplie`, "/#missions", "q-" + q.id);
    toast("Renvoyée en cours");
  }
}

export function newQuest(preset = {}) {
  let cat = preset.cat || "resto", idea = 0;
  const o = other(state.me);
  const f = sheet(`
    <div class="ttl">Nouvelle quête</div>
    <div><div class="lbl" style="margin-bottom:6px">Quêtes express</div><div class="quickq">${QUICK.map((q, i) => `<button type="button" class="qq" data-i="${i}">${q.e} ${q.l}</button>`).join("")}</div></div>
    <div class="chips">${chip("to", o, "Pour " + name(o), !preset.both)}${chip("to", "both", "À faire ensemble", preset.both)}</div>
    <div><div class="lbl" style="margin-bottom:6px">Catégorie</div><div class="chips">${CAT_ORDER.map((k) => chip("cat", k, CATS[k].l, k === cat)).join("")}</div></div>
    <div class="card" style="padding:10px 12px"><div class="row"><div><div class="lbl">Idée au hasard</div><div class="qt" id="idea" style="font-size:18px"></div></div>
      <button type="button" class="btn g" id="ideaNext" style="min-height:40px">Autre</button></div>
      <button type="button" class="btn" id="ideaUse" style="min-height:40px;margin-top:8px;width:100%">Utiliser cette idée</button></div>
    <label><span class="lbl">Titre</span><input name="title" required maxlength="80" placeholder="Rapporte-moi un iced latte"></label>
    <label><span class="lbl">Message</span><textarea name="message" maxlength="400" placeholder="Je suis trop fatigué(e), s’il te plaît"></textarea></label>
    <div class="two"><label><span class="lbl" id="placeL">Lieu (optionnel)</span><input name="place" maxlength="60" placeholder="Rue Oberkampf"></label>
      <label><span class="lbl">Échéance</span><input name="due" type="date" min="${today()}"></label></div>
    <div><div class="lbl" style="margin-bottom:6px">Difficulté</div><div class="chips">${DIFF.map(([l, x], i) => chip("diff", i, `${l} · ${x} pts`, i === 1)).join("")}</div></div>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Envoyer la mission</button></div>`,
  async (f) => {
    const title = f.title.value.trim();
    if (!title) { $("#ferr", f).textContent = "Donne un titre à la mission."; return false; }
    const to = chipVal(f, "to"), d = Number(chipVal(f, "diff"));
    const row = { category: chipVal(f, "cat"), to_slot: to, from_slot: state.me, title, message: f.message.value.trim() || null, place: f.place.value.trim() || null, due: f.due.value || null, difficulty: d, xp: DIFF[d][1] };
    await db(sb.from("quests").insert(row));
    notify(to === "both" ? `${name(state.me)} propose une mission à deux` : `Nouvelle mission de ${name(state.me)}`, pub(row), "/#missions");
    blip("send"); toast(to === "both" ? "Mission du couple créée" : `Mission envoyée à ${name(o)}`);
    tab = to === "both" ? "ensemble" : "envoyees";
    location.hash = "missions"; emit();
  });
  const list = () => IDEAS[cat];
  const show = () => ($("#idea", f).textContent = list()[idea % list().length][0]);
  const syncCat = () => {
    const c = chipVal(f, "cat");
    if (c !== cat) { cat = c; idea = Math.floor(Math.random() * list().length); }
    $("#placeL", f).textContent = cat === "resto" ? "Restaurant" : cat === "abbaye" ? "Où à l’Abbaye ?" : "Lieu (optionnel)";
    f.place.placeholder = cat === "resto" ? "Nom du restaurant" : cat === "abbaye" ? "Cafétéria, jardin…" : "Rue Oberkampf";
    show();
  };
  f.addEventListener("chipchange", syncCat);
  idea = Math.floor(Math.random() * list().length); syncCat();
  $("#ideaNext", f).onclick = () => { idea = (idea + 1 + Math.floor(Math.random() * (list().length - 1))) % list().length; show(); };
  $("#ideaUse", f).onclick = () => {
    const [t, m, d, both] = list()[idea % list().length];
    f.title.value = t; f.message.value = m;
    if (cat === "abbaye" && !f.place.value) f.place.value = "Abbaye des Vaux de Cernay";
    for (const c of $$('[data-chip="diff"]', f)) c.setAttribute("aria-pressed", c.dataset.v == d);
    for (const c of $$('[data-chip="to"]', f)) c.setAttribute("aria-pressed", both ? c.dataset.v === "both" : c.dataset.v !== "both");
  };
  $$(".qq", f).forEach((btn) => (btn.onclick = () => {
    const q = QUICK[+btn.dataset.i];
    cat = q.cat;
    for (const c of $$('[data-chip="cat"]', f)) c.setAttribute("aria-pressed", c.dataset.v === q.cat);
    if (q.both != null) for (const c of $$('[data-chip="to"]', f)) c.setAttribute("aria-pressed", q.both ? c.dataset.v === "both" : c.dataset.v !== "both");
    f.title.value = q.t; f.message.value = q.m;
    syncCat();
    blip("tick");
  }));
}

// Resto accompli : plat et note sur 5
function restoSheet(q, then) {
  let rating = 0;
  sheet(`
    <div class="lbl">Resto testé</div><div class="ttl">${esc(q.place || q.title)}</div>
    <div><div class="lbl" style="margin-bottom:6px">Ta note</div><div class="rate">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-r="${i}" aria-label="${i} sur 5">${star(true)}</button>`).join("")}</div></div>
    <label><span class="lbl">Le plat</span><input name="dish" maxlength="80" placeholder="Tartare de bœuf, frites maison"></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Plus tard</button><button type="submit" class="btn">Noter et accomplir</button></div>`,
  async (f) => {
    if (!rating) { $("#ferr", f).textContent = "Donne une note sur 5."; return false; }
    const dish = f.dish.value.trim() || null;
    await db(sb.from("quests").update({ rating, dish }).eq("id", q.id));
    Object.assign(q, { rating, dish });
    setTimeout(then, 50);
  },
  (f) => {
    $(".rate", f).onclick = (e) => { const b = e.target.closest("[data-r]"); if (!b) return; rating = +b.dataset.r; for (const x of $$(".rate button", f)) x.setAttribute("aria-pressed", +x.dataset.r <= rating); };
  });
}
