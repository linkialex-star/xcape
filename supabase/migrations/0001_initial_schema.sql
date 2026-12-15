-- XCAPE foundation schema. Apply through Supabase migrations.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'listener' check (role in ('listener','dj','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  host_name text,
  starts_at time,
  ends_at time,
  weekdays smallint[] not null default '{}',
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.broadcast_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('track','live_start','live_end','jingle')),
  title text,
  artist text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

alter table public.profiles enable row level security;
alter table public.programs enable row level security;
alter table public.broadcast_events enable row level security;

create policy "Profiles readable by owner" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "Users can update own display name" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Published programs are public" on public.programs
  for select to anon, authenticated using (is_published);
create policy "Broadcast history is public" on public.broadcast_events
  for select to anon, authenticated using (true);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
