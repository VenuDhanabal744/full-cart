// Reads recipes from three places into one shape. Every download is kept in a folder, so a rebuild doesn't ask the sites again.
// → { id, name, slot, serves, min, facts: { kcal, protein, carbs, fat, sugar, fiber, sodium }, lines: [[measure, ingredient]], text, steps, extra, photo, source, by }
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { MEAL, SKIP } from './meals.js';

const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; recipe-check)' };
const read = (f) => readFileSync(f, 'utf8');
export async function pool(list, n, job) { const todo = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (todo.length) await job(todo.shift()); })); }
async function saved(file, url, optional) {
  if (!existsSync(file)) {
    mkdirSync(file.replace(/\/[^/]*$/, ''), { recursive: true });
    const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(25000) }).catch((e) => ({ ok: false, status: e.name }));
    if (!res.ok && !optional) throw new Error(`${url}: ${res.status}`);
    writeFileSync(file, res.ok ? await res.text() : '{}');
  }
  return read(file);
}
const text = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&deg;/g, '°').replace(/&frac12;/g, '½').replace(/&frac14;/g, '¼').replace(/&frac34;/g, '¾').replace(/&#(x[\da-f]+|\d+);/gi, (_, n) => String.fromCodePoint(n[0] === 'x' ? parseInt(n.slice(1), 16) : +n)).replace(/&[lr]squo;/g, '’').replace(/&[lr]dquo;/g, '"').replace(/&[mn]dash;/g, '–').replace(/&amp;/g, '&').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
const minutes = (iso) => [...(iso || '').matchAll(/(\d+)\s*([DHM])/g)].reduce((t, [, n, u]) => t + n * { D: 1440, H: 60, M: 1 }[u], 0);
const num = (x) => { const m = String(x ?? '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : null; };
// The recipe a page describes for search engines, or null.
function described(html) {
  const find = (o) => (Array.isArray(o) ? o.map(find).find(Boolean) : !o || typeof o !== 'object' ? null : [o['@type']].flat().includes('Recipe') ? o : find(o['@graph']) || find(o.mainEntity));
  for (const [, body] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)) try { const r = find(JSON.parse(body)); if (r) return r; } catch { /* another block may be fine */ }
  return null;
}
function factsOf(n) {
  if (!n) return {};
  const kcal = /kj/i.test(n.calories) && !/cal/i.test(n.calories) ? null : num(n.calories), sodium = num(n.sodiumContent);
  return { kcal: kcal || null, protein: num(n.proteinContent) || null, carbs: num(n.carbohydrateContent), fat: num(n.fatContent), sugar: num(n.sugarContent), fiber: num(n.fiberContent), sodium: sodium && (/mill?i|mg/i.test(n.sodiumContent) || sodium > 20 ? sodium : sodium * 1000) };
}

// NHS Healthier Families, UK. Open Government Licence: may be copied and adapted with credit.
async function nhs(dir) {
  const base = 'https://www.nhs.uk/healthier-families/recipes/';
  const names = [...new Set([...(await saved(`${dir}/nhs.html`, base)).matchAll(/href="\/healthier-families\/recipes\/([a-z0-9-]+)\/"/g)].map((m) => m[1]))], out = [];
  await pool(names, 4, async (id) => {
    const html = await saved(`${dir}/nhs/${id}.html`, `${base}${id}/`), r = described(html);
    if (!r) return;
    const is = new Set(r.recipeCategory), steps = [], fiber = html.match(/([\d.]+)g fibre/), salt = html.match(/([\d.]+)g salt/), kcal = html.match(/([\d,]+)\s*kcals?/);
    (function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o['@type'] === 'HowToDirection') steps.push(text(o.text)); else Object.values(o).forEach(walk); } })(r.recipeInstructions);
    out.push({
      id: `n-${id}`, name: text(r.name).replace(/ recipe$/i, ''), slot: is.has('Breakfast') ? 'b' : is.has('Lunch') && is.has('Dinner') ? 'm' : is.has('Dinner') ? 'd' : is.has('Lunch') || (is.has('Lunchbox') && !is.has('Snacks')) ? 'l' : null,
      serves: num(r.recipeYield), min: minutes(r.totalTime), facts: { ...factsOf(r.nutrition), kcal: num(r.nutrition?.calories) || (kcal && num(kcal[1])), fiber: fiber && +fiber[1], sodium: salt && Math.round(salt[1] * 393) },
      lines: r.recipeIngredient.map((x) => split(text(x))), text: steps.join(' '), steps, photo: r.image?.replace(/width-\d+/, 'width-640'), source: `${base}${id}/`, by: 'ogl',
    });
  });
  return out;
}

