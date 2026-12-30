import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD } from '../src/data.js';
import { FIND } from './find.js';
import { parseSize, pickProduct } from './match.js';

const p = (description, size, regular, promo = 0, soldBy = 'UNIT') => ({ description, items: [{ size, soldBy, price: { regular, promo } }] });

test('every ingredient can be searched for and priced', () => {
  assert.deepEqual(Object.keys(FOOD).filter((id) => !FIND[id]), []);
  for (const f of Object.values(FOOD)) {
    const { want, avoid, oz } = FIND[f.id], size = parseSize(f.pack);
    assert.ok(want && (oz || size.oz || size.ct || f.pack === 'each'), f.id);
    assert.ok(!avoid?.test(FIND[f.id].term), `${f.id}: its own search term is excluded`);
  }
});

test('package sizes', () => {
  assert.deepEqual(parseSize('1/2 gal'), { oz: 64 });
  assert.deepEqual(parseSize('8 ct / 14 oz'), { oz: 14, ct: 8 });
  assert.deepEqual(parseSize('16.9 fl oz'), { oz: 16.9 });
  assert.deepEqual(parseSize('1 lb pack'), { oz: 16 });
  assert.deepEqual(parseSize('12-pack'), { ct: 12 });
  assert.deepEqual(parseSize('1 each'), { ct: 1 });
});

test('picks the right product, size and sale price', () => {
  const eggs = pickProduct(FOOD.egg, [p('Kroger Wide Egg Noodles', '12 oz', 1), p('Kroger Grade A Large Eggs', '18 ct', 4.5), p('Kroger Large Eggs', '12 ct', 3.6, 2.4)]);
  assert.deepEqual(eggs, { price: 2.4, per: 12, pack: '12 ct', name: 'Kroger Large Eggs', sale: true });
  const chicken = pickProduct(FOOD.chicken, [p('Breaded Chicken Breast Nuggets', '24 oz', 2), p('Boneless Skinless Chicken Breasts', '1 lb', 3.99, 0, 'WEIGHT')]);
  assert.equal(+chicken.per.toFixed(2), 2.67, 'a pound is two or three breasts');
  assert.equal(pickProduct(FOOD.onion, [p('Yellow Onions', '1 lb', 1.2)]).per, 2);
});

test('refuses to guess', () => {
  assert.equal(pickProduct(FOOD.bread, [p('Gluten Free Whole Wheat Style Bread', '20 oz', 3)]), null);
  assert.equal(pickProduct(FOOD.rice, [p('White Rice', '20 lb', 14)]), null, 'wrong size');
  assert.equal(pickProduct(FOOD.rice, [p('White Rice', '2 lb', 0)]), null, 'no price');
  assert.equal(pickProduct(FOOD.gfbread, [p('Whole Wheat Bread', '20 oz', 2)]), null);
});
