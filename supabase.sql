-- Athletik U15 – Datenbank für Supabase (Version 2)
-- So benutzt du die Datei: Supabase > SQL Editor > New query > alles einfügen > Run.
-- Neu eingerichtet? Vorher unten bei "HIER-DEIN-TRAINER-PASSWORT" dein Passwort eintragen.
-- Version 1 schon eingerichtet? Einfach die ganze Datei noch einmal ausführen.
-- Spielerdaten, Passwort und Trainer-Inhalte bleiben dabei erhalten.

create extension if not exists pgcrypto with schema extensions;

-- Spieler: ein Eintrag pro Vorname, App-Daten in "data", Trainer-Vorgaben in "coach"
create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.players add column if not exists coach jsonb not null default '{}'::jsonb;
create unique index if not exists players_name_key on public.players (lower(name));

-- Trainer-Passwort (verschlüsselt)
create table if not exists public.app_settings (
  id int primary key default 1 check (id = 1),
  trainer_pw text not null
);

-- Vom Trainer bearbeitete Einheiten, Übungen und Team-Hinweis
create table if not exists public.app_content (
  id int primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.app_content (id) values (1) on conflict (id) do nothing;

-- Fotos und 5-Sekunden-Videos zu den Übungen (verkleinert, als Text gespeichert)
create table if not exists public.media (
  id text primary key,
  data text not null,
  updated_at timestamptz not null default now()
);

-- Kein direkter Zugriff von außen, nur über die Funktionen unten
alter table public.players enable row level security;
alter table public.app_settings enable row level security;
alter table public.app_content enable row level security;
alter table public.media enable row level security;
revoke all on public.players, public.app_settings, public.app_content, public.media from anon, authenticated;

-- >>> HIER DAS TRAINER-PASSWORT EINTRAGEN (mindestens 8 Zeichen) <<<
insert into public.app_settings (id, trainer_pw)
values (1, extensions.crypt('HIER-DEIN-TRAINER-PASSWORT', extensions.gen_salt('bf')))
on conflict (id) do nothing;

-- ---------- Hilfsfunktionen ----------
create or replace function public.clean_name(p text) returns text
language sql immutable set search_path = public as $$
  select regexp_replace(trim(coalesce(p, '')), '\s+', ' ', 'g')
$$;

create or replace function public.trainer_ok(p_pw text) returns boolean
language sql stable security definer set search_path = public, extensions as $$
  select coalesce((select trainer_pw = extensions.crypt(coalesce(p_pw, ''), trainer_pw) from public.app_settings where id = 1), false)
$$;

-- ---------- Spieler ----------
create or replace function public.player_login(p_name text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare n text := public.clean_name(p_name); r public.players;
begin
  if length(n) < 2 or length(n) > 24 then
    raise exception 'Der Name muss 2 bis 24 Zeichen lang sein.';
  end if;
  select * into r from public.players where lower(name) = lower(n);
  if found then
    return jsonb_build_object('name', r.name, 'data', r.data, 'coach', r.coach, 'created', false);
  end if;
  if (select count(*) from public.players) >= 300 then
    raise exception 'Es sind schon zu viele Spieler angelegt. Bitte beim Trainer melden.';
  end if;
  insert into public.players (name) values (n) returning * into r;
  return jsonb_build_object('name', r.name, 'data', r.data, 'coach', r.coach, 'created', true);
end $$;

create or replace function public.player_get(p_name text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('name', name, 'data', data, 'coach', coach, 'updated_at', updated_at)
  from public.players where lower(name) = lower(public.clean_name(p_name))
$$;

create or replace function public.player_save(p_name text, p_data jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if pg_column_size(p_data) > 500000 then raise exception 'Zu viele Daten.'; end if;
  update public.players set data = p_data, updated_at = now()
  where lower(name) = lower(public.clean_name(p_name));
  return found;
end $$;

-- ---------- Inhalte (für alle lesbar) ----------
create or replace function public.content_get() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('content', content, 'updated_at', updated_at) from public.app_content where id = 1
$$;

create or replace function public.media_get(p_ids text[]) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(id, data), '{}'::jsonb) from public.media where id = any(p_ids)
$$;

-- ---------- Trainer ----------
create or replace function public.trainer_list(p_pw text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'data', data, 'coach', coach,
             'created_at', created_at, 'updated_at', updated_at) order by lower(name))
    from public.players), '[]'::jsonb);
end $$;

create or replace function public.trainer_delete(p_pw text, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  delete from public.players where id = p_id;
  return found;
end $$;

create or replace function public.trainer_coach(p_pw text, p_id uuid, p_coach jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  update public.players set coach = coalesce(p_coach, '{}'::jsonb) where id = p_id;
  return found;
end $$;

create or replace function public.trainer_content_save(p_pw text, p_content jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t timestamptz := now();
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  if pg_column_size(p_content) > 2000000 then raise exception 'Zu viele Inhalte.'; end if;
  update public.app_content set content = coalesce(p_content, '{}'::jsonb), updated_at = t where id = 1;
  return t;
end $$;

create or replace function public.trainer_media_put(p_pw text, p_id text, p_data text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  if p_data like 'data:image/%' then
    if length(p_data) > 600000 then raise exception 'Das Bild ist zu groß.'; end if;
  elsif p_data like 'data:video/%' then
    if length(p_data) > 1500000 then raise exception 'Das Video ist zu groß.'; end if;
    if (select count(*) from public.media where data like 'data:video/%' and id <> p_id) >= 80 then raise exception 'Es sind schon 80 Videos gespeichert. Bitte erst alte Videos entfernen.'; end if;
  else
    raise exception 'Das ist kein Bild und kein Video.';
  end if;
  if (select count(*) from public.media) >= 400 then raise exception 'Zu viele Bilder gespeichert.'; end if;
  insert into public.media (id, data) values (p_id, p_data)
  on conflict (id) do update set data = excluded.data, updated_at = now();
  return true;
end $$;

create or replace function public.trainer_media_delete(p_pw text, p_id text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  delete from public.media where id = p_id;
  return found;
end $$;

create or replace function public.trainer_set_password(p_pw text, p_new text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.trainer_ok(p_pw) then raise exception 'Falsches Passwort.'; end if;
  if length(coalesce(p_new, '')) < 8 then raise exception 'Das neue Passwort braucht mindestens 8 Zeichen.'; end if;
  update public.app_settings set trainer_pw = extensions.crypt(p_new, extensions.gen_salt('bf')) where id = 1;
  return true;
end $$;

-- ---------- Rechte ----------
revoke all on function public.trainer_ok(text) from public, anon, authenticated;
revoke all on function public.clean_name(text) from public, anon, authenticated;
grant execute on function public.player_login(text) to anon, authenticated;
grant execute on function public.player_get(text) to anon, authenticated;
grant execute on function public.player_save(text, jsonb) to anon, authenticated;
grant execute on function public.content_get() to anon, authenticated;
grant execute on function public.media_get(text[]) to anon, authenticated;
grant execute on function public.trainer_list(text) to anon, authenticated;
grant execute on function public.trainer_delete(text, uuid) to anon, authenticated;
grant execute on function public.trainer_coach(text, uuid, jsonb) to anon, authenticated;
grant execute on function public.trainer_content_save(text, jsonb) to anon, authenticated;
grant execute on function public.trainer_media_put(text, text, text) to anon, authenticated;
grant execute on function public.trainer_media_delete(text, text) to anon, authenticated;
grant execute on function public.trainer_set_password(text, text) to anon, authenticated;
