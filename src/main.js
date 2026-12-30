import './style.css';
import { STORES, DAYS, MEALS, ACTIVE, PREFS, TOOLS, AISLES, FOOD, RECIPES } from './data.js';
import { makePlan, freshUntil, isOld, buy, unbuy, cook, uncook, spent, noon, compareStores, menuFor, ingredientsFor, emptyKitchen, cartFor, swapMeal, slots, serve, fit, poolFor, belongs, prefName, isExtra, dayTotal, proteinGoal, CUSHION } from './planner.js';
import { createKitchen } from './kitchen.js';

const $ = (q, el = document) => el.querySelector(q);
const app = $('#app');
const KEY = 'full-cart';
// mine: prices you corrected, by store. Live store prices are never saved, only fetched.
const EMPTY = { store: '', zip: '', branch: null, budget: 65, people: 2, days: [], meals: ['Dinner'], prefs: [], tools: [], dislikes: [], full: false, kcal: 2000, coffee: 0, snacks: 0, shakes: '0', weight: '', active: '1.2', have: [], seen: 0, done: false, plan: null, mine: {}, pantry: {}, bought: {}, made: {}, since: null };
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const s = { ...EMPTY, ...read() };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private browsing: the app still works, it just won't remember */ } };
// Any changed answer makes the old plan wrong, so it goes. Food you bought stays in s.pantry.
const answer = (change) => { Object.assign(s, change, { plan: null, bought: {}, made: {} }); save(); };

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n, cents = true) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(n);
const people = (n) => (n === 1 ? '1 person' : `${n} people`);
const store = () => STORES.find((x) => x.id === s.store);
const storeName = () => (s.store === 'other' ? 'your store' : store().name);
const say = (text) => { $('#say').textContent = text; clearTimeout(say.t); say.t = setTimeout(() => { $('#say').textContent = ''; }, 4000); };
const toggled = (list, id, on) => (on ? [...new Set([...list, id])] : list.filter((x) => x !== id));
const usedFoods = [...new Set(RECIPES.flatMap((r) => r.ings.map((i) => i.id)))].map((id) => FOOD[id]);

// --- live prices, from this app's own small server
let liveReady = false, live = null; // live: { branch, prices, at } or { branch, error }
async function api(path) {
  const res = await fetch(`./api/${path}`).catch(() => null);
  const body = await res?.json().catch(() => null);
  if (!res?.ok || !body) throw new Error(body?.error || 'Couldn’t reach the price service.');
  return body;
}
const wantsLive = () => liveReady && store()?.live && s.branch;
async function loadPrices() {
  const branch = s.branch.id;
  try { live = { branch, prices: await api(`prices?location=${branch}`), at: new Date() }; } catch (e) { live = { branch, error: e.message }; }
}
const livePrices = () => (wantsLive() && live?.branch === s.branch.id && live.prices) || null;
// The answers plus the real prices we know, which is what the planner works from.
const priceBook = (id) => ({ ...(id === s.store && livePrices()), ...s.mine[id] });
// Groceries already bought this week have used up part of the budget.
const facts = () => ({ ...s, since: s.plan && s.since, prices: priceBook(s.store), budget: Math.max(1, s.budget - spent(s)) });

function amount(n, unit) {
  if (unit === 'tbsp' && n >= 16) [n, unit] = [n / 16, 'cup'];
  const q = Math.round(n * 4) / 4;
  if (!q) return 'a pinch';
  const part = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[q % 1] || '';
  const plural = q > 1 && ['cup', 'can', 'clove', 'slice', 'scoop'].includes(unit) ? 's' : q > 1 && unit === 'bunch' ? 'es' : '';
  return `${Math.floor(q) || ''}${part}${unit ? `\u00a0${unit}${plural}` : ''}`;
}

