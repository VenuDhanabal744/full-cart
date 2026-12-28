import test from 'node:test';
import assert from 'node:assert/strict';
import { makePlan, menuFor, STYLE, compareStores, cartFor, poolFor, swapMeal, belongs, slots, dayTotal, proteinGoal } from './planner.js';
import { PREFS, RECIPES, FOOD, TOOLS, DAYS, MEALS, STORES } from './data.js';

const base = { store: 'walmart', budget: 65, people: 2, days: DAYS.slice(0, 5), meals: ['Dinner'], prefs: [], tools: TOOLS.map((t) => t.id), dislikes: [] };
const all = PREFS.flatMap((g) => g.items);

test('data is well formed', () => {
  const tools = new Set(TOOLS.map((t) => t.id));
  assert.equal(new Set(RECIPES.map((r) => r.id)).size, RECIPES.length);
  for (const f of Object.values(FOOD)) {
    assert.ok(f.per > 0 && f.price > 0 && f.aisle && Object.values(f.nutrition).every(Number.isFinite), f.id);
    if (f.swap) assert.ok(FOOD[f.swap], f.id);
  }
  for (const r of RECIPES) {
    for (const i of r.ings) assert.ok(FOOD[i.id] && i.amt > 0, `${r.name}: ${i.id}`);
    for (const m of Object.keys(r.how)) if (m) for (const t of m.split('+')) assert.ok(tools.has(t), `${r.name}: ${t}`);
  }
});

test('every plan is under budget and has no banned ingredient or missing tool', () => {
  for (const p of all) for (const store of STORES) {
    const s = { ...base, store: store.id, budget: 120, prefs: [p.id], dislikes: ['onion'], tools: ['stove', 'pan', 'pot', 'oven', 'sheet'] };
    const plan = makePlan(s);
    if (!plan.meals) { assert.ok(plan.cheapest > s.budget, `${p.id} at ${store.id} has no recipes`); continue; }
    assert.equal(plan.meals.length, 5);
    assert.ok(cartFor(plan.meals, s).total <= s.budget);
    for (const { recipe } of plan.meals) {
      for (const i of recipe.items) {
        assert.notEqual(i.id, 'onion');
        for (const t of p.ban || []) assert.ok(!i.tags.has(t), `${p.id}: ${recipe.name} has ${i.name}`);
      }
      if (recipe.method) for (const t of recipe.method.split('+')) assert.ok(s.tools.includes(t));
      if (p.ok) assert.ok(p.ok(recipe.nutrition, recipe, recipe.items));
    }
  }
});

test('the default $65 for two works, and swaps stay under budget', () => {
  const { meals } = makePlan(base);
  assert.ok(meals);
  const next = swapMeal(meals, 0, base);
  assert.notEqual(next[0].recipe.id, meals[0].recipe.id);
  assert.ok(cartFor(next, base).total <= 65);
});

test('kosher never mixes meat with dairy or fish', () => {
  for (const r of poolFor({ ...base, prefs: ['kosher'] }, 'd')) {
    const has = (t) => r.items.some((i) => i.tags.has(t));
    assert.ok(!(has('meat') && (has('dairy') || has('fish'))), r.name);
  }
});

test('no tools still leaves no-cook meals', () => {
  for (const slot of ['b', 'l', 'd']) assert.ok(poolFor({ ...base, tools: [] }, slot).length > 2);
});

test('impossible asks explain themselves instead of breaking a rule', () => {
  const broke = makePlan({ ...base, budget: 10, people: 8, days: DAYS, meals: MEALS });
  assert.ok(broke.cheapest > 10);
  assert.equal(broke.week.length, 21);
  assert.ok(cartFor(broke.week, { ...base, people: 8 }).total <= broke.cheapest, 'the suggested budget covers the suggested week');
  const clash = makePlan({ ...base, prefs: ['vegan', 'whole30', 'highprotein'] });
  assert.equal(clash.empty, 'dinner');
  assert.ok(clash.drop.length);
});

