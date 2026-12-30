// Builds src/recipes.json and public/photos. Run by hand: node scripts/recipes.js <folder for downloads> [--report]
// Strict on purpose: a recipe is left out if any ingredient or main amount can't be understood, because a wrong guess could hide an allergen,
// and if its publisher's calories don't match its ingredients, because then the amounts, servings or nutrition can't be trusted.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { FOOD } from '../src/data.js';
import { load, pool } from './sources.js';
import { foodFor, STAPLE, EACH, CUP } from './ingredients.js';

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
const perUnit = (f) => ({ oz: 28.35, tsp: (CUP[f.id] ?? 240) / 48, tbsp: (CUP[f.id] ?? 240) / 16, cup: CUP[f.id] ?? 240, can: f.id === 'waterchestnut' || f.id === 'bamboo' ? 227 : f.id === 'tuna' ? 142 : 400, clove: 4, slice: EACH[f.id] ?? 38, bunch: 40, scoop: 32, pinch: 0.1 }[f.unit] ?? EACH[f.id]);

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
    if (/drops?$/.test(t)) return 1;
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
  rest = rest.replace(/^\d+(-\d+)?[- ]?inch(es)?,?\s*|^pieces?\s+(?!\d)|^pieces?$/, '');
  const inside = rest.match(/\(?(\d+(?:\.\d+)?)\s*-?\s*(g|oz|ml|ounce)s?\b/);
  if (/^\(?\d/.test(rest) || (/^(cans?|tins?|jars?|packs?|packets?|packages?|bags?|tubs?|blocks?)\b/.test(rest) && inside)) return inside ? n * inside[1] * (inside[2] === 'ml' ? 1 : inside[2] === 'g' ? 1 : 28.35) : null;
  for (const [re, u] of UNIT) if (re.test(rest)) {
    if (G[u]) return n * G[u];
    // Leaves are mostly air, and whole vegetables have no volume of their own, so each food has its own weight for a cup.
    return n * ML[u] * ((HERB.has(f.id) ? 40 : CUP[f.id] ?? (f.unit === 'cup' || f.unit === 'tbsp' || f.unit === 'tsp' ? 240 : 150)) / 237);
  }
  if (/^pinch/.test(rest)) return n * 0.4;
  if (/^drops?\b/.test(rest)) return n * 0.2;
  if (/^fluid ounces?/.test(rest)) return n * 29.6;
  if (/^dash/.test(rest)) return n * 1.2;
  if (/^splash|^drizzle/.test(rest)) return n * 14;
  if (/^knob/.test(rest)) return n * 15;
  if (/^(cans?|tins?)\b/.test(rest)) return ['tomatoes', 'chickpeas', 'kidney', 'blackbeans', 'whitebeans', 'blackeyed', 'mixedbeans', 'refried', 'bakedbeans', 'artichoke', 'cocomilk', 'corn', 'peas'].includes(f.id) ? n * 400 : f.id === 'waterchestnut' ? n * 227 : f.id === 'tuna' ? n * 142 : null;
  if (/^cloves?\b/.test(rest)) return f.id === 'garlic' ? n * 4 : f.id === 'cloves' ? n * 0.1 : null;
  if (/^(sprigs?|lea(f|ves)|stems?)\b/.test(rest)) return HERB.has(f.id) ? n * 1.5 : spice ? n * 0.8 : f.id === 'bay' ? n : null;
  if (/bunch/.test(rest)) return HERB.has(f.id) ? n * 40 : ({ scallion: 90, spinach: 250, kale: 200, asparagus: 450, celery: 500, beet: 400 })[f.id] * n || null;
  if (/handful|handfull/.test(rest)) return n * (HERB.has(f.id) ? 12 : 30);
  if (/^(heads?|bulbs?)\b/.test(rest)) return ({ garlic: 40, cabbage: 900, redcabbage: 900, lettuce: 450, broccoli: 400, cauli: 800, fennel: 235, bokchoy: 400 })[f.id] * n || null;
  if (/^(cm|inch|"|in\b|thumb)/.test(rest) || /^(knob|piece)/.test(rest)) return f.id === 'ginger' ? n * (/^cm/.test(rest) ? 5 : 12) : null;
  if (/^(slices?|rashers?|strips?)\b/.test(rest) || (/slices\b/.test(rest) && !/(cut|sliced?) in/.test(rest))) return ({ bacon: 24, bread: 38, ham: 28, cheddar: 21, swiss: 28, baguette: 30, chorizo: 5, tomato: 20, onion: 15 })[f.id] * n || null;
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

// Meals the publisher filed in a way that doesn't suit this app, decided by hand.
const SLOT = { 'n-courgette-and-tomato-vegetable-frittata': 'b' }, NOT = new Set(['m53215', 'm53222', 'm52969']) /* three more shakshukas */;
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
const [folder] = process.argv.slice(2).filter((a) => !a.startsWith('--')), report = process.argv.includes('--report');
const written = JSON.parse(readFileSync(new URL('./steps.json', import.meta.url)));
const drops = {}, out = [], seen = new Map();
const drop = (why, r, what) => { (drops[why] ||= []).push(`${r.id} ${r.name}${what ? ` [${what}]` : ''}`); };
for (const r of (await load(folder, written)).sort((a, b) => a.id.localeCompare(b.id))) {
  const { name } = r;
  const slot = NOT.has(r.id) ? null : SLOT[r.id] || r.slot;
  if (!slot) { drop('not a meal', r); continue; }
  if (!r.photo) { drop('no photo', r); continue; }
  if (!r.serves || r.serves > 16) { drop('no serving count from the publisher', r); continue; }
  const items = new Map();
  let bad = null, skipped = '';
  for (const [said, what] of r.lines) {
    if (STAPLE.test(what.toLowerCase())) continue;
    const id = foodFor(what.toLowerCase(), said.toLowerCase());
    if (id === '') continue; // black pepper and the like
    const f = FOOD[id];
    if (!f) { bad = `? ${what} (${said})`; break; }
    const opt = /garnish|to serve|topping|to taste|sprink|spink|dust|optional|^top$/.test(`${said} ${what}`.toLowerCase());
    let g = grams(said, f) ?? (/^\D*$/.test(said) ? grams(`${said} ${what}`.trim(), f) : null);
    // A ready-cooked pouch is mostly water; the app counts these dry.
    if (g && ['lentils', 'rice', 'quinoa', 'couscous', 'bulgur'].includes(id) && /cooked|pouch|ready|^\d+g (pack|pouch)/i.test(`${said} ${what}`) && !/uncooked/i.test(what)) g /= 2.6;
    // Dry beans swell to about four times what the same weight in a can counts for.
    if (g && ['kidney', 'blackbeans', 'whitebeans', 'chickpeas', 'blackeyed', 'mixedbeans'].includes(id) && /\b(dried|dry|soaked)\b/i.test(`${said} ${what}`)) g *= /cup/.test(said) ? 2.9 : 4;
    if (g == null && opt) g = { 'Pantry and spices': 5, Produce: 40 }[f.aisle] ?? null;
    if (g == null && /optional/i.test(`${said} ${what}`)) { skipped += ` ${what}`; continue; }
    if (!(g > 0)) { bad = `${what} = "${said}"`; break; }
    if (['vegoil', 'oil'].includes(id) && g > 250) { bad = 'deep frying'; break; }
    const amt = g / perUnit(f), old = items.get(id);
    const words = `${said} ${what}`.trim();
    items.set(id, old ? { amt: old.amt + amt, said: `${old.said} + ${words}`, opt: old.opt && opt } : { amt, said: words, opt });
  }
  if (bad) { drop(bad === 'deep frying' ? bad : bad[0] === '?' ? 'unknown ingredient' : 'unclear amount', r, bad); continue; }
  if (items.size < 2) { drop('too few ingredients', r); continue; }
  const sum = (k) => [...items].reduce((t, [id, x]) => t + FOOD[id].nutrition[k] * x.amt, 0) / r.serves;
  // Calories that don't match their own protein, carbs and fat are a publisher's typo, so we add up the ingredients instead.
  const { kcal: k, protein: p, carbs: c, fat: f } = r.facts, typo = c != null && f != null && Math.abs(4 * p + 4 * c + 9 * f - k) > k * 0.25;
  const real = k && p && !typo ? r.facts : {}, kcal = real.kcal || sum('kcal'), protein = real.protein || sum('protein');
  const off = sum('kcal') / kcal, offP = Math.abs(sum('protein') - protein) > 5 ? sum('protein') / protein : 1;
  // Close enough that the numbers shown are true for the food you actually buy and cook.
  if (off < 0.7 || off > 1.35 || offP < 0.65 || offP > 1.5) { drop('published nutrition doesn’t match the ingredients', r, `${Math.round(sum('kcal'))} kcal ${Math.round(sum('protein'))} g here, ${Math.round(kcal)} kcal ${Math.round(protein)} g published, serves ${r.serves}`); continue; }
  if (!real.kcal && sum('sodium') > 3000) { drop('amounts look wrong', r); continue; }
  // Many published servings are small. A helping is as many of them as make a real meal: about 400 calories at breakfast, 500 otherwise.
  const want = slot === 'b' ? 400 : 500, per = [1, 1.5, 2, 2.5, 3].filter((k) => k === 1 || (k * kcal <= want * 1.3 && k * protein <= 55)).reduce((a, k) => (Math.abs(k * kcal - want) < Math.abs(a * kcal - want) - 1 ? k : a));
  if (per * kcal < (slot === 'b' ? 200 : 260)) { drop('too small to be a meal', r, Math.round(kcal)); continue; }
  if (kcal > 1000) { drop('amounts look wrong', r, Math.round(kcal)); continue; }
  const key = name.toLowerCase().replace(/[^a-z]/g, '').replace('fettuccine', 'fettucine');
  if (seen.has(key)) { drop('duplicate', r); continue; }
  seen.set(key, r.id);
  const helpings = r.serves / per;
  const hot = [...items].some(([id, x]) => HOT.has(id) && !x.opt && x.amt / helpings > (FOOD[id].unit === 'tbsp' ? 0.12 : 0.25));
  const grown = [...items.keys()].some((id) => ['squid', 'mussels', 'clams', 'anchovy', 'capers', 'olives', 'beer', 'whitewine', 'redwine', 'fennel', 'eggplant'].includes(id));
  const also = missed(`${name}. ${r.text}${skipped}`, items.keys());
  if (['meat', 'fish', 'shellfish', 'egg'].some((k) => also.includes(k) && MENTIONS[k].test(name.toLowerCase()) && !/style|vegetable|vegetarian|meatless|eggplant/i.test(name))) { drop('list is missing what the name promises', r, also.join(' ')); continue; }
  // Biggest part first: the planner uses it to vary the main ingredient.
  const ings = [...items].sort((a, b) => FOOD[b[0]].nutrition.protein * b[1].amt - FOOD[a[0]].nutrition.protein * a[1].amt)
    .map(([id, x]) => [id, +(x.amt / helpings).toPrecision(3), x.said, ...(x.opt ? [1] : [])]);
  const facts = real.kcal && Object.fromEntries(Object.entries(real).filter(([, v]) => v != null).map(([k, v]) => [k, +(v * per).toFixed(1)]));
  if (r.by === 'ef' && !r.steps && !process.argv.includes('--steps')) { drop('steps not written yet', r); continue; }
  out.push({ id: r.id, slot, name, min: r.min || minutesFor(r.text), flags: (hot ? 'h' : grown ? '' : 'k'), tools: toolsFor(r.text), serves: r.serves, per, ...(facts && { facts }), ...(also.length && { also }), source: r.source, by: r.by, ...(r.steps && { steps: r.steps }), ings, photo: r.photo, off, said: r.said });
}

const by = (k) => out.reduce((n, x) => ({ ...n, [x[k]]: (n[x[k]] || 0) + 1 }), {});
console.log(out.length, 'recipes', by('slot'), by('by'), 'with published nutrition', out.filter((x) => x.facts).length);
for (const [why, list] of Object.entries(drops)) console.log(`left out, ${why}: ${list.length}${report ? `\n   ${list.join('\n   ')}` : ''}`);
if (report) console.log(out.map((x) => [x.slot, x.id, x.name, `${x.per}/${x.serves}`, x.min, x.tools, x.facts ? `${x.facts.kcal}/${x.facts.protein}p` : 'calc', x.off.toFixed(2), (x.also || []).join(' '), x.ings.map((i) => i[0] + ' ' + i[1]).join(', ')].join(' | ')).sort().join('\n'));
if (process.argv.includes('--steps')) for (const x of out.filter((x) => x.by === 'ef' && !x.steps)) console.log(`\n## ${x.id} | ${x.name}\n${x.said.join(' / ')}`);
else if (!report) {
  out.sort((a, b) => a.name.localeCompare(b.name));
  writeFileSync(new URL('../src/recipes.json', import.meta.url), `[\n${out.map(({ photo, off, said, ...x }) => JSON.stringify(x)).join(',\n')}\n]\n`);
  const dir = new URL('../public/photos/', import.meta.url);
  mkdirSync(dir, { recursive: true });
  const want = new Set(out.map((x) => `${x.id}.jpg`));
  for (const f of readdirSync(dir)) if (!want.has(f)) rmSync(new URL(f, dir));
  const missing = out.filter((x) => !existsSync(new URL(`${x.id}.jpg`, dir)));
  await pool(missing, 5, async (x) => {
    let res = await fetch(x.photo);
    if (res.status === 404) res = await fetch(x.photo.replace('width-640', 'width-320')); // not every photo has the larger size
    if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw new Error(`No photo for ${x.name}: ${res.status}`);
    const file = fileURLToPath(new URL(`${x.id}.jpg`, dir));
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    execFileSync('sips', ['-Z', '560', '-s', 'format', 'jpeg', '-s', 'formatOptions', '70', file, '--out', file], { stdio: 'ignore' }); // macOS only, like the rest of this hand-run script
  });
  console.log(missing.length, 'photos saved');
}
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
