insert into organizations (clerk_org_id, name)
values ('org_prototype', '2020 Developers AI Demo Org')
on conflict (clerk_org_id) do nothing;

insert into leads (organization_id, business_name, category, city, website, email, score, status)
values
  (
    (select id from organizations where clerk_org_id = 'org_prototype'),
    'CityFlow Plumbing',
    'Plumber',
    'London',
    null,
    'hello@cityflowplumbing.co.uk',
    86,
    'site_ready'
  ),
  (
    (select id from organizations where clerk_org_id = 'org_prototype'),
    'SmileBright Dental',
    'Dental',
    'Manchester',
    null,
    'info@smilebrightdental.co.uk',
    79,
    'contacted'
  ),
  (
    (select id from organizations where clerk_org_id = 'org_prototype'),
    'GreenOak Landscapes',
    'Landscaping',
    'Leeds',
    null,
    null,
    67,
    'new'
  );
