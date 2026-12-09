import { glyph, calTile, avatar, $, esc, state, name, ICON, db, sb, notify, toast, blip, sheet, chip, chipVal, confirmTap, relDays, emit } from "../core.js";

const KIND = { rdv: "Rendez-vous", anniv: "Anniversaire", idee: "Idée de sortie", rappel: "Rappel" };
const REMIND = [["", "Aucun"], ["60", "1 h avant"], ["1440", "1 jour avant"], ["10080", "1 semaine avant"]];
let tab = "avenir";

// prochaine occurrence (les anniversaires reviennent chaque année)
export function nextOccurrence(e) {
  const d = new Date(e.starts_at);
  if (e.kind !== "anniv") return d;
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const n = new Date(now.getFullYear(), d.getMonth(), d.getDate(), 9);
  if (n < now) n.setFullYear(n.getFullYear() + 1);
  return n;
}

const localDT = (d) => { const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

const KCOL = { rdv: "#0A84FF", anniv: "#FF375F", idee: "#30D158", rappel: "#FF9F0A" };
function card(e) {
  const at = e.starts_at ? nextOccurrence(e) : null;
  const years = e.kind === "anniv" && at ? at.getFullYear() - new Date(e.starts_at).getFullYear() : 0;
  const when = at ? (e.kind === "anniv" ? relDays(at) : at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) + " · " + relDays(at)) : "À caler";
  return `<div class="ev">
    <div class="ar">${at ? calTile(at) : glyph('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>', KCOL.idee)}
      <span class="at"><b>${esc(e.title)}</b><span><em style="color:${KCOL[e.kind]}">${KIND[e.kind]}${years > 0 ? ` · ${years} an${years > 1 ? "s" : ""}` : ""}</em> · ${esc(when)}</span>
      ${e.place ? `<span>${esc(e.place)}</span>` : ""}</span>
      ${e.kind === "idee" ? `<button class="get" data-a="plan" data-id="${e.id}">Planifier</button>` : `<button class="get" data-a="edit" data-id="${e.id}">Modifier</button>`}</div>
    ${e.note ? `<p class="evn">${esc(e.note)}</p>` : ""}
    <div class="evf"><span>${e.remind_minutes && e.kind !== "anniv" && at && at > new Date() ? `Rappel ${REMIND.find((r) => r[0] == e.remind_minutes)?.[1].toLowerCase() || ""} · ` : ""}Ajouté par ${esc(name(e.created_by))}</span><button class="del" data-a="del" data-id="${e.id}">Supprimer</button></div>
  </div>`;
}

export function render(root) {
  const now = new Date(), ago = new Date(now - 2 * 3600e3);
  const dated = state.events.filter((e) => e.starts_at && e.kind !== "idee").map((e) => ({ e, at: nextOccurrence(e) }));
  const lists = {
    avenir: dated.filter((x) => x.at >= ago).sort((a, b) => a.at - b.at).map((x) => x.e),
    idees: state.events.filter((e) => e.kind === "idee"),
    passes: dated.filter((x) => x.at < ago && x.e.kind !== "anniv").sort((a, b) => b.at - a.at).map((x) => x.e),
  };
  const L = lists[tab];
  root.innerHTML = `<div class="page">
    <div class="ph"><h1>Agenda</h1>${avatar()}</div>
    <div class="seg">${[["avenir", "À venir"], ["idees", "Idées de sorties"], ["passes", "Passés"]].map(([k, l]) => `<button data-t="${k}" aria-pressed="${k === tab}">${l}${k === "idees" && lists.idees.length ? `<em>${lists.idees.length}</em>` : ""}</button>`).join("")}</div>
    ${tab === "avenir" && L[0] ? (() => { const e = L[0], at = nextOccurrence(e); return `<div class="promo" style="background:linear-gradient(135deg,${e.kind === "anniv" ? "#FF375F,#FF9F0A" : "#0A84FF,#5E5CE6"})">
      <span class="pe">Prochainement · ${relDays(at)}</span><span class="pt">${esc(e.title)}</span>
      <span class="ps">${at.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}${e.kind !== "anniv" ? " à " + at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : ""}${e.place ? " · " + esc(e.place) : ""}</span>
      <button class="get lt" data-a="edit" data-id="${e.id}">Modifier</button></div>`; })() : ""}
    ${L.length ? `<div class="lst">${L.map(card).join("")}</div>` : `<div class="empty">${tab === "idees" ? "Notez ici les sorties qui vous font envie, sans date." : tab === "passes" ? "Vos dates passées s’afficheront ici." : "Rien de prévu. Ajoutez une date, un anniversaire ou un rappel."}</div>`}
  </div>`;
}