const today = () => new Date().toLocaleDateString('en-CA');
const weight = (oz) => (oz < 15.5 ? `${Math.max(1, Math.round(oz))} oz` : `${+(oz / 16).toFixed(1)} lb`);
// Meat and fish by the piece, the way recipes ask for them: "8 thighs".
const pieces = ({ piece }, n) => { const q = Math.round(n * 2) / 2; return q ? `${amount(q, '')} ${q > 1 ? piece.many : piece.one}` : weight(n * piece.oz); };
const about = (id, n) => { const f = FOOD[id]; if (f.piece) return pieces(f, n); return f.unit ? amount(n, f.unit) : amount(n, '').trim() || 'a little'; };
const lasts = (min) => (min < 90 ? `${min} min` : min < 1440 ? `${Math.round(min / 60)} hours` : 'Over a day');
const takes = (r) => (!r.min ? '' : r.sourced ? `About ${lasts(r.min).toLowerCase()}` : lasts(r.min));
const goodUntil = (by) => new Date(`${by}T12:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(by.slice(0, 4) !== String(new Date().getFullYear()) && { year: 'numeric' }) });

const check = (type, name, id, on, label) => `<label class="chip"><input type="${type}" name="${name}" value="${id}" ${on ? 'checked' : ''}><span>${label}</span></label>`;

const count = (name, legend, options, note) => `<fieldset class="chips"><legend>${legend}</legend>${options.map(([v, label]) => check('radio', name, v, String(s[name]) === v, label)).join('')}<p class="fine">${note}</p></fieldset>`;
const goalText = () => (s.weight >= 80 && s.weight <= 500 ? `Your goal is about ${proteinGoal({ ...s, shakes: 'auto' })} g of protein a day.` : '');
const PNG = ['sprouts', 'harristeeter']; // every other logo is an SVG
const ALL_STEPS = [
  {
    id: 'store', nav: 'Store', title: 'Where do you shop?',
    view: () => `<fieldset class="stores"><legend class="hide">Grocery store</legend>${STORES.map((x) => `
      <label class="store"><input type="radio" name="store" value="${x.id}" ${s.store === x.id ? 'checked' : ''}>
      <span><i>${x.id === 'other' ? '+' : `<img src="./logos/${x.id}.${PNG.includes(x.id) ? 'png' : 'svg'}" alt="">`}</i>
      <b translate="no">${x.name}</b>${x.live && liveReady ? '<small>Live prices</small>' : ''}</span></label>`).join('')}</fieldset>
      <p class="fine credits">Logos belong to their companies, which aren’t connected to this app. The Sprouts and Harris Teeter images are from Wikimedia Commons, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>`,
    error: () => !s.store && 'Pick the store you usually shop at.',
  },
  {
    id: 'location', nav: 'Location', title: 'Which location?', sub: 'Prices differ from store to store, so we’ll use the live prices from yours.',
    when: () => liveReady && store()?.live,
    view: () => `<div class="zip"><label for="zip">ZIP code</label><div><input id="zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" value="${esc(s.zip)}" placeholder="45202"><button type="button" class="quiet" data-find>Find stores</button></div></div>
      <div class="branches" aria-live="polite">${s.branch ? branchList([s.branch]) : ''}</div>`,
    error: () => !s.branch && 'Enter your ZIP code and pick a store.',
  },
  {
    id: 'budget', nav: 'Budget', title: 'What’s your weekly grocery budget?',
    view: () => `<div class="budget"><label for="budget" class="hide">Weekly budget in dollars</label>
      <div><span aria-hidden="true">$</span><input id="budget" name="budget" type="number" inputmode="numeric" autocomplete="off" min="10" max="1000" step="1" value="${s.budget}"></div>
      <input type="range" name="budgetslide" min="10" max="400" step="5" value="${s.budget}" aria-label="Budget slider"></div>`,
    error: () => !(s.budget >= 10 && s.budget <= 1000) && 'Enter a budget between $10 and $1,000.',
  },
  {
    id: 'people', nav: 'People', title: 'How many people are you cooking for?',
    view: () => `<div class="table"><div class="top" aria-hidden="true">${table()}</div>
      <div class="stepper"><button type="button" data-people="-1" aria-label="One fewer person">−</button><output aria-live="polite">${people(s.people)}</output><button type="button" data-people="1" aria-label="One more person">+</button></div></div>`,
  },
  {
    id: 'days', nav: 'Days', title: 'Which days are you cooking?',
    view: () => `<fieldset class="days"><legend class="hide">Days</legend>${DAYS.map((d) => `<label class="day"><input type="checkbox" name="days" value="${d}" ${s.days.includes(d) ? 'checked' : ''}><span>${d.slice(0, 3)}</span></label>`).join('')}</fieldset>
      <button type="button" class="quiet" data-alldays>Select all 7 days</button>
      <fieldset class="chips"><legend>Which meals on those days?</legend>${MEALS.map((m) => check('checkbox', 'meals', m, s.meals.includes(m), m)).join('')}</fieldset>`,
    error: () => (!s.days.length ? 'Pick at least one day.' : !s.meals.length && 'Pick at least one meal.'),
  },
  {
    id: 'extras', nav: 'Extras', title: 'What else do you eat in a day?', sub: 'Three meals alone can fall well short of a day’s food. Everything here comes out of the same budget.',
    view: () => `<fieldset class="chips"><legend>How much should we plan?</legend>
      ${check('radio', 'full', '', !s.full, 'Just what I pick<small>Your meals, plus anything you add below</small>')}
      ${check('radio', 'full', '1', s.full, 'My whole day<small>Breakfast, lunch and dinner, sized to reach your calorie target</small>')}</fieldset>
      <div class="more when-full"><label for="kcal">Calories a day, per person</label>
        <div><input id="kcal" name="kcal" type="number" inputmode="numeric" required min="1400" max="4000" step="any" value="${s.kcal}"></div>
        <p class="fine">2,000 is the general figure on US food labels. Most adults need somewhere between 1,600 and 3,000, depending on size, age and activity.</p></div>
      ${count('coffee', 'Iced coffee, per person each day', [['0', 'None'], ['1', '1 a day'], ['2', '2 a day']], 'Mostly iced lattes made with instant coffee, for a fraction of café prices.')}
      <div class="more when-coffee">${check('checkbox', 'have', 'coffee', s.have.includes('coffee'), 'I already have instant coffee')}</div>
      ${count('snacks', 'Snacks, per person each day', [['0', 'None'], ['1', '1 a day'], ['2', '2 a day'], ['3', '3 a day']], 'Fruit, yogurt, popcorn, nuts and similar. A whole-day plan may add one or two more to reach your calories.')}
      ${count('shakes', 'Protein shakes, per person each day', [['0', 'None'], ['1', '1 a day'], ['2', '2 a day'], ['auto', 'Work it out for me']], `One shake is one scoop, about 24 g of protein. A tub costs around ${money(FOOD.whey.price * (store()?.level || 1), false)} and makes about ${FOOD.whey.per} shakes, so it lasts past this week.`)}
      <div class="more when-shakes">${check('checkbox', 'have', 'powder', s.have.includes('powder'), 'I already have protein powder')}</div>
      <div class="more when-auto"><label for="weight">Your weight in pounds</label>
        <div><input id="weight" name="weight" type="number" inputmode="numeric" autocomplete="off" required min="80" max="500" step="any" value="${esc(s.weight)}"></div>
        <fieldset class="chips"><legend>How active are you?</legend>${ACTIVE.map(([v, name]) => check('radio', 'active', v, s.active === v, `${name}<small>${v} g of protein per kg</small>`)).join('')}</fieldset>
        <p class="goal" aria-live="polite">${goalText()}</p>
        <p class="fine">We count the protein in your food first and only add a shake on days that fall short. Your weight stays on this device. Ask a doctor first if you’re pregnant or have kidney disease.</p></div>`,
    error: () => (s.full && !(s.kcal >= 1400 && s.kcal <= 4000) ? 'Enter a calorie target between 1,400 and 4,000.' : s.shakes === 'auto' && !(s.weight >= 80 && s.weight <= 500) && 'Enter your weight, or pick a number of shakes.'),
  },
  {
    id: 'prefs', nav: 'Preferences', title: 'Any preferences or dietary needs?', sub: 'Choose as many as you like. Every meal will follow all of them.',
    view: () => PREFS.map((g) => `<fieldset class="chips"><legend>${g.group}</legend>${g.items.map((p) => check('checkbox', 'prefs', p.id, s.prefs.includes(p.id), p.name + (p.note ? `<small>${p.note}</small>` : ''))).join('')}</fieldset>`).join(''),
  },
  {
    id: 'kitchen', nav: 'Kitchen', title: 'What’s in your kitchen?', sub: 'Tap everything you own.',
    view: () => `<div class="stage"><canvas aria-hidden="true"></canvas><div class="tags" aria-hidden="true"></div></div>
      <fieldset class="chips tools"><legend class="hide">Tools you own</legend>${TOOLS.map((t) => check('checkbox', 'tools', t.id, s.tools.includes(t.id), t.name)).join('')}</fieldset>`,
    mount: () => {
      try {
        kitchen = createKitchen($('.stage'), { has: (id) => s.tools.includes(id), onToggle: (id) => $(`input[value="${id}"]`).click() });
      } catch (e) {
        console.error(e);
        $('.stage').remove();
        $('.sub').textContent = 'This device can’t show the 3D kitchen, so pick your tools from the list.';
      }
    },
  },
  {
    id: 'dislikes', nav: 'Dislikes', title: 'Any ingredients you dislike?', sub: 'Tap to leave them out of your week, or skip this one.',
    view: () => `<label class="search"><span class="hide">Search ingredients</span><input type="search" name="find" autocomplete="off" placeholder="Search, like mushrooms…"></label><p class="none" hidden></p>
      ${AISLES.map((a) => `<fieldset class="chips foods"><legend>${a}</legend>${usedFoods.filter((f) => f.aisle === a).map((f) => check('checkbox', 'dislikes', f.id, s.dislikes.includes(f.id), `<i aria-hidden="true">${f.emoji}</i>${f.name}`)).join('')}</fieldset>`).join('')}`,
  },
  {
    id: 'home', nav: 'At home', title: 'What do you already have?', sub: 'We’ll use this up first and leave it off your grocery list. Starting fresh? Skip it. Groceries you tick off are added for you.', next: 'Make my plan',
    view: () => pantryPanel(),
  },
  { id: 'plan', nav: 'Plan' },
];
// One press adds or removes a sensible amount: one piece, or a quarter of a pack.
const pantryStep = (f) => (f.unit === '' || ['can', 'bunch', 'slice', 'clove'].includes(f.unit) ? 1 : Math.max(0.25, Math.round(f.per) / 4));
const pantryPanel = () => `<div class="pantry">${pantryView()}</div>
  <label class="search"><span class="hide">Search foods to add</span><input type="search" name="findhome" autocomplete="off" placeholder="Add a food, like rice…"></label>
  <div class="chips add" aria-live="polite"></div>`;
function pantryView() {
  const list = Object.entries(s.pantry).map(([id, x]) => ({ ...x, f: FOOD[id] })).filter((x) => x.f).sort((a, b) => a.by.localeCompare(b.by));
  if (!list.length) return '<p class="fine">Nothing added yet.</p>';
  return `<button type="button" class="quiet" data-clear>Clear all ingredients</button><ul>${list.map(({ f, amt, by }) => { const old = isOld({ by }); return `<li class="${old ? 'old' : ''}"><span><b>${f.name}</b><small>${old ? `Past its best since ${goodUntil(by)}, so we’re not counting on it` : `Good until about ${goodUntil(by)}`}</small></span>
    <span class="amount">${f.aisle === AISLES[1] && by < freshUntil('milk') ? `<button type="button" class="quiet" data-froze="${f.id}" aria-label="${f.name} is in the freezer">${old ? 'I froze it in time' : 'Freeze'}</button>` : ''}${old ? (f.aisle === AISLES[1] ? '' : `<button type="button" class="quiet" data-fresh="${f.id}" aria-label="${f.name} is still good">Still good</button>`) : `<button type="button" data-less="${f.id}" aria-label="Less ${f.name.toLowerCase()}">−</button><output>${about(f.id, amt)}</output><button type="button" data-more="${f.id}" aria-label="More ${f.name.toLowerCase()}">+</button>`}
    <button type="button" data-gone="${f.id}" aria-label="Remove ${f.name.toLowerCase()}">×</button></span></li>`; }).join('')}</ul>`;
}
// What you have changes the grocery list, not your meals, so the plan stays.
function setPantry(id, change) {
  const { [id]: old, ...rest } = s.pantry;
  s.pantry = change ? { ...s.pantry, [id]: { amt: 0, by: freshUntil(id), ...old, ...change } } : rest;
  save();
  if (document.body.dataset.step === 'plan') plan(); else $('.pantry').innerHTML = pantryView();
}
const steps = () => ALL_STEPS.filter((x) => !x.when || x.when());
let kitchen = null, cheapestWeek = null, lastStep = null;

function table() {
  return Array.from({ length: s.people }, (_, i) => {
    const a = (i / s.people) * Math.PI * 2 - Math.PI / 2;
    return `<i style="left:${50 + Math.cos(a) * 35}%;top:${50 + Math.sin(a) * 35}%"></i>`;
  }).join('');
}
const branchList = (list) => `<fieldset><legend class="hide">Stores near you</legend>${list.map((b) => `<label class="branch"><input type="radio" name="branch" value="${esc(b.id)}" data-name="${esc(b.name)}" data-address="${esc(b.address)}" ${s.branch?.id === b.id ? 'checked' : ''}><span><b>${esc(b.name)}</b><small>${esc(b.address)}</small></span></label>`).join('')}</fieldset>`;

function show() {
  const S = steps(), at = (id) => S.findIndex((x) => x.id === id);
  let n = Math.max(0, at(location.hash.slice(1)));
  const gap = S.findIndex((x) => x.error?.());
  const reach = Math.min(gap < 0 ? S.length : gap, s.done ? S.length - 1 : s.seen);
  n = Math.min(n, reach);
  const step = S[n];
  if (step.id === 'plan' && !s.done) { s.done = true; save(); } // from now on, changing an answer returns here
  if (location.hash !== `#${step.id}`) history.replaceState(null, '', `#${step.id}`);
  kitchen?.dispose();
  kitchen = null;
  for (const d of document.querySelectorAll('dialog')) d.close();
  $('#say').textContent = '';
  document.body.dataset.step = step.id;
  document.title = step.id === 'plan' ? 'Your week, Full Cart' : `${step.nav}, Full Cart`;
  $('nav').innerHTML = `<ol>${S.map((x, i) => `<li class="${i < n ? 'done' : ''}">${i <= reach
    ? `<a href="#${x.id}" ${i === n ? 'aria-current="step"' : ''}>${x.nav}</a>` : `<span>${x.nav}</span>`}</li>`).join('')}</ol>`;
  if (step.id === 'plan') plan();
  else {
    app.innerHTML = `<form novalidate><h1>${step.title}</h1>${step.sub ? `<p class="sub">${step.sub}</p>` : ''}${step.view()}
      <div class="bar"><p class="error" role="alert"></p>${n && !s.done ? `<a class="back" href="#${S[n - 1].id}">Back</a>` : ''}<button class="go">${s.done ? 'Update my plan' : step.next || 'Continue'}</button></div></form>`;
    step.mount?.();
  }
  if (lastStep !== step.id) scrollTo(0, 0);
  if (lastStep) app.focus({ preventScroll: true });
  lastStep = step.id;
}

