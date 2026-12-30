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
celery; celery stalks; celery; salt|seed|hearts|sticks|juice|soup; 
parsley; fresh parsley; parsley; dried|flakes|root; 
mint; fresh mint; \bmint\b; tea|gum|chocolate|candy|dried|ice; 
basil; fresh basil; \bbasil\b; dried|sauce|pesto|tomato; 
dill; fresh dill; \bdill\b; pickle|dried|weed|chip|sauce; 
chives; fresh chives; chives?; dried|cream|cheese; 
shallot; shallots; shallots?; fried|dried|crispy; 
leek; leeks; leeks?; soup|frozen; 
redonion; red onions; red onions?; pickled|sliced|diced; 8
chile; jalapeno peppers; jalape.o; jar|pickled|chip|cheese|sliced|poppers|canned; 4
habanero; habanero peppers; habanero; sauce|salsa|dried|cheese; 
sprouts; bean sprouts; bean sprouts?; canned|brussels; 
orange; navel oranges; oranges?; juice|soda|mandarin|chicken|marmalade|drink; 8
cherrytom; cherry tomatoes; (cherry|grape) tomato(es)?; canned|sun; 
redcabbage; red cabbage; red cabbage; shredded|pickled|jar; 32
squash; butternut squash; butternut squash; frozen|soup|cubed|ravioli|noodle; 
fennel; fresh fennel bulb; fennel; seed|sausage|tea; 12
beet; fresh beets; \bbeets?\b; canned|pickled|juice|chip|cooked; 
turnip; turnips; turnips?; greens|canned; 
arugula; baby arugula; arugula; salad kit; 
snowpeas; snow peas; snow peas; frozen|chip; 
bokchoy; bok choy; bok choy; kit|frozen; 16
lemongrass; fresh lemongrass; lemon ?grass; tea|paste|dried; 
wholechicken; whole young chicken; whole.*chicken; rotisserie|cut|canned|cooked|broth|leg|wing; 
drumstick; chicken drumsticks; drumsticks?; bread|cooked|ice cream|smoked; 
wings; chicken wings; chicken.*wings?|wings?.*chicken; bread|cooked|sauce|boneless|buffalo|frozen appetizer; 
lambleg; boneless lamb leg roast; lamb; ground|chop|rack|kabob; 
brisket; beef brisket; brisket; corned|cooked|sliced|smoked; 
porkshoulder; pork shoulder roast; pork (shoulder|butt); cooked|pulled|smoked; 
porkbelly; pork belly; pork belly; cooked|smoked; 
ham; ham steak; \bham\b; turkey|sandwich|salad|burger|whole; 
chorizo; pork chorizo; chorizo; soy|plant|beef|turkey; 
squid; squid tubes; squid|calamari; bread|ring appetizer|canned; 
mussels; frozen mussels; mussels?; smoked|canned; 
clams; clams; \bclams?\b; chowder|canned|juice|sauce|strips; 
anchovy; anchovy fillets in olive oil; anchov(y|ies); paste|sauce; 
cream; heavy whipping cream 16 oz; heavy (whipping )?cream; aerosol|spray|coffee; 
cocomilkcup; canned coconut milk; coconut milk; drink|half gallon|yogurt|lite|sweetened|beverage; 
sourcream; sour cream 16 oz; sour cream; chip|onion|light|fat.free|plant|vegan; 
mayo; mayonnaise 15 oz; mayonnaise; vegan|plant|chipotle|light|spicy; 
swiss; swiss cheese; swiss; chard|plant|cracker; 
goatcheese; goat cheese log; goat cheese; honey|blueberry|cranberry|herb|cracker; 
flour; all purpose flour 5 lb; flour; tortilla|almond|coconut|bread|self|wheat|rice|gluten|cake; 
sugar; granulated sugar 4 lb; granulated.*sugar|sugar.*granulated|cane sugar; brown|powdered|free|cookie; 
vegoil; vegetable oil 48 oz; vegetable oil; spray|shortening; 
cornstarch; corn starch; corn ?starch; peanut|packing; 
bakingpowder; baking powder; baking powder; ; 
bakingsoda; baking soda 16 oz; baking soda; toothpaste|detergent|litter|deodorant; 
yeast; active dry yeast packets; yeast; nutritional|infection|roll; 
breadcrumbs; plain bread crumbs; bread ?crumbs; gluten|italian|panko; 
paste; tomato paste 6 oz; tomato paste; tube|garlic; 
ketchup; tomato ketchup 20 oz; ketchup; no sugar|spicy; 
mustard; dijon mustard; dijon; honey|dressing|mayo; 
worcester; worcestershire sauce; worcestershire; gluten.free|chip; 
fishsauce; fish sauce; fish sauce; ; 
oystersauce; oyster sauce; oyster.*sauce; vegetarian; 
ricevinegar; rice vinegar; rice (wine )?vinegar; seasoned; 
vinegar; white wine vinegar; white wine vinegar; dressing; 
balsamic; balsamic vinegar; balsamic vinegar; glaze|dressing|white; 
whitewine; white cooking wine; (white )?cooking wine; red|marsala|sherry|rice; 
redwine; red cooking wine; red cooking wine|cooking wine.*red; white|vinegar; 
mirin; mirin; mirin; ; 
beer; lager beer single can; lager|pilsner; root|ginger|non.alcoholic|batter; 
peanuts; dry roasted peanuts 16 oz; peanuts; butter|honey|candy|chocolate|boiled|oil; 
cashews; whole cashews 8 oz; cashews?; butter|milk|honey|chicken|chocolate|bar; 
pinenuts; pine nuts; pine nuts?; hummus|pesto; 
raisins; seedless raisins; raisins?; bran|bread|chocolate|yogurt|cookie|golden; 
apricots; dried apricots; apricots?; jam|preserves|canned|bar; 
sesame; sesame seeds; sesame seeds?; bun|bread|cracker|stick|oil; 
coconut; unsweetened shredded coconut; coconut; milk|oil|water|sweetened flake|chip|sugar|flour; 
capers; capers; \bcapers\b; ; 
pickles; whole dill pickles 24 oz; dill pickles?|pickles?.*dill; chip|relish|sliced|spears; 
splitpeas; dry green split peas; split peas?; soup|canned; 
bulgur; bulgur wheat; bulgur; tabouli|mix; 
macaroni; penne pasta 16 oz; penne|elbow; cheese|gluten|chickpea|protein|sauce|whole; 
lasagna; lasagna noodles; lasagn(a|e).*(noodles?|pasta)|(noodles?|pasta).*lasagn(a|e); frozen|gluten|sauce; 
eggnoodles; wide egg noodles; egg noodles?; soup|gluten|frozen; 
ricepaper; spring roll rice paper wrappers; rice paper|spring roll.*wrapper; frozen; 
puffpastry; frozen puff pastry sheets; puff pastry; shell|filled; 
piecrust; refrigerated pie crust; pie crusts?; graham|chocolate|gluten|mix; 
cornmeal; yellow cornmeal; corn ?meal; mix|muffin; 
semolina; semolina flour; semolina; pasta|noodle; 
baguette; french baguette; baguette|french bread; garlic|frozen|cracker|gluten|chip; 
gfbread2; gluten free baguette; gluten.free.*(baguette|roll)|(baguette|roll).*gluten.free; ; 
chickenstock; low sodium chicken broth 32 oz; chicken (broth|stock); beef|vegetable|cube|soup|bone; 
beefstock; low sodium beef broth 32 oz; beef (broth|stock); chicken|vegetable|cube|soup|bone; 
fishstock; seafood stock 32 oz; (seafood|fish) stock; ; 
harissa; harissa paste; harissa; chickpea|hummus|dry; 
redcurry; thai red curry paste; red curry paste; sauce only; 
greencurry; thai green curry paste; green curry paste; sauce only; 
hotsauce; sriracha hot chili sauce; sriracha; mayo|chip|noodle|peas; 
sweetchili; sweet chili sauce; sweet chili sauce; chip|noodle; 
hoisin; hoisin sauce; hoisin; ; 
tamarind; tamarind paste; tamarind; candy|drink|soda; 
turmeric; ground turmeric; turmeric; capsule|tea|fresh|supplement; 
coriander; ground coriander; coriander; seed whole|fresh; 
groundginger; ground ginger spice; ginger.*ground|ground.*ginger; ale|tea|snap|bread; 
garlicpowder; garlic powder; garlic powder; salt; 
onionpowder; onion powder; onion powder; salt; 
cayenne; ground cayenne pepper; cayenne; sauce|capsule; 
allspice; ground allspice; allspice; whole; 
nutmeg; ground nutmeg; nutmeg; whole; 
cloves; ground cloves; cloves.*ground|ground.*cloves; garlic|whole; 
cardamom; ground cardamom; cardamom; pod|tea; 
garam; garam masala; garam masala; sauce|chicken; 
fivespice; chinese five spice; five spice; tofu|rib; 
oregano; dried oregano; oregano; fresh|oil; 
thyme; dried thyme; thyme; fresh|oil; 
rosemary; dried rosemary; rosemary; fresh|oil|cracker|bread; 
sage; dried sage; \bsage\b; fresh|sausage|smudge; 
fennelseed; fennel seeds; fennel seeds?; ; 
bay; bay leaves; bay lea(f|ves); fresh|shrimp; 
saffron; saffron threads; saffron; rice|yellow; 
peanutoil; peanut oil 24 oz; peanut oil; spray|butter; 
sauerkraut; sauerkraut jar; sauerkraut; bratwurst|juice; 
lard; lard; \blard\b; ; 
staranise; star anise; star anise|anise star; tea|extract; 
mustardseed; mustard seeds; mustard seeds?; sauce|dijon; 
molasses; molasses; molasses; cookie|bread; 
radish; fresh red radishes; radish(es)?; daikon pickled|salad; 
waterchestnut; sliced water chestnuts 8 oz; water chestnuts?; ; 
prunes; pitted prunes; prunes; juice|baby; 
kielbasa; smoked sausage; smoked sausage|kielbasa; turkey|chicken|plant|cocktail; 
riceflour; rice flour; rice flour; mix|noodle; 
cajun; cajun seasoning; cajun|creole; rice|shrimp|sauce|fries; 
limeleaf; makrut lime leaves; lime lea(f|ves); ; 
cornedbeef; canned corned beef 12 oz; corned beef; hash|brisket|deli; 
fava; fava beans can; fava|broad beans; dry|snack|roasted; 
buckwheat; buckwheat flour; buckwheat; pancake|noodle|honey|groats; 
pecans; pecan halves 8 oz; pecans?; pie|ice cream|candied|praline|butter; 
tahini; tahini; tahini; dressing|hummus|cookie|halva; 
turkeybreast; boneless turkey breast cutlets; turkey (breast )?(cutlets?|tenderloins?|breast); ground|deli|sliced|smoked|bacon|whole|jerky; 
chickensausage; chicken sausage 12 oz; (chicken|turkey) sausage; breakfast|patt|plant; 
mackerel; smoked mackerel; mackerel; salad|jerky; 
trout; trout fillets; trout; smoked|breaded; 
tinnedsalmon; canned pink salmon 14 oz; salmon; fresh|frozen|fillet|burger|smoked; 
vegmince; meatless crumbles frozen; crumbles|plant.based ground|meatless ground; bacon|feta|cheese; 
muffin; english muffins; english muffins?; gluten|sandwich; 
mixedveg; frozen mixed vegetables 16 oz; mixed vegetables; sauce|canned; 
sproutsb; fresh brussels sprouts; brussels? sprouts?; frozen|kit|salad; 
okra; frozen cut okra; okra; breaded|pickled; 
pear; bartlett pear; \bpears?\b; canned|cup|juice|dried|prickly; 6
peach; fresh peach; \bpeach(es)?\b; canned|cup|juice|dried|ring|tea|frozen; 5
kiwi; kiwi fruit; kiwi; juice|dried|strawberry; 3
grapes; seedless red grapes; grapes?; juice|jelly|tomato|soda; 
artichoke; canned artichoke hearts; artichoke; dip|marinated|frozen; 
bamboo; bamboo shoots 8 oz; bamboo shoots?; ; 
blackeyed; black eyed peas can 15 oz; black.?eyed peas?; dry|dried|frozen; 
mixedbeans; mixed beans can 15 oz; (mixed|three|tri).*beans?; dry|dried|soup|green|salad; 
refried; refried beans 16 oz; refried; dip; 
bakedbeans; vegetarian baked beans 16 oz; baked beans; chip|bacon; 
barley; pearl barley; barley; soup|tea; 
cranberries; dried cranberries; dried cranberries|craisins; juice|chocolate|sauce; 
sunseeds; roasted sunflower seeds unsalted; sunflower (seeds?|kernels?); butter|ranch|dill|chocolate; 
buttermilk; low fat buttermilk; buttermilk; pancake|biscuit|ranch|powder|waffle; 
evap; evaporated milk 12 oz; evaporated milk; condensed; 
dressing; balsamic vinaigrette dressing 16 oz; vinaigrette; mix|kit; 
currypaste; mild indian curry paste; curry paste; thai|red|green; 
chutney; mango chutney; chutney; ; 
horseradish; prepared horseradish; horseradish; mustard|cheese|chip; 
chipotle; chipotle peppers in adobo; chipotle.*adobo|adobo.*chipotle; marinade|seasoning; 
taco; taco seasoning packet; taco seasoning; shell|kit; 
pumpkinspice; pumpkin pie spice; pumpkin pie spice; coffee|creamer|candle; 
celeryseed; celery seed; celery seeds?; salt; 
mixedherbs; fresh thyme; fresh.*(thyme|rosemary|sage|herb); dried; 
cornflakes; corn flakes cereal; corn flakes; honey|crumbs; 
pancakemix; buttermilk pancake mix 32 oz; pancake.*mix; gluten|protein|keto; 
pizzabase; thin pizza crust 2 pack; pizza crusts?; frozen pizza|gluten|cauliflower|mix; 
wheatgerm; toasted wheat germ; wheat germ; oil; 
creamsoup; condensed cream of mushroom soup; cream of mushroom; low sodium organic; 
tomatosoup; condensed tomato soup; tomato soup; bisque|basil; 
`;
const words = (s) => (s ? new RegExp(s, 'i') : null);
export const FIND = Object.fromEntries(RAW.trim().split('\n').map((line) => {
  const [id, term, want, avoid, oz] = line.split(';').map((x) => x.trim());
  return [id, { term, want: words(want), avoid: words(avoid), oz: +oz || 0 }];
}));
