-- Forja Gym · parte 3 (15 dic 2026): solo los miembros del grupo ven el ranking, el muro y el gimnasio.
-- Además, en Authentication → Sign In / Providers está desactivado «Allow new users to sign up».
create table if not exists public.forja_miembros (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nombre  text,
  creado  timestamptz not null default now()
);
alter table public.forja_miembros enable row level security;

create or replace function public.es_miembro() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.forja_miembros where user_id = auth.uid())
$$;
revoke all on function public.es_miembro() from public;
grant execute on function public.es_miembro() to authenticated;

-- Para dar de alta a alguien: insert into public.forja_miembros (user_id, nombre) values ('<uuid>', '<nombre>');
drop policy if exists "miembros ver" on public.forja_miembros;
create policy "miembros ver" on public.forja_miembros for select to authenticated using (public.es_miembro());

drop policy if exists "ranking ver" on public.forja_ranking;
drop policy if exists "ranking crear" on public.forja_ranking;
create policy "ranking ver"   on public.forja_ranking for select to authenticated using (public.es_miembro());
create policy "ranking crear" on public.forja_ranking for insert to authenticated with check (auth.uid() = user_id and public.es_miembro());

drop policy if exists "gimnasio ver" on public.forja_gimnasio;
drop policy if exists "gimnasio crear" on public.forja_gimnasio;
drop policy if exists "gimnasio cambiar" on public.forja_gimnasio;
create policy "gimnasio ver"     on public.forja_gimnasio for select to authenticated using (public.es_miembro());
create policy "gimnasio crear"   on public.forja_gimnasio for insert to authenticated with check (public.es_miembro());
create policy "gimnasio cambiar" on public.forja_gimnasio for update to authenticated using (public.es_miembro()) with check (public.es_miembro());