// --- the plan
const COMPARE = '<button type="button" class="quiet" data-compare>Find the cheapest store</button>';
let compared = [];
const currentMeals = () => {
  const list = slots(s);
  if (s.plan?.length !== list.length) return null;
  const meals = list.map((x, i) => { const r = RECIPES.find((y) => y.id === s.plan[i]); return r && { ...x, recipe: fit(r, s), ...(s.made[i] && { made: true }) }; });
  return meals.every((m) => m?.recipe) ? serve(meals, s) : null;
};
const keep = (meals) => { if (!s.plan) { s.since = today(); s.made = {}; } s.plan = meals.map((m) => m.recipe.id); save(); };

// avoid: recipes from the week being replaced, so a shuffle brings different food.
function plan(avoid = []) {
  if (wantsLive() && live?.branch !== s.branch.id) {
    app.innerHTML = `<div class="wait" role="status"><h1>Getting today’s prices</h1><p class="sub">Checking the shelves at ${esc(s.branch.name)}…</p><progress></progress></div>`;
    loadPrices().then(() => { if (location.hash === '#plan') plan(); });
    return;
  }
  let meals = currentMeals();
  // A saved week can predate a change to where a dish belongs. Replace just that dish, or start over if nothing fits.
  for (let i; meals && (i = meals.findIndex((m) => !m.made && !belongs(m, s))) >= 0;) {
    meals = swapMeal(meals, i, facts());
    if (meals) { s.plan = meals.map((m) => m.recipe.id); save(); }
  }
  if (!meals) {
    const out = makePlan(facts(), Math.random, avoid);
    if (!out.meals) return stuck(out);
    meals = out.meals;
    keep(meals);
  }
  const cart = cartFor(meals, facts()), paid = spent(s), total = cart.total + paid, left = s.budget - total;
  const had = [...cart.home, ...cart.lines.filter((l) => l.have)].filter((l) => !s.bought[l.id]);
  const rules = [...s.prefs.map(prefName), ...s.dislikes.map((id) => `No ${FOOD[id].name.toLowerCase()}`)];
  const certified = ['halal', 'kosher'].filter((p) => s.prefs.includes(p)).join(' and ');
  const real = cart.lines.filter((l) => l.at.name && !l.at.mine).length, mine = cart.lines.filter((l) => l.at.mine).length, guess = cart.lines.length - real - mine;
  const source = [real && `${real} live from ${esc(s.branch.name)} at ${live.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`, mine && `${mine} set by you`, guess && `${guess} estimated`].filter(Boolean).join(', ');
  const past = Object.keys(s.pantry).filter((id) => FOOD[id] && isOld(s.pantry[id])), used = had;
  const extras = cart.total - cartFor(meals.filter((m) => !isExtra(m)), facts()).total;
  const eaten = meals.filter((m) => m.portion), n = (what) => eaten.filter((m) => m.meal === what).length;
  const plural = (k, word) => (k ? `${k} ${word}${k > 1 ? 's' : ''}` : '');
  const tally3 = [plural(eaten.filter((m) => !isExtra(m)).length, 'meal'), plural(n('Coffee'), 'coffee'), plural(n('Snack'), 'snack'), plural(n('Shake'), 'shake')].filter(Boolean).join(', ');
  const days = DAYS.filter((d) => s.days.includes(d)), goal = proteinGoal(s);
  const low = s.full ? days.filter((d) => dayTotal(meals, d, 'kcal') < s.kcal * 0.9) : [];
  const high = s.full ? days.filter((d) => dayTotal(meals, d, 'kcal') > s.kcal * 1.1) : [];
  const missing = [[+s.coffee, 'c', 'coffees'], [+s.snacks, 's', 'snacks'], [s.shakes !== '0', 'p', 'protein shakes']].filter(([want, slot]) => want && !poolFor(s, slot).length).map((x) => x[2]);
  const notes = [
    s.full && !low.length && !high.length && `Each day comes to about ${s.kcal.toLocaleString('en-US')} calories per person.`,
    low.length && `${low.join(', ')} ${low.length > 1 ? 'come' : 'comes'} in under ${s.kcal.toLocaleString('en-US')} calories. More snacks or fewer food rules would close the gap.`,
    high.length && `${high.join(', ')} ${high.length > 1 ? 'go' : 'goes'} over ${s.kcal.toLocaleString('en-US')} calories. Fewer coffees, snacks or shakes would bring ${high.length > 1 ? 'them' : 'it'} down.`,
    goal && !missing.includes('protein shakes') && (n('Shake') ? `Your protein goal is ${goal} g a day. We added ${plural(n('Shake'), 'shake')} where food fell short.` : `Your food already reaches your ${goal} g protein goal, so you don’t need shakes.`),
    missing.length && `None of our ${missing.join(' or ')} fit your food rules, so we left them out.`,
    extras > 0.5 && `Coffee, snacks and shakes make up ${money(extras)} of the total.`,
    used.length > 0 && `This week uses ${used.length === 1 ? used[0].name.toLowerCase() : `${used.length} foods`} you already have.`,
    store().bulk && !used.length && new Set(eaten.map((m) => m.recipe.id)).size < eaten.length * 0.7 && 'Club packs are big, so a first week can repeat meals. Leftovers carry over, which frees up money for more variety next week.',
    !store().bulk && !had.length && new Set(eaten.filter((m) => !isExtra(m)).map((m) => m.recipe.id)).size < eaten.filter((m) => !isExtra(m)).length * 0.6 && 'This budget is tight for your choices, so some dishes repeat. A higher budget brings more variety.',
    past.length && `Check your ${past.map((id) => FOOD[id].name.toLowerCase()).join(', ')}: past ${past.length > 1 ? 'their' : 'its'} best. <a href="#home">Update what’s at home</a>`,
  ].filter(Boolean);
  const tab = $('.plan')?.dataset.tab || 'week', done = eaten.filter((m) => m.made).length;
  const press = (id, label) => `<button type="button" data-tab="${id}" aria-pressed="${tab === id}">${label}</button>`;
  app.innerHTML = `<div class="plan" data-tab="${tab}">
    <div class="intro"><h1>Your week</h1>
      <p class="sub">${tally3} for ${people(s.people)} from <span translate="no">${storeName()}</span>.</p>
      <div class="spend ${left < 0 ? 'over' : ''}"><p><b>${money(total)}</b> of ${money(s.budget)}</p><meter min="0" max="${s.budget}" value="${Math.min(total, s.budget)}" aria-label="Budget used"></meter><p>${left < 0 ? `${money(-left)} over budget` : `${money(left)} left`}</p></div>
      ${left < 0 ? `<p class="note">Your prices or amounts changed, so this week no longer fits. Your meals are still here if you want to keep them.</p>${done ? '' : '<button type="button" class="go" data-shuffle>Rebuild under budget</button>'}` : ''}
      <p class="rules"><b>Change:</b> ${steps().slice(0, -1).map((x) => `<a href="#${x.id}">${x.nav.toLowerCase()}</a>`).join(', ')}</p>
      ${rules.length ? `<p class="rules"><b>Every meal follows:</b> ${rules.join(', ')}</p>` : ''}
      ${notes.length ? `<ul class="notes">${notes.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
      ${left < 0 || done ? '' : '<button type="button" class="quiet" data-shuffle>Shuffle the week</button>'}
      ${COMPARE}
      <button type="button" class="quiet" data-copy>Copy menu</button>
      <button type="button" class="quiet" data-export>Save ingredients list</button>
      <button type="button" class="quiet" data-finish>Finish this week</button></div>
    <div class="tabs" role="group" aria-label="Show">${press('week', 'Meals')}${press('list', 'Groceries')}${press('home', 'My ingredients')}</div>
    <section class="home" aria-label="My ingredients"><p class="fine">What’s in your kitchen now. Ticking a grocery adds it here, and marking a dish done takes out what it used. If an amount is off, change it.</p>${pantryPanel()}</section>
    <div class="week"><p class="track" role="status">${done === eaten.length ? 'Every dish is done. Finish the week to plan the next one.' : `${done} of ${eaten.length} dishes done`}</p>${days.map((d) => `<section><h2>${d}<small>${Math.round(dayTotal(meals, d, 'kcal')).toLocaleString('en-US')} calories, <br>${Math.round(dayTotal(meals, d, 'protein'))} g protein</small></h2><ul>${meals.map((m, i) => (m.day !== d || !m.portion ? '' : `
      <li class="${isExtra(m) ? 'extra' : ''}${m.made ? ' made' : ''}"><button type="button" class="meal" data-open="${i}">${m.recipe.sourced ? `<img src="./photos/${m.recipe.id}.jpg" alt="" loading="lazy" width="72" height="72">` : ''}<span>${eaten.length > days.length ? `<small>${m.meal}</small>` : ''}<b>${m.recipe.name}</b><small>${takes(m.recipe) ? `${takes(m.recipe)}, ` : ''}${Math.round(m.recipe.nutrition.kcal * m.portion)} calories, ${Math.round(m.recipe.nutrition.protein * m.portion)} g protein</small></span></button>
      <span class="acts">${m.made ? '' : `<button type="button" class="quiet" data-swap="${i}" aria-label="Swap ${m.recipe.name}">Swap</button>`}${doneButton(m, i)}</span></li>`)).join('')}</ul></section>`).join('')}</div>
    <aside class="list" aria-labelledby="list-title">
      <h2 id="list-title">Grocery list</h2>
      <p class="tally"></p>
      ${source ? `<p class="source"><b>Prices:</b> ${source}. Tap any price to correct it.</p>` : ''}
      ${live?.error && wantsLive() ? `<p class="note">${esc(live.error)} Showing estimates for now. <button type="button" class="link" data-retry>Try again</button></p>` : ''}
      ${AISLES.map((a) => { const L = cart.lines.filter((l) => l.aisle === a), B = Object.keys(s.bought).filter((id) => FOOD[id].aisle === a); return !L.length && !B.length ? '' : `<fieldset><legend>${a}</legend>${L.map((l) => `<div class="line"><label><input type="checkbox" name="got" value="${l.id}"><span>${l.name}<small>${esc(packed(l.id, l.qty * l.at.units, l.at.pack, l.qty * l.at.per))}${l.at.units > 1 || l.at.club ? ', club pack' : ''}${l.at.name && !l.at.mine ? `, ${esc(l.at.name)}` : ''}${l.at.sale ? ', on sale' : ''}</small>${l.piece ? `<small>Your recipes use ${about(l.id, l.amt)}</small>` : ''}${l.have ? `<small>You have ${about(l.id, l.have)}, this tops it up</small>` : ''}${l.over / l.at.per > 0.15 ? `<small>Leaves ${about(l.id, l.over)} for later</small>` : ''}</span></label>
          <button type="button" class="cost" data-price="${l.id}" aria-label="${money(l.cost)}, correct the price of ${l.name}">${money(l.cost)}<small>${l.at.mine ? 'yours' : l.at.name ? 'live' : 'est.'}</small></button></div>`).join('')}${B.map((id) => { const x = s.bought[id]; return `<div class="line"><label><input type="checkbox" name="got" value="${id}" checked><span>${FOOD[id].name}<small>${esc(packed(id, x.qty, x.pack, x.amt))}</small></span></label><span class="cost">${money(x.cost)}</span></div>`; }).join('')}</fieldset>`; }).join('')}
      ${had.some((l) => !l.qty) ? `<h3>Already at home</h3><ul class="have">${had.filter((l) => !l.qty).map((l) => `<li>${l.name}<small>Using ${about(l.id, l.amt)} of ${about(l.id, l.have)}, good until ${goodUntil(s.pantry[l.id].by)}</small></li>`).join('')}</ul>` : ''}
      <dl>${paid ? `<dt>Bought</dt><dd>${money(paid / (1 + CUSHION))}</dd><dt>Still to buy</dt>` : '<dt>Subtotal</dt>'}<dd>${money(cart.subtotal)}</dd><dt>${CUSHION * 100}% for tax and changes</dt><dd>${money(total - total / (1 + CUSHION))}</dd><dt class="sum">Total</dt><dd class="sum">${money(total)}</dd></dl>
      <div class="finish"><button type="button" class="quiet" data-finish>Finish this week</button><p class="fine">When you’re done, we’ll plan the next week around what’s left.</p></div>
      <p class="fine">You’ll need your own salt and pepper.${certified ? ` Buy ${certified}-certified meat and check labels on packaged food.` : s.prefs.length ? ' Check labels on packaged food, especially for allergies.' : ''}</p>
    </aside></div>`;
  tally();
}
// "2 × 1.5 lb pack, about 12 thighs"
const packed = (id, n, pack, amt) => `${/^(1 )?(each|ea)$/i.test(pack) ? n : `${n} × ${pack}`}${FOOD[id].piece ? `, about ${pieces(FOOD[id], amt)}` : ''}`;
const doneButton = (m, i) => `<button type="button" class="quiet done" data-done="${i}" aria-pressed="${!!m.made}" aria-label="${m.made ? 'Undo done for' : 'Mark done:'} ${esc(m.recipe.name)}">Done</button>`;
const tally = () => { const all = document.querySelectorAll('[name=got]'); $('.tally').textContent = `${[...all].filter((x) => x.checked).length} of ${all.length} in your cart`; };

function stuck(out) {
  cheapestWeek = out.week;
  const ways = out.cheapest
    ? [out.cheapest <= 1000 && `<button type="button" class="go" data-fix="budget" data-value="${out.cheapest}">Raise budget to ${money(out.cheapest, false)}</button>`, '<a class="quiet" href="#days">Cook fewer days</a>', (s.full || +s.coffee || +s.snacks || s.shakes !== '0') && '<a class="quiet" href="#extras">Change extras</a>', '<a class="quiet" href="#store">Change store</a>', COMPARE]
    : [...out.drop.map((p) => `<button type="button" class="go" data-fix="prefs" data-value="${p}">Drop “${prefName(p)}”</button>`),
      out.loosen.tools && '<a class="quiet" href="#kitchen">Add more tools</a>', out.loosen.dislikes && '<a class="quiet" href="#dislikes">Allow more ingredients</a>', '<a class="quiet" href="#prefs">Edit preferences</a>'];
  app.innerHTML = `<div class="wait"><h1>${out.cheapest ? `${money(s.budget, false)} won’t cover this week` : `No ${out.empty} fits everything you picked`}</h1>
    <p class="sub">${out.cheapest ? `The cheapest week we can build for ${people(s.people)} at ${storeName()} needs a budget of about ${money(out.cheapest, false)}.` : 'We won’t break a dietary rule to fill a gap. Change one of these and we’ll try again.'}</p>
    <div class="ways">${ways.filter(Boolean).join('')}</div></div>`;
}

const shut = '<form method="dialog"><button class="shut" aria-label="Close">×</button></form>';
const source = (url) => new URL(url).hostname.replace(/^www\./, '');
const share = (x) => { const near = [[0.25, 'a quarter'], [0.33, 'a third'], [0.5, 'half'], [0.67, 'two thirds'], [0.75, 'three quarters'], [1, 'all']].find(([n]) => Math.abs(x / n - 1) < 0.08); return near ? `${near[1]} of it` : x < 1 ? `about ${Math.round(x * 100)}% of it` : `about ${Math.round(x * 4) / 4} times the recipe`; };
const TAG = { egg: 'egg', dairy: 'dairy', fish: 'fish', shellfish: 'shellfish', nut: 'tree nuts', peanut: 'peanuts', sesame: 'sesame', soy: 'soy', gluten: 'bread, flour or pasta', meat: 'meat', beef: 'beef', pork: 'pork', lamb: 'lamb', alcohol: 'alcohol', honey: 'honey', corn: 'cornstarch' };
function recipe(i) {
  const m = currentMeals()[i], { recipe: r, day, meal, portion } = m;
  const n = Object.fromEntries(Object.entries(r.nutrition).map(([k, v]) => [k, v * portion]));
  const part = (r.size * portion * s.people) / r.helpings, swapped = r.items.filter((x) => x.instead), eats = +((r.per || 1) * (r.size || 1) * portion).toFixed(1);
  $('#recipe').innerHTML = `${shut}${r.sourced ? `<img class="photo" src="./photos/${r.id}.jpg" alt="${esc(r.name)}" width="350" height="350">` : ''}<p class="fine">${day} ${meal.toLowerCase()}${takes(r) ? `, ${takes(r).toLowerCase()}` : ''}</p><h2 id="recipe-name">${esc(r.name)}</h2>
    <p class="fine">${!r.sourced ? 'Our own simple idea, not a published recipe' : r.by === 'ogl' ? `<a href="${esc(r.source)}" target="_blank" rel="noopener">See the original recipe</a>. Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener">Open Government Licence v3.0</a>.` : `Recipe from <a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(source(r.source))}</a>${r.by === 'mdb' ? `, collected by <a href="https://www.themealdb.com/meal/${r.id.slice(1)}" target="_blank" rel="noopener">TheMealDB</a>` : ''}`}</p>
    <div class="tabs" role="tablist"><button type="button" role="tab" id="tab-ings" aria-controls="ings" aria-selected="true" data-part="ings">Ingredients</button><button type="button" role="tab" id="tab-steps" aria-controls="steps" aria-selected="false" tabindex="-1" data-part="steps">Instructions</button></div>
    <div id="ings" role="tabpanel" aria-labelledby="tab-ings"><h3>For ${people(s.people)}</h3>
      <ul class="ings">${r.items.map((x) => `<li><b>${about(x.id, x.amt * portion * s.people)}</b><span>${x.name}${x.piece ? `<small>About ${weight(x.amt * portion * s.people * x.piece.oz)}</small>` : ''}${x.said ? `<small>${x.instead ? `Instead of ${x.instead.toLowerCase()}, for your food rules. ` : ''}Full recipe: ${esc(x.said)}</small>` : ''}</span></li>`).join('')}</ul>
      ${r.sourced ? `<p class="fine">${Math.abs(part - 1) < 0.08 ? 'This is the full recipe.' : `The full recipe serves ${r.serves}, so you’re making ${share(part)}.`} Salt, pepper and water aren’t listed.</p>` : ''}
      <h3>Nutrition per person</h3><dl class="facts">${[['Calories', n.kcal, ''], ['Protein', n.protein, ' g'], ['Carbs', n.carbs, ' g'], ['Fat', n.fat, ' g'], ['Fiber', n.fiber, ' g'], ['Sugar', n.sugar, ' g'], ['Sodium', n.sodium, ' mg']].map(([k, v, u]) => `<div><dt>${k}</dt><dd>${Math.round(v)}${u}</dd></div>`).join('')}</dl>
      <p class="fine">${r.facts ? `From the recipe’s publisher${eats > 1.05 || eats < 0.95 ? `, for ${eats} of its servings` : ''}${swapped.length || r.items.length < r.ings.length ? ', adjusted for your food rules' : ''}.${r.facts.sodium == null ? ' Sodium is added up from the ingredients.' : ''}` : 'Added up from the ingredients.'}</p></div>
    <div id="steps" role="tabpanel" aria-labelledby="tab-steps" hidden>
      ${r.sourced && Math.abs(part - 1) >= 0.08 ? `<p class="note">These steps are for the full recipe. You’re making ${share(part)}, so use the amounts under Ingredients.</p>` : ''}
      ${swapped.length ? `<p class="note">For your food rules, use ${swapped.map((x) => `${x.name.toLowerCase()} where the steps say ${x.instead.toLowerCase()}`).join(', and ')}.</p>` : ''}
      ${r.also ? `<p class="note">The steps also mention ${r.also.map((x) => TAG[x]).join(', ')}, which isn’t in the recipe’s ingredient list or on your grocery list.</p>` : ''}
      <div class="how">${r.steps ? `<ol>${r.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>${r.by === 'ef' ? `<p class="fine">Shortened in our own words. Full version: <a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(source(r.source))}</a></p>` : ''}` : r.sourced ? '<p role="status">Getting the instructions…</p>' : `<ol><li>${r.prep}</li><li>${r.how[r.method]}</li><li>${r.end}</li></ol>`}</div></div>
    <div class="ways"><button type="button" class="${m.made ? 'quiet' : 'go'}" data-done="${i}">${m.made ? 'Not made after all' : 'Mark as done'}</button></div>`;
  $('#recipe').showModal();
  $('#recipe').scrollTop = 0;
  if (r.sourced && !r.steps) loadSteps(r);
}
// TheMealDB’s instructions belong to their authors, so they are read from TheMealDB when you open a recipe, not stored in this app.
const loaded = {};
async function loadSteps(r) {
  const box = $('#steps .how'), link = `<a href="${esc(r.source)}" target="_blank" rel="noopener">${esc(source(r.source))}</a>`;
  try {
    loaded[r.id] ||= (await (await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${r.id.slice(1)}`, { signal: AbortSignal.timeout(12000) })).json()).meals[0].strInstructions;
    const lines = loaded[r.id].split(/[\r\n]+/).map((x) => x.replace(/^\W*(step\s*\d+\W*|\d+[.):]\s+|\d+$)/i, '').replace(/^[▢•*-]\s*/, '').trim()).filter((x) => /[a-z]/i.test(x));
    if (!lines.length) throw new Error('empty');
    if (box.isConnected) box.innerHTML = `<ol>${lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p class="fine">Original recipe: ${link}</p>`;
  } catch {
    if (box.isConnected) box.innerHTML = `<p>We couldn’t load the instructions just now. Read them at ${link}, or <button type="button" class="link" data-again="${r.id}">try again</button>.</p>`;
  }
}

// A week built around leftovers can cost far too much without them.
const needsLeftovers = () => { const meals = currentMeals(); return !!meals && cartFor(meals, { ...facts(), ...emptyKitchen(s) }).total > s.budget; };
function askClear() {
  const n = Object.keys(s.pantry).length, ticked = Object.keys(s.bought).length;
  $('#clear').innerHTML = `${shut}<h2 id="clear-name">Clear all ingredients?</h2>
    <p class="sub">This removes ${n === 1 ? 'the 1 food' : `all ${n} foods`} you have at home${ticked ? ' and unticks your groceries' : ''}. You can’t undo it.${needsLeftovers() ? ' This week relies on that food, so we’ll plan a new one that fits your budget.' : s.plan ? ' Your meals stay, but your grocery list may cost more.' : ''}</p>
    <div class="ways"><button type="button" class="go" data-cleared>Clear all</button><button type="button" class="quiet" data-keep>Keep them</button></div>`;
  $('#clear').showModal();
}
function clearKitchen() {
  const replan = needsLeftovers();
  Object.assign(s, emptyKitchen(s), replan && { plan: null, made: {} });
  save();
  $('#clear').close();
  if (document.body.dataset.step === 'plan') plan(); else $('.pantry').innerHTML = pantryView();
  $('[name=findhome]').focus({ preventScroll: true });
  say(`Cleared. ${replan ? 'Your new week starts fresh.' : 'You’re starting fresh.'}`);
}
// A dish you made: its ingredients come out of your kitchen. Pressing again puts them back.
function toggleDone(i) {
  const meals = currentMeals(), m = meals[i], ticked = Object.keys(s.bought).length;
  Object.assign(s, m.made ? uncook(s, i) : cook(facts(), meals, i));
  save();
  const y = scrollY, more = Object.keys(s.bought).length - ticked;
  $('#recipe').close();
  plan();
  scrollTo(0, y);
  $(`[data-done="${i}"]`)?.focus({ preventScroll: true });
  say(m.made ? `${m.recipe.name} is back on your list, and so are its ingredients.` : `Done. We took its ingredients out of your kitchen${more > 0 ? ` and ticked off ${more} grocer${more > 1 ? 'ies' : 'y'} it needed` : ''}.`);
}
function finish() {
  const meals = currentMeals(), lines = cartFor(meals, facts()).lines, open = meals.map((m, i) => ({ ...m, i })).filter((m) => m.portion && !m.made), fresh = open.length === meals.filter((m) => m.portion).length;
  $('#finish').innerHTML = `${shut}<h2 id="finish-name">Finish this week</h2>
    <p class="sub">We’ll plan next week around what’s left in your kitchen.</p>
    <form data-week>${open.length ? `<fieldset class="cooked"><legend>${fresh ? 'Which of these did you make?' : 'These aren’t marked done. Did you make any?'}</legend>${open.map((m) => `<label><input type="checkbox" name="cooked" value="${m.i}" ${fresh ? 'checked' : ''}><span>${esc(m.recipe.name)}<small>${m.day} ${m.meal.toLowerCase()}</small></span></label>`).join('')}</fieldset>` : '<p class="note">You made every dish.</p>'}
    ${lines.length ? `<fieldset class="cooked"><legend>Groceries</legend><label><input type="checkbox" name="rest" ${Object.keys(s.bought).length ? '' : 'checked'}><span>I bought everything still on the list<small>${lines.length} item${lines.length > 1 ? 's aren’t' : ' isn’t'} ticked off</small></span></label></fieldset>
    <label class="shopped">When did you shop?<input type="date" name="shopped" value="${s.since || today()}" max="${today()}" required></label>
    <p class="fine">We use this to tell when leftovers go bad.</p>` : ''}
    <div class="ways"><button class="go">Save and plan next week</button></div></form>`;
  $('#finish').showModal();
}
function finishWeek(form) {
  const meals = currentMeals(), old = s.plan, { rest, shopped } = form.elements, day = shopped ? noon(shopped.value) : new Date();
  if (rest?.checked) for (const l of cartFor(meals, facts()).lines) Object.assign(s, buy(facts(), l, day));
  for (const x of form.querySelectorAll('[name=cooked]:checked')) Object.assign(s, cook(facts(), currentMeals(), +x.value, day));
  Object.assign(s, { plan: null, bought: {}, made: {} });
  save();
  $('#finish').close();
  $('.plan').dataset.tab = 'week';
  plan(old);
  scrollTo(0, 0);
  say('Leftovers saved. Here’s next week.');
}

