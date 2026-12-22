-- Safe transactional smoke test for Auth profile bootstrap and leaderboard sync.
-- No test user or progress remains after ROLLBACK.

begin;

create temporary table v3_profile_leaderboard_results (
  test_name text primary key,
  passed boolean not null,
  detail text
);
grant insert, select on table pg_temp.v3_profile_leaderboard_results to authenticated;

insert into auth.users (
  id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, is_anonymous
) values (
  '99999999-9999-4999-8999-999999999999'::uuid,
  'authenticated', 'authenticated', 'nexus-leaderboard-test@example.invalid', '',
  now(), '{}'::jsonb, '{"full_name":"Leaderboard Test","class_name":"X TE 1"}'::jsonb,
  now(), now(), false
);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"99999999-9999-4999-8999-999999999999","role":"authenticated","is_anonymous":false}',true);
select set_config('request.jwt.claim.sub','99999999-9999-4999-8999-999999999999',true);

select * from public.import_legacy_workspace('{"user":{"name":"Leaderboard Test"},"stats":{"xp":10}}'::jsonb,10);
select * from public.award_learning_xp('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid,'practice_correct');

insert into pg_temp.v3_profile_leaderboard_results(test_name,passed,detail)
select 'authenticated global leaderboard returns new account and XP',
       count(*)=1 and max(score)=18,
       'rows='||count(*)||', score='||coalesce(max(score)::text,'<missing>')
from public.get_leaderboard('global')
where user_id='99999999-9999-4999-8999-999999999999'::uuid;

reset role;

insert into pg_temp.v3_profile_leaderboard_results(test_name,passed,detail)
select 'Auth trigger creates profile and stats',
       p.display_name='Leaderboard Test' and p.class_name='X TE 1' and s.user_id is not null,
       'name='||p.display_name||', class='||p.class_name||', stats='||(s.user_id is not null)::text
from public.profiles p
join public.user_stats s on s.user_id=p.id
where p.id='99999999-9999-4999-8999-999999999999'::uuid;

insert into pg_temp.v3_profile_leaderboard_results(test_name,passed,detail)
select 'XP trigger syncs total weekly and monthly stats',
       p.total_xp=18 and s.weekly_xp=18 and s.monthly_xp=18,
       'total='||p.total_xp||', weekly='||s.weekly_xp||', monthly='||s.monthly_xp
from public.profiles p
join public.user_stats s on s.user_id=p.id
where p.id='99999999-9999-4999-8999-999999999999'::uuid;

select * from pg_temp.v3_profile_leaderboard_results order by test_name;
rollback;
