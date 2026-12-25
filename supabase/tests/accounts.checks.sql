-- The checks themselves. accounts.test.sql runs them locally.
create schema t; grant usage on schema t to anon, authenticated;
create function t.ok(p boolean, what text) returns void language plpgsql as $$ begin if p is not true then raise exception 'FAILED: %', what; end if; raise notice 'ok  %', what; end $$;
create function t.no(q text, why text, what text) returns void language plpgsql as $$ begin begin execute q; exception when others then if sqlerrm !~ why then raise exception 'FAILED for another reason: % (%)', what, sqlerrm; end if; raise notice 'ok  % (%)', what, sqlerrm; return; end; raise exception 'FAILED, it was allowed: %', what; end $$;
grant execute on all functions in schema t to anon, authenticated;
\set mona '{"sub":"00000000-0000-4000-8000-000000000002","aal":"aal1"}'
\set mona2 '{"sub":"00000000-0000-4000-8000-000000000002","aal":"aal2","user_metadata":{"role":"weaver","owner":true}}'
\set other '{"sub":"00000000-0000-4000-8000-000000000003","aal":"aal1"}'
\set owner1 '{"sub":"00000000-0000-4000-8000-000000000001","aal":"aal1"}'
\set owner2 '{"sub":"00000000-0000-4000-8000-000000000001","aal":"aal2"}'
\set M '''00000000-0000-4000-8000-000000000002'''

-- A visitor
set role anon; set request.jwt.claims = '';
select t.ok(public.weavers() = '[]', 'a visitor sees an empty list');
select t.no('select * from public.members', 'permission denied', 'a visitor cannot read the table');
select t.no('select * from private.owners', 'permission denied', 'a visitor cannot read the owners');
select t.no('select public.me()', 'permission denied', 'a visitor has no account');
select t.no('select public.save_profile(p_name => ''Bot'')', 'permission denied', 'a visitor cannot save');
select t.no('select public.people()', 'permission denied', 'a visitor cannot list people');
select t.no('select public.set_role(gen_random_uuid(), ''weaver'')', 'permission denied', 'a visitor cannot promote');
select t.no('select public.leave()', 'permission denied', 'a visitor cannot delete anything');

-- A member
set role authenticated; set request.jwt.claims = :'mona';
select t.ok(public.me() ->> 'role' = 'member', 'signing in makes a member');
select t.ok(not (public.me() ->> 'owner')::boolean, 'and not an owner');
select t.no('select * from public.members', 'permission denied', 'a member cannot read the table');
select t.no('update public.members set role = ''weaver''', 'permission denied', 'a member cannot change their role in the table');
select t.no('insert into public.members (user_id, role) values (auth.uid(), ''weaver'')', 'permission denied', 'a member cannot insert themselves as a weaver');
select t.no('delete from public.members', 'permission denied', 'a member cannot delete rows');
select t.no('insert into private.owners values (auth.uid())', 'permission denied', 'a member cannot become an owner');
select t.no('select private.is_owner()', 'permission denied', 'a member cannot call the private functions');
select t.no('select public.set_role(auth.uid(), ''weaver'')', 'owner with', 'a member cannot promote themselves');
select t.no('select public.people()', 'owner with', 'a member cannot list people');
select t.no('select public.add_piece(auth.uid(), ''align'', ''Code'', ''A thing'', ''A problem'')', 'owner with', 'a member cannot add a piece');
select t.no('select public.remove_piece(auth.uid(), 0)', 'owner with', 'a member cannot remove a piece');
set request.jwt.claims = :'mona2';
select t.no('select public.set_role(auth.uid(), ''weaver'')', 'owner with', 'an authenticator and made-up claims do not make a member the owner');
set request.jwt.claims = :'mona';
select t.ok(public.save_profile(p_name => 'Mona Adel', p_colour => '#741D44 #FFA6C8', p_crafts => '{Code}') ->> 'colour' = '#741D44 #FFA6C8', 'a member picks a name and a colour');
select t.no('select public.save_profile(p_listed => true)', 'weavers only', 'a member cannot list themselves');
select t.no('select public.save_profile(p_linkedin => ''https://www.linkedin.com/in/mona'')', 'weavers only', 'a member has no LinkedIn to fill in');
select t.no('select public.save_profile(p_name => ''<b>Mona</b>'')', 'name_check', 'no markup in a name');
select t.no('select public.save_profile(p_colour => ''javascript'')', 'colour_check', 'a colour is two hex codes');
select t.no('select public.save_profile(p_colour => ''#14307F #F3B43F;x'')', 'colour_check', 'and nothing after them');
select t.no('select public.set_tools(auth.uid(), ''[{"tool":"align"}]'')', 'owner with', 'a member cannot give themselves a tool');
select t.no('update public.members set tools = ''[{"tool":"align"}]''', 'permission denied', 'not in the table either');