function compare() {
  const meals = currentMeals(), { budget } = facts();
  compared = compareStores(s, priceBook, meals);
  const now = compared.find((x) => x.store.id === s.store), best = compared[0];
  // The comparison looks harder than the first try did, so pass on a lower figure for this store.
  if (!meals && now.total > budget && now.total < cartFor(cheapestWeek, facts()).total) stuck({ cheapest: Math.ceil(now.total / 5) * 5, week: now.week });
  const gap = (x) => { const d = Math.ceil(now.total) - Math.ceil(x.total); return x === now ? 'your store now' : d ? `${money(Math.abs(d), false)} ${d > 0 ? 'less' : 'more'}` : 'about the same'; };
  $('#stores').innerHTML = `${shut}<h2 id="stores-name">${best === now ? `${storeName()} is already your cheapest` : `${best.store.name} is your cheapest`}</h2>
    <p class="sub">${meals ? Object.keys(s.bought).length ? 'What’s left to buy for the same meals, priced at each store.' : 'The same meals, priced at each store.' : `The cheapest week at each store. ${best.total > budget ? 'None of them fit' : `${compared.filter((x) => x.total <= budget).length} fit`} your ${money(s.budget, false)} budget.`} All your other answers stay as they are.</p>
    <ol class="compare">${compared.map((x) => `<li><button type="button" data-pick="${x.store.id}" ${x === now ? 'aria-current="true"' : ''}><span><b translate="no">${x.store.name}</b><small>${gap(x)}${x.store.bulk ? ', needs a membership' : ''}</small></span><span><b>${money(Math.ceil(x.total), false)}</b><small>${x.total <= budget ? 'in budget' : 'over budget'}</small></span></button></li>`).join('')}</ol>
    <p class="fine">Based on each chain’s typical prices${Object.values(s.mine).some((m) => Object.keys(m).length) ? ' and the prices you corrected' : ''}, so treat these as estimates. Some of these stores may not be near you.</p>`;
  $('#stores').showModal();
}
function pickStore(id) {
  const { week, total } = compared.find((x) => x.store.id === id), same = currentMeals(), { budget } = facts();
  $('#stores').close();
  if (id === s.store && same) return;
  const { bought, made } = s;
  answer({ store: id, branch: null });
  if (total <= budget) { keep(same || makePlan(facts()).meals || week); if (same) { Object.assign(s, { bought, made }); save(); } }
  if (location.hash === '#plan') show();
  say(`Now shopping at ${storeName()}.`);
}

