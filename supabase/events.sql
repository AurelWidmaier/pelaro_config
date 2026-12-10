-- Nutzungsstatistik (Migration „usage_events“): Händler-Klicks, Konfigurator-Schritte,
-- abgeschlossene Konfigurationen, PDF-Downloads, Video-Starts.
-- Keine IP-Adresse, keine Besucher-ID; session_id nur mit Einwilligung (wie page_views).
-- Gespeichert werden nur Produkt-IDs/-Namen und der Bike-Typ, nie Budget oder Körpermaße.
create table public.events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (name in ('config_step', 'config_complete', 'outbound_click', 'pdf_export', 'tools_pdf_export', 'video_play')),
  item_id text check (char_length(item_id) <= 120),
  item_name text check (char_length(item_name) <= 200),
  source text check (char_length(source) <= 40),
  bike_type text check (char_length(bike_type) <= 30),
  detail jsonb check (detail is null or (jsonb_typeof(detail) = 'object' and pg_column_size(detail) <= 2000)),
  session_id uuid
);
alter table public.events enable row level security;
create index events_created_at_idx on public.events (created_at);
create index events_name_created_at_idx on public.events (name, created_at);

create policy "Jeder darf Ereignisse melden" on public.events
  for insert to anon, authenticated with check (true);
create policy "Admins lesen Ereignisse" on public.events
  for select to authenticated using ((select private.is_admin()));

select cron.schedule(
  'events-retention',
  '20 3 * * *',
  $$delete from public.events where created_at < now() - interval '14 months'$$
);

-- Beginn des Zeitraums: heute 0 Uhr Berlin minus (days - 1) Tage, wie admin_visit_summary.
create or replace function private.range_start(days integer)
returns timestamptz language sql stable set search_path = ''
as $$
  select date_trunc('day', now() at time zone 'Europe/Berlin') at time zone 'Europe/Berlin'
    - make_interval(days => greatest(days, 1) - 1)
$$;
grant execute on function private.range_start(integer) to authenticated;

-- Kennzahlen: Starts (Bike-Typ gewählt), Abschlüsse, Klicks, PDFs, Videos
create or replace function public.admin_usage_summary(days integer default 30)
returns table(config_starts bigint, config_completes bigint, outbound_clicks bigint, pdf_exports bigint, tools_pdf_exports bigint, video_plays bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  select
    count(*) filter (where e.name = 'config_step' and e.detail ->> 'step' = 'budget'),
    count(*) filter (where e.name = 'config_complete'),
    count(*) filter (where e.name = 'outbound_click'),
    count(*) filter (where e.name = 'pdf_export'),
    count(*) filter (where e.name = 'tools_pdf_export'),
    count(*) filter (where e.name = 'video_play')
  from public.events e
  where e.created_at >= private.range_start(days);
end
$$;

-- Trichter: wie viele Durchläufe erreichen welchen Schritt
create or replace function public.admin_config_funnel(days integer default 30)
returns table(step text, reached bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  select e.detail ->> 'step', count(*)
  from public.events e
  where e.name = 'config_step' and e.created_at >= private.range_start(days)
  group by 1;
end
$$;

-- Meistgeklickte Händler-Links
create or replace function public.admin_top_clicks(days integer default 30, max_rows integer default 20)
returns table(item_id text, item_name text, sources text, clicks bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  select e.item_id, max(e.item_name), string_agg(distinct e.source, ', '), count(*)
  from public.events e
  where e.name = 'outbound_click' and e.created_at >= private.range_start(days)
  group by e.item_id
  order by count(*) desc
  limit max_rows;
end
$$;

-- Beliebteste Teile in abgeschlossenen Konfigurationen (kind: bikeType, frame, groupset, wheels)
create or replace function public.admin_completed_parts(days integer default 30, max_rows integer default 8)
returns table(kind text, item_name text, completes bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  with parts as (
    select k.kind, coalesce(case k.kind when 'bikeType' then e.bike_type else e.detail ->> k.kind end, '–') as item_name
    from public.events e
    cross join (values ('bikeType'), ('frame'), ('groupset'), ('wheels')) as k(kind)
    where e.name = 'config_complete' and e.created_at >= private.range_start(days)
  ),
  counted as (
    select p.kind, p.item_name, count(*) as n,
      row_number() over (partition by p.kind order by count(*) desc) as rn
    from parts p
    group by p.kind, p.item_name
  )
  select c.kind, c.item_name, c.n from counted c where c.rn <= max_rows order by c.kind, c.n desc;
end
$$;

-- Meistgestartete Videos
create or replace function public.admin_top_videos(days integer default 30, max_rows integer default 10)
returns table(item_id text, item_name text, plays bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  select e.item_id, max(e.item_name), count(*)
  from public.events e
  where e.name = 'video_play' and e.created_at >= private.range_start(days)
  group by e.item_id
  order by count(*) desc
  limit max_rows;
end
$$;

-- Migration „click_merchants“: Händler je Klick (detail.merchant: aliexpress, lameda, velobuild, bike24, andere).
-- Ältere Klicks ohne Angabe: Lameda an der Produkt-ID erkennen, sonst „unbekannt“.
create or replace function private.click_merchant(e public.events)
returns text language sql immutable set search_path = ''
as $$
  select coalesce(e.detail ->> 'merchant', case when e.item_id ilike '%lameda%' then 'lameda' else 'unbekannt' end)
$$;
grant execute on function private.click_merchant(public.events) to authenticated;

-- Klicks je Händler (für den Anteil AliExpress / Lameda)
create or replace function public.admin_click_merchants(days integer default 30)
returns table(merchant text, clicks bigint, products bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  select private.click_merchant(e), count(*), count(distinct e.item_id)
  from public.events e
  where e.name = 'outbound_click' and e.created_at >= private.range_start(days)
  group by 1
  order by 2 desc;
end
$$;

-- Meistgeklickte Händler-Links, jetzt mit Händler und optionalem Filter
drop function if exists public.admin_top_clicks(integer, integer);
create or replace function public.admin_top_clicks(days integer default 30, max_rows integer default 20, only_merchant text default null)
returns table(item_id text, item_name text, merchant text, sources text, clicks bigint)
language plpgsql stable set search_path = ''
as $$
begin
  if not private.is_admin() then raise exception 'forbidden'; end if;
  return query
  select e.item_id, max(e.item_name), max(private.click_merchant(e)), string_agg(distinct e.source, ', '), count(*)
  from public.events e
  where e.name = 'outbound_click' and e.created_at >= private.range_start(days)
    and (only_merchant is null or private.click_merchant(e) = only_merchant)
  group by e.item_id
  order by count(*) desc
  limit max_rows;
end
$$;
