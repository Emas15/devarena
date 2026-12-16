-- Saves from Most Popular (external ranked items, not content_items).
create table if not exists public.popular_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  external_id text not null,
  source text not null,
  kind text not null,
  title text not null,
  url text not null,
  discussion_url text,
  description text,
  author text,
  thumbnail_url text,
  interest text,
  host text,
  on_x boolean not null default false,
  metrics jsonb not null default '[]'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, external_id)
);

create index if not exists popular_bookmarks_user_created_idx
  on public.popular_bookmarks (user_id, created_at desc);

alter table public.popular_bookmarks enable row level security;

create policy "Own popular bookmarks"
  on public.popular_bookmarks
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.popular_bookmarks to authenticated;
