create table public.equipes (
  id uuid primary key default gen_random_uuid(),
  nom text not null
);
create table public.membres (
  equipe_id uuid not null references public.equipes(id),
  personne_id uuid not null references auth.users(id),
  role text not null default 'lecteur',
  primary key (equipe_id, personne_id)
);
alter table public.equipes enable row level security;
alter table public.membres enable row level security;
create policy "voir ses adhesions" on public.membres for select using ((select auth.uid()) = personne_id);
