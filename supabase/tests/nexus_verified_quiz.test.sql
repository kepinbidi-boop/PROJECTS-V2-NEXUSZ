-- Server-validated quiz attempt tests.
-- Run in the Supabase SQL Editor as a privileged database test session.
-- All synthetic rows are rolled back.

begin;
create temporary table v3_verified_quiz_results (
  test_name text primary key,
  passed boolean not null,
  detail text
);
grant insert, select on table pg_temp.v3_verified_quiz_results to service_role;

insert into auth.users (
  id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, is_anonymous
) values (
  'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
  'authenticated', 'authenticated', 'nexus-verified-quiz@example.invalid', '',
  now(), '{}'::jsonb, '{}'::jsonb, now(), now(), false
);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_anonymous
) values (
  'ffffffff-ffff-4fff-8fff-ffffffffffff',
  'authenticated', 'authenticated', 'nexus-quiz-limit@example.invalid', '',
  now(), '{}'::jsonb, '{}'::jsonb, now(), now(), false
);

set local role service_role;
select set_config('request.jwt.claim.role','service_role',true);

do $tests$
declare
  v_snapshot jsonb;
  v_answers jsonb;
  v_attempt uuid := 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  v_user uuid := 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  v_result jsonb;
  v_repeat jsonb;
  v_second_result jsonb;
  v_second_attempt uuid;
  v_event_count bigint;
  v_xp bigint;
begin
  select jsonb_agg(
    jsonb_build_object('question_id',q.id,'option_order',jsonb_build_array(0,1,2,3))
    order by q.id
  )
  into v_snapshot
  from (
    select id from public.verified_quiz_questions
    where subject_id='ppkn' and active=true
    order by id limit 4
  ) q;

  select jsonb_agg(
    jsonb_build_object('question_id',q.id,'selected_option',q.correct_option)
    order by q.id
  )
  into v_answers
  from (
    select id,correct_option from public.verified_quiz_questions
    where subject_id='ppkn' and active=true
    order by id limit 4
  ) q;

  if jsonb_array_length(v_snapshot) <> 4 then
    raise exception 'Expected four seeded PPKn questions, got %', coalesce(jsonb_array_length(v_snapshot),0);
  end if;

  v_attempt := public.create_verified_quiz_attempt(
    v_user,'ppkn',v_snapshot,now()+interval '30 minutes'
  );

  v_result := public.complete_verified_quiz_attempt(v_user,v_attempt,v_answers);
  insert into pg_temp.v3_verified_quiz_results values (
    'server scores quiz against protected answer key',
    (v_result->>'scorePercent')::integer=100
      and (v_result->>'xpAwarded')::integer=8
      and (v_result->>'xpTotal')::bigint=8,
    'score='||(v_result->>'scorePercent')||', xp='||(v_result->>'xpAwarded')
  );

  v_repeat := public.complete_verified_quiz_attempt(v_user,v_attempt,'[]'::jsonb);
  select count(*) into v_event_count from public.xp_events
    where user_id=v_user and event_id=v_attempt;
  select coalesce(sum(points),0)::bigint into v_xp from public.xp_events
    where user_id=v_user;
  insert into pg_temp.v3_verified_quiz_results values (
    'repeated submission is idempotent',
    v_repeat=v_result and v_event_count=1 and v_xp=8,
    'XP events='||v_event_count||', ledger total='||v_xp
  );

  v_second_attempt := public.create_verified_quiz_attempt(
    v_user,'ppkn',v_snapshot,now()+interval '30 minutes'
  );
  v_second_result := public.complete_verified_quiz_attempt(v_user,v_second_attempt,v_answers);
  select count(*) into v_event_count from public.xp_events
    where user_id=v_user and reason <> 'legacy_import';
  select coalesce(sum(points),0)::bigint into v_xp from public.xp_events
    where user_id=v_user;
  insert into pg_temp.v3_verified_quiz_results values (
    'same subject cannot award XP twice in one UTC day',
    (v_second_result->>'xpAlreadyEarnedForSubject')::boolean
      and (v_second_result->>'xpAwarded')::integer=0
      and v_event_count=1 and v_xp=8,
    'repeat XP='||(v_second_result->>'xpAwarded')||', event count='||v_event_count||', total='||v_xp
  );

  v_snapshot := (
    select jsonb_agg(
      jsonb_build_object('question_id',q.id,'option_order',jsonb_build_array(0,1,2,3))
      order by q.id
    )
    from (select id from public.verified_quiz_questions
          where subject_id='bindo' and active=true order by id limit 4) q
  );
  v_answers := (
    select jsonb_agg(
      jsonb_build_object('question_id',q.id,'selected_option',q.correct_option)
      order by q.id
    )
    from (select id,correct_option from public.verified_quiz_questions
          where subject_id='bindo' and active=true order by id limit 4) q
  );
  v_second_attempt := public.create_verified_quiz_attempt(
    v_user,'bindo',v_snapshot,now()+interval '30 minutes'
  );
  v_second_result := public.complete_verified_quiz_attempt(v_user,v_second_attempt,v_answers);
  select coalesce(sum(points),0)::bigint into v_xp from public.xp_events
    where user_id=v_user;
  insert into pg_temp.v3_verified_quiz_results values (
    'different subject can still earn XP on the same day',
    (v_second_result->>'xpAwarded')::integer=8 and v_xp=16,
    'other subject XP='||(v_second_result->>'xpAwarded')||', daily total='||v_xp
  );

  insert into pg_temp.v3_verified_quiz_results values (
    'authenticated browser cannot call completion RPC',
    not has_function_privilege('authenticated',
      'public.complete_verified_quiz_attempt(uuid,uuid,jsonb)','EXECUTE'),
    'function execute is service_role only'
  );

  v_snapshot := (
    select jsonb_agg(
      jsonb_build_object('question_id',q.id,'option_order',jsonb_build_array(0,1,2,3))
      order by q.id
    )
    from (select id from public.verified_quiz_questions
          where subject_id='ppkn' and active=true order by id limit 4) q
  );

  for i in 1..20 loop
    perform public.create_verified_quiz_attempt(
      'ffffffff-ffff-4fff-8fff-ffffffffffff',
      'ppkn',
      v_snapshot,
      now()+interval '20 minutes'
    );
  end loop;

  begin
    perform public.create_verified_quiz_attempt(
      'ffffffff-ffff-4fff-8fff-ffffffffffff',
      'ppkn',
      v_snapshot,
      now()+interval '20 minutes'
    );
    insert into pg_temp.v3_verified_quiz_results values
      ('daily quiz-start limit is atomic',false,'21st start unexpectedly succeeded');
  exception when sqlstate 'P0001' then
    insert into pg_temp.v3_verified_quiz_results values
      ('daily quiz-start limit is atomic',true,'21st start rejected after 20 admitted attempts');
  end;
end
$tests$;

reset role;
select * from pg_temp.v3_verified_quiz_results order by test_name;
rollback;
