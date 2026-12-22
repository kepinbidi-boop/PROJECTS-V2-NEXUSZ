alter table public.user_library alter column client_id set not null;
alter table public.reviews alter column client_id set not null;
alter table public.diary_entries alter column client_id set not null;
alter table public.custom_lists alter column client_id set not null;
alter table public.custom_list_items alter column client_id set not null;

alter table public.user_library add constraint user_library_user_client_unique unique(user_id,client_id);
alter table public.reviews add constraint reviews_user_client_unique unique(user_id,client_id);
alter table public.diary_entries add constraint diary_entries_user_client_unique unique(user_id,client_id);
alter table public.custom_lists add constraint custom_lists_user_client_unique unique(user_id,client_id);
alter table public.custom_list_items add constraint custom_list_items_user_client_unique unique(user_id,client_id);
