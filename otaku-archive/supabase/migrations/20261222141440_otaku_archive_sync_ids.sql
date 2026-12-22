alter table public.user_library add column if not exists client_id text;
alter table public.reviews add column if not exists client_id text;
alter table public.diary_entries add column if not exists client_id text;
alter table public.custom_lists add column if not exists client_id text;
alter table public.custom_list_items add column if not exists client_id text;
