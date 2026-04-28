-- Run after db/schema.sql and db/rls.sql.
-- This script reports common misconfigurations for production safety checks.

-- 1) Confirm core tables exist
select
  tablename
from pg_tables
where schemaname = 'public'
  and tablename in ('organizations', 'memberships', 'leads', 'demo_sites', 'outreach', 'quotes', 'usage_counters')
order by tablename;

-- 2) Confirm RLS is enabled on core tables
select
  relname as table_name,
  relrowsecurity as rls_enabled
from pg_class
where relkind = 'r'
  and relnamespace = 'public'::regnamespace
  and relname in ('organizations', 'memberships', 'leads', 'demo_sites', 'outreach', 'quotes', 'usage_counters')
order by relname;

-- 3) Show active policies (verify no accidental permissive policy in production)
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('organizations', 'memberships', 'leads', 'demo_sites', 'outreach', 'quotes', 'usage_counters')
order by tablename, policyname;

-- 4) Show grants by role for core tables
select
  table_name,
  grantee,
  privilege_type
from information_schema.table_privileges
where table_schema = 'public'
  and table_name in ('organizations', 'memberships', 'leads', 'demo_sites', 'outreach', 'quotes', 'usage_counters')
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;
