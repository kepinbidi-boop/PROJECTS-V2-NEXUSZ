-- Verify V2 learner name/class reach the private leaderboard profile.
-- The synthetic Auth user, workspace and all triggers are rolled back.

begin;
create temporary table v3_profile_sync_results (
  test_name text primary key,
  passed boolean not null,
  detail text
);
grant insert, select on table pg_temp.v3_profile_sync_results to authenticated;

insert into auth.users (
  id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, is_anonymous
) values (
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid,
  'authenticated', 'authenticated', 'nexus-profile-sync@example.invalid', '',
  now(), '{}'::jsonb, '{"full_name":"Email Fallback"}'::jsonb,
  now(), now(), false
);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","role":"authenticated","is_anonymous":false}',true);
select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);

select * from public.import_legacy_workspace(
  '{"user":{"name":"Desta Winaza","kelas":"X TE 1","absen":"8"},"stats":{"xp":0},"progress":{},"notes":{}}'::jsonb,0
);
select * from public.save_user_workspace(
  '{"user":{"name":"Desta Winaza Updated","kelas":"X TE 2","absen":"8"},"stats":{"xp":123},"progress":{"math":{"opened":true}}}'::jsonb,
  1
);

reset role;

insert into pg_temp.v3_profile_sync_results
select 'legacy V2 user name/class syncs to profile',
       display_name='Desta Winaza Updated' and class_name='X TE 2',
       'display_name='||display_name||', class_name='||class_name
from public.profiles
where id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid;

insert into pg_temp.v3_profile_sync_results
select 'absence number stays out of leaderboard profile',
       not (to_jsonb(p) ? 'absen'),
       'profile columns do not include absence number'
from public.profiles p
where id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid;

select * from pg_temp.v3_profile_sync_results order by test_name;
rollback;
