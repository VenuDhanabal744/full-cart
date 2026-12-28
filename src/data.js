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
tahini|Tahini|🥣|5|tbsp|20|10.6 oz jar|5.5|89|2.6|3.2|8|.1|1.4|17|sesame|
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
// The first letter is where a dish belongs: b breakfast, l lunch only, d dinner only, m lunch or dinner, c coffee, s snack, p shake.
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
  r('l', 'Turkey zucchini skillet', 15, '', 'turkey 5, zucchini 1, spinach 1, paprika .25, oil .5', 'Dice the zucchini.', { 'stove+pan': 'Brown the turkey in the oil with the paprika, add the zucchini for 5 minutes, then wilt the spinach.' }, 'Season and serve.'),
  r('b', 'Coconut chia pudding', 5, 'k', 'chia 3, cocomilk .25, berries .5', 'Whisk the chia with the coconut milk and an equal splash of water.', { '': 'Chill overnight, or for at least 2 hours.' }, 'Top with the berries.'),
  r('b', 'Warm apple oatmeal', 10, 'k', 'oats .5, milk 1, apple 1, walnuts? .1', 'Dice the apple.', { 'stove+pot': 'Simmer everything for 6 minutes, stirring.', microwave: 'Microwave in a deep bowl for 3 minutes, stirring halfway.' }, 'Let it stand for a minute to thicken.'),
  r('b', 'Smoked salmon bagel', 6, '', 'bagel 1, smoked 2, creamcheese 2, cucumber .25, lemon? .25', 'Split the bagel and slice the cucumber thin.', { toaster: 'Toast the bagel.', '': 'Use the bagel as it is, no toasting needed.' }, 'Spread with the cream cheese and layer on the salmon and cucumber.'),
  r('b', 'Bacon and egg sandwich', 12, 'k', 'bacon 2, egg 1, bread 2, tomato .5', 'Slice the tomato.', { 'stove+pan': 'Fry the bacon until crisp, then fry the egg in the same pan.' }, 'Stack between the bread while hot.'),
  r('b', 'Shakshuka', 25, '', 'egg 2, tomatoes .75, pepper .5, onion .33, garlic 1, paprika .25, cumin .25, bread? 1', 'Slice the pepper and onion and mince the garlic.', { 'stove+pan': 'Soften the pepper and onion for 6 minutes, add the garlic, spices and tomatoes for 8 more, then make wells, crack in the eggs, cover and cook until set.' }, 'Season and eat straight from the pan.'),
  r('b', 'Granola and yogurt parfait', 4, 'k', 'granola .4, yogurt .75, berries .5', 'Thaw the berries for a few minutes.', { '': 'Layer the yogurt, berries and granola in a glass.' }, 'Eat straight away while the granola is crunchy.'),
  r('b', 'Mango coconut overnight oats', 6, 'k', 'mango .5, oats .5, cocomilk .15, chia? 1', 'Dice the mango.', { '': 'Stir the oats and coconut milk with half a cup of water in a jar and chill overnight, or for at least 4 hours.' }, 'Top with the mango.'),
  r('b', 'Apple cinnamon French toast', 15, 'k', 'bread 2, egg 2, milk .25, apple .5, cinnamon .15, butter .5, maple? 1', 'Beat the eggs with the milk and cinnamon. Slice the apple and soak the bread.', { 'stove+pan': 'Fry the apple until soft and set it aside, then fry the bread for 3 minutes a side.' }, 'Pile the apple on top.'),
  r('b', 'Huevos rancheros', 15, '', 'egg 2, corntort 2, blackbeans .33, salsa .2, avocado? .25', 'Drain the beans.', { 'stove+pan': 'Warm the beans and tortillas in the pan and set aside, then fry the eggs.' }, 'Stack the tortillas, beans and eggs and spoon over the salsa.'),
  r('b', 'Sausage and kale hash', 25, '', 'sausage 3, potato 1, kale 1, onion .25, paprika .15', 'Dice the potato small and chop the kale and onion.', { 'stove+pan': 'Fry the potato and sausage for 15 minutes, breaking up the meat, then add the kale and onion for 5 more.', 'oven+sheet': 'Roast the potato and crumbled sausage at 425°F for 20 minutes, adding the kale and onion for the last 6.' }, 'Check the sausage reads 160°F and season.'),
  r('b', 'Pesto eggs on toast', 10, '', 'egg 2, pesto 1, bread 2, tomato .5', 'Slice the tomato.', { 'stove+pan': 'Warm the pesto in the pan, crack in the eggs and fry until the whites are set.' }, 'Serve over the bread with the tomato.'),
  r('b', 'Ricotta berry toast', 6, 'k', 'bread 2, ricotta .33, berries .5, honey? .5', 'Thaw the berries for a few minutes.', { toaster: 'Toast the bread.', '': 'Use the bread as it is, no toasting needed.' }, 'Spread with the ricotta and spoon over the berries.'),
  r('b', 'Cocoa banana oatmeal', 8, 'k', 'oats .5, cocoa 1, banana 1, milk 1, pb? 1', 'Slice the banana.', { 'stove+pot': 'Simmer the oats, cocoa and milk for 6 minutes, stirring.', microwave: 'Microwave the oats, cocoa and milk in a deep bowl for 3 minutes, stirring halfway.' }, 'Stir in the banana.'),
  r('b', 'Mango yogurt smoothie', 5, 'k', 'mango .75, yogurt .75, milk .25, honey? .5', 'Peel and dice the mango.', { blender: 'Blend everything with a few ice cubes.' }, 'Pour and drink straight away.'),
  r('b', 'Miso egg rice bowl', 20, '', 'egg 2, rice .25, miso .5, spinach 1.5, scallion 1', 'Slice the scallion. Loosen the miso with a spoon of hot water.', { 'stove+pan+pot': 'Simmer the rice in the pot. Fry the eggs in the pan, then wilt the spinach.', 'stove+pan+ricecooker': 'Start the rice cooker. Fry the eggs in the pan, then wilt the spinach.' }, 'Pile onto the rice and drizzle with the miso.'),
  r('b', 'Spinach and feta egg wrap', 10, 'k', 'egg 2, tortilla 1, spinach 1.5, feta .15', 'Beat the eggs.', { 'stove+pan': 'Wilt the spinach, scramble in the eggs and warm the tortilla.', microwave: 'Microwave the spinach and eggs for 2 minutes, stirring halfway, then warm the tortilla for 20 seconds.' }, 'Crumble over the feta and roll up.'),
  r('b', 'Baked berry oats', 25, 'k', 'oats .5, egg 1, banana .5, berries .4, milk .33', 'Mash the banana and mix with everything else.', { oven: 'Bake in an ovenproof dish at 350°F for 22 minutes.', airfryer: 'Air fry in a small dish at 330°F for 14 minutes.', microwave: 'Microwave in a bowl for 3 minutes.' }, 'Let it stand for a few minutes to firm up.'),
  r('b', 'Chickpea and sweet potato hash', 25, '', 'chickpeas .5, sweet .75, kale 1, onion .25, paprika .25, oil .5', 'Dice the sweet potato small. Drain the chickpeas and chop the kale and onion.', { 'stove+pan': 'Fry the sweet potato in the oil for 12 minutes, then add everything else for 6 more.', 'oven+sheet': 'Roast everything but the kale at 425°F for 20 minutes, adding the kale for the last 4.', airfryer: 'Air fry everything but the kale at 390°F for 14 minutes, adding the kale for the last 3.' }, 'Season well.'),
  r('b', 'Pineapple green smoothie', 5, 'k', 'pineapple .75, banana 1, cocobev 1, spinach 1, chia? 1', 'Peel the banana.', { blender: 'Blend everything until smooth.' }, 'Pour and drink straight away.'),
  r('b', 'Steak and eggs', 15, '', 'steak 4, egg 2, tomato 1, oil .25', 'Halve the tomato.', { 'stove+pan': 'Sear the steak in the oil for 3 minutes a side and rest it. Fry the tomato and eggs in the same pan.' }, 'Check the steak reads 145°F, then slice.'),

  // Lunches and dinners
  r('d', 'Lemon chicken, broccoli and potatoes', 35, 'k', 'chicken 6, potato 1, broccoli 1.25, lemon .5, garlic 2, oil 1', 'Cut the potato small. Toss everything with oil, garlic and lemon.', { 'oven+sheet': 'Roast at 425°F for 15 minutes, add the broccoli and roast 12 more.', airfryer: 'Air fry the potatoes at 390°F for 10 minutes, add the rest for 12 more.' }, 'Check the chicken reads 165°F, then squeeze over more lemon.'),
  r('m', 'Chicken and broccoli stir-fry', 25, 'k', 'thigh 5, broccoli 1, pepper .5, rice .33, soysauce 1, garlic 1, oil .5', 'Slice the chicken and vegetables thin.', { 'stove+pan+pot': 'Simmer the rice in the pot. Sear the chicken in the pan, add the vegetables and sauce for 4 minutes.', 'stove+pan+ricecooker': 'Start the rice cooker. Sear the chicken, add the vegetables and sauce for 4 minutes.' }, 'Check the chicken reads 165°F and serve over the rice.'),
  r('m', 'Turkey chili', 40, 'k', 'turkey 5, kidney .5, tomatoes .75, onion .5, pepper .5, chili .75, cumin .25', 'Dice the onion and pepper. Drain the beans.', { 'stove+pot': 'Brown the turkey and vegetables, add the rest and simmer for 25 minutes.', slowcooker: 'Break up the turkey, add everything and cook on low for 7 hours.', pressure: 'Cook everything at high pressure for 12 minutes.' }, 'Taste, season and serve.'),
  r('m', 'Beef tacos', 20, 'k', 'beef 5, tortilla 2, lettuce 1, tomato .5, cheddar? .2, salsa .12, chili .5', 'Shred the lettuce and dice the tomato.', { 'stove+pan': 'Brown the beef with the chili powder until it reads 160°F, then warm the tortillas.' }, 'Fill and top.'),
  r('m', 'Smoky black bean tacos', 15, 'k', 'blackbeans .66, corntort 3, cabbage .75, avocado .5, lime .5, paprika .25, cumin .25', 'Shred the cabbage and dress it with lime.', { 'stove+pan': 'Warm the beans with the spices, then the tortillas.', microwave: 'Microwave the beans and spices for 2 minutes, then the tortillas for 30 seconds.' }, 'Fill with beans, slaw and avocado.'),
  r('d', 'Coconut lentil curry', 35, 'h', 'lentils .4, cocomilk .33, tomatoes .5, onion .33, spinach 1, curry .75', 'Rinse the lentils and dice the onion.', { 'stove+pot': 'Simmer everything but the spinach with 1.5 cups water per person for 25 minutes.', pressure: 'Cook everything but the spinach with 1 cup water per person at high pressure for 9 minutes.', slowcooker: 'Cook everything but the spinach with 1 cup water per person on low for 7 hours.' }, 'Stir in the spinach to wilt.'),
  r('m', 'Chickpea curry with rice', 30, 'h', 'chickpeas .6, rice .33, tomatoes .5, cocomilk .25, onion .33, garlic 1, curry .75', 'Dice the onion, mince the garlic and drain the chickpeas.', { 'stove+pot+pan': 'Simmer the rice in the pot. Cook the curry in the pan for 15 minutes.', 'stove+pot+ricecooker': 'Start the rice cooker. Simmer the curry in the pot for 15 minutes.', 'microwave+ricecooker': 'Start the rice cooker. Microwave the curry in a covered bowl for 10 minutes, stirring twice.' }, 'Spoon the curry over the rice.'),
  r('d', 'Salmon with green beans and potatoes', 35, '', 'salmon 6, greenbeans 1.25, potato 1, lemon .5, oil .75', 'Cut the potato small and toss the vegetables with oil.', { 'oven+sheet': 'Roast the potatoes at 425°F for 15 minutes, add the salmon and beans for 12 more.', airfryer: 'Air fry the potatoes at 390°F for 12 minutes, add the salmon and beans for 9 more.' }, 'Check the salmon reads 145°F and finish with lemon.'),
  r('m', 'Lime fish tacos', 20, 'k', 'tilapia 5, corntort 3, cabbage 1, lime .5, yogurt? .12, paprika .25, oil .5', 'Shred the cabbage and dress it with lime. Rub the fish with oil and paprika.', { 'stove+pan': 'Fry the fish for 3 minutes a side.', airfryer: 'Air fry the fish at 390°F for 9 minutes.', 'oven+sheet': 'Bake the fish at 425°F for 11 minutes.', grill: 'Grill the fish on foil for 8 minutes.' }, 'Check the fish reads 145°F, flake it into the tortillas and top.'),
  r('d', 'Garlic shrimp spaghetti', 20, 'h', 'shrimp 5, pasta 3, garlic 3, lemon .5, spinach 1.5, butter 1, flakes? .1', 'Thaw the shrimp and slice the garlic.', { 'stove+pot+pan': 'Boil the pasta. Cook the shrimp in the pan with garlic until pink, then wilt in the spinach.' }, 'Toss with the pasta and lemon.'),
  r('d', 'Turkey bolognese', 25, 'k', 'turkey 4, pasta 3, marinara .6, onion .25, parm? 1', 'Dice the onion.', { 'stove+pot+pan': 'Boil the pasta. Brown the turkey and onion in the pan, add the sauce and simmer 10 minutes.' }, 'Check the turkey reads 165°F and toss together.'),
  r('d', 'Lentil bolognese', 35, 'k', 'lentils .4, pasta 2.5, marinara .5, carrot 1, parm? 1', 'Grate the carrot and rinse the lentils.', { 'stove+pot+pan': 'Simmer the lentils and carrot in the pan with 1 cup water per person for 22 minutes, then add the sauce. Boil the pasta in the pot.' }, 'Toss together.'),
  r('m', 'Satay-style noodles', 15, 'k', 'noodles 2.5, pb 2, soysauce 1, carrot 1, cabbage 1, lime .5, tofu? 3', 'Shred the carrot and cabbage. Whisk the nut or seed butter, sauce and lime with a splash of hot water.', { 'stove+pot': 'Boil the noodles, adding the vegetables for the last minute, then drain.', microwave: 'Cover the noodles with water and microwave for 5 minutes. Add the vegetables for 1 more, then drain.' }, 'Toss with the sauce. Cube in the tofu if it is on your list.'),
  r('m', 'Crispy tofu rice bowl', 30, 'k', 'tofu 9, rice .33, cucumber .5, carrot 1, soysauce 1, sesameoil .5', 'Press and cube the tofu. Slice the cucumber and carrot.', { 'airfryer+ricecooker': 'Start the rice cooker. Air fry the tofu at 390°F for 14 minutes.', 'stove+pan+pot': 'Simmer the rice in the pot. Fry the tofu in the pan until crisp, about 10 minutes.', 'stove+pan+ricecooker': 'Start the rice cooker. Fry the tofu until crisp, about 10 minutes.', 'oven+sheet+ricecooker': 'Start the rice cooker. Bake the tofu at 425°F for 22 minutes.' }, 'Build the bowls and drizzle with the sauces.'),
  r('d', 'Chicken fajitas', 25, 'k', 'chicken 5.5, pepper 1, onion .5, tortilla 2, lime .5, chili .5, cumin .25, oil .5', 'Slice everything into strips and toss with oil and spices.', { 'stove+pan': 'Sear in a hot pan for 9 minutes.', 'oven+sheet': 'Roast at 425°F for 18 minutes.', airfryer: 'Air fry at 390°F for 12 minutes.', grill: 'Grill in a foil tray or basket for 12 minutes.' }, 'Check the chicken reads 165°F, squeeze over lime and wrap.'),
  r('m', 'Greek chicken salad', 25, '', 'chicken 6, lettuce 2, tomato 1, cucumber .5, feta? .15, lemon .5, oil 1', 'Chop the salad. Rub the chicken with half the oil.', { 'stove+pan': 'Sear the chicken for 6 minutes a side.', grill: 'Grill the chicken for 6 minutes a side.', airfryer: 'Air fry the chicken at 375°F for 16 minutes.', 'oven+sheet': 'Bake the chicken at 425°F for 20 minutes.' }, 'Check the chicken reads 165°F, slice and dress with lemon and oil.'),
  r('l', 'Greek chickpea salad', 10, '', 'chickpeas .6, cucumber .5, tomato 1, pepper .5, feta? .2, lemon .5, oil 1', 'Drain the chickpeas and chop the vegetables.', { '': 'Toss everything with the lemon and oil.' }, 'Rest for 5 minutes so the flavors mix.'),
  r('l', 'Tuna avocado lettuce wraps', 10, '', 'tuna 1.25, avocado .5, lettuce 2, lemon .25, scallion? 1', 'Drain the tuna and mash with the avocado and lemon.', { '': 'Spoon into whole lettuce leaves.' }, 'Scatter with scallions if you have them.'),
  r('l', 'Hummus veggie wrap', 10, 'k', 'hummus .25, tortilla 1, cucumber .5, carrot 1, tomato .5, spinach 1', 'Slice the vegetables into strips and grate the carrot.', { '': 'Spread the hummus on the tortilla and layer on the vegetables.' }, 'Roll tight and cut in half.'),
  r('m', 'Cauliflower egg fried rice', 20, '', 'egg 3, cauli 2, carrot 1, peas? .25, scallion 1, soysauce 1, sesameoil .5', 'Grate the cauliflower into rice-sized bits. Dice the carrot.', { 'stove+pan': 'Stir-fry the vegetables for 6 minutes, push aside, scramble the eggs and mix.' }, 'Finish with the sauces and scallions.'),
  r('m', 'Egg fried rice', 25, 'k', 'egg 2, rice .33, peas .33, carrot 1, scallion 1, soysauce 1, oil 1', 'Dice the carrot and slice the scallions.', { 'stove+pan+pot': 'Simmer the rice in the pot. Fry the vegetables in the pan, scramble in the eggs, then add the rice.', 'stove+pan+ricecooker': 'Cook the rice in the rice cooker. Fry the vegetables, scramble in the eggs, then add the rice.' }, 'Season with the sauce.'),
  r('d', 'Pork chops with apple and cabbage', 25, 'k', 'pork 6, cabbage 1.5, apple .5, oil .75', 'Slice the apple and cabbage.', { 'stove+pan': 'Sear the pork for 4 minutes a side and rest it. Cook the apple and cabbage in the same pan for 8 minutes.', 'oven+sheet': 'Roast everything at 425°F for 18 minutes.', airfryer: 'Air fry everything at 375°F for 14 minutes.' }, 'Check the pork reads 145°F and rest for 3 minutes.'),
  r('d', 'Steak, pepper and mushroom skillet', 20, '', 'steak 6, pepper 1, mushroom 1, onion .5, soysauce .75, oil .5', 'Slice the steak and vegetables.', { 'stove+pan': 'Sear the steak for 3 minutes and rest it. Cook the vegetables for 7 minutes, then return the steak.', grill: 'Grill the steak whole for 4 minutes a side, with the vegetables in foil.' }, 'Toss with the sauce.'),
  r('m', 'Turkey burger lettuce wraps', 30, 'k', 'turkey 6, sweet 1, lettuce 1.5, tomato .5, onion .15, oil .5', 'Shape the turkey into patties. Cut the sweet potato into fries and oil them.', { airfryer: 'Air fry the fries at 390°F for 12 minutes, then the patties for 11 minutes.', 'oven+sheet': 'Bake the fries at 425°F for 10 minutes, add the patties for 17 more.' }, 'Check the patties read 165°F and wrap in lettuce.'),
  r('m', 'Salsa chicken and beans', 30, 'k', 'chicken 6, salsa .35, blackbeans .4, corn? .25, cumin .25', 'Drain the beans.', { slowcooker: 'Cook everything on low for 6 hours.', pressure: 'Cook everything at high pressure for 12 minutes.', 'stove+pot': 'Simmer everything, covered, for 25 minutes.' }, 'Check the chicken reads 165°F, then shred and stir.'),
  r('m', 'Minestrone', 30, 'k', 'kidney .5, tomatoes .5, carrot 1, zucchini .5, onion .33, pasta 1, broth 1.5, italian .33', 'Dice the vegetables and break the pasta into short pieces.', { 'stove+pot': 'Simmer the vegetables, beans and broth for 12 minutes, then add the pasta for 10.', slowcooker: 'Cook everything but the pasta on low for 7 hours, then add the pasta for 25 minutes.', pressure: 'Cook everything at high pressure for 5 minutes.' }, 'Taste and season.'),
  r('m', 'Broccoli cheddar baked potato', 30, 'k', 'potato 2, broccoli 1, cheddar .35, scallion? 1', 'Prick the potatoes and chop the broccoli.', { microwave: 'Microwave the potatoes for 9 minutes, turning once, then the broccoli for 2.', airfryer: 'Air fry the potatoes at 400°F for 40 minutes, adding the broccoli for the last 7.', 'oven+sheet': 'Bake the potatoes at 425°F for 50 minutes, adding the broccoli for the last 12.' }, 'Split, fill and let the cheese melt.'),
  r('m', 'Sweet potato and black bean bowl', 30, 'k', 'sweet 1.25, blackbeans .5, avocado .5, lime .5, cumin .25, cilantro? .15', 'Dice the sweet potato and drain the beans.', { microwave: 'Microwave the sweet potato for 7 minutes, add the beans and cumin for 2 more.', airfryer: 'Air fry the sweet potato at 390°F for 15 minutes, then stir through the beans and cumin.', 'oven+sheet': 'Roast the sweet potato at 425°F for 22 minutes, adding the beans and cumin for the last 5.' }, 'Top with avocado and lime.'),
  r('m', 'Black bean quesadillas', 15, 'k', 'blackbeans .4, tortilla 2, cheddar .3, salsa .15', 'Mash the beans lightly and spread with the cheese over the tortillas. Fold.', { 'stove+pan': 'Fry for 3 minutes a side.', microwave: 'Microwave for 90 seconds.', airfryer: 'Air fry at 375°F for 6 minutes.', 'oven+sheet': 'Bake at 425°F for 9 minutes.' }, 'Cut into wedges and serve with the salsa.'),
  r('l', 'Pita pizza', 15, 'k', 'mozz .4, pita 1.5, marinara .25, tomato .5, spinach .5', 'Spread the sauce on the pitas and add the toppings.', { 'oven+sheet': 'Bake at 425°F for 9 minutes.', airfryer: 'Air fry at 375°F for 5 minutes.' }, 'Slice while hot.'),
  r('d', 'Spinach paneer with rice', 30, 'h', 'paneer 4, spinach 4, rice .25, tomatoes .33, onion .5, curry .5', 'Cube the paneer and dice the onion.', { 'stove+pan+pot': 'Simmer the rice in the pot. Brown the paneer in the pan, add the onion, curry and tomatoes for 10 minutes, then the spinach.', 'stove+pan+ricecooker': 'Start the rice cooker. Brown the paneer, add the onion, curry and tomatoes for 10 minutes, then the spinach.' }, 'Serve over the rice.'),
  r('m', 'Quinoa power bowl', 25, '', 'chickpeas .4, quinoa .33, broccoli 1, carrot 1, lemon .5, oil .75', 'Rinse the quinoa. Chop the broccoli and grate the carrot.', { 'stove+pot': 'Simmer the quinoa for 15 minutes, laying the broccoli on top for the last 4.', ricecooker: 'Cook the quinoa in the rice cooker, adding the broccoli for the last 5 minutes.', pressure: 'Cook the quinoa at high pressure for 1 minute, release after 10, then steam the broccoli in the heat.', microwave: 'Microwave the quinoa in twice its water for 12 minutes, then the broccoli for 2.' }, 'Toss with the chickpeas, carrot, lemon and oil.'),
  r('d', 'Chicken and zucchini kebabs', 30, 'k', 'chicken 6, zucchini .75, pepper .75, onion .33, lemon .5, paprika .33, oil .75', 'Cube everything, toss with oil and paprika, and skewer or leave loose.', { grill: 'Grill for 12 minutes, turning often.', airfryer: 'Air fry at 390°F for 14 minutes.', 'oven+sheet': 'Roast at 425°F for 20 minutes.' }, 'Check the chicken reads 165°F and finish with lemon.'),
  r('d', 'Turkey zucchini marinara skillet', 20, 'k', 'turkey 6, zucchini 1.5, tomatoes .4, garlic 2, italian .33, oil .5', 'Slice the zucchini and garlic.', { 'stove+pan': 'Brown the turkey in the oil, add everything else and simmer for 10 minutes.' }, 'Check the turkey reads 165°F and season.'),
  r('d', 'Coconut shrimp curry', 20, 'h', 'shrimp 6, cocomilk .33, pepper .75, greenbeans 1, curry .75, lime .5', 'Thaw the shrimp. Slice the pepper.', { 'stove+pan': 'Simmer the coconut milk, curry powder and vegetables for 7 minutes, then the shrimp for 3.', 'stove+pot': 'Simmer the coconut milk, curry powder and vegetables for 7 minutes, then the shrimp for 3.' }, 'Finish with lime once the shrimp are pink.'),
  r('l', 'Silky tomato soup and toast', 25, 'k', 'tomatoes 1, bread 2, onion .33, garlic 2, cocomilk .12, italian .33', 'Chop the onion and garlic.', { 'blender+stove+pot': 'Simmer everything but the bread for 15 minutes. Cool a little, then blend smooth.', 'blender+microwave': 'Microwave everything but the bread for 8 minutes. Cool a little, then blend smooth.' }, 'Serve with the bread, toasted if you can.'),
  r('d', 'Baked tilapia with zucchini and tomato', 25, 'k', 'tilapia 6, zucchini 1, tomato 1, lemon .5, italian .33, oil .75', 'Slice the vegetables thin and toss with oil and seasoning.', { 'oven+sheet': 'Bake everything at 425°F for 15 minutes.', airfryer: 'Air fry everything at 375°F for 11 minutes.', microwave: 'Microwave, covered, for 6 minutes.', 'stove+pan': 'Soften the vegetables for 5 minutes, lay the fish on top, cover and steam for 7.' }, 'Check the fish reads 145°F and finish with lemon.'),
  r('m', 'Cabbage roll soup', 35, 'k', 'beef 5, cabbage 1.5, tomatoes .75, carrot 1, onion .33, rice? .1, paprika .25', 'Shred the cabbage, slice the carrot and dice the onion.', { 'stove+pot': 'Brown the beef, add everything with 1 cup water per person and simmer for 25 minutes.', slowcooker: 'Break up the beef, add everything with 1 cup water per person and cook on low for 7 hours.', pressure: 'Cook everything with 1 cup water per person at high pressure for 12 minutes.' }, 'Taste and season.'),
  r('m', 'Creamy mushroom and pea rice', 30, 'k', 'mushroom 1, rice .4, peas .33, onion .33, broth 1, butter .5, parm? 2', 'Slice the mushrooms and dice the onion.', { ricecooker: 'Cook everything but the peas in the rice cooker, then stir in the peas.', 'stove+pot': 'Soften the onion and mushrooms, add the rice and broth and simmer for 18 minutes, then add the peas.', pressure: 'Cook everything but the peas at high pressure for 6 minutes, then stir in the peas.' }, 'Beat well until creamy.'),
  r('m', 'Coconut tofu noodle soup', 20, 'h', 'tofu 6, noodles 2, cocomilk .25, mushroom .75, spinach 1, broth 1.5, curry .5, lime .5', 'Cube the tofu and slice the mushrooms.', { 'stove+pot': 'Simmer the broth, coconut milk, curry powder and mushrooms for 6 minutes, then add the noodles and tofu for 5.', microwave: 'Microwave the broth, coconut milk, curry powder and mushrooms for 5 minutes, then add the noodles and tofu for 5.' }, 'Stir in the spinach and lime.'),
  r('d', 'Roast cauliflower and chickpeas', 30, '', 'chickpeas .5, cauli 1.5, lemon .5, paprika .33, oil 1, yogurt? .25', 'Break the cauliflower into florets and toss with the chickpeas, oil and paprika.', { 'oven+sheet': 'Roast at 425°F for 25 minutes.', airfryer: 'Air fry at 390°F for 15 minutes.' }, 'Finish with lemon, and yogurt if it is on your list.'),
  r('l', 'Black bean and avocado salad', 10, 'k', 'blackbeans .5, corn? .4, tomato 1, avocado .5, lime .5, cilantro? .2', 'Drain the beans, thaw the corn and dice the rest.', { '': 'Toss everything with the lime.' }, 'Season and serve cold.'),
  r('l', 'Tuna and chickpea salad', 10, '', 'tuna 1, chickpeas .35, cucumber .5, tomato .5, lemon .5, oil .75', 'Drain the tuna and chickpeas. Chop the vegetables.', { '': 'Toss everything with the lemon and oil.' }, 'Season with black pepper.'),
  r('m', 'Tofu cauliflower fried rice', 25, '', 'tofu 9, cauli 2, cabbage .5, scallion 1, soysauce 1, sesameoil 1', 'Crumble the tofu. Grate the cauliflower into rice-sized bits and shred the cabbage.', { 'stove+pan': 'Fry the tofu in the oil until golden, about 8 minutes, then add the vegetables for 5.' }, 'Finish with the sauce and scallions.'),
  r('d', 'Creamy chicken curry', 35, 'h', 'thigh 6, yogurt .2, tomatoes .5, onion .5, garlic 2, ginger 1, curry 1, rice .33', 'Cube the chicken. Dice the onion and mince the garlic and ginger.', { 'stove+pan+pot': 'Simmer the rice in the pot. Brown the chicken and onion in the pan, add the garlic, ginger, curry powder and tomatoes and simmer for 15 minutes. Take it off the heat.', 'stove+pan+ricecooker': 'Start the rice cooker. Brown the chicken and onion in the pan, add the garlic, ginger, curry powder and tomatoes and simmer for 15 minutes. Take it off the heat.' }, 'Check the chicken reads 165°F, stir in the yogurt and serve over the rice.'),
  r('m', 'Pesto chicken pasta', 25, 'k', 'chicken 5, pesto 2, pasta 3, tomato 1, spinach 1', 'Slice the chicken and dice the tomato.', { 'stove+pot+pan': 'Boil the pasta in the pot. Sear the chicken in the pan for 8 minutes, then add the tomato and spinach for 2.' }, 'Check the chicken reads 165°F and toss everything with the pesto.'),
  r('d', 'Sweet garlic chicken with green beans', 30, 'k', 'thigh 6, honey 1, soysauce 1, garlic 3, rice .33, greenbeans 1', 'Slice the chicken and mince the garlic.', { 'stove+pan+pot': 'Simmer the rice in the pot. Brown the chicken for 8 minutes, add the green beans and garlic for 4, then the sauce and sweetener until sticky.', 'stove+pan+ricecooker': 'Start the rice cooker. Brown the chicken for 8 minutes, add the green beans and garlic for 4, then the sauce and sweetener until sticky.' }, 'Check the chicken reads 165°F and serve over the rice.'),
  r('d', 'Barbecue chicken with corn and slaw', 30, 'k', 'thigh 6, bbq 2, corn .5, cabbage 1.5, yogurt? .1, lemon .25', 'Shred the cabbage and dress it with lemon. Coat the chicken in the sauce.', { 'oven+sheet': 'Bake the chicken at 425°F for 22 minutes, adding the corn for the last 5.', airfryer: 'Air fry the chicken at 380°F for 16 minutes, adding the corn for the last 4.', grill: 'Grill the chicken for 7 minutes a side, with the corn in foil.', slowcooker: 'Cook the chicken and corn on low for 6 hours.' }, 'Check the chicken reads 165°F and serve with the slaw.'),
  r('m', 'Chicken shawarma pitas', 25, 'k', 'thigh 5, pita 1, cucumber .5, tomato .5, tahini 1, lemon .5, cumin .5, paprika .5', 'Slice the chicken and toss with the spices. Chop the vegetables and loosen the tahini with lemon and water.', { 'stove+pan': 'Sear the chicken for 10 minutes until charred at the edges.', 'oven+sheet': 'Roast the chicken at 425°F for 18 minutes.', airfryer: 'Air fry the chicken at 390°F for 12 minutes.' }, 'Check the chicken reads 165°F, fill the pitas and drizzle with the tahini.'),
  r('m', 'Chicken tortilla soup', 30, 'k', 'chicken 5, tomatoes .75, blackbeans .33, corn? .25, broth 1.5, corntort 2, chili .5, lime .5', 'Drain the beans. Cut the tortillas into strips.', { 'stove+pot': 'Simmer everything but the tortillas and lime for 20 minutes.', slowcooker: 'Cook everything but the tortillas and lime on low for 6 hours.', pressure: 'Cook everything but the tortillas and lime at high pressure for 10 minutes.' }, 'Check the chicken reads 165°F, shred it, then add the lime and tortilla strips.'),
  r('m', 'Chicken noodle soup', 30, 'k', 'chicken 4, pasta 2, carrot 1.5, onion .33, garlic 1, broth 2', 'Slice the carrot, dice the onion and break the pasta into short pieces.', { 'stove+pot': 'Simmer the chicken, vegetables and broth for 15 minutes, then add the pasta for 10.', slowcooker: 'Cook everything but the pasta on low for 6 hours, then add the pasta for 25 minutes.' }, 'Check the chicken reads 165°F, then shred it into the soup.'),
  r('m', 'Ginger chicken rice noodles', 20, 'k', 'chicken 5, noodles 2.5, ginger 1, broccoli 1, soysauce 1, sesameoil .5', 'Slice the chicken thin. Grate the ginger and chop the broccoli.', { 'stove+pot+pan': 'Boil the noodles in the pot. Sear the chicken and ginger for 6 minutes, then add the broccoli and sauce for 4.' }, 'Check the chicken reads 165°F and toss with the noodles and oil.'),
  r('m', 'Lemon chicken couscous with olives', 25, '', 'chicken 5, couscous .33, olives 2, tomato 1, lemon .5, oil .5', 'Dice the tomato. Cover the couscous with half a cup of boiling water per person.', { 'stove+pan': 'Sear the chicken in the oil for 6 minutes a side while the couscous stands.', grill: 'Grill the chicken for 6 minutes a side while the couscous stands.', airfryer: 'Air fry the chicken at 375°F for 16 minutes while the couscous stands.' }, 'Check the chicken reads 165°F, slice and serve over the couscous with the tomato, olives and lemon.'),
  r('m', 'Pineapple chicken fried rice', 30, 'k', 'chicken 4, pineapple .5, rice .33, egg 1, peas .25, soysauce 1, oil .5', 'Dice the chicken small and thaw the pineapple and peas.', { 'stove+pan+pot': 'Simmer the rice in the pot. Fry the chicken in the oil for 7 minutes, scramble in the egg, then add the pineapple, peas and cooked rice.', 'stove+pan+ricecooker': 'Start the rice cooker. Fry the chicken in the oil for 7 minutes, scramble in the egg, then add the pineapple, peas and cooked rice.' }, 'Check the chicken reads 165°F and season with the sauce.'),
  r('m', 'Turkey meatball subs', 30, 'k', 'turkey 5, bun 1, marinara .33, mozz? .15, garlic 1, italian .33', 'Mince the garlic, mix with the turkey and seasoning and roll into small balls.', { 'stove+pan': 'Brown the meatballs for 8 minutes, add the sauce and simmer for 6.', 'oven+sheet': 'Bake the meatballs at 425°F for 15 minutes, then warm the sauce over them for 3.', airfryer: 'Air fry the meatballs at 390°F for 10 minutes, then warm the sauce over them for 2.' }, 'Check the meatballs read 165°F and pile into the buns.'),
  r('m', 'Turkey and white bean soup', 30, 'k', 'turkey 4, whitebeans .5, kale 1, carrot 1, onion .33, broth 1.5, italian .33', 'Chop the vegetables and drain the beans.', { 'stove+pot': 'Brown the turkey and onion, add everything else and simmer for 20 minutes.', slowcooker: 'Break up the turkey, add everything and cook on low for 6 hours.', pressure: 'Cook everything at high pressure for 8 minutes.' }, 'Taste and season.'),
  r('d', 'Slow beef stew', 120, 'k', 'chuck 6, potato 1, carrot 1.5, onion .5, tomatoes .25, broth 1, garlic 2', 'Cube the beef and chop the vegetables.', { slowcooker: 'Cook everything on low for 8 hours.', pressure: 'Cook everything at high pressure for 35 minutes, then let the pressure drop for 10.', 'stove+pot': 'Brown the beef, add everything else, cover and simmer gently for 1 hour 45 minutes.' }, 'The beef should pull apart with a fork. Season to taste.'),
  r('m', 'Korean-style beef bowl', 25, 'h', 'beef 5, rice .33, gochujang .75, ginger .5, cucumber .5, scallion 1', 'Slice the cucumber and scallion and grate the ginger.', { 'stove+pan+pot': 'Simmer the rice in the pot. Brown the beef with the ginger until it reads 160°F, then stir in the gochujang.', 'stove+pan+ricecooker': 'Start the rice cooker. Brown the beef with the ginger until it reads 160°F, then stir in the gochujang.' }, 'Serve over the rice with the cucumber and scallion.'),
  r('d', 'Burgers with potato wedges', 35, 'k', 'beef 5, bun 1, potato 1, lettuce .5, tomato .5, cheddar? .15, oil .5', 'Shape the beef into patties. Cut the potato into wedges and oil them.', { 'oven+sheet+stove+pan': 'Roast the wedges at 425°F for 28 minutes. Fry the patties for 4 minutes a side.', 'airfryer+stove+pan': 'Air fry the wedges at 390°F for 18 minutes. Fry the patties for 4 minutes a side.', airfryer: 'Air fry the wedges at 390°F for 18 minutes, then the patties for 9.', 'oven+sheet+grill': 'Roast the wedges at 425°F for 28 minutes. Grill the patties for 4 minutes a side.' }, 'Check the patties read 160°F and build the burgers.'),
  r('d', 'Spaghetti and meatballs', 35, 'k', 'beef 5, pasta 3, marinara .5, garlic 1, italian .33, parm? 1', 'Mince the garlic, mix with the beef and seasoning and roll into balls.', { 'stove+pot+pan': 'Boil the pasta in the pot. Brown the meatballs in the pan for 8 minutes, add the sauce and simmer for 8.' }, 'Check the meatballs read 160°F and serve over the pasta.'),
  r('d', 'Beef and broccoli', 25, 'k', 'steak 5, broccoli 1.5, rice .33, soysauce 1, ginger .5, garlic 1, honey? .5', 'Slice the steak thin across the grain. Chop the broccoli and mince the garlic and ginger.', { 'stove+pan+pot': 'Simmer the rice in the pot. Sear the steak for 2 minutes and set aside. Cook the broccoli with a splash of water for 4 minutes, add the garlic and ginger, then return the steak with the sauce.', 'stove+pan+ricecooker': 'Start the rice cooker. Sear the steak for 2 minutes and set aside. Cook the broccoli with a splash of water for 4 minutes, add the garlic and ginger, then return the steak with the sauce.' }, 'Serve over the rice.'),
  r('d', 'Steak with asparagus and potatoes', 35, '', 'steak 7, asparagus 1.25, potato 1, garlic 1, butter .75', 'Cut the potato small and trim the asparagus.', { 'stove+pan': 'Fry the potatoes for 15 minutes and set aside. Sear the steak for 4 minutes a side and rest it, then cook the asparagus and garlic for 4.', 'oven+sheet+grill': 'Roast the potatoes at 425°F for 25 minutes. Grill the steak and asparagus for 4 minutes a side.' }, 'Check the steak reads 145°F, rest for 3 minutes and slice.'),
  r('d', 'Stuffed pepper skillet', 30, 'k', 'beef 4, pepper 1, rice .25, tomatoes .5, onion .33, cheddar? .15, italian .33', 'Dice the pepper and onion.', { 'stove+pan': 'Brown the beef and vegetables, add the rice, tomatoes and three quarters of a cup of water per person, cover and simmer for 18 minutes.', pressure: 'Cook everything with half a cup of water per person at high pressure for 8 minutes.' }, 'Season and serve.'),
  r('m', 'Lamb kofta pitas', 25, '', 'lamb 5, pita 1, yogurt .2, cucumber .5, tomato .5, cumin .5, garlic 1', 'Mince the garlic, mix with the lamb and cumin and shape into short logs. Chop the vegetables.', { 'stove+pan': 'Fry the kofta for 10 minutes, turning.', grill: 'Grill the kofta for 10 minutes, turning.', airfryer: 'Air fry the kofta at 390°F for 10 minutes.', 'oven+sheet': 'Bake the kofta at 425°F for 15 minutes.' }, 'Check the lamb reads 160°F and fill the pitas with everything.'),
  r('d', 'Shepherd’s pie bowl', 40, 'k', 'lamb 4, potato 1.5, carrot 1, peas .25, onion .33, broth .33, butter .5', 'Peel and cube the potato. Dice the carrot and onion.', { 'stove+pot+pan': 'Boil the potato for 15 minutes and mash. Brown the lamb with the carrot and onion, add the broth and peas and simmer for 10 minutes.' }, 'Check the lamb reads 160°F and spoon it over the mash.'),
  r('d', 'Sausage and kale gnocchi', 25, '', 'sausage 3.5, gnocchi 5, kale 1.5, tomatoes .5, garlic 2', 'Slice the garlic and chop the kale.', { 'stove+pan': 'Brown the sausage, breaking it up. Add the gnocchi, garlic, tomatoes and a splash of water, cover for 6 minutes, then wilt in the kale.' }, 'Check the sausage reads 160°F and season.'),
  r('d', 'Roast sausage, peppers and potatoes', 35, 'k', 'sausage 4, pepper 1, potato 1, onion .5, oil .5, italian .33', 'Slice the vegetables and toss with the oil and seasoning.', { 'oven+sheet': 'Roast everything at 425°F for 28 minutes, turning once.', airfryer: 'Air fry everything at 380°F for 20 minutes, shaking twice.' }, 'Check the sausage reads 160°F.'),
  r('d', 'Spaghetti carbonara', 20, '', 'bacon 3, pasta 3, egg 1.5, parm 2, peas? .25', 'Beat the eggs with the cheese and plenty of black pepper.', { 'stove+pot+pan': 'Boil the pasta in the pot. Crisp the bacon in the pan. Take it off the heat and add the hot drained pasta.' }, 'Stir in the eggs off the heat with a splash of pasta water until silky.'),
  r('m', 'Pork rice noodle bowl', 25, '', 'groundpork 5, noodles 2.5, carrot 1, cucumber .5, lime .5, garlic 2, soysauce 1, cilantro? .15', 'Shred the carrot, slice the cucumber and mince the garlic.', { 'stove+pot+pan': 'Boil the noodles in the pot. Brown the pork with the garlic until crisp at the edges, then add the sauce.' }, 'Check the pork reads 160°F and pile everything over the noodles with the lime.'),
  r('m', 'Ginger pork lettuce cups', 20, '', 'groundpork 5, lettuce 2, ginger 1, garlic 1, carrot 1, scallion 1, soysauce .75', 'Grate the carrot and ginger, mince the garlic and slice the scallion.', { 'stove+pan': 'Brown the pork with the ginger and garlic for 8 minutes, then stir in the carrot and sauce.' }, 'Check the pork reads 160°F, spoon into the lettuce leaves and scatter with scallion.'),
  r('m', 'Pineapple pork tacos', 25, 'k', 'pork 5, pineapple .5, corntort 3, cabbage .75, chili .5, lime .5', 'Dice the pork and toss with the chili powder. Shred the cabbage and dress it with lime.', { 'stove+pan': 'Sear the pork for 7 minutes, add the pineapple for 3, then warm the tortillas.', airfryer: 'Air fry the pork and pineapple at 390°F for 10 minutes.', grill: 'Grill the pork whole for 5 minutes a side with the pineapple in foil, then dice.' }, 'Check the pork reads 145°F and fill the tortillas.'),
  r('m', 'Kimchi fried rice', 25, 'h', 'egg 2, kimchi .5, rice .33, scallion 1, sesameoil .5, oil .5', 'Chop the kimchi and slice the scallion.', { 'stove+pan+pot': 'Simmer the rice in the pot. Fry the kimchi in the oil for 4 minutes, add the cooked rice and press until crisp, then fry the eggs.', 'stove+pan+ricecooker': 'Start the rice cooker. Fry the kimchi in the oil for 4 minutes, add the cooked rice and press until crisp, then fry the eggs.' }, 'Top with the eggs and scallion and drizzle with the sesame oil.'),
  r('m', 'Bacon, potato and corn chowder', 35, 'k', 'bacon 2, potato 1.25, corn .5, onion .33, broth 1, milk .5', 'Dice the potato and onion. Chop the bacon.', { 'stove+pot': 'Crisp the bacon, soften the onion, then add the potato, corn and broth for 18 minutes. Stir in the milk to warm.', pressure: 'Cook everything but the milk at high pressure for 6 minutes, then stir in the milk.' }, 'Crush some of the potato to thicken it.'),
  r('d', 'Cod in tomato and olive sauce', 30, '', 'cod 6, tomatoes .75, olives 2, onion .33, garlic 2, couscous? .25', 'Slice the onion and garlic. If couscous is on your list, cover it with boiling water and let it stand.', { 'stove+pan': 'Soften the onion and garlic, add the tomatoes and olives for 8 minutes, then nestle in the fish and cover for 8.', microwave: 'Microwave the sauce for 5 minutes, add the fish, cover and cook 5 more.' }, 'Check the fish reads 145°F.'),
  r('d', 'Miso salmon with rice and asparagus', 30, '', 'salmon 6, miso 1, honey? .5, rice .33, asparagus 1.25', 'Loosen the miso with a spoon of water and brush it over the salmon.', { 'oven+sheet+ricecooker': 'Start the rice cooker. Bake the salmon and asparagus at 425°F for 13 minutes.', 'oven+sheet+stove+pot': 'Simmer the rice in the pot. Bake the salmon and asparagus at 425°F for 13 minutes.', 'airfryer+ricecooker': 'Start the rice cooker. Air fry the salmon and asparagus at 390°F for 9 minutes.' }, 'Check the salmon reads 145°F and serve over the rice.'),
  r('d', 'Pesto salmon with gnocchi', 25, '', 'salmon 5, pesto 1.5, gnocchi 4.5, tomato 1, spinach 1', 'Dice the tomato and spread half the pesto on the salmon.', { 'oven+sheet': 'Bake the salmon, gnocchi and tomato at 425°F for 16 minutes, then toss through the spinach.', airfryer: 'Air fry the salmon, gnocchi and tomato at 390°F for 11 minutes, then toss through the spinach.' }, 'Check the salmon reads 145°F and spoon over the rest of the pesto.'),
  r('m', 'Fish sandwiches with slaw', 20, 'k', 'cod 5, bun 1, cabbage 1, yogurt? .1, lemon .5, paprika .33, oil .5', 'Shred the cabbage and dress it with lemon. Rub the fish with the oil and paprika.', { 'stove+pan': 'Fry the fish for 4 minutes a side.', airfryer: 'Air fry the fish at 390°F for 10 minutes.', 'oven+sheet': 'Bake the fish at 425°F for 13 minutes.' }, 'Check the fish reads 145°F and pile into the buns with the slaw.'),
  r('d', 'Scallops with peas and potatoes', 30, '', 'scallops 5, peas .75, potato 1, butter 1, lemon .5', 'Thaw the scallops and pat them very dry. Cube the potato.', { 'stove+pan+pot': 'Boil the potato for 12 minutes, adding the peas for the last 3, then crush them. Sear the scallops in a very hot pan for 2 minutes a side.' }, 'Serve the scallops over the mash with the lemon.'),
  r('m', 'Shrimp tacos with mango salsa', 20, 'k', 'shrimp 5, corntort 3, mango .5, cabbage .5, lime .5, chili .33', 'Thaw the shrimp. Dice the mango, shred the cabbage and dress both with lime.', { 'stove+pan': 'Toss the shrimp in the chili powder and sear for 4 minutes, then warm the tortillas.', airfryer: 'Toss the shrimp in the chili powder and air fry at 390°F for 6 minutes.', grill: 'Toss the shrimp in the chili powder and grill in foil for 6 minutes.' }, 'Fill the tortillas once the shrimp are pink.'),
  r('m', 'Spicy shrimp noodles', 20, 'h', 'shrimp 5, noodles 2.5, gochujang .75, cabbage 1, carrot 1, lime .5', 'Thaw the shrimp. Shred the cabbage and carrot.', { 'stove+pot+pan': 'Boil the noodles in the pot. Sear the shrimp and vegetables for 5 minutes, then stir in the gochujang and a splash of water.' }, 'Toss with the noodles and lime.'),
  r('l', 'Tuna, white bean and olive salad', 10, '', 'tuna 1, whitebeans .4, olives 1.5, tomato 1, lettuce 1, lemon .5, oil .5', 'Drain the tuna and beans. Chop the tomato and lettuce.', { '': 'Toss everything with the lemon and oil.' }, 'Season with black pepper.'),
  r('l', 'Smoked salmon rice bowl', 20, '', 'smoked 2.5, rice .33, avocado .5, cucumber .5, edamame? .25, soysauce .25', 'Slice the avocado and cucumber. Thaw any edamame in hot water.', { ricecooker: 'Cook the rice in the rice cooker.', 'stove+pot': 'Simmer the rice in the pot.', microwave: 'Microwave the rice in twice its water for 15 minutes.' }, 'Build the bowls and drizzle with the sauce.'),
  r('m', 'Tuna tomato pasta', 20, 'k', 'tuna 1, pasta 3, tomatoes .5, garlic 2, olives? 1.5, oil .5', 'Slice the garlic and drain the tuna.', { 'stove+pot+pan': 'Boil the pasta in the pot. Warm the garlic in the oil, add the tomatoes for 8 minutes, then the tuna.' }, 'Toss together and season.'),
  r('m', 'White bean and kale soup', 25, 'k', 'whitebeans .66, kale 1.5, carrot 1, onion .33, garlic 2, broth 1.5, bread? 1', 'Chop the vegetables and drain the beans.', { 'stove+pot': 'Soften the onion, carrot and garlic, add the beans and broth for 12 minutes, then the kale for 4.', slowcooker: 'Cook everything but the kale and bread on low for 6 hours, then stir in the kale.', pressure: 'Cook everything but the kale and bread at high pressure for 5 minutes, then stir in the kale.' }, 'Crush a few beans to thicken it.'),
  r('d', 'Eggplant parmesan bake', 40, 'k', 'eggplant .75, marinara .5, mozz .35, bread 1, oil .75', 'Slice the eggplant and brush with the oil. Crumble the bread.', { 'oven+sheet': 'Roast the eggplant at 425°F for 20 minutes, layer on the sauce, cheese and crumbs and bake 12 more.', airfryer: 'Air fry the eggplant at 380°F for 12 minutes, add the sauce, cheese and crumbs and cook 5 more.' }, 'Rest for 5 minutes before serving.'),
  r('m', 'Miso mushroom noodles', 20, '', 'edamame .5, noodles 2.5, mushroom 1.25, miso 1, spinach 1, sesameoil .5', 'Slice the mushrooms. Loosen the miso with hot water.', { 'stove+pot+pan': 'Boil the noodles in the pot. Brown the mushrooms, then add the edamame and spinach for 3 minutes.' }, 'Toss everything with the miso and oil.'),
  r('d', 'Chickpea masala with naan', 30, 'h', 'chickpeas .6, naan 1, tomatoes .66, onion .5, garlic 1, ginger 1, curry 1, oil .5', 'Dice the onion, mince the garlic and ginger and drain the chickpeas.', { 'stove+pan': 'Soften the onion in the oil, add the garlic, ginger and curry powder, then the tomatoes and chickpeas for 15 minutes.', slowcooker: 'Cook everything but the naan on low for 6 hours.' }, 'Serve with the naan for scooping.'),
  r('m', 'Falafel-style pitas', 25, 'k', 'chickpeas .5, pita 1, tahini 1, cucumber .5, tomato .5, garlic 1, cumin .5, lemon .5, oil .75', 'Mash the chickpeas with the garlic and cumin and shape into small patties. Loosen the tahini with lemon and water.', { 'stove+pan': 'Fry the patties in the oil for 4 minutes a side.', airfryer: 'Brush with the oil and air fry at 380°F for 14 minutes.', 'oven+sheet': 'Brush with the oil and bake at 425°F for 20 minutes.' }, 'Fill the pitas with the patties, chopped vegetables and tahini.'),
  r('d', 'Roast eggplant couscous with tahini', 35, '', 'eggplant .66, couscous .4, chickpeas .33, tahini 1, tomato 1, lemon .5, oil .75', 'Cube the eggplant and toss with the oil. Cover the couscous with two thirds of a cup of boiling water per person.', { 'oven+sheet': 'Roast the eggplant and chickpeas at 425°F for 25 minutes.', airfryer: 'Air fry the eggplant and chickpeas at 390°F for 15 minutes.' }, 'Toss with the couscous and tomato and drizzle with the tahini and lemon.'),
  r('m', 'Gochujang tofu rice bowl', 30, 'h', 'tofu 8, rice .33, gochujang 1, broccoli 1, scallion 1, oil .5', 'Press and cube the tofu. Chop the broccoli.', { 'stove+pan+pot': 'Simmer the rice in the pot. Fry the tofu in the oil until crisp, add the broccoli and a splash of water for 4 minutes, then the gochujang.', 'stove+pan+ricecooker': 'Start the rice cooker. Fry the tofu in the oil until crisp, add the broccoli and a splash of water for 4 minutes, then the gochujang.' }, 'Serve over the rice with the scallion.'),
  r('m', 'Ricotta and spinach gnocchi', 20, 'k', 'gnocchi 5.5, ricotta .33, spinach 2, marinara .4', 'Season the ricotta.', { 'stove+pan': 'Simmer the gnocchi in the sauce with a splash of water for 6 minutes, then wilt in the spinach.', 'stove+pot': 'Simmer the gnocchi in the sauce with a splash of water for 6 minutes, then wilt in the spinach.', microwave: 'Microwave the gnocchi and sauce, covered, for 5 minutes, then stir in the spinach.' }, 'Dollop with the ricotta.'),
  r('m', 'Pesto white bean pasta', 20, 'k', 'whitebeans .4, pasta 3, pesto 1.5, spinach 1.5, lemon .25', 'Drain the beans.', { 'stove+pot': 'Boil the pasta, adding the beans and spinach for the last minute, then drain.' }, 'Toss with the pesto and lemon.'),
  r('d', 'West African-style sweet potato stew', 35, '', 'chickpeas .4, sweet 1, pb 2, tomatoes .5, kale 1, ginger 1, onion .33', 'Cube the sweet potato, dice the onion and grate the ginger.', { 'stove+pot': 'Simmer everything but the kale with 1 cup water per person for 22 minutes, then stir in the kale.', slowcooker: 'Cook everything but the kale with half a cup of water per person on low for 6 hours, then stir in the kale.', pressure: 'Cook everything but the kale with half a cup of water per person at high pressure for 6 minutes, then stir in the kale.' }, 'Taste and season.'),
  r('m', 'Black bean burgers', 25, 'k', 'blackbeans .5, bun 1, oats .15, salsa .1, avocado .33, lettuce .5, oil .5', 'Mash the beans with the oats and salsa and shape into patties.', { 'stove+pan': 'Fry the patties in the oil for 5 minutes a side.', airfryer: 'Brush with the oil and air fry at 375°F for 12 minutes.', 'oven+sheet': 'Brush with the oil and bake at 400°F for 20 minutes.' }, 'Build the burgers with the avocado and lettuce.'),
  r('m', 'Mango black bean rice bowl', 25, 'k', 'blackbeans .5, rice .33, mango .5, pepper .5, lime .5, cumin .25, cilantro? .15', 'Dice the mango and pepper and drain the beans.', { ricecooker: 'Cook the rice in the rice cooker, adding the beans and cumin for the last 5 minutes.', 'stove+pot': 'Simmer the rice in the pot, adding the beans and cumin for the last 5 minutes.', microwave: 'Microwave the rice in twice its water for 15 minutes, then the beans and cumin for 2.' }, 'Top with the mango, pepper and lime.'),
  r('l', 'Feta and vegetable couscous', 15, 'k', 'couscous .4, feta .2, zucchini .5, pepper .5, olives? 1, lemon .5, oil .5', 'Dice the zucchini and pepper. Cover the couscous with two thirds of a cup of boiling water per person.', { 'stove+pan': 'Fry the vegetables in the oil for 7 minutes.', microwave: 'Microwave the vegetables for 4 minutes.' }, 'Fluff the couscous and toss with everything.'),
  r('l', 'Pesto chickpea wrap', 10, 'k', 'chickpeas .4, tortilla 1, pesto 1, tomato .5, lettuce 1', 'Drain and lightly crush the chickpeas. Slice the tomato.', { '': 'Mix the chickpeas with the pesto and layer everything on the tortilla.' }, 'Roll tight and cut in half.'),
  r('m', 'Garlic oil spaghetti with white beans', 20, '', 'whitebeans .4, pasta 3, garlic 4, oil 1, flakes? .15, lemon .5', 'Slice the garlic thin and drain the beans.', { 'stove+pot+pan': 'Boil the pasta in the pot. Warm the garlic gently in the oil until golden, then add the beans.' }, 'Toss with a splash of pasta water and the lemon.'),
  r('m', 'Lentil and rice pilaf with golden onions', 40, 'k', 'lentils .3, rice .25, onion 1, cumin .33, oil 1, yogurt? .2', 'Slice the onion thin.', { 'stove+pot+pan': 'Simmer the lentils with 2 cups of water per person for 10 minutes, add the rice and cumin for 18. Fry the onion slowly in the oil until deep gold.' }, 'Fork together and top with the onion.'),
  r('m', 'Egg curry with rice', 30, 'h', 'egg 2, rice .33, tomatoes .66, onion .5, ginger .5, curry .75, oil .5', 'Dice the onion and grate the ginger.', { 'stove+pot+pan+ricecooker': 'Start the rice cooker. Boil the eggs for 9 minutes and peel. Soften the onion in the oil, add the ginger, curry powder and tomatoes for 10 minutes, then the eggs.', 'stove+pot+pan': 'Boil the eggs for 9 minutes, peel, then simmer the rice in the same pot. Soften the onion in the oil, add the ginger, curry powder and tomatoes for 10 minutes, then the eggs.' }, 'Halve the eggs and serve over the rice.'),
  r('m', 'Potato and pea curry', 30, 'h', 'potato 1.25, peas .66, tomatoes .5, onion .33, ginger 1, curry .75, oil .5', 'Cube the potato small. Dice the onion and grate the ginger.', { 'stove+pot': 'Soften the onion in the oil, add everything but the peas with half a cup of water per person for 18 minutes, then the peas for 3.', pressure: 'Cook everything but the peas with a quarter cup of water per person at high pressure for 5 minutes, then stir in the peas.', microwave: 'Microwave everything but the peas, covered, for 12 minutes, stirring twice, then add the peas for 2.' }, 'Season well.'),
  r('l', 'Crispy cabbage and egg pancake', 20, '', 'egg 2, cabbage 1.5, oats .2, scallion 2, soysauce .5, oil .75', 'Shred the cabbage fine, slice the scallions and mix with the eggs and oats.', { 'stove+pan': 'Press into the hot oil and fry for 5 minutes a side.' }, 'Cut into wedges and drizzle with the sauce.'),
  r('m', 'Loaded sweet potato with chickpeas', 30, 'k', 'sweet 1.25, chickpeas .4, tahini 1, spinach 1, lemon .25, cumin .25', 'Prick the sweet potatoes and drain the chickpeas.', { microwave: 'Microwave the sweet potatoes for 8 minutes, turning once, then the chickpeas and cumin for 2.', airfryer: 'Air fry the sweet potatoes at 390°F for 35 minutes, adding the chickpeas and cumin for the last 8.', 'oven+sheet': 'Bake the sweet potatoes at 425°F for 45 minutes, adding the chickpeas and cumin for the last 12.' }, 'Split, fill with the spinach and chickpeas and drizzle with the tahini and lemon.'),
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
  r('s', 'Pineapple cottage cheese', 3, 'k', 'cottage .5, pineapple .5', 'Thaw the pineapple for a few minutes.', { '': 'Spoon the pineapple over the cottage cheese.' }, 'Eat cold.'),
  r('s', 'Edamame with lemon', 5, 'k', 'edamame .5, lemon .25', 'Thaw the edamame.', { '': 'Cover with boiling water for 3 minutes, then drain.' }, 'Squeeze over the lemon and season.'),
  r('s', 'Yogurt and granola', 2, 'k', 'yogurt .5, granola .25', 'Spoon the yogurt into a bowl.', { '': 'Scatter over the granola.' }, 'Eat straight away while it is crunchy.'),
  r('s', 'Mango with lime', 4, 'k', 'mango .75, lime .25', 'Peel and slice the mango.', { '': 'Squeeze over the lime.' }, 'Eat cold.'),
  r('s', 'Cucumber and cream cheese rice cakes', 4, 'k', 'ricecake 2, creamcheese 1.5, cucumber .25', 'Slice the cucumber thin.', { '': 'Spread the rice cakes and layer on the cucumber.' }, 'Eat straight away.'),
  r('s', 'Tomato and white bean toast', 6, '', 'bread 1, whitebeans .2, tomato .5', 'Mash the beans and slice the tomato.', { toaster: 'Toast the bread.', '': 'Use the bread as it is, no toasting needed.' }, 'Pile on the beans and tomato and season.'),

  r('b', 'Mushroom spinach omelette', 15, '', 'egg 3, mushroom 1, spinach 2, mozz? .2, oil .5', 'Slice the mushrooms and beat the eggs.', { 'stove+pan': 'Brown the mushrooms in the oil, wilt the spinach, pour over the eggs and cook until set.', microwave: 'Microwave the vegetables for 2 minutes, add the eggs and cook 2 more, stirring once.' }, 'Fold and serve.'),
];
