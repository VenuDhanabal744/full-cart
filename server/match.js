import { FIND } from './find.js';

// Turns Kroger search results into one shelf price per ingredient, or null when nothing is a safe match.

// Package size as { oz } or { ct }. Fluid ounces count as ounces.
export function parseSize(text = '') {
  const t = text.toLowerCase().replace(/half gallon|half gal/, '64 oz').replace(/half pound/, '8 oz').replace(/dozen/, '12 ct');
  const num = (s) => (s.includes('/') ? s.split('/').reduce((a, b) => a / b) : +s);
  const m = (unit) => t.match(new RegExp(`(\\d+/\\d+|\\d*\\.?\\d+)\\s*-?\\s*(?:${unit})\\b`));
  const size = {};
  const count = m('ct|count|pack|pk|slices'), gal = m('gal|gallon'), lb = m('lb|lbs|pound'), oz = m('(?:fl )?oz|ounces?');
  if (gal) size.oz = num(gal[1]) * 128;
  else if (lb) size.oz = num(lb[1]) * 16;
  else if (oz) size.oz = num(oz[1]);
  if (count) size.ct = num(count[1]);
  if (/\b(each|ea|head|bunch)\b/.test(t) && !size.ct) size.ct = 1;
  return size;
}

const NEVER = /\b(baby food|toddler|pet|dog|cat|seasoning mix|flavored|candy|soup|dip|kit|meal|dinner|entree|snack)\b/i;

export function pickProduct(food, products) {
  const { want, avoid, oz } = FIND[food.id];
  const base = parseSize(food.pack);
  if (oz) base.oz = oz;
  if (food.pack === 'each') base.ct = 1;
  let best = null;
  for (const p of products) {
    const name = p.description || '';
    if (!want.test(name) || avoid?.test(name) || NEVER.test(name)) continue;
    for (const item of p.items || []) {
      const { regular, promo } = item.price || {};
      const price = promo > 0 ? promo : regular;
      if (!(price > 0)) continue;
      const size = parseSize(item.soldBy === 'WEIGHT' && !/\d/.test(item.size || '') ? '1 lb' : item.size);
      const ratio = base.oz && size.oz ? size.oz / base.oz : base.ct && size.ct ? size.ct / base.ct : 0;
      if (ratio < 0.3 || ratio > 3.2) continue; // odd sizes are usually the wrong product
      const each = price / ratio;
      if (!best || each < best.each) best = { each, price, per: food.per * ratio, pack: item.size, name, sale: promo > 0 && promo < regular };
    }
  }
  if (!best) return null;
  const { each, ...hit } = best;
  return hit;
}
