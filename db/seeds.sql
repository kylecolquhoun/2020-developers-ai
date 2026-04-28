insert into organizations (clerk_org_id, name)
values ('org_prototype', '2020 Developers AI Demo Org')
on conflict (clerk_org_id) do nothing;

insert into leads (business_name, category, city, website, email, score, status)
values
  ('CityFlow Plumbing', 'Plumber', 'London', null, 'hello@cityflowplumbing.co.uk', 86, 'site_ready'),
  ('SmileBright Dental', 'Dental', 'Manchester', null, 'info@smilebrightdental.co.uk', 79, 'contacted'),
  ('GreenOak Landscapes', 'Landscaping', 'Leeds', null, null, 67, 'new');
