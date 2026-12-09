import { $, esc, state, name, db, sb, notify, toast, blip, sheet, chip, chipVal, uploadPhoto, fillPhotos, confirmTap, today, fmtDay, emit } from "../core.js";

const KIND = { date: "Date", voyage: "Voyage", moment: "Moment" };
let map = null, layer = null, picking = false, tmp = null, fitted = false;

const icon = (k) => window.L.divIcon({ className: "", html: `<div class="pin ${k}"><i></i></div>`, iconSize: [30, 30], iconAnchor: [15, 30] });

export function render(root) {
  if (!$("#lmap", root)) {
    root.innerHTML = `<div class="page">
      <div class="ph"><h1>Carte</h1><button class="btn g" id="locate" style="flex:none;min-height:40px">Autour de moi</button></div>
      <div class="sub2" style="margin-bottom:10px">Nos dates, nos voyages, nos moments.</div>
      <div class="mapbox"><div id="lmap" role="application" aria-label="Carte des souvenirs"></div><div class="maphint" id="hint">Touchez la carte pour placer le souvenir</div></div>
      <div class="legend"><span><i style="background:#ff2e88"></i>Date</span><span><i style="background:#22e3d0"></i>Voyage</span><span><i style="background:#ff8a3d"></i>Moment</span></div>
      <h2>Souvenirs <span class="lbl" id="mcount"></span></h2><div id="mlist"></div></div>`;
    initMap(root);
  }
  drawMarkers();
  $("#mcount", root).textContent = state.memories.length ? `${state.memories.length} sur la carte` : "";
  $("#mlist", root).innerHTML = state.memories.length ? state.memories.map((m) => `<button class="mem" data-id="${m.id}">
      <span class="ph2" ${m.photo_path ? `data-photo="${esc(m.photo_path)}"` : ""}></span>
      <span><span class="lbl" style="color:${{ date: "#ff2e88", voyage: "#22e3d0", moment: "#ff8a3d" }[m.kind]}">${KIND[m.kind]} · ${fmtDay(m.day, { day: "numeric", month: "long", year: "numeric" })}</span>
      <span class="qt" style="display:block;font-size:19px">${esc(m.title)}</span>${m.note ? `<span class="sub2" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.note)}</span>` : ""}</span></button>`).join("")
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
  map.on("click", (e) => { if (picking) { setPicking(false); newMemory(e.latlng); } });
  $("#locate", root).onclick = () => {
    if (!navigator.geolocation) return toast("Localisation indisponible");
    navigator.geolocation.getCurrentPosition((p) => map.setView([p.coords.latitude, p.coords.longitude], 15), () => toast("Localisation refusée"), { enableHighAccuracy: true, timeout: 8000 });
  };
  $("#mlist", root).addEventListener("click", (e) => {
    const b = e.target.closest(".mem"); if (!b) return;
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
  if (map) { tmp && tmp.remove(); tmp = window.L.marker([ll.lat, ll.lng], { icon: icon("new") }).addTo(map); }
  let file = null;
  sheet(`
    <div class="ttl">Nouveau souvenir</div>
    <div class="chips">${Object.entries(KIND).map(([k, l], i) => chip("kind", k, l, i === 0)).join("")}</div>
    <label><span class="lbl">Titre</span><input name="title" required maxlength="80" value="${esc(title)}" placeholder="Premier dîner ensemble"></label>
    <div class="two"><label><span class="lbl">Date</span><input name="day" type="date" value="${today()}"></label>
      <label class="btn g" style="display:grid;place-items:center;align-self:end;min-height:46px" id="phl">Ajouter une photo<input type="file" name="photo" accept="image/*" hidden></label></div>
    <img id="prev" class="photo" hidden alt="">
    <label><span class="lbl">Note</span><textarea name="note" maxlength="500" placeholder="Ce qu’on veut se rappeler"></textarea></label>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Épingler</button></div>`,
  async (f) => {
    const t = f.title.value.trim();
    if (!t) { $("#ferr", f).textContent = "Donne un titre au souvenir."; return false; }
    let photo_path = null;
    if (file) { toast("Envoi de la photo…"); photo_path = await uploadPhoto(file); }
    await db(sb.from("memories").insert({ title: t, kind: chipVal(f, "kind"), day: f.day.value || today(), note: f.note.value.trim() || null, lat: ll.lat, lng: ll.lng, photo_path }));
    tmp && tmp.remove(); tmp = null;
    notify(`${name(state.me)} a épinglé un souvenir`, t, "/#carte");
    blip(); toast("Souvenir épinglé · +15 XP"); location.hash = "carte"; emit();
  },
  (f) => {
    f.photo.onchange = () => { file = f.photo.files[0] || null; const p = $("#prev", f); if (file) { p.src = URL.createObjectURL(file); p.hidden = false; $("#phl", f).firstChild.textContent = "Changer la photo"; } };
    $("[data-close]", f).addEventListener("click", () => { tmp && tmp.remove(); tmp = null; });
  });
}

function openMemory(m) {
  sheet(`
    <div class="lbl">${KIND[m.kind]} · ${fmtDay(m.day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
    <div class="ttl">${esc(m.title)}</div>
    ${m.photo_path ? `<img class="photo" data-photo="${esc(m.photo_path)}" alt="${esc(m.title)}">` : ""}
    ${m.note ? `<p class="msg">${esc(m.note)}</p>` : ""}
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
