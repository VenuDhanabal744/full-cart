import bank from './recipes.json' with { type: 'json' };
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
    { id: 'mediterranean', name: 'Mediterranean', note: 'No red meat, butter or added sugar', ban: ['beef', 'pork', 'lamb', 'butter', 'sugar'] },
    { id: 'paleo', name: 'Paleo', ban: ['grain', 'gluten', 'legume', 'dairy', 'soy', 'peanut', 'sugar'] },
    { id: 'whole30', name: 'Whole30', ban: ['grain', 'gluten', 'legume', 'dairy', 'soy', 'peanut', 'sugar', 'honey', 'alcohol'] },
    { id: 'nobeef', name: 'No beef', ban: ['beef'] },
    { id: 'nopork', name: 'No pork', ban: ['pork'] },
    { id: 'noredmeat', name: 'No red meat', ban: ['beef', 'pork', 'lamb'] },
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
    { id: 'quick', name: 'Ready in 30 minutes', ok: (n, r) => r.min > 0 && r.min <= 30 },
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
sausage|Italian sausage (pork)|🌭|1|oz|16|1 lb pack|5.5|85|4.5|.8|7|.3|0|200|meat pork sugar|
bacon|Bacon|🥓|1|slice|14|12 oz pack|6|45|3|.1|3.5|0|0|140|meat pork sugar|
groundpork|Ground pork|🐖|1|oz|16|1 lb pack|5|75|4.8|0|6|0|0|16|meat pork|
chuck|Beef chuck roast|🥩|1|oz|32|2 lb roast|16|60|5.5|0|4.2|0|0|18|meat beef|
lamb|Ground lamb|🐑|1|oz|16|1 lb pack|9|80|4.7|0|6.6|0|0|17|meat lamb|
cod|Cod fillets|🐟|6|oz|16|1 lb bag|9|23|5|0|.2|0|0|20|fish|
smoked|Smoked salmon|🐟|1|oz|4|4 oz pack|6.5|35|5.2|0|1.2|0|0|330|fish|
scallops|Sea scallops|🐚|6|oz|12|12 oz bag|15|20|3.5|.9|.1|0|0|110|shellfish|
creamcheese|Cream cheese|🧀|2|tbsp|16|8 oz brick|2.5|50|1|.8|5|.5|0|46|dairy|
ricotta|Ricotta|🧀|2|cup|1.7|15 oz tub|3|430|28|8|32|1|0|250|dairy|
bagel|Bagels|🥯|3||6|6-pack|3.5|270|10|53|1.5|6|2|430|gluten grain soy|
bun|Burger buns|🍔|3||8|8-pack|2.7|130|4|24|2|4|1|220|gluten grain soy|
naan|Naan|🫓|3||4|4-pack|4|260|8|45|5|3|2|420|gluten grain dairy|
couscous|Couscous|🥣|3|cup|1.6|10 oz box|2.5|650|22|134|1|0|9|15|gluten grain|
gnocchi|Potato gnocchi|🥔|3|oz|16|1 lb pack|3|45|1|9.5|.2|.2|.5|115|gluten grain|
granola|Granola|🥣|3|cup|3|12 oz bag|4|480|11|70|18|22|7|60|gluten grain nut honey sugar|
kale|Kale|🥬|0|cup|8|bunch|2|8|.7|1.4|.3|.2|.9|11|veg|
eggplant|Eggplant|🍆|0||1|each|1.8|135|5|32|1|19|16|11|veg|
asparagus|Asparagus|🌱|0|cup|3.5|1 lb bunch|3.5|27|3|5|.2|2.5|2.8|3|veg|
ginger|Fresh ginger|🫚|0|tbsp|12|3 oz piece|1|5|.1|1|0|.1|.1|1||
mango|Mango|🥭|0||1|each|1.3|200|2.8|50|1.3|45|5|3|fruit|
kimchi|Kimchi|🌶️|0|cup|2.6|14 oz jar|5|23|1.7|3.6|.8|1.6|2.4|750|veg fish shellfish|
pineapple|Pineapple chunks|🍍|6|cup|3|16 oz bag|3.5|82|.9|22|.2|16|2.3|2|fruit|
edamame|Shelled edamame|🫛|6|cup|1.8|10 oz bag|2.5|190|18|14|8|3.4|8|10|soy legume veg|
whitebeans|Low-sodium white beans|🫘|4|can|1|15 oz can|1.2|340|22|62|1|1.5|18|250|legume|
olives|Kalamata olives|🫒|4|tbsp|18|6 oz jar|3.5|22|.1|.7|2.2|0|.3|130||
pesto|Basil pesto|🌿|4|tbsp|12|6.5 oz jar|3.8|75|1|1.5|7.5|.5|.3|160|dairy rennet nut|
bbq|Barbecue sauce|🍖|5|tbsp|30|18 oz bottle|2.2|29|.1|7|.1|5.6|.1|175|sugar|
gochujang|Gochujang (Korean chili paste)|🌶️|5|tbsp|25|17 oz tub|5.5|45|1|9|.3|5|.5|480|soy gluten grain sugar|
miso|White miso|🍜|5|tbsp|20|12 oz tub|5|35|2|4.5|1|1|.9|630|soy legume gluten grain|
celery|Celery|🥬|0||9|bunch|2|6|.3|1.2|.1|.5|.6|32|veg|
parsley|Fresh parsley|🌿|0|bunch|1|bunch|1.2|20|1.6|3.5|.4|.5|1.8|30||
mint|Fresh mint|🌿|0|bunch|1|bunch|2|18|1.5|3.4|.3|0|2.7|12||
basil|Fresh basil|🌿|0|bunch|1|bunch|2.3|7|.9|.8|.2|.1|.5|1||
dill|Fresh dill|🌿|0|bunch|1|bunch|2|12|1|2|.3|0|.6|17||
chives|Fresh chives|🌿|0|bunch|1|bunch|2|6|.7|.9|.1|.4|.5|1||
shallot|Shallots|🧅|0||4|8 oz bag|2.5|22|.8|5|0|2.4|1|4|veg|onion
leek|Leeks|🥬|0||3|bunch|3.5|54|1.3|12.6|.3|3.5|1.6|18|veg|
redonion|Red onion|🧅|0||1|each|1.1|44|1.2|10|.1|4.7|1.9|4|veg|onion
chile|Fresh chili peppers|🌶️|0||4|4 oz bag|1.2|6|.3|1.3|.1|.8|.4|1|veg|
habanero|Habanero peppers|🌶️|0||6|2 oz pack|2|4|.2|.9|0|.5|.2|1|veg|chile
sprouts|Bean sprouts|🌱|0|cup|3.5|12 oz bag|2|31|3.2|6.2|.2|4.3|1.9|6|veg legume|
orange|Oranges|🍊|0||1|each|1|65|1.3|16|.2|12|3.4|0|fruit|
cherrytom|Cherry tomatoes|🍅|0|cup|2|10 oz pack|2.8|27|1.3|5.8|.3|3.9|1.8|7|veg|
redcabbage|Red cabbage|🥬|0|cup|10|head|3.5|28|1.3|6.6|.1|3.4|1.9|24|veg|cabbage
squash|Butternut squash|🎃|0|cup|6|2 lb squash|3.5|63|1.4|16|.1|3.1|2.8|6|veg|
fennel|Fennel bulb|🥬|0||1|each|2.8|73|2.9|17|.5|9|7.3|122|veg|
beet|Beets|🫜|0||4|bunch|3|35|1.3|8|.1|5.5|2.3|64|veg|
turnip|Turnips|🫜|0||4|1 lb bag|2|34|1.1|7.8|.1|4.6|2.2|82|veg|
arugula|Arugula|🥬|0|cup|7|5 oz box|3|5|.5|.7|.1|.4|.3|5|veg|
snowpeas|Snow peas|🫛|0|cup|3.5|8 oz bag|3|26|1.8|4.8|.1|2.5|1.6|3|veg legume|
bokchoy|Bok choy|🥬|0|cup|6|1 lb bunch|2.5|9|1|1.5|.1|.8|.7|46|veg|
lemongrass|Lemongrass|🌾|0||3|bunch|2.5|15|.3|3.8|.1|0|0|1||
wholechicken|Whole chicken|🍗|1|oz|72|4.5 lb bird|8|41|3.6|0|2.9|0|0|14|meat|
drumstick|Chicken drumsticks|🍗|1|oz|40|2.5 lb pack|5|33|3.7|0|1.9|0|0|22|meat|
wings|Chicken wings|🍗|1|oz|40|2.5 lb pack|9|36|3|0|2.6|0|0|14|meat|
lambleg|Lamb shoulder or leg|🍖|1|oz|40|2.5 lb roast|22|58|5|0|4.1|0|0|17|meat lamb|
brisket|Beef brisket|🥩|1|oz|48|3 lb piece|24|56|5.3|0|3.7|0|0|20|meat beef|
porkshoulder|Pork shoulder|🐖|1|oz|48|3 lb roast|9|52|4.9|0|3.5|0|0|18|meat pork|
porkbelly|Pork belly|🥓|1|oz|24|1.5 lb pack|9|147|2.6|0|15|0|0|9|meat pork|
ham|Ham|🍖|1|oz|16|1 lb pack|5|41|5.2|.4|2|.3|0|340|meat pork sugar|
chorizo|Chorizo (pork)|🌭|1|oz|9|9 oz pack|4|129|6.8|.5|11|.3|0|350|meat pork|
squid|Squid|🦑|6|oz|16|1 lb bag|9|26|4.4|.9|.4|0|0|12|shellfish|
mussels|Mussels|🦪|6|oz|16|1 lb bag|5|24|3.4|1|.6|0|0|81|shellfish|
clams|Clams|🦪|6|oz|16|1 lb bag|6|21|3.6|.7|.3|0|0|160|shellfish|
anchovy|Anchovy fillets|🐟|4||10|2 oz tin|2.5|8|1.2|0|.4|0|0|147|fish|
cream|Heavy cream|🥛|2|cup|2|16 oz carton|3.8|809|6.8|6.5|86|7|0|64|dairy|cocomilkcup
cocomilkcup|Canned coconut milk (for cream)|🥥|4|cup|1.7|13.5 oz can|2|445|4.6|6.3|48|0|0|29||
sourcream|Sour cream|🥣|2|cup|2|16 oz tub|2.5|445|5.6|10.6|45|7.8|0|71|dairy|cocoyog
mayo|Mayonnaise|🥣|5|tbsp|30|15 oz jar|4|94|.1|.1|10|.1|0|88|egg|
swiss|Swiss cheese|🧀|2|oz|8|8 oz pack|4.5|111|7.6|.4|8.8|0|0|53|dairy rennet|
goatcheese|Goat cheese|🧀|2|oz|4|4 oz log|3.8|75|5.3|0|6|0|0|130|dairy|
flour|All-purpose flour|🌾|5|cup|18|5 lb bag|3|455|13|95|1.2|.3|3.4|2|gluten grain|
sugar|White sugar|🍚|5|tbsp|145|4 lb bag|3.3|49|0|12.6|0|12.6|0|0|sugar|
vegoil|Vegetable oil|🫙|5|tbsp|96|48 oz bottle|4.5|124|0|0|14|0|0|0||
cornstarch|Cornstarch|🌽|5|tbsp|56|16 oz box|2|30|0|7.3|0|0|.1|1|corn|
bakingpowder|Baking powder|🥄|5|tsp|48|8 oz tin|2.3|2|0|1.3|0|0|0|400|corn|
bakingsoda|Baking soda|🥄|5|tsp|96|16 oz box|1.1|0|0|0|0|0|0|1250||
yeast|Dry yeast|🍞|5|tsp|6.7|0.75 oz packets|1.8|10|1.2|1.2|.2|0|.8|2||
breadcrumbs|Breadcrumbs|🍞|5|cup|4|15 oz tub|2.2|427|14|78|5.7|6.7|4.9|790|gluten grain soy|
paste|Tomato paste|🍅|4|tbsp|11|6 oz can|1|13|.7|3|.1|2|.7|10|veg|
ketchup|Ketchup|🍅|5|tbsp|33|20 oz bottle|2.6|17|.2|4.7|0|3.6|.1|154|sugar|
mustard|Dijon mustard|🌭|5|tbsp|22|12 oz jar|2.6|10|.6|.9|.5|.1|.6|360||
worcester|Worcestershire sauce|🫙|5|tbsp|20|10 oz bottle|2.5|13|0|3.3|0|1.7|0|167|fish sugar gluten|
fishsauce|Fish sauce|🐟|5|tbsp|14|7 oz bottle|3.3|6|.9|.7|0|.7|0|1410|fish|
oystersauce|Oyster sauce|🦪|5|tbsp|16|9 oz bottle|3|9|.2|2|0|0|0|490|shellfish soy gluten grain sugar|
ricevinegar|Rice vinegar|🫙|5|tbsp|24|12 oz bottle|2.8|3|0|0|0|0|0|1||
vinegar|White wine vinegar|🫙|5|tbsp|25|12.5 oz bottle|2.8|3|0|.1|0|0|0|1||
balsamic|Balsamic vinegar|🫙|5|tbsp|17|8.5 oz bottle|3.2|14|.1|2.7|0|2.4|0|4||
whitewine|White cooking wine|🍷|5|cup|2|16 oz bottle|4|190|.2|6|0|2.2|0|12|alcohol|
redwine|Red cooking wine|🍷|5|cup|2|16 oz bottle|4|200|.2|6|0|1.5|0|9|alcohol|
mirin|Mirin (sweet rice wine)|🍶|5|tbsp|20|10 oz bottle|4|40|0|9|0|7|0|30|alcohol sugar|
beer|Beer|🍺|5|cup|1.5|12 oz can|1.7|102|1.1|8.4|0|0|0|10|alcohol gluten grain|
peanuts|Roasted peanuts|🥜|5|cup|3.2|16 oz jar|3.2|850|35|31|72|6|12|10|peanut legume|
cashews|Cashews|🥜|5|cup|1.7|8 oz bag|5|750|21|41|60|7|4.5|16|nut|
pinenuts|Pine nuts|🌰|5|tbsp|12|4 oz bag|6|57|1.2|1.1|5.8|.3|.3|0|nut|
raisins|Raisins|🍇|5|cup|2.4|12 oz box|3|434|4.5|115|.7|86|5.4|16|fruit|
apricots|Dried apricots|🍑|5|cup|1.3|6 oz bag|3.8|313|4.4|81|.7|69|9.5|13|fruit|
sesame|Sesame seeds|🌱|5|tbsp|11|3.5 oz jar|2.8|52|1.6|2.1|4.5|0|1.1|1|sesame|
coconut|Shredded coconut|🥥|5|cup|2.6|8 oz bag|2.8|530|5.5|19|52|6|13|30||
capers|Capers|🫒|4|tbsp|11|3.5 oz jar|2.4|2|.2|.4|.1|0|.3|202||
pickles|Dill pickles|🥒|4||8|24 oz jar|3.4|8|.3|1.6|.2|.7|.7|526|veg|
splitpeas|Dry split peas|🟢|5|cup|2.3|1 lb bag|2|670|48|119|2.3|16|50|30|legume|
bulgur|Bulgur wheat|🌾|3|cup|3|15 oz bag|3.2|479|17|106|1.9|.6|18|24|gluten grain|
macaroni|Penne or macaroni|🍝|3|oz|16|1 lb box|1.5|105|3.7|21|.4|.8|.9|1.7|gluten grain|gfpasta
lasagna|Lasagna sheets|🍝|3|oz|16|1 lb box|2|105|3.7|21|.4|.8|.9|1.7|gluten grain|
eggnoodles|Egg noodles|🍜|3|oz|12|12 oz bag|2.3|109|4|20|1.3|.5|.9|6|gluten grain egg|noodles
ricepaper|Rice paper wrappers|🥟|3||22|8 oz pack|3|35|0|8|0|0|0|45|grain|
puffpastry|Puff pastry|🥐|6|oz|17|17 oz box|5.5|158|2.1|13|11|.2|.4|71|gluten grain|
piecrust|Pie crust|🥧|2|oz|14|14 oz pack|3.8|125|1.5|14|7|1|.5|125|gluten grain|
cornmeal|Cornmeal|🌽|5|cup|4.5|24 oz bag|2.5|442|9.9|94|4.4|.8|8.9|43|grain corn|
semolina|Semolina|🌾|5|cup|4|24 oz bag|3.5|601|21|122|1.8|0|6.5|2|gluten grain|
baguette|Baguette|🥖|3|oz|10|10 oz loaf|2.3|77|3|16|.7|1.3|.6|170|gluten grain|gfbread2
gfbread2|Gluten-free baguette|🥖|3|oz|8|8 oz pack|5|72|1|14|1.3|1|1|140|grain egg|
chickenstock|Low-sodium chicken broth|🍲|4|cup|4|32 oz carton|2|15|2|1|.4|0|0|70|meat|broth
beefstock|Low-sodium beef broth|🍲|4|cup|4|32 oz carton|2.2|17|2.7|.5|.2|0|0|140|meat beef|broth
fishstock|Seafood stock|🍲|4|cup|4|32 oz carton|4|10|2|0|0|0|0|480|fish shellfish|broth
harissa|Harissa|🌶️|5|tbsp|10|5 oz jar|4.5|15|.4|1.6|.8|.8|.6|170||
redcurry|Thai red curry paste|🌶️|5|tbsp|7|4 oz jar|3|20|.3|3|.5|1.5|.6|600|shellfish|
greencurry|Thai green curry paste|🌶️|5|tbsp|7|4 oz jar|3|20|.3|3|.5|1.5|.6|600|shellfish|
hotsauce|Sriracha hot sauce|🌶️|5|tbsp|33|17 oz bottle|4|15|.3|3|.1|2.5|.2|360|sugar|
sweetchili|Sweet chili sauce|🌶️|5|tbsp|17|10 oz bottle|3|35|0|8.5|0|8|0|210|sugar|
hoisin|Hoisin sauce|🫙|5|tbsp|15|8.5 oz jar|3|35|.5|7|.5|4.4|.4|258|soy gluten grain sesame sugar|
tamarind|Tamarind paste|🫙|5|tbsp|12|7 oz jar|4|30|.3|7.5|0|6|.6|5||
turmeric|Ground turmeric|🧂|5|tbsp|8|2 oz jar|1.8|29|.9|6.3|.3|.3|2.1|3||
coriander|Ground coriander|🧂|5|tbsp|8|1.5 oz jar|1.8|15|.6|2.8|.9|0|2.1|2||
groundginger|Ground ginger|🧂|5|tbsp|8|1.5 oz jar|1.8|17|.5|3.7|.2|.2|.7|1||
garlicpowder|Garlic powder|🧂|5|tbsp|8|3 oz jar|1.6|32|1.6|7|.1|.2|.9|6||
onionpowder|Onion powder|🧂|5|tbsp|8|2.5 oz jar|1.6|23|.7|5.5|.1|.5|1|5||
cayenne|Cayenne pepper|🌶️|5|tbsp|8|1.8 oz jar|1.8|17|.6|3|.9|.5|1.4|2||
allspice|Ground allspice|🧂|5|tbsp|8|1.8 oz jar|2.6|16|.4|4.3|.5|0|1.3|5||
nutmeg|Ground nutmeg|🧂|5|tbsp|8|1.8 oz jar|2.8|37|.4|3.5|2.5|2|1.5|1||
cloves|Ground cloves|🧂|5|tbsp|8|1.8 oz jar|2.8|18|.4|4.3|.8|.2|2.2|18||
cardamom|Ground cardamom|🧂|5|tbsp|8|1.6 oz jar|5|18|.6|4|.4|0|1.6|1||
garam|Garam masala|🧂|5|tbsp|8|1.7 oz jar|2.6|25|1|4|1|0|1.5|6||
fivespice|Five-spice powder|🧂|5|tbsp|8|1.8 oz jar|3|20|.6|4|.7|0|1.8|5||
oregano|Dried oregano|🌿|5|tbsp|8|0.8 oz jar|1.5|8|.3|2.1|.1|.1|1.3|1||
thyme|Dried thyme|🌿|5|tbsp|8|0.8 oz jar|1.6|8|.2|1.7|.2|0|1|1||
rosemary|Dried rosemary|🌿|5|tbsp|8|0.9 oz jar|1.6|11|.2|2.1|.5|0|1.4|2||
sage|Dried sage|🌿|5|tbsp|8|0.6 oz jar|2|6|.2|1.2|.3|0|.8|0||
fennelseed|Fennel seeds|🌿|5|tbsp|8|1.5 oz jar|2|20|.9|3|.9|0|2.3|5||
bay|Bay leaves|🍃|5||30|0.2 oz jar|1.8|0|0|0|0|0|0|0||
saffron|Saffron|🌼|5|pinch|10|0.02 oz jar|7|1|0|.1|0|0|0|0||
peanutoil|Peanut oil|🥜|5|tbsp|48|24 oz bottle|6|120|0|0|13.6|0|0|0|peanut|vegoil
sauerkraut|Sauerkraut|🥬|4|cup|3|24 oz jar|3|27|1.3|6|.2|2.5|4|940|veg|
lard|Lard|🫙|5|tbsp|32|1 lb tub|3.5|115|0|0|12.8|0|0|0|pork meat|vegoil
staranise|Star anise|⭐|5||20|0.8 oz jar|4|3|.2|.5|.2|0|.1|0||
mustardseed|Mustard seeds|🧂|5|tbsp|8|2.8 oz jar|2.5|50|2.6|2.8|3.6|.7|1.2|1||
molasses|Molasses|🍯|5|tbsp|16|12 oz jar|4|58|0|15|0|11|0|7|sugar|
radish|Radishes|🥗|0|cup|2|1 lb bag|1.8|19|.8|4|.1|2.2|1.9|45|veg|
waterchestnut|Sliced water chestnuts|🥫|4|can|1|8 oz can|1.4|70|1.2|17|.1|3.5|3.5|11|veg|
prunes|Prunes|🍇|5|cup|2|12 oz bag|4|418|3.8|111|.7|66|12|3|fruit|
kielbasa|Smoked sausage|🌭|1|oz|13|13 oz pack|4.5|88|3.6|1.1|7.7|.6|0|270|meat pork sugar gluten|
riceflour|Rice flour|🌾|5|cup|4|24 oz bag|3.5|578|9.4|127|2.2|.2|3.8|0|grain|
cajun|Cajun seasoning|🌶️|5|tbsp|8|2.5 oz jar|2|20|.8|4|.6|.4|1.6|1300||
limeleaf|Makrut lime leaves|🍃|0||10|0.5 oz pack|3|1|0|.1|0|0|0|0||lime
cornedbeef|Corned beef|🥫|4|oz|12|12 oz can|5|71|7.7|0|4.2|0|0|255|meat beef sugar|
fava|Fava beans|🫘|4|can|1|15 oz can|2|280|22|50|1|3|15|900|legume|
buckwheat|Buckwheat flour|🌾|5|cup|5|22 oz bag|5|402|15|85|3.7|3.1|12|13|grain|
pecans|Pecans|🌰|5|cup|2|8 oz bag|6|684|9|14|71|4|9.5|0|nut|
tahini|Tahini|🥣|5|tbsp|20|10.6 oz jar|5.5|89|2.6|3.2|8|.1|1.4|17|sesame|
turkeybreast|Turkey breast|🦃|1|oz|16|1 lb pack|6|32|6.7|0|.5|0|0|32|meat|
chickensausage|Chicken or turkey sausage|🌭|1|oz|12|12 oz pack|5|48|4.7|1|2.7|.4|0|220|meat|
mackerel|Smoked mackerel|🐟|1|oz|8|8 oz pack|7|85|5.6|0|7|0|0|210|fish|
trout|Trout fillets|🐟|1|oz|12|12 oz pack|9|40|5.8|0|1.7|0|0|14|fish|
tinnedsalmon|Canned salmon|🐟|4|oz|14|14 oz can|4.5|40|6|0|1.8|0|0|110|fish|
vegmince|Plant-based ground, frozen|🌱|6|oz|12|12 oz bag|4.5|32|4.3|2.2|.7|.3|1.6|110|soy legume gluten egg|
muffin|English muffins|🥯|3||6|6-pack|3|130|5|26|1|2|2|230|gluten grain dairy soy|
mixedveg|Frozen mixed vegetables|🥦|6|cup|3.2|16 oz bag|1.8|85|4|18|.6|5|5.5|60|veg corn|
sproutsb|Brussels sprouts|🥬|0|cup|5|1 lb bag|3.3|38|3|8|.3|1.9|3.3|22|veg|
okra|Okra|🫛|6|cup|4|14 oz bag|2.5|33|2|7.5|.2|1.5|3.2|7|veg|
pear|Pear|🍐|0||1|each|1|101|.6|27|.2|17|5.5|2|fruit|
peach|Peach|🍑|0||1|each|.9|59|1.4|14|.4|12.6|2.2|0|fruit|
kiwi|Kiwi|🥝|0||1|each|.6|46|.9|11|.4|6.7|2.3|2|fruit|
grapes|Grapes|🍇|0|cup|6|2 lb bag|5|104|1.1|27|.2|23|1.4|3|fruit|
artichoke|Artichoke hearts|🥫|4|can|1|14 oz can|3|110|8|22|.7|3|14|700|veg|
bamboo|Bamboo shoots|🥫|4|can|1|8 oz can|1.5|27|2.5|4.5|.5|2.5|2|15|veg|
blackeyed|Low-sodium black-eyed peas|🫘|4|can|1|15 oz can|1.2|330|21|57|1.5|4|17|250|legume|
mixedbeans|Low-sodium mixed beans|🫘|4|can|1|15 oz can|1.3|350|22|63|1.5|3|19|250|legume|
refried|Refried beans|🫘|4|can|1|16 oz can|1.6|390|23|66|3.5|2|20|1500|legume|
bakedbeans|Baked beans in tomato sauce|🥫|4|can|1|15 oz can|1.8|330|19|52|1.5|16|16|1500|legume veg|
barley|Pearl barley|🌾|3|cup|2.3|1 lb bag|2|700|20|155|2.3|1.6|31|18|grain gluten|
cranberries|Dried cranberries|🍒|5|cup|1.4|6 oz bag|2.5|370|.2|99|1.3|87|6|6|fruit sugar|
sunseeds|Sunflower seeds|🌻|5|tbsp|26|8 oz bag|2.8|51|1.8|1.8|4.5|.2|.8|1||
buttermilk|Low-fat buttermilk|🥛|2|cup|4|32 oz carton|2.6|98|8|12|2.2|12|0|250|dairy|
evap|Evaporated milk|🥫|4|cup|1.5|12 oz can|1.7|338|17|25|19|25|0|267|dairy|
dressing|Vinaigrette dressing|🥗|5|tbsp|32|16 oz bottle|3.3|45|.1|2|4|1.8|0|150|soy|
currypaste|Mild curry paste|🍛|5|tbsp|18|10 oz jar|4|40|.6|3|2.8|1|1|400||
chutney|Mango chutney|🥭|5|tbsp|14|9 oz jar|4|50|0|12|0|11|.2|150|fruit sugar|
horseradish|Prepared horseradish|🫙|5|tbsp|16|8 oz jar|3|7|.2|1.7|.1|1.2|.5|60||
chipotle|Chipotles in adobo|🌶️|5|tbsp|14|7 oz can|2|10|.3|1.8|.3|.8|.6|190|gluten|
taco|Taco seasoning|🌮|5|tbsp|3|1 oz packet|.9|26|.8|5|.5|1|1.2|900|corn|
pumpkinspice|Pumpkin pie spice|🎃|5|tbsp|7|1.5 oz jar|3|19|.3|3.9|.7|.4|.8|3||
celeryseed|Celery seed|🌿|5|tbsp|7|1.6 oz jar|3|25|1.2|2.7|1.6|0|.8|10||
mixedherbs|Mixed fresh herbs|🌿|0|bunch|1|bunch|2|14|1.2|2.5|.3|.3|1.3|20||
cornflakes|Corn flakes|🥣|3|cup|12|12 oz box|3.5|100|2|24|.1|2.7|.9|200|grain corn gluten|
pancakemix|Pancake mix|🥞|3|cup|7|32 oz box|3|430|12|87|4|12|4|1500|gluten grain dairy egg|
pizzabase|Pizza crusts|🍕|3||2|2-pack|4|530|16|98|8|6|5|1100|gluten grain dairy soy|
wheatgerm|Wheat germ|🌾|3|tbsp|68|12 oz jar|5|18|1.6|2.6|.5|.4|.7|0|gluten grain|
creamsoup|Condensed cream of mushroom soup|🥫|4|cup|1.3|10.5 oz can|1.5|200|3.5|18|13|2|2|1700|dairy gluten soy|
tomatosoup|Condensed tomato soup|🥫|4|cup|1.3|10.75 oz can|1.3|180|4|40|1|24|3|950|veg gluten|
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

