-- Two colours of your own, and tools only the owner gives.
--   * A colour is a main colour and an accent, "#14307F #F3B43F". The old names become the same pairs they always were.
--   * Which tools a person worked on is the owner's word, with an authenticator code, and every change is written down. A person sees theirs and cannot change them.
begin;
alter table public.members drop constraint members_colour_check;
update public.members set colour = coalesce((select v from (values ('gold', '#5E3A02 #FFCB66'), ('apricot', '#74300F #FFB288'), ('carnelian', '#7E1E19 #FFA596'), ('rose', '#741D44 #FFA6C8'), ('amethyst', '#4C2268 #DAB0FF'), ('lapis', '#1D2C86 #AEBFFF'), ('sky', '#12436A #98D3FF'), ('faience', '#074F59 #7BE4DF'), ('malachite', '#0A5233 #84E4B0'), ('papyrus', '#434812 #DEE57C'), ('sand', '#54412C #F1DAB4'), ('moon', '#353D45 #DDE8F1')) as old (k, v) where k = colour), colour);
alter table public.members alter column colour set default '#14307F #F3B43F';
alter table public.members add constraint members_colour_check check (colour ~ '^#[0-9A-F]{6} #[0-9A-F]{6}$');

-- [{"tool": "lightning", "did": "Designed the budget screen"}]. The list a tool must come from grows with one update of private.settings.
alter table private.settings add column tools text[] not null default '{lightning,align}';
alter table public.members add column tools jsonb not null default '[]' check (jsonb_typeof(tools) = 'array');

create function public.set_tools(p_user uuid, p_tools jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare clean jsonb := '[]'; t jsonb; did text;
begin
  perform private.require_owner();
  if p_tools is null or jsonb_typeof(p_tools) <> 'array' then raise exception 'pick a tool'; end if;
  for t in select * from jsonb_array_elements(p_tools) loop
    did := btrim(coalesce(t ->> 'did', ''));
    if coalesce(t ->> 'tool', '') <> all (select unnest(tools) from private.settings) or clean @> jsonb_build_array(jsonb_build_object('tool', t ->> 'tool')) then raise exception 'pick a tool'; end if;
    if char_length(did) > 80 or did ~ '[<>[:cntrl:]]' then raise exception 'say what they did in up to 80 letters'; end if;
    clean := clean || jsonb_build_object('tool', t ->> 'tool', 'did', did);
  end loop;
  update public.members set tools = clean, updated_at = now() where user_id = p_user and role = 'weaver' and tools <> clean;
  if not found then
    if exists (select 1 from public.members where user_id = p_user and role = 'weaver') then return; end if;
    raise exception 'make this person a weaver first';
  end if;
  insert into private.role_log (actor, target, action) values (auth.uid(), p_user, 'tools: ' || coalesce((select string_agg(x ->> 'tool', ', ') from jsonb_array_elements(clean) x), 'none'));
end $$;

create or replace function public.weavers() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'name', name, 'colour', colour, 'crafts', to_jsonb(array(select c from unnest(crafts) c where c = any (public.categories()))), 'background', background, 'words', words, 'linkedin', linkedin, 'github', github, 'tools', tools, 'made', made) order by joined_at), '[]'::jsonb)
    from public.members where listed and role = 'weaver';
$$;
create or replace function public.people(p_search text default '') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.require_owner();
  return (select coalesce(jsonb_agg(row_to_json(x)), '[]'::jsonb) from (
    select m.user_id as id, m.name, u.email, m.role, m.listed, m.colour, m.crafts, m.tools, m.made, m.joined_at from public.members m join auth.users u on u.id = m.user_id
     where strpos(lower(m.name || ' ' || coalesce(u.email, '')), lower(btrim(coalesce(p_search, '')))) > 0 order by m.joined_at desc limit 50) x);
end $$;
revoke all on function public.set_tools(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.set_tools(uuid, jsonb) to authenticated;
commit;
