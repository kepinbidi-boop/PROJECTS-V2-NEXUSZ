-- Manual Supabase transaction smoke test for Nexus TAV V3.
-- Safe to re-run: the synthetic Auth user and all progress/XP rows are
-- created inside a transaction that is rolled back at the end.
begin;

create temporary table v3_test_results (
  test_name text primary key,
  passed boolean not null,
  detail text
);
grant insert, select on table pg_temp.v3_test_results to authenticated;

insert into auth.users (
  id, aud, role, email, encrypted_password,
  email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, is_anonymous
) values (
  '11111111-1111-4111-8111-111111111111'::uuid,
  'authenticated', 'authenticated', 'nexus-v3-transaction-test@example.invalid', '',
  now(), '{}'::jsonb, '{}'::jsonb,
  now(), now(), false
);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","is_anonymous":false}',true);
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);

do $tests$
declare
  v_revision bigint;
  v_xp bigint;
  v_count bigint;
  v_workspace_xp text;
begin
  select revision, xp_total into v_revision, v_xp
  from public.import_legacy_workspace(
    '{"user":{"name":"Transaction Test"},"stats":{"xp":10,"totalStudySeconds":120},"progress":{"math":{"opened":true}}}'::jsonb,
    10
  );
  insert into pg_temp.v3_test_results values
    ('legacy import writes workspace and XP once', v_revision = 1 and v_xp = 10, 'revision='||v_revision||', xp='||v_xp);

  begin
    perform * from public.import_legacy_workspace('{"user":{"name":"duplicate"}}'::jsonb, 999);
    insert into pg_temp.v3_test_results values ('legacy import is one-time', false, 'second import unexpectedly succeeded');
  exception when sqlstate '40001' then
    insert into pg_temp.v3_test_results values ('legacy import is one-time', true, 'duplicate import rejected');
  end;

  select coalesce(sum(points),0)::bigint into v_xp
  from public.xp_events where user_id = auth.uid();
  insert into pg_temp.v3_test_results values
    ('browser XP RPC is revoked', not has_function_privilege('authenticated','public.award_learning_xp(uuid,text)','EXECUTE') and v_xp = 10,
     'legacy XP remains='||v_xp||', browser execute='||has_function_privilege('authenticated','public.award_learning_xp(uuid,text)','EXECUTE'));

  select revision into v_revision
  from public.save_user_workspace(
    '{"user":{"name":"Transaction Test"},"stats":{"xp":999,"totalStudySeconds":240},"progress":{"math":{"opened":true}}}'::jsonb,
    1
  );
  select state->'stats'->>'xp' into v_workspace_xp
  from public.user_workspaces where user_id = auth.uid();
  insert into pg_temp.v3_test_results values ('workspace write strips client XP', v_revision = 2 and v_workspace_xp is null, 'revision='||v_revision||', xp field='||coalesce(v_workspace_xp,'<removed>'));

  begin
    perform * from public.save_user_workspace('{"user":{"name":"stale"}}'::jsonb,1);
    insert into pg_temp.v3_test_results values ('stale workspace revision rejected', false, 'stale write unexpectedly succeeded');
  exception when sqlstate '40001' then
    insert into pg_temp.v3_test_results values ('stale workspace revision rejected', true, 'revision conflict returned');
  end;

  begin
    insert into public.user_workspaces(user_id,state,revision)
    values (auth.uid(),'{"client_write":true}'::jsonb,1);
    insert into pg_temp.v3_test_results values ('direct workspace table write denied', false, 'direct insert unexpectedly succeeded');
  exception when insufficient_privilege then
    insert into pg_temp.v3_test_results values ('direct workspace table write denied', true, 'table DML is revoked; use RPC');
  end;

  begin
    insert into public.xp_events(user_id,event_id,reason,points)
    values (auth.uid(),'66666666-6666-4666-8666-666666666666'::uuid,'practice_correct',8);
    insert into pg_temp.v3_test_results values ('direct XP ledger write denied', false, 'direct insert unexpectedly succeeded');
  exception when insufficient_privilege then
    insert into pg_temp.v3_test_results values ('direct XP ledger write denied', true, 'table DML is revoked; use RPC');
  end;

  perform set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated","is_anonymous":false}',true);
  perform set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
  select count(*) into v_count from public.user_workspaces;
  insert into pg_temp.v3_test_results values ('cross-user workspace read blocked', v_count = 0, 'visible rows='||v_count);

  perform set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","is_anonymous":true}',true);
  perform set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
  select count(*) into v_count from public.user_workspaces;
  insert into pg_temp.v3_test_results values ('anonymous-auth workspace read blocked', v_count = 0, 'visible rows='||v_count);

  insert into pg_temp.v3_test_results values
    ('anonymous-auth browser cannot execute XP RPC',
     not has_function_privilege('authenticated','public.award_learning_xp(uuid,text)','EXECUTE'),
     'verified quiz now awards XP through the trusted server function');
end
$tests$;

reset role;
select * from pg_temp.v3_test_results order by test_name;
rollback;

-- The transaction should leave no synthetic auth user, workspace or XP rows.
