-- Ma Vie : catégories de missions, restos notés, mensiversaire automatique (chaque 11 du mois)
alter table public.quests add column category text not null default 'libre'
  check (category in ('libre','resto','salle','cine','abbaye','apero','mensi'));
alter table public.quests add column dish text;
alter table public.quests add column rating int check (rating between 1 and 5);

alter table public.memories drop constraint memories_kind_check;
alter table public.memories add constraint memories_kind_check check (kind in ('date','voyage','moment','resto'));
alter table public.memories add column dish text;
alter table public.memories add column rating int check (rating between 1 and 5);
alter table public.memories add column quest_id uuid references public.quests(id) on delete set null;

-- Appelée par la fonction "notify" (cron toutes les 5 min) : crée la mission du jour le 11 de chaque mois.
-- Définition complète appliquée sur le projet ; voir supabase (public.ensure_mensiversaire).
-- Le 11 (heure de Paris), n = mois écoulés depuis le 11/11/2025, insère une quête 'both'
-- « Mensiversaire n° n », catégorie 'mensi', 100 pts, échéance J+3, si aucune n'existe déjà ce jour-là.
revoke all on function public.ensure_mensiversaire() from public, anon, authenticated;
grant execute on function public.ensure_mensiversaire() to service_role;
