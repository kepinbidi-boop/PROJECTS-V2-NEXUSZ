-- Make the registered-user condition visible in each permissive policy as
-- well as the restrictive backstop policy. This keeps the intent auditable
-- and allows Supabase's anonymous-access lint check to recognize the guard.

drop policy if exists "Users can read their own workspace" on public.user_workspaces;
create policy "Users can read their own workspace"
  on public.user_workspaces
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "Users can read their own XP events" on public.xp_events;
create policy "Users can read their own XP events"
  on public.xp_events
  for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );
