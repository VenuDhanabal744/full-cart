import { STORES, DAYS, MEALS, PREFS, FOOD, RECIPES, AISLES, CLUB, keeps } from './data.js';

export const CUSHION = 0.05; // held back for tax and price drift
const CERTIFIED = 1.3; // halal and kosher certified meat costs roughly 30% more
const PREF = Object.fromEntries(PREFS.flatMap((g) => g.items).map((p) => [p.id, p]));
export const prefName = (id) => PREF[id].name;

const SLOT = { Breakfast: 'b', Lunch: 'l', Dinner: 'd', Coffee: 'c', Snack: 's', Shake: 'p' };
const slotOf = (meal) => SLOT[meal];
export const isExtra = (m) => 'csp'.includes(slotOf(m.meal));
const HAVE = { powder: ['whey', 'pea'], coffee: ['coffee'] }; // things you can say you already own
const PORTIONS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const MOST_SNACKS = 4;
// What makes two dishes feel alike even under different names.
export const STYLE = new Set(['curry', 'chili', 'pasta', 'gfpasta', 'macaroni', 'noodles', 'eggnoodles', 'redcurry', 'baguette', 'puffpastry', 'piecrust', 'eggplant', 'gnocchi', 'rice', 'couscous', 'tortilla', 'corntort', 'pita', 'bun', 'bread', 'oats', 'pesto', 'marinara', 'gochujang', 'miso', 'tahini', 'cocomilk']);
export const proteinGoal = (s) => (s.shakes === 'auto' ? Math.round((s.weight / 2.2046) * s.active / 5) * 5 : 0);

// Returns the recipe fitted to these answers (stand-ins applied, toppings dropped), or null if it cannot fit.
// A slightly smaller helping is tried when the usual one breaks a rule.
export const fit = (recipe, s) => fitAt(recipe, s, 1) || (recipe.sourced ? fitAt(recipe, s, 0.75) : null);
function fitAt(recipe, { prefs, tools, dislikes }, size) {
  const method = Object.keys(recipe.how).find((m) => !m || m.split('+').every((t) => tools.includes(t)));
  if (method === undefined) return null;

  const banned = new Set([...dislikes, ...prefs.flatMap((p) => PREF[p].ban || [])]);
  if (recipe.also?.some((t) => banned.has(t))) return null; // the original steps mention it, even though the ingredient list doesn't
  const allowed = (f) => !banned.has(f.id) && ![...f.tags].some((t) => banned.has(t));
  const resolve = () => {
    const items = [];
    for (const { id, amt, opt, said } of recipe.ings) {
      let f = FOOD[id];
      while (f && !allowed(f)) f = FOOD[f.swap];
      if (f) items.push({ ...f, amt: amt * size, said, ...(f.id !== id && { instead: FOOD[id].name }) });
      else if (!opt) return null;
    }
    return items;
  };
  let items = resolve();
  const has = (tag) => items?.some((i) => i.tags.has(tag));
  if (prefs.includes('kosher') && has('meat')) {
    if (has('fish')) return null;
    if (has('dairy')) { banned.add('dairy'); items = resolve(); }
  }
  if (!items) return null;

  const add = (list) => { const n = {}; for (const i of list) for (const k in i.nutrition) n[k] = (n[k] || 0) + i.nutrition[k] * i.amt; return n; };
  const nutrition = add(items);
  // Published numbers win over adding up ingredients. Stand-ins and dropped toppings shift them by the difference they make.
  if (recipe.facts) {
    const asWritten = add(recipe.ings.map(({ id, amt }) => ({ ...FOOD[id], amt: amt * size })));
    for (const k in nutrition) if (recipe.facts[k] != null) nutrition[k] = Math.max(0, recipe.facts[k] * size + nutrition[k] - asWritten[k]);
  }
  const passes = (portion) => {
    const n = Object.fromEntries(Object.entries(nutrition).map(([k, v]) => [k, v * portion]));
    return prefs.every((p) => !PREF[p].ok || PREF[p].ok(n, recipe, items));
  };
  if (!passes(1)) return null;
  // The smallest and largest helping that still follows every rule.
  const lo = passes(PORTIONS[0]) ? PORTIONS[0] : 1;
  const tooBig = PORTIONS.findIndex((p) => p > 1 && !passes(p));
  return { ...recipe, size, items, nutrition, method, lo, hi: tooBig < 0 ? 2 : PORTIONS[tooBig - 1] };
}

