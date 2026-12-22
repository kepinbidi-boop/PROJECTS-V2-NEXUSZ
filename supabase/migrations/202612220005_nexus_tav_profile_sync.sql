-- Synchronize the legacy V2 learner name and class into the private
-- leaderboard profile whenever a cloud workspace is imported or updated.
-- Absence number remains in the per-user workspace and is not exposed by leaderboard RPC.

create or replace function nexus_internal.sync_nexus_workspace_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
  v_class text;
begin
  if jsonb_typeof(new.state -> 'user') is distinct from 'object' then
    return new;
  end if;

  v_name := nullif(btrim(new.state #>> '{user,name}'), '');
  v_class := nullif(btrim(new.state #>> '{user,kelas}'), '');

  update public.profiles
  set display_name = coalesce(left(v_name, 80), display_name),
      class_name = coalesce(left(v_class, 40), class_name),
      updated_at = now()
  where id = new.user_id;

  return new;
end;
$$;

revoke all on function nexus_internal.sync_nexus_workspace_profile() from public, anon, authenticated;

drop trigger if exists on_nexus_workspace_sync_profile on public.user_workspaces;
create trigger on_nexus_workspace_sync_profile
  after insert or update of state on public.user_workspaces
  for each row execute function nexus_internal.sync_nexus_workspace_profile();
