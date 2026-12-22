-- Bootstrap legacy leaderboard profile rows for every new Auth account,
-- and keep the legacy total/weekly/monthly stats aligned with the V3 XP ledger.
-- Internal trigger functions live outside the exposed Data API schema.

create schema if not exists nexus_internal;
revoke all on schema nexus_internal from public, anon, authenticated;

create or replace function nexus_internal.handle_new_nexus_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
  v_class_name text;
begin
  v_display_name := left(
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(btrim(new.raw_user_meta_data ->> 'name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Siswa'
    ),
    80
  );
  v_class_name := left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'class_name'), ''), ''), 40);

  insert into public.profiles (
    id, display_name, class_name, level, total_xp, created_at, updated_at
  ) values (
    new.id, v_display_name, v_class_name, 1, 0, now(), now()
  )
  on conflict (id) do nothing;

  insert into public.user_stats (
    user_id, weekly_xp, monthly_xp, quiz_score,
    lessons_completed, study_seconds, streak, achievement_points, updated_at
  ) values (
    new.id, 0, 0, 0, 0, 0, 0, 0, now()
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create or replace function nexus_internal.sync_nexus_xp_to_legacy_stats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_total_xp bigint;
  v_weekly_xp bigint;
  v_monthly_xp bigint;
begin
  select
    coalesce(sum(points), 0)::bigint,
    coalesce(sum(points) filter (
      where date_trunc('week', created_at) = date_trunc('week', new.created_at)
    ), 0)::bigint,
    coalesce(sum(points) filter (
      where date_trunc('month', created_at) = date_trunc('month', new.created_at)
    ), 0)::bigint
  into v_total_xp, v_weekly_xp, v_monthly_xp
  from public.xp_events
  where user_id = new.user_id;

  update public.profiles
  set total_xp = v_total_xp,
      updated_at = now()
  where id = new.user_id;

  update public.user_stats
  set weekly_xp = v_weekly_xp,
      monthly_xp = v_monthly_xp,
      updated_at = now()
  where user_id = new.user_id;

  return new;
end;
$$;

revoke all on function nexus_internal.handle_new_nexus_user() from public, anon, authenticated;
revoke all on function nexus_internal.sync_nexus_xp_to_legacy_stats() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_nexus_tav on auth.users;
create trigger on_auth_user_created_nexus_tav
  after insert on auth.users
  for each row execute function nexus_internal.handle_new_nexus_user();

drop trigger if exists on_nexus_xp_event_inserted on public.xp_events;
create trigger on_nexus_xp_event_inserted
  after insert on public.xp_events
  for each row execute function nexus_internal.sync_nexus_xp_to_legacy_stats();

create index if not exists xp_events_user_created_at_idx
  on public.xp_events(user_id, created_at desc);
