create table if not exists public.ai_usage_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  model text not null default 'gpt-6-luna',
  input_chars integer not null default 0 check (input_chars >= 0)
);
create index if not exists ai_usage_log_user_created_idx
  on public.ai_usage_log(user_id, created_at desc);
alter table public.ai_usage_log enable row level security;
grant select, insert on public.ai_usage_log to authenticated;
create policy "AI usage: owner can read"
  on public.ai_usage_log for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "AI usage: owner can create"
  on public.ai_usage_log for insert to authenticated
  with check ((select auth.uid()) = user_id);
