-- 0009_lock_client_writes.sql
-- Users could write to their own profiles, games and stories rows straight
-- through the Supabase REST API with their session token. On profiles that
-- meant setting plan = 'plaidmaster' or credits_balance to anything; on
-- stories, editing scores and the public flag that drive top picks.
--
-- The app never writes these tables from the browser — every write goes
-- through the backend with the service-role key, which bypasses RLS and
-- grants. So clients get read access to their own rows and nothing else.

drop policy if exists "own_profile_update" on public.profiles;
revoke insert, update, delete on public.profiles from anon, authenticated;

drop policy if exists "own_games_rw" on public.games;
drop policy if exists "own_games_read" on public.games;
create policy "own_games_read" on public.games for select using (user_id = (select auth.uid()));
revoke insert, update, delete on public.games from anon, authenticated;

drop policy if exists "own_stories_rw" on public.stories;
drop policy if exists "own_stories_read" on public.stories;
create policy "own_stories_read" on public.stories for select using (user_id = (select auth.uid()));
revoke insert, update, delete on public.stories from anon, authenticated;
