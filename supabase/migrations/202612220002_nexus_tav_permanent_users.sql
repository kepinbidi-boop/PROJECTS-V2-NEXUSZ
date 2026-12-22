-- Require permanent Supabase Auth identities for all V3 cloud data access.
-- Anonymous-auth accounts share the authenticated Postgres role, so RLS alone
-- must explicitly reject JWTs carrying is_anonymous=true.

create policy "Permanent users only: workspace"
  on public.user_workspaces
  as restrictive
  for select
  to authenticated
  using (coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false);

create policy "Permanent users only: XP"
  on public.xp_events
  as restrictive
  for select
  to authenticated
  using (coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false);

create or replace function public.save_user_workspace(
  p_state jsonb,
  p_expected_revision bigint
)
returns table(revision bigint, updated_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_state jsonb;
begin
  if v_user is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = '28000', message = 'registered_user_required';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception using errcode = '22023', message = 'invalid_expected_revision';
  end if;
  if jsonb_typeof(p_state) is distinct from 'object' then
    raise exception using errcode = '22023', message = 'workspace_must_be_object';
  end if;
  if octet_length(p_state::text) > 1500000 then
    raise exception using errcode = '22001', message = 'workspace_too_large';
  end if;

  -- Device-only photo/music references and client XP are never accepted as cloud truth.
  v_state := p_state
    #- '{stats,xp}'
    #- '{profile,photo}'
    #- '{musicObjectUrl}'
    #- '{musicFileName}'
    #- '{musicLibraryId}'
    #- '{musicYoutubePlaying}';

  if p_expected_revision = 0 then
    insert into public.user_workspaces(user_id, state, revision, updated_at)
    values (v_user, v_state, 1, now())
    on conflict (user_id) do nothing
    returning user_workspaces.revision, user_workspaces.updated_at
    into revision, updated_at;

    if not found then
      raise exception using errcode = '40001', message = 'workspace_revision_conflict';
    end if;
  else
    update public.user_workspaces as workspace
      set state = v_state,
          revision = workspace.revision + 1,
          updated_at = now()
      where workspace.user_id = v_user
        and workspace.revision = p_expected_revision
      returning workspace.revision, workspace.updated_at
      into revision, updated_at;

    if not found then
      raise exception using errcode = '40001', message = 'workspace_revision_conflict';
    end if;
  end if;

  return next;
end;
$$;

create or replace function public.import_legacy_workspace(
  p_state jsonb,
  p_legacy_xp integer
)
returns table(revision bigint, xp_total bigint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_state jsonb;
  v_xp integer := coalesce(p_legacy_xp, 0);
begin
  if v_user is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = '28000', message = 'registered_user_required';
  end if;
  if v_xp < 0 or v_xp > 50000 then
    raise exception using errcode = '22023', message = 'legacy_xp_out_of_range';
  end if;
  if jsonb_typeof(p_state) is distinct from 'object' then
    raise exception using errcode = '22023', message = 'workspace_must_be_object';
  end if;
  if octet_length(p_state::text) > 1500000 then
    raise exception using errcode = '22001', message = 'workspace_too_large';
  end if;

  v_state := p_state
    #- '{stats,xp}'
    #- '{profile,photo}'
    #- '{musicObjectUrl}'
    #- '{musicFileName}'
    #- '{musicLibraryId}'
    #- '{musicYoutubePlaying}';

  insert into public.user_workspaces(user_id, state, revision, updated_at)
  values (v_user, v_state, 1, now())
  on conflict (user_id) do nothing;

  if not found then
    raise exception using errcode = '40001', message = 'workspace_already_initialized';
  end if;

  if v_xp > 0 then
    insert into public.xp_events(user_id, event_id, reason, points)
    values (v_user, '00000000-0000-4000-8000-000000000001'::uuid, 'legacy_import', v_xp)
    on conflict (user_id, event_id) do nothing;
  end if;

  select coalesce(sum(points), 0)::bigint
    into xp_total
    from public.xp_events
    where user_id = v_user;

  revision := 1;
  return next;
end;
$$;

create or replace function public.award_learning_xp(
  p_event_id uuid,
  p_reason text
)
returns table(xp_total bigint)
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

  -- Serialize the daily-cap check and insertion for this user.
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  if exists (
    select 1 from public.xp_events
    where user_id = v_user and event_id = p_event_id
  ) then
    select coalesce(sum(points), 0)::bigint into xp_total
      from public.xp_events where user_id = v_user;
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
    return next;
    return;
  end if;

  insert into public.xp_events(user_id, event_id, reason, points)
  values (v_user, p_event_id, p_reason, v_points);

  select coalesce(sum(points), 0)::bigint into xp_total
    from public.xp_events where user_id = v_user;

  return next;
end;
$$;

CREATE OR REPLACE FUNCTION public.get_leaderboard(mode text DEFAULT 'global'::text)
 RETURNS TABLE(rank bigint, user_id uuid, display_name text, class_name text, level integer, score bigint, achievement_count bigint)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  my_class text;
  subject_key text;
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception using errcode = '28000', message = 'registered_user_required';
  end if;

  select p.class_name into my_class from public.profiles p where p.id = auth.uid();

  if mode = 'weekly' then
    return query
    select row_number() over(order by s.weekly_xp desc, p.total_xp desc), p.id, p.display_name, p.class_name, p.level,
           s.weekly_xp::bigint,
           coalesce((select count(*) from public.user_achievements ua where ua.user_id=p.id),0)
    from public.profiles p join public.user_stats s on s.user_id=p.id
    order by score desc limit 100;

  elsif mode = 'monthly' then
    return query
    select row_number() over(order by s.monthly_xp desc, p.total_xp desc), p.id, p.display_name, p.class_name, p.level,
           s.monthly_xp::bigint,
           coalesce((select count(*) from public.user_achievements ua where ua.user_id=p.id),0)
    from public.profiles p join public.user_stats s on s.user_id=p.id
    order by score desc limit 100;

  elsif mode = 'class' then
    return query
    select row_number() over(order by p.total_xp desc, s.achievement_points desc), p.id, p.display_name, p.class_name, p.level,
           p.total_xp::bigint,
           coalesce((select count(*) from public.user_achievements ua where ua.user_id=p.id),0)
    from public.profiles p join public.user_stats s on s.user_id=p.id
    where p.class_name = coalesce(my_class,'')
    order by score desc limit 100;

  elsif mode = 'tav' then
    return query
    select row_number() over(order by coalesce(sum(e.xp),0) desc, p.total_xp desc), p.id, p.display_name, p.class_name, p.level,
           coalesce(sum(e.xp),0)::bigint,
           coalesce((select count(*) from public.user_achievements ua where ua.user_id=p.id),0)
    from public.profiles p
    left join public.leaderboard_events e on e.user_id=p.id and e.category='tav'
    group by p.id, p.display_name, p.class_name, p.level, p.total_xp
    order by score desc limit 100;

  elsif left(mode,8) = 'subject:' then
    subject_key := substr(mode,9);
    return query
    select row_number() over(order by coalesce(sum(e.xp),0) desc, p.total_xp desc), p.id, p.display_name, p.class_name, p.level,
           coalesce(sum(e.xp),0)::bigint,
           coalesce((select count(*) from public.user_achievements ua where ua.user_id=p.id),0)
    from public.profiles p
    left join public.leaderboard_events e on e.user_id=p.id and e.subject_id=subject_key
    group by p.id, p.display_name, p.class_name, p.level, p.total_xp
    order by score desc limit 100;

  else
    return query
    select row_number() over(order by p.total_xp desc, s.achievement_points desc), p.id, p.display_name, p.class_name, p.level,
           p.total_xp::bigint,
           coalesce((select count(*) from public.user_achievements ua where ua.user_id=p.id),0)
    from public.profiles p join public.user_stats s on s.user_id=p.id
    order by score desc limit 100;
  end if;
end;
$function$;

revoke all on function public.save_user_workspace(jsonb, bigint) from public, anon, authenticated;
revoke all on function public.import_legacy_workspace(jsonb, integer) from public, anon, authenticated;
revoke all on function public.award_learning_xp(uuid, text) from public, anon, authenticated;
revoke all on function public.get_leaderboard(text) from public, anon, authenticated;

grant execute on function public.save_user_workspace(jsonb, bigint) to authenticated;
grant execute on function public.import_legacy_workspace(jsonb, integer) to authenticated;
grant execute on function public.award_learning_xp(uuid, text) to authenticated;
grant execute on function public.get_leaderboard(text) to authenticated;

alter function public.save_user_workspace(jsonb, bigint) set search_path = '';
alter function public.import_legacy_workspace(jsonb, integer) set search_path = '';
alter function public.award_learning_xp(uuid, text) set search_path = '';
alter function public.get_leaderboard(text) set search_path = '';
