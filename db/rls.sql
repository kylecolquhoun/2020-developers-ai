alter table organizations enable row level security;
alter table memberships enable row level security;
alter table leads enable row level security;
alter table demo_sites enable row level security;
alter table outreach enable row level security;
alter table quotes enable row level security;
alter table usage_counters enable row level security;

-- Prototype baseline policy:
-- Replace this with org- and role-aware policies after Clerk org mapping is live.
create policy if not exists prototype_read_write_organizations
on organizations for all
using (true)
with check (true);

create policy if not exists prototype_read_write_memberships
on memberships for all
using (true)
with check (true);

create policy if not exists prototype_read_write_leads
on leads for all
using (true)
with check (true);

create policy if not exists prototype_read_write_demo_sites
on demo_sites for all
using (true)
with check (true);

create policy if not exists prototype_read_write_outreach
on outreach for all
using (true)
with check (true);

create policy if not exists prototype_read_write_quotes
on quotes for all
using (true)
with check (true);

create policy if not exists prototype_read_write_usage_counters
on usage_counters for all
using (true)
with check (true);
