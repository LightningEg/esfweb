-- Egyptian Social Fabric: a weaver's own page, opened by the owner.
-- Run once in the SQL editor of the project that already holds Lightning's accounts, so one account works on both sites.
-- It uses that project's own rules: public.is_admin(), private.require_mfa_admin() and the append-only public.audit_log.
--   * Someone with an account asks to join. Nothing about them is public.
--   * The owner opens them. Only then can they fill in their name, colour, what they do, their background and their LinkedIn.
--   * They show on the wall when they switch themselves on and have at least one piece. Only the owner adds pieces.
--   * Nobody reads or writes the table directly. Everything goes through the functions below.
begin;

create table public.esf_weavers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'waiting' check (status in ('waiting', 'open', 'closed')),
  shown boolean not null default false,
  slug text unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name text not null check (char_length(btrim(name)) between 2 and 40 and name !~ '[<>@|[:cntrl:]]'),
  colour text not null default 'gold' check (colour in ('gold', 'apricot', 'carnelian', 'rose', 'amethyst', 'lapis', 'sky', 'faience', 'malachite', 'papyrus', 'sand', 'moon')),
  crafts text[] not null default '{}' check (crafts <@ array['Code', 'Design', 'Arabic', 'Testing', 'Money', 'Writing'] and cardinality(crafts) <= 3),
  background text not null default '' check (char_length(background) <= 160),
  words text not null default '' check (char_length(words) <= 400),
  linkedin text not null default '' check (linkedin = '' or (linkedin ~ '^https://([a-z]{2,3}\.)?linkedin\.com/in/[^/?#[:space:]"<>]+/?$' and char_length(linkedin) <= 200)),
  github text not null default '' check (github ~ '^[A-Za-z0-9-]{0,39}$'),
  open_to_work boolean not null default false,
  made jsonb not null default '[]' check (jsonb_typeof(made) = 'array'),
  note text not null default '' check (char_length(note) <= 400),
  asked_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.esf_weavers is 'People on the Egyptian Social Fabric wall. Read and written only through the esf_ functions.';
alter table public.esf_weavers enable row level security;
revoke all on public.esf_weavers from public, anon, authenticated;

-- What the site shows: open, switched on, and with something made. No email, no note, no account id.
create function public.esf_wall() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'name', name, 'github', github, 'linkedin', linkedin, 'colour', colour, 'crafts', to_jsonb(crafts), 'background', background, 'words', words, 'post', '', 'openToWork', open_to_work, 'made', made) order by asked_at), '[]'::jsonb)
    from public.esf_weavers where status = 'open' and shown and slug is not null and cardinality(crafts) > 0 and jsonb_array_length(made) > 0;
$$;

-- Your own row, and whether you are the owner.
create function public.esf_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('owner', public.is_admin(), 'me', (select to_jsonb(w) - 'user_id' from public.esf_weavers w where w.user_id = auth.uid()));
$$;

create function public.esf_ask(p_name text, p_note text, p_colour text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sign in first' using errcode = '42501'; end if;
  insert into public.esf_weavers (user_id, name, note, colour) values (auth.uid(), btrim(coalesce(p_name, '')), btrim(coalesce(p_note, '')), coalesce(p_colour, 'gold')) on conflict (user_id) do nothing;
  return public.esf_me();
end $$;

-- Your own details, once the owner has opened your page. Your address is made from your name the first time and then stays.
create function public.esf_save(p_name text, p_colour text, p_crafts text[], p_background text, p_words text, p_linkedin text, p_github text, p_open_to_work boolean, p_shown boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare w public.esf_weavers; base text; s text; n integer := 1;
begin
  select * into w from public.esf_weavers where user_id = auth.uid() for update;
  if not found or w.status <> 'open' then raise exception 'this page is not open yet' using errcode = '42501'; end if;
  if coalesce(p_shown, false) and cardinality(coalesce(p_crafts, '{}')) = 0 then raise exception 'pick what you do first'; end if;
  s := w.slug;
  if s is null then
    base := btrim(left(regexp_replace(lower(btrim(p_name)), '[^a-z0-9]+', '-', 'g'), 34), '-');
    if char_length(base) < 2 then base := 'weaver'; end if;
    perform pg_advisory_xact_lock(hashtext('esf_slug')); s := base;
    while s in ('ar', 'me') or exists (select 1 from public.esf_weavers where slug = s) loop n := n + 1; s := base || '-' || n; end loop;
  end if;
  update public.esf_weavers set slug = s, name = btrim(p_name), colour = coalesce(p_colour, 'gold'), crafts = coalesce(p_crafts, '{}'), background = btrim(coalesce(p_background, '')), words = btrim(coalesce(p_words, '')), linkedin = btrim(coalesce(p_linkedin, '')), github = btrim(coalesce(p_github, '')), open_to_work = coalesce(p_open_to_work, false), shown = coalesce(p_shown, false), updated_at = now() where user_id = auth.uid();
  return public.esf_me();
end $$;

-- Everything below is the owner's, with their authenticator code.
create function public.esf_people() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_mfa_admin();
  return (select coalesce(jsonb_agg(to_jsonb(w) || jsonb_build_object('email', u.email) order by (w.status = 'waiting') desc, w.asked_at desc), '[]'::jsonb) from public.esf_weavers w join auth.users u on u.id = w.user_id);
end $$;

create function public.esf_decide(p_user uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_mfa_admin();
  if p_status is null or p_status not in ('open', 'closed') then raise exception 'open or closed'; end if;
  update public.esf_weavers set status = p_status, updated_at = now() where user_id = p_user;
  if not found then raise exception 'no such person'; end if;
  insert into public.audit_log (actor, action, target_type, target_id) values (auth.uid(), 'esf.' || p_status, 'esf_weaver', p_user::text);
end $$;

create function public.esf_add_piece(p_user uuid, p_tool text, p_craft text, p_what text, p_problem text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_mfa_admin();
  if p_tool is null or p_tool not in ('lightning', 'align') then raise exception 'pick a tool'; end if;
  if p_craft is null or not p_craft = any (array['Code', 'Design', 'Arabic', 'Testing', 'Money', 'Writing']) then raise exception 'pick what kind of work it was'; end if;
  if char_length(btrim(coalesce(p_what, ''))) not between 2 and 80 or char_length(btrim(coalesce(p_problem, ''))) not between 2 and 80 or p_what || p_problem ~ '[<>]' then raise exception 'say what it is and which problem it solves, in up to 80 letters each'; end if;
  update public.esf_weavers set made = made || jsonb_build_object('tool', p_tool, 'craft', p_craft, 'what', btrim(p_what), 'problem', btrim(p_problem), 'url', p_tool || '/'), updated_at = now() where user_id = p_user and status = 'open' and jsonb_array_length(made) < 60;
  if not found then raise exception 'open this person first'; end if;
  insert into public.audit_log (actor, action, target_type, target_id, detail) values (auth.uid(), 'esf.piece', 'esf_weaver', p_user::text, jsonb_build_object('what', btrim(p_what)));
end $$;

revoke all on function public.esf_wall(), public.esf_me(), public.esf_ask(text, text, text), public.esf_save(text, text, text[], text, text, text, text, boolean, boolean), public.esf_people(), public.esf_decide(uuid, text), public.esf_add_piece(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.esf_wall() to anon, authenticated;
grant execute on function public.esf_me(), public.esf_ask(text, text, text), public.esf_save(text, text, text[], text, text, text, text, boolean, boolean), public.esf_people(), public.esf_decide(uuid, text), public.esf_add_piece(uuid, text, text, text, text) to authenticated;
commit;
