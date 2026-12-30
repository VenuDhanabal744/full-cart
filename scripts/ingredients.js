import { PIECES } from '../src/data.js';
// What each ingredient name in the recipe source is on our shelves. Anything not matched here keeps its recipe out of the app.
export const STAPLE = /^(sea |kosher |table |coarse |fine )?salt( and pepper)?$|^((boiling|warm|cold|hot|iced?) )?water$|^ice( cubes)?$|^(ground |freshly ground |black )*(black )?pepper(corns)?$|^white pepper$|^seasoning$|^(non-?stick )?(cooking |vegetable |olive )?(oil )?spray|^non-?stick|skewers|toothpicks|^(aluminum )?foil$|parchment|^coconut water$/;

const RULES = `
garlic: garlic|garlic clove|garlic cloves|minced garlic|garlic bulb|garlic gloves|garlic glove
ginger: ginger|ginger paste|fresh ginger|minced ginger|galangal|galangal paste|ginger root|gingerroot|root ginger
onion: onion|onions|chopped onion|white onion|yellow onion|yellow onions|sweet onion|brown onion|white onions|onions brown|spanish onion|medium-sized onion|onion yellow|red union
redonion: red onion|red onions
scallion: spring onion|spring onions|scallion|scallions|green onion|green onions|salad onions|green onion tops
shallot: shallot|shallots|challots|banana shallot
leek: leek|leeks
chives: chives|chopped chive|chive
celery: celery|celery stalk|celery sticks
carrot: carrot|carrots|baby carrots
potato: potatoes|potato|russet potato|floury potatoes|red potatoes|small potatoes|new potatoes|baby new potatoes|jersey royal potatoes|charlotte potatoes|king edward|yukon gold potatoes|chat potatoes|waxy potatoes|baking potatoes|baking potato|salad potatoes|idaho potatoes|medium-sized potatoes|gold potatoes|yukon gold potato|new potato|baby potatoes|russet potatoes
sweet: sweet potatoes|sweet potato|medium-sized sweet potatoes|yams|yam|garnet yams
pepper: yellow pepper|green pepper|red pepper|red peppers|green peppers|bell pepper|bell peppers|red bell pepper|green bell pepper|orange pepper|romano pepper|yellow bell pepper|roasted pepper|mixed peppers|bell pepper any colour|peppers|sweet pepper|sweet peppers|poblano peppers|poblano pepper|peppers any colour|red bell peppers|red pepper roasted|roasted red peppers|roasted red bell peppers
chile: red chilli|green chilli|chilli|chillies|red chillies|green chillies|birds-eye chillies|bird's eye chilli|jalapeno|jalapeño|jalapenos|serrano|red chili|green chili|thai chilli|chili|chilies|green chilies|jalapeño peppers|jalapeño pepper|jalapeno pepper|jalapeno peppers|serrano chile pepper|serrano chile|chili pepper|chili peppers|chile pepper|chile peppers|chilli pepper|green chili peppers|serrano peppers
habanero: scotch bonnet pepper|scotch bonnet|habanero|habanero pepper
tomato: tomato|tomatoes|plum tomatoes|vine tomatoes|roma tomatoes|baby plum tomatoes|large tomatoes|tomatoes fresh|beef tomatoes|roma tomato|tomatoes plum
cherrytom: cherry tomatoes|grape tomatoes|cherry tomato|baby tomatoes
tomatoes: chopped tomatoes|tinned tomatos|diced tomatoes|canned tomatoes|crushed tomatoes|tinned tomatoes|passata|tomato sauce|tomato passata|chopped tomatoes canned|stewed tomatoes|crushed tomato|diced tomato|tin of chopped tomatoes|tomato purée passata|tomatoes with green chilies|diced tomatoes with green chilies|tomatoes canned diced
paste: tomato puree|tomato paste|tomato purée|red pepper paste
ketchup: tomato ketchup|ketchup
cucumber: cucumber|cucumbers
lettuce: lettuce|iceberg lettuce|romaine lettuce|little gem lettuce|lettuce leaves|cos lettuce|salad greens|mixed salad leaves|salad leaves|spring mix lettuce|spring mix|mixed lettuce greens|mixed salad greens|mixed greens|lettuce greens|watercress|romaine|lettuce head|salad mix
arugula: rocket|arugula
spinach: spinach|baby spinach|callaloo|greens|spinach leaves|leaf spinach|baby spinach leaves
kale: kale|collard greens|spring greens|swiss chard|chard|kale leaves|cavolo nero|collard green|mustard greens
cabbage: cabbage|white cabbage|savoy cabbage|napa cabbage|chinese leaf|hispi (sweetheart) cabbage|green cabbage
redcabbage: red cabbage
broccoli: broccoli|tenderstem broccoli|broccoli florets|broccoli floret|broccoli crowns|broccoli head
cauli: cauliflower|cauliflower florets|cauliflower head
bokchoy: pak choi|baby pak koi|bok choi|bok choy|chinese broccoli
mushroom: mushrooms|mushroom|chestnut mushroom|chestnut mushrooms|shiitake mushrooms|button mushrooms|oyster mushrooms|white mushrooms|portobello mushrooms|closed-cup mushrooms|cup mushrooms|cup|cremini mushrooms|shiitake mushroom|portobello mushroom
greenbeans: green beans|french beans|fine beans|chinese long beans|runner beans
snowpeas: sugar snap peas|snow peas|mangetout|sugar-snap peas|sugar snap pea|snow pea|pea pods|mange tout
sprouts: bean sprouts|beansprouts
zucchini: courgettes|courgette|zucchini|summer squash|zucchini squash|opo squash|chayote squash|chayote|squash summer
eggplant: aubergine|egg plants|eggplant|aubergines|chinese eggplants|japanese eggplants|eggplants|chinese eggplant|japanese eggplant
squash: butternut squash|squash|pumpkin|pumpkin puree|winter squash|acorn squash|butternut squash cubes|pumpkin pureed
fennel: fennel|fennel bulb
beet: beetroot|beets|beet|cooked beetroot
turnip: swede|turnips|turnip|celeriac|parsnips|parsnip|rutabaga
asparagus: asparagus
avocado: avocado|avocados
lemon: lemon|lemons|lemon juice|lemon zest|juice of lemon|lemon rind|lemon peel|lemon wedges
lime: lime|lime peel|lime rind|limes|lime juice|lime zest
orange: orange|oranges|orange juice|orange zest|orange peel|mandarin oranges|tangerines|tangerine|clementines|satsumas
apple: apples|apple|bramley apples|braeburn apples|granny smith apple|eating apple|eating apples|apple medium|red apple
banana: banana|bananas
mango: mango
pineapple: pineapple|pineapple chunks
berries: blueberries|strawberries|raspberries|mixed berries|frozen berries|summer berries|blackberries|berry|raspberry|strawberry|blueberry|forest fruits
cilantro: cilantro|coriander leaves|cilantro leaves|fresh coriander|chopped coriander|fresh cilantro|cilantros|coriander fresh|coriander stalks
parsley: parsley|chopped parsley|freshly chopped parsley|flat leaf parsley|fresh parsley
mint: mint|fresh mint|mint leaves|dried mint
basil: basil|basil leaves|fresh basil|thai basil
dill: dill|fresh dill|dried dill
lemongrass: lemongrass|lemongrass stalks
chicken: chicken breast|chicken breasts|chicken|boneless skinless chicken breast|boneless chicken|chicken breast fillets|chicken breast fillet|roast chicken breasts|chicken breast halves|chicken breast meat|chicken tenders|chicken meat|chicken strips|chicken breasts strips|cooked chicken|cooked chicken breast
thigh: chicken thighs|chicken thigh|boneless chicken thighs|chicken thigh fillets|chicken thighs with bone
wholechicken: whole chicken
drumstick: chicken legs|chicken drumsticks|chicken drumstick|drumsticks
wings: chicken wings
turkey: turkey mince|minced turkey|ground turkey|turkey|turkey mince breast|minced turkey breast|turkey breast mince|ground turkey breast|ground chicken|chicken mince|turkey meat
beef: ground beef|minced beef|beef mince|lean minced steak|lean minced beef|any type of mince|mince|beef hamburger|hamburger|hamburger meat
steak: sirloin steak|flank steak|beef fillet|rump steak|beef flank steak|ribeye steak|skirt steak|beef cutlet|beef sirloin|sirloin steak tips|skirty steak|fillet of steak|beef steak|beef top sirloin|beef top round|top sirloin steak|top round steak|round steak|flank steaks|sirloin|beef sirloin steak|beef flank|beef strips|frying steak|top round beef|rump steaks|beef round steak
chuck: beef|beef shin|stewing beef|braising steak|beef chuck|beef stew meat|chuck roast|topside beef|stewing steak|beef stewing meat|stew beef|beef stewing steak
brisket: beef brisket
pork: pork chops|pork tenderloin|pork loin|pork fillet|pork|pork steaks|pork loin chops|pork tenderloins|pork loin steaks|pork loin chop|pork chop
porkshoulder: pork shoulder|pork shoulder steaks|pork stew meat
porkbelly: pork belly slices|pork belly
groundpork: ground pork|minced pork|pork mince
sausage: sausages|pork sausages|italian fennel sausages|italian sausage|sausage
bacon: bacon|bacon lardon|lardons|streaky bacon|pancetta|bacon lardons|back-bacon rashers|back bacon|back bacon rashers|bacon rashers|back-bacon|turkey bacon
ham: ham|smoked ham|jamón ibérico|serrano ham|parma ham|prosciutto|cooked ham|jamon serrano|ham slices|roast ham|wafer-thin ham slices|wafer-thin ham
chorizo: chorizo
lamb: lamb mince|minced lamb|ground lamb|lamb mince lean
lambleg: lamb|lamb leg|lamb shoulder|lamb steaks|lamb neck|lamb loin chops|lamb chops|stewing lamb|lamb neck fillet|lamb leg steaks|lamb stew meat
salmon: salmon|salmon fillet|salmon fillets|salmon steaks|salmon fillets skinless|wild salmon fillets
smoked: smoked salmon
cod: snapper fillets|skinless white fish|white fish|cod|haddock|hake|fish fillet|white fish fillets|sea bass|cod fillet|barramundi|cod fillets|fish|sea bass fillets|monkfish|red snapper|sea bass fillet|haddock fillets|haddock fillet|smoked haddock|catfish|mahi-mahi|fish fillets|fish steaks|cod fillets skinless|catfish fillets|halibut|snapper|pollock|coley|pollock fillets|firm white fish|mahi mahi|sea bass fillets skinless|white fish fillet
tilapia: tilapia|tilapia fillets|tilapia fillet
shrimp: prawns|king prawns|raw king prawns|raw tiger prawns|tiger prawns|shrimp|raw frozen prawns|large prawns|cooked prawns|jumbo shrimp|large shrimp|jumbo shrimps|peeled prawns|shrimps|prawn|cooked shrimp
squid: squid|baby squid
mussels: mussels
clams: clams
tuna: tuna|tuna in spring|tinned tuna|canned tuna|tuna in water|tuna in springwater|tuna in spring water|tuna chunks|light tuna|chunk light tuna|albacore tuna|tuna fish
anchovy: anchovy fillet|anchovies|anchovy fillets|anchovy
egg: egg|eggs|free-range egg, beaten|free-range eggs, beaten|boiled eggs|hard boiled eggs|large eggs|egg yolks|egg yolk|egg white|egg whites|egg wash|beaten egg|quail eggs|medium-sized eggs|egg substitute|eggs beaten|egg beaten|hardboiled eggs|hard-boiled eggs|hard-cooked eggs|egg medium
milk: milk|whole milk|semi-skimmed milk|skimmed milk|full fat milk|1%-fat milk|1% milk|2% milk|fat milk|1% fat milk
cream: clotted cream|double cream|heavy cream|cream|whipping cream|single cream|thick cream
sourcream: sour cream|creme fraiche|crème fraîche|soured cream|full fat sour cream
yogurt: greek yogurt|yogurt|natural yoghurt|full fat yogurt|plain yogurt|strained yoghurt|yoghurt|greek yoghurt|greek-style yoghurt|greek style yoghurt|greek-style yogurt|yoghurts|plain yoghurt|0%-fat greek yoghurt
butter: butter|unsalted butter|melted butter|salted butter|ghee|lower-fat spread|spread|margarine|buttery spread
cheddar: anejo cheese|cheddar cheese|cheddar|cheese|shredded mexican cheese|colby jack cheese|monterey jack cheese|grated cheese|hard cheese|cheddar-style cheese|jack cheese|mexican cheese|mexican blend cheese|colby cheese
swiss: gruyère|gruyere|swiss cheese|gouda cheese|emmental|edam|gruyere cheese
parm: parmesan|parmesan cheese|pecorino|parmigiano-reggiano|grated parmesan|parmesan cheeses|parmesan cheese grated|romano cheese
mozz: mozzarella|mozzarella balls|mozzarella cheese|mozzarella cheeses|part-skim mozzarella cheese|part-skim mozzarella|skim mozzarella
feta: feta|queso fresco|feta cheese|cotija cheese|cotija
goatcheese: goats cheese|goat cheese
ricotta: ricotta|part-skim ricotta cheese|ricotta cheese
creamcheese: cream cheese|mascarpone|soft cheese|medium-fat soft cheese|light soft cheese
cottage: cottage cheese|cottage cheeses
paneer: paneer
tofu: tofu|firm tofu|silken tofu|extra firm tofu|extra-firm tofu|soft tofu
bread: toast|bread|white bread|rye bread|wholemeal bread|sliced bread|sourdough bread|crusty bread|stale bread|wheat bread|toast bread|multigrain bread|wheat toast|bread slices
baguette: baguette|french baguette|french bread|ciabatta
bun: sesame seed burger buns|burger buns|buns|bread rolls|hamburger buns|brioche buns|wheat hamburger buns|wheat buns|wheat burger buns|rolls|bread roll|burger bun
pita: pita bread|pitta bread|flatbreads|flatbread|pita pockets|pitta breads|pittas|pitta|pita breads|wheat pita bread|naan breads mini|whole wheat pita
naan: naan bread|naan breads|mini naan breads|naans|naan
tortilla: flour tortilla|flour tortillas|tortillas|tortilla wraps|flour tortillas|soft flour tortillas|tortilla wraps|wraps|wrap|square wraps|wholemeal wrap|wheat tortillas|wheat tortilla|wheat flour tortillas
corntort: corn tortillas|corn tortilla|tostada shells|corn tostadas|taco shells
flour: flour|plain flour|all purpose flour|all-purpose flour|self-raising flour|strong white bread flour|bread flour|white flour|self raising flour|wheat flour|wheat flour|white whole wheat flour|pastry flour|wheat pastry flour
cornmeal: cornmeal|polenta|masarepa|white cornmeal|fine yellow cornmeal|grits
semolina: semolina|semolina flour
cornstarch: cornstarch|corn flour|cornflour|corn starch|starch|potato starch|corn starch
breadcrumbs: breadcrumbs|panko breadcrumbs|bread crumbs|panko|breadcrumb|panko bread crumbs|wheat bread crumbs|bread crumb|wheat breadcrumbs
rice: rice|basmati rice|jasmine rice|long grain rice|paella rice|sushi rice|white rice|brown rice|arborio rice|risotto rice|cooked rice|steamed rice|easy-cook rice|easy-cook long grain rice|wild rice|short grain brown rice|brown basmati rice|instant brown rice
noodles: rice noodles|vermicelli rice noodles|brown rice noodle|rice stick noodles|rice vermicelli|flat rice noodles
eggnoodles: noodles|egg noodles|udon noodles|ramen noodles|egg noodle|medium egg noodles|soba noodles|soba|chow mein noodles|asian noodles|ramen
pasta: spaghetti|linguine pasta|linguine|fettuccine|vermicelli pasta|tagliatelle|vermicelli|wheat spaghetti|angel hair pasta|spaghetti pasta|wheat linguine
macaroni: macaroni|penne rigate|penne|rigatoni|farfalle|bowtie pasta|fusilli|orzo|pasta|pasta shapes|elbow macaroni|penne pasta|pasta shells|rotini|wheat pasta|pasta twists|elbow pasta|bow tie pasta|fusilli pasta|wheat penne|shell pasta|rotini pasta|wheat penne pasta|wheat rotini
lasagna: lasagne sheets|lasagna sheets
couscous: couscous
bulgur: bulgur wheat|bulgur|freekeh
quinoa: quinoa
oats: oats|rolled oats|oatmeal|porridge oats|ground oats|quick-cooking oats|quick cooking oats|old-fashioned oats|old fashioned oats|old-fashioned rolled oats|high-fibre porridge oats|jumbo rolled|jumbo oats|steel-cut oats|steel cut oats|regular oats
ricepaper: rice paper sheets|rice paper wrappers
puffpastry: puff pastry
piecrust: shortcrust pastry|ready rolled shortcrust pastry|pie crust
lentils: lentils|brown lentils|green lentils|red lentils|french lentils|puy lentils|split lentils
splitpeas: split peas|yellow split peas|green split peas|dried split peas|toor dal
chickpeas: chickpeas|chick peas|garbanzo beans|garbanzos|garbanzo
kidney: kidney beans|red kidney beans|pinto beans|dark red kidney beans|red beans|pink beans|pinto bean|small red beans|kidney bean
blackbeans: black beans|black bean
whitebeans: cannellini beans|butter beans|haricot beans|white beans|navy beans|great northern beans|dried white beans|dried white navy beans|cannellini|great northern bean|lima beans|butter bean|navy bean|borlotti beans|haricot bean|flageolet beans
peas: peas|frozen peas|petits pois|garden peas|petit pois|green peas|peas green
corn: sweetcorn|corn|canned corn|frozen corn|corn on the cob|corn kernels|sweetcorn kernels|corn kernel|whole kernel corn|ears corn|corn ears|ears of corn
broth: vegetable stock|vegetable stock cube|vegetable broth|hot vegetable stock|vegetable bouillon|vegetable or chicken stock|veg stock|vegetable stock cubes|stock|bouillon|vegetable bouillon powder|broth
chickenstock: chicken stock|chicken stock cube|chicken broth|hot chicken stock|chicken stock concentrate|chicken bouillon|chicken stock cubes|chicken broths
beefstock: lamb stock cube|beef stock|beef broth|lamb stock|beef stock cube|beef stock concentrate|hot beef stock|unsalted beef stock|beef bouillon|condensed beef broth|beef broths
fishstock: fish stock|seafood stock
cocomilk: coconut milk|coconut cream
oil: olive oil|extra virgin olive oil|light olive oil
vegoil: vegetable oil|oil|sunflower oil|rapeseed oil|canola oil|corn oil|neutral oil|frying oil|rapeseed oil or vegetable|grapeseed oil|cooking oil|safflower oil|avocado oil
sesameoil: sesame seed oil|sesame oil|toasted sesame oil
soysauce: soy sauce|dark soy sauce|light soy sauce|low sodium soy sauce|tamari|tamari sauce|soya sauce
fishsauce: fish sauce|thai fish sauce
oystersauce: oyster sauce
hoisin: hoisin sauce
worcester: worcestershire sauce
hotsauce: hotsauce|hot sauce|sriracha|chilli sauce|tabasco sauce|sambal oelek|chili garlic sauce|chili sauce|chilli garlic sauce|tabasco|hot pepper sauce
sweetchili: sweet chilli sauce
harissa: harissa spice|harissa|harissa paste
redcurry: thai red curry paste|red curry paste|panang curry paste|massaman curry paste
greencurry: thai green curry paste|green curry paste
tamarind: tamarind paste|tamarind
bbq: barbeque sauce|bbq sauce|barbecue sauce
mayo: mayonnaise|reduced-calorie mayonnaise|mayonnaise light|light mayo|lower-fat mayonnaise|reduced-fat mayonnaise|low-fat mayonnaise
mustard: mustard|dijon mustard|english mustard|wholegrain mustard|yellow mustard|mustard powder|dijon-style mustard|dijon|english mustard powder|dry mustard|mustard dijon
ricevinegar: rice vinegar|rice wine vinegar|seasoned rice vinegar
vinegar: vinegar|white wine vinegar|red wine vinegar|apple cider vinegar|cider vinegar|white vinegar|sherry vinegar|malt vinegar|red wine vinegars|wine vinegar|distilled vinegar
balsamic: balsamic vinegar|balsamic
whitewine: white wine|dry white wine|dry sherry|sake|rice wine|cooking wine|sherry|shaoxing wine|sweet sherry
redwine: red wine
mirin: mirin
beer: beer|lager|stout
sugar: vanilla sugar|sugar syrup|sugar|caster sugar|granulated sugar|golden caster sugar|white sugar|icing sugar|powdered sugar|palm sugar
brownsugar: brown sugar|light brown soft sugar|dark brown sugar|dark soft brown sugar|muscovado sugar|dark brown soft sugar|light brown sugar
honey: agave syrup|agave nectar|honey|clear honey
maple: maple syrup
peanuts: peanuts|roasted peanut|roasted peanuts|unsalted peanuts|raw peanuts
pb: peanut butter|smooth peanut butter|crunchy peanut butter|creamy peanut butter
cashews: cashew nuts|cashews
almonds: almonds|flaked almonds|sliced almonds|blanched almonds|nuts|slivered almonds|almond|mixed nuts|sliced almond
walnuts: walnuts|walnut|walnut pieces|walnut halves
pinenuts: pine nuts
tahini: tahini|tahini paste
sesame: sesame seed|sesame seeds
raisins: raisins|sultanas|currants|golden raisins|raisin
apricots: dried apricots|apricots|chopped apricots|chopped ready-to-eat apricots
coconut: coconut|dried coconut|desiccated coconut|shredded coconut|coconut flakes|shredded coconuts|coconut shredded
capers: capers|caper
olives: black olives|green olives|kalamata olives|olives|pitted black olives|black olive|kalamata olive|olive|sliced black olives
pickles: dill pickles|gherkins|gherkin relish|pickles
hummus: hummus|houmous|reduced-fat houmous
salsa: salsa|pico de gallo|taco sauce|tomato salsa|fresh salsa|salsa verde
pesto: pesto|green pesto sauce|green pesto|pesto sauce|red pesto|basil pesto
kimchi: kimchi|kimchee
yeast: yeast|instant yeast|fast action yeast|dried yeast|dry yeast|active dry yeast
bakingpowder: baking powder
bakingsoda: baking soda|bicarbonate of soda
vanilla: vanilla essence|vanilla extract|vanilla
cocoa: cocoa|cocoa powder|cacao powder|ground unsweetened cacao|unsweetened cocoa powder
cumin: cumin|ground cumin|cumin seeds|cumin powder
coriander: ground coriander|coriander seeds|coriander powder
turmeric: turmeric|turmeric powder|ground turmeric
paprika: paprika|smoked paprika|sweet smoked paprika|sweet paprika|hot paprika|hot smoked paprika|hungarian paprika
cayenne: cayenne pepper|red chilli powder|hot chilli powder|cayenne|hot pepper powder
chili: chilli powder|chili powder|chlli powder|chile powder|ancho chili powder
flakes: chilli flakes|red pepper flakes|red chilli flakes|dried chilli flakes|chili flakes|pul biber|crushed red pepper flakes|chile flakes|red chili flakes|crushed red pepper|hot pepper flakes
cinnamon: cinnamon|ground cinnamon|cinnamon stick|cinnamon sticks
allspice: all-spice powder|allspice|ground allspice
nutmeg: nutmeg|ground nutmeg|mace
cloves: cloves|ground clove|clove|ground cloves
cardamom: cardamom|ground cardomom|cardamom pods|ground cardamom
garam: garam masala
curry: curry powder|jamaican curry powder|mild curry powder|medium curry powder|curry
fivespice: chinese 5-spice powder|chinese spice powder|five-spice powder|chinese five spice powder|five spice powder
groundginger: ground ginger|ginger powder
garlicpowder: garlic powder|granulated garlic|garlic granules
onionpowder: onion powder|ground onion
oregano: oregano|dried oregano|marjoram|dried marjoram|ground oregano
italian: italian seasoning|mixed herbs|dried herbs|herbs de provence|dried mixed herbs|herbs mixed|italian herbs|italian herb seasoning
thyme: thyme|fresh thyme|dried thyme|thyme leaves|thyme sprigs
rosemary: rosemary|fresh rosemary|dried rosemary
sage: sage|dried sage
fennelseed: fennel seeds|fennel seed|fennel seeds crushed
bay: bay leaf|bay leaves|whole bay leaves|bay
saffron: saffron
limeleaf: lime leaves|kaffir lime leaves|makrut lime leaves|fresh kaffir leaves
cornedbeef: corned beef
fava: broad beans|fava beans
buckwheat: buckwheat|buckwheat flour
pecans: pecan nuts|pecans
condensed: condensed milk|sweetened condensed milk|condensed milks
peanutoil: peanut oil|ground nut oil|groundnut oil
sauerkraut: sauerkraut
lard: lard
staranise: star anise
mustardseed: powdered mustard seeds|mustard seeds|black mustard seeds|brown mustard seeds
molasses: molasses|dark molasses|black treacle
radish: radish|radishes|daikon radish|daikon
waterchestnut: water chestnut|water chestnuts
prunes: prunes|pitted prunes
kielbasa: kielbasa|kabanos sausages|polish kabanos|smoked sausage
riceflour: rice flour
cajun: cajun|cajun seasoning|cajun spice
bagel: bagels|bagel
muffin: english muffins|english muffin|muffins
turkeybreast: turkey breast|turkey breasts|turkey breast steaks|turkey steaks|turkey breast meat|turkey breast deli meat|deli turkey|turkey slices|deli turkey breast|turkey breast fillets
chickensausage: chicken sausage|turkey sausage|turkey kielbasa|italian turkey sausage|chicken sausages|turkey sausages
tinnedsalmon: wild salmon|canned salmon|pink salmon|red salmon|red or pink salmon|tinned salmon
mackerel: smoked mackerel|mackerel|smoked mackerel fillets|mackerel fillets|smoked mackerel fillet
trout: trout fillets|trout|rainbow trout|trout fillet
vegmince: vegetarian mince|vegan mince|quorn mince|meat-free mince|soya mince|vegetarian or vegan mince
blackeyed: black-eyed peas|black-eyed beans|black eyed peas|black-eyed pea
mixedbeans: mixed beans|beans|mixed bean salad|bean salad|three-bean salad
refried: refried beans|vegetarian refried beans|refried black beans|vegetarian refried black beans
bakedbeans: baked beans|reduced-salt and reduced-sugar baked beans|baked beans in tomato sauce
edamame: edamame|soybeans|soy beans|edamame beans|soya beans
mixedveg: mixed vegetables|mixed vegetable|vegetables|seasonal vegetables|stir-fry vegetables|stir fry vegetables
sproutsb: brussels sprouts|brussels sprout|brussel sprouts
okra: okra|okra fingers
marinara: spaghetti sauce|pasta sauce|marinara sauce|marinara|tomato pasta sauce
pear: pear|pears|asian pear|asian pears
peach: peach|peaches|nectarines|nectarine|canned peaches
grapes: grapes|red grapes|green grapes|seedless grapes
kiwi: kiwi|kiwis|kiwi fruit|kiwifruit
artichoke: artichoke hearts|artichokes
bamboo: bamboo shoots
barley: pearl barley|barley
mixedherbs: fresh herbs|herbs
cranberries: dried cranberries|cranberries
sunseeds: sunflower seeds|pumpkin seeds|mixed seeds|seeds|sunflower seed
buttermilk: buttermilk
chipotle: chipotle peppers in adobo sauce|chipotle peppers in adobe sauce|canned chipotle peppers in adobo sauce|chipotle in adobo|chipotle paste|chipotle peppers|chipotle pepper|chipotle chile
gochujang: gochujang chile paste|gochujang|gochujang paste
currypaste: tikka masala curry paste|jalfrezi curry paste|curry paste|tikka curry paste|korma curry paste|mild curry paste|balti curry paste|tikka paste|madras curry paste|medium curry paste
chutney: mango chutney|chutney
horseradish: horseradish|horseradish sauce
dressing: salad dressing|sesame salad dressing|balsamic vinaigrette|italian dressing|asian salad dressing|ranch dressing|vinaigrette|light salad dressing|caesar dressing
taco: taco seasoning|chili seasoning|package chili seasoning|fajita seasoning|taco seasoning mix|fajita seasoning mix
pumpkinspice: pumpkin pie spice|mixed spice|ground mixed spice|apple pie spice
celeryseed: celery seed|celery seeds|celery salt
cornflakes: cornflakes|corn flakes|cornflakes cereal|cornflake cereal|bran flakes
pancakemix: pancake mix|baking mix|biscuit mix
pizzabase: pizza bases|pizza base|pizza crust|pizza dough|thin and crispy pizza bases|pizza crusts
wheatgerm: wheat germ|bran|wheat bran
creamsoup: cream of mushroom soup|cream of chicken soup|condensed soup|cream of celery soup
tomatosoup: tomato soup|condensed tomato soup
nori: nori|nori sheets|seaweed
evap: evaporated milk
oatmilk: soy milk|almond milk|oat milk|soya milk|non-dairy milk
granola: granola|muesli
scallops: scallops
`;
const NAMES = new Map(RULES.trim().split('\n').flatMap((l) => { const i = l.indexOf(':'); return l.slice(i + 1).split('|').map((n) => [n.trim(), l.slice(0, i)]); }));

