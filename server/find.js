// How to find each ingredient in a shop's catalogue.
// id; search term; the name must match; the name must not match; typical ounces when shops may weigh what we count
const RAW = String.raw`
chicken; boneless skinless chicken breast; chicken breast; bread(ed)?|nugget|tender|canned|chunk|cooked|deli|sliced|stuffed|bone-in|patt|organic; 
thigh; boneless skinless chicken thighs; chicken thigh; bread|bone-in|cooked|marinated|organic; 
turkey; ground turkey; ground turkey; sausage|patt|cooked|roll; 
beef; ground beef 90 lean; ground (beef|sirloin); patt|cooked|frozen meatball; 
steak; sirloin steak; sirloin; ground|tip roast|patt|cooked; 
pork; boneless pork chops; pork.*chop; bread|smoked|bone-in|cooked; 
salmon; salmon fillets; salmon; smoked|canned|pouch|pink salmon can|burger|patt|sushi; 
tilapia; frozen tilapia fillets; tilapia; bread|crust|batter; 
shrimp; frozen raw shrimp; shrimp; bread|batter|popcorn|scampi|cooked|cocktail|imitation|ring; 
tuna; chunk light tuna in water; tuna; pouch|salad|oil|kit|helper|fresh|steak; 
egg; large eggs; \beggs?\b; noodle|liquid|white|substitute|plant|chocolate|boiled|roll; 
milk; 2% milk half gallon; \bmilk\b; chocolate|almond|oat|coconut|soy|lactose|butter|strawberry|evaporated|condensed|powder|goat; 
cocobev; unsweetened coconut milk half gallon; coconut ?milk; almond|vanilla|canned|sweetened original|yogurt; 
yogurt; plain greek yogurt 32 oz; greek.*yogurt|yogurt.*greek; vanilla|strawberry|honey|blueberry|drink|peach|dairy.free; 
cocoyog; plain coconut milk yogurt; coconut.*yogurt|yogurt.*coconut; vanilla|strawberry|blueberry|greek; 
cheddar; shredded cheddar cheese; shredded.*cheddar|cheddar.*shredded; plant|vegan|dairy.free|cracker; 
mozz; shredded mozzarella cheese; shredded.*mozzarella|mozzarella.*shredded; plant|vegan|dairy.free; 
feta; crumbled feta cheese; feta; plant|vegan|dairy.free|salad; 
parm; grated parmesan cheese; parmesan; plant|vegan|dairy.free|cracker|bread|sauce; 
butter; salted butter sticks; \bbutter\b; peanut|almond|plant|vegan|spray|cookie|apple|body|nut|margarine; 
cottage; cottage cheese 16 oz; cottage cheese; pineapple|fruit|peach; 
paneer; paneer cheese; paneer; tikka|masala; 
tofu; extra firm tofu; extra firm.*tofu|tofu.*extra firm; smoked|baked|marinated|silken; 
blackbeans; low sodium black beans; black beans?; refried|rice|dry|dried|seasoned|burger|chip; 
kidney; low sodium kidney beans; kidney beans?; dry|dried|seasoned|chili; 
chickpeas; low sodium garbanzo beans; garbanzo; chick ?peas?|dry|dried|roasted|pasta|crunchy; 
lentils; dry lentils; lentils?; can|soup|pasta|cooked|pouch|chip; 
rice; long grain white rice 2 lb; white rice; brown|instant|minute|cauliflower|ready|microwave|yellow|cooked|vinegar|noodle; 
quinoa; white quinoa; quinoa; pasta|ready|cooked|chip|blend|pouch; 
pasta; spaghetti pasta 16 oz; spaghetti; sauce|gluten|chickpea|protein|squash|o's|rings|whole; 
gfpasta; brown rice spaghetti gluten free; brown rice.*(spaghetti|pasta)|(spaghetti|pasta).*brown rice; corn; 
tortilla; flour tortillas 8 ct; flour tortillas?; corn|chip|low carb|gluten; 
corntort; white corn tortillas; corn tortillas?; chip|flour|shell; 
bread; whole wheat bread; whole wheat.*bread|bread.*whole wheat; gluten|crumb|pita|stuffing|roll|bun; 20
gfbread; gluten free bread; gluten free.*bread|bread.*gluten free; crumb|mix|bun|roll|pizza|banana; 14
pita; pita bread; \bpitas?\b; chip|cracker|gluten; 12
oats; old fashioned oats 42 oz; oats; oatmeal|gluten free|packet|instant|bar|cookie|milk|steel|overnight|cup; 
gfoats; gluten free old fashioned oats; gluten free.*oats|oats.*gluten free; bar|packet|cookie|granola|cup; 
noodles; rice noodles; rice.*(noodles?|sticks?); bowl|ramen|instant|cup|sauce; 
onion; yellow onions; onions?; green|red|powder|ring|dried|crispy|diced|chopped|sweet|white; 8
garlic; fresh garlic bulb; garlic; powder|bread|minced|salt|peeled|jar|oil|butter|sauce; 2
pepper; green bell pepper; bell pepper; frozen|sliced|diced|stuffed|mini|roasted; 6
broccoli; broccoli crowns; broccoli; frozen|rice|slaw|cheese|sauce|salad; 16
spinach; baby spinach; spinach; frozen|canned|dip|creamed|artichoke; 10
carrot; whole carrots 1 lb; carrots?; baby|juice|cake|frozen|shredded|canned|chip; 16
potato; russet potatoes 5 lb; russet.*potato|potato.*russet; chip|frozen|mashed|fries|sweet; 80
sweet; sweet potatoes; sweet potato; yam|chip|fries|frozen|canned|pie|mashed; 8
zucchini; zucchini squash; zucchini; frozen|noodle|spiral|bread; 7
tomato; roma tomatoes; tomato; cherry|grape|sun.dried|canned|sauce|paste|diced|juice|can; 5
cucumber; cucumber; cucumber; mini|pickle|english|water|salad|sliced; 10
lettuce; romaine lettuce; romaine; salad kit|chopped|hearts|caesar; 18
cabbage; green cabbage; cabbage; red|shredded|slaw|kimchi|napa; 32
cauli; cauliflower head; cauliflower; rice|frozen|pizza|mashed; 24
mushroom; whole white mushrooms; mushrooms?; canned|dried|portabella|soup|sauce|shiitake; 8
greenbeans; fresh green beans; green beans?; canned|frozen|cut|seasoned|casserole; 12
avocado; hass avocado; avocados?; oil|guac|spread|mash|dressing; 6
lemon; lemon; \blemons?\b; juice|ade|pepper|cake|tea|water|grass|cookie; 4
lime; lime; \blimes?\b; juice|ade|chip|water|key|pie; 2.5
cilantro; fresh cilantro; cilantro; dried|lime|rice|dressing|chutney|paste; 
scallion; green onions; green onions?; scallions?|dip|dried|chip; 
banana; bananas; bananas?; chip|bread|dried|pudding|baby|frozen; 7
apple; gala apples; apples?; juice|sauce|pie|chip|dried|cider|sliced|pine; 7
berries; frozen mixed berries; (mixed berr|berry (blend|medley|mix)); yogurt|bar|juice; 
peas; frozen green peas; \bpeas\b; carrot|snap|split|canned|snow|chick|black; 
corn; frozen sweet corn; \bcorn\b; dog|cob|bread|chip|creamed|syrup|tortilla|starch; 
tomatoes; no salt added diced tomatoes; diced tomatoes?; chil|garlic|basil|onion|italian|roasted; 
salsa; salsa 16 oz; salsa; verde|con queso|chip|peach|mango; 
cocomilk; canned coconut milk 13.5 oz; coconut milk; sweetened|light|lite|beverage|drink|powder; 
broth; low sodium vegetable broth 32 oz; vegetable (broth|stock); beef|chicken|cube; 
marinara; marinara sauce 24 oz; marinara; pizza|meatball; 
hummus; classic hummus 10 oz; hummus; chip|cracker|single|garlic|pepper|chocolate; 
soysauce; less sodium soy sauce; soy sauce; teriyaki|packet; 
aminos; coconut aminos; coconut aminos; teriyaki; 
pb; creamy peanut butter 16 oz; peanut butter; cup|cookie|cracker|powder|jelly|bar|pretzel|honey; 
sunbutter; sunflower butter; sunflower.*(butter|spread); sunbutter|cup; 
almonds; sliced almonds; (sliced|slivered) almonds?; honey; 
walnuts; walnut halves pieces; walnuts?; candied|glazed|black|oil; 
honey; pure honey 12 oz; \bhoney\b; mustard|bbq|roasted|nut|ham|cereal|graham|oat|dew|crisp; 
maple; pure maple syrup 8 oz; pure maple syrup; maple syrup.*pure|pancake|bacon; 
chia; chia seeds; chia seeds?; bar|pudding; 
oil; olive oil 16 oz; olive oil; spray|mayo|infused|garlic|popcorn|dressing; 
sesameoil; toasted sesame oil; sesame oil; dressing; 
curry; curry powder; curry powder; sauce; 
chili; chili powder; chili powder; sauce; 
flakes; crushed red pepper; (crushed red pepper|chili flakes?|red pepper flakes?); sauce; 
cumin; ground cumin; cumin; whole; 
paprika; smoked paprika; paprika; chip; 
italian; italian seasoning; italian seasoning; dressing|bread; 
coffee; instant coffee; instant coffee; cappuccino|latte|mocha|creamer|decaf|packet|stick|single; 
oatmilk; oat milk half gallon; oat ?milk; creamer|chocolate|vanilla|yogurt|frozen; 
condensed; sweetened condensed milk; sweetened condensed; evaporated|coconut|chocolate; 
brownsugar; light brown sugar 2 lb; brown sugar; substitute|oat|bacon|ham|syrup|stevia|splenda|cinnamon; 
cocoa; unsweetened cocoa powder; cocoa; mix|hot cocoa|cereal|butter|almond; 
cinnamon; ground cinnamon; cinnamon; sugar|stick|roll|cereal|bread|apple; 
vanilla; pure vanilla extract; vanilla extract; imitation|paste; 
whey; whey protein powder 2 lb; whey; bar|drink|ready|cereal|plant; 
pea; plant protein powder; (plant|pea).*protein|protein.*(plant|pea); bar|drink|ready|milk|peanut; 
popcorn; popcorn kernels; popcorn; microwave|butter|kettle|caramel|cheddar|popped; 
ricecake; lightly salted rice cakes; rice cakes?; chocolate|caramel|cheddar|apple|mini|korean; 
string; mozzarella string cheese 12 ct; string cheese; plant|vegan|light; 
sausage; mild italian sausage 1 lb; italian sausage; turkey|chicken|plant|cooked|pizza|pepper; 
bacon; bacon 12 oz; bacon; turkey|bits|crumble|canadian|plant|beef|jerky|dressing|cooked; 
groundpork; ground pork; ground pork; sausage|patt|cooked; 
chuck; boneless beef chuck roast; chuck.*roast|roast.*chuck; ground|cooked|patt; 
lamb; ground lamb; ground lamb; patt|cooked; 
cod; frozen cod fillets; \bcod\b; bread|batter|crust|black|oil|stick; 
smoked; smoked salmon 4 oz; smoked.*salmon|lox; canned|spread|jerky|pouch; 
scallops; frozen sea scallops; scallops?; bread|bacon|potato|imitation|squash; 
creamcheese; cream cheese brick 8 oz; cream cheese; plant|vegan|strawberry|chive|whipped|bagel|frosting|cake; 
ricotta; whole milk ricotta 15 oz; ricotta; ravioli|plant|vegan|salata|shell; 
bagel; plain bagels 6 ct; bagels?; mini|chip|bites|blueberry|cinnamon|thin|gluten|seasoning; 21
bun; hamburger buns 8 ct; (hamburger|burger) buns?; hot dog|gluten|slider|brioche; 13
naan; naan bread; \bnaan\b; mini|garlic|pizza|chip|cracker; 17
couscous; plain couscous 10 oz; couscous; pearl|israeli|garlic|pine nut|chicken|curry|parmesan|cauliflower; 
gnocchi; potato gnocchi 16 oz; gnocchi; cauliflower|gluten|sauce|spinach|cheese; 
granola; honey almond granola 12 oz; granola; bar|bites|yogurt|gluten; 
kale; fresh kale; \bkale\b; chip|salad|frozen|juice|smoothie; 8
eggplant; eggplant; eggplants?; parm|frozen|dip|bread|baby|japanese; 18
asparagus; fresh asparagus; asparagus; frozen|canned|white|spears cut; 16
ginger; fresh ginger root; ginger; ale|ground|beer|bread|snap|tea|candied|pickled|minced|shot|paste|juice; 3
mango; fresh mango; \bmango(es)?\b; juice|frozen|dried|salsa|chutney|sorbet|nectar|sliced|drink|chunks; 12
kimchi; napa cabbage kimchi 14 oz; kimchi; ramen|noodle|rice|dumpling|sauce; 
pineapple; frozen pineapple chunks; pineapple; juice|canned|dried|cottage|upside|salsa|drink; 
edamame; frozen shelled edamame; edamame; pods?|dry|roasted|crunchy|salad|pasta; 
whitebeans; low sodium cannellini beans; (cannellini|great northern|white|navy) beans?; dry|dried|chili|seasoned; 
olives; pitted kalamata olives; kalamata; oil|bread|hummus|spread|tapenade; 
pesto; basil pesto sauce 6.5 oz; pesto; pasta|chicken|pizza|red|sun.dried|hummus; 
bbq; barbecue sauce 18 oz; (bbq|barbecue) sauce; chicken|pork|beans; 
gochujang; gochujang korean chili paste; gochujang; noodle|ramen|mayo|chip; 
miso; white miso paste; miso; ramen|broth|dressing|noodle; 
tahini; tahini; tahini; dressing|hummus|cookie|halva; 
`;
const words = (s) => (s ? new RegExp(s, 'i') : null);
export const FIND = Object.fromEntries(RAW.trim().split('\n').map((line) => {
  const [id, term, want, avoid, oz] = line.split(';').map((x) => x.trim());
  return [id, { term, want: words(want), avoid: words(avoid), oz: +oz || 0 }];
}));
