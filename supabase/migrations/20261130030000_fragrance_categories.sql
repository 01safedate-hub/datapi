insert into public.categories (slug, name, description, sort, parent) values
  ('fragrance', 'Fragrance', 'Perfumes, oud and body sprays.', 1, 'beauty'),
  ('perfume-men', 'Men''s Perfume', 'Long-lasting perfumes and colognes for men.', 1, 'fragrance'),
  ('perfume-women', 'Women''s Perfume', 'Long-lasting perfumes for women.', 2, 'fragrance'),
  ('perfume-unisex', 'Unisex & Oud', 'Unisex perfumes, oud and Arabian fragrances.', 3, 'fragrance')
on conflict (slug) do update set name = excluded.name, description = excluded.description, parent = excluded.parent;
