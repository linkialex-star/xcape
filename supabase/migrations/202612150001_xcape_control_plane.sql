-- XCAPE control plane. Audio delivery remains on AzuraCast/Icecast.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'listener' check (role in ('owner','admin','operator','producer','listener')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.station_settings (
  id uuid primary key default gen_random_uuid(),
  station_name text not null default 'XCAPE',
  tagline text,
  stream_url text,
  nowplaying_url text,
  azuracast_station_id integer,
  timezone text not null default 'America/Sao_Paulo',
  social_links jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.music_library (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text,
  album text,
  genre text,
  category text,
  folder text,
  duration_seconds integer,
  file_size_bytes bigint,
  mime_type text,
  storage_path text,
  azuracast_media_id text,
  checksum_sha256 text,
  status text not null default 'pending' check (status in ('pending','uploaded','synced','error','archived')),
  metadata jsonb not null default '{}'::jsonb,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists music_library_checksum_unique
  on public.music_library(checksum_sha256) where checksum_sha256 is not null;

create table if not exists public.radio_playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  playlist_type text not null default 'general' check (playlist_type in ('general','music','jingle','commercial','show','rotation')),
  is_enabled boolean not null default true,
  is_random boolean not null default true,
  avoid_replay_minutes integer not null default 60 check (avoid_replay_minutes >= 0),
  azuracast_playlist_id integer,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.radio_playlists(id) on delete cascade,
  track_id uuid not null references public.music_library(id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, track_id)
);

create table if not exists public.program_schedule (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  host_name text,
  description text,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  playlist_id uuid references public.radio_playlists(id) on delete set null,
  is_live boolean not null default false,
  is_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time <> start_time)
);

create table if not exists public.broadcast_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  severity text not null default 'info' check (severity in ('info','warning','error','success')),
  message text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Earlier migrations created this table with occurred_at instead of created_at.
alter table public.broadcast_events
  add column if not exists created_at timestamptz;

create table if not exists public.station_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  station_role text not null check (station_role in ('admin','operator','producer','dj')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(user_id, station_role)
);

create index if not exists music_library_title_idx on public.music_library using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(artist,'') || ' ' || coalesce(album,'')));
create index if not exists program_schedule_weekday_time_idx on public.program_schedule(weekday, start_time);
create index if not exists broadcast_events_created_idx on public.broadcast_events(created_at desc);

create or replace function public.xcape_is_staff()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('owner','admin','operator','producer')
  );
$$;

create or replace function public.xcape_is_admin()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('owner','admin')
  );
$$;

alter table public.profiles enable row level security;
alter table public.station_settings enable row level security;
alter table public.music_library enable row level security;
alter table public.radio_playlists enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.program_schedule enable row level security;
alter table public.broadcast_events enable row level security;
alter table public.station_users enable row level security;

create policy "profiles self or admins read" on public.profiles for select to authenticated using (id = auth.uid() or public.xcape_is_admin());
create policy "admins manage profiles" on public.profiles for all to authenticated using (public.xcape_is_admin()) with check (public.xcape_is_admin());
create policy "public read station settings" on public.station_settings for select to anon, authenticated using (true);
create policy "admins manage station settings" on public.station_settings for all to authenticated using (public.xcape_is_admin()) with check (public.xcape_is_admin());
create policy "staff read library" on public.music_library for select to authenticated using (public.xcape_is_staff());
create policy "staff manage library" on public.music_library for all to authenticated using (public.xcape_is_staff()) with check (public.xcape_is_staff());
create policy "public read enabled playlists" on public.radio_playlists for select to anon, authenticated using (is_enabled or public.xcape_is_staff());
create policy "staff manage playlists" on public.radio_playlists for all to authenticated using (public.xcape_is_staff()) with check (public.xcape_is_staff());
create policy "public read playlist tracks" on public.playlist_tracks for select to anon, authenticated using (exists(select 1 from public.radio_playlists p where p.id = playlist_id and (p.is_enabled or public.xcape_is_staff())));
create policy "staff manage playlist tracks" on public.playlist_tracks for all to authenticated using (public.xcape_is_staff()) with check (public.xcape_is_staff());
create policy "public read enabled schedule" on public.program_schedule for select to anon, authenticated using (is_enabled or public.xcape_is_staff());
create policy "staff manage schedule" on public.program_schedule for all to authenticated using (public.xcape_is_staff()) with check (public.xcape_is_staff());
create policy "staff read events" on public.broadcast_events for select to authenticated using (public.xcape_is_staff());
create policy "admins manage events" on public.broadcast_events for all to authenticated using (public.xcape_is_admin()) with check (public.xcape_is_admin());
create policy "admins manage station users" on public.station_users for all to authenticated using (public.xcape_is_admin()) with check (public.xcape_is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('xcape-audio', 'xcape-audio', false, 52428800, array['audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/flac'])
on conflict (id) do nothing;

create policy "staff upload xcape audio" on storage.objects for insert to authenticated
with check (bucket_id = 'xcape-audio' and public.xcape_is_staff());
create policy "staff read xcape audio" on storage.objects for select to authenticated
using (bucket_id = 'xcape-audio' and public.xcape_is_staff());
create policy "admins delete xcape audio" on storage.objects for delete to authenticated
using (bucket_id = 'xcape-audio' and public.xcape_is_admin());

-- Create a profile for each new signup. New users are listeners; promote the first owner manually.
create or replace function public.xcape_handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), 'listener')
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists xcape_auth_user_created on auth.users;
create trigger xcape_auth_user_created after insert on auth.users
for each row execute procedure public.xcape_handle_new_user();

-- After creating the first account, promote it in SQL Editor:
-- update public.profiles set role = 'owner' where id = '<AUTH_USER_UUID>';
