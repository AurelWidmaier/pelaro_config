-- Fragen & Antworten (Migration „questions_qa“)
-- Besucher stellen Fragen zu Tutorial-Themen oder zu ihrem Build. Eingetragen wird
-- nur über die Edge Function `qa` (Prüfung, Spam-Bremse, E-Mails) – direkt darf
-- niemand außer Admins schreiben oder lesen. Öffentlich sichtbar sind nur
-- beantwortete Fragen, die der Fragesteller freigegeben UND der Admin
-- veröffentlicht hat, und zwar ohne Name und E-Mail (Funktion public_qa).
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- tutorial: context_id = Tutorial-Thema; build: context_id = Rahmen-ID
  kind text not null check (kind in ('tutorial', 'build')),
  context_id text check (char_length(context_id) <= 120),
  context_label text check (char_length(context_label) <= 300),
  name text check (char_length(name) <= 80),
  -- wird nach der Löschfrist auf null gesetzt (siehe Cron-Job unten)
  email text check (email is null or (char_length(email) <= 200 and email like '%_@_%')),
  question text not null check (char_length(question) between 10 and 3000),
  -- Fragesteller erlaubt die anonyme Veröffentlichung
  allow_public boolean not null default false,
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  answer_text text check (char_length(answer_text) <= 10000),
  answer_video_url text check (char_length(answer_video_url) <= 500),
  -- vom Admin veröffentlicht; nur mit Freigabe und Antwort möglich
  is_public boolean not null default false,
  -- optional vom Admin gekürzte/anonymisierte Fassung der Frage für die Q&A
  public_question text check (char_length(public_question) <= 3000),
  answered_at timestamptz,
  constraint public_needs_consent check (not is_public or (allow_public and status = 'answered'))
);
alter table public.questions enable row level security;
create index questions_status_created_idx on public.questions (status, created_at);
create index questions_public_idx on public.questions (kind, context_id) where is_public;

create policy "Admins lesen Fragen" on public.questions
  for select to authenticated using ((select private.is_admin()));
create policy "Admins bearbeiten Fragen" on public.questions
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins löschen Fragen" on public.questions
  for delete to authenticated using ((select private.is_admin()));

create trigger questions_touch before update on public.questions
  for each row execute function public.touch_updated_at();

-- Öffentliche Q&A ohne personenbezogene Daten
create or replace function public.public_qa(p_kind text, p_context text default null)
returns table (id uuid, kind text, context_id text, context_label text, question text,
               answer_text text, answer_video_url text, answered_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select q.id, q.kind, q.context_id, q.context_label, coalesce(q.public_question, q.question),
         q.answer_text, q.answer_video_url, q.answered_at
  from public.questions q
  where q.is_public and q.kind = p_kind and (p_context is null or q.context_id = p_context)
  order by q.answered_at desc
  limit 50
$$;
revoke all on function public.public_qa(text, text) from public;
grant execute on function public.public_qa(text, text) to anon, authenticated;

-- Löschfristen (Datenschutzerklärung): Name und E-Mail 6 Monate nach der Antwort
-- entfernen; nicht veröffentlichte, erledigte Fragen nach 12 Monaten löschen.
select cron.schedule(
  'questions-retention',
  '25 3 * * *',
  $$
  update public.questions set name = null, email = null
    where status <> 'open' and email is not null
      and coalesce(answered_at, updated_at) < now() - interval '6 months';
  delete from public.questions
    where not is_public and status <> 'open' and updated_at < now() - interval '12 months';
  $$
);

-- Videos zu Antworten (öffentlich lesbar, nur Admins laden hoch)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('qa-videos', 'qa-videos', true, 52428800, array['video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do nothing;
create policy "Admins laden Antwort-Videos hoch" on storage.objects
  for insert to authenticated with check (bucket_id = 'qa-videos' and (select private.is_admin()));
create policy "Admins ändern Antwort-Videos" on storage.objects
  for update to authenticated using (bucket_id = 'qa-videos' and (select private.is_admin()));
create policy "Admins löschen Antwort-Videos" on storage.objects
  for delete to authenticated using (bucket_id = 'qa-videos' and (select private.is_admin()));

-- Migration „questions_category“: Art der Nachricht
alter table public.questions
  add column category text not null default 'bike'
  check (category in ('bike', 'website', 'konfigurator'));
comment on column public.questions.category is 'bike = Frage zum Bike/Aufbau, website = Feedback zur Website, konfigurator = Verbesserungsvorschlag Konfigurator';
