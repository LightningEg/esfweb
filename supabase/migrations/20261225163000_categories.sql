-- Categories come from a list the owner can change, and "open to work" is no longer read or written.
-- The unused column and the old save_me go in 20261225170000_leave.sql, which the owner runs by hand.
create table private.settings (only_row boolean primary key default true check (only_row), categories text[] not null);
insert into private.settings (categories) values (array['Code', 'Design', 'Arabic', 'Testing', 'Money', 'Writing']);
alter table private.settings enable row level security;
revoke all on private.settings from public, anon, authenticated;

alter table public.members drop constraint members_crafts_check;
alter table public.members add constraint members_crafts_check check (cardinality(crafts) <= 3);

create function public.categories() returns text[]
language sql stable security definer set search_path = '' as $$ select categories from private.settings $$;

-- A category taken off the list stops showing on people at once, and comes back if it is put back.
create or replace function public.weavers() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'name', name, 'colour', colour, 'crafts', to_jsonb(array(select c from unnest(crafts) c where c = any (public.categories()))), 'background', background, 'words', words, 'linkedin', linkedin, 'github', github, 'made', made) order by joined_at), '[]'::jsonb)
    from public.members where listed and role = 'weaver';
$$;

create or replace function public.me() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  insert into public.members (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  return (select to_jsonb(m) - 'user_id' - 'open_to_work' || jsonb_build_object('owner', private.is_owner()) from public.members m where m.user_id = auth.uid());
end $$;

-- Replaces save_me. Anything left out stays as it is. A member has a name, a colour and what they do; the rest is a weaver's.
create function public.save_profile(p_name text default null, p_colour text default null, p_crafts text[] default null, p_background text default null, p_words text default null, p_linkedin text default null, p_github text default null, p_listed boolean default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m public.members; base text; n integer := 1;
begin
  perform public.me();
  select * into m from public.members where user_id = auth.uid() for update;
  -- Someone who stopped being a weaver can still empty these.
  if m.role <> 'weaver' and (concat(p_background, p_words, p_linkedin, p_github) <> '' or coalesce(p_listed, false)) then raise exception 'weavers only' using errcode = '42501'; end if;
  if not coalesce(p_crafts, '{}') <@ public.categories() then raise exception 'pick from the list of categories'; end if;
  m.name := btrim(coalesce(p_name, m.name)); m.colour := coalesce(p_colour, m.colour); m.crafts := coalesce(p_crafts, m.crafts);
  m.background := btrim(coalesce(p_background, m.background)); m.words := btrim(coalesce(p_words, m.words));
  m.linkedin := btrim(coalesce(p_linkedin, m.linkedin)); m.github := btrim(coalesce(p_github, m.github)); m.listed := coalesce(p_listed, m.listed);
  if m.listed and m.name = '' then raise exception 'add your name first'; end if;
  if m.listed and cardinality(m.crafts) = 0 then raise exception 'pick what you do first'; end if;
  -- The page address is made from the name the first time someone lists themselves, then stays.
  if m.listed and m.slug is null then
    base := btrim(left(regexp_replace(lower(m.name), '[^a-z0-9]+', '-', 'g'), 34), '-');
    if char_length(base) < 2 then base := 'weaver'; end if;
    perform pg_advisory_xact_lock(hashtext('slug')); m.slug := base;
    while m.slug in ('ar', 'me') or (m.slug = 'elfekimuhammed' and not private.is_owner()) or exists (select 1 from public.members where slug = m.slug) loop n := n + 1; m.slug := base || '-' || n; end loop;
  end if;
  update public.members set name = m.name, colour = m.colour, crafts = m.crafts, background = m.background, words = m.words, linkedin = m.linkedin, github = m.github, listed = m.listed, slug = m.slug, updated_at = now() where user_id = auth.uid();
  return public.me();
end $$;

-- The owner's: the whole list, in the order the site shows it.
create function public.set_categories(p_names text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_owner();
  if coalesce(cardinality(p_names), 0) not between 1 and 30 or exists (select 1 from unnest(p_names) c where c is null or c <> btrim(c) or char_length(c) not between 2 and 30 or c ~ '[<>[:cntrl:]]') or (select count(distinct lower(c)) from unnest(p_names) c) <> cardinality(p_names) then raise exception '1 to 30 different names, 2 to 30 letters each'; end if;
  update private.settings set categories = p_names where only_row;
end $$;

create or replace function public.add_piece(p_user uuid, p_tool text, p_craft text, p_what text, p_problem text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_owner();
  if p_tool is null or p_tool not in ('lightning', 'align') then raise exception 'pick a tool'; end if;
  if p_craft is null or p_craft <> all (public.categories()) then raise exception 'pick what kind of work it was'; end if;
  if char_length(btrim(coalesce(p_what, ''))) not between 2 and 80 or char_length(btrim(coalesce(p_problem, ''))) not between 2 and 80 or p_what || p_problem ~ '[<>]' then raise exception 'say what it is and which problem it solves, in up to 80 letters each'; end if;
  update public.members set made = made || jsonb_build_object('tool', p_tool, 'craft', p_craft, 'what', btrim(p_what), 'problem', btrim(p_problem), 'url', p_tool || '/'), updated_at = now() where user_id = p_user and role = 'weaver' and jsonb_array_length(made) < 60;
  if not found then raise exception 'make this person a weaver first'; end if;
  insert into private.role_log (actor, target, action) values (auth.uid(), p_user, 'piece added');
end $$;

revoke all on function public.save_me(text, text, text[], text, text, text, text, boolean, boolean), public.save_profile(text, text, text[], text, text, text, text, boolean), public.categories(), public.set_categories(text[]) from public, anon, authenticated;
grant execute on function public.categories() to anon, authenticated;
grant execute on function public.save_profile(text, text, text[], text, text, text, text, boolean), public.set_categories(text[]) to authenticated;
