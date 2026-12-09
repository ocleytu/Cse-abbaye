-- Nous : catégorie « Intime » et parcours du couple jusqu'au mariage (récompenses par étape)
alter table public.quests drop constraint quests_category_check;
alter table public.quests add constraint quests_category_check
  check (category in ('libre','resto','salle','cine','abbaye','apero','mensi','intime'));
alter table public.challenge_ideas drop constraint challenge_ideas_category_check;
alter table public.challenge_ideas add constraint challenge_ideas_category_check
  check (category in ('libre','resto','salle','cine','abbaye','apero','intime'));

insert into public.challenge_ideas (category, title, message, difficulty) values
 ('intime','Massage aux huiles','Trente minutes de massage, musique douce, lumière tamisée. Prends ton temps.',1),
 ('intime','Lettre d’amour','Écris ce que tu n’oses jamais dire à voix haute, et glisse-la sous son oreiller.',2),
 ('intime','Message qui donne hâte','Envoie dans la journée un message qui donne très envie de rentrer ce soir.',0),
 ('intime','Bain préparé','Prépare un bain moussant avec bougies pour ta moitié, puis attends l’invitation à la rejoindre.',1),
 ('intime','Tenue choisie','Choisis la tenue que ta moitié portera pour votre prochaine soirée à deux.',1),
 ('intime','Soirée chandelles à la maison','Dîner aux bougies, téléphones rangés, et la soirée continue où elle veut.',2),
 ('intime','Playlist à deux','Une playlist rien que pour une soirée où l’on se rapproche.',0);

-- étapes du parcours déjà « utilisées » (bons échangés)
create table if not exists public.rewards (
  stage int primary key,
  redeemed_by text not null check (redeemed_by in ('c','g')),
  redeemed_at timestamptz not null default now()
);
alter table public.rewards enable row level security;
create policy couple on public.rewards for all to authenticated using (public.is_member()) with check (public.is_member());
alter publication supabase_realtime add table public.rewards;