// Every dish served at a meal comes through here, so this is what keeps breakfast off the dinner table.
export function poolFor(s, slot) {
  const from = (kinds) => RECIPES.filter((r) => kinds.includes(r.slot)).map((r) => fit(r, s)).filter(Boolean);
  if (slot !== 'l' && slot !== 'd') return from(slot);
  const proper = from(slot + 'm');
  // Strict food rules or no tools can leave almost nothing. Then lunch and dinner share dishes, but never with breakfast.
  return proper.length < 3 ? from('lmd') : proper;
}
export const belongs = (m, s) => poolFor(s, slotOf(m.meal)).some((r) => r.id === m.recipe.id);
// Everything to fill, in the order you would eat it. Spare ones are only used when a day comes up short.
export function slots(s) {
  const some = (slot, n) => (n && poolFor(s, slot).length ? n : 0);
  const coffees = some('c', s.coffee || 0), snacks = some('s', s.snacks || 0);
  const shakes = some('p', s.shakes === 'auto' ? 2 : +s.shakes || 0);
  const day = [];
  const put = (meal, n = 1, spare = false) => { for (let i = 0; i < n; i++) day.push(spare ? { meal, spare } : { meal }); };
  const eat = (meal) => { if (s.full || s.meals.includes(meal)) put(meal); };
  eat('Breakfast');
  put('Coffee', coffees);
  eat('Lunch');
  put('Snack', snacks);
  if (s.full && snacks) put('Snack', MOST_SNACKS - snacks, true);
  put('Shake', shakes, s.shakes === 'auto');
  eat('Dinner');
  return DAYS.filter((d) => s.days.includes(d)).flatMap((d) => day.map((x) => ({ day: d, ...x })));
}

// How many helpings of each thing one day needs to reach the calorie and protein goals.
function portionsFor(day, s) {
  const p = day.map((m) => (m.spare ? 0 : 1));
  const total = (k) => day.reduce((t, m, i) => t + m.recipe.nutrition[k] * p[i], 0);
  const fill = () => {
    if (!s.full) return;
    day.forEach((m, i) => { if (!isExtra(m)) p[i] = 1; else if (m.meal === 'Snack' && m.spare) p[i] = 0; });
    let left = s.kcal - total('kcal');
    for (;;) {
      const step = left > 0 ? 0.25 : -0.25;
      let best = -1;
      day.forEach((m, i) => {
        const { lo, hi, nutrition } = m.recipe, next = p[i] + step;
        if (isExtra(m) || next < lo || next > hi || Math.abs(left - step * nutrition.kcal) >= Math.abs(left)) return;
        if (best < 0 || (p[i] - p[best]) * step < 0) best = i; // even helpings out across the day
      });
      if (best < 0) break;
      p[best] += step;
      left -= step * day[best].recipe.nutrition.kcal;
    }
    day.forEach((m, i) => { const { kcal } = m.recipe.nutrition; if (m.spare && m.meal === 'Snack' && left > kcal / 2) { p[i] = 1; left -= kcal; } });
  };
  fill();
  const goal = proteinGoal(s);
  day.forEach((m, i) => { if (m.spare && m.meal === 'Shake' && total('protein') < goal) { p[i] = 1; fill(); } });
  return p;
}
const byDay = (list) => { const g = {}; list.forEach((m, i) => { (g[m.day] ||= []).push(i); }); return Object.values(g); };
export function serve(meals, s) {
  const out = [...meals];
  for (const day of byDay(meals)) portionsFor(day.map((i) => meals[i]), s).forEach((portion, k) => { out[day[k]] = { ...meals[day[k]], portion }; });
  return out;
}
export const dayTotal = (meals, day, k) => meals.reduce((t, m) => t + (m.day === day ? m.recipe.nutrition[k] * m.portion : 0), 0);
// True when every day gets within 10% of the calorie target.
export const fillsDays = (meals, s) => !s.full || s.days.every((d) => dayTotal(meals, d, 'kcal') >= s.kcal * 0.9);

