// Envoie les notifications Web Push du couple.
// - Appel depuis l'app (jeton utilisateur) : prévient l'autre personne.
// - Appel du cron (en-tête x-cron-secret) : rappels d’agenda, mensiversaire, défis de la semaine.
import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

let configured = false;
let cronSecret = "";
async function setup() {
  if (configured) return;
  const { data, error } = await admin.rpc("push_config");
  if (error || !data) throw new Error("config manquante");
  webpush.setVapidDetails(data.vapid_subject, data.vapid_public, data.vapid_private);
  cronSecret = data.cron_secret;
  configured = true;
}

async function sendTo(slots: string[], payload: Record<string, unknown>) {
  const { data: subs } = await admin.from("push_subs").select("endpoint, sub, slot").in("slot", slots);
  let sent = 0;
  await Promise.all((subs ?? []).map(async (s) => {
    try {
      await webpush.sendNotification(s.sub, JSON.stringify(payload), { TTL: 3600 * 24 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from("push_subs").delete().eq("endpoint", s.endpoint);
      else console.error("push", code, (e as Error).message);
    }
  }));
  return sent;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "méthode" }, 405);
  try {
    await setup();
    const cron = req.headers.get("x-cron-secret");
    if (cron) {
      if (cron !== cronSecret) return json({ error: "refusé" }, 401);
      const { data: due, error } = await admin.rpc("take_due_reminders");
      if (error) throw error;
      let sent = 0;
      for (const e of due ?? []) {
        const body = e.kind === "anniv"
          ? "C'est aujourd'hui. Prévoyez quelque chose de spécial."
          : `${fmt(e.starts_at)}${e.place ? " · " + e.place : ""}`;
        sent += await sendTo(["c", "g"], {
          title: (e.kind === "anniv" ? "Anniversaire : " : "Rappel : ") + e.title,
          body, url: "/#agenda", tag: "evt-" + e.id,
        });
      }
      const { data: mensi } = await admin.rpc("ensure_mensiversaire");
      for (const q of mensi ?? []) {
        sent += await sendTo(["c", "g"], { title: q.title, body: "Joyeux mensiversaire, ma vie. Votre mission du jour vous attend.", url: "/#missions", tag: "mensi-" + q.id });
      }
      // défi de la semaine : vendredi 11 h, un pour chacun ; rappel 2 jours avant la fin
      const { data: defis } = await admin.rpc("ensure_weekly_challenges");
      for (const q of defis ?? []) {
        sent += await sendTo([q.to_slot], { title: "Ton défi de la semaine", body: `${q.category === "intime" ? "Un défi intime, à découvrir dans l'app" : q.title} · ${q.xp} pts, jusqu'à vendredi prochain`, url: "/#missions", tag: "defi-" + q.id });
      }
      const { data: rappels } = await admin.rpc("take_challenge_reminders");
      for (const q of rappels ?? []) {
        sent += await sendTo([q.to_slot], { title: "Plus que 2 jours", body: q.category === "intime" ? "Ton défi intime de la semaine t'attend" : `Ton défi de la semaine : ${q.title}`, url: "/#missions", tag: "defi-" + q.id });
      }
      return json({ reminders: due?.length ?? 0, mensiversaire: mensi?.length ?? 0, defis: defis?.length ?? 0, rappels: rappels?.length ?? 0, sent });
    }

    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
    const { data: u } = await admin.auth.getUser(token);
    const email = u?.user?.email?.toLowerCase();
    if (!email) return json({ error: "non connecté" }, 401);
    const { data: m } = await admin.from("members").select("slot").ilike("email", email).maybeSingle();
    if (!m) return json({ error: "refusé" }, 403);

    const b = await req.json().catch(() => ({}));
    const title = String(b.title ?? "").slice(0, 80);
    const body = String(b.body ?? "").slice(0, 200);
    const url = typeof b.url === "string" && b.url.startsWith("/") ? b.url : "/";
    if (!title) return json({ error: "titre manquant" }, 400);
    const other = m.slot === "c" ? "g" : "c";
    const sent = await sendTo([other], { title, body, url, tag: b.tag ? String(b.tag).slice(0, 60) : undefined });
    return json({ sent });
  } catch (e) {
    console.error(e);
    return json({ error: "erreur serveur" }, 500);
  }
});
