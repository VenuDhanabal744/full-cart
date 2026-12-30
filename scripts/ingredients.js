// What each ingredient name in the recipe source is on our shelves. Anything not matched here keeps its recipe out of the app.
export const STAPLE = /^(sea |kosher |table |coarse |fine )?salt( and pepper)?$|^((boiling|warm|cold|hot|iced?) )?water$|^ice( cubes)?$|^(ground |freshly ground |black )*(black )?pepper(corns)?$|^white pepper$|^seasoning$/;

const RULES = `
garlic: garlic|garlic clove|garlic cloves|minced garlic|garlic bulb
ginger: ginger|ginger paste|fresh ginger|minced ginger|galangal|galangal paste
onion: onion|onions|chopped onion|white onion|yellow onion|yellow onions|sweet onion|brown onion|white onions
redonion: red onion|red onions
scallion: spring onion|spring onions|scallion|scallions|green onion|green onions
shallot: shallot|shallots|challots
leek: leek|leeks
chives: chives|chopped chive|chive
celery: celery|celery stalk|celery sticks
carrot: carrot|carrots|baby carrots
potato: potatoes|potato|russet potato|floury potatoes|red potatoes|small potatoes|new potatoes|baby new potatoes|jersey royal potatoes|charlotte potatoes|king edward|yukon gold potatoes|chat potatoes|waxy potatoes
sweet: sweet potatoes|sweet potato
pepper: yellow pepper|green pepper|red pepper|red peppers|green peppers|bell pepper|bell peppers|red bell pepper|green bell pepper|orange pepper|romano pepper|yellow bell pepper|roasted pepper|mixed peppers
chile: red chilli|green chilli|chilli|chillies|red chillies|green chillies|birds-eye chillies|bird's eye chilli|jalapeno|jalapeño|jalapenos|serrano|red chili|green chili|thai chilli|chili|chilies|green chilies
habanero: scotch bonnet|habanero|habanero pepper
tomato: tomato|tomatoes|plum tomatoes|vine tomatoes|roma tomatoes|baby plum tomatoes|large tomatoes
cherrytom: cherry tomatoes|grape tomatoes
tomatoes: chopped tomatoes|tinned tomatos|diced tomatoes|canned tomatoes|crushed tomatoes|tinned tomatoes|passata|tomato sauce|tomato passata
paste: tomato puree|tomato paste|tomato purée|red pepper paste
ketchup: tomato ketchup|ketchup
cucumber: cucumber|cucumbers
lettuce: lettuce|iceberg lettuce|romaine lettuce|little gem lettuce|lettuce leaves
arugula: rocket|arugula
spinach: spinach|baby spinach|callaloo
kale: kale|collard greens|spring greens
cabbage: cabbage|white cabbage|savoy cabbage|napa cabbage|chinese leaf|hispi (sweetheart) cabbage|green cabbage
redcabbage: red cabbage
broccoli: broccoli|tenderstem broccoli
cauli: cauliflower
bokchoy: pak choi|baby pak koi|bok choi|bok choy|chinese broccoli
mushroom: mushrooms|mushroom|chestnut mushroom|chestnut mushrooms|shiitake mushrooms|button mushrooms|oyster mushrooms|white mushrooms
greenbeans: green beans|french beans|fine beans|chinese long beans|runner beans
snowpeas: sugar snap peas|snow peas|mangetout
sprouts: bean sprouts|beansprouts
zucchini: courgettes|courgette|zucchini
eggplant: aubergine|egg plants|eggplant|aubergines
squash: butternut squash|squash|pumpkin|pumpkin puree
fennel: fennel|fennel bulb
beet: beetroot|beets|beet|cooked beetroot
turnip: swede|turnips|turnip|celeriac|parsnips|parsnip|rutabaga
asparagus: asparagus
avocado: avocado|avocados
lemon: lemon|lemons|lemon juice|lemon zest|juice of lemon
lime: lime|limes|lime juice|lime zest
orange: orange|oranges|orange juice|orange zest
apple: apples|apple|bramley apples|braeburn apples|granny smith apple
banana: banana|bananas
mango: mango
pineapple: pineapple|pineapple chunks
berries: blueberries|strawberries|raspberries|mixed berries|frozen berries
cilantro: cilantro|coriander leaves|cilantro leaves|fresh coriander|chopped coriander|fresh cilantro
parsley: parsley|chopped parsley|freshly chopped parsley|flat leaf parsley|fresh parsley
mint: mint|fresh mint|mint leaves|dried mint
basil: basil|basil leaves|fresh basil|thai basil
dill: dill|fresh dill|dried dill
lemongrass: lemongrass|lemongrass stalks
chicken: chicken breast|chicken breasts|chicken|boneless skinless chicken breast|boneless chicken
thigh: chicken thighs|chicken thigh|boneless chicken thighs
wholechicken: whole chicken
drumstick: chicken legs|chicken drumsticks|chicken drumstick
wings: chicken wings
turkey: turkey mince|minced turkey|ground turkey|turkey
beef: ground beef|minced beef|beef mince|lean minced steak|lean minced beef
steak: sirloin steak|flank steak|beef fillet|rump steak|beef flank steak|ribeye steak|skirt steak|beef cutlet|beef sirloin|sirloin steak tips|skirty steak|fillet of steak|beef steak
chuck: beef|beef shin|stewing beef|braising steak|beef chuck|beef stew meat|chuck roast|topside beef
brisket: beef brisket
pork: pork chops|pork tenderloin|pork loin|pork fillet|pork|pork steaks
porkshoulder: pork shoulder|pork shoulder steaks
porkbelly: pork belly slices|pork belly
groundpork: ground pork|minced pork|pork mince
sausage: sausages|pork sausages|italian fennel sausages|italian sausage|sausage
bacon: bacon|bacon lardon|lardons|streaky bacon|pancetta|bacon lardons
ham: ham|smoked ham|jamón ibérico|serrano ham|parma ham|prosciutto|cooked ham|jamon serrano
chorizo: chorizo
lamb: lamb mince|minced lamb|ground lamb
lambleg: lamb|lamb leg|lamb shoulder|lamb steaks|lamb neck|lamb loin chops|lamb chops
salmon: salmon|salmon fillet|salmon fillets
smoked: smoked salmon
cod: white fish|cod|haddock|hake|fish fillet|white fish fillets|sea bass|cod fillet|barramundi|cod fillets|fish|sea bass fillets|monkfish|red snapper|sea bass fillet
tilapia: tilapia
shrimp: prawns|king prawns|raw king prawns|raw tiger prawns|tiger prawns|shrimp|raw frozen prawns|large prawns|cooked prawns|jumbo shrimp|large shrimp
squid: squid|baby squid
mussels: mussels
clams: clams
tuna: tuna|tinned tuna|canned tuna
anchovy: anchovy fillet|anchovies|anchovy fillets
egg: egg|eggs|free-range egg, beaten|free-range eggs, beaten|boiled eggs|hard boiled eggs|large eggs|egg yolks|egg yolk|egg white|egg whites|egg wash|beaten egg|quail eggs
milk: milk|whole milk|semi-skimmed milk|skimmed milk|full fat milk
cream: clotted cream|double cream|heavy cream|cream|whipping cream|single cream|thick cream
sourcream: sour cream|creme fraiche|crème fraîche|soured cream|full fat sour cream
yogurt: greek yogurt|yogurt|natural yoghurt|full fat yogurt|plain yogurt|strained yoghurt|yoghurt
butter: butter|unsalted butter|melted butter|salted butter|ghee
cheddar: cheddar cheese|cheddar|cheese|shredded mexican cheese|colby jack cheese|monterey jack cheese|grated cheese
swiss: gruyère|gruyere|swiss cheese|gouda cheese|emmental|edam|gruyere cheese
parm: parmesan|parmesan cheese|pecorino|parmigiano-reggiano|grated parmesan
mozz: mozzarella|mozzarella balls|mozzarella cheese
feta: feta|queso fresco|feta cheese
goatcheese: goats cheese|goat cheese
ricotta: ricotta
creamcheese: cream cheese|mascarpone
cottage: cottage cheese
paneer: paneer
tofu: tofu|firm tofu|silken tofu
bread: toast|bread|white bread|rye bread|wholemeal bread|sliced bread|sourdough bread|crusty bread|stale bread
baguette: baguette|french bread|ciabatta
bun: sesame seed burger buns|burger buns|buns|bread rolls|hamburger buns|brioche buns
pita: pita bread|pitta bread|flatbreads|flatbread
naan: naan bread|naan
tortilla: flour tortilla|flour tortillas|tortillas|tortilla wraps
corntort: corn tortillas|corn tortilla
flour: flour|plain flour|all purpose flour|all-purpose flour|self-raising flour|strong white bread flour|bread flour|white flour|self raising flour|wheat flour
cornmeal: cornmeal|polenta|masarepa|white cornmeal|fine yellow cornmeal|grits
semolina: semolina|semolina flour
cornstarch: cornstarch|corn flour|cornflour|corn starch|starch|potato starch|corn starch
breadcrumbs: breadcrumbs|panko breadcrumbs|bread crumbs|panko
rice: rice|basmati rice|jasmine rice|long grain rice|paella rice|sushi rice|white rice|brown rice|arborio rice|risotto rice|cooked rice|steamed rice
noodles: rice noodles|vermicelli rice noodles|brown rice noodle|rice stick noodles|rice vermicelli|flat rice noodles
eggnoodles: noodles|egg noodles|udon noodles|ramen noodles
pasta: spaghetti|linguine pasta|linguine|fettuccine|vermicelli pasta|tagliatelle|vermicelli
macaroni: macaroni|penne rigate|penne|rigatoni|farfalle|bowtie pasta|fusilli|orzo|pasta
lasagna: lasagne sheets|lasagna sheets
couscous: couscous
bulgur: bulgur wheat|bulgur|freekeh
quinoa: quinoa
oats: oats|rolled oats|oatmeal|porridge oats|ground oats
ricepaper: rice paper sheets|rice paper wrappers
puffpastry: puff pastry
piecrust: shortcrust pastry|ready rolled shortcrust pastry|pie crust
lentils: lentils|brown lentils|green lentils|red lentils|french lentils|puy lentils
splitpeas: split peas|yellow split peas|green split peas|dried split peas|toor dal
chickpeas: chickpeas|chick peas
kidney: kidney beans|red kidney beans|pinto beans
blackbeans: black beans
whitebeans: cannellini beans|butter beans|haricot beans|white beans|navy beans|great northern beans|dried white beans|dried white navy beans
peas: peas|frozen peas|petits pois|garden peas|petit pois
corn: sweetcorn|corn|canned corn|frozen corn|corn on the cob
broth: vegetable stock|vegetable stock cube|vegetable broth|hot vegetable stock|vegetable bouillon
chickenstock: chicken stock|chicken stock cube|chicken broth|hot chicken stock|chicken stock concentrate
beefstock: beef stock|beef broth|lamb stock|beef stock cube|beef stock concentrate|hot beef stock|unsalted beef stock
fishstock: fish stock|seafood stock
cocomilk: coconut milk|coconut cream
oil: olive oil|extra virgin olive oil|light olive oil
vegoil: vegetable oil|oil|sunflower oil|rapeseed oil|canola oil|corn oil|neutral oil|frying oil
sesameoil: sesame seed oil|sesame oil|toasted sesame oil
soysauce: soy sauce|dark soy sauce|light soy sauce|low sodium soy sauce
fishsauce: fish sauce|thai fish sauce
oystersauce: oyster sauce
hoisin: hoisin sauce
worcester: worcestershire sauce
hotsauce: hotsauce|hot sauce|sriracha|chilli sauce|tabasco sauce|sambal oelek
sweetchili: sweet chilli sauce
harissa: harissa spice|harissa|harissa paste
redcurry: thai red curry paste|red curry paste|panang curry paste|massaman curry paste
greencurry: thai green curry paste|green curry paste
tamarind: tamarind paste|tamarind
bbq: barbeque sauce|bbq sauce|barbecue sauce
mayo: mayonnaise
mustard: mustard|dijon mustard|english mustard|wholegrain mustard|yellow mustard|mustard powder
ricevinegar: rice vinegar|rice wine vinegar|seasoned rice vinegar
vinegar: vinegar|white wine vinegar|red wine vinegar|apple cider vinegar|cider vinegar|white vinegar|sherry vinegar|malt vinegar
balsamic: balsamic vinegar
whitewine: white wine|dry white wine|dry sherry|sake|rice wine|cooking wine|sherry|shaoxing wine|sweet sherry
redwine: red wine
mirin: mirin
beer: beer|lager|stout
sugar: vanilla sugar|sugar syrup|sugar|caster sugar|granulated sugar|golden caster sugar|white sugar|icing sugar|powdered sugar|palm sugar
brownsugar: brown sugar|light brown soft sugar|dark brown sugar|dark soft brown sugar|muscovado sugar|dark brown soft sugar|light brown sugar
honey: honey|clear honey
maple: maple syrup
peanuts: peanuts|roasted peanut|roasted peanuts|unsalted peanuts|raw peanuts
pb: peanut butter
cashews: cashew nuts|cashews
almonds: almonds|flaked almonds|sliced almonds|blanched almonds
walnuts: walnuts
pinenuts: pine nuts
tahini: tahini|tahini paste
sesame: sesame seed|sesame seeds
raisins: raisins|sultanas|currants
apricots: dried apricots
coconut: desiccated coconut|shredded coconut
capers: capers
olives: black olives|green olives|kalamata olives|olives|pitted black olives
pickles: dill pickles|gherkins|gherkin relish|pickles
hummus: hummus
salsa: salsa
pesto: pesto
kimchi: kimchi
yeast: yeast|instant yeast|fast action yeast|dried yeast|dry yeast|active dry yeast
bakingpowder: baking powder
bakingsoda: baking soda|bicarbonate of soda
vanilla: vanilla extract|vanilla
cocoa: cocoa|cocoa powder
cumin: cumin|ground cumin|cumin seeds|cumin powder
coriander: ground coriander|coriander seeds|coriander powder
turmeric: turmeric|turmeric powder|ground turmeric
paprika: paprika|smoked paprika|sweet smoked paprika|sweet paprika|hot paprika|hot smoked paprika
cayenne: cayenne pepper|red chilli powder|hot chilli powder|cayenne
chili: chilli powder|chili powder
flakes: chilli flakes|red pepper flakes|red chilli flakes|dried chilli flakes|chili flakes|pul biber|crushed red pepper flakes
cinnamon: cinnamon|ground cinnamon|cinnamon stick|cinnamon sticks
allspice: allspice|ground allspice
nutmeg: nutmeg|ground nutmeg|mace
cloves: cloves|ground clove|clove|ground cloves
cardamom: cardamom|ground cardomom|cardamom pods|ground cardamom
garam: garam masala
curry: curry powder|jamaican curry powder|mild curry powder|medium curry powder
fivespice: chinese five spice powder|five spice powder
groundginger: ground ginger|ginger powder
garlicpowder: garlic powder|granulated garlic|garlic granules
onionpowder: onion powder|ground onion
oregano: oregano|dried oregano|marjoram|dried marjoram|ground oregano
italian: italian seasoning|mixed herbs|dried herbs|herbs de provence
thyme: thyme|fresh thyme|dried thyme|thyme leaves|thyme sprigs
rosemary: rosemary|fresh rosemary|dried rosemary
sage: sage|dried sage
fennelseed: fennel seeds|fennel seed
bay: bay leaf|bay leaves
saffron: saffron
limeleaf: lime leaves|kaffir lime leaves|makrut lime leaves|fresh kaffir leaves
cornedbeef: corned beef
fava: broad beans|fava beans
buckwheat: buckwheat|buckwheat flour
pecans: pecan nuts|pecans
condensed: condensed milk|sweetened condensed milk
peanutoil: peanut oil|ground nut oil|groundnut oil
sauerkraut: sauerkraut
lard: lard
staranise: star anise
mustardseed: mustard seeds|black mustard seeds|brown mustard seeds
molasses: molasses|black treacle
radish: radish|radishes|daikon radish|daikon
waterchestnut: water chestnut|water chestnuts
prunes: prunes|pitted prunes
kielbasa: kielbasa|kabanos sausages|polish kabanos|smoked sausage
riceflour: rice flour
cajun: cajun|cajun seasoning|cajun spice
`;
const NAMES = new Map(RULES.trim().split('\n').flatMap((l) => { const i = l.indexOf(':'); return l.slice(i + 1).split('|').map((n) => [n.trim(), l.slice(0, i)]); }));