select t.no('select public.save_profile(p_crafts => ''{Hacking}'')', 'list of categories', 'only categories on the list');
select t.no('select public.set_categories(''{Mine}'')', 'owner with', 'a member cannot change the list');
select t.no('select * from private.settings', 'permission denied', 'or read the settings');

-- A second member
set request.jwt.claims = :'other';
select t.ok(public.me() ->> 'name' = '', 'a second member sees only their own account');
select public.save_profile(p_name => 'Omar') \g /dev/null
set request.jwt.claims = :'mona'; select t.ok(public.me() ->> 'name' = 'Mona Adel', 'and changes only their own');
set role anon; set request.jwt.claims = ''; select t.ok(public.weavers() = '[]', 'no member is ever public');

-- The owner
set role authenticated; set request.jwt.claims = :'owner1';
select t.ok((public.me() ->> 'owner')::boolean, 'the owner is told so');
select t.no('select public.set_role(auth.uid(), ''weaver'')', 'owner with', 'the owner needs the authenticator code too');
select t.no('select public.people()', 'owner with', 'also to see people');
set request.jwt.claims = :'owner2';
select t.ok(jsonb_array_length(public.people()) = 3 and jsonb_array_length(public.people('MONA')) = 1, 'the owner lists and searches people');
select t.no('select public.add_piece(' || quote_literal(:M) || ', ''align'', ''Code'', ''A thing'', ''A problem'')', 'weaver first', 'no piece for a member');
select t.no('select public.set_role(' || quote_literal(:M) || ', ''owner'')', 'member or weaver', 'there are only two roles to give');
select t.no('select public.set_tools(' || quote_literal(:M) || ', ''[{"tool":"align"}]'')', 'weaver first', 'no tool for a member');
select public.set_role(:M, 'weaver') \g /dev/null

-- A weaver
set request.jwt.claims = :'mona';
select t.no('select public.set_tools(auth.uid(), ''[{"tool":"align"}]'')', 'owner with', 'a weaver cannot give themselves a tool');
select t.ok(public.me() ->> 'role' = 'weaver' and not (public.me() ->> 'listed')::boolean and public.weavers() = '[]', 'a new weaver starts hidden');
select t.no('select public.set_role(' || quote_literal('00000000-0000-4000-8000-000000000003') || ', ''weaver'')', 'owner with', 'a weaver cannot promote someone else');
select t.no('select public.save_profile(p_linkedin => ''https://evil.example/in/mona'')', 'linkedin_check', 'LinkedIn links only');
select t.no('select public.save_profile(p_linkedin => ''javascript:alert(1)'')', 'linkedin_check', 'no script links');
select t.no('select public.save_profile(p_crafts => ''{}'', p_listed => true)', 'what you do', 'say what you do before being listed');
select t.ok(public.save_profile(p_linkedin => 'https://www.linkedin.com/in/mona-adel', p_background => 'Accountant', p_listed => true) ->> 'slug' = 'mona-adel', 'a weaver lists themselves');
set request.jwt.claims = :'owner2'; select public.add_piece(:M, 'lightning', 'Arabic', 'Search', 'Can I search however I spell it?') \g /dev/null
select t.no('select public.set_tools(' || quote_literal(:M) || ', ''[{"tool":"excel"}]'')', 'pick a tool', 'only real tools');
select t.no('select public.set_tools(' || quote_literal(:M) || ', ''[{"tool":"align"},{"tool":"align"}]'')', 'pick a tool', 'each one once');
select t.no('select public.set_tools(' || quote_literal(:M) || ', ''[{"tool":"align","did":"<b>x</b>"}]'')', '80 letters', 'no markup in what they did');
select public.set_tools(:M, '[{"tool":"lightning","did":" Designed the budget screen ","x":1}]') \g /dev/null
select public.set_tools(:M, '[{"tool":"lightning","did":"Designed the budget screen"}]') \g /dev/null
set request.jwt.claims = :'owner1'; select t.no('select public.set_tools(' || quote_literal(:M) || ', ''[]'')', 'owner with', 'the owner needs the code to change tools');
set request.jwt.claims = :'mona'; select t.ok(public.me() -> 'tools' = '[{"tool":"lightning","did":"Designed the budget screen"}]', 'the person sees what they were given');
set role anon; set request.jwt.claims = '';
select t.no('select public.set_tools(gen_random_uuid(), ''[]'')', 'permission denied', 'a visitor cannot give tools');
select t.ok(public.weavers() #>> '{0,tools,0,tool}' = 'lightning', 'and visitors see it');
select t.ok(jsonb_array_length(public.weavers()) = 1 and public.weavers() #>> '{0,linkedin}' = 'https://www.linkedin.com/in/mona-adel' and public.weavers() #>> '{0,made,0,what}' = 'Search', 'now a visitor sees them');
select t.ok(public.weavers()::text !~ 'example.com|00000000|joined|role|openToWork', 'no email, account id, role, date or open to work leaves');
set role authenticated; set request.jwt.claims = :'mona';
select t.ok(public.save_profile(p_name => 'منى عادل') ->> 'slug' = 'mona-adel', 'a new name keeps the address');
select public.save_profile(p_listed => false) \g /dev/null
select t.ok(public.weavers() = '[]', 'opting out removes them at once');
select public.save_profile(p_listed => true) \g /dev/null

-- Changing the list
set request.jwt.claims = :'owner2'; select t.no('select public.set_categories(''{Code,code}'')', 'different names', 'no doubles in the list');
select public.set_categories('{Design,Law}') \g /dev/null
set role anon; set request.jwt.claims = '';
select t.ok(public.categories() = '{Design,Law}' and public.weavers() #> '{0,crafts}' = '[]', 'a visitor reads the new list, and an old category stops showing');
select t.no('select public.set_categories(''{Mine}'')', 'permission denied', 'a visitor cannot change the list');
set role authenticated; set request.jwt.claims = :'mona'; select t.ok(public.save_profile(p_crafts => '{Law}') #>> '{crafts,0}' = 'Law', 'a weaver picks a new one');
set request.jwt.claims = :'owner2'; select public.set_categories('{Code,Design,Arabic,Testing,Money,Writing}') \g /dev/null

-- Two people, one name; and the founder's address
set request.jwt.claims = :'owner2'; select public.set_role('00000000-0000-4000-8000-000000000003', 'weaver') \g /dev/null
set request.jwt.claims = :'other';
select t.ok(public.save_profile(p_name => 'elfekimuhammed', p_crafts => '{Code}', p_listed => true) ->> 'slug' = 'elfekimuhammed-2', 'nobody else gets the founder''s address');

-- Back to member
set request.jwt.claims = :'owner2'; select public.remove_piece(:M, 0) \g /dev/null
select public.set_role(:M, 'member') \g /dev/null
select t.ok(jsonb_array_length(public.weavers()) = 1, 'back to member takes them off at once');
set request.jwt.claims = :'mona';
select t.no('select public.save_profile(p_listed => true)', 'weavers only', 'and they cannot list themselves again');
select t.ok(public.save_profile(p_linkedin => '', p_background => '') ->> 'linkedin' = '', 'but they can empty their details');
set request.jwt.claims = :'owner2'; select public.set_role(:M, 'weaver') \g /dev/null
select t.ok(jsonb_array_length(public.weavers()) = 1, 'a weaver again, still hidden');

-- Leaving
set request.jwt.claims = :'mona'; select public.leave() \g /dev/null
select t.no('select public.me()', 'foreign key', 'a deleted account cannot come back on an old sign-in');
set request.jwt.claims = :'owner2'; select t.no('select public.leave()', 'foreign key', 'the owner cannot delete themselves by accident');
reset role; select t.ok(not exists (select 1 from public.members where user_id = :M) and exists (select 1 from public.members where name = 'elfekimuhammed'), 'leaving deletes only their own account');
select t.ok((select count(*) from private.role_log) = 7, 'every decision is written down');
select t.no('update public.members set role = ''member'', listed = true where name = ''elfekimuhammed''', 'only_weavers', 'even by hand, a member cannot be listed');
drop schema t cascade;
