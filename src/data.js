// Prices are typical US shelf prices, scaled per store. They are estimates, not live prices.

// [id, name, price level vs. average, 'bulk' for club packs or 'live' for the Kroger family, whose prices we can read]
export const STORES = [
  ['walmart', 'Walmart', 1],
  ['target', 'Target', 1.08],
  ['costco', 'Costco', 1, 'bulk'],
  ['traderjoes', 'Trader Joe’s', 1.05],
  ['aldi', 'Aldi', 0.9],
  ['wholefoods', 'Whole Foods', 1.35],
  ['kroger', 'Kroger', 1.07, 'live'],
  ['publix', 'Publix', 1.2],
  ['safeway', 'Safeway', 1.22],
  ['heb', 'H-E-B', 1.02],
  ['wegmans', 'Wegmans', 1.1],
  ['sprouts', 'Sprouts', 1.18],
  ['samsclub', 'Sam’s Club', 1, 'bulk'],
  ['albertsons', 'Albertsons', 1.2],
  ['ralphs', 'Ralphs', 1.15, 'live'],
  ['fredmeyer', 'Fred Meyer', 1.1, 'live'],
  ['kingsoopers', 'King Soopers', 1.08, 'live'],
  ['smiths', 'Smith’s', 1.07, 'live'],
  ['frys', 'Fry’s', 1.07, 'live'],
  ['harristeeter', 'Harris Teeter', 1.18, 'live'],
  ['qfc', 'QFC', 1.2, 'live'],
  ['meijer', 'Meijer', 1.05],
  ['lidl', 'Lidl', 0.92],
  ['foodlion', 'Food Lion', 1.08],
  ['shoprite', 'ShopRite', 1.1],
  ['stopandshop', 'Stop & Shop', 1.2],
  ['giant', 'Giant', 1.15],
  ['winco', 'WinCo', 0.92],
  ['hmart', 'H Mart', 1.12],
  ['other', 'Another store', 1.1],
].map(([id, name, level, kind]) => ({ id, name, level, bulk: kind === 'bulk', live: kind === 'live' }));

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MEALS = ['Breakfast', 'Lunch', 'Dinner'];
// Grams of protein a day per kilogram of body weight.
export const ACTIVE = [['0.8', 'Mostly sitting'], ['1.2', 'Fairly active'], ['1.6', 'Building muscle']];

// ban: ingredient tags never allowed. ok(nutrition, recipe, items): per-serving rule.
const b = (r) => r.slot === 'b';
const extra = (r) => 'csp'.includes(r.slot); // coffee, snacks and shakes: limits apply, but not the minimums meant for meals
export const PREFS = [
  { group: 'Goals', items: [
    { id: 'healthy', name: 'Healthy', note: 'Vegetables or fruit in every meal, sodium and sugar kept in check', ok: (n, r, it) => n.kcal <= 650 && n.sodium <= 900 && n.sugar <= 22 && (extra(r) || it.some((i) => i.tags.has('veg') || i.tags.has('fruit'))) },
    { id: 'highprotein', name: 'High protein', note: '25 g or more per meal, 15 g at breakfast', ok: (n, r) => extra(r) || n.protein >= (b(r) ? 15 : 25) },
    { id: 'lowcal', name: 'Low calorie', note: '450 or less per meal, 350 at breakfast', ok: (n, r) => n.kcal <= (extra(r) ? 250 : b(r) ? 350 : 450) },
    { id: 'lowsugar', name: 'Low sugar', note: '10 g or less per meal', ok: (n) => n.sugar <= 10 },
    { id: 'lowcarb', name: 'Low carb', note: '30 g or less per meal', ok: (n) => n.carbs <= 30 },
    { id: 'keto', name: 'Keto', note: '15 g net carbs or less per meal', ok: (n) => n.carbs - n.fiber <= 15 },
    { id: 'lowsodium', name: 'Low sodium', note: '500 mg or less per meal before table salt', ok: (n) => n.sodium <= 500 },
    { id: 'highfiber', name: 'High fiber', note: '8 g or more per meal, 6 g at breakfast', ok: (n, r) => extra(r) || n.fiber >= (b(r) ? 6 : 8) },
    { id: 'lowfat', name: 'Low fat', note: '15 g or less per meal', ok: (n) => n.fat <= 15 },
  ] },
  { group: 'Ways of eating', items: [
    { id: 'halal', name: 'Halal', note: 'No pork or alcohol, halal-certified meat', ban: ['pork', 'rennet', 'alcohol'] },
    { id: 'kosher', name: 'Kosher', note: 'No pork or shellfish, never meat with dairy, kosher-certified meat', ban: ['pork', 'shellfish', 'rennet'] },
    { id: 'vegetarian', name: 'Vegetarian', ban: ['meat', 'fish', 'shellfish', 'rennet'] },
    { id: 'vegan', name: 'Vegan', ban: ['meat', 'fish', 'shellfish', 'dairy', 'egg', 'honey'] },
    { id: 'pescatarian', name: 'Pescatarian', ban: ['meat'] },
    { id: 'mediterranean', name: 'Mediterranean', note: 'No red meat, butter or added sugar', ban: ['beef', 'pork', 'butter', 'sugar'] },
    { id: 'paleo', name: 'Paleo', ban: ['grain', 'gluten', 'legume', 'dairy', 'soy', 'peanut', 'sugar'] },
    { id: 'whole30', name: 'Whole30', ban: ['grain', 'gluten', 'legume', 'dairy', 'soy', 'peanut', 'sugar', 'honey', 'alcohol'] },
    { id: 'nobeef', name: 'No beef', ban: ['beef'] },
    { id: 'nopork', name: 'No pork', ban: ['pork'] },
    { id: 'noredmeat', name: 'No red meat', ban: ['beef', 'pork'] },
  ] },
  { group: 'Allergies and intolerances', items: [
    { id: 'dairyfree', name: 'Dairy free', ban: ['dairy'] },
    { id: 'glutenfree', name: 'Gluten free', ban: ['gluten'] },
    { id: 'eggfree', name: 'Egg free', ban: ['egg'] },
    { id: 'nutfree', name: 'Tree nut free', ban: ['nut'] },
    { id: 'peanutfree', name: 'Peanut free', ban: ['peanut'] },
    { id: 'soyfree', name: 'Soy free', ban: ['soy'] },
    { id: 'fishfree', name: 'Fish free', ban: ['fish'] },
    { id: 'shellfishfree', name: 'Shellfish free', ban: ['shellfish'] },
    { id: 'sesamefree', name: 'Sesame free', ban: ['sesame'] },
    { id: 'cornfree', name: 'Corn free', ban: ['corn'] },
  ] },
  { group: 'How you like it', items: [
    { id: 'quick', name: 'Ready in 30 minutes', ok: (n, r) => r.min <= 30 },
    { id: 'kid', name: 'Kid friendly', ok: (n, r) => b(r) || extra(r) || r.flags.includes('k') },
    { id: 'spicy', name: 'Bring the heat', note: 'Picks spicier meals when they fit' },
    { id: 'mild', name: 'Nothing spicy', ok: (n, r) => !r.flags.includes('h') },
  ] },
];