async function copyMenu() {
  const meals = currentMeals();
  const { text, html } = menuFor(meals, { store: store().name, budget: money(s.budget, false), total: money(cartFor(meals, facts()).total + spent(s)), people: people(s.people) });
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([text], { type: 'text/plain' }), 'text/html': new Blob([html], { type: 'text/html' }) })]);
    say('Menu copied. Paste it anywhere.');
  } catch { // some browsers block copying, so show the text to copy by hand
    $('#menu').innerHTML = `${shut}<h2 id="menu-name">Copy your menu</h2><p class="sub">Your browser blocked automatic copying. The text is selected, so copy it from here.</p><textarea readonly rows="14" aria-labelledby="menu-name">${esc(text)}</textarea>`;
    $('#menu').showModal();
    $('#menu textarea').select();
  }
}

async function saveIngredients() {
  const cart = cartFor(currentMeals(), facts());
  const buy = cart.lines.map((l) => ({ ...l, detail: `${packed(l.id, l.qty * l.at.units, l.at.pack, l.qty * l.at.per)}, ${money(l.cost)} (recipes use ${about(l.id, l.amt)})` }));
  const home = Object.entries(s.pantry).filter(([id, x]) => FOOD[id] && !isOld(x)).map(([id, x]) => ({ name: FOOD[id].name, detail: `${about(id, x.amt)}, good until ${goodUntil(x.by)}` })).sort((a, b) => a.name.localeCompare(b.name));
  const text = ingredientsFor(buy, home, { store: store().name, people: people(s.people), total: money(cart.total) });
  // The leading mark tells Notepad and iPhone previews it is UTF-8, so × and ½ show correctly.
  const file = new File(['\ufeff', text], `ingredients-${today()}.txt`, { type: 'text/plain' });
  // Phones and tablets get the share sheet, because downloads are unreliable in an app opened from the home screen.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  say('Ingredients list saved.');
}

