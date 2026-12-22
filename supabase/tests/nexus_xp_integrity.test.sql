-- Test XP event semantics, personal XP aggregate, and verified leaderboard score.
-- All synthetic Auth users and XP data are rolled back.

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
  v_accepted boolean;
  v_verified bigint;
  v_count bigint;
  v_rank_score bigint;
  v_event uuid;
  i integer;
begin
  select xp_total,accepted into v_total,v_accepted
  from public.award_learning_xp('10000000-0000-4000-8000-000000000001'::uuid,'practice_correct');
  insert into pg_temp.v3_xp_integrity_results values
    ('practice XP award returns accepted and total',v_total=18 and v_accepted=true,'xp='||v_total||', accepted='||v_accepted);

  select xp_total,accepted into v_total,v_accepted
  from public.award_learning_xp('10000000-0000-4000-8000-000000000001'::uuid,'practice_correct');
  select count(*) into v_count from public.xp_events where user_id=auth.uid() and event_id='10000000-0000-4000-8000-000000000001'::uuid;
  insert into pg_temp.v3_xp_integrity_results values
    ('duplicate XP event is idempotent',v_total=18 and v_accepted=true and v_count=1,'xp='||v_total||', rows='||v_count);

  for i in 2..25 loop
    v_event := ('10000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid;
    select xp_total,accepted into v_total,v_accepted
    from public.award_learning_xp(v_event,'practice_attempt');
    if not v_accepted then
      raise exception 'award was unexpectedly denied before the daily event cap at index %',i;
    end if;
  end loop;

  v_event := '10000000-0000-4000-8000-000000000026'::uuid;
  select xp_total,accepted into v_total,v_accepted
  from public.award_learning_xp(v_event,'practice_correct');
  select count(*) into v_count from public.xp_events where user_id=auth.uid() and reason <> 'legacy_import';
  insert into pg_temp.v3_xp_integrity_results values
    ('daily cap returns accepted=false and does not insert',v_total=42 and v_accepted=false and v_count=25,'xp='||v_total||', accepted='||v_accepted||', events='||v_count);

  select xp_total into v_total from public.get_user_xp_total();
  insert into pg_temp.v3_xp_integrity_results values
    ('aggregate RPC returns full personal XP including legacy balance',v_total=42,'xp_total='||v_total);

  reset role;
  select total_xp into v_verified from public.profiles where id='cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid;
  select weekly_xp into v_rank_score from public.user_stats where user_id='cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid;
  insert into pg_temp.v3_xp_integrity_results values
    ('legacy imported XP is excluded from verified ranking',v_verified=32 and v_rank_score=32,'verified total='||v_verified||', weekly='||v_rank_score);

  set local role authenticated;
  perform set_config('request.jwt.claims','{"sub":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","role":"authenticated","is_anonymous":false}',true);
  perform set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);
  select score into v_rank_score from public.get_leaderboard('global') where user_id=auth.uid();
  insert into pg_temp.v3_xp_integrity_results values
    ('global leaderboard uses verified XP only',v_rank_score=32,'score='||v_rank_score);
end
$tests$;

reset role;
select * from pg_temp.v3_xp_integrity_results order by test_name;
rollback;