// Meat and fish are weighed in the table above but bought and cooked by the piece: [typical grams of one, word for one, word for several].
// The same weights turn a recipe's "500 g chicken thighs" into pieces, so buying, cooking and using up all count the same way.
export const PIECES = {
  chicken: [190, 'breast', 'breasts'], thigh: [110, 'thigh', 'thighs'], wholechicken: [1600, 'chicken', 'chickens'], drumstick: [110, 'drumstick', 'drumsticks'], wings: [90, 'wing', 'wings'],
  steak: [225, 'steak', 'steaks'], pork: [170, 'chop', 'chops'], sausage: [75, 'sausage', 'sausages'], chickensausage: [85, 'sausage', 'sausages'],
  salmon: [150, 'fillet', 'fillets'], cod: [150, 'fillet', 'fillets'], tilapia: [130, 'fillet', 'fillets'], trout: [140, 'fillet', 'fillets'], mackerel: [80, 'fillet', 'fillets'],
};
for (const [id, [g, one, many]] of Object.entries(PIECES)) {
  const f = FOOD[id], oz = g / 28.35;
  Object.assign(f, { unit: '', per: Math.max(1, Math.round(f.per / oz)), piece: { one, many, oz } });
  for (const k in f.nutrition) f.nutrition[k] *= oz;
}

