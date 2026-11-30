-- More category tiers for imported stock, and brands named in supplier titles.
insert into public.categories (slug, name, description, sort, parent) values
  ('men-knitwear', 'Sweaters & Cardigans', 'Men''s knit sweaters, cardigans and pullovers.', 11, 'men'),
  ('men-shoes', 'Shoes & Boots', 'Men''s shoes, boots and safety footwear.', 12, 'men'),
  ('watches-jewellery', 'Watches & Jewellery', 'Watches, rings, chains, bracelets and cufflinks.', 42, 'fashion'),
  ('watches', 'Watches', 'Quartz, chronograph and fashion watches, plus straps and cases.', 1, 'watches-jewellery'),
  ('jewellery', 'Jewellery', 'Rings, chains, bracelets, bangles and cufflinks.', 2, 'watches-jewellery'),
  ('smartwatches', 'Smart Watches', 'Smart watches and fitness trackers with calls, health tracking and sports modes.', 31, 'electronics')
on conflict (slug) do update set name = excluded.name, description = excluded.description, parent = excluded.parent;

insert into public.brands (slug, name, official, country, description) values
  ('poedagar', 'Poedagar', false, 'China', 'Quartz and chronograph men''s watches.'),
  ('lige', 'LIGE', false, 'China', 'Men''s watches and smart watches.'),
  ('langlishi', 'LANGLISHI', false, 'China', 'Quartz watches.'),
  ('denvosi', 'Denvosi', false, 'China', 'Fashion wrist watches.'),
  ('vidhon', 'Vidhon', false, 'China', 'Smart watches.'),
  ('lvlaea', 'LVLAEA', false, 'China', 'Men''s knitwear and casual tops.'),
  ('wankaibang', 'WANKAIBANG', false, 'China', 'Men''s knitwear.'),
  ('jlm', 'JLM', false, 'China', 'Stainless steel jewellery.'),
  ('lateefah', 'Lateefah', false, 'China', 'Fashion jewellery.')
on conflict (slug) do nothing;