export function bind(root) {
  root.addEventListener("click", async (ev) => {
    const t = ev.target.closest("[data-t]");
    if (t) { tab = t.dataset.t; render(root); return; }
    const b = ev.target.closest("button[data-a]");
    if (!b) return;
    const e = state.events.find((x) => x.id === b.dataset.id);
    if (!e) return;
    if (b.dataset.a === "del") { if (!confirmTap(b, "Confirmer")) return; await db(sb.from("events").delete().eq("id", e.id)); toast("Supprimé"); }
    if (b.dataset.a === "edit") newEvent(e);
    if (b.dataset.a === "plan") newEvent({ ...e, kind: "rdv" }, true);
  });
}

export function newEvent(e = null, planning = false) {
  const editing = e && e.id;
  const kind = e?.kind || "rdv";
  const dt = e?.starts_at ? localDT(new Date(e.starts_at)) : "";
  const f = sheet(`
    <div class="ttl">${planning ? "Planifier la sortie" : editing ? "Modifier" : "Nouvelle date"}</div>
    <div class="chips">${Object.entries(KIND).map(([k, l]) => chip("kind", k, l, k === kind)).join("")}</div>
    <label><span class="lbl">Titre</span><input name="title" required maxlength="80" value="${esc(e?.title || "")}" placeholder="Dîner au bord du canal"></label>
    <label id="whenL"><span class="lbl" id="whenT">Date et heure</span><input name="when" type="datetime-local" value="${dt}"></label>
    <label><span class="lbl">Lieu (optionnel)</span><input name="place" maxlength="80" value="${esc(e?.place || "")}" placeholder="Quai de Valmy"></label>
    <label><span class="lbl">Note</span><textarea name="note" maxlength="300">${esc(e?.note || "")}</textarea></label>
    <div id="remL"><div class="lbl" style="margin-bottom:6px">Rappel par notification</div><div class="chips">${REMIND.map(([v, l]) => chip("rem", v, l, String(e?.remind_minutes ?? (editing ? "" : "1440")) === v)).join("")}</div></div>
    <div class="err" id="ferr"></div>
    <div class="acts"><button type="button" class="btn g" data-close>Annuler</button><button type="submit" class="btn">Enregistrer</button></div>`,
  async (f) => {
    const k = chipVal(f, "kind"), title = f.title.value.trim(), when = f.when.value;
    if (!title) { $("#ferr", f).textContent = "Il manque un titre."; return false; }
    if (k !== "idee" && !when) { $("#ferr", f).textContent = "Choisis une date."; return false; }
    const row = {
      title, kind: k, place: f.place.value.trim() || null, note: f.note.value.trim() || null,
      starts_at: k === "idee" ? null : new Date(k === "anniv" ? when.slice(0, 10) + "T09:00" : when).toISOString(),
      remind_minutes: k === "rdv" || k === "rappel" ? Number(chipVal(f, "rem")) || null : null,
      reminded_at: null,
    };
    if (editing) await db(sb.from("events").update(row).eq("id", e.id));
    else await db(sb.from("events").insert(row));
    if (!editing || planning) notify(planning ? `${name(state.me)} a planifié une sortie` : `${name(state.me)} a ajouté ${k === "anniv" ? "un anniversaire" : k === "idee" ? "une idée de sortie" : "une date"}`,
      title + (row.starts_at ? " · " + new Date(row.starts_at).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : ""), "/#agenda");
    blip(); toast("Enregistré");
    tab = k === "idee" ? "idees" : "avenir"; location.hash = "agenda"; emit();
  });
  const sync = () => {
    const k = chipVal(f, "kind");
    $("#whenL", f).hidden = k === "idee";
    $("#remL", f).hidden = !(k === "rdv" || k === "rappel");
    const v = f.when.value, t = k === "anniv" ? "date" : "datetime-local";
    if (f.when.type !== t) { f.when.type = t; if (v) f.when.value = t === "date" ? v.slice(0, 10) : (v.length === 10 ? v + "T20:00" : v); }
    $("#whenT", f).textContent = k === "anniv" ? "Date (se répète chaque année)" : "Date et heure";
  };
  f.addEventListener("chipchange", sync); sync();
}