// Our own simple coffees, snacks and shakes. Amounts are per person. "?" marks an ingredient it still works without.
// how: tools needed → cooking step. An empty key means no tools at all.
const r = (slot, name, min, flags, ings, prep, how, end) => ({
  id: name.toLowerCase().replace(/[^a-z]+/g, '-'), slot, name, min, flags, prep, how, end,
  ings: ings.split(', ').map((s) => { const [i, a] = s.split(' '); return { id: i.replace('?', ''), opt: i.endsWith('?'), amt: +a }; }),
});
// Meals are published recipes, built by scripts/recipes.js. facts: the publisher's nutrition for one helping, which is `per` of its servings. slot is where a dish belongs: b breakfast, l lunch only, d dinner only, m lunch or dinner.
// Ingredient rows are [food, amount for one helping, wording in the original recipe, 1 if it works without it].
const BANK = bank.map(({ tools, ings, ...x }) => ({ ...x, sourced: true, helpings: x.serves / x.per, how: { [tools]: '' }, ings: ings.map(([id, amt, said, opt]) => ({ id, amt, said, opt: !!opt })) }));

export const RECIPES = [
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
  r('p', 'Simple protein shake', 2, '', 'whey 1, milk 1', 'Pour the milk into a jar or shaker first so the powder does not clump.', { '': 'Add the powder and shake for 20 seconds.' }, 'Drink cold.'),
  r('p', 'Light protein shake', 2, '', 'whey 1', 'Pour a cup of cold water into a jar or shaker.', { '': 'Add the powder and shake for 20 seconds.' }, 'Drink over ice.'),
  r('p', 'Iced coffee protein shake', 3, '', 'whey 1, coffee 1.5, milk 1', 'Stir the coffee with 2 tablespoons of hot water and let it cool for a minute.', { '': 'Shake the coffee, milk and powder with ice for 20 seconds.' }, 'Pour over fresh ice.'),
  r('p', 'Peanut butter banana shake', 5, '', 'whey 1, milk 1, banana 1, pb 1', 'Peel the banana.', { blender: 'Blend everything with a few ice cubes.' }, 'Drink straight away.'),
  r('p', 'Berry protein shake', 5, '', 'whey 1, milk 1, berries .75', 'Keep the berries frozen for a thicker shake.', { blender: 'Blend everything until smooth.' }, 'Drink straight away.'),
  r('p', 'Chocolate oat shake', 5, '', 'whey 1, milk 1, oats .25, cocoa 1, banana? .5', 'Blend the oats to a powder first.', { blender: 'Add everything else and blend until smooth.' }, 'Let it stand for a minute to thicken.'),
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
  r('s', 'Pineapple cottage cheese', 3, 'k', 'cottage .5, pineapple .5', 'Thaw the pineapple for a few minutes.', { '': 'Spoon the pineapple over the cottage cheese.' }, 'Eat cold.'),
  r('s', 'Edamame with lemon', 5, 'k', 'edamame .5, lemon .25', 'Thaw the edamame.', { '': 'Cover with boiling water for 3 minutes, then drain.' }, 'Squeeze over the lemon and season.'),
  r('s', 'Yogurt and granola', 2, 'k', 'yogurt .5, granola .25', 'Spoon the yogurt into a bowl.', { '': 'Scatter over the granola.' }, 'Eat straight away while it is crunchy.'),
  r('s', 'Mango with lime', 4, 'k', 'mango .75, lime .25', 'Peel and slice the mango.', { '': 'Squeeze over the lime.' }, 'Eat cold.'),
  r('s', 'Cucumber and cream cheese rice cakes', 4, 'k', 'ricecake 2, creamcheese 1.5, cucumber .25', 'Slice the cucumber thin.', { '': 'Spread the rice cakes and layer on the cucumber.' }, 'Eat straight away.'),
  r('s', 'Tomato and white bean toast', 6, '', 'bread 1, whitebeans .2, tomato .5', 'Mash the beans and slice the tomato.', { toaster: 'Toast the bread.', '': 'Use the bread as it is, no toasting needed.' }, 'Pile on the beans and tomato and season.'),
  ...BANK,
];

