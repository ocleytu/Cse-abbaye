import { avatar, $, esc, state, ABBEY, name, db, sb, notify, toast, blip, sheet, chip, chipVal, uploadPhoto, fillPhotos, confirmTap, today, fmtDay, emit } from "../core.js";

const KIND = { date: "Date", voyage: "Voyage", moment: "Moment", resto: "Resto" };
const mi = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const MI = { date: mi("M12 21s-7.5-4.6-7.5-10.4A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.6C19.5 16.4 12 21 12 21z"), voyage: mi("M2 16l20-8-8 12-2-5z"), moment: mi("M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"), resto: mi("M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M16 21V3c-2 1-3 4-3 7h3") };
const COL = { date: "#FF375F", voyage: "#0A84FF", moment: "#BF5AF2", resto: "#FF9F0A" };
import { stars } from "./missions.js";
const STAR = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6"><path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/></svg>';
let map = null, layer = null, picking = false, tmp = null, fitted = false;

const icon = (k) => window.L.divIcon({ className: "", html: `<div class="pin ${k}"><i></i></div>`, iconSize: [30, 30], iconAnchor: [15, 30] });

export function render(root) {
  if (!$("#lmap", root)) {
    root.innerHTML = `<div class="page">
      <div class="ph"><h1>Carte</h1><span class="phr"><button class="icb loc" id="locate" aria-label="Autour de moi"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 3L3 10.5l7.5 2.9L13.4 21z"/></svg></button>${avatar()}</span></div>
      <div class="sub2" style="margin-bottom:10px">Paris et l’Abbaye : nos dates, nos restos, nos moments.</div>
      <div class="seg"><button id="goParis" aria-pressed="true">Paris</button><button id="goAbbey" aria-pressed="false">L’Abbaye</button><button id="goAll" aria-pressed="false">Tout voir</button></div>
      <div class="mapbox"><div id="lmap" role="application" aria-label="Carte des souvenirs"></div><div class="maphint" id="hint">Touchez la carte pour placer le souvenir</div></div>
      <div class="legend">${Object.entries(KIND).map(([k, l]) => `<span><i style="background:${COL[k]}"></i>${l}${k === "resto" ? "s testés" : ""}</span>`).join("")}<span><i style="background:#1c1c1e;border:1.5px solid #5E5CE6"></i>Abbaye</span></div>
      <h2>Souvenirs <span class="lbl" id="mcount"></span></h2><div id="mlist"></div></div>`;
    initMap(root);
  }
  drawMarkers();
  $("#mcount", root).textContent = state.memories.length ? `${state.memories.length} sur la carte` : "";
  $("#mlist", root).innerHTML = state.memories.length ? `<div class="lst">${state.memories.map((m) => `<button class="ar mrow" data-id="${m.id}">
      <span class="thumb" style="background-color:${COL[m.kind]}" ${m.photo_path ? `data-photo="${esc(m.photo_path)}"` : ""}>${m.photo_path ? "" : MI[m.kind]}</span>
      <span class="at"><b>${esc(m.title)}</b><span><em style="color:${COL[m.kind]}">${KIND[m.kind]}</em> · ${fmtDay(m.day, { day: "numeric", month: "long", year: "numeric" })}</span>
      ${m.rating ? `<span>${stars(m.rating)}${m.dish ? " · " + esc(m.dish) : ""}</span>` : m.note ? `<span>${esc(m.note)}</span>` : ""}</span><span class="chev">›</span></button>`).join("")}</div>`
    : `<div class="empty">Votre carte est vide. Ajoutez votre premier souvenir avec le bouton en bas.</div>`;
  fillPhotos($("#mlist", root));
  setTimeout(() => map && map.invalidateSize(), 50);
}

