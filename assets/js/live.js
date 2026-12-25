// The weavers who listed themselves from their own account. Read fresh each time and never saved anywhere, so someone who opts out is gone at once.
export async function live(known) {
  try {
    const cfg = await (await fetch(new URL('../../data/accounts.json', import.meta.url))).json(); if (!cfg.open) return [];
    const r = await fetch(cfg.url + '/rest/v1/rpc/weavers', { method: 'POST', headers: { apikey: cfg.key, 'content-type': 'application/json' }, body: '{}', signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error(r.status);
    const own = new Set(known.map((p) => p.slug)); return (await r.json()).filter((p) => !own.has(p.slug)).map((p) => ({ ...p, page: false }));
  } catch (e) { console.warn('The newest weavers could not be loaded.', e); return []; }
}
