-- Align legacy 0001/0002 tables with the XCAPE control-plane schema.

alter table public.profiles
  add column if not exists updated_at timestamptz not null default now();

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check
  check (role in ('owner', 'admin', 'operator', 'producer', 'listener', 'dj'));

create or replace function public.prevent_profile_role_escalation()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null
     and new.role is distinct from old.role
     and not public.xcape_is_admin() then
    raise exception 'Only an administrator can change profile roles';
  end if;
  return new;
end;
$$;

alter table public.station_settings
  add column if not exists id uuid default gen_random_uuid(),
  add column if not exists station_name text not null default 'XCAPE',
  add column if not exists tagline text,
  add column if not exists stream_url text,
  add column if not exists nowplaying_url text,
  add column if not exists azuracast_station_id integer,
  add column if not exists timezone text not null default 'America/Sao_Paulo',
  add column if not exists social_links jsonb not null default '{}'::jsonb;

update public.station_settings set id = gen_random_uuid() where id is null;
alter table public.station_settings
  alter column id set default gen_random_uuid(),
  alter column id set not null;
create unique index if not exists station_settings_id_unique on public.station_settings(id);

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'station_settings' and column_name = 'key'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'station_settings' and column_name = 'value'
  ) then
    alter table public.station_settings alter column key set default gen_random_uuid()::text;
    insert into public.station_settings (key, value, station_name, stream_url, nowplaying_url, updated_at)
    select
      gen_random_uuid()::text,
      '{}'::jsonb,
      coalesce(nullif(max(value #>> '{}') filter (where key = 'station_name'), ''), 'XCAPE'),
      nullif(max(value #>> '{}') filter (where key = 'stream_url'), ''),
      nullif(max(value #>> '{}') filter (where key = 'nowplaying_url'), ''),
      now()
    from public.station_settings
    having not exists (
      select 1 from public.station_settings
      where stream_url is not null or nowplaying_url is not null
    );
  end if;
end;
$$;

alter table public.broadcast_events
  add column if not exists severity text not null default 'info',
  add column if not exists message text,
  add column if not exists payload jsonb not null default '{}'::jsonb,
  add column if not exists created_at timestamptz;

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'broadcast_events' and column_name = 'title'
  ) then
    execute $sql$
      update public.broadcast_events
      set message = coalesce(nullif(message, ''), nullif(title, ''), event_type)
      where message is null
    $sql$;
  else
    update public.broadcast_events set message = event_type where message is null;
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'broadcast_events' and column_name = 'metadata'
  ) then
    execute 'update public.broadcast_events set payload = metadata where payload = ''{}''::jsonb and metadata is not null';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'broadcast_events' and column_name = 'occurred_at'
  ) then
    execute 'update public.broadcast_events set created_at = coalesce(created_at, occurred_at, now()) where created_at is null';
  end if;

  update public.broadcast_events set created_at = now() where created_at is null;
end;
$$;

alter table public.broadcast_events
  alter column message set not null,
  alter column created_at set default now(),
  alter column created_at set not null;

drop policy if exists "Broadcast history is public" on public.broadcast_events;
create index if not exists broadcast_events_created_idx on public.broadcast_events(created_at desc);