function shelf(s) {
  const store = STORES.find((x) => x.id === s.store);
  const certified = s.prefs.includes('halal') || s.prefs.includes('kosher');
  const owned = new Set((s.have || []).flatMap((x) => HAVE[x]));
  return (f) => {
    if (owned.has(f.id)) return { per: Infinity, price: 0, units: 1, owned: true };
    // Real prices win: your own corrections, then the store's live ones. Live meat isn't certified, so halal and kosher keep the estimate.
    const real = s.prices?.[f.id];
    if (real && (real.mine || !(certified && f.tags.has('meat')))) return { units: 1, ...real };
    const extra = certified && f.tags.has('meat') ? CERTIFIED : 1, club = store.bulk && CLUB[f.id];
    if (club) return { per: club.per, price: Math.round(club.price * extra * 100) / 100, units: 1, pack: club.pack, club: true };
    return {
      // Without a known club pack, assume roughly a triple pack at about a quarter off.
      per: f.per * (store.bulk ? 3 : 1),
      price: Math.round(f.price * store.level * (store.bulk ? 2.25 : 1) * extra * 100) / 100,
      units: store.bulk ? 3 : 1,
      pack: f.pack,
    };
  };
}
const packs = (need, per) => Math.max(0, Math.ceil(need / per - 1e-6));

