create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Narevv' check (char_length(display_name) between 1 and 30),
  bio text not null default '' check (char_length(bio) <= 160),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null default 'manual' check (provider in ('kitsu','google-books','open-library','manual')),
  external_id text,
  media_type text not null check (media_type in ('anime','manga','light_novel','novel')),
  title text not null check (char_length(title) between 1 and 240),
  alternate_title text,
  cover_url text,
  synopsis text,
  status text not null default 'planned' check (status in ('watching','reading','planned','completed','paused','dropped')),
  progress integer not null default 0 check (progress >= 0),
  total integer check (total is null or total >= 0),
  score numeric(3,1) check (score is null or (score >= 0 and score <= 10)),
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  added_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists user_library_user_updated_idx on public.user_library(user_id, updated_at desc);
create index if not exists user_library_user_status_idx on public.user_library(user_id, status);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  library_id uuid references public.user_library(id) on delete set null,
  media_title text not null check (char_length(media_title) between 1 and 240),
  media_type text not null check (media_type in ('anime','manga','light_novel','novel')),
  score numeric(3,1) not null check (score >= 0 and score <= 10),
  body text not null check (char_length(body) between 1 and 12000),
  spoiler boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists reviews_user_created_idx on public.reviews(user_id, created_at desc);

create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  library_id uuid references public.user_library(id) on delete set null,
  media_title text not null check (char_length(media_title) between 1 and 240),
  note text not null default '' check (char_length(note) <= 5000),
  progress_value integer check (progress_value is null or progress_value >= 0),
  entry_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists diary_user_date_idx on public.diary_entries(user_id, entry_date desc);

create table if not exists public.custom_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  visibility text not null default 'private' check (visibility in ('private','unlisted','public')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists custom_lists_user_created_idx on public.custom_lists(user_id, created_at desc);

create table if not exists public.custom_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.custom_lists(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  library_id uuid references public.user_library(id) on delete set null,
  media_title text not null check (char_length(media_title) between 1 and 240),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists custom_list_items_list_sort_idx on public.custom_list_items(list_id, sort_order);

create table if not exists public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Archive Assistant' check (char_length(title) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) between 1 and 12000),
  created_at timestamptz not null default now()
);
create index if not exists ai_messages_conversation_created_idx on public.ai_messages(conversation_id, created_at);

alter table public.profiles enable row level security;
alter table public.user_library enable row level security;
alter table public.reviews enable row level security;
alter table public.diary_entries enable row level security;
alter table public.custom_lists enable row level security;
alter table public.custom_list_items enable row level security;
alter table public.follows enable row level security;
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;

grant select, insert, update, delete on public.profiles, public.user_library, public.reviews, public.diary_entries, public.custom_lists, public.custom_list_items, public.follows, public.ai_conversations, public.ai_messages to authenticated;

create policy "Profiles: owner can read" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Profiles: owner can create" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Profiles: owner can update" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Library: owner access" on public.user_library for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Reviews: owner access" on public.reviews for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Diary: owner access" on public.diary_entries for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Lists: owner access" on public.custom_lists for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "List items: owner access" on public.custom_list_items for all to authenticated
using ((select auth.uid()) = user_id and exists (select 1 from public.custom_lists l where l.id = list_id and l.user_id = (select auth.uid())))
with check ((select auth.uid()) = user_id and exists (select 1 from public.custom_lists l where l.id = list_id and l.user_id = (select auth.uid())));
create policy "Follows: follower can read own edges" on public.follows for select to authenticated using ((select auth.uid()) = follower_id or (select auth.uid()) = following_id);
create policy "Follows: owner can follow" on public.follows for insert to authenticated with check ((select auth.uid()) = follower_id);
create policy "Follows: owner can unfollow" on public.follows for delete to authenticated using ((select auth.uid()) = follower_id);
create policy "AI conversations: owner access" on public.ai_conversations for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "AI messages: owner access" on public.ai_messages for all to authenticated
using ((select auth.uid()) = user_id and exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())))
with check ((select auth.uid()) = user_id and exists (select 1 from public.ai_conversations c where c.id = conversation_id and c.user_id = (select auth.uid())));
