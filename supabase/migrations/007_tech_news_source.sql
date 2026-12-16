insert into public.content_sources (key, name, base_url, quality_score)
values ('tech_news', 'Tech News', null, 0.9)
on conflict (key) do nothing;
