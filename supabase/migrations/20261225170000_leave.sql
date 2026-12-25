-- Lets people delete their own account, and removes the unused "open to work" column and the old save_me. Not applied yet: the owner runs this once in the SQL editor of ESF's project, before sign-up opens.
begin;
-- Delete your account and everything in it.
create or replace function public.leave() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.leave() from public, anon, authenticated;
grant execute on function public.leave() to authenticated;
drop function if exists public.save_me(text, text, text[], text, text, text, text, boolean, boolean);
alter table public.members drop column if exists open_to_work;
commit;
