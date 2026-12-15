-- Forja Gym · avisos en el iPhone (push) y grupo en directo. Ejecutar una vez en el SQL Editor.
create extension if not exists pgcrypto;
create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Configuración privada (claves VAPID y secreto entre la base de datos y la función). Sin políticas: nadie la lee desde la app.
create table if not exists public.forja_config (clave text primary key, valor text not null);
alter table public.forja_config enable row level security;
insert into public.forja_config (clave, valor) values ('secreto', encode(gen_random_bytes(24), 'hex')) on conflict (clave) do nothing;

-- Suscripciones push de cada dispositivo
create table if not exists public.forja_push (
  endpoint text primary key,
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  sub      jsonb not null,
  creado   timestamptz not null default now()
);
alter table public.forja_push enable row level security;
drop policy if exists "push propio" on public.forja_push;
create policy "push propio" on public.forja_push for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Avisos programados (uno por clave y persona: «descanso», «revision-2027-01»…)
create table if not exists public.forja_avisos (
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  clave     text not null,
  enviar_en timestamptz not null,
  titulo    text not null,
  cuerpo    text,
  url       text,
  enviado   boolean not null default false,
  primary key (user_id, clave)
);
alter table public.forja_avisos enable row level security;
drop policy if exists "avisos propios" on public.forja_avisos;
create policy "avisos propios" on public.forja_avisos for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Cada 10 s: si hay algún aviso que toca, llama a la función que los manda
select cron.unschedule('forja-avisos') where exists (select 1 from cron.job where jobname = 'forja-avisos');
select cron.schedule('forja-avisos', '10 seconds', $$
  select net.http_post(
    url := 'https://mphnjjwekjxewcrsesww.supabase.co/functions/v1/avisos',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-secreto', (select valor from public.forja_config where clave = 'secreto')),
    body := '{}'::jsonb)
  where exists (select 1 from public.forja_avisos where not enviado and enviar_en <= now() + interval '3 seconds');
$$);

-- Grupo en directo: el ranking y el gimnasio avisan de los cambios (respetando las reglas de miembros)
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'forja_ranking') then
    alter publication supabase_realtime add table public.forja_ranking; end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'forja_gimnasio') then
    alter publication supabase_realtime add table public.forja_gimnasio; end if;
end $$;

-- El perfil también se guarda por apartados (col = 'perfilk')
alter table public.forja drop constraint if exists forja_col_check;
alter table public.forja add constraint forja_col_check check (col = any (array['perfil','perfilk','entrenos','pesos']));
