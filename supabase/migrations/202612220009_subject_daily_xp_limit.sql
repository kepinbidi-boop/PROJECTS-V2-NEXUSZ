-- Prevent repeat attempts for the same subject from farming XP within a UTC day.
-- The quiz can still be retaken for practice and answer review; only the XP award is limited.

CREATE OR REPLACE FUNCTION public.complete_verified_quiz_attempt(p_user_id uuid, p_attempt_id uuid, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
  v_attempt public.verified_quiz_attempts%rowtype;
  v_snapshot jsonb;
  v_question public.verified_quiz_questions%rowtype;
  v_answer_count integer;
  v_selected integer;
  v_original_selected integer;
  v_correct_display integer;
  v_options_display jsonb;
  v_review jsonb := '[]'::jsonb;
  v_correct_count integer := 0;
  v_question_count integer;
  v_percent integer;
  v_reason text;
  v_points integer;
  v_today_events integer;
  v_subject_xp_earned boolean := false;
  v_utc_day_start timestamptz;
  v_accepted boolean := false;
  v_xp_total bigint;
  v_result jsonb;
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    raise exception using errcode = '42501', message = 'service_role_required';
  end if;
  if p_user_id is null or p_attempt_id is null then
    raise exception using errcode = '22023', message = 'user_and_attempt_required';
  end if;
  if jsonb_typeof(p_answers) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'answers_must_be_array';
  end if;

  select * into v_attempt
  from public.verified_quiz_attempts
  where id = p_attempt_id and user_id = p_user_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'quiz_attempt_not_found';
  end if;

  if v_attempt.submitted_at is not null then
    return v_attempt.result;
  end if;

  if now() > v_attempt.expires_at then
    raise exception using errcode = '22023', message = 'quiz_attempt_expired';
  end if;

  v_question_count := jsonb_array_length(v_attempt.question_snapshot);
  if jsonb_array_length(p_answers) <> v_question_count then
    raise exception using errcode = '22023', message = 'all_questions_must_be_answered_once';
  end if;

  for v_snapshot in
    select value from jsonb_array_elements(v_attempt.question_snapshot)
  loop
    select count(*)::integer,
           min((answer.value ->> 'selected_option')::integer)
      into v_answer_count, v_selected
    from jsonb_array_elements(p_answers) as answer(value)
    where answer.value ->> 'question_id' = v_snapshot ->> 'question_id';

    if v_answer_count <> 1 or v_selected is null then
      raise exception using errcode = '22023', message = 'duplicate_or_missing_quiz_answer';
    end if;

    if jsonb_typeof(v_snapshot -> 'option_order') is distinct from 'array'
       or v_selected < 0
       or v_selected >= jsonb_array_length(v_snapshot -> 'option_order') then
      raise exception using errcode = '22023', message = 'selected_option_out_of_range';
    end if;

    select * into v_question
    from public.verified_quiz_questions
    where id = (v_snapshot ->> 'question_id')::uuid
      and active = true;

    if not found then
      raise exception using errcode = '22023', message = 'quiz_question_unavailable';
    end if;

    v_original_selected := (v_snapshot -> 'option_order' ->> v_selected)::integer;

    select (entry.ordinality - 1)::integer
      into v_correct_display
    from jsonb_array_elements_text(v_snapshot -> 'option_order')
      with ordinality as entry(value, ordinality)
    where entry.value::integer = v_question.correct_option;

    select jsonb_agg(v_question.options -> (entry.value::integer) order by entry.ordinality)
      into v_options_display
    from jsonb_array_elements_text(v_snapshot -> 'option_order')
      with ordinality as entry(value, ordinality);

    if v_original_selected = v_question.correct_option then
      v_correct_count := v_correct_count + 1;
    end if;

    v_review := v_review || jsonb_build_array(jsonb_build_object(
      'questionId', v_question.id,
      'prompt', v_question.prompt,
      'options', v_options_display,
      'selectedOption', v_selected,
      'correctOption', v_correct_display,
      'isCorrect', v_original_selected = v_question.correct_option,
      'explanation', v_question.explanation
    ));
  end loop;

  v_percent := round((v_correct_count::numeric / greatest(v_question_count, 1)) * 100)::integer;
  if v_percent >= 80 then
    v_reason := 'practice_correct';
    v_points := 8;
  elsif v_percent >= 50 then
    v_reason := 'practice_partial';
    v_points := 4;
  else
    v_reason := 'practice_attempt';
    v_points := 1;
  end if;

  -- One award per user per subject per UTC day. Repeated attempts remain
  -- useful for practice and review, but cannot farm additional XP from a
  -- small static question bank. This lock serializes concurrent submissions.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
  v_utc_day_start := date_trunc('day', now() at time zone 'UTC') at time zone 'UTC';

  select exists (
    select 1 from public.verified_quiz_attempts prior
    where prior.user_id = p_user_id
      and prior.subject_id = v_attempt.subject_id
      and prior.id <> p_attempt_id
      and prior.submitted_at >= v_utc_day_start
      and prior.xp_awarded > 0
  ) into v_subject_xp_earned;

  select count(*)::integer into v_today_events
  from public.xp_events
  where user_id = p_user_id
    and reason <> 'legacy_import'
    and created_at >= v_utc_day_start;

  if not v_subject_xp_earned and v_today_events < 25 then
    insert into public.xp_events(user_id, event_id, reason, points)
    values (p_user_id, p_attempt_id, v_reason, v_points)
    on conflict (user_id, event_id) do nothing;
    v_accepted := found;
  end if;

  select coalesce(sum(points), 0)::bigint into v_xp_total
  from public.xp_events
  where user_id = p_user_id;

  v_result := jsonb_build_object(
    'attemptId', p_attempt_id,
    'correctCount', v_correct_count,
    'questionCount', v_question_count,
    'scorePercent', v_percent,
    'review', v_review,
    'xpReason', v_reason,
    'xpAwarded', case when v_accepted then v_points else 0 end,
    'xpAccepted', v_accepted,
    'xpTotal', v_xp_total,
    'xpAlreadyEarnedForSubject', v_subject_xp_earned,
    'xpLimitReached', not v_accepted and not v_subject_xp_earned and v_today_events >= 25
  );

  update public.verified_quiz_attempts
  set submitted_at = now(),
      correct_count = v_correct_count,
      question_count = v_question_count,
      xp_awarded = case when v_accepted then v_points else 0 end,
      result = v_result
  where id = p_attempt_id;

  return v_result;
end;
$function$;
