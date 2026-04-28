alter table organizations enable row level security;
alter table memberships enable row level security;
alter table leads enable row level security;
alter table demo_sites enable row level security;
alter table outreach enable row level security;
alter table quotes enable row level security;
do $$
begin
  if to_regclass('public.usage_counters') is not null then
    execute 'alter table usage_counters enable row level security';
  end if;
end $$;

grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Org-scoped policies:
-- This expects Clerk org context to be available in JWT claims as either
-- `org_id` or `organization_id`.
create or replace function public.current_clerk_org_id()
returns text
language sql
stable
as $$
  select coalesce(
    auth.jwt() ->> 'org_id',
    auth.jwt() ->> 'organization_id'
  );
$$;

drop policy if exists org_scoped_organizations_read_write on organizations;
create policy org_scoped_organizations_read_write
on organizations for all
using (clerk_org_id = public.current_clerk_org_id())
with check (clerk_org_id = public.current_clerk_org_id());

drop policy if exists org_scoped_memberships_read_write on memberships;
create policy org_scoped_memberships_read_write
on memberships for all
using (
  organization_id in (
    select id from organizations where clerk_org_id = public.current_clerk_org_id()
  )
)
with check (
  organization_id in (
    select id from organizations where clerk_org_id = public.current_clerk_org_id()
  )
);

drop policy if exists org_scoped_leads_read_write on leads;
create policy org_scoped_leads_read_write
on leads for all
using (
  organization_id in (
    select id from organizations where clerk_org_id = public.current_clerk_org_id()
  )
)
with check (
  organization_id in (
    select id from organizations where clerk_org_id = public.current_clerk_org_id()
  )
);

drop policy if exists org_scoped_demo_sites_read_write on demo_sites;
create policy org_scoped_demo_sites_read_write
on demo_sites for all
using (
  lead_id in (
    select l.id
    from leads l
    join organizations o on o.id = l.organization_id
    where o.clerk_org_id = public.current_clerk_org_id()
  )
)
with check (
  lead_id in (
    select l.id
    from leads l
    join organizations o on o.id = l.organization_id
    where o.clerk_org_id = public.current_clerk_org_id()
  )
);

drop policy if exists org_scoped_outreach_read_write on outreach;
create policy org_scoped_outreach_read_write
on outreach for all
using (
  lead_id in (
    select l.id
    from leads l
    join organizations o on o.id = l.organization_id
    where o.clerk_org_id = public.current_clerk_org_id()
  )
)
with check (
  lead_id in (
    select l.id
    from leads l
    join organizations o on o.id = l.organization_id
    where o.clerk_org_id = public.current_clerk_org_id()
  )
);

drop policy if exists org_scoped_quotes_read_write on quotes;
create policy org_scoped_quotes_read_write
on quotes for all
using (
  lead_id in (
    select l.id
    from leads l
    join organizations o on o.id = l.organization_id
    where o.clerk_org_id = public.current_clerk_org_id()
  )
)
with check (
  lead_id in (
    select l.id
    from leads l
    join organizations o on o.id = l.organization_id
    where o.clerk_org_id = public.current_clerk_org_id()
  )
);

do $$
begin
  if to_regclass('public.usage_counters') is not null then
    execute 'drop policy if exists org_scoped_usage_counters_read_write on usage_counters';
    execute 'create policy org_scoped_usage_counters_read_write on usage_counters for all using (organization_id in (select id from organizations where clerk_org_id = public.current_clerk_org_id())) with check (organization_id in (select id from organizations where clerk_org_id = public.current_clerk_org_id()))';
  end if;
end $$;