function initMap(root) {
  if (!window.L) { $("#lmap", root).innerHTML = '<div class="spinner">Carte indisponible hors connexion</div>'; return; }
  const L = window.L;
  map = L.map($("#lmap", root), { zoomControl: false, attributionControl: true }).setView([48.8566, 2.3522], 12);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    maxZoom: 19, subdomains: "abcd",
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>',
  }).addTo(map);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  layer = L.layerGroup().addTo(map);
  L.marker([ABBEY.lat, ABBEY.lng], { icon: L.divIcon({ className: "", html: '<div class="abbey"><svg viewBox="0 0 24 24" fill="none" stroke="#5E5CE6" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V11l8-7 8 7v10M12 4V1M10.5 2.5h3M10 21v-5h4v5"/></svg></div>', iconSize: [34, 34], iconAnchor: [17, 17] }), zIndexOffset: 500 })
    .bindTooltip("Abbaye des Vaux de Cernay · notre travail", { direction: "top", offset: [0, -16] }).addTo(map);
  const segp = (id) => root.querySelectorAll(".seg button").forEach((b) => b.setAttribute("aria-pressed", b.id === id));
  root.querySelector(".seg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) segp(b.id); });
  $("#goParis", root).onclick = () => map.setView([48.8566, 2.3522], 12);
  $("#goAbbey", root).onclick = () => map.setView([ABBEY.lat, ABBEY.lng], 14);
  $("#goAll", root).onclick = () => map.fitBounds(L.latLngBounds([[48.8566, 2.3522], [ABBEY.lat, ABBEY.lng], ...state.memories.map((m) => [m.lat, m.lng])]).pad(0.15));
  map.on("click", (e) => { if (picking) { setPicking(false); newMemory(e.latlng); } });
  $("#locate", root).onclick = () => {
    if (!navigator.geolocation) return toast("Localisation indisponible");
    navigator.geolocation.getCurrentPosition((p) => map.setView([p.coords.latitude, p.coords.longitude], 15), () => toast("Localisation refusée"), { enableHighAccuracy: true, timeout: 8000 });
  };
  $("#mlist", root).addEventListener("click", (e) => {
    const b = e.target.closest(".mrow"); if (!b) return;
    const m = state.memories.find((x) => x.id === b.dataset.id);
    if (m) { map.setView([m.lat, m.lng], 15); window.scrollTo({ top: 0, behavior: "smooth" }); openMemory(m); }
  });
}

function drawMarkers() {
  if (!map) return;
  layer.clearLayers();
  for (const m of state.memories) window.L.marker([m.lat, m.lng], { icon: icon(m.kind) }).on("click", () => openMemory(m)).addTo(layer);
  if (!fitted && state.memories.length) {
    fitted = true;
    map.fitBounds(window.L.latLngBounds(state.memories.map((m) => [m.lat, m.lng])).pad(0.3), { maxZoom: 14 });
  }
}

function setPicking(on) {
  picking = on; $("#hint")?.classList.toggle("on", on);
}