test('real prices beat estimates, but never for certified meat', () => {
  const s = { ...base, prices: { onion: { price: 3, per: 2, pack: '1 lb', name: 'Onions' }, beef: { price: 1, per: 16, pack: '1 lb', name: 'Beef' } } };
  const meals = [{ recipe: { items: [{ id: 'onion', amt: 1 }, { id: 'beef', amt: 4 }] } }];
  const price = (x) => Object.fromEntries(cartFor(meals, x).lines.map((l) => [l.id, l.cost]));
  assert.deepEqual(price(s), { onion: 3, beef: 1 });
  assert.ok(price({ ...s, prefs: ['halal'] }).beef > 1);
  assert.equal(price({ ...s, prefs: ['halal'], prices: { beef: { price: 9, per: 16, pack: '1 lb', mine: true } } }).beef, 9);
  const plan = makePlan({ ...base, prices: Object.fromEntries(Object.values(FOOD).map((f) => [f.id, { price: f.price * 1.3, per: f.per, pack: f.pack, name: f.name }])), budget: 90 });
  assert.ok(plan.meals && cartFor(plan.meals, { ...base, prices: {} }).total < 90);
});

const day = { ...base, budget: 150, people: 1, full: true, kcal: 2000, coffee: 1, snacks: 2, shakes: '0', have: [], weight: 170, active: 1.6 };

test('a whole day reaches its calories, on budget, inside the food rules', () => {
  for (const [prefs, kcal] of [[[], 2000], [[], 3000], [['vegan'], 2000], [['healthy'], 2000], [['keto', 'nutfree'], 2000]]) {
    const s = { ...day, prefs, kcal };
    const { meals } = makePlan(s);
    assert.ok(meals && cartFor(meals, s).total <= s.budget, `${prefs} ${kcal}`);
    for (const d of s.days) assert.ok(Math.abs(dayTotal(meals, d, 'kcal') / kcal - 1) <= 0.1, `${prefs} ${kcal}: ${dayTotal(meals, d, 'kcal')}`);
    for (const m of meals) {
      const n = Object.fromEntries(Object.entries(m.recipe.nutrition).map(([k, v]) => [k, v * m.portion]));
      if (m.portion) for (const p of prefs) { const rule = all.find((x) => x.id === p); assert.ok(!rule.ok || rule.ok(n, m.recipe, m.recipe.items), `${p}: ${m.recipe.name} × ${m.portion}`); }
    }
    const i = meals.findIndex((m) => m.meal === 'Coffee'), next = swapMeal(meals, i, s);
    if (next) assert.ok(cartFor(next, s).total <= s.budget);
  }
});

test('shakes fill a protein gap, and powder you own is free', () => {
  const s = { ...day, shakes: 'auto', budget: 170 };
  assert.equal(proteinGoal(s), 125);
  const { meals } = makePlan(s);
  for (const d of s.days) assert.ok(dayTotal(meals, d, 'protein') >= 112, dayTotal(meals, d, 'protein'));
  const one = [{ day: 'Monday', meal: 'Shake', portion: 1, recipe: poolFor(s, 'p')[0] }];
  assert.ok(cartFor(one, s).total - cartFor(one, { ...s, have: ['powder'] }).total > 25);
});

test('extras that break a food rule are left out, not forced in', () => {
  assert.ok(!slots({ ...day, prefs: ['paleo'], shakes: '2' }).some((x) => x.meal === 'Shake'));
  for (const slot of ['c', 's', 'p']) for (const r of poolFor({ ...day, prefs: ['vegan', 'nutfree'] }, slot)) assert.ok(!r.items.some((i) => ['dairy', 'egg', 'honey', 'nut'].some((t) => i.tags.has(t))), r.name);
});

test('comparing stores ranks them by what you would pay, with your own prices counted', () => {
  const s = { ...base, budget: 20 }, none = () => ({});
  const rows = compareStores(s, none);
  assert.equal(rows.length, STORES.length - 1); // not "Another store"
  rows.forEach((r, i) => assert.ok(!i || r.total >= rows[i - 1].total));
  const cost = (list, id) => list.find((r) => r.store.id === id).total;
  assert.ok(cost(rows, 'aldi') < cost(rows, 'wholefoods'));
  const { meals } = makePlan({ ...base, budget: 90 });
  for (const r of compareStores(base, none, meals)) assert.equal(r.total, cartFor(meals, { ...base, store: r.store.id }).total);
  const cheap = Object.fromEntries(cartFor(meals, base).lines.map((l) => [l.id, { price: 0.01, per: l.per, pack: l.pack, mine: true }]));
  assert.equal(compareStores(base, (id) => (id === 'publix' ? cheap : {}), meals)[0].store.id, 'publix');
});