export const TOOLS = [
  ['pan', 'Frying pan'], ['pot', 'Pot'], ['sheet', 'Baking sheet'],
  ['toaster', 'Toaster'], ['blender', 'Blender'], ['airfryer', 'Air fryer'], ['ricecooker', 'Rice cooker'],
  ['stove', 'Stove'], ['oven', 'Oven'],
  ['slowcooker', 'Slow cooker'], ['pressure', 'Pressure cooker'], ['microwave', 'Microwave'], ['grill', 'Grill'],
].map(([id, name]) => ({ id, name }));

export const AISLES = ['Produce', 'Meat and seafood', 'Dairy and eggs', 'Bakery and grains', 'Cans and jars', 'Pantry and spices', 'Frozen'];

// id|name|emoji|aisle|unit|amount per pack|pack|price|kcal|protein|carbs|fat|sugar|fiber|sodium|tags|stand-in
// Nutrition is per one unit. The stand-in is used when the ingredient is not allowed.
const RAW = `
chicken|Chicken breast|🍗|1|oz|24|1.5 lb pack|6.5|34|6.5|0|.8|0|0|20|meat|
thigh|Chicken thighs|🍗|1|oz|24|1.5 lb pack|5.5|42|5.5|0|2.3|0|0|25|meat|
turkey|Ground turkey|🦃|1|oz|16|1 lb pack|5|48|5.5|0|2.8|0|0|22|meat|
beef|Ground beef|🥩|1|oz|16|1 lb pack|6.5|50|5.7|0|2.9|0|0|19|meat beef|
steak|Sirloin steak|🥩|1|oz|16|1 lb pack|10|52|6|0|3|0|0|16|meat beef|
pork|Pork chops|🐖|1|oz|20|1.25 lb pack|5.5|48|6|0|2.5|0|0|18|meat pork|
salmon|Salmon fillets|🐟|1|oz|12|12 oz pack|9|52|5.8|0|3.2|0|0|17|fish|
tilapia|Tilapia fillets|🐟|6|oz|16|1 lb bag|6|27|5.7|0|.5|0|0|15|fish|
shrimp|Shrimp|🦐|6|oz|16|1 lb bag|8|24|5.7|0|.1|0|0|75|shellfish|
tuna|Tuna|🐟|4|can|1|5 oz can|1.1|110|25|0|1|0|0|300|fish|
egg|Eggs|🥚|2||12|dozen|3.5|72|6.3|.4|4.8|.2|0|70|egg|
milk|Milk|🥛|2|cup|8|half gallon|2.3|120|8|12|5|12|0|105|dairy|cocobev
cocobev|Unsweetened coconut milk drink|🥥|2|cup|8|half gallon|3.5|45|0|2|4|0|0|35||
yogurt|Plain Greek yogurt|🥣|2|cup|4|32 oz tub|5|130|22|8|.5|7|0|80|dairy|cocoyog
cocoyog|Dairy-free coconut yogurt|🥥|2|cup|3|24 oz tub|5.5|140|1|12|9|4|1|40||
cheddar|Shredded cheddar|🧀|2|cup|2|8 oz bag|2.7|455|27|4|37|1|0|720|dairy|
mozz|Shredded mozzarella|🧀|2|cup|2|8 oz bag|2.7|340|25|4|25|1|0|700|dairy|
feta|Crumbled feta|🧀|2|cup|1|5 oz tub|3.5|395|21|6|32|6|0|1375|dairy|
parm|Grated parmesan|🧀|2|tbsp|16|3 oz tub|3.5|21|1.5|.7|1.4|0|0|90|dairy rennet|
butter|Butter|🧈|2|tbsp|16|half pound|2.8|100|0|0|11|0|0|90|dairy butter|oil
cottage|Cottage cheese|🥣|2|cup|2|16 oz tub|3|180|25|9|5|8|0|700|dairy|
paneer|Paneer|🧀|2|oz|8|8 oz block|5|85|5|1.5|6.5|0|0|10|dairy|
tofu|Extra-firm tofu|🧊|0|oz|14|14 oz block|2.3|26|3|.6|1.6|.1|.4|5|soy legume|
blackbeans|Low-sodium black beans|🫘|4|can|1|15 oz can|1.2|350|22|63|1.5|1|23|250|legume|
kidney|Low-sodium kidney beans|🫘|4|can|1|15 oz can|1.2|350|22|62|1.5|2|20|250|legume|
chickpeas|Low-sodium chickpeas|🫘|4|can|1|15 oz can|1.2|420|21|68|6|8|19|250|legume|
lentils|Dry lentils|🫘|3|cup|2.3|1 lb bag|1.9|650|47|115|2|4|21|10|legume|
rice|White rice|🍚|3|cup|4.5|2 lb bag|2|680|13|150|1|0|2|5|grain|
quinoa|Quinoa|🌾|3|cup|2|12 oz bag|4|625|24|109|10|2|12|10|grain|
pasta|Spaghetti|🍝|3|oz|16|1 lb box|1.5|100|3.5|21|.4|.8|1|0|gluten grain|gfpasta
gfpasta|Brown rice spaghetti (gluten free)|🍝|3|oz|12|12 oz box|3|100|2|22|.5|0|.6|5|grain|
tortilla|Flour tortillas|🫓|3||8|8-pack|2.7|150|4|25|4|1|1|350|gluten grain|corntort
corntort|Corn tortillas|🌽|3||30|30-pack|2.5|55|1.4|11|.7|.2|1.6|10|grain corn|
bread|Whole wheat bread|🍞|3|slice|20|loaf|3|90|4.5|16|1|2|2.4|150|gluten grain soy|gfbread
gfbread|Gluten-free bread|🍞|3|slice|14|loaf|6|90|1|16|2.5|2|1|150|grain egg|
pita|Pita bread|🫓|3||6|6-pack|3|170|6|35|1|1|4|300|gluten grain|
oats|Rolled oats|🌾|3|cup|13|42 oz tub|4|300|10|54|5|1|8|5|gluten grain|gfoats
gfoats|Certified gluten-free oats|🌾|3|cup|9|28 oz bag|5.5|300|10|54|5|1|8|5|grain|
noodles|Rice noodles|🍜|3|oz|14|14 oz pack|2.9|100|1|23|.1|0|.5|30|grain|
onion|Yellow onion|🧅|0||1|each|.9|45|1|10|0|5|2|4|veg|
garlic|Garlic|🧄|0|clove|10|head|.6|4|.2|1|0|0|.1|1||
pepper|Bell pepper|🫑|0||1|each|1.1|30|1|7|.3|4|2.4|4|veg|
broccoli|Broccoli|🥦|0|cup|5|2-crown bag|2.5|31|2.5|6|.3|1.5|2.4|30|veg|
spinach|Baby spinach|🥬|0|cup|10|10 oz bag|2.8|7|.9|1|.1|.1|.7|24|veg|
carrot|Carrots|🥕|0||8|1 lb bag|1.2|25|.6|6|.1|3|1.7|42|veg|
potato|Russet potatoes|🥔|0||10|5 lb bag|4|160|4.3|37|.2|2|4|15|veg|
sweet|Sweet potato|🍠|0||1|each|1|112|2|26|.1|5.5|4|70|veg|
zucchini|Zucchini|🥒|0||1|each|.9|33|2.4|6|.6|5|2|16|veg|
tomato|Tomato|🍅|0||1|each|.7|22|1|5|.2|3.2|1.5|6|veg|
cucumber|Cucumber|🥒|0||1|each|.8|30|1.3|7|.2|3.5|1|4|veg|
lettuce|Romaine lettuce|🥬|0|cup|6|head|2|8|.6|1.5|.1|.6|1|4|veg|
cabbage|Green cabbage|🥬|0|cup|10|head|2.5|22|1|5|.1|2.8|2.2|16|veg|
cauli|Cauliflower|🤍|0|cup|6|head|3|27|2|5|.3|2|2.1|32|veg|
mushroom|Mushrooms|🍄|0|cup|3|8 oz pack|2.3|15|2|2.3|.2|1.4|.7|4|veg|
greenbeans|Green beans|🫛|0|cup|4|12 oz bag|2.3|31|1.8|7|.2|3.3|2.7|6|veg|
avocado|Avocado|🥑|0||1|each|1.1|240|3|13|22|1|10|10|veg|
lemon|Lemon|🍋|0||1|each|.6|12|.3|4|.1|1|.3|1||
lime|Lime|🍋|0||1|each|.4|11|.2|4|.1|.8|.3|1||
cilantro|Cilantro|🌿|0|bunch|1|bunch|1|10|1|1|0|0|1|15||
scallion|Scallions|🌱|0||6|bunch|1|5|.3|1|0|.4|.4|2|veg|
banana|Bananas|🍌|0||1|each|.3|105|1.3|27|.4|14|3|1|fruit|
apple|Apple|🍎|0||1|each|.9|95|.5|25|.3|19|4.4|2|fruit|
berries|Mixed berries|🫐|6|cup|3|16 oz bag|3.3|70|1|17|.5|11|4|1|fruit|
peas|Green peas|🫛|6|cup|2.5|12 oz bag|1.5|110|7|19|.5|7|6|100|veg legume|
corn|Sweetcorn|🌽|6|cup|2.5|12 oz bag|1.5|130|4|31|1|5|3.5|5|veg grain corn|
tomatoes|No-salt diced tomatoes|🥫|4|can|1|14.5 oz can|1.2|80|4|16|0|10|4|60|veg|
salsa|Salsa|🫙|4|cup|2|16 oz jar|2.5|70|3|16|0|8|4|1000|veg|
cocomilk|Canned coconut milk|🥥|4|can|1|13.5 oz can|2|650|6|10|68|5|0|90||
broth|Low-sodium vegetable broth|🍲|4|cup|4|32 oz carton|2|15|.5|3|0|2|0|140||
marinara|Marinara sauce|🫙|4|cup|3|24 oz jar|2.5|120|3|18|4|11|4|900|veg|
hummus|Hummus|🫙|4|cup|1.2|10 oz tub|3|400|19|35|24|1|14|900|legume sesame|
soysauce|Low-sodium soy sauce|🍶|5|tbsp|20|10 oz bottle|2.3|10|1|1|0|0|0|550|soy gluten grain|aminos
aminos|Coconut aminos|🍶|5|tbsp|16|8 oz bottle|4.5|10|0|2|0|2|0|200||
pb|Peanut butter|🥜|5|tbsp|32|16 oz jar|2.5|95|4|3.5|8|1|1|70|peanut legume|sunbutter
sunbutter|Sunflower seed butter|🌻|5|tbsp|32|16 oz jar|5.5|100|3|4|8|1.5|1.5|60||
almonds|Sliced almonds|🌰|5|cup|1.1|4 oz bag|2.8|530|20|20|45|4|11|0|nut|
walnuts|Walnuts|🌰|5|cup|2|8 oz bag|4|520|12|11|52|2|5|2|nut|
honey|Honey|🍯|5|tbsp|16|12 oz bottle|3.5|60|0|17|0|17|0|1|honey sugar|maple
maple|Maple syrup|🍁|5|tbsp|16|8 oz bottle|5.5|52|0|13|0|12|0|2|sugar|
chia|Chia seeds|⚫|5|tbsp|20|8 oz bag|4|60|2|5|4|0|4|2||
oil|Olive oil|🫒|5|tbsp|33|16 oz bottle|5.5|120|0|0|13.5|0|0|0||
sesameoil|Toasted sesame oil|🍶|5|tbsp|10|5 oz bottle|3|120|0|0|13.6|0|0|0|sesame|oil
curry|Curry powder|🟡|5|tbsp|8|2 oz jar|1.8|20|.8|3.5|.9|.2|2|3||
chili|Chili powder|🌶️|5|tbsp|8|2 oz jar|1.5|24|1|4|1|.6|2.7|130||
flakes|Chili flakes|🌶️|5|tbsp|8|1.5 oz jar|1.5|17|.6|3|.9|.5|1.5|2||
cumin|Ground cumin|🟤|5|tbsp|8|2 oz jar|1.7|22|1|2.6|1.3|.1|.6|10||
paprika|Smoked paprika|🔴|5|tbsp|8|2 oz jar|1.8|19|1|3.7|.9|.7|2.4|5||
italian|Italian seasoning|🌿|5|tbsp|8|1 oz jar|1.5|11|.4|2.5|.3|.1|1.5|2||
coffee|Instant coffee|☕|5|tsp|66|3.5 oz jar|6.5|5|.2|1|0|0|0|1||
oatmilk|Oat milk|🥛|2|cup|8|half gallon|4|120|3|16|5|7|2|100|gluten grain|milk
condensed|Sweetened condensed milk|🥫|4|tbsp|20|14 oz can|2.8|62|1.5|10.5|1.7|10.5|0|24|dairy sugar|
brownsugar|Brown sugar|🟤|5|tbsp|75|2 lb bag|2.5|52|0|13|0|13|0|4|sugar|honey
cocoa|Unsweetened cocoa powder|🍫|5|tbsp|45|8 oz tin|3.8|12|1|3|.7|0|2|1||
cinnamon|Ground cinnamon|🟤|5|tbsp|8|2 oz jar|1.5|19|.3|6|.1|.2|4|1||
vanilla|Vanilla extract|🌼|5|tsp|12|2 oz bottle|4|12|0|.5|0|.5|0|0|alcohol|
whey|Whey protein powder|💪|5|scoop|28|2 lb tub|27|120|24|3|1.5|2|0|100|dairy|pea
pea|Pea protein powder|💪|5|scoop|27|2 lb tub|29|120|23|3|2|0|1|300|legume|
popcorn|Popcorn kernels|🍿|5|tbsp|70|2 lb bag|2.7|55|1.7|11|.6|.1|2|1|grain corn|
ricecake|Rice cakes|🍘|3||14|4.5 oz bag|2.5|35|.7|7.3|.3|0|.4|15|grain|
string|String cheese|🧀|2||12|12-pack|4|80|7|1|6|0|0|200|dairy|
`;
export const FOOD = {};
for (const line of RAW.trim().split('\n')) {
  const [id, name, emoji, aisle, unit, per, pack, price, ...rest] = line.split('|');
  const [kcal, protein, carbs, fat, sugar, fiber, sodium] = rest.slice(0, 7).map(Number);
  FOOD[id] = {
    id, name, emoji, aisle: AISLES[aisle], unit, per: +per, pack, price: +price,
    nutrition: { kcal, protein, carbs, fat, sugar, fiber, sodium },
    tags: new Set(rest[7].split(' ').filter(Boolean)), swap: rest[8] || null,
  };
}