export function foodFor(name, measure) {
  const spoon = /tsp|teaspoon|tbs|tbls|tablespoon|pinch|dash/.test(measure);
  if (name === 'pepper') return /^\d+( (large|medium|small|chopped|sliced|whole).*)?$/.test(measure) ? 'pepper' : '';
  if (name === 'red pepper' && spoon) return 'flakes';
  // The source calls both the leaves and the spice "coriander".
  if (name === 'coriander') return spoon && !/chop|fresh|lea/.test(measure) ? 'coriander' : 'cilantro';
  if (name === 'cloves' && /garlic|crush|mince/.test(measure)) return 'garlic';
  if (name === 'chicken' && /\d+ pieces/.test(measure)) return 'chicken';
  if (name === 'chicken' && /whole/.test(measure)) return 'wholechicken';
  if (name === 'fennel' && spoon) return 'fennelseed';
  if (NAMES.has(name)) return NAMES.get(name);
  if (/vegetable or \w+ stock/.test(name)) return 'broth'; // splitting this at "or" would leave "vegetable"
  // Free text: try each part of the line, and accept it only when every other word just describes that food.
  for (const part of name.replace(/\([^)]*\)/g, ' ').split(/,| - | – |;| or | plus /)) {
    const plain = part.replace(/[^a-zà-ÿ'% \d-]/g, ' ').replace(/\s+/g, ' ').trim(), bare = plain.split(' ').filter((w) => !WORDS.has(w) && !/^\d/.test(w)).join(' ');
    if (STAPLE.test(plain) || STAPLE.test(bare) || (!bare && /pepper|salt|water/.test(plain))) return '';
    for (const x of [plain, bare]) for (const y of [x, x.replace(/ies$/, 'y'), x.replace(/oes$/, 'o'), x.replace(/s$/, ''), `${x}s`]) if (NAMES.has(y)) return NAMES.get(y);
    if (bare) return undefined; // the first part that names something decides, so an unknown food is never read as its alternative
  }
  return undefined;
}
// Words that describe a food without changing which one it is.
const WORDS = new Set('fresh freshly frozen dried canned tinned large small medium big thin thick baby whole raw ripe firm lean extra-lean extra low low-fat lower-fat reduced-fat reduced-salt reduced reduced-sodium low-sodium low-salt lower-salt no-salt-added unsalted salted nonfat non-fat fat-free lowfat light semi-skimmed skimmed skim fat free sodium salt no added sugar organic chopped finely roughly thinly coarsely sliced diced cubed minced crushed grated shredded peeled trimmed drained rinsed cooked uncooked boneless skinless skin-on bone-in halved quartered cut into pieces chunks strips cubes wedges slices rings florets leaves leaf of and in the a an about for to serve garnish taste optional your favourite favorite mixed assorted plain unsweetened good quality washed deseeded cored stoned pitted softened melted beaten squeezed packed handful bunch sprig sprigs clove cloves head stalk stalks stick sticks bulb piece inch cm size sized cold hot warm boiled poached steamed toasted roasted ground natural water with from or left leftover own juice zest topping spare can jar bag scrubbed clean very few more less not such as pack packet part half round flat flat-leaf curly red green yellow white brown black orange purple russet easy quick instant long grain long-grain wholemeal wholewheat whole-wheat wholegrain whole-grain strong mild mature reduced-fat unpeeled ripe medium-sized thumb-sized defrosted thawed wafer-thin chunk each side stoneground any colour color type if possible low-calorie reduced-calorie lower-sugar no-added-sugar plump easy-cook easy cook wafer standard shredded cube cubes golden springwater ready-rolled chunky vegetarian as  pre-cooked ready-cooked ready-to-eat part-skim fully seeded stemmed cooled flaked mashed julienned heads lightly thick-cut center-cut extra-firm'.split(' '));

// Typical grams of one piece.
export const EACH = {
  ...Object.fromEntries(Object.entries(PIECES).map(([id, [g]]) => [id, g])),
  onion: 150, redonion: 150, shallot: 30, leek: 150, scallion: 15, celery: 45, carrot: 61, potato: 213, sweet: 200, pepper: 150, chile: 15, habanero: 8, tomato: 120, cherrytom: 15, cucumber: 300, zucchini: 200, eggplant: 450, fennel: 235, beet: 82, turnip: 122, avocado: 200, lemon: 90, lime: 65, orange: 140, apple: 182, banana: 118, mango: 300, lemongrass: 20, garlic: 4, squash: 900, cabbage: 900, redcabbage: 900, lettuce: 450, broccoli: 400, cauli: 800, bokchoy: 200, mushroom: 18, asparagus: 16,
  egg: 50, bacon: 24, shrimp: 15, squid: 150, anchovy: 4,
  bread: 38, gfbread: 38, baguette: 280, gfbread2: 230, bun: 55, pita: 60, naan: 90, tortilla: 45, corntort: 26, bagel: 100, ricepaper: 10, lasagna: 18, pickles: 65, bay: 1, cinnamon: 3, cardamom: 0.2, staranise: 1, limeleaf: 0.5, pecans: 2, chorizo: 100, tofu: 400, corn: 100, radish: 10, prunes: 9, cloves: 0.1, ricecake: 9, string: 28,
  olives: 4, apricots: 7, broth: 480, chickenstock: 480, beefstock: 480, // one stock cube makes about 2 cups
  turkeybreast: 150,  muffin: 57, pear: 178, peach: 150, kiwi: 75, grapes: 5, okra: 12, sproutsb: 19, pizzabase: 200, artichoke: 120, chipotle: 10, nori: 3,
};
// Typical grams of one cup, for foods that weigh much more or less than water.
export const CUP = {
  buckwheat: 120, pecans: 109, condensed: 306, // A cup of drained beans is about two thirds of a can, and cans are counted here at their full 400 g.
  blackbeans: 265, kidney: 265, chickpeas: 265, whitebeans: 265, blackeyed: 265, mixedbeans: 265, bakedbeans: 260, refried: 240, fava: 170, sourcream: 230, yogurt: 245, cream: 238,
  flour: 125, sugar: 200, brownsugar: 200, cornstarch: 128, breadcrumbs: 108, rice: 190, quinoa: 170, couscous: 173, bulgur: 140, semolina: 167, cornmeal: 157, oats: 81, gfoats: 81, lentils: 192, splitpeas: 197, granola: 110,
  cheddar: 113, mozz: 113, feta: 150, parm: 80, ricotta: 246, cottage: 225, butter: 227, oil: 216, vegoil: 218, sesameoil: 218, mayo: 220, honey: 336, maple: 315, pb: 258, tahini: 240, creamcheese: 232,
  peanuts: 146, cashews: 137, almonds: 92, walnuts: 100, pinenuts: 135, raisins: 145, apricots: 130, sesame: 144, coconut: 85, capers: 137, olives: 135, chia: 170,
  spinach: 30, kale: 25, lettuce: 50, arugula: 20, cabbage: 89, redcabbage: 89, broccoli: 91, cauli: 107, mushroom: 75, greenbeans: 110, asparagus: 134, snowpeas: 85, sprouts: 104, bokchoy: 70, squash: 140, cherrytom: 149, peas: 145, corn: 165, berries: 150, pineapple: 165, edamame: 155, celery: 101, carrot: 128, onion: 160, redonion: 160, potato: 150, sweet: 133, tomato: 180, pepper: 149, cucumber: 119, zucchini: 124, eggplant: 82, ginger: 96, scallion: 100, leek: 89, shallot: 160, garlic: 136,
  pasta: 100, macaroni: 105, eggnoodles: 60, noodles: 80, chicken: 140, thigh: 140, beef: 225, shrimp: 145, ham: 140, bacon: 110,
  sauerkraut: 142, radish: 116, prunes: 174, riceflour: 158, molasses: 337, lard: 205, peanutoil: 216, mustardseed: 180, cajun: 120, curry: 101, chili: 128, flakes: 85, cumin: 96, paprika: 109, italian: 48, cinnamon: 125, turmeric: 150, coriander: 80, groundginger: 83, garlicpowder: 155, onionpowder: 110, cayenne: 85, allspice: 96, nutmeg: 112, cloves: 104, cardamom: 93, garam: 100, fivespice: 100, oregano: 48, thyme: 43, rosemary: 53, sage: 32, fennelseed: 93, yeast: 150, bakingpowder: 220, bakingsoda: 220, cocoa: 85, coffee: 60,
  mixedveg: 140, okra: 100, sproutsb: 88, grapes: 151, pear: 140, peach: 154, kiwi: 180, artichoke: 168, bamboo: 150, barley: 190, cranberries: 120, sunseeds: 140, buttermilk: 245, dressing: 240, marinara: 250, salsa: 250, taco: 130, cornflakes: 28, pancakemix: 125, wheatgerm: 80, creamsoup: 240, tomatosoup: 240, turkeybreast: 140, turkey: 225, hummus: 246, chutney: 320, mixedherbs: 40, tinnedsalmon: 150, evap: 252, currypaste: 256, oatmilk: 243, vegmince: 120, horseradish: 240, chipotle: 240, celeryseed: 104, pumpkinspice: 90,
};
