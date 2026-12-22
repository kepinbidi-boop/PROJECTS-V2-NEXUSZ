-- Atomically admit a server-issued quiz attempt and enforce the per-user daily cap.
-- Only the trusted Edge Function service role may call this SECURITY INVOKER RPC.

create or replace function public.create_verified_quiz_attempt(
  p_user_id uuid,
  p_subject_id text,
  p_question_snapshot jsonb,
  p_expires_at timestamptz
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_daily_count integer;
  v_snapshot_count integer;
  v_valid_count integer;
  v_unique_count integer;
  v_attempt_id uuid := gen_random_uuid();
  v_day_start timestamptz := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';
begin
  if current_user <> 'service_role'
     or current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    raise exception using errcode = '42501', message = 'service_role_required';
  end if;

  if p_user_id is null or p_subject_id is null
     or p_subject_id !~ '^[a-z0-9_-]{1,32}$'
     or jsonb_typeof(p_question_snapshot) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'invalid_quiz_attempt';
  end if;

  v_snapshot_count := jsonb_array_length(p_question_snapshot);
  if v_snapshot_count < 3 or v_snapshot_count > 6 then
    raise exception using errcode = '22023', message = 'invalid_quiz_question_count';
  end if;

  if p_expires_at is null or p_expires_at <= now()
     or p_expires_at > now() + interval '30 minutes' then
    raise exception using errcode = '22023', message = 'invalid_quiz_expiry';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 739));

  select count(*)::integer into v_daily_count
  from public.verified_quiz_attempts
  where user_id = p_user_id and created_at >= v_day_start;

  if v_daily_count >= 20 then
    raise exception using errcode = 'P0001', message = 'daily_attempt_limit_reached';
  end if;

  select count(*)::integer, count(distinct q.id)::integer
    into v_valid_count, v_unique_count
  from jsonb_array_elements(p_question_snapshot) as item(value)
  join public.verified_quiz_questions q
    on q.id = (item.value ->> 'question_id')::uuid
   and q.subject_id = p_subject_id
   and q.active = true
  where jsonb_typeof(item.value -> 'option_order') = 'array'
    and jsonb_array_length(item.value -> 'option_order') = jsonb_array_length(q.options)
    and (
      select count(*) = jsonb_array_length(item.value -> 'option_order')
         and count(distinct (entry.value)::integer) = jsonb_array_length(item.value -> 'option_order')
         and min((entry.value)::integer) = 0
         and max((entry.value)::integer) = jsonb_array_length(item.value -> 'option_order') - 1
      from jsonb_array_elements_text(item.value -> 'option_order') as entry(value)
      where entry.value ~ '^(0|[1-9][0-9]*)$'
    );

  if v_valid_count <> v_snapshot_count or v_unique_count <> v_snapshot_count then
    raise exception using errcode = '22023', message = 'quiz_snapshot_invalid';
  end if;

  insert into public.verified_quiz_attempts(
    id, user_id, subject_id, question_snapshot, expires_at
  ) values (
    v_attempt_id, p_user_id, p_subject_id, p_question_snapshot, p_expires_at
  );

  return v_attempt_id;
end;
$$;

revoke all on function public.create_verified_quiz_attempt(uuid,text,jsonb,timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_verified_quiz_attempt(uuid,text,jsonb,timestamptz)
  to service_role;
