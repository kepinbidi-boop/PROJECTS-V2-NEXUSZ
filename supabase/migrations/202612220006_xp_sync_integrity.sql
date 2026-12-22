-- Fix Nexus TAV V3 XP trust boundaries and large-ledger reads.
-- Historical V2 XP is retained for the learner's personal balance but is not
-- considered verified leaderboard XP.

create or replace function public.get_user_xp_total()
returns table(xp_total bigint)
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = '28000', message = 'registered_user_required';
  end if;

  return query
  select coalesce(sum(points), 0)::bigint
  from public.xp_events
  where user_id = v_user;
end;
$$;

revoke all on function public.get_user_xp_total() from public, anon, authenticated;
grant execute on function public.get_user_xp_total() to authenticated;

drop function if exists public.award_learning_xp(uuid, text);

create function public.award_learning_xp(
  p_event_id uuid,
  p_reason text
)
returns table(xp_total bigint, accepted boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_points integer;
  v_count integer;
begin
  if v_user is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = '28000', message = 'registered_user_required';
  end if;
  if p_event_id is null then
    raise exception using errcode = '22023', message = 'event_id_required';
  end if;

  v_points := case p_reason
    when 'practice_correct' then 8
    when 'practice_partial' then 4
    when 'practice_attempt' then 1
    else null
  end;

  if v_points is null then
    raise exception using errcode = '22023', message = 'xp_reason_not_allowed';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  if exists (
    select 1 from public.xp_events
    where user_id = v_user and event_id = p_event_id
  ) then
    select coalesce(sum(points), 0)::bigint into xp_total
      from public.xp_events where user_id = v_user;
    accepted := true;
    return next;
    return;
  end if;

  select count(*) into v_count
    from public.xp_events
    where user_id = v_user
      and reason <> 'legacy_import'
      and created_at >= date_trunc('day', now());

  if v_count >= 25 then
    select coalesce(sum(points), 0)::bigint into xp_total
      from public.xp_events where user_id = v_user;
    accepted := false;
    return next;
    return;
  end if;

  insert into public.xp_events(user_id, event_id, reason, points)
  values (v_user, p_event_id, p_reason, v_points);

  select coalesce(sum(points), 0)::bigint into xp_total
    from public.xp_events where user_id = v_user;
  accepted := true;
  return next;
end;
$$;

revoke all on function public.award_learning_xp(uuid, text) from public, anon, authenticated;
grant execute on function public.award_learning_xp(uuid, text) to authenticated;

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
    coalesce(sum(points) filter (where reason <> 'legacy_import'), 0)::bigint,
    coalesce(sum(points) filter (
      where reason <> 'legacy_import'
        and date_trunc('week', created_at) = date_trunc('week', new.created_at)
    ), 0)::bigint,
    coalesce(sum(points) filter (
      where reason <> 'legacy_import'
        and date_trunc('month', created_at) = date_trunc('month', new.created_at)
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

revoke all on function nexus_internal.sync_nexus_xp_to_legacy_stats() from public, anon, authenticated;

-- Backfill leaderboard totals after excluding unverified historical imports.
update public.profiles p
set total_xp = coalesce((
  select sum(e.points)
  from public.xp_events e
  where e.user_id = p.id and e.reason <> 'legacy_import'
), 0),
updated_at = now();

update public.user_stats s
set weekly_xp = coalesce((
  select sum(e.points)
  from public.xp_events e
  where e.user_id = s.user_id
    and e.reason <> 'legacy_import'
    and date_trunc('week', e.created_at) = date_trunc('week', now())
), 0),
monthly_xp = coalesce((
  select sum(e.points)
  from public.xp_events e
  where e.user_id = s.user_id
    and e.reason <> 'legacy_import'
    and date_trunc('month', e.created_at) = date_trunc('month', now())
), 0),
updated_at = now();