// bouton + : choisir l'emplacement (toucher la carte, ma position ou recherche)
export function addMemory() {
  sheet(`
    <div class="ttl">Nouveau souvenir</div>
    <div class="sub2">Où était-ce ?</div>
    <button type="button" class="btn" id="pick">Toucher la carte</button>
    <button type="button" class="btn o" id="here">Ici, maintenant</button>
    <div class="search"><input id="q" placeholder="Chercher un lieu (ex. Montmartre)" enterkeyhint="search"><button type="button" class="btn g" id="go">Chercher</button></div>
    <div class="results" id="res"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button></div>`,
  () => false,
  (f) => {
    $("#pick", f).onclick = () => { $("#sheet").classList.remove("on"); location.hash = "carte"; setPicking(true); };
    $("#here", f).onclick = () => navigator.geolocation?.getCurrentPosition((p) => newMemory({ lat: p.coords.latitude, lng: p.coords.longitude }), () => toast("Localisation refusée"), { enableHighAccuracy: true, timeout: 8000 });
    const search = async () => {
      const q = $("#q", f).value.trim(); if (!q) return;
      $("#res", f).textContent = "Recherche…";
      try {
        const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=fr&q=${encodeURIComponent(q)}`).then((x) => x.json());
        $("#res", f).innerHTML = r.length ? r.map((x, i) => `<button type="button" data-i="${i}">${esc(x.display_name)}</button>`).join("") : '<div class="sub2">Aucun résultat</div>';
        $("#res", f).onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) { const x = r[b.dataset.i]; newMemory({ lat: +x.lat, lng: +x.lon }, x.name || x.display_name.split(",")[0]); } };
      } catch { $("#res", f).textContent = "Recherche indisponible"; }
    };
    $("#go", f).onclick = search;
    $("#q", f).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); search(); } });
  });
}

function newMemory(ll, title = "") {
  let rating = 0;
  if (map) { tmp && tmp.remove(); tmp = window.L.marker([ll.lat, ll.lng], { icon: icon("new") }).addTo(map); }
  let file = null;
  sheet(`
    <div class="ttl">Nouveau souvenir</div>
    <div class="chips">${Object.entries(KIND).map(([k, l], i) => chip("kind", k, l, i === 0)).join("")}</div>
    <label><span class="lbl">Titre</span><input name="title" required maxlength="80" value="${esc(title)}" placeholder="Premier dîner ensemble"></label>
    <div class="two"><label><span class="lbl">Date</span><input name="day" type="date" value="${today()}"></label>
      <label class="btn g" style="display:grid;place-items:center;align-self:end;min-height:46px" id="phl">Ajouter une photo<input type="file" name="photo" accept="image/*" hidden></label></div>
    <img id="prev" class="photo" hidden alt="">
    <div id="restoF" hidden><div class="lbl" style="margin-bottom:6px">Note sur 5</div><div class="rate">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-r="${i}" aria-label="${i} sur 5">${STAR}</button>`).join("")}</div>
      <label style="margin-top:10px"><span class="lbl">Le plat</span><input name="dish" maxlength="80" placeholder="Le plat qu’on a adoré"></label></div>
    <label><span class="lbl">Note</span><textarea name="note" maxlength="500" placeholder="Ce qu’on veut se rappeler"></textarea></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Épingler</button></div>`,
  async (f) => {
    const t = f.title.value.trim();
    if (!t) { $("#ferr", f).textContent = "Donne un titre au souvenir."; return false; }
    let photo_path = null;
    if (file) { toast("Envoi de la photo…"); photo_path = await uploadPhoto(file); }
    const kind = chipVal(f, "kind");
    if (kind === "resto" && !rating) { $("#ferr", f).textContent = "Donne une note au resto."; return false; }
    await db(sb.from("memories").insert({ title: t, kind, day: f.day.value || today(), note: f.note.value.trim() || null, lat: ll.lat, lng: ll.lng, photo_path, rating: kind === "resto" ? rating : null, dish: kind === "resto" ? f.dish.value.trim() || null : null }));
    tmp && tmp.remove(); tmp = null;
    notify(`${name(state.me)} a épinglé un souvenir`, t, "/#carte");
    blip(); toast("Souvenir épinglé · +15 pts"); location.hash = "carte"; emit();
  },
  (f) => {
    f.photo.onchange = () => { file = f.photo.files[0] || null; const p = $("#prev", f); if (file) { p.src = URL.createObjectURL(file); p.hidden = false; $("#phl", f).firstChild.textContent = "Changer la photo"; } };
    $("[data-close]", f).addEventListener("click", () => { tmp && tmp.remove(); tmp = null; });
    f.addEventListener("chipchange", () => ($("#restoF", f).hidden = chipVal(f, "kind") !== "resto"));
    $(".rate", f).onclick = (e) => { const b = e.target.closest("[data-r]"); if (!b) return; rating = +b.dataset.r; for (const x of f.querySelectorAll(".rate button")) x.setAttribute("aria-pressed", +x.dataset.r <= rating); };
  });
}

function openMemory(m) {
  sheet(`
    <div class="lbl">${KIND[m.kind]} · ${fmtDay(m.day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
    <div class="ttl">${esc(m.title)}</div>
    ${m.photo_path ? `<img class="photo" data-photo="${esc(m.photo_path)}" alt="${esc(m.title)}">` : ""}
    ${m.rating ? `<p class="msg" style="margin:0">${stars(m.rating)}${m.dish ? " · " + esc(m.dish) : ""}</p>` : ""}
    ${m.note ? `<p class="msg" style="margin:0">${esc(m.note)}</p>` : ""}
    <div class="sub2">Épinglé par ${esc(name(m.created_by))}</div>
    <div class="acts"><button type="button" class="btn g" id="mdel">Supprimer</button><button type="button" class="btn" data-close>Fermer</button></div>`,
  () => true,
  (f) => {
    fillPhotos(f);
    $("#mdel", f).onclick = async (e) => {
      if (!confirmTap(e.target, "Confirmer")) return;
      await db(sb.from("memories").delete().eq("id", m.id));
      if (m.photo_path) sb.storage.from("photos").remove([m.photo_path]);
      $("#sheet").classList.remove("on"); toast("Souvenir supprimé");
    };
  });
}
