-- Egyptian Social Fabric: accounts. For ESF's own Supabase project, never Lightning's.
--   * Anyone who signs in is a member. Nothing about a member is public.
--   * Only the owner, with an authenticator code, turns a member into a weaver or back.
--   * A weaver is hidden until they list themselves, and disappears the moment they stop or stop being a weaver.
--   * Deleting your account is its own file, 20261225170000_leave.sql.
--   * Nobody reads or writes a table directly. Everything goes through the functions at the end of this file.
begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'weaver')),
  listed boolean not null default false,
  slug text unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name text not null default '' check (name = '' or (char_length(name) between 2 and 40 and name = btrim(name) and name !~ '[<>@|[:cntrl:]\u202A-\u202E\u2066-\u2069]')),
  colour text not null default 'gold' check (colour in ('gold', 'apricot', 'carnelian', 'rose', 'amethyst', 'lapis', 'sky', 'faience', 'malachite', 'papyrus', 'sand', 'moon')),
  crafts text[] not null default '{}' check (crafts <@ array['Code', 'Design', 'Arabic', 'Testing', 'Money', 'Writing'] and cardinality(crafts) <= 3),
  background text not null default '' check (char_length(background) <= 160),
  words text not null default '' check (char_length(words) <= 400),
  linkedin text not null default '' check (linkedin = '' or (linkedin ~ '^https://([a-z]{2,3}\.)?linkedin\.com/in/[^/?#[:space:]"<>]+/?$' and char_length(linkedin) <= 200)),
  github text not null default '' check (github ~ '^[A-Za-z0-9-]{0,39}$'),
  open_to_work boolean not null default false,
  made jsonb not null default '[]' check (jsonb_typeof(made) = 'array'),
  joined_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Whatever a function does wrong, a member can never be listed.
  constraint only_weavers_are_listed check (not listed or (role = 'weaver' and name <> '' and slug is not null and cardinality(crafts) > 0))
);
comment on table public.members is 'Everyone with an ESF account. Read and written only through the functions, never directly.';
create index members_joined on public.members (joined_at desc);

-- Who may promote people. Rows are added by hand in SQL, never by the site. "restrict" stops the owner deleting their own account by accident.
create table private.owners (user_id uuid primary key references auth.users (id) on delete restrict);
create table private.role_log (id bigint generated always as identity primary key, at timestamptz not null default now(), actor uuid not null, target uuid not null, action text not null);

alter table public.members enable row level security;
alter table private.owners enable row level security;
alter table private.role_log enable row level security;
revoke all on public.members, private.owners, private.role_log from public, anon, authenticated;

create function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.owners where user_id = auth.uid());
$$;
create function private.require_owner() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_owner() or coalesce(auth.jwt() ->> 'aal', '') <> 'aal2' then raise exception 'owner with an authenticator code only' using errcode = '42501'; end if;
end $$;

-- For everyone: the weavers who listed themselves. No email, no account id.
create function public.weavers() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'name', name, 'colour', colour, 'crafts', to_jsonb(crafts), 'background', background, 'words', words, 'linkedin', linkedin, 'github', github, 'openToWork', open_to_work, 'made', made) order by joined_at), '[]'::jsonb)
    from public.members where listed and role = 'weaver';
$$;

