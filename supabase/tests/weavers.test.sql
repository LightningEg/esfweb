-- Run on an empty local Postgres from the repo's root: psql -v ON_ERROR_STOP=1 -f supabase/tests/weavers.test.sql
-- The first part stands in for what the live project already has.
\set QUIET on
create role anon; create role authenticated; create schema auth; create schema private; grant usage on schema public, auth to anon, authenticated;
-- Supabase grants everything in public by default, so the revokes are really tested.
alter default privileges in schema public grant execute on functions to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
create table public.admin_roles (user_id uuid primary key, role text not null); revoke all on public.admin_roles from anon, authenticated;
create table public.audit_log (id bigint generated always as identity primary key, actor uuid, action text not null, target_type text, target_id text, detail jsonb not null default '{}', created_at timestamptz not null default now()); revoke all on public.audit_log from anon, authenticated;
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.admin_roles where user_id = auth.uid()) $$;
create function private.require_mfa_admin() returns void language plpgsql security definer set search_path = '' as $$ begin if not public.is_admin() or coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') <> 'aal2' then raise exception 'MFA administrator required' using errcode = '42501'; end if; end $$;
insert into auth.users values ('00000000-0000-4000-8000-000000000001', 'owner@example.com'), ('00000000-0000-4000-8000-000000000002', 'mona@example.com'), ('00000000-0000-4000-8000-000000000003', 'other@example.com');
insert into public.admin_roles values ('00000000-0000-4000-8000-000000000001', 'admin');

\i supabase/weavers.sql

create schema t; grant usage on schema t to anon, authenticated;
create function t.ok(p boolean, what text) returns void language plpgsql as $$ begin if p is not true then raise exception 'FAILED: %', what; end if; raise notice 'ok  %', what; end $$;
create function t.no(q text, what text) returns void language plpgsql as $$ begin begin execute q; exception when others then raise notice 'ok  % (%)', what, sqlerrm; return; end; raise exception 'FAILED, it was allowed: %', what; end $$;
grant execute on all functions in schema t to anon, authenticated;
\set mona '{"sub":"00000000-0000-4000-8000-000000000002","aal":"aal1"}'
\set other '{"sub":"00000000-0000-4000-8000-000000000003","aal":"aal1"}'
\set owner1 '{"sub":"00000000-0000-4000-8000-000000000001","aal":"aal1"}'
\set owner2 '{"sub":"00000000-0000-4000-8000-000000000001","aal":"aal2"}'

set role anon; set request.jwt.claims = '';
select t.ok(public.esf_wall() = '[]', 'a visitor sees an empty wall');
select t.no('select * from public.esf_weavers', 'a visitor cannot read the table');
select t.no('select public.esf_me()', 'a visitor has no page');
select t.no($$select public.esf_ask('Bot', '', 'lapis')$$, 'a visitor cannot ask');
select t.no('select public.esf_people()', 'a visitor cannot list people');

