import { sb, db, toast } from "./core.js";
import { VAPID_PUBLIC } from "./config.js";

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
let current = null;

export function pushState() {
  if (!supported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  return current ? "on" : "off";
}

export async function refreshPush() {
  if (!supported()) return;
  const reg = await navigator.serviceWorker.ready;
  current = await reg.pushManager.getSubscription();
  if (current && Notification.permission === "granted") await save(current).catch(() => {});
}

const b64 = (s) => { const p = "=".repeat((4 - (s.length % 4)) % 4); const r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, (c) => c.charCodeAt(0)); };

async function save(sub) {
  const j = sub.toJSON();
  await db(sb.from("push_subs").upsert({ endpoint: j.endpoint, sub: j }));
}

export async function enablePush() {
  if (!supported()) { toast("Ajoute d’abord l’app à l’écran d’accueil (iOS 16.4 ou plus)."); return false; }
  const perm = await Notification.requestPermission();
  if (perm !== "granted") { toast("Notifications refusées. Réglages > Notifications > Ma Vie pour changer."); return false; }
  const reg = await navigator.serviceWorker.ready;
  current = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLIC) }));
  await save(current);
  toast("Notifications activées");
  return true;
}

export async function disablePush() {
  if (!current) return;
  await sb.from("push_subs").delete().eq("endpoint", current.endpoint);
  await current.unsubscribe().catch(() => {});
  current = null;
  toast("Notifications coupées sur cet iPhone");
}
