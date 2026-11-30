-- Deactivate fake Reddit seed stubs from earlier Skills fallbacks.
update public.content_items
set is_active = false
where source = 'reddit'
  and (
    external_id like 'seed_%'
    or coalesce(engagement->>'seeded', '') = '1'
    or 'seeded' = any (tags)
  );

-- Fresh-first feed pool after sync (upsert bumps retrieved_at).
create index if not exists content_items_lane_retrieved_idx
  on public.content_items (content_lane, retrieved_at desc nulls last)
  where is_active = true;
