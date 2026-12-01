-- À copier-coller une seule fois dans Supabase : SQL Editor → New query → Run.

-- Un profil par compte (créé automatiquement à l'inscription).
create table if not exists public.profils (
  id uuid primary key references auth.users on delete cascade,
  email text,
  profil jsonb not null default '{}'::jsonb,
  stripe_customer_id text unique,
  abonnement_statut text not null default 'aucun',
  cree_le timestamptz not null default now()
);

-- Inscrits à la lettre gratuite (avec ou sans compte).
create table if not exists public.inscrits_lettre (
  email text primary key,
  desinscrit boolean not null default false,
  cree_le timestamptz not null default now()
);

-- Sécurité : le navigateur ne peut rien lire ni écrire directement.
-- Tout passe par le serveur du site, qui utilise la clé secrète.
alter table public.profils enable row level security;
alter table public.inscrits_lettre enable row level security;

create policy "chacun lit son propre profil" on public.profils
  for select using (auth.uid() = id);

-- Crée la ligne de profil dès qu'un compte est créé.
create or replace function public.creer_profil()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profils (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists a_la_creation_du_compte on auth.users;
create trigger a_la_creation_du_compte
  after insert on auth.users
  for each row execute function public.creer_profil();
