-- Nexus TAV V3 Online foundation.
-- All end-user workspace writes go through constrained RPCs; XP is a separate ledger.
-- Apply only after the existing Supabase project reports ACTIVE_HEALTHY and has been audited.

create table if not exists public.user_workspaces (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  revision bigint not null default 1 check (revision >= 1),
  updated_at timestamptz not null default now()
);

create table if not exists public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  reason text not null check (reason in ('practice_correct', 'practice_partial', 'practice_attempt', 'legacy_import')),
  points integer not null check (points between 1 and 50000),
  created_at timestamptz not null default now(),
  unique (user_id, event_id)
);

create unique index if not exists xp_events_one_legacy_import_per_user
  on public.xp_events(user_id)
  where reason = 'legacy_import';

alter table public.user_workspaces enable row level security;
alter table public.xp_events enable row level security;

drop policy if exists "Users can read their own workspace" on public.user_workspaces;
create policy "Users can read their own workspace"
  on public.user_workspaces for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read their own XP events" on public.xp_events;
create policy "Users can read their own XP events"
  on public.xp_events for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.user_workspaces from anon, authenticated;
revoke all on public.xp_events from anon, authenticated;
grant select on public.user_workspaces to authenticated;
grant select on public.xp_events to authenticated;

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
  if v_user is null then
    raise exception using errcode = '28000', message = 'authentication_required';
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
  if v_user is null then
    raise exception using errcode = '28000', message = 'authentication_required';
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
  if v_user is null then
    raise exception using errcode = '28000', message = 'authentication_required';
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

revoke all on function public.save_user_workspace(jsonb, bigint) from public, anon, authenticated;
revoke all on function public.import_legacy_workspace(jsonb, integer) from public, anon, authenticated;
revoke all on function public.award_learning_xp(uuid, text) from public, anon, authenticated;

grant execute on function public.save_user_workspace(jsonb, bigint) to authenticated;
grant execute on function public.import_legacy_workspace(jsonb, integer) to authenticated;
grant execute on function public.award_learning_xp(uuid, text) to authenticated;

-- There are no direct table write grants for anon/authenticated. The SECURITY DEFINER
-- functions above validate auth.uid(), constrain the payload and provide atomic writes.


-- The existing project included a public leaderboard RPC and an event-trigger helper.
-- Keep the leaderboard available only to signed-in app users; never expose the event trigger as an RPC.
alter function public.get_leaderboard(text) set search_path = '';
revoke execute on function public.get_leaderboard(text) from public, anon;
grant execute on function public.get_leaderboard(text) to authenticated;

revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
alter function public.touch_updated_at() set search_path = pg_catalog;