set role authenticated; set request.jwt.claims = :'mona';
select t.no('select * from public.esf_weavers', 'a member cannot read the table');
select t.no($$insert into public.esf_weavers (user_id, name, status) values (auth.uid(), 'Mona', 'open')$$, 'a member cannot open themselves');
select t.no($$select public.esf_save('Mona Adel', 'rose', '{Code}', '', '', '', '', false, true)$$, 'nothing to save before asking');
select t.no($$select public.esf_ask('<b>Mona</b>', '', 'lapis')$$, 'no markup in a name');
select t.ok(public.esf_ask('Mona Adel', 'I fixed the search', 'lapis') #>> '{me,status}' = 'waiting', 'a member asks and waits');
select t.ok(public.esf_ask('Someone Else', '', 'lapis') #>> '{me,name}' = 'Mona Adel', 'asking twice changes nothing');
select t.no($$select public.esf_save('Mona Adel', 'rose', '{Code}', '', '', '', '', false, true)$$, 'nothing to save while waiting');
select t.no($$select public.esf_decide(auth.uid(), 'open')$$, 'a member cannot approve');
select t.no($$select public.esf_people()$$, 'a member cannot list people');
select t.no($$select public.esf_add_piece(auth.uid(), 'align', 'Code', 'A thing', 'A problem')$$, 'a member cannot add their own piece');

set request.jwt.claims = :'owner1';
select t.no($$select public.esf_people()$$, 'the owner needs the authenticator code too');
set request.jwt.claims = :'owner2';
select t.ok(public.esf_people() -> 0 ->> 'email' = 'mona@example.com', 'the owner sees who is asking');
select t.no($$select public.esf_add_piece('00000000-0000-4000-8000-000000000002', 'align', 'Code', 'A thing', 'A problem')$$, 'no piece before the page is open');
select public.esf_decide('00000000-0000-4000-8000-000000000002', 'open') \g /dev/null
select t.ok(public.esf_wall() = '[]', 'open is not the same as shown');

set request.jwt.claims = :'mona';
select t.no($$select public.esf_save('Mona Adel', 'rose', '{Hacking}', '', '', '', '', false, true)$$, 'only our own categories');
select t.no($$select public.esf_save('Mona Adel', 'javascript', '{Code}', '', '', '', '', false, true)$$, 'only our own colours');
select t.no($$select public.esf_save('Mona Adel', 'rose', '{}', '', '', '', '', false, true)$$, 'a category before showing');
select t.no($$select public.esf_save('Mona Adel', 'rose', '{Code}', '', '', 'https://evil.example/in/mona', '', false, true)$$, 'LinkedIn links only');
select t.no($$select public.esf_save('Mona Adel', 'rose', '{Code}', '', '', 'javascript:alert(1)', '', false, true)$$, 'no script links');
select t.ok(public.esf_save('Mona Adel', 'rose', '{Code,Arabic}', 'Accountant, now learning Python', '', 'https://www.linkedin.com/in/mona-adel', 'mona', true, true) #>> '{me,slug}' = 'mona-adel', 'an opened member fills in the page');
select t.ok(public.esf_wall() = '[]', 'no piece yet, so not on the wall');
set request.jwt.claims = :'owner2';
select t.no($$select public.esf_add_piece('00000000-0000-4000-8000-000000000002', 'align', 'Code', '<img>', 'A problem')$$, 'no markup in a piece');
select public.esf_add_piece('00000000-0000-4000-8000-000000000002', 'lightning', 'Arabic', 'Search', 'Can I search however I spell it?') \g /dev/null

set role anon; set request.jwt.claims = '';
select t.ok(jsonb_array_length(public.esf_wall()) = 1 and public.esf_wall() -> 0 ->> 'name' = 'Mona Adel', 'now everyone sees the name');
select t.ok(public.esf_wall() -> 0 ->> 'colour' = 'rose', 'in the colour they picked');
select t.ok(not public.esf_wall()::text ~ 'example.com|I fixed the search|00000000', 'no email, note or account id leaves');

set role authenticated; set request.jwt.claims = :'other';
select public.esf_ask('Mona Adel', '', 'lapis') \g /dev/null
set request.jwt.claims = :'owner2'; select public.esf_decide('00000000-0000-4000-8000-000000000003', 'open') \g /dev/null
set request.jwt.claims = :'other';
select t.ok(public.esf_save('Mona Adel', 'rose', '{Code}', '', '', '', '', false, false) #>> '{me,slug}' = 'mona-adel-2', 'the same name gets its own address');
set request.jwt.claims = :'mona';
select t.ok(public.esf_save('منى عادل', 'rose', '{Code}', '', '', '', '', false, true) #>> '{me,slug}' = 'mona-adel', 'a new name keeps the address');
select public.esf_save('منى عادل', 'rose', '{Code}', '', '', '', '', false, false) \g /dev/null
select t.ok(public.esf_wall() = '[]', 'a member can take themselves off');
select public.esf_save('منى عادل', 'rose', '{Code}', '', '', '', '', false, true) \g /dev/null
select t.ok(jsonb_array_length(public.esf_wall()) = 1, 'and back on');
set request.jwt.claims = :'owner2'; select public.esf_decide('00000000-0000-4000-8000-000000000002', 'closed') \g /dev/null
select t.ok(public.esf_wall() = '[]', 'closing takes the name off at once');
set request.jwt.claims = :'mona'; select t.no($$select public.esf_save('Mona', 'rose', '{Code}', '', '', '', '', false, true)$$, 'a closed page cannot be edited');
reset role; select t.ok((select count(*) from public.audit_log) = 4, 'every decision is written down');
delete from auth.users where email = 'mona@example.com'; select t.ok(not exists (select 1 from public.esf_weavers where name = 'منى عادل'), 'deleting the account deletes the page');
