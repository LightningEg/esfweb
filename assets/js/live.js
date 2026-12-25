// The weavers who chose to be shown, from their own accounts. Read fresh each time and never saved anywhere, so someone who opts out is gone at once.
export async function live() {
  const cfg = await (await fetch(new URL('../../data/accounts.json', import.meta.url))).json(); if (!cfg.open) return [];
  const r = await fetch(cfg.url + '/rest/v1/rpc/weavers', { method: 'POST', headers: { apikey: cfg.key, 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(r.status); return (await r.json()).map((p) => ({ ...p, tools: p.tools || [], made: p.made || [] }));
}
// Someone's own page.
export const page = (p) => new URL('../../weavers/?' + p.slug, import.meta.url).href;