// What club stores really sell: food → [amount per pack, pack, price]. Typical estimates. Anything not listed counts as a triple pack.
export const CLUB = Object.fromEntries(`
banana|7|3 lb bunch|2
apple|12|5.5 lb bag|8
orange|12|8 lb bag|9
lemon|14|5 lb bag|8
lime|18|3 lb bag|6
avocado|6|6-pack|7
mango|9|9-pack|11
onion|20|10 lb bag|8
redonion|12|8 lb bag|8
garlic|100|2 lb bag|7
potato|40|20 lb bag|11
sweet|12|10 lb box|11
pepper|6|6-pack|7.5
tomato|8|8-pack|6
cherrytom|5|2 lb box|7
cucumber|12|12-pack mini|6
zucchini|6|3 lb bag|6
celery|18|2-pack|4
carrot|40|5 lb bag|5.5
lettuce|24|6-pack of hearts|5.5
spinach|16|1 lb box|4.5
broccoli|14|3 lb bag|7
mushroom|9|24 oz pack|5
greenbeans|10|2 lb bag|6
asparagus|7|2 lb bag|7
berries|12|4 lb bag|13
egg|24|2 dozen|7
milk|32|2 one-gallon jugs|7
yogurt|6|48 oz tub|6.5
butter|64|4-pack of 8 oz|13
cheddar|10|2.5 lb bag|10
mozz|10|2.5 lb bag|10
feta|5|24 oz tub|10
parm|96|24 oz tub|13
cottage|6|2 tubs of 24 oz|6.5
cream|4|32 oz carton|5.5
sourcream|6|48 oz tub|5
creamcheese|48|6-pack of 8 oz|12
bread|44|2 loaves|6.5
bun|16|2 packs of 8|6
bagel|12|2 packs of 6|7
tortilla|30|30-pack|6
pita|12|12-pack|5
baguette|20|2 loaves|5.5
chicken|96|6 lb pack|18
thigh|96|6 lb pack|16
wholechicken|144|2 whole chickens|13
drumstick|96|6 lb pack|8
turkey|96|6 lb pack|24
beef|72|4.5 lb pack|25
steak|72|4.5 lb pack|45
chuck|72|4.5 lb roast|38
pork|72|4.5 lb pack|14
porkshoulder|128|8 lb roast|20
bacon|56|4 packs of 12 oz|20
salmon|40|2.5 lb pack|28
tilapia|64|4 lb bag|19
cod|32|2 lb bag|20
shrimp|32|2 lb bag|17
tuna|8|8-pack|14
rice|56|25 lb bag|14
pasta|96|6-pack of 1 lb|10
oats|31|10 lb box|10
quinoa|11|4.5 lb bag|12
flour|90|25 lb bag|10
sugar|362|10 lb bag|9
oil|135|2 L bottle|22
vegoil|320|5 qt jug|13
peanuts|13|4 lb bag|8
pb|96|2 jars of 28 oz|11
almonds|9|2 lb bag|11
walnuts|13|3 lb bag|12
cashews|9|2.5 lb jar|16
honey|108|5 lb jug|17
tomatoes|8|8-pack|8
paste|132|12-pack|9
blackbeans|8|8-pack|8
kidney|8|8-pack|8
chickpeas|8|8-pack|8.5
chickenstock|24|6-pack of 32 oz|12
broth|24|6-pack of 32 oz|13
cocomilk|6|6-pack|11
marinara|9|3 jars|10
ketchup|132|2 bottles of 40 oz|8
mayo|128|64 oz jar|9
corn|15|5 lb bag|7
peas|15|5 lb bag|7
`.trim().split('\n').map((l) => { const [id, per, pack, price] = l.split('|'); return [id, { per: +per, pack, price: +price }]; }));
for (const id in PIECES) if (CLUB[id]) CLUB[id].per = Math.round(CLUB[id].per / FOOD[id].piece.oz);