// --- what is already at home. s.pantry: { food id: { amt, by } }, by being the last day it should still be good.
const dayFrom = (date, n) => { const d = new Date(date); d.setDate(d.getDate() + n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-'); };
export const freshUntil = (id, today = new Date()) => dayFrom(today, keeps(id));
export const isOld = (item, today = new Date()) => item.by < dayFrom(today, 0);
export const noon = (day) => new Date(`${day}T12:00`);
// Amount at home that is still good. Anything past its day is never counted on for a meal.
// s.since is the day the week was planned, so the list doesn't shift when something expires halfway through.
// shortcut: checks that food is good when the week starts, not on the day it is cooked; the list shows the date. Plan by day if that isn't enough.
export const atHome = (s, id) => { const p = s.pantry?.[id]; return p && !isOld(p, s.since ? noon(s.since) : new Date()) ? p.amt : 0; };

// --- the week tracker. What is at home changes twice: food goes in when you buy it and comes out when you cook it.
// A sliver under 2% of a pack is a rounding crumb, not food.
const put = (pantry, id, amt, by) => { const { [id]: _, ...rest } = pantry; return amt > FOOD[id].per * 0.02 ? { ...rest, [id]: { amt: +amt.toFixed(3), by } } : rest; };
// line: a row of the grocery list. Shelf life runs from the day you shopped.
export function buy(s, line, shopped = new Date()) {
  const amt = line.qty * line.at.per, was = s.pantry[line.id] || null, before = s.bought[line.id];
  return {
    // Old and new get mixed on the shelf, so go by the new pack, which is most of it.
    pantry: put(s.pantry, line.id, atHome(s, line.id) + amt, freshUntil(line.id, shopped)),
    bought: { ...s.bought, [line.id]: { amt: amt + (before?.amt || 0), qty: line.qty * line.at.units + (before?.qty || 0), pack: line.at.pack, cost: line.cost + (before?.cost || 0), by: before ? before.by : was?.by } },
  };
}
export function unbuy(s, id) {
  const { [id]: b, ...bought } = s.bought, now = s.pantry[id];
  return { bought, pantry: now ? put(s.pantry, id, now.amt - b.amt, b.by || now.by) : s.pantry };
}
// Marks meal i as made and takes its food out. You can't cook food you don't have, so anything it still needed counts as bought.
export function cook(s, meals, i, shopped) {
  const uses = needs([meals[i]], s), auto = [], used = {};
  for (const line of cartFor(meals, s).lines) if (uses.has(line.id) && atHome(s, line.id) < uses.get(line.id) - 1e-6) { s = { ...s, ...buy(s, line, shopped) }; auto.push(line.id); }
  let { pantry } = s;
  for (const [id, amt] of uses) if (pantry[id]) { used[id] = { amt: Math.min(amt, pantry[id].amt), by: pantry[id].by }; pantry = put(pantry, id, pantry[id].amt - amt, pantry[id].by); }
  return { pantry, bought: s.bought, made: { ...s.made, [i]: { used, auto } } };
}
export function uncook(s, i) {
  const { [i]: m, ...made } = s.made;
  let { pantry, bought } = s;
  for (const [id, { amt, by }] of Object.entries(m.used)) pantry = put(pantry, id, (pantry[id]?.amt || 0) + amt, pantry[id]?.by || by);
  for (const id of m.auto) if (bought[id]) ({ pantry, bought } = unbuy({ pantry, bought }, id));
  return { pantry, bought, made };
}
// Start fresh: nothing at home, so nothing ticked off either. Dishes already made stay made, but undoing one brings no food back.
export const emptyKitchen = (s) => ({ pantry: {}, bought: {}, made: Object.fromEntries(Object.keys(s.made).map((i) => [i, { used: {}, auto: [] }])) });
export const spent = (s) => Object.values(s.bought || {}).reduce((t, b) => t + b.cost, 0) * (1 + CUSHION);

// How much of each food these meals still take. Meals already made have had theirs.
function needs(meals, s) {
  const need = new Map();
  for (const m of meals) if (!m.made && m.portion !== 0) for (const i of m.recipe.items) need.set(i.id, (need.get(i.id) || 0) + i.amt * (m.portion ?? 1) * s.people);
  return need;
}

// The grocery list: whole packs only, because that is what you pay for.
export function cartFor(meals, s) {
  const onShelf = shelf(s);
  const all = [...needs(meals, s)].map(([id, amt]) => {
    const at = onShelf(FOOD[id]), have = atHome(s, id);
    const qty = packs(amt - have, at.per);
    return { ...FOOD[id], amt, have, qty, at, cost: qty * at.price, over: have + qty * at.per - amt };
  }).filter((l) => !l.at.owned);
  const lines = all.filter((l) => l.qty).sort((a, b) => AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle) || a.name.localeCompare(b.name));
  const subtotal = lines.reduce((t, l) => t + l.cost, 0);
  const cushion = subtotal * CUSHION;
  // home: needed this week but already in the kitchen.
  return { lines, home: all.filter((l) => !l.qty), subtotal, cushion, total: subtotal + cushion };
}

// What the food at home would cost to buy again.
function stockValue(s) {
  const onShelf = shelf(s);
  return Object.keys(s.pantry || {}).reduce((t, id) => { const at = FOOD[id] && onShelf(FOOD[id]); return t + (at?.price ? atHome(s, id) / at.per * at.price : 0); }, 0);
}
// 0 to 1: the more there is at home, the more a week should live off it. Without this, any cost under budget looks equally good and leftovers pile up.
const thriftOf = (s) => Math.min(1, stockValue(s) / s.budget);

// Simulated annealing over which recipe fills each slot. variety = 0 looks only for the cheapest week.
// start: recipes to begin from. avoid: ids of recipes just seen, used again only when little else fits.
function search(list, pools, s, variety, random, { start, avoid = [] } = {}) {
  const onShelf = shelf(s);
  const ids = Object.keys(FOOD);
  const at = Object.fromEntries(ids.map((id, i) => [id, i]));
  const info = ids.map((id) => onShelf(FOOD[id]));
  const have = ids.map((id) => atHome(s, id));
  // Food that spoils within two weeks is worth twice as much used up as food that keeps.
  const soon = dayFrom(new Date(), 14), save = ids.map((id, i) => (have[i] ? (FOOD[id].price / FOOD[id].per) * (s.pantry[id].by <= soon ? 2 : 1) : 0));
  const stock = stockValue(s), thrift = thriftOf(s) * 120;
  const small = new Set(RECIPES.filter((r) => 'csp'.includes(r.slot)).map((r) => r.id));
  const spicy = s.prefs.includes('spicy');
  // A fresh taste for each search, so equally good weeks don't always settle on the same dishes.
  const mood = Object.fromEntries(RECIPES.map((r) => [r.id, random() * 9 + (avoid.includes(r.id) ? 9 : 0)]));
  const need = new Float64Array(ids.length);
  const groups = byDay(list), dayOf = list.map((_, i) => groups.findIndex((g) => g.includes(i)));
  const goal = proteinGoal(s);
  const portions = list.map(() => 1), misses = groups.map(() => 0);
  const planDay = (d, picks) => {
    const day = groups[d].map((i) => ({ ...list[i], recipe: picks[i] }));
    const p = portionsFor(day, s);
    const total = (k) => day.reduce((t, m, i) => t + m.recipe.nutrition[k] * p[i], 0);
    groups[d].forEach((i, k) => { portions[i] = p[k]; });
    misses[d] = (s.full ? Math.max(0, Math.abs(1 - total('kcal') / s.kcal) - 0.04) * 150 : 0) + (goal ? Math.max(0, 1 - total('protein') / goal) * 25 : 0);
  };
  const score = (picks) => {
    need.fill(0);
    const times = {}, mains = {}, styles = {};
    let fun = 0, extras = 0;
    const missed = misses.reduce((a, b) => a + b, 0);
    picks.forEach((r, i) => {
      if (!portions[i]) return;
      for (const it of r.items) need[at[it.id]] += it.amt * portions[i] * s.people;
      if (isExtra(list[i])) { times[r.id] = (times[r.id] || 0) + 1; extras += times[r.id] - 1; fun += mood[r.id] / 5; return; }
      times[r.id] = (times[r.id] || 0) + 1;
      fun += mood[r.id];
      mains[r.items[0].id] = (mains[r.items[0].id] || 0) + 1;
      for (const it of r.items) if (STYLE.has(it.id)) styles[it.id] = (styles[it.id] || 0) + 1;
      if (i && picks[i - 1].id === r.id) fun += 6;
      if (spicy && !r.flags.includes('h')) fun += 3;
    });
    fun += extras * 0.8;
    for (const k in times) if (!small.has(k)) fun += 12 * (times[k] - 1) ** 1.5;
    for (const k in mains) fun += 1.5 * (mains[k] - 1);
    for (const k in styles) fun += 4 * (styles[k] - 1);
    let cost = 0, eaten = 0, saved = 0; // eaten: the share of each pack that ends up on a plate. saved: value used from home.
    for (let i = 0; i < need.length; i++) if (need[i]) {
      cost += packs(need[i] - have[i], info[i].per) * info[i].price;
      if (info[i].price) eaten += need[i] / info[i].per * info[i].price;
      saved += Math.min(need[i], have[i]) * save[i];
    }
    cost *= 1 + CUSHION;
    const over = Math.max(0, cost - s.budget);
    // Money left over should buy better food, not leftovers: reward what gets eaten, up to most of the budget.
    const unspent = Math.max(0, s.budget * 0.85 - stock - eaten) / s.budget;
    return missed + (variety ? fun + unspent * 100 + Math.max(0, cost - eaten) * 0.05 - saved * 1.5 + thrift * cost / s.budget + (over ? 60 + over * 10 : 0) : cost);
  };
  const pick = (a) => a[Math.floor(random() * a.length)];
  const cur = start ? [...start] : list.map((x) => pick(pools[slotOf(x.meal)]));
  groups.forEach((_, d) => planDay(d, cur));
  let now = score(cur), best = [...cur], bestScore = now;
  const N = (Math.max(7000, 24000 - list.length * 1000) + Math.max(0, list.length - 21) * 150) * (variety ? 1 : 1.6);
  for (let n = 0; n < N; n++) {
    const i = Math.floor(random() * cur.length), old = cur[i];
    cur[i] = pick(pools[slotOf(list[i].meal)]);
    const d = dayOf[i], was = groups[d].map((k) => portions[k]), miss = misses[d];
    planDay(d, cur);
    const next = score(cur);
    if (next <= now || random() < Math.exp((now - next) / ((start ? 2 : variety ? 8 : 3) * (1 - n / N) + 0.01))) {
      now = next;
      if (now < bestScore) { bestScore = now; best = [...cur]; }
    } else {
      cur[i] = old;
      groups[d].forEach((k, j) => { portions[k] = was[j]; });
      misses[d] = miss;
    }
  }
  return serve(list.map((x, i) => ({ ...x, recipe: best[i] })), s);
}

// → { meals } | { empty: 'breakfast' | 'lunch' | 'dinner', drop: [pref ids], loosen: { tools, dislikes } } | { cheapest: dollars, week: meals at that price }
export function makePlan(s, random = Math.random, avoid = []) {
  const list = slots(s);
  const pools = {};
  for (const slot of new Set(list.map((x) => slotOf(x.meal)))) {
    pools[slot] = poolFor(s, slot);
    if (!pools[slot].length) {
      const works = (change) => poolFor({ ...s, ...change }, slot).length > 0;
      return {
        empty: Object.keys(SLOT).find((meal) => SLOT[meal] === slot).toLowerCase(),
        drop: s.prefs.filter((p) => works({ prefs: s.prefs.filter((q) => q !== p) })),
        loosen: { tools: works({ tools: ['stove', 'pan', 'pot', 'oven', 'sheet', 'microwave'] }), dislikes: s.dislikes.length > 0 && works({ dislikes: [] }) },
      };
    }
  }
  const fits = (meals) => cartFor(meals, s).total <= s.budget && fillsDays(meals, s);
  const distinct = (meals) => new Set(meals.map((m) => m.recipe.id)).size;
  const thrift = thriftOf(s), worth = (meals) => distinct(meals) / list.length - thrift * cartFor(meals, s).total / s.budget;
  // The best of several weeks that fit, or null: the most varied, weighed against cost once there is food at home to use. Luck plays a part in each search, and short weeks are quick to retry.
  const goes = list.length > 7 ? 3 : 12;
  const varied = (start, budget = s.budget) => {
    let best = null;
    for (let k = 0; k < goes && !(best && !thrift && distinct(best) === list.length); k++) {
      const meals = search(list, pools, { ...s, budget }, 1, random, { avoid, start });
      if (fits(meals) && cartFor(meals, s).total <= budget && (!best || worth(meals) > worth(best))) best = meals;
    }
    return best;
  };
  const within = (budget) => {
    const meals = varied(null, budget);
    if (meals) return meals;
    for (let k = 0; k < 2; k++) {
      const cheap = search(list, pools, s, 0, random);
      // Tight budget: start from the cheapest week and swap in as much variety as the money allows.
      if (fits(cheap) && cartFor(cheap, s).total <= budget) return varied(cheap.map((m) => m.recipe), budget) || cheap;
    }
    return null;
  };
  // With food at home, first look for a clearly cheaper week. The whole budget is only for when that can't be done.
  const meals = (thrift > 0.1 && within(s.budget * (1 - 0.4 * thrift))) || within(s.budget);
  if (meals) return { meals };
  const tries = [0, 0, 0].map(() => search(list, pools, s, 0, random));
  const cost = (meals) => cartFor(meals, s).total;
  // Weeks that really fill the days come first. If none can, your dietary limits are the reason, and the plan says so.
  const full = tries.filter((m) => fillsDays(m, s));
  const week = (full.length ? full : tries).reduce((a, b) => (cost(b) < cost(a) ? b : a));
  if (cost(week) <= s.budget) return { meals: week };
  // The week comes along because the search is random: running it again at this budget might miss.
  return { cheapest: Math.ceil(cost(week) / 5) * 5, week };
}

// The week as something to paste: plain text for messages, and the same with bold headings for notes, email and documents.
export function menuFor(meals, { store, budget, total, people }) {
  const eaten = meals.filter((m) => m.portion);
  const lines = [['Weekly menu', 1], [''], [`Store: ${store}`, 1], [`Budget: ${budget} (about ${total} planned)`, 1], [`For: ${people}`]];
  for (const day of new Set(eaten.map((m) => m.day))) {
    lines.push([''], [day, 1], ...eaten.filter((m) => m.day === day).map((m) => [`${m.meal}: ${m.recipe.name}`]));
  }
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return { text: lines.map(([x]) => x).join('\n'), html: lines.map(([x, bold]) => (bold ? `<b>${esc(x)}</b>` : esc(x))).join('<br>') };
}

// The ingredients as a plain text file: what to buy by aisle, then what is already in the kitchen.
export function ingredientsFor(buy, home, { store, people, total }) {
  const row = ({ name, detail }) => `- ${name}: ${detail}`;
  const out = ['Ingredients list', '', `Store: ${store}`, `For: ${people}`, '', buy.length ? `TO BUY (about ${total} with tax)` : 'Nothing left to buy.'];
  for (const a of AISLES) {
    const here = buy.filter((l) => l.aisle === a);
    if (here.length) out.push('', a, ...here.map(row));
  }
  if (home.length) out.push('', 'ALREADY AT HOME', ...home.map(row));
  return `${out.join('\n')}\n`;
}

// Another recipe for one slot that keeps the week under budget, or null.
export function swapMeal(meals, index, s, random = Math.random) {
  const cur = meals[index];
  const fits = poolFor(s, slotOf(cur.meal)).filter((r) => r.id !== cur.recipe.id)
    .map((recipe) => meals.map((m, i) => (i === index ? { ...m, recipe } : m)))
    .map((next) => serve(next, s))
    .filter((next) => next[index].portion && cartFor(next, s).total <= s.budget && (fillsDays(next, s) || !fillsDays(meals, s)));
  const fresh = fits.filter((next) => !meals.some((m) => m.recipe.id === next[index].recipe.id));
  const from = fresh.length ? fresh : fits;
  return from[Math.floor(random() * from.length)] || null;
}

// What these answers cost at every store, cheapest first: the given week, or without one the cheapest week found for each store.
// priceBook(id) gives the real prices known for a store.
export function compareStores(s, priceBook, meals = null, random = Math.random) {
  const at = (store) => ({ ...s, store, prices: priceBook(store) });
  const stores = STORES.filter((x) => x.id !== 'other' || s.store === 'other');
  let weeks = [meals];
  if (!meals) {
    const list = slots(s), pools = Object.fromEntries([...new Set(list.map((x) => slotOf(x.meal)))].map((k) => [k, poolFor(s, k)]));
    // Estimates only differ by price level and pack size, so one normal store and one club store cover the rest.
    const tryAt = ['walmart', 'walmart', 'walmart', 'costco', 'costco', 'costco', ...stores.filter((x) => Object.keys(priceBook(x.id) || {}).length).map((x) => x.id)];
    weeks = tryAt.map((id) => search(list, pools, at(id), 0, random));
    const full = weeks.filter((w) => fillsDays(w, s));
    if (full.length) weeks = full;
  }
  return stores.map((store) => weeks.map((week) => ({ store, week, total: cartFor(week, at(store.id)).total })).reduce((a, b) => (b.total < a.total ? b : a)))
    .sort((a, b) => a.total - b.total);
}
