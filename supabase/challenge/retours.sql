-- Table des retours des testeurs du MVP (module « Signaler »).
--
-- À exécuter une fois dans le projet Supabase du challenge (le même que la
-- landing page), dans SQL Editor. Ce n'est pas une migration de la base du
-- projet personnel : le MVP tourne avec ses données en mémoire.
--
-- Sécurité : le public (rôle anon, clé publishable) peut seulement AJOUTER
-- un retour ; personne ne peut lire, modifier ou supprimer la table depuis le
-- site. Consultation dans le tableau de bord : Table Editor -> retours.
create table public.retours (
  id          bigint generated always as identity primary key,
  cree_le     timestamptz not null default now(),
  source      text not null default 'mvp' check (source in ('mvp', 'landing')),
  type        text not null check (type in ('bug', 'probleme', 'commentaire')),
  message     text not null check (char_length(message) between 1 and 2000),
  email       text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  page        text check (char_length(page) <= 300),
  navigateur  text check (char_length(navigateur) <= 300),
  ecran       text check (char_length(ecran) <= 40),
  traite      boolean not null default false
);

alter table public.retours enable row level security;

create policy "Le public peut envoyer un retour"
  on public.retours
  for insert
  to anon
  with check (traite = false);

grant insert (source, type, message, email, page, navigateur, ecran) on public.retours to anon;
