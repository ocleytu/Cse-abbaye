create or replace function public.push_config() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_object_agg(key, value) from private.config
$$;
revoke execute on function public.push_config() from public, anon, authenticated;
grant execute on function public.push_config() to service_role;

-- Rappels à envoyer maintenant ; les marque comme envoyés
create or replace function public.take_due_reminders() returns setof public.events
language plpgsql security definer set search_path = '' as $$
declare paris timestamp := now() at time zone 'Europe/Paris';
begin
  return query
  update public.events e set reminded_at = now()
  where (
    e.kind in ('rdv','rappel') and e.starts_at is not null and e.remind_minutes is not null
    and e.reminded_at is null
    and e.starts_at - make_interval(mins => e.remind_minutes) <= now()
    and e.starts_at > now() - interval '2 hours'
  ) or (
    e.kind = 'anniv' and e.starts_at is not null
    and to_char(e.starts_at at time zone 'Europe/Paris','MM-DD') = to_char(paris,'MM-DD')
    and extract(hour from paris) >= 9
    and (e.reminded_at is null or e.reminded_at < date_trunc('day', now()) - interval '1 day')
  )
  returning e.*;
end $$;
revoke execute on function public.take_due_reminders() from public, anon, authenticated;
grant execute on function public.take_due_reminders() to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('duo-rappels', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://cqdlxnitxkfpskatkoud.supabase.co/functions/v1/notify',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select value from private.config where key='cron_secret')),
    body := '{"mode":"cron"}'::jsonb)
$$);

-- 003 : les fonctions d'aide ne sont pas appelables sans connexion
revoke execute on function public.is_member() from public, anon;
revoke execute on function public.my_slot() from public, anon;
grant execute on function public.is_member() to authenticated;
grant execute on function public.my_slot() to authenticated;
