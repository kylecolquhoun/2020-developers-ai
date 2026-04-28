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

-- Prototype baseline policy:
-- Replace this with org- and role-aware policies after Clerk org mapping is live.
drop policy if exists prototype_read_write_organizations on organizations;
create policy prototype_read_write_organizations
on organizations for all
using (true)
with check (true);

drop policy if exists prototype_read_write_memberships on memberships;
create policy prototype_read_write_memberships
on memberships for all
using (true)
with check (true);

drop policy if exists prototype_read_write_leads on leads;
create policy prototype_read_write_leads
on leads for all
using (true)
with check (true);

drop policy if exists prototype_read_write_demo_sites on demo_sites;
create policy prototype_read_write_demo_sites
on demo_sites for all
using (true)
with check (true);

drop policy if exists prototype_read_write_outreach on outreach;
create policy prototype_read_write_outreach
on outreach for all
using (true)
with check (true);

drop policy if exists prototype_read_write_quotes on quotes;
create policy prototype_read_write_quotes
on quotes for all
using (true)
with check (true);

do $$
begin
  if to_regclass('public.usage_counters') is not null then
    execute 'drop policy if exists prototype_read_write_usage_counters on usage_counters';
    execute 'create policy prototype_read_write_usage_counters on usage_counters for all using (true) with check (true)';
  end if;
end $$;