// Amounts are per person. "?" marks an ingredient the meal still works without.
// how: tools needed → cooking step. An empty key means no tools at all.
const r = (slot, name, min, flags, ings, prep, how, end) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, '-'), slot, name, min, flags, prep, how, end,
  ings: ings.split(', ').map((s) => { const [i, a] = s.split(' '); return { id: i.replace('?', ''), opt: i.endsWith('?'), amt: +a }; }),
});
export const RECIPES = [
  // Breakfasts
  r('b', 'Berry overnight oats', 5, 'k', 'oats .5, milk .6, yogurt .25, berries .33, chia? 1, honey? .5', 'Stir everything except the berries together in a jar.', { '': 'Chill overnight, or for at least 4 hours.' }, 'Top with the berries.'),
  r('b', 'Veggie scramble', 12, 'k', 'egg 3, spinach 1.5, pepper .5, cheddar? .15, butter .5', 'Dice the pepper and beat the eggs.', { 'stove+pan': 'Soften the pepper in the pan, wilt the spinach, then scramble in the eggs.', microwave: 'Microwave everything in a greased bowl, stirring every 30 seconds, until set.' }, 'Season and serve hot.'),
  r('b', 'Banana oat pancakes', 15, 'k', 'banana 1, egg 2, oats .5, oil .5', 'Mash the banana and mix with the eggs and oats. Rest 5 minutes.', { 'stove+pan': 'Fry small pancakes in the oil, about 2 minutes a side.' }, 'Stack and serve warm.'),
  r('b', 'Yogurt and berry bowl', 5, 'k', 'yogurt 1, berries .5, almonds? .1, honey? .5', 'Thaw the berries for a few minutes.', { '': 'Spoon the yogurt into a bowl and pile on the berries.' }, 'Finish with any toppings on your list.'),
  r('b', 'Smashed avocado toast', 8, 'k', 'bread 2, avocado .5, tomato .5, chickpeas .15, lemon .25', 'Smash the avocado and chickpeas with lemon juice. Slice the tomato.', { toaster: 'Toast the bread.', 'oven+sheet': 'Toast the bread at 400°F for 5 minutes.', 'stove+pan': 'Toast the bread in a dry pan.' }, 'Spread, top with tomato and season.'),
  r('b', 'Breakfast tacos', 12, 'k', 'egg 2, tortilla 2, salsa .15, cheddar? .15, avocado? .25', 'Beat the eggs with a pinch of salt.', { 'stove+pan': 'Warm the tortillas in the pan, then softly scramble the eggs.', microwave: 'Microwave the eggs, stirring every 30 seconds, then warm the tortillas for 20 seconds.' }, 'Fill the tortillas and spoon over the salsa.'),
  r('b', 'Sweet potato hash', 25, 'k', 'sweet 1, pepper .5, onion .25, egg? 2, oil 1, paprika .25', 'Dice the vegetables small and toss with the oil and paprika.', { 'stove+pan': 'Fry for 15 minutes until crisp.', airfryer: 'Air fry at 390°F for 15 minutes, shaking halfway.', 'oven+sheet': 'Roast at 425°F for 20 minutes.' }, 'If you are using eggs, make wells, crack them in and cook until set.'),
  r('b', 'Green berry smoothie', 5, 'k', 'banana 1, berries .75, milk 1, spinach 1, pb? 1', 'Peel the banana.', { blender: 'Blend everything until smooth.' }, 'Pour and drink straight away.'),
  r('b', 'Savory cottage cheese bowl', 5, '', 'cottage 1, tomato 1, cucumber .5', 'Chop the tomato and cucumber.', { '': 'Pile the vegetables over the cottage cheese.' }, 'Finish with black pepper.'),
  r('b', 'Banana nut-butter toast', 5, 'k', 'bread 2, pb 2, banana 1', 'Slice the banana.', { toaster: 'Toast the bread.', '': 'Use the bread as it is, no toasting needed.' }, 'Spread and top with banana.'),
  r('b', 'Golden tofu scramble', 15, '', 'tofu 6, spinach 1.5, pepper .5, onion .25, curry .25, oil .5', 'Crumble the tofu. Dice the pepper and onion.', { 'stove+pan': 'Fry the vegetables in the oil for 5 minutes, then add the tofu and curry powder for 5 more.', microwave: 'Microwave the vegetables for 3 minutes, stir in the rest and cook 3 more.' }, 'Season well.'),
  r('b', 'Broccoli egg bites', 20, 'k', 'egg 3, broccoli .5, mozz? .15', 'Chop the broccoli fine and mix with the beaten eggs.', { oven: 'Bake in an ovenproof cup at 350°F for 18 minutes.', airfryer: 'Air fry in small cups at 320°F for 12 minutes.', microwave: 'Microwave in a mug for 90 seconds, stirring once.' }, 'Rest for a minute before eating.'),
  r('b', 'Turkey zucchini skillet', 15, '', 'turkey 5, zucchini 1, spinach 1, paprika .25, oil .5', 'Dice the zucchini.', { 'stove+pan': 'Brown the turkey in the oil with the paprika, add the zucchini for 5 minutes, then wilt the spinach.' }, 'Season and serve.'),
  r('b', 'Coconut chia pudding', 5, 'k', 'chia 3, cocomilk .25, berries .5', 'Whisk the chia with the coconut milk and an equal splash of water.', { '': 'Chill overnight, or for at least 2 hours.' }, 'Top with the berries.'),
  r('b', 'Warm apple oatmeal', 10, 'k', 'oats .5, milk 1, apple 1, walnuts? .1', 'Dice the apple.', { 'stove+pot': 'Simmer everything for 6 minutes, stirring.', microwave: 'Microwave in a deep bowl for 3 minutes, stirring halfway.' }, 'Let it stand for a minute to thicken.'),

  // Lunches and dinners
  r('m', 'Lemon chicken, broccoli and potatoes', 35, 'k', 'chicken 6, potato 1, broccoli 1.25, lemon .5, garlic 2, oil 1', 'Cut the potato small. Toss everything with oil, garlic and lemon.', { 'oven+sheet': 'Roast at 425°F for 15 minutes, add the broccoli and roast 12 more.', airfryer: 'Air fry the potatoes at 390°F for 10 minutes, add the rest for 12 more.' }, 'Check the chicken reads 165°F, then squeeze over more lemon.'),
  r('m', 'Chicken and broccoli stir-fry', 25, 'k', 'thigh 5, broccoli 1, pepper .5, rice .33, soysauce 1, garlic 1, oil .5', 'Slice the chicken and vegetables thin.', { 'stove+pan+pot': 'Simmer the rice in the pot. Sear the chicken in the pan, add the vegetables and sauce for 4 minutes.', 'stove+pan+ricecooker': 'Start the rice cooker. Sear the chicken, add the vegetables and sauce for 4 minutes.' }, 'Check the chicken reads 165°F and serve over the rice.'),
  r('m', 'Turkey chili', 40, 'k', 'turkey 5, kidney .5, tomatoes .75, onion .5, pepper .5, chili .75, cumin .25', 'Dice the onion and pepper. Drain the beans.', { 'stove+pot': 'Brown the turkey and vegetables, add the rest and simmer for 25 minutes.', slowcooker: 'Break up the turkey, add everything and cook on low for 7 hours.', pressure: 'Cook everything at high pressure for 12 minutes.' }, 'Taste, season and serve.'),
  r('m', 'Beef tacos', 20, 'k', 'beef 5, tortilla 2, lettuce 1, tomato .5, cheddar? .2, salsa .12, chili .5', 'Shred the lettuce and dice the tomato.', { 'stove+pan': 'Brown the beef with the chili powder until it reads 160°F, then warm the tortillas.' }, 'Fill and top.'),
  r('m', 'Smoky black bean tacos', 15, 'k', 'blackbeans .66, corntort 3, cabbage .75, avocado .5, lime .5, paprika .25, cumin .25', 'Shred the cabbage and dress it with lime.', { 'stove+pan': 'Warm the beans with the spices, then the tortillas.', microwave: 'Microwave the beans and spices for 2 minutes, then the tortillas for 30 seconds.' }, 'Fill with beans, slaw and avocado.'),
  r('m', 'Coconut lentil curry', 35, 'h', 'lentils .4, cocomilk .33, tomatoes .5, onion .33, spinach 1, curry .75', 'Rinse the lentils and dice the onion.', { 'stove+pot': 'Simmer everything but the spinach with 1.5 cups water per person for 25 minutes.', pressure: 'Cook everything but the spinach with 1 cup water per person at high pressure for 9 minutes.', slowcooker: 'Cook everything but the spinach with 1 cup water per person on low for 7 hours.' }, 'Stir in the spinach to wilt.'),
  r('m', 'Chickpea curry with rice', 30, 'h', 'chickpeas .6, rice .33, tomatoes .5, cocomilk .25, onion .33, garlic 1, curry .75', 'Dice the onion, mince the garlic and drain the chickpeas.', { 'stove+pot+pan': 'Simmer the rice in the pot. Cook the curry in the pan for 15 minutes.', 'stove+pot+ricecooker': 'Start the rice cooker. Simmer the curry in the pot for 15 minutes.', 'microwave+ricecooker': 'Start the rice cooker. Microwave the curry in a covered bowl for 10 minutes, stirring twice.' }, 'Spoon the curry over the rice.'),
  r('m', 'Salmon with green beans and potatoes', 35, '', 'salmon 6, greenbeans 1.25, potato 1, lemon .5, oil .75', 'Cut the potato small and toss the vegetables with oil.', { 'oven+sheet': 'Roast the potatoes at 425°F for 15 minutes, add the salmon and beans for 12 more.', airfryer: 'Air fry the potatoes at 390°F for 12 minutes, add the salmon and beans for 9 more.' }, 'Check the salmon reads 145°F and finish with lemon.'),
  r('m', 'Lime fish tacos', 20, 'k', 'tilapia 5, corntort 3, cabbage 1, lime .5, yogurt? .12, paprika .25, oil .5', 'Shred the cabbage and dress it with lime. Rub the fish with oil and paprika.', { 'stove+pan': 'Fry the fish for 3 minutes a side.', airfryer: 'Air fry the fish at 390°F for 9 minutes.', 'oven+sheet': 'Bake the fish at 425°F for 11 minutes.', grill: 'Grill the fish on foil for 8 minutes.' }, 'Check the fish reads 145°F, flake it into the tortillas and top.'),
  r('m', 'Garlic shrimp spaghetti', 20, 'h', 'shrimp 5, pasta 3, garlic 3, lemon .5, spinach 1.5, butter 1, flakes? .1', 'Thaw the shrimp and slice the garlic.', { 'stove+pot+pan': 'Boil the pasta. Cook the shrimp in the pan with garlic until pink, then wilt in the spinach.' }, 'Toss with the pasta and lemon.'),
  r('m', 'Turkey bolognese', 25, 'k', 'turkey 4, pasta 3, marinara .6, onion .25, parm? 1', 'Dice the onion.', { 'stove+pot+pan': 'Boil the pasta. Brown the turkey and onion in the pan, add the sauce and simmer 10 minutes.' }, 'Check the turkey reads 165°F and toss together.'),
  r('m', 'Lentil bolognese', 35, 'k', 'lentils .4, pasta 2.5, marinara .5, carrot 1, parm? 1', 'Grate the carrot and rinse the lentils.', { 'stove+pot+pan': 'Simmer the lentils and carrot in the pan with 1 cup water per person for 22 minutes, then add the sauce. Boil the pasta in the pot.' }, 'Toss together.'),
  r('m', 'Satay-style noodles', 15, 'k', 'noodles 2.5, pb 2, soysauce 1, carrot 1, cabbage 1, lime .5, tofu? 3', 'Shred the carrot and cabbage. Whisk the nut or seed butter, sauce and lime with a splash of hot water.', { 'stove+pot': 'Boil the noodles, adding the vegetables for the last minute, then drain.', microwave: 'Cover the noodles with water and microwave for 5 minutes. Add the vegetables for 1 more, then drain.' }, 'Toss with the sauce. Cube in the tofu if it is on your list.'),
  r('m', 'Crispy tofu rice bowl', 30, 'k', 'tofu 9, rice .33, cucumber .5, carrot 1, soysauce 1, sesameoil .5', 'Press and cube the tofu. Slice the cucumber and carrot.', { 'airfryer+ricecooker': 'Start the rice cooker. Air fry the tofu at 390°F for 14 minutes.', 'stove+pan+pot': 'Simmer the rice in the pot. Fry the tofu in the pan until crisp, about 10 minutes.', 'stove+pan+ricecooker': 'Start the rice cooker. Fry the tofu until crisp, about 10 minutes.', 'oven+sheet+ricecooker': 'Start the rice cooker. Bake the tofu at 425°F for 22 minutes.' }, 'Build the bowls and drizzle with the sauces.'),
  r('m', 'Chicken fajitas', 25, 'k', 'chicken 5.5, pepper 1, onion .5, tortilla 2, lime .5, chili .5, cumin .25, oil .5', 'Slice everything into strips and toss with oil and spices.', { 'stove+pan': 'Sear in a hot pan for 9 minutes.', 'oven+sheet': 'Roast at 425°F for 18 minutes.', airfryer: 'Air fry at 390°F for 12 minutes.', grill: 'Grill in a foil tray or basket for 12 minutes.' }, 'Check the chicken reads 165°F, squeeze over lime and wrap.'),
  r('m', 'Greek chicken salad', 25, '', 'chicken 6, lettuce 2, tomato 1, cucumber .5, feta? .15, lemon .5, oil 1', 'Chop the salad. Rub the chicken with half the oil.', { 'stove+pan': 'Sear the chicken for 6 minutes a side.', grill: 'Grill the chicken for 6 minutes a side.', airfryer: 'Air fry the chicken at 375°F for 16 minutes.', 'oven+sheet': 'Bake the chicken at 425°F for 20 minutes.' }, 'Check the chicken reads 165°F, slice and dress with lemon and oil.'),
  r('m', 'Greek chickpea salad', 10, '', 'chickpeas .6, cucumber .5, tomato 1, pepper .5, feta? .2, lemon .5, oil 1', 'Drain the chickpeas and chop the vegetables.', { '': 'Toss everything with the lemon and oil.' }, 'Rest for 5 minutes so the flavors mix.'),
  r('m', 'Tuna avocado lettuce wraps', 10, '', 'tuna 1.25, avocado .5, lettuce 2, lemon .25, scallion? 1', 'Drain the tuna and mash with the avocado and lemon.', { '': 'Spoon into whole lettuce leaves.' }, 'Scatter with scallions if you have them.'),
  r('m', 'Hummus veggie wrap', 10, 'k', 'hummus .25, tortilla 1, cucumber .5, carrot 1, tomato .5, spinach 1', 'Slice the vegetables into strips and grate the carrot.', { '': 'Spread the hummus on the tortilla and layer on the vegetables.' }, 'Roll tight and cut in half.'),
  r('m', 'Cauliflower egg fried rice', 20, '', 'egg 3, cauli 2, carrot 1, peas? .25, scallion 1, soysauce 1, sesameoil .5', 'Grate the cauliflower into rice-sized bits. Dice the carrot.', { 'stove+pan': 'Stir-fry the vegetables for 6 minutes, push aside, scramble the eggs and mix.' }, 'Finish with the sauces and scallions.'),
  r('m', 'Egg fried rice', 25, 'k', 'egg 2, rice .33, peas .33, carrot 1, scallion 1, soysauce 1, oil 1', 'Dice the carrot and slice the scallions.', { 'stove+pan+pot': 'Simmer the rice in the pot. Fry the vegetables in the pan, scramble in the eggs, then add the rice.', 'stove+pan+ricecooker': 'Cook the rice in the rice cooker. Fry the vegetables, scramble in the eggs, then add the rice.' }, 'Season with the sauce.'),
  r('m', 'Pork chops with apple and cabbage', 25, 'k', 'pork 6, cabbage 1.5, apple .5, oil .75', 'Slice the apple and cabbage.', { 'stove+pan': 'Sear the pork for 4 minutes a side and rest it. Cook the apple and cabbage in the same pan for 8 minutes.', 'oven+sheet': 'Roast everything at 425°F for 18 minutes.', airfryer: 'Air fry everything at 375°F for 14 minutes.' }, 'Check the pork reads 145°F and rest for 3 minutes.'),
  r('m', 'Steak, pepper and mushroom skillet', 20, '', 'steak 6, pepper 1, mushroom 1, onion .5, soysauce .75, oil .5', 'Slice the steak and vegetables.', { 'stove+pan': 'Sear the steak for 3 minutes and rest it. Cook the vegetables for 7 minutes, then return the steak.', grill: 'Grill the steak whole for 4 minutes a side, with the vegetables in foil.' }, 'Toss with the sauce.'),
  r('m', 'Turkey burger lettuce wraps', 30, 'k', 'turkey 6, sweet 1, lettuce 1.5, tomato .5, onion .15, oil .5', 'Shape the turkey into patties. Cut the sweet potato into fries and oil them.', { airfryer: 'Air fry the fries at 390°F for 12 minutes, then the patties for 11 minutes.', 'oven+sheet': 'Bake the fries at 425°F for 10 minutes, add the patties for 17 more.' }, 'Check the patties read 165°F and wrap in lettuce.'),
  r('m', 'Salsa chicken and beans', 30, 'k', 'chicken 6, salsa .35, blackbeans .4, corn? .25, cumin .25', 'Drain the beans.', { slowcooker: 'Cook everything on low for 6 hours.', pressure: 'Cook everything at high pressure for 12 minutes.', 'stove+pot': 'Simmer everything, covered, for 25 minutes.' }, 'Check the chicken reads 165°F, then shred and stir.'),
  r('m', 'Minestrone', 30, 'k', 'kidney .5, tomatoes .5, carrot 1, zucchini .5, onion .33, pasta 1, broth 1.5, italian .33', 'Dice the vegetables and break the pasta into short pieces.', { 'stove+pot': 'Simmer the vegetables, beans and broth for 12 minutes, then add the pasta for 10.', slowcooker: 'Cook everything but the pasta on low for 7 hours, then add the pasta for 25 minutes.', pressure: 'Cook everything at high pressure for 5 minutes.' }, 'Taste and season.'),
  r('m', 'Broccoli cheddar baked potato', 30, 'k', 'potato 2, broccoli 1, cheddar .35, scallion? 1', 'Prick the potatoes and chop the broccoli.', { microwave: 'Microwave the potatoes for 9 minutes, turning once, then the broccoli for 2.', airfryer: 'Air fry the potatoes at 400°F for 40 minutes, adding the broccoli for the last 7.', 'oven+sheet': 'Bake the potatoes at 425°F for 50 minutes, adding the broccoli for the last 12.' }, 'Split, fill and let the cheese melt.'),
  r('m', 'Sweet potato and black bean bowl', 30, 'k', 'sweet 1.25, blackbeans .5, avocado .5, lime .5, cumin .25, cilantro? .15', 'Dice the sweet potato and drain the beans.', { microwave: 'Microwave the sweet potato for 7 minutes, add the beans and cumin for 2 more.', airfryer: 'Air fry the sweet potato at 390°F for 15 minutes, then stir through the beans and cumin.', 'oven+sheet': 'Roast the sweet potato at 425°F for 22 minutes, adding the beans and cumin for the last 5.' }, 'Top with avocado and lime.'),
  r('m', 'Black bean quesadillas', 15, 'k', 'blackbeans .4, tortilla 2, cheddar .3, salsa .15', 'Mash the beans lightly and spread with the cheese over the tortillas. Fold.', { 'stove+pan': 'Fry for 3 minutes a side.', microwave: 'Microwave for 90 seconds.', airfryer: 'Air fry at 375°F for 6 minutes.', 'oven+sheet': 'Bake at 425°F for 9 minutes.' }, 'Cut into wedges and serve with the salsa.'),
  r('m', 'Pita pizza', 15, 'k', 'mozz .4, pita 1.5, marinara .25, tomato .5, spinach .5', 'Spread the sauce on the pitas and add the toppings.', { 'oven+sheet': 'Bake at 425°F for 9 minutes.', airfryer: 'Air fry at 375°F for 5 minutes.' }, 'Slice while hot.'),
  r('m', 'Spinach paneer with rice', 30, 'h', 'paneer 4, spinach 4, rice .25, tomatoes .33, onion .5, curry .5', 'Cube the paneer and dice the onion.', { 'stove+pan+pot': 'Simmer the rice in the pot. Brown the paneer in the pan, add the onion, curry and tomatoes for 10 minutes, then the spinach.', 'stove+pan+ricecooker': 'Start the rice cooker. Brown the paneer, add the onion, curry and tomatoes for 10 minutes, then the spinach.' }, 'Serve over the rice.'),
  r('m', 'Quinoa power bowl', 25, '', 'chickpeas .4, quinoa .33, broccoli 1, carrot 1, lemon .5, oil .75', 'Rinse the quinoa. Chop the broccoli and grate the carrot.', { 'stove+pot': 'Simmer the quinoa for 15 minutes, laying the broccoli on top for the last 4.', ricecooker: 'Cook the quinoa in the rice cooker, adding the broccoli for the last 5 minutes.', pressure: 'Cook the quinoa at high pressure for 1 minute, release after 10, then steam the broccoli in the heat.', microwave: 'Microwave the quinoa in twice its water for 12 minutes, then the broccoli for 2.' }, 'Toss with the chickpeas, carrot, lemon and oil.'),
  r('m', 'Chicken and zucchini kebabs', 30, 'k', 'chicken 6, zucchini .75, pepper .75, onion .33, lemon .5, paprika .33, oil .75', 'Cube everything, toss with oil and paprika, and skewer or leave loose.', { grill: 'Grill for 12 minutes, turning often.', airfryer: 'Air fry at 390°F for 14 minutes.', 'oven+sheet': 'Roast at 425°F for 20 minutes.' }, 'Check the chicken reads 165°F and finish with lemon.'),
  r('m', 'Turkey zucchini marinara skillet', 20, 'k', 'turkey 6, zucchini 1.5, tomatoes .4, garlic 2, italian .33, oil .5', 'Slice the zucchini and garlic.', { 'stove+pan': 'Brown the turkey in the oil, add everything else and simmer for 10 minutes.' }, 'Check the turkey reads 165°F and season.'),
  r('m', 'Coconut shrimp curry', 20, 'h', 'shrimp 6, cocomilk .33, pepper .75, greenbeans 1, curry .75, lime .5', 'Thaw the shrimp. Slice the pepper.', { 'stove+pan': 'Simmer the coconut milk, curry powder and vegetables for 7 minutes, then the shrimp for 3.', 'stove+pot': 'Simmer the coconut milk, curry powder and vegetables for 7 minutes, then the shrimp for 3.' }, 'Finish with lime once the shrimp are pink.'),
  r('m', 'Silky tomato soup and toast', 25, 'k', 'tomatoes 1, bread 2, onion .33, garlic 2, cocomilk .12, italian .33', 'Chop the onion and garlic.', { 'blender+stove+pot': 'Simmer everything but the bread for 15 minutes. Cool a little, then blend smooth.', 'blender+microwave': 'Microwave everything but the bread for 8 minutes. Cool a little, then blend smooth.' }, 'Serve with the bread, toasted if you can.'),
  r('m', 'Baked tilapia with zucchini and tomato', 25, 'k', 'tilapia 6, zucchini 1, tomato 1, lemon .5, italian .33, oil .75', 'Slice the vegetables thin and toss with oil and seasoning.', { 'oven+sheet': 'Bake everything at 425°F for 15 minutes.', airfryer: 'Air fry everything at 375°F for 11 minutes.', microwave: 'Microwave, covered, for 6 minutes.', 'stove+pan': 'Soften the vegetables for 5 minutes, lay the fish on top, cover and steam for 7.' }, 'Check the fish reads 145°F and finish with lemon.'),
  r('m', 'Cabbage roll soup', 35, 'k', 'beef 5, cabbage 1.5, tomatoes .75, carrot 1, onion .33, rice? .1, paprika .25', 'Shred the cabbage, slice the carrot and dice the onion.', { 'stove+pot': 'Brown the beef, add everything with 1 cup water per person and simmer for 25 minutes.', slowcooker: 'Break up the beef, add everything with 1 cup water per person and cook on low for 7 hours.', pressure: 'Cook everything with 1 cup water per person at high pressure for 12 minutes.' }, 'Taste and season.'),
  r('m', 'Creamy mushroom and pea rice', 30, 'k', 'mushroom 1, rice .4, peas .33, onion .33, broth 1, butter .5, parm? 2', 'Slice the mushrooms and dice the onion.', { ricecooker: 'Cook everything but the peas in the rice cooker, then stir in the peas.', 'stove+pot': 'Soften the onion and mushrooms, add the rice and broth and simmer for 18 minutes, then add the peas.', pressure: 'Cook everything but the peas at high pressure for 6 minutes, then stir in the peas.' }, 'Beat well until creamy.'),
  r('m', 'Coconut tofu noodle soup', 20, 'h', 'tofu 6, noodles 2, cocomilk .25, mushroom .75, spinach 1, broth 1.5, curry .5, lime .5', 'Cube the tofu and slice the mushrooms.', { 'stove+pot': 'Simmer the broth, coconut milk, curry powder and mushrooms for 6 minutes, then add the noodles and tofu for 5.', microwave: 'Microwave the broth, coconut milk, curry powder and mushrooms for 5 minutes, then add the noodles and tofu for 5.' }, 'Stir in the spinach and lime.'),
  r('m', 'Roast cauliflower and chickpeas', 30, '', 'chickpeas .5, cauli 1.5, lemon .5, paprika .33, oil 1, yogurt? .25', 'Break the cauliflower into florets and toss with the chickpeas, oil and paprika.', { 'oven+sheet': 'Roast at 425°F for 25 minutes.', airfryer: 'Air fry at 390°F for 15 minutes.' }, 'Finish with lemon, and yogurt if it is on your list.'),
  r('m', 'Black bean and avocado salad', 10, 'k', 'blackbeans .5, corn? .4, tomato 1, avocado .5, lime .5, cilantro? .2', 'Drain the beans, thaw the corn and dice the rest.', { '': 'Toss everything with the lime.' }, 'Season and serve cold.'),
  r('m', 'Tuna and chickpea salad', 10, '', 'tuna 1, chickpeas .35, cucumber .5, tomato .5, lemon .5, oil .75', 'Drain the tuna and chickpeas. Chop the vegetables.', { '': 'Toss everything with the lemon and oil.' }, 'Season with black pepper.'),
  r('m', 'Tofu cauliflower fried rice', 25, '', 'tofu 9, cauli 2, cabbage .5, scallion 1, soysauce 1, sesameoil 1', 'Crumble the tofu. Grate the cauliflower into rice-sized bits and shred the cabbage.', { 'stove+pan': 'Fry the tofu in the oil until golden, about 8 minutes, then add the vegetables for 5.' }, 'Finish with the sauce and scallions.'),
  // Coffees: mostly iced lattes made with instant coffee
  r('c', 'Classic iced latte', 3, '', 'coffee 2, milk 1', 'Stir the coffee with 2 tablespoons of hot water until smooth.', { '': 'Fill a tall glass with ice and pour in the milk.' }, 'Pour the coffee over the top and stir.'),
  r('c', 'Brown sugar cinnamon iced latte', 4, '', 'coffee 2, milk 1, brownsugar 1, cinnamon .15', 'Stir the coffee, sugar and cinnamon with 3 tablespoons of hot water until the sugar melts.', { '': 'Shake with ice in a jar for 15 seconds, until foamy.' }, 'Strain over fresh ice and top with the milk.'),
  r('c', 'Iced vanilla latte', 3, '', 'coffee 2, milk 1, vanilla .5, maple? .75', 'Stir the coffee with 2 tablespoons of hot water, then add the vanilla and any syrup.', { '': 'Fill a tall glass with ice and pour in the milk.' }, 'Pour the coffee over slowly for layers.'),
  r('c', 'Iced mocha latte', 4, '', 'coffee 2, milk 1, cocoa 1, honey? 1', 'Whisk the coffee, cocoa and any sweetener with 3 tablespoons of hot water until glossy.', { '': 'Fill a tall glass with ice and pour in the milk.' }, 'Pour the mocha over the top and stir well.'),
  r('c', 'Vietnamese-style iced coffee', 4, '', 'coffee 3, condensed 1.5, milk? .25', 'Stir the coffee with a quarter cup of hot water until strong and smooth.', { '': 'Spoon the condensed milk into a glass and stir in the hot coffee.' }, 'Fill with ice and finish with a splash of milk if it is on your list.'),
  r('c', 'Iced honey oat latte', 3, '', 'coffee 2, oatmilk 1, honey? .75, cinnamon? .1', 'Stir the coffee and any honey with 2 tablespoons of hot water.', { '': 'Shake with ice in a jar for 15 seconds.' }, 'Pour into a glass and top with the milk.'),
  r('c', 'Iced coconut latte', 3, '', 'coffee 2, cocobev 1, maple? .5', 'Stir the coffee and any syrup with 2 tablespoons of hot water.', { '': 'Fill a tall glass with ice and pour in the coconut drink.' }, 'Pour the coffee over the top.'),
  r('c', 'Whipped iced latte', 8, '', 'coffee 2, brownsugar 1.5, milk 1', 'Put the coffee, sugar and 2 tablespoons of hot water in a bowl.', { '': 'Whisk hard for about 5 minutes, until thick and pale.' }, 'Spoon over a glass of iced milk and stir before drinking.'),
  r('c', 'Salted honey iced latte', 3, '', 'coffee 2, milk 1, honey 1', 'Stir the coffee, honey and a small pinch of salt with 2 tablespoons of hot water.', { '': 'Fill a tall glass with ice and pour in the milk.' }, 'Pour the coffee over the top.'),
  r('c', 'Blended banana iced coffee', 5, '', 'coffee 2, milk .75, banana .5, cocoa? .5', 'Peel the banana and break it up.', { blender: 'Blend everything with a cup of ice until thick.' }, 'Pour and drink straight away.'),
  r('c', 'Warm cinnamon latte', 5, '', 'coffee 2, milk 1, cinnamon .15', 'Put the coffee and cinnamon in a mug with a splash of hot water and stir smooth.', { microwave: 'Microwave the milk for 90 seconds, then shake it in a jar until frothy.', 'stove+pot': 'Warm the milk in the pot, whisking until frothy.' }, 'Pour the milk over the coffee.'),

  // Protein shakes: one scoop each
  r('p', 'Simple protein shake', 2, '', 'whey 1, milk 1', 'Pour the milk into a jar or shaker first so the powder does not clump.', { '': 'Add the powder and shake for 20 seconds.' }, 'Drink cold.'),
  r('p', 'Light protein shake', 2, '', 'whey 1', 'Pour a cup of cold water into a jar or shaker.', { '': 'Add the powder and shake for 20 seconds.' }, 'Drink over ice.'),
  r('p', 'Iced coffee protein shake', 3, '', 'whey 1, coffee 1.5, milk 1', 'Stir the coffee with 2 tablespoons of hot water and let it cool for a minute.', { '': 'Shake the coffee, milk and powder with ice for 20 seconds.' }, 'Pour over fresh ice.'),
  r('p', 'Peanut butter banana shake', 5, '', 'whey 1, milk 1, banana 1, pb 1', 'Peel the banana.', { blender: 'Blend everything with a few ice cubes.' }, 'Drink straight away.'),
  r('p', 'Berry protein shake', 5, '', 'whey 1, milk 1, berries .75', 'Keep the berries frozen for a thicker shake.', { blender: 'Blend everything until smooth.' }, 'Drink straight away.'),
  r('p', 'Chocolate oat shake', 5, '', 'whey 1, milk 1, oats .25, cocoa 1, banana? .5', 'Blend the oats to a powder first.', { blender: 'Add everything else and blend until smooth.' }, 'Let it stand for a minute to thicken.'),

  // Snacks
  r('s', 'Apple and nut butter', 3, 'k', 'apple 1, pb 1.5', 'Slice the apple.', { '': 'Spread or dip.' }, 'Eat straight away so the apple stays crisp.'),
  r('s', 'Banana and walnuts', 1, 'k', 'banana 1, walnuts .15', 'Peel the banana.', { '': 'Eat with a small handful of walnuts.' }, 'Good to carry with you.'),
  r('s', 'Hummus and carrot sticks', 5, 'k', 'hummus .2, carrot 2', 'Cut the carrots into sticks.', { '': 'Dip in the hummus.' }, 'Keeps for a day in the fridge.'),
  r('s', 'Boiled eggs', 12, 'k', 'egg 2', 'Cook a few days of eggs at once.', { 'stove+pot': 'Boil for 10 minutes, then cool in cold water.', airfryer: 'Air fry at 270°F for 15 minutes, then cool in cold water.', pressure: 'Cook on the rack at high pressure for 5 minutes, then cool in cold water.' }, 'Peel and season.'),
  r('s', 'Yogurt with honey', 2, 'k', 'yogurt .75, honey? .5', 'Spoon the yogurt into a bowl.', { '': 'Drizzle with any honey on your list.' }, 'Eat cold.'),
  r('s', 'Cottage cheese and berries', 3, 'k', 'cottage .75, berries .5', 'Thaw the berries for a few minutes.', { '': 'Spoon the berries over the cottage cheese.' }, 'Eat cold.'),
  r('s', 'Stovetop popcorn', 6, 'k', 'popcorn 3, oil .5', 'Warm the oil with three kernels until they pop.', { 'stove+pot': 'Add the rest, cover and shake until the popping slows.' }, 'Season lightly.'),
  r('s', 'Rice cakes and nut butter', 2, 'k', 'ricecake 2, pb 1.5', 'Lay out the rice cakes.', { '': 'Spread with the nut or seed butter.' }, 'Eat straight away.'),
  r('s', 'String cheese and apple', 2, 'k', 'string 1, apple 1', 'Slice the apple.', { '': 'Eat together.' }, 'Good to carry with you.'),
  r('s', 'Almonds and berries', 2, 'k', 'almonds .25, berries .75', 'Thaw the berries for a few minutes.', { '': 'Scatter the almonds over the berries.' }, 'Eat with a spoon.'),
  r('s', 'Avocado and tomato plate', 4, '', 'avocado .5, tomato 1, lemon .25', 'Slice the avocado and tomato.', { '': 'Squeeze over the lemon.' }, 'Season and eat straight away.'),
  r('s', 'Walnuts', 1, '', 'walnuts .3', 'Measure out a handful.', { '': 'Eat as they are.' }, 'Good to carry with you.'),

  r('m', 'Mushroom spinach omelette', 15, '', 'egg 3, mushroom 1, spinach 2, mozz? .2, oil .5', 'Slice the mushrooms and beat the eggs.', { 'stove+pan': 'Brown the mushrooms in the oil, wilt the spinach, pour over the eggs and cook until set.', microwave: 'Microwave the vegetables for 2 minutes, add the eggs and cook 2 more, stirring once.' }, 'Fold and serve.'),
];