// EatFresh, made for California's food program. Facts only: the instructions in steps.json are our own short version.
async function eatfresh(dir, steps) {
  const base = 'https://eatfresh.org', paths = new Set();
  const page = async (i) => JSON.parse(await saved(`${dir}/efl/${i}.json`, `${base}/page-data/find-a-recipe/${i > 1 ? `page/${i}/` : ''}page-data.json`)).result;
  const { numberOfPages } = (await page(1)).pageContext;
  await pool(Array.from({ length: numberOfPages }, (_, i) => i + 1), 4, async (i) => { for (const x of (await page(i)).data.items.nodes) paths.add(x.path.alias); });
  const out = [];
  await pool([...paths].filter((p) => /^\/recipe\/[^/]*(main-dish|soups|salads|breakfast)/.test(p)), 4, async (path) => {
    const id = path.split('/').pop(), r = JSON.parse(await saved(`${dir}/ef/${id}.json`, `${base}/page-data${path}/page-data.json`)).result.data.page.nodes[0];
    const is = new Set(r.taxonomyRel.mealType), n = r.nutritionFacts || {}, all = [...(r.ingredients || []), ...(r.ingredientsGrp || []).flatMap((g) => g.ingredients || g.group || [])];
    const said = (r.directions || []).flatMap((d) => [...(d.steps || []), ...(d.group || []).flatMap((g) => g.steps || [])]).map((x) => text(x.step));
    const image = r.recipeImage?.image?.gatsbyImage?.images?.fallback?.src;
    out.push({
      id: `e-${id}`, name: r.title.trim(), slot: is.has('Breakfast') ? 'b' : is.has('Main Dish') ? (is.has('Soups') || is.has('Salads') ? 'm' : 'd') : is.has('Soups') ? 'm' : is.has('Salads') ? 'l' : null,
      serves: +r.servings || null, min: +r.readyIn || 0, facts: { kcal: num(n.valueCalories), protein: num(n.valueProteins), carbs: num(n.valueTotalCarb), fat: num(n.valueTotalFat), sugar: null, fiber: num(n.valueFibers), sodium: num(n.valueSodium) },
      lines: all.map((i) => [`${+i.quantity || ''} ${i.unit || ''} ${i.modification || ''}`.trim(), i.name.trim()]), text: `${said.join(' ')} ${(r.materials || []).join('. ')}`, said, steps: steps[`e-${id}`], photo: image && base + image, source: base + path, by: 'ef',
    });
  });
  return out;
}

