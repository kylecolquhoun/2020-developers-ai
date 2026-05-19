-- Run in Supabase SQL editor if demo_sites already exists without site_config.
alter table demo_sites
add column if not exists site_config jsonb;

-- Enables the in-app "Persist branding" button (service_role only).
create or replace function public.apply_demo_site_config_migration()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  alter table demo_sites add column if not exists site_config jsonb;
end;
$$;

revoke all on function public.apply_demo_site_config_migration() from public;
grant execute on function public.apply_demo_site_config_migration() to service_role;

notify pgrst, 'reload schema';
