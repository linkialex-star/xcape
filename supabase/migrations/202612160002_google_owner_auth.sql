-- XCAPE owner bootstrap: the only initial administrator is the named Google account.
-- Apply after the existing control-plane migrations.
create or replace function public.xcape_handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  initial_role text;
begin
  initial_role := case
    when lower(coalesce(new.email, '')) = 'linkialex@gmail.com' then 'owner'
    else 'listener'
  end;

  insert into public.profiles(id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    initial_role
  )
  on conflict (id) do update
    set role = case
      when lower(coalesce(new.email, '')) = 'linkialex@gmail.com' then 'owner'
      else public.profiles.role
    end;

  return new;
end;
$$;

-- Also promote the account if it already exists when this migration is applied.
update public.profiles p
set role = 'owner', updated_at = now()
from auth.users u
where u.id = p.id
  and lower(coalesce(u.email, '')) = 'linkialex@gmail.com';
