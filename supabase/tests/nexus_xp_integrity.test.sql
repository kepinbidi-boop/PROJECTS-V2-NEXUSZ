-- Regression checks after browser-originated XP was retired.
-- All synthetic Auth users and progress rows are rolled back.

begin;
create temporary table v3_xp_integrity_results (
  test_name text primary key,
  passed boolean not null,
  detail text
);
grant insert, select on table pg_temp.v3_xp_integrity_results to authenticated;

insert into auth.users (
  id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, is_anonymous
) values (
  'cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid,
  'authenticated', 'authenticated', 'nexus-xp-integrity@example.invalid', '',
  now(), '{}'::jsonb, '{"full_name":"XP Integrity Test","class_name":"X TE 1"}'::jsonb,
  now(), now(), false
);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","role":"authenticated","is_anonymous":false}',true);
select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);

select * from public.import_legacy_workspace(
  '{"user":{"name":"XP Integrity Test","kelas":"X TE 1"},"stats":{"xp":10}}'::jsonb,
  10
);

do $tests$
declare
  v_total bigint;
  v_verified bigint;
  v_rank_score bigint;
begin
  select xp_total into v_total from public.get_user_xp_total();
  insert into pg_temp.v3_xp_integrity_results values
    ('personal XP aggregate preserves legacy imported balance',v_total=10,'xp_total='||v_total);

  insert into pg_temp.v3_xp_integrity_results values
    ('browser role cannot execute legacy XP award function',
      not has_function_privilege('authenticated','public.award_learning_xp(uuid,text)','EXECUTE'),
      'authenticated execute='||has_function_privilege('authenticated','public.award_learning_xp(uuid,text)','EXECUTE'));

  reset role;
  select total_xp into v_verified from public.profiles
    where id='cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid;
  select weekly_xp into v_rank_score from public.user_stats
    where user_id='cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid;
  insert into pg_temp.v3_xp_integrity_results values
    ('legacy imported XP is excluded from verified ranking',
      v_verified=0 and v_rank_score=0,
      'verified total='||v_verified||', weekly='||v_rank_score);

  set local role authenticated;
  perform set_config('request.jwt.claims','{"sub":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","role":"authenticated","is_anonymous":false}',true);
  perform set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);
  select score into v_rank_score from public.get_leaderboard('global')
    where user_id=auth.uid();
  insert into pg_temp.v3_xp_integrity_results values
    ('global leaderboard excludes unverified legacy XP',
      coalesce(v_rank_score,0)=0,
      'score='||coalesce(v_rank_score,0));
end
$tests$;

reset role;
select * from pg_temp.v3_xp_integrity_results order by test_name;
rollback;
