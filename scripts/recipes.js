// Builds src/recipes.json and public/photos from TheMealDB. Run by hand: node scripts/recipes.js [folder with saved API answers] [--report]
// Strict on purpose: a recipe is left out if any ingredient or main amount can't be understood, because a wrong guess could hide an allergen.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FOOD } from '../src/data.js';
import { MEAL, SKIP } from './meals.js';
import { foodFor, STAPLE, EACH, CUP } from './ingredients.js';

const [folder] = process.argv.slice(2).filter((a) => !a.startsWith('--')), report = process.argv.includes('--report');
const API = 'https://www.themealdb.com/api/json/v1/1/';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function load() {
  const all = new Map();
  for (const c of 'abcdefghijklmnopqrstuvwxyz') {
    const saved = folder && `${folder}/${c}.json`;
    const body = saved && existsSync(saved) ? JSON.parse(readFileSync(saved)) : await fetch(`${API}search.php?f=${c}`).then((r) => r.json());
    if (!saved) await wait(300);
    for (const m of body.meals || []) all.set(m.idMeal, m);
  }
  return [...all.values()];
}

const FRACTIONS = { '½': ' 1/2', '¼': ' 1/4', '¾': ' 3/4', '⅓': ' 1/3', '⅔': ' 2/3', '⅛': ' 1/8' };
const ML = { tsp: 4.93, tbsp: 14.8, cup: 237, ml: 1, l: 1000, pint: 473, quart: 946 };
const G = { g: 1, kg: 1000, oz: 28.35, lb: 453.6 };
const UNIT = [
  [/^(kgs?|kilos?|kilograms?)\b/, 'kg'], [/^(g|gr|gms?|grams?)\b/, 'g'], [/^(lbs?|pounds?)\b/, 'lb'], [/^(oz|ounces?)\b/, 'oz'],
  [/^(ml|millilit\w+)\b/, 'ml'], [/^(l|lit\w+)\b/, 'l'], [/^(pints?)\b/, 'pint'], [/^(quarts?|qt)\b/, 'quart'],
  [/^(tsps?|teaspoons?)\b/, 'tsp'], [/^(tbsps?|tbs|tbls?p?|tblsp|tablespoons?)\b/, 'tbsp'], [/^cups?\b/, 'cup'],
];
const HERB = new Set(['parsley', 'cilantro', 'mint', 'basil', 'dill', 'chives']);
const number = (t) => t.split(/\s+/).reduce((n, x) => n + (x.includes('/') ? x.split('/')[0] / x.split('/')[1] : +x), 0);
// Grams in one of the units the app counts this food in.
const perUnit = (f) => ({ oz: 28.35, tsp: (CUP[f.id] ?? 240) / 48, tbsp: (CUP[f.id] ?? 240) / 16, cup: CUP[f.id] ?? 240, can: f.id === 'waterchestnut' ? 227 : f.id === 'tuna' ? 142 : 400, clove: 4, slice: EACH[f.id] ?? 38, bunch: 40, scoop: 32, pinch: 0.1 }[f.unit] ?? EACH[f.id]);