function editPrice(id) {
  const { at } = cartFor(currentMeals(), facts()).lines.find((l) => l.id === id);
  const pack = at.units > 1 ? `${at.units} × ${at.pack}` : at.pack;
  $('#price').innerHTML = `${shut}<h2 id="price-name">${FOOD[id].name}</h2>
    <form data-id="${id}"><label for="shelf">Shelf price for ${/^(1 )?(each|ea)$/i.test(pack) ? 'one' : esc(pack)}</label>
    <div class="dollar"><span aria-hidden="true">$</span><input id="shelf" type="number" inputmode="decimal" min="0.01" max="500" step="0.01" autocomplete="off" required value="${at.price.toFixed(2)}"></div>
    <p class="fine">We’ll remember this for ${storeName()}.</p>
    <div class="ways"><button class="go">Save price</button>${at.mine ? '<button type="button" class="quiet" data-forget>Remove my price</button>' : ''}</div></form>`;
  $('#price').showModal();
  $('#shelf').select();
}
function setMine(id, entry) {
  const { [id]: old, ...rest } = s.mine[s.store] || {};
  s.mine = { ...s.mine, [s.store]: entry ? { ...rest, [id]: entry } : rest };
  save();
  $('#price').close();
  plan();
  $(`[data-price="${id}"]`)?.focus();
}

async function findBranches() {
  const box = $('.branches'), zip = $('#zip').value.trim();
  $('.error').textContent = '';
  if (!/^\d{5}$/.test(zip)) { $('.error').textContent = 'Enter a 5-digit ZIP code.'; return $('#zip').focus(); }
  box.innerHTML = '<p>Looking for stores…</p>';
  try {
    const list = await api(`branches?${new URLSearchParams({ zip, chain: store().name.replace('’', "'") })}`);
    if (!box.isConnected) return;
    box.innerHTML = list.length ? branchList(list) : `<p>No ${storeName()} within 30 miles of ${zip}. Try another ZIP code or change store.</p>`;
  } catch (e) { box.textContent = e.message; }
}

// --- events
document.addEventListener('submit', (e) => {
  if (e.target.method === 'dialog') return;
  e.preventDefault();
  if ('week' in e.target.dataset) return finishWeek(e.target);
  if (e.target.dataset.id) {
    const { id } = e.target.dataset, { at } = cartFor(currentMeals(), facts()).lines.find((l) => l.id === id);
    return setMine(id, { price: +$('#shelf').value, per: at.per, pack: at.pack, units: at.units, mine: true });
  }
  const S = steps(), n = S.findIndex((x) => x.id === document.body.dataset.step), problem = S[n].error?.();
  if (problem) { $('.error').textContent = problem; ([...app.querySelectorAll('input:invalid')].find((x) => x.offsetParent) || $('input', app)).focus(); return; }
  s.seen = Math.max(s.seen, n + 1);
  save();
  location.hash = s.done ? 'plan' : S[n + 1].id; // show() stops at any step that still needs an answer
});

