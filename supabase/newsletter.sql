-- Newsletter (Migration „newsletter_subscribers“)
-- Anmeldung mit Double-Opt-in über die Edge Function `newsletter`:
--   subscribe   → Eintrag „pending“ + Bestätigungsmail mit Link (token)
--   confirm     → „confirmed“, confirmed_at = Nachweis der Einwilligung
--   unsubscribe → Eintrag wird gelöscht
-- Direkt lesen/ändern dürfen nur Admins; anonym ist kein Zugriff möglich.
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (char_length(email) <= 200 and email like '%_@_%'),
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  -- geheimer Schlüssel für Bestätigungs- und Abmeldelink
  token uuid not null unique default gen_random_uuid(),
  -- woher die Anmeldung kam (popup, seite)
  source text not null default 'popup' check (char_length(source) <= 40),
  -- Wortlaut der Einwilligung zum Zeitpunkt der Anmeldung (Nachweis)
  consent_text text not null check (char_length(consent_text) <= 1000),
  created_at timestamptz not null default now(),
  confirm_sent_at timestamptz,
  confirmed_at timestamptz
);

alter table public.newsletter_subscribers enable row level security;

create policy "Admins lesen Newsletter" on public.newsletter_subscribers
  for select to authenticated using ((select private.is_admin()));
create policy "Admins löschen Newsletter" on public.newsletter_subscribers
  for delete to authenticated using ((select private.is_admin()));

-- Unbestätigte Anmeldungen nach 30 Tagen löschen
select cron.schedule(
  'newsletter-pending-cleanup',
  '35 3 * * *',
  $$delete from public.newsletter_subscribers where status = 'pending' and created_at < now() - interval '30 days'$$
);