// Days a food keeps after shopping, opened packs included. By aisle, with exceptions.
const KEEPS = [7, 3, 14, 7, 365, 365, 180];
const KEEP = { potato: 30, onion: 30, redonion: 30, shallot: 30, garlic: 60, sweet: 21, squash: 45, cabbage: 30, redcabbage: 30, carrot: 28, beet: 21, turnip: 21, celery: 14, apple: 28, orange: 21, lemon: 21, lime: 21, ginger: 21, banana: 6, avocado: 5, mushroom: 6, berries: 180, bacon: 14, chorizo: 21, ham: 7, smoked: 7, egg: 28, butter: 60, parm: 60, cheddar: 28, mozz: 21, swiss: 28, tortilla: 30, corntort: 30, rice: 365, quinoa: 365, pasta: 365, gfpasta: 365, macaroni: 365, lasagna: 365, eggnoodles: 365, noodles: 365, ricepaper: 365, bulgur: 365, couscous: 365, oats: 365, gfoats: 365, granola: 90, broth: 10, chickenstock: 10, beefstock: 10, fishstock: 10, cocomilkcup: 5, marinara: 7, salsa: 14, hummus: 7, pesto: 14, olives: 30, paste: 7, muffin: 14, okra: 180, buttermilk: 14, pear: 10, peach: 6, kiwi: 14, sproutsb: 10, tinnedsalmon: 365, pizzabase: 30, cornflakes: 120, pancakemix: 270, wheatgerm: 90, barley: 365, vegmince: 180, currypaste: 90, chipotle: 30 };
export const keeps = (id) => KEEP[id] ?? KEEPS[AISLES.indexOf(FOOD[id].aisle)];