-- Your own account. The first call after signing in makes you a member.
create function public.me() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  insert into public.members (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  return (select to_jsonb(m) - 'user_id' || jsonb_build_object('owner', private.is_owner()) from public.members m where m.user_id = auth.uid());
end $$;

-- Change your own details. Anything left out stays as it is. A member has a name, a colour and what they do; the rest is a weaver's.
create function public.save_me(p_name text default null, p_colour text default null, p_crafts text[] default null, p_background text default null, p_words text default null, p_linkedin text default null, p_github text default null, p_open_to_work boolean default null, p_listed boolean default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare m public.members; base text; n integer := 1;
begin
  perform public.me();
  select * into m from public.members where user_id = auth.uid() for update;
  -- Someone who stopped being a weaver can still empty these.
  if m.role <> 'weaver' and (concat(p_background, p_words, p_linkedin, p_github) <> '' or coalesce(p_open_to_work, false) or coalesce(p_listed, false)) then raise exception 'weavers only' using errcode = '42501'; end if;
  m.name := btrim(coalesce(p_name, m.name)); m.colour := coalesce(p_colour, m.colour); m.crafts := coalesce(p_crafts, m.crafts);
  m.background := btrim(coalesce(p_background, m.background)); m.words := btrim(coalesce(p_words, m.words));
  m.linkedin := btrim(coalesce(p_linkedin, m.linkedin)); m.github := btrim(coalesce(p_github, m.github));
  m.open_to_work := coalesce(p_open_to_work, m.open_to_work); m.listed := coalesce(p_listed, m.listed);
  if m.listed and m.name = '' then raise exception 'add your name first'; end if;
  if m.listed and cardinality(m.crafts) = 0 then raise exception 'pick what you do first'; end if;
  -- The page address is made from the name the first time someone lists themselves, then stays.
  if m.listed and m.slug is null then
    base := btrim(left(regexp_replace(lower(m.name), '[^a-z0-9]+', '-', 'g'), 34), '-');
    if char_length(base) < 2 then base := 'weaver'; end if;
    perform pg_advisory_xact_lock(hashtext('slug')); m.slug := base;
    while m.slug in ('ar', 'me') or (m.slug = 'elfekimuhammed' and not private.is_owner()) or exists (select 1 from public.members where slug = m.slug) loop n := n + 1; m.slug := base || '-' || n; end loop;
  end if;
  update public.members set name = m.name, colour = m.colour, crafts = m.crafts, background = m.background, words = m.words, linkedin = m.linkedin, github = m.github, open_to_work = m.open_to_work, listed = m.listed, slug = m.slug, updated_at = now() where user_id = auth.uid();
  return public.me();
end $$;

-- Everything below is the owner's, with an authenticator code.
create function public.people(p_search text default '') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_owner();
  return (select coalesce(jsonb_agg(row_to_json(x)), '[]'::jsonb) from (
    select m.user_id as id, m.name, u.email, m.role, m.listed, m.colour, m.crafts, m.made, m.joined_at from public.members m join auth.users u on u.id = m.user_id
     where strpos(lower(m.name || ' ' || coalesce(u.email, '')), lower(btrim(coalesce(p_search, '')))) > 0 order by m.joined_at desc limit 50) x);
end $$;

-- A new weaver starts hidden. Someone who stops being one is taken off at once, and stays hidden if they come back.
create function public.set_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare was text;
begin
  perform private.require_owner();
  if p_role is null or p_role not in ('member', 'weaver') then raise exception 'member or weaver'; end if;
  select role into was from public.members where user_id = p_user for update;
  if not found then raise exception 'no such person'; end if;
  if was = p_role then return; end if;
  update public.members set role = p_role, listed = false, updated_at = now() where user_id = p_user;
  insert into private.role_log (actor, target, action) values (auth.uid(), p_user, p_role);
end $$;

-- What a weaver solved, in the shape data/weavers.json uses.
create function public.add_piece(p_user uuid, p_tool text, p_craft text, p_what text, p_problem text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_owner();
  if p_tool is null or p_tool not in ('lightning', 'align') then raise exception 'pick a tool'; end if;
  if p_craft is null or p_craft <> all (array['Code', 'Design', 'Arabic', 'Testing', 'Money', 'Writing']) then raise exception 'pick what kind of work it was'; end if;
  if char_length(btrim(coalesce(p_what, ''))) not between 2 and 80 or char_length(btrim(coalesce(p_problem, ''))) not between 2 and 80 or p_what || p_problem ~ '[<>]' then raise exception 'say what it is and which problem it solves, in up to 80 letters each'; end if;
  update public.members set made = made || jsonb_build_object('tool', p_tool, 'craft', p_craft, 'what', btrim(p_what), 'problem', btrim(p_problem), 'url', p_tool || '/'), updated_at = now() where user_id = p_user and role = 'weaver' and jsonb_array_length(made) < 60;
  if not found then raise exception 'make this person a weaver first'; end if;
  insert into private.role_log (actor, target, action) values (auth.uid(), p_user, 'piece added');
end $$;

create function public.remove_piece(p_user uuid, p_index integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_owner();
  update public.members set made = made - p_index, updated_at = now() where user_id = p_user and p_index >= 0 and p_index < jsonb_array_length(made);
  if not found then raise exception 'no such piece'; end if;
  insert into private.role_log (actor, target, action) values (auth.uid(), p_user, 'piece removed');
end $$;

revoke all on all functions in schema public, private from public, anon, authenticated;
grant execute on function public.weavers() to anon, authenticated;
grant execute on function public.me(), public.save_me(text, text, text[], text, text, text, text, boolean, boolean), public.people(text), public.set_role(uuid, text), public.add_piece(uuid, text, text, text, text), public.remove_piece(uuid, integer) to authenticated;
commit;