document.addEventListener('input', (e) => {
  const { name, value, checked, dataset } = e.target;
  if ($('.error')) $('.error').textContent = '';
  if (name === 'store') answer({ store: value, branch: null });
  if (name === 'zip') { s.zip = value; save(); }
  if (name === 'branch') answer({ branch: { id: value, name: dataset.name, address: dataset.address } });
  if (name === 'budget' || name === 'budgetslide') {
    answer({ budget: Math.floor(+value) });
    $(name === 'budget' ? '[name=budgetslide]' : '#budget').value = s.budget;
  }
  if (['days', 'meals', 'prefs', 'tools', 'dislikes', 'have'].includes(name)) answer({ [name]: toggled(s[name], value, checked) });
  if (name === 'full') {
    answer({ full: !!value });
    if (value && !+s.snacks) $('[name=snacks][value="2"]').click(); // a full day is hard to reach on three meals
  }
  if (['coffee', 'snacks', 'kcal'].includes(name)) answer({ [name]: +value });
  if (['shakes', 'weight', 'active'].includes(name)) { answer({ [name]: value }); $('.goal').textContent = goalText(); }
  if (name === 'tools') kitchen?.set(value, checked);
  if (name === 'got') {
    const line = checked && cartFor(currentMeals(), facts()).lines.find((l) => l.id === value);
    Object.assign(s, line ? buy(facts(), line) : unbuy(s, value));
    save();
    const list = $('.list').scrollTop, y = scrollY;
    plan();
    $('.list').scrollTop = list;
    scrollTo(0, y);
    $(`[name=got][value="${value}"]`)?.focus({ preventScroll: true });
  }
  if (name === 'findhome') {
    const q = value.trim().toLowerCase().replace(/(es|s)$/, '');
    const hits = q.length < 2 ? [] : Object.values(FOOD).filter((f) => f.name.toLowerCase().includes(q)).sort((a, b) => a.name.toLowerCase().indexOf(q) - b.name.toLowerCase().indexOf(q)).slice(0, 12);
    $('.add').innerHTML = hits.map((f) => `<button type="button" class="quiet" data-add="${f.id}">${f.name}</button>`).join('') || (q.length < 2 ? '' : '<p class="fine">No match. Try a simpler word.</p>');
  }
  if (name === 'find') {
    const q = value.trim().toLowerCase().replace(/(es|s)$/, '');
    let hits = 0;
    for (const set of document.querySelectorAll('.foods')) {
      let any = 0;
      for (const l of set.querySelectorAll('label')) { l.hidden = !l.textContent.toLowerCase().includes(q); any += !l.hidden; }
      set.hidden = !any;
      hits += any;
    }
    $('.none').hidden = !!hits;
    $('.none').textContent = hits ? '' : `None of our recipes use “${value.trim()}”, so you won’t see it.`;
  }
});
function showPart(part) {
  for (const b of document.querySelectorAll('[data-part]')) { const on = b.dataset.part === part; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(`#${b.dataset.part}`).hidden = !on; }
}
document.addEventListener('keydown', (e) => {
  if (e.target.dataset?.part && /^Arrow(Left|Right)$/.test(e.key)) { const next = e.target.dataset.part === 'ings' ? 'steps' : 'ings'; showPart(next); $(`[data-part=${next}]`).focus(); }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'zip') { e.preventDefault(); findBranches(); } });

document.addEventListener('click', (e) => {
  if (e.target.tagName === 'DIALOG') return e.target.close(); // tapped the backdrop
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('find' in d) findBranches();
  if (d.people) {
    answer({ people: Math.min(10, Math.max(1, s.people + +d.people)) });
    $('.top').innerHTML = table();
    $('output').textContent = people(s.people);
  }
  if ('alldays' in d) { answer({ days: [...DAYS] }); for (const x of document.querySelectorAll('[name=days]')) x.checked = true; }
  if (d.open) recipe(+d.open);
  if (d.part) showPart(d.part);
  if (d.again) loadSteps(RECIPES.find((x) => x.id === d.again));
  if ('finish' in d) finish();
  if (d.done) toggleDone(+d.done);
  if (d.add) { const f = FOOD[d.add]; setPantry(f.id, { amt: (s.pantry[f.id]?.amt || 0) + (f.per > 1 ? f.per : 1), by: freshUntil(f.id) }); $('[name=findhome]').value = ''; $('.add').innerHTML = ''; $('[name=findhome]').focus(); say(`Added ${f.name.toLowerCase()}. Adjust the amount if you have more or less.`); }
  for (const [key, sign] of [['more', 1], ['less', -1]]) if (d[key]) {
    const amt = s.pantry[d[key]].amt + sign * pantryStep(FOOD[d[key]]);
    setPantry(d[key], amt > 0.01 ? { amt } : null);
    ($(`[data-${key}="${d[key]}"]`) || $('[name=findhome]')).focus();
  }
  if (d.froze) { const day = new Date(); day.setDate(day.getDate() + 90); setPantry(d.froze, { by: day.toLocaleDateString('en-CA') }); $(`[data-more="${d.froze}"]`).focus(); }
  // Checked by eye: trust it for a few more days, then ask again.
  if (d.fresh) { const day = new Date(); day.setDate(day.getDate() + 4); setPantry(d.fresh, { by: day.toLocaleDateString('en-CA') }); $(`[data-more="${d.fresh}"]`).focus(); }
  if (d.gone) { setPantry(d.gone, null); $('[name=findhome]').focus(); }
  if ('clear' in d) askClear();
  if ('keep' in d) $('#clear').close();
  if ('cleared' in d) clearKitchen();
  if (d.price) editPrice(d.price);
  if ('compare' in d) compare();
  if ('copy' in d) copyMenu();
  if ('export' in d) saveIngredients();
  if (d.pick) pickStore(d.pick);
  if ('forget' in d) setMine(b.form.dataset.id, null);
  if ('retry' in d) { live = null; plan(); }
  if ('shuffle' in d) {
    const out = makePlan({ ...facts(), since: null }, Math.random, s.plan);
    // With groceries already bought, there may be too little budget left for a different week. Then this one stays.
    if (!out.meals && Object.keys(s.bought).length) return say('There isn’t enough budget left for a different week. Try swapping single dishes.');
    const old = s.plan; s.plan = null;
    if (out.meals) keep(out.meals);
    plan(old);
    say('New week ready.');
    $('[data-shuffle]')?.focus();
  }
  if (d.swap) {
    const next = swapMeal(currentMeals(), +d.swap, facts());
    if (!next) return say('No other meal fits your rules and budget here.');
    const y = scrollY;
    keep(next);
    plan();
    scrollTo(0, y);
    $(`[data-swap="${d.swap}"]`).focus({ preventScroll: true });
    say(`Swapped in ${next[d.swap].recipe.name}. Your grocery list is updated.`);
  }
  if (d.tab) {
    $('.plan').dataset.tab = d.tab;
    for (const t of document.querySelectorAll('.tabs button')) t.setAttribute('aria-pressed', t === b);
  }
  if (d.fix === 'budget') { answer({ budget: +d.value }); keep(cheapestWeek); show(); }
  if (d.fix === 'prefs') { answer({ prefs: s.prefs.filter((p) => p !== d.value) }); show(); }
});

// Weeks saved before 6.7.0 kept ticked groceries as a plain list. Move them into the kitchen.
if (s.got) {
  const got = s.got, meals = got.length && currentMeals();
  if (meals) for (const l of cartFor(meals, facts()).lines) if (got.includes(l.id)) Object.assign(s, buy(facts(), l, s.since ? noon(s.since) : undefined));
  delete s.got;
  save();
}
addEventListener('hashchange', show);
liveReady = await api('status').then((x) => x.live, () => false);
show();
