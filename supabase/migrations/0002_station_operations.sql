-- XCAPE operational data. Media binaries remain in AzuraCast/Storage; this schema stores metadata.
-- A user's profile role must never be self-escalated through the profile update policy.
create or replace function public.current_user_role()
returns text language sql stable security definer set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.prevent_profile_role_escalation()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null and new.role is distinct from old.role
     and public.current_user_role() <> 'admin' then
    raise exception 'Only an administrator can change profile roles';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  azuracast_media_id bigint unique,
  title text not null,
  artist text,
  album text,
  genre text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  artwork_url text,
  media_path text,
  folder text not null default 'Biblioteca',
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  mode text not null default 'sequential' check (mode in ('sequential','shuffle')),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.playlist_items (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  media_item_id uuid not null references public.media_items(id) on delete cascade,
  position integer not null default 0 check (position >= 0),
  unique (playlist_id, media_item_id)
);

create table if not exists public.station_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.media_items enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_items enable row level security;
alter table public.station_settings enable row level security;

create policy "Station staff can read media" on public.media_items
  for select to authenticated using (public.current_user_role() in ('dj','admin'));
create policy "Station staff can manage media" on public.media_items
  for all to authenticated using (public.current_user_role() in ('dj','admin'))
  with check (public.current_user_role() in ('dj','admin'));
create policy "Station staff can read playlists" on public.playlists
  for select to authenticated using (public.current_user_role() in ('dj','admin'));
create policy "Station staff can manage playlists" on public.playlists
  for all to authenticated using (public.current_user_role() in ('dj','admin'))
  with check (public.current_user_role() in ('dj','admin'));
create policy "Station staff can read playlist items" on public.playlist_items
  for select to authenticated using (public.current_user_role() in ('dj','admin'));
create policy "Station staff can manage playlist items" on public.playlist_items
  for all to authenticated using (public.current_user_role() in ('dj','admin'))
  with check (public.current_user_role() in ('dj','admin'));
create policy "Admins manage station settings" on public.station_settings
  for all to authenticated using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create index if not exists media_items_folder_idx on public.media_items(folder);
create index if not exists playlist_items_order_idx on public.playlist_items(playlist_id, position);