test('a bigger budget buys different food, and a shuffle brings a new week', () => {
  const at = (budget, avoid) => { const s = { ...base, budget }; const { meals } = makePlan(s, Math.random, avoid); return { ids: meals.map((m) => m.recipe.id), total: cartFor(meals, s).total }; };
  const avg = (budget) => [1, 2, 3, 4, 5].reduce((t) => t + at(budget).total / 5, 0);
  assert.ok(avg(120) > avg(45) * 1.4);
  const first = at(65).ids, next = at(65, first).ids;
  assert.ok(next.filter((id) => first.includes(id)).length <= 1);
  for (let k = 0; k < 10; k++) assert.ok(new Set(at(40).ids).size >= 3, 'a tight budget still gets some variety');
  // Five dinners should not be five curries: over ten weeks, no style averages near half the dinners.
  let most = 0;
  for (let k = 0; k < 10; k++) {
    const n = {};
    for (const m of makePlan(base).meals) for (const i of m.recipe.items) if (STYLE.has(i.id)) n[i.id] = (n[i.id] || 0) + 1;
    most += Math.max(...Object.values(n)) / 10;
  }
  assert.ok(most < 2.3, `most alike: ${most}`);
});

test('the copied menu has the store, budget and every dish that is eaten', () => {
  const meal = (day, what, name, portion = 1) => ({ day, meal: what, portion, recipe: { name } });
  const { text, html } = menuFor([meal('Monday', 'Dinner', 'Turkey chili'), meal('Monday', 'Snack', 'Walnuts', 0), meal('Friday', 'Lunch', 'Minestrone')], { store: 'Stop & Shop', budget: '$65', total: '$62.37', people: '2 people' });
  assert.equal(text, 'Weekly menu\n\nStore: Stop & Shop\nBudget: $65 (about $62.37 planned)\nFor: 2 people\n\nMonday\nDinner: Turkey chili\n\nFriday\nLunch: Minestrone');
  assert.ok(html.includes('<b>Store: Stop &amp; Shop</b>') && html.includes('<br>Dinner: Turkey chili<br>'));
});

test('dishes only show up at meals they belong to', () => {
  const where = Object.fromEntries(RECIPES.map((r) => [r.id, r.slot]));
  const allowed = { Breakfast: 'b', Lunch: 'lm', Dinner: 'dm' };
  for (const r of RECIPES) {
    assert.ok('bldmcsp'.includes(r.slot) && r.slot.length === 1, `${r.name} needs a meal`);
    // Catches a new breakfast dish filed under the wrong meal.
    if ('dm'.includes(r.slot)) assert.doesNotMatch(r.name, /omelet|scrambl|frittata|pancake|waffle|\boat|granola|cereal|porridge|smoothie|parfait|bagel|toast|\bhash|breakfast/i);
  }
  for (const budget of [90, 200]) for (const prefs of [[], ['vegetarian'], ['highprotein']]) {
    const s = { ...base, budget, days: DAYS, meals: MEALS, prefs };
    let { meals } = makePlan(s);
    if (!meals) continue;
    for (let i = 0; i < meals.length; i++) meals = swapMeal(meals, i, s) || meals;
    for (const m of [...meals, ...makePlan(s).meals]) assert.ok(allowed[m.meal].includes(where[m.recipe.id]), `${m.recipe.name} at ${m.meal}`);
  }
  // Even with no tools at all, dinner may borrow from lunch but never from breakfast.
  for (const p of [null, ...all]) for (const tools of [[], base.tools]) for (const slot of ['l', 'd']) {
    assert.ok(poolFor({ ...base, tools, prefs: p ? [p.id] : [] }, slot).every((r) => 'lmd'.includes(r.slot)));
  }
  const omelette = RECIPES.find((r) => /omelette/.test(r.id));
  assert.ok(belongs({ meal: 'Breakfast', recipe: omelette }, base) && !belongs({ meal: 'Dinner', recipe: omelette }, base));
});