// "1 1/2 tbsp chopped" → grams, or null when it can't be read.
export function grams(measure, f) {
  let t = measure.toLowerCase().replace(/[½¼¾⅓⅔⅛]/g, (c) => FRACTIONS[c]).replace(/(\d)\s*[–—-]\s*(\d+)\s*\/\s*(\d+)/g, '$1 $2/$3').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim();
  const per = perUnit(f), spice = f.aisle === 'Pantry and spices' && f.unit === 'tbsp';
  if (f.id === 'saffron') return 0.2;
  t = t.replace(/^(a|an|one)\s/, '1 ').replace(/^half( of)?( a)?\b/, '1/2').replace(/^(the )?(juice|zest|grated zest)( and (juice|zest))? of (the )?/, '').replace(/^(about|approx\.?|around|x)\s/, '');
  let m = t.match(/^(\d+)\s*x\s*(\d+)\s*(g|ml|oz)\b/);
  if (m) return m[1] * m[2] * (G[m[3]] || 1);
  m = t.match(/^((?:\d+ )?\d+\/\d+|\d*\.?\d+)\s*(?:(?:-|to)\s*((?:\d+ )?\d+\/\d+|\d*\.?\d+))?\s*(.*)$/);
  if (!m) {
    if (/pinch/.test(t)) return 0.4;
    if (/dash|sprink|spink|dust/.test(t)) return 1.2;
    if (/splash|drizzle|brush|glaz|greas/.test(t)) return 14;
    if (/knob/.test(t)) return 15;
    if (/for frying|^fry|frying/.test(t)) return ['vegoil', 'oil', 'butter'].includes(f.id) ? 45 : null;
    if (/handful|bunch|sprig|leaves|garnish|chopped|top|serve|taste/.test(t) || !t) {
      if (HERB.has(f.id)) return /bunch/.test(t) ? 40 : 12;
      if (spice) return 2.5;
      if (/handful/.test(t)) return 30;
      if (/juice|zest/.test(measure.toLowerCase())) return EACH[f.id] ?? null;
      if (['lemon', 'lime'].includes(f.id)) return EACH[f.id];
    }
    if (/juice|zest/.test(measure.toLowerCase()) && EACH[f.id]) return EACH[f.id];
    if (/^(sliced|chopped|beaten|diced|minced|small|large)$/.test(t) && EACH[f.id]) return EACH[f.id];
    if (/grated/.test(t) && spice) return 1;
    if (/^(boiled|steamed)$/.test(t) && f.id === 'rice') return 285;
    if (/^can$/.test(t) && f.unit === 'can') return 400;
    if (/pack/.test(t) && HERB.has(f.id)) return 28;
    if (/bunch/.test(t) && f.id === 'scallion') return 90;
    if (/serve|garnish|taste/.test(t) && { butter: 1, sourcream: 1, berries: 1 }[f.id]) return { butter: 28, sourcream: 60, berries: 150 }[f.id];
    if (/serve/.test(t)) return { rice: 285, pita: 240, naan: 360, bread: 152, baguette: 280, olives: 60, parm: 20, yogurt: 120, sourcream: 120 }[f.id] ?? null;
    if (f.id === 'ginger' && /thumb|large piece/.test(t)) return 15;
    return null;
  }
  const lo = number(m[1]), n = m[2] ? (lo + number(m[2])) / 2 : lo;
  let rest = m[3].replace(/^(of|x|large|small|medium|heaped|level|rounded|big|thin|thick|whole|fresh|good|generous|scant)\s/, '').trim();
  const inside = rest.match(/\(?(\d+(?:\.\d+)?)\s*-?\s*(g|oz|ml|ounce)s?\b/);
  if (/^\(?\d/.test(rest) || (/^(cans?|tins?|jars?|packs?|packets?|packages?|bags?|tubs?|blocks?)\b/.test(rest) && inside)) return inside ? n * inside[1] * (inside[2] === 'ml' ? 1 : inside[2] === 'g' ? 1 : 28.35) : null;
  for (const [re, u] of UNIT) if (re.test(rest)) {
    if (G[u]) return n * G[u];
    // Leaves are mostly air, and whole vegetables have no volume of their own, so each food has its own weight for a cup.
    return n * ML[u] * ((HERB.has(f.id) ? 40 : CUP[f.id] ?? (f.unit === 'cup' || f.unit === 'tbsp' || f.unit === 'tsp' ? 240 : 150)) / 237);
  }
  if (/^pinch/.test(rest)) return n * 0.4;
  if (/^dash/.test(rest)) return n * 1.2;
  if (/^splash|^drizzle/.test(rest)) return n * 14;
  if (/^knob/.test(rest)) return n * 15;
  if (/^(cans?|tins?)\b/.test(rest)) return ['tomatoes', 'chickpeas', 'kidney', 'blackbeans', 'whitebeans', 'cocomilk', 'corn', 'peas'].includes(f.id) ? n * 400 : f.id === 'waterchestnut' ? n * 227 : f.id === 'tuna' ? n * 142 : null;
  if (/^cloves?\b/.test(rest)) return f.id === 'garlic' ? n * 4 : f.id === 'cloves' ? n * 0.1 : null;
  if (/^(sprigs?|lea(f|ves)|stems?)/.test(rest)) return HERB.has(f.id) ? n * 1.5 : spice ? n * 0.8 : f.id === 'bay' ? n : null;
  if (/bunch/.test(rest)) return HERB.has(f.id) ? n * 40 : ({ scallion: 90, spinach: 250, kale: 200, asparagus: 450, celery: 500, beet: 400 })[f.id] * n || null;
  if (/handful|handfull/.test(rest)) return n * (HERB.has(f.id) ? 12 : 30);
  if (/^(heads?|bulbs?)\b/.test(rest)) return ({ garlic: 40, cabbage: 900, redcabbage: 900, lettuce: 450, broccoli: 400, cauli: 800, fennel: 235, bokchoy: 400 })[f.id] * n || null;
  if (/^(cm|inch|"|in\b|thumb)/.test(rest) || /^(knob|piece)/.test(rest)) return f.id === 'ginger' ? n * (/^cm/.test(rest) ? 5 : 12) : null;
  if (/^(slices?|rashers?|strips?)\b/.test(rest) || /slices\b/.test(rest)) return ({ bacon: 24, bread: 38, ham: 28, cheddar: 21, swiss: 28, baguette: 30, chorizo: 5, tomato: 20, onion: 15 })[f.id] * n || null;
  if (/^sticks?\b/.test(rest)) return ({ butter: 113, celery: 45, cinnamon: 3, lemongrass: 20 })[f.id] * n || null;
  if (f.id === 'ginger') return n <= 3 ? n * 15 : null;
  if (/^(small |large )?(pack|packet|bag)\b/.test(rest) && HERB.has(f.id)) return n * 28;
  if (/^bag\b/.test(rest) && ['noodles', 'kidney'].includes(f.id)) return n * 400;
  if (/^(jar|pot|tub)\b/.test(rest)) return ({ sauerkraut: 680, sourcream: 300, tomatoes: 400, creamcheese: 250 })[f.id] * n || null;
  if (!rest && ['thyme', 'rosemary'].includes(f.id)) return n * 0.8; // sprigs
  // A bare number counts pieces, so it only makes sense for foods with a known weight each.
  if (EACH[f.id] && !/^(pack|packet|package|bag|jar|tub|bottle|pot|box|part|glass|shot)/.test(rest)) return n * EACH[f.id] * (/^small|^baby/.test(m[3]) ? 0.7 : /^large/.test(m[3]) && f.id !== 'egg' ? 1.3 : 1);
  return per && f.id === 'yeast' && /^pack|^sachet/.test(rest) ? n * 7 : null;
}

const HOT = new Set(['chile', 'habanero', 'cayenne', 'flakes', 'harissa', 'hotsauce', 'redcurry', 'greencurry', 'gochujang', 'chili']);
function toolsFor(text) {
  const t = text.toLowerCase().replace(/dutch oven/g, 'big pot').replace(/tomato pur[eé]e|(bbq|barbecue) sauce/g, ''), need = new Set(), has = (re) => re.test(t);
  if (has(/\bair.?fry/)) need.add('airfryer');
  if (has(/slow cooker|crock.?pot/)) need.add('slowcooker');
  if (has(/pressure cook|instant pot/)) need.add('pressure');
  const cooked = need.size > 0;
  if (has(/\bbarbecue\b|\bbbq\b|\bcharcoal\b/)) need.add('grill');
  // The source is mostly British, where "grill" means the broiler in an oven.
  if (!cooked && !need.has('grill') && has(/\boven\b|\bbake\b|\bbaking (tray|sheet|dish|tin)|preheat|gas (mark )?\d|\broast(ing)? (for|in|tin)|\bgrill\b/)) need.add('oven');
  if (need.has('oven') && has(/baking (tray|sheet)|baking parchment/)) need.add('sheet');
  if (has(/\bblend(er|ing|ed)?\b(?! of)|food processor|\bblitz|\bpur[eé]e (the|until)/)) need.add('blender');
  if (has(/microwave/) && !has(/\bpan\b|\bpot\b|oven/)) need.add('microwave');
  const pot = has(/\bpot\b|saucepan|\bboil|simmer|casserole|stockpot|cook the (pasta|rice|noodles)/), pan = has(/frying pan|skillet|\bwok\b|\bfry\b|\bfrying\b|saut|\bfried\b|\bsear\b|\bpan\b|browned?\b|gridd?le/);
  if ((pot || pan) && !need.has('slowcooker') && !need.has('pressure')) { need.add('stove'); if (pot) need.add('pot'); if (pan) need.add('pan'); }
  if ((!need.size || (need.size === 1 && need.has('blender'))) && has(/\bheat\b|\bcook\b|\btoast/)) { need.add('stove'); need.add('pan'); }
  return [...need].join('+');
}
// Adds up the times mentioned in the steps, waiting included, plus 15 minutes to get everything ready. 0 when the steps don't say.
function minutesFor(text) {
  let min = 0;
  for (const [, a, b, u] of text.toLowerCase().matchAll(/(\d+(?:\.\d+)?)(?:\s*(?:-|–|to)\s*(\d+))?\s*(minutes?|mins?|hours?|hrs?)\b/g)) min += (b ? +b : +a) * (u[0] === 'h' ? 60 : 1);
  return min < 5 ? 0 : 15 + Math.round(min / 5) * 5;
}

// Some ingredient lists miss things the name or the steps mention. Anything found there counts as an allergen of the dish.
const MENTIONS = {
  egg: /\beggs?\b|\byolks?\b|mayo/, dairy: /\bmilk\b|\bbutter\b|cheese|\bcream\b|yogh?urt|\bghee\b|parmesan|mozzarella|\bfeta\b|cheddar|ricotta|paneer/, fish: /\bfish\b|anchov|salmon|\btuna\b|\bcod\b|haddock|saltfish|sardine|mackerel/,
  shellfish: /prawn|shrimp|\bcrabs?\b|lobster|mussel|\bclams?\b|squid|oyster|scallop/, nut: /almond|walnut|cashew|hazelnut|pistachio|pecan|pine ?nut/, peanut: /peanut|groundnut/, sesame: /sesame|tahini/, soy: /\bsoy\b|\btofu\b/,
  gluten: /\bflour\b|\bbread\b|breadcrumb|\btoast\b|\bpasta\b|spaghetti|macaroni|baguette|\bpastry\b|couscous|\bdough\b/, meat: /chicken|\bbeef\b|\blamb\b|\bpork\b|\bbacon\b|\bham\b|sausage|chorizo|\bmeat\b|mince/, beef: /\bbeef\b/, pork: /\bpork\b|\bbacon\b|\bham\b|chorizo|pancetta|\blard\b/, lamb: /\blamb\b/, alcohol: /\bwine\b(?! vinegar)|sherry(?! vinegar)|\bbeer\b|brandy|\brum\b|\bsake\b/, honey: /\bhoney\b/, corn: /\bcorn(starch|flour)\b/,
};
function missed(text, ids) {
  const t = text.toLowerCase().replace(/coconut (milk|cream)|(peanut|nut|cocoa) butter|butter ?(beans?|nut)|cream(y| of tartar)|egg ?plants?|rice (flour|wine|noodles?)|corn ?flour|(oyster|\w*) mushrooms?|vegetarian|vegan|meatless|(minced|mince) (the )?(garlic|ginger|onion|it)|mincemeat|fish ?slice|bread knife|gluten.free \w+/g, (x) => (/corn ?flour/.test(x) ? 'cornflour' : ''));
  const listed = new Set([...ids].flatMap((id) => [...FOOD[id].tags]));
  return Object.keys(MENTIONS).filter((tag) => !listed.has(tag) && MENTIONS[tag].test(t));
}

async function build() {
const drops = {}, out = [];
const seen = new Set();
const drop = (why, m, what) => { (drops[why] ||= []).push(`${m.strMeal.trim()}${what ? ` [${what}]` : ''}`); };
for (const m of await load()) {
  const name = m.strMeal.trim().replace(/\s+/g, ' ');
  const slot = SKIP.has(name) ? null : MEAL[name] || (m.strCategory === 'Dessert' || m.strCategory === 'Side' ? null : 'd');
  if (!slot) { drop('not a meal', m); continue; }
  const link = /^https?:\/\//.test(m.strSource || '') ? m.strSource.trim() : '';
  if (!link) { drop('no original source', m); continue; }
  if (!m.strMealThumb) { drop('no photo', m); continue; }
  const items = new Map();
  let bad = null;
  for (let i = 1; i <= 20 && !bad; i++) {
    const what = (m[`strIngredient${i}`] || '').trim(), said = (m[`strMeasure${i}`] || '').trim().replace(/\s+/g, ' ');
    if (!what || STAPLE.test(what.toLowerCase())) continue;
    const id = foodFor(what.toLowerCase(), said.toLowerCase());
    if (id === '') continue; // black pepper and the like
    const f = FOOD[id];
    if (!f) { bad = `? ${what} (${said})`; break; }
    const opt = /garnish|to serve|topping|to taste|sprink|spink|dust|^top$/.test(said.toLowerCase());
    let g = grams(said, f);
    if (g == null && opt) g = { 'Pantry and spices': 5, Produce: 40 }[f.aisle] ?? null;
    if (!(g > 0)) { bad = `${what} = "${said}"`; break; }
    if (['vegoil', 'oil'].includes(id) && g > 250) { bad = 'deep frying'; break; }
    const amt = g / perUnit(f), old = items.get(id);
    const words = `${said} ${what}`.trim();
    items.set(id, old ? { amt: old.amt + amt, said: `${old.said} + ${words}`, opt: old.opt && opt } : { amt, said: words, opt });
  }
  if (bad) { drop(bad === 'deep frying' ? bad : bad[0] === '?' ? 'unknown ingredient' : 'unclear amount', m, bad); continue; }
  if (items.size < 2) { drop('too few ingredients', m); continue; }
  const sum = (k) => [...items].reduce((t, [id, x]) => t + FOOD[id].nutrition[k] * x.amt, 0);
  // The source gives no servings, so one helping is sized by calories: about 600 for lunch or dinner, 450 for breakfast, and no more than about 45 g of protein.
  const kcal = sum('kcal'), helpings = Math.max(1, Math.round(Math.max(kcal / (slot === 'b' ? 450 : 600), sum('protein') / 45)));
  if (kcal / helpings < (slot === 'b' ? 180 : 220)) { drop('too small to be a meal', m, Math.round(kcal)); continue; }
  if (kcal / helpings > 800 || sum('sodium') / helpings > 3500) { drop('amounts look wrong', m, `${Math.round(kcal / helpings)} kcal ${Math.round(sum('sodium') / helpings)} mg`); continue; }
  const key = name.toLowerCase().replace(/[^a-z]/g, '').replace('fettuccine', 'fettucine');
  if (seen.has(key)) { drop('duplicate', m); continue; }
  seen.add(key);
  const steps = m.strInstructions || '';
  const hot = [...items].some(([id, x]) => HOT.has(id) && !x.opt && x.amt / helpings > (FOOD[id].unit === 'tbsp' ? 0.12 : 0.25));
  const grown = [...items.keys()].some((id) => ['squid', 'mussels', 'clams', 'anchovy', 'capers', 'olives', 'beer', 'whitewine', 'redwine', 'fennel', 'eggplant'].includes(id));
  const also = missed(`${name}. ${steps}`, items.keys());
  if (['meat', 'fish', 'shellfish', 'egg'].some((k) => also.includes(k) && MENTIONS[k].test(name.toLowerCase()) && !/style|vegetable|meatless|eggplant/i.test(name))) { drop('list is missing what the name promises', m, also.join(' ')); continue; }
  // Biggest part first: the planner uses it to vary the main ingredient.
  const ings = [...items].sort((a, b) => FOOD[b[0]].nutrition.protein * b[1].amt - FOOD[a[0]].nutrition.protein * a[1].amt)
    .map(([id, x]) => [id, +(x.amt / helpings).toPrecision(3), x.said, ...(x.opt ? [1] : [])]);
  out.push({ id: `m${m.idMeal}`, slot, name: name.replace(/ Recipe$/, '').replace(/^[A-Z ]{6,}(?= \()/, (x) => x[0] + x.slice(1).toLowerCase()), min: minutesFor(steps), flags: (hot ? 'h' : grown ? '' : 'k'), tools: toolsFor(steps), helpings, ...(also.length && { also }), source: link, ings, photo: m.strMealThumb });
}

const by = (k) => out.reduce((n, x) => ({ ...n, [x[k]]: (n[x[k]] || 0) + 1 }), {});
console.log(out.length, 'recipes', by('slot'));
for (const [why, list] of Object.entries(drops)) console.log(`left out, ${why}: ${list.length}${report ? `\n   ${list.join('\n   ')}` : ''}`);
if (report) console.log(out.map((x) => [x.slot, x.name, x.helpings, x.min, x.tools, x.flags, (x.also || []).join(' '), x.ings.map((i) => i[0] + ' ' + i[1]).join(', ')].join(' | ')).sort().join('\n'));
if (!report) {
  out.sort((a, b) => a.name.localeCompare(b.name));
  writeFileSync(new URL('../src/recipes.json', import.meta.url), `[\n${out.map(({ photo, ...x }) => JSON.stringify(x)).join(',\n')}\n]\n`);
  const dir = new URL('../public/photos/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  const want = new Set(out.map((x) => `${x.id}.jpg`));
  for (const f of readdirSync(dir)) if (!want.has(f)) rmSync(new URL(f, dir));
  const missing = out.filter((x) => !existsSync(new URL(`${x.id}.jpg`, dir)));
  const get = async (x) => {
    const res = await fetch(`${x.photo}/medium`);
    if (!res.ok || !res.headers.get('content-type')?.startsWith('image/jpeg')) throw new Error(`No photo for ${x.name}`);
    writeFileSync(new URL(`${x.id}.jpg`, dir), Buffer.from(await res.arrayBuffer()));
  };
  for (let i = 0; i < missing.length; i += 6) await Promise.all(missing.slice(i, i + 6).map(get));
  console.log(missing.length, 'photos saved');
}
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
