-- Nous : un défi automatique par semaine pour chacun, envoyé le vendredi à 11 h (heure de Paris)
alter table public.quests add column if not exists auto boolean not null default false;
alter table public.quests add column if not exists reminded_at timestamptz;

-- banque d'idées (lisible seulement par le serveur : RLS sans politique)
create table if not exists public.challenge_ideas (
  id serial primary key,
  category text not null check (category in ('libre','resto','salle','cine','abbaye','apero')),
  title text not null check (char_length(title) <= 80),
  message text not null check (char_length(message) <= 400),
  difficulty int not null default 1 check (difficulty between 0 and 3)
);
alter table public.challenge_ideas enable row level security;
revoke all on public.challenge_ideas from anon, authenticated;

insert into public.challenge_ideas (category, title, message, difficulty) values
 ('libre','Petit-déjeuner au lit','Ce week-end, réveille ta moitié avec un vrai petit-déjeuner au lit.',1),
 ('libre','Lettre à la main','Écris une lettre d’au moins une demi-page et cache-la là où ta moitié la trouvera.',2),
 ('libre','Une question jamais posée','Pose une question profonde que tu n’as jamais osé poser, et écoute vraiment la réponse.',0),
 ('libre','Playlist pour nous','Prépare une playlist de 10 chansons qui racontent votre histoire.',1),
 ('libre','Massage surprise','Quinze minutes de massage, sans qu’on te le demande.',1),
 ('libre','Organise la soirée','Tu t’occupes de tout ce samedi soir : programme, repas, ambiance.',2),
 ('resto','Trouve-moi une pépite','Déniche un petit bistrot que vous ne connaissez pas et réserve-le.',2),
 ('resto','Cuisine du monde','Réserve une table dans une cuisine d’un pays que vous n’avez jamais goûté.',1),
 ('resto','Le meilleur dessert de Paris','Trouve une pâtisserie réputée et rapporte le dessert phare.',1),
 ('resto','Dîner fait maison','Cuisine un vrai plat de resto à la maison, entrée comprise.',2),
 ('salle','Coach d’un jour','Prépare une séance complète et coache ta moitié à la salle.',1),
 ('salle','Record perso','Bats un de tes records cette semaine, avec photo à l’appui.',2),
 ('salle','Réveil sportif','Une séance de 30 minutes avant le travail, au moins une fois cette semaine.',1),
 ('cine','Ton film culte','Fais découvrir à ta moitié un film jamais vu que tu adores.',1),
 ('cine','Séance surprise','Choisis un film au cinéma et réserve deux places, sans dire lequel.',1),
 ('cine','Soirée plaid parfaite','Film, plaid, pop-corn maison, téléphones rangés : tu prépares tout.',0),
 ('abbaye','Pause café surprise','Pose un café sur le bureau de ta moitié à l’Abbaye, exactement comme il faut.',0),
 ('abbaye','Mot caché','Cache un petit mot que ta moitié trouvera dans la journée à l’Abbaye.',1),
 ('abbaye','Clin d’œil en réunion','Un signe discret pendant une réunion. Ta moitié doit le remarquer.',0),
 ('abbaye','Déjeuner au bord de l’étang','Prépare un pique-nique pour le déjeuner dans le parc de l’Abbaye.',1),
 ('abbaye','Fleur du parc','Cueille (discrètement) une fleur du parc et dépose-la sur le bureau de ta moitié.',0),
 ('apero','Gin tonic signature','Invente ton gin tonic signature et sers-le avec la présentation qui va avec.',1),
 ('apero','Soirée champagne','Une bouteille au frais, deux coupes, et un toast préparé à l’avance.',1),
 ('apero','Apéro avec vue','Trouve un rooftop ou une terrasse avec vue sur les toits de Paris.',2),
 ('apero','Planche maison','Prépare une planche apéro digne d’un bar à vin.',1);

-- crée les défis du vendredi (≥ 11 h Paris), supprime les défis expirés jamais acceptés
create or replace function public.ensure_weekly_challenges() returns setof public.quests
language plpgsql security definer set search_path = '' as $$
declare
  t timestamp := now() at time zone 'Europe/Paris';
  d date := t::date;
  s text;
  i public.challenge_ideas;
begin
  delete from public.quests where auto and status = 'new' and due < d;
  if extract(isodow from d) <> 5 or t::time < time '11:00' then return; end if;
  foreach s in array array['c','g'] loop
    if exists (select 1 from public.quests where auto and to_slot = s
               and (created_at at time zone 'Europe/Paris')::date = d) then continue; end if;
    select * into i from public.challenge_ideas ci
     where ci.title not in (select q.title from public.quests q where q.auto and q.to_slot = s
                            order by q.created_at desc limit 12)
     order by random() limit 1;
    if i.id is null then select * into i from public.challenge_ideas order by random() limit 1; end if;
    return query insert into public.quests (from_slot, to_slot, title, message, due, difficulty, xp, category, auto)
      values (case when s = 'c' then 'g' else 'c' end, s, i.title, i.message, d + 7, i.difficulty,
              (array[10,25,50,100])[i.difficulty + 1] + 25, i.category, true)
      returning *;
  end loop;
end $$;

-- rappel le mercredi à 11 h (2 jours avant la fin) pour les défis pas encore accomplis
create or replace function public.take_challenge_reminders() returns setof public.quests
language plpgsql security definer set search_path = '' as $$
declare t timestamp := now() at time zone 'Europe/Paris';
begin
  if t::time < time '11:00' then return; end if;
  return query update public.quests set reminded_at = now()
    where auto and reminded_at is null and status in ('new','accepted') and due - 2 <= t::date
    returning *;
end $$;

revoke all on function public.ensure_weekly_challenges() from public, anon, authenticated;
revoke all on function public.take_challenge_reminders() from public, anon, authenticated;
grant execute on function public.ensure_weekly_challenges() to service_role;
grant execute on function public.take_challenge_reminders() to service_role;
