-- Membres autorisés (2 personnes)
create table public.members (
  slot text primary key check (slot in ('c','g')),
  name text not null,
  email text unique
);
insert into public.members(slot,name) values ('c','Cleyton'),('g','Garence');

create or replace function public.my_slot() returns text
language sql stable security definer set search_path = '' as $$
  select slot from public.members
  where email is not null and lower(email) = lower(auth.jwt()->>'email')
$$;
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.my_slot() is not null
$$;

-- Bloque toute inscription hors des deux e-mails
create or replace function public.only_members_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.members where email is not null and lower(email) = lower(new.email)) then
    raise exception 'Adresse non autorisée';
  end if;
  return new;
end $$;
create trigger only_members_signup before insert on auth.users
  for each row execute function public.only_members_signup();

create table public.quests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  from_slot text not null default public.my_slot() check (from_slot in ('c','g')),
  to_slot text not null check (to_slot in ('c','g','both')),
  title text not null check (char_length(title) <= 80),
  message text check (char_length(message) <= 400),
  place text,
  due date,
  difficulty int not null default 1 check (difficulty between 0 and 3),
  xp int not null default 25,
  status text not null default 'new' check (status in ('new','accepted','done','validated')),
  proof_path text,
  done_by text,
  accepted_at timestamptz, done_at timestamptz, validated_at timestamptz
);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by text not null default public.my_slot(),
  title text not null,
  note text,
  day date not null default current_date,
  kind text not null default 'moment' check (kind in ('date','voyage','moment')),
  lat double precision not null,
  lng double precision not null,
  photo_path text
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by text not null default public.my_slot(),
  label text not null,
  amount numeric(10,2) not null check (amount > 0),
  paid_by text not null check (paid_by in ('c','g')),
  category text not null default 'Autre',
  split text not null default 'half' check (split in ('half','other','settle')),
  day date not null default current_date
);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by text not null default public.my_slot(),
  title text not null,
  note text,
  target numeric(10,2) not null check (target > 0),
  deadline date,
  archived boolean not null default false
);

create table public.goal_contribs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  by_slot text not null default public.my_slot(),
  amount numeric(10,2) not null
);
create index on public.goal_contribs(goal_id);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by text not null default public.my_slot(),
  title text not null,
  kind text not null default 'rdv' check (kind in ('rdv','anniv','idee','rappel')),
  starts_at timestamptz,
  place text,
  note text,
  remind_minutes int,
  reminded_at timestamptz
);

create table public.push_subs (
  endpoint text primary key,
  slot text not null default public.my_slot(),
  sub jsonb not null,
  created_at timestamptz not null default now()
);

-- RLS : seulement les deux membres
alter table public.members enable row level security;
create policy "membres lisent" on public.members for select to authenticated using (public.is_member());
do $$ declare t text; begin
  foreach t in array array['quests','memories','expenses','goals','goal_contribs','events','push_subs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "couple" on public.%I for all to authenticated using (public.is_member()) with check (public.is_member())', t);
  end loop;
end $$;
revoke all on public.members from anon;
revoke execute on function public.only_members_signup() from public, anon, authenticated;

-- Temps réel
alter publication supabase_realtime add table public.quests, public.memories, public.expenses, public.goals, public.goal_contribs, public.events;

-- Photos privées
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos','photos', false, 8388608, array['image/jpeg','image/png','image/webp']);
create policy "couple lit photos" on storage.objects for select to authenticated using (bucket_id = 'photos' and public.is_member());
create policy "couple ajoute photos" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and public.is_member());
create policy "couple supprime photos" on storage.objects for delete to authenticated using (bucket_id = 'photos' and public.is_member());

-- Config privée (clés VAPID, secret du cron) : hors API. Valeurs insérées à part, jamais dans le dépôt :
-- insert into private.config values ('vapid_public','…'),('vapid_private','…'),('vapid_subject','https://…'),('cron_secret','…');
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.config (key text primary key, value text not null);