// TheMealDB: ingredients and photos. It lists no servings, so those, the time and the nutrition come from the original page.
async function mealdb(dir) {
  const all = new Map(), out = [], robots = {};
  for (const c of 'abcdefghijklmnopqrstuvwxyz') for (const m of JSON.parse(await saved(`${dir}/mealdb/${c}.json`, `https://www.themealdb.com/api/json/v1/1/search.php?f=${c}`)).meals || []) all.set(m.idMeal, m);
  await pool(all.values(), 12, async (m) => {
    const name = m.strMeal.trim().replace(/\s+/g, ' ').replace(/ Recipe$/, ''), source = (m.strSource || '').trim(), id = `m${m.idMeal}`;
    const slot = SKIP.has(m.strMeal.trim().replace(/\s+/g, ' ')) ? null : MEAL[m.strMeal.trim().replace(/\s+/g, ' ')] || (['Dessert', 'Side'].includes(m.strCategory) ? null : 'd');
    if (!slot || !/^https?:\/\//.test(source) || !m.strMealThumb) return;
    const file = `${dir}/orig/${id}.json`;
    if (!existsSync(file)) {
      const { origin, pathname } = new URL(source);
      robots[origin] ||= fetch(`${origin}/robots.txt`, { headers: UA, signal: AbortSignal.timeout(10000) }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
      // Only the rules for every robot count here. Anything they forbid is left alone.
      const rules = (await robots[origin]).split(/user-agent:/i).filter((b) => /^\s*\*\s/.test(b)).join('\n');
      const no = [...rules.matchAll(/^\s*disallow:\s*(\S+)/gim)].some(([, p]) => pathname.startsWith(p.replace(/\*.*$/, '')) && !/^\*/.test(p));
      const html = no ? '' : await fetch(source.split('#')[0], { headers: UA, signal: AbortSignal.timeout(15000) }).then((r) => (r.ok ? r.text() : '')).catch(() => '');
      const { recipeYield, totalTime, cookTime, prepTime, nutrition } = described(html) || {};
      mkdirSync(`${dir}/orig`, { recursive: true });
      writeFileSync(file, JSON.stringify({ recipeYield, totalTime, cookTime, prepTime, nutrition }));
    }
    const o = JSON.parse(read(file)), lines = [];
    for (let i = 1; i <= 20; i++) if (m[`strIngredient${i}`]?.trim()) lines.push([(m[`strMeasure${i}`] || '').trim().replace(/\s+/g, ' '), m[`strIngredient${i}`].trim()]);
    out.push({
      id, name: name.replace(/^[A-Z ]{6,}(?= \()/, (x) => x[0] + x.slice(1).toLowerCase()), slot, serves: [o.recipeYield].flat().map(num).find(Boolean) || null,
      min: minutes(o.totalTime) || minutes(o.cookTime) + minutes(o.prepTime),
      // These sites mix up salt and sodium, grams and milligrams, so sodium is worked out from the ingredients.
      facts: { ...factsOf([o.nutrition].flat()[0]), sodium: null }, lines, text: m.strInstructions || '', photo: `${m.strMealThumb}/medium`, source, by: 'mdb',
    });
  });
  return out;
}

// "250g extra-lean minced beef, chopped" → ["250g", "extra-lean minced beef, chopped"]
export function split(line) {
  const m = line.match(/^((?:about |around |approx\.? )?(?:\d+\s*x\s*)?(?:[\d.\/½¼¾⅓⅔⅛]+(?:\s*(?:-|–|to)\s*[\d.\/½¼¾]+)?(?:\s+[\d\/½¼¾⅓⅔⅛]+)?|an?|half(?: an?)?|juice of|zest of)\s*(?:(?:heaped|level|large|small|medium|generous|rounded)\s+)?(?:(?:kg|g|ml|l|litres?|tsps?|tbsps?|teaspoons?|teapsoons?|tablespoons?|pinch(?:es)?|handfuls?|cloves?|cans?|tins?|slices?|rashers?|sprigs?|bunch(?:es)?|packs?|packets?|pots?|sticks?|knob|splash|drizzle|dash|cups?|cm|leaves)(?:\s*\([^)]*\))?(?=\s|$)\s*(?:of\s+)?|(?:\([^)]*\))\s*(?:cans?|tins?|packs?)?\s*)?)(.*)$/i);
  return m && m[2] ? [m[1].trim().replace(/teapsoon/i, 'teaspoon'), m[2].trim()] : ['', line];
}

export const load = async (dir, steps) => (await Promise.all([nhs(dir), eatfresh(dir, steps), mealdb(dir)])).flat();
