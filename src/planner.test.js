import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { grams } from '../scripts/recipes.js';
import { foodFor } from '../scripts/ingredients.js';
import { makePlan, buy, unbuy, cook, uncook, spent, atHome, freshUntil, fit, menuFor, ingredientsFor, emptyKitchen, STYLE, compareStores, cartFor, poolFor, swapMeal, belongs, slots, dayTotal, proteinGoal } from './planner.js';
import { PREFS, RECIPES, FOOD, TOOLS, DAYS, MEALS, STORES, CLUB, AISLES } from './data.js';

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

for (const part of [0, 1, 2]) test(`every plan is under budget and has no banned ingredient or missing tool, stores part ${part + 1} of 3`, () => {
  for (const p of all) for (const store of STORES.filter((_, i) => i % 3 === part)) {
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
  // A week that uses nearly all the money can leave one dish with nothing to swap to, but never all of them.
  const swaps = meals.map((_, i) => [i, swapMeal(meals, i, base)]).filter(([, next]) => next);
  assert.ok(swaps.length);
  for (const [i, next] of swaps) {
    assert.notEqual(next[i].recipe.id, meals[i].recipe.id);
    assert.ok(cartFor(next, base).total <= 65);
  }
});

test('kosher never mixes meat with dairy or fish', () => {
  for (const r of poolFor({ ...base, prefs: ['kosher'] }, 'd')) {
    const has = (t) => r.items.some((i) => i.tags.has(t));
    assert.ok(!(has('meat') && (has('dairy') || has('fish'))), r.name);
  }
});

test('no tools still leaves no-cook lunches and dinners, and says what to change for breakfast', () => {
  for (const slot of ['l', 'd']) assert.ok(poolFor({ ...base, tools: [] }, slot).length > 2);
  const none = makePlan({ ...base, tools: [], prefs: ['keto'], meals: ['Breakfast'] });
  assert.ok(none.empty === 'breakfast' && none.loosen.tools);
});

test('every meal has a source, a photo and amounts that make sense', () => {
  const meals = RECIPES.filter((r) => 'bldm'.includes(r.slot));
  assert.ok(meals.length > 320);
  for (const r of meals) {
    assert.match(r.source, /^https?:\/\/[^/]+\.[^/]+/, r.name);
    assert.ok(existsSync(new URL(`../public/photos/${r.id}.jpg`, import.meta.url)), `${r.name} has no photo`);
    assert.ok(r.helpings > 0 && r.ings.length > 1 && r.ings.every((i) => i.said), r.name);
    const { nutrition: n } = fit(r, base) || {};
    if (n) assert.ok(n.kcal > 190 && n.kcal <= 1000, `${r.name}: ${n.kcal}`);
    if (n && r.facts && !fit(r, base).items.some((i) => i.instead)) assert.ok(Math.abs(n.kcal - r.facts.kcal * fit(r, base).size) < 1, `${r.name} shows the publisher's calories`);
    assert.ok(r.by === 'mdb' || r.steps.length, `${r.name} has no steps`);
  }
});

test('every dish that names a meat, fish, egg or nut is kept from people who avoid it', () => {
  const words = { vegetarian: /chicken|beef|pork|lamb|bacon|ham\b|sausage|chorizo|steak|prawn|shrimp|salmon|fish|squid|tuna/i, eggfree: /\begg|omelette/i, nopork: /pork|bacon|\bham\b|chorizo/i, shellfishfree: /prawn|shrimp|squid|clam|gambas|calamar/i, peanutfree: /peanut/i, dairyfree: /cheese|yogh?urt|feta/i };
  for (const [pref, re] of Object.entries(words)) for (const r of RECIPES) {
    if (!r.sourced || !re.test(r.name) || /eggplant|style/i.test(r.name)) continue;
    const got = fit(r, { ...base, prefs: [pref] });
    // Dairy and peanut have true stand-ins, so those dishes may stay with the swap made. The rest must go.
    assert.ok(!got || (['dairyfree', 'peanutfree'].includes(pref) && got.items.some((i) => i.instead)), `${pref}: ${r.name}`);
  }
  const mentions = RECIPES.find((r) => r.also?.includes('egg'));
  assert.equal(fit(mentions, { ...base, prefs: ['eggfree'] }), null);
});

test('recipe measurements turn into the right weights', () => {
  const near = (said, id, want) => assert.ok(Math.abs(grams(said, FOOD[id]) - want) / want < 0.05, `${said} ${id}: ${grams(said, FOOD[id])}`);
  near('500g', 'beef', 500); near('1 1/2 lb', 'chicken', 680); near('1½ cups', 'flour', 188); near('2 x 400g tins', 'tomatoes', 800); near('2 tbsp', 'oil', 27);
  near('1/2 kg chopped', 'pork', 500); near('3 cloves crushed', 'garlic', 12); near('Juice of 1', 'lemon', 90); near('2-3', 'egg', 125); near('1 (12 oz.)', 'beef', 340);
  for (const [said, id] of [['some', 'beef'], ['1 pack', 'chicken'], ['', 'salmon']]) assert.equal(grams(said, FOOD[id]), null);
});

test('published nutrition matches the food on the list, and stock is never read as vegetables', () => {
  assert.equal(foodFor('reduced-salt vegetable or chicken stock', '400ml'), 'broth');
  for (const r of RECIPES.filter((x) => x.facts)) {
    const kcal = r.ings.reduce((t, i) => t + FOOD[i.id].nutrition.kcal * i.amt, 0) / r.facts.kcal;
    assert.ok(kcal > 0.68 && kcal < 1.38, `${r.name}: the ingredients come to ${kcal.toFixed(2)} of the published calories`);
  }
});

const at = (id, amt, recipe = 'x') => ({ day: 'Monday', meal: 'Dinner', portion: 1, recipe: { id: recipe, items: [{ ...FOOD[id], amt }] } });

const start = { ...base, people: 2, pantry: {}, bought: {}, made: {} };
const shop = (s, week, day) => cartFor(week, s).lines.reduce((x, l) => ({ ...x, ...buy(x, l, day) }), s);

test('food at home comes off the list, and leftovers carry into the next week', () => {
  const week = [at('banana', 1)];
  let s = { ...start, store: 'costco' };
  assert.deepEqual([cartFor(week, s).lines[0].qty, cartFor(week, s).lines[0].at.pack], [1, CLUB.banana.pack], 'Costco sells bananas by the bunch');
  s = shop(s, week);
  s = { ...s, ...cook(s, week, 0), bought: {}, made: {} };
  assert.equal(atHome(s, 'banana'), 5);
  const second = cartFor(week, s);
  assert.deepEqual([second.lines.length, second.home[0].id, second.total], [0, 'banana', 0]);
  // Needing more than is left buys one more pack, not the whole amount again.
  const big = cartFor([at('banana', 4)], s);
  assert.deepEqual([big.lines[0].qty, big.lines[0].have], [1, 5]);
});

test('marking dishes done uses up food by the piece, and undo puts everything back', () => {
  const week = [at('thigh', 4, 'a'), at('thigh', 1, 'b')], made = (s) => week.map((m, i) => ({ ...m, ...(s.made[i] && { made: true }) }));
  assert.deepEqual([FOOD.thigh.unit, FOOD.thigh.per], ['', 6]);
  const s = shop(start, week); // 10 thighs needed, so two packs of 6
  assert.equal(s.pantry.thigh.amt, 12);
  assert.ok(Math.abs(spent(s) - cartFor(week, start).total) < 0.01, 'buying moves the cost over, it doesn’t change it');
  const one = { ...s, ...cook(s, week, 0) };
  assert.equal(one.pantry.thigh.amt, 4);
  assert.equal(cartFor(made(one), one).home[0].amt, 2, 'only the dish still to come needs food');
  assert.deepEqual({ ...one, ...uncook(one, 0) }, s);
  assert.deepEqual({ ...s, ...unbuy(s, 'thigh') }.pantry, {});
  // Cooking without ticking the list first: you must have bought it, and undo forgets that again.
  const quick = { ...start, ...cook(start, week, 0) };
  assert.deepEqual([quick.bought.thigh.qty, quick.pantry.thigh.amt], [2, 4]);
  assert.deepEqual({ ...quick, ...uncook(quick, 0) }, start);
  // Topping up what was there, then taking the purchase back.
  const had = { ...start, pantry: { thigh: { amt: 3, by: freshUntil('rice') } } };
  assert.deepEqual({ ...had, ...unbuy({ ...had, ...buy(had, cartFor(week, had).lines[0]) }, 'thigh') }, had);
});

test('leftovers are dated from the day you shopped, and the list holds still during the week', () => {
  const week = [at('beef', 2)], ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
  const s = shop(start, week, ago(6));
  assert.equal(atHome(s, 'beef'), 0, 'meat bought six days ago is not planned into meals');
  assert.ok(atHome({ ...s, since: ago(5).toLocaleDateString('en-CA') }, 'beef') > 0, 'it was good when that week was planned');
});

test('the second week costs clearly less, because it lives off the first week’s leftovers', () => {
  for (const [store, budget] of [['costco', 200], ['walmart', 90]]) {
    let first = 0, second = 0;
    for (let k = 0; k < 4; k++) {
      const s = { ...start, store, budget, people: 1, days: DAYS, meals: MEALS }, { meals } = makePlan(s);
      first += cartFor(meals, s).total;
      let next = shop(s, meals);
      meals.forEach((_, i) => { next = { ...next, ...cook(next, meals.map((m, j) => ({ ...m, made: !!next.made[j] })), i) }; });
      next = { ...next, bought: {}, made: {} };
      const week = makePlan(next, Math.random, meals.map((m) => m.recipe.id)).meals;
      second += cartFor(week, next).total;
      assert.ok(new Set(week.map((m) => m.recipe.id)).size >= 8, 'still varied');
    }
    assert.ok(second < first * 0.85, `${store}: $${Math.round(first / 4)} then $${Math.round(second / 4)}`);
  }
});

test('food past its best is not counted on', () => {
  const s = { ...base, pantry: { spinach: { amt: 10, by: '2020-01-01' }, rice: { amt: 4, by: freshUntil('rice') } } };
  assert.equal(atHome(s, 'spinach'), 0);
  assert.equal(atHome(s, 'rice'), 4);
  assert.equal(cartFor([at('spinach', 1)], s).lines[0].qty, 1);
});

test('high protein in 30 minutes still gives a varied week', () => {
  const s = { ...base, prefs: ['highprotein', 'quick'], days: DAYS, meals: MEALS, budget: 150 };
  // 60 trial weeks had 14 or more.
  const kinds = new Set(makePlan(s).meals.map((m) => m.recipe.id)).size;
  assert.ok(kinds >= 11, `${kinds} different dishes in 21 meals`);
});

test('plans lean on what is already at home', () => {
  const stocked = { ...base, pantry: { thigh: { amt: 15, by: freshUntil('rice') }, rice: { amt: 20, by: freshUntil('rice') } } };
  const uses = (s) => { let n = 0; for (let k = 0; k < 8; k++) n += makePlan(s).meals.filter((m) => m.recipe.items.some((i) => i.id === 'thigh')).length; return n; };
  assert.ok(uses(stocked) > uses(base));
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

test('clearing the kitchen puts everything back on the list, and undoing a dish brings no food back', () => {
  let s = { ...base, pantry: { rice: { amt: 5, by: '2099-01-01' } }, bought: {}, made: {} };
  const { meals } = makePlan(s), fresh = cartFor(meals, { ...s, pantry: {} });
  for (const l of cartFor(meals, s).lines) s = { ...s, ...buy(s, l) };
  s = { ...s, ...cook(s, meals, 0) };
  s = { ...s, ...emptyKitchen(s) };
  assert.deepEqual([s.pantry, spent(s), Object.keys(s.made)], [{}, 0, ['0']]);
  s = { ...s, ...uncook(s, 0) };
  assert.deepEqual([s.pantry, s.made], [{}, {}]);
  assert.deepEqual(cartFor(meals, s).lines.map((l) => [l.id, l.qty]), fresh.lines.map((l) => [l.id, l.qty]));
});

test('the ingredients file lists what to buy by aisle, then what is at home', () => {
  const about = { store: 'Costco', people: '1 person', total: '$12.60' };
  const [first, second] = AISLES;
  const text = ingredientsFor([{ aisle: second, name: 'B', detail: '2 lb, $7.00' }, { aisle: first, name: 'A', detail: '1 bag, $5.00' }], [{ name: 'Rice', detail: '4 cups' }], about);
  assert.equal(text, `Ingredients list\n\nStore: Costco\nFor: 1 person\n\nTO BUY (about $12.60 with tax)\n\n${first}\n- A: 1 bag, $5.00\n\n${second}\n- B: 2 lb, $7.00\n\nALREADY AT HOME\n- Rice: 4 cups\n`);
  assert.match(ingredientsFor([], [], about), /Nothing left to buy\.\n$/);
});

test('dishes only show up at meals they belong to', () => {
  const where = Object.fromEntries(RECIPES.map((r) => [r.id, r.slot]));
  const allowed = { Breakfast: 'b', Lunch: 'lm', Dinner: 'dm' };
  for (const r of RECIPES) {
    assert.ok('bldmcsp'.includes(r.slot) && r.slot.length === 1, `${r.name} needs a meal`);
    // Catches a new breakfast dish filed under the wrong meal.
    if ('dm'.includes(r.slot) && !/savory pancake|toasted flatbread|bacon hash|toast toppers|courgette bagels|paejeon/i.test(r.name)) assert.doesNotMatch(r.name, /omelet|scrambl|frittata|pancake|waffle|\boat|granola|cereal|porridge|smoothie|parfait|bagel|toast|\bhash|breakfast/i);
  }
  for (const budget of [90, 200]) for (const prefs of [[], ['vegetarian'], ['highprotein']]) {
    const s = { ...base, budget, days: DAYS, meals: MEALS, prefs };
    let { meals } = makePlan(s);
    if (!meals) continue;
    for (let i = 0; i < meals.length; i++) meals = swapMeal(meals, i, s) || meals;
    // $90 is right at the edge for some diets, so a second search may rightly find nothing.
    for (const m of [...meals, ...(makePlan(s).meals || [])]) assert.ok(allowed[m.meal].includes(where[m.recipe.id]), `${m.recipe.name} at ${m.meal}`);
  }
  // Even with no tools at all, dinner may borrow from lunch but never from breakfast.
  for (const p of [null, ...all]) for (const tools of [[], base.tools]) for (const slot of ['l', 'd']) {
    assert.ok(poolFor({ ...base, tools, prefs: p ? [p.id] : [] }, slot).every((r) => 'lmd'.includes(r.slot)));
  }
  const omelette = RECIPES.find((r) => /omelette/.test(r.name));
  assert.ok(belongs({ meal: 'Breakfast', recipe: omelette }, base) && !belongs({ meal: 'Dinner', recipe: omelette }, base));
});
