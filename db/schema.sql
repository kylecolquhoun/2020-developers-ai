create extension if not exists "pgcrypto";

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  clerk_org_id text unique not null,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists memberships (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id text not null,
  role text not null check (role in ('admin', 'manager', 'agent')),
  created_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  business_name text not null,
  category text not null,
  city text not null,
  website text,
  email text,
  score int not null default 50,
  status text not null default 'new' check (status in ('new', 'site_ready', 'contacted', 'quoted')),
  created_at timestamptz not null default now()
);

create table if not exists demo_sites (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  template text not null,
  preview_url text not null,
  site_config jsonb,
  status text not null default 'building' check (status in ('building', 'ready')),
  created_at timestamptz not null default now()
);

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

create table if not exists outreach (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  subject text not null,
  status text not null default 'draft' check (status in ('draft', 'sent', 'opened')),
  created_at timestamptz not null default now()
);

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  package_name text not null,
  amount_gbp int not null,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted')),
  created_at timestamptz not null default now()
);

create table if not exists usage_counters (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  metric text not null,
  period_start timestamptz not null,
  current_count int not null default 0,
  max_allowed int not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, metric, period_start)
);

create index if not exists leads_lookup_idx on leads (business_name, city);
create index if not exists usage_counters_lookup_idx
on usage_counters (organization_id, metric, period_start);

grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;
alter default privileges in schema public
grant select on tables to anon;
alter default privileges in schema public
grant select, insert, update, delete on tables to authenticated, service_role;
alter default privileges in schema public
grant usage, select on sequences to authenticated, service_role;
