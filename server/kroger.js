// Live shelf prices from Kroger's official API. Keys stay on this machine and never reach the browser.
// Kroger's terms forbid keeping copies, so nothing here is written to disk.
import { FOOD } from '../src/data.js';
import { FIND } from './find.js';
import { pickProduct } from './match.js';

let token = null;

export function krogerApi({ KROGER_CLIENT_ID: id, KROGER_CLIENT_SECRET: secret, KROGER_API: API = 'https://api.kroger.com/v1' } = {}) {
  const ready = !!(id && secret);

  async function auth() {
    if (token && token.until > Date.now()) return token.value;
    const res = await fetch(`${API}/connect/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` },
      body: 'grant_type=client_credentials&scope=product.compact',
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error('Kroger rejected the keys in .env.local. Check them and restart the app.');
    const body = await res.json();
    token = { value: body.access_token, until: Date.now() + (body.expires_in - 60) * 1000 };
    return token.value;
  }

  async function get(path, params) {
    const res = await fetch(`${API}${path}?${new URLSearchParams(params)}`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${await auth()}` },
      signal: AbortSignal.timeout(10000),
    });
    if (res.status === 429) throw new Error('Kroger’s daily price limit is used up. Try again tomorrow.');
    if (!res.ok) throw new Error('Kroger’s price service isn’t answering right now.');
    return (await res.json()).data || [];
  }

  async function branches(zip, chain) {
    const plain = (x = '') => x.toLowerCase().replace(/[^a-z]/g, '');
    const near = await get('/locations', { 'filter.zipCode.near': zip, 'filter.radiusInMiles': 30, 'filter.limit': 100 });
    // Chain codes are inconsistent (Harris Teeter is "HART"), so the store name counts too.
    const found = near.filter((l) => `${plain(l.chain)} ${plain(l.name)}`.includes(plain(chain)) && !/fuel|pharmacy only/i.test(l.name));
    return found.slice(0, 8).map((l) => ({ id: l.locationId, name: l.name, address: `${l.address.addressLine1}, ${l.address.city}` }));
  }

  async function prices(location) {
    const foods = Object.values(FOOD), out = {};
    let failed = 0, reason;
    // Six at a time: quick without hammering the service.
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let f = foods.pop(); f; f = foods.pop()) {
        try {
          const hit = pickProduct(f, await get('/products', { 'filter.term': FIND[f.id].term, 'filter.locationId': location, 'filter.fulfillment': 'ais', 'filter.limit': 30 }));
          if (hit) out[f.id] = hit;
        } catch (e) { failed++; reason = e; }
      }
    }));
    if (failed && !Object.keys(out).length) throw reason;
    return out;
  }

  // Connect-style middleware for Vite's dev and preview servers.
  return async (req, res, next) => {
    const url = new URL(req.url, 'http://x');
    if (!url.pathname.startsWith('/api/')) return next();
    const send = (code, body) => {
      res.statusCode = code;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify(body));
    };
    try {
      const q = Object.fromEntries(url.searchParams);
      if (url.pathname === '/api/status') return send(200, { live: ready });
      if (!ready) return send(503, { error: 'Live prices need Kroger keys. See README.md.' });
      if (url.pathname === '/api/branches') {
        if (!/^\d{5}$/.test(q.zip || '') || !/^[A-Z' &]{2,30}$/i.test(q.chain || '')) return send(400, { error: 'Enter a 5-digit ZIP code.' });
        return send(200, await branches(q.zip, q.chain));
      }
      if (url.pathname === '/api/prices') {
        if (!/^\w{8}$/.test(q.location || '')) return send(400, { error: 'Pick a store first.' });
        return send(200, await prices(q.location));
      }
      send(404, { error: 'Not found' });
    } catch (e) {
      console.error('[live prices]', e.message);
      send(502, { error: e.name === 'TimeoutError' || e.cause ? 'Couldn’t reach Kroger. Check your connection.' : e.message });
    }
  };
}
