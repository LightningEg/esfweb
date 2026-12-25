-- Run on an empty local Postgres from the repo's root: psql -v ON_ERROR_STOP=1 -f supabase/tests/accounts.test.sql
-- The first part stands in for what Supabase provides.
\set QUIET on
create role anon; create role authenticated; create schema auth; grant usage on schema public, auth to anon, authenticated;
-- Older Supabase projects grant everything in public by default, so the revokes are really tested.
alter default privileges in schema public grant execute on functions to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
create table auth.users (id uuid primary key, email text);
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;

\i supabase/migrations/20261225160000_accounts.sql
\i supabase/migrations/20261225163000_categories.sql
\i supabase/migrations/20261225170000_leave.sql
\i supabase/migrations/20261225213000_colours_and_tools.sql

insert into auth.users values ('00000000-0000-4000-8000-000000000001', 'owner@example.com'), ('00000000-0000-4000-8000-000000000002', 'mona@example.com'), ('00000000-0000-4000-8000-000000000003', 'other@example.com');
insert into private.owners values ('00000000-0000-4000-8000-000000000001');
\ir accounts.checks.sql
