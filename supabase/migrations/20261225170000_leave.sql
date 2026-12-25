-- Lets people delete their own account. Not applied yet: the owner runs this once in the SQL editor of ESF's project, before sign-up opens.
begin;
-- Delete your account and everything in it.
create function public.leave() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.leave() from public, anon, authenticated;
grant execute on function public.leave() to authenticated;
commit;
