-- Skills vs Advice content lanes for personalized feeds
alter table public.content_items
  add column if not exists content_lane text not null default 'skills';

alter table public.content_items
  drop constraint if exists content_items_content_lane_check;

alter table public.content_items
  add constraint content_items_content_lane_check
  check (content_lane in ('skills', 'advice'));

create index if not exists content_items_type_lane_published_idx
  on public.content_items (content_type, content_lane, published_at desc nulls last);

create index if not exists content_items_lane_idx
  on public.content_items (content_lane);
