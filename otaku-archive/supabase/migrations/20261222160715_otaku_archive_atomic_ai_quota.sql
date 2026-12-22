create or replace function public.consume_otaku_archive_ai_quota(
  p_model text default 'gpt-6-luna',
  p_input_chars integer default 0
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_request_count bigint;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'not_authenticated';
  end if;

  if p_input_chars is null or p_input_chars < 0 or p_input_chars > 12000 then
    raise exception 'invalid_input_chars';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text, 0)
  );

  select count(*)
    into v_request_count
    from public.ai_usage_log
   where user_id = v_user_id
     and created_at >= pg_catalog.now() - interval '24 hours';

  if v_request_count >= 20 then
    return false;
  end if;

  insert into public.ai_usage_log(user_id, model, input_chars)
  values (
    v_user_id,
    coalesce(nullif(p_model, ''), 'gpt-6-luna'),
    p_input_chars
  );

  return true;
end;
$$;

revoke all on function public.consume_otaku_archive_ai_quota(text, integer) from public;
revoke all on function public.consume_otaku_archive_ai_quota(text, integer) from anon;
grant execute on function public.consume_otaku_archive_ai_quota(text, integer) to authenticated;
