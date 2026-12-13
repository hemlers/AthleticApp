-- Update Dezember: erlaubt kurze Videos (5 Sekunden) zu den Übungen.
-- Einmal im Supabase SQL Editor ausführen. Ändert nur diese eine Funktion, deine Daten bleiben unverändert.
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