export function foodFor(name, measure) {
  const spoon = /tsp|teaspoon|tbs|tbls|tablespoon|pinch|dash/.test(measure);
  if (name === 'pepper') return /^\d+( (large|medium|small|chopped|sliced|whole).*)?$/.test(measure) ? 'pepper' : '';
  if (name === 'red pepper' && spoon) return 'flakes';
  // The source calls both the leaves and the spice "coriander".
  if (name === 'coriander') return spoon && !/chop|fresh|lea/.test(measure) ? 'coriander' : 'cilantro';
  if (name === 'cloves' && /garlic|crush|mince/.test(measure)) return 'garlic';
  if (name === 'chicken' && /whole/.test(measure)) return 'wholechicken';
  if (name === 'fennel' && spoon) return 'fennelseed';
  return NAMES.get(name);
}

// Typical grams of one piece.
export const EACH = {
  onion: 150, redonion: 150, shallot: 30, leek: 150, scallion: 15, celery: 45, carrot: 61, potato: 213, sweet: 200, pepper: 150, chile: 15, habanero: 8, tomato: 120, cherrytom: 15, cucumber: 300, zucchini: 200, eggplant: 450, fennel: 235, beet: 82, turnip: 122, avocado: 200, lemon: 90, lime: 65, orange: 140, apple: 182, banana: 118, mango: 300, lemongrass: 20, garlic: 4, squash: 900, cabbage: 900, redcabbage: 900, lettuce: 450, broccoli: 400, cauli: 800, bokchoy: 200, mushroom: 18, asparagus: 16,
  egg: 50, chicken: 190, thigh: 110, wholechicken: 1600, drumstick: 110, wings: 90, steak: 225, pork: 170, sausage: 75, bacon: 24, salmon: 150, cod: 150, tilapia: 130, shrimp: 15, squid: 150, anchovy: 4,
  bread: 38, gfbread: 38, baguette: 280, gfbread2: 230, bun: 55, pita: 60, naan: 90, tortilla: 45, corntort: 26, bagel: 100, ricepaper: 10, lasagna: 18, pickles: 65, bay: 1, cinnamon: 3, cardamom: 0.2, staranise: 1, limeleaf: 0.5, pecans: 2, chorizo: 100, tofu: 400, corn: 100, radish: 10, prunes: 9, cloves: 0.1, ricecake: 9, string: 28,
  olives: 4, apricots: 7, broth: 480, chickenstock: 480, beefstock: 480, // one stock cube makes about 2 cups
};
// Typical grams of one cup, for foods that weigh much more or less than water.
export const CUP = {
  buckwheat: 120, pecans: 109, condensed: 306, blackbeans: 172, kidney: 177, chickpeas: 164, whitebeans: 179, fava: 170, sourcream: 230, yogurt: 245, cream: 238,
  flour: 125, sugar: 200, brownsugar: 200, cornstarch: 128, breadcrumbs: 108, rice: 190, quinoa: 170, couscous: 173, bulgur: 140, semolina: 167, cornmeal: 157, oats: 81, gfoats: 81, lentils: 192, splitpeas: 197, granola: 110,
  cheddar: 113, mozz: 113, feta: 150, parm: 80, ricotta: 246, cottage: 225, butter: 227, oil: 216, vegoil: 218, sesameoil: 218, mayo: 220, honey: 336, maple: 315, pb: 258, tahini: 240, creamcheese: 232,
  peanuts: 146, cashews: 137, almonds: 92, walnuts: 100, pinenuts: 135, raisins: 145, apricots: 130, sesame: 144, coconut: 85, capers: 137, olives: 135, chia: 170,
  spinach: 30, kale: 25, lettuce: 50, arugula: 20, cabbage: 89, redcabbage: 89, broccoli: 91, cauli: 107, mushroom: 75, greenbeans: 110, asparagus: 134, snowpeas: 85, sprouts: 104, bokchoy: 70, squash: 140, cherrytom: 149, peas: 145, corn: 165, berries: 150, pineapple: 165, edamame: 155, celery: 101, carrot: 128, onion: 160, redonion: 160, potato: 150, sweet: 133, tomato: 180, pepper: 149, cucumber: 119, zucchini: 124, eggplant: 82, ginger: 96, scallion: 100, leek: 89, shallot: 160, garlic: 136,
  pasta: 100, macaroni: 105, eggnoodles: 60, noodles: 80, chicken: 140, thigh: 140, beef: 225, shrimp: 145, ham: 140, bacon: 110,
  sauerkraut: 142, radish: 116, prunes: 174, riceflour: 158, molasses: 337, lard: 205, peanutoil: 216, mustardseed: 180, cajun: 120, curry: 101, chili: 128, flakes: 85, cumin: 96, paprika: 109, italian: 48, cinnamon: 125, turmeric: 150, coriander: 80, groundginger: 83, garlicpowder: 155, onionpowder: 110, cayenne: 85, allspice: 96, nutmeg: 112, cloves: 104, cardamom: 93, garam: 100, fivespice: 100, oregano: 48, thyme: 43, rosemary: 53, sage: 32, fennelseed: 93, yeast: 150, bakingpowder: 220, bakingsoda: 220, cocoa: 85, coffee: 60,
};
