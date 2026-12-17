-- IMPERIYA: create a player profile and starter company after Supabase Auth signup.
-- Apply this migration to the dedicated development Supabase project.
-- The function runs with a restricted search_path and is not callable by API roles.

create or replace function public.handle_new_imperiya_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.player_profiles (id, display_name, locale)
  values (
    new.id,
    coalesce(
      nullif(left(trim(new.raw_user_meta_data ->> 'display_name'), 40), ''),
      'Основатель'
    ),
    coalesce(
      nullif(left(trim(new.raw_user_meta_data ->> 'locale'), 12), ''),
      'ru'
    )
  )
  on conflict (id) do nothing;

  insert into public.companies (owner_id)
  values (new.id)
  on conflict (owner_id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_imperiya_user() from public;
revoke all on function public.handle_new_imperiya_user() from anon, authenticated;

drop trigger if exists on_auth_user_created_imperiya on auth.users;

create trigger on_auth_user_created_imperiya
  after insert on auth.users
  for each row execute function public.handle_new_imperiya_user();
