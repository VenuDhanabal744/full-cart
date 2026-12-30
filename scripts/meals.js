// Where each dish belongs, decided by hand. Anything not listed is a dinner. Desserts and sides stay out unless they are listed here.
const list = (slot, names) => names.trim().split('\n').map((n) => [n.trim(), slot]);
export const MEAL = Object.fromEntries([
  ...list('b', `
Bread omelette
Breakfast Potatoes
Dutch poffertjes (mini pancakes)
English Breakfast
Full English Breakfast
Flija Layered Pancake / Crepe
Fruit and Cream Cheese Breakfast Pastries
Grits
High Protein Baked Pancake Bowls
Home-made Mandazi
Jamaican Cornmeal Porridge
Oatmeal pancakes
Rømmegrøt – Norwegian Sour Cream Porridge
Salmon Eggs Eggs Benedict
Smoked Haddock Kedgeree
Torrijas
Torrijas with sherry
Yemeni Lahsa (Elite Shakshuka)
Antiguan Breakfast (Chop Up and ‘Saltfish’)
Banana Pancakes
Pancakes
Blini Pancakes
Beetroot pancakes
Polskie Nalesniki (Polish Pancakes)
Gingerbread Waffles
Cambodian Waffles (Num Poum)
Creamy mango smoothie
French Omelette
Migas
Chakchouka
Shakshouka
Shakshuka
Shakshuka Feta Cheese
Vegetarian Shakshuka
Chorizo, potato & cheese omelette
Spanish Tortilla
Spiced tortilla
Provençal Omelette Cake
Boxty Breakfast
Corned Beef Hash
Ful Medames
Spanish tomato bread with jamón Serrano
Pa Amb Tomaquet (Bread with Tomato)
Gallo pinto
Salt cod tortilla
Pisto con huevos
Dutch Spiced Breakfast Cake (Ontbijtkoek)
Jamaican Banana Fritters
`),
  ...list('l', `
Aubergine & hummus grills
Aubergine couscous salad
Cucumber & fennel salad
Papaya salad
Pomegranate salad
Potato Salad (Olivier Salad)
Shopska Salad
Sweet potato salad
Thai rice noodle salad
Spicy North African Potato Salad
Liegeoise Salad
Egg Drop Soup
Falafel Pita Sandwich with Tahini Sauce
Falafel
Vietnamese veg parcels
Chicken Quinoa Greek Salad
Chicken Salad With Mushrooms and Bacon
Vietnamese chicken salad
Chick-Fil-A Sandwich
Num Pang – Cambodian Baguette Sandwich
Shawarma
Steak & Vietnamese noodle salad
Chivito sandwich
Roti john
Hot cumin lamb wrap with crunchy slaw & spicy mayo
Bang bang prawn salad
Mediterranean Pasta Salad
Noodle bowl salad
Prawn & noodle salad with crispy shallots
Salmon Avocado Salad
Salmon noodle wraps
Sauerkraut and Fish Salad
Squid, chickpea & chorizo salad
Tuna Nicoise
Tuna and Egg Briks
Vietnamese prawn spiralized rolls
Sushi
Chorizo & tomato salad
Chorizo & soft-boiled egg salad
Choripán
Cuban Sandwich
Open-faced Sandwich With Potato
Vietnamese pork salad
Warm roast asparagus salad
Zapiekanki
Turkey Bánh mì
Vegan banh mi
Grilled Mac and Cheese Sandwich
Lasagna Sandwiches
Simple heart of palm & tomato salad
Quick gazpacho
Ajo blanco
Cottage Cheese And Feta Stuffed Peppers
Hodge Podge
Flamiche
Macaroni Pie
Classic Potato Salad
Cayman Style Potato Salad
Bulgarian Green Salad
Hummus
Algerian Flafla (Bell Pepper Salad)
Tangy carrot, cabbage & onion salad
Tangy cabbage slaw
Creamy Tomato Soup
Clear Soup with Semolina Dumplings
Corned Beef and Cabbage Sandwich
Portuguese prego with green piri-piri
Torta de fiambre
Nordic smørrebrød with asparagus and horseradish cream
Rice paper dumplings
Codfish deviled eggs
Kumpir
Silken Tofu with Sesame Soy Sauce
`),
  ...list('m', `
Aussie Burgers
Beef Banh Mi Bowls with Sriracha Mayo, Carrot & Pickled Cucumber
Beef Lo Mein
Beef and Broccoli Stir-Fry
Beef pho
Big Mac
Shawarma chuck roast wrap
Szechuan Beef
Thai beef stir-fry
Turkish lahmacun
BEEF LOK LAK (Lok Lak Sach Ko)
Black Beans Hotpot
Borsch
Beetroot Soup (Borscht)
Cabbage Soup (Shchi)
Chickpea Fajitas
Chinese Tomato Egg Stir Fry
Creamy Corn Soup Recipe
Dal fry
Easy White Bean Soup
Kidney Bean Curry
Koshari
Leblebi Soup
Moroccan Carrot Soup
Rice and Beans
Jamaican Rice and Peas
Jamaican Instant Pot Rice and Beans
Spicy Arrabiata Penne
Summer Pistou
Tahini Lentils
Thai coconut & veg broth
Thai pumpkin soup
Tofu, greens & cashew stir-fry
Vegetarian Chilli
Vietnamese-style veggie hotpot
Yaki Udon
Ribollita
Smoky Lentil Chili with Squash
Carrot and Bean Fritters
Tamiya
Chicken Congee
Chicken Couscous
Chicken Fajita Mac and Cheese
Chicken Fried Rice
Chicken Shawarma with homemade garlic herb yoghurt sauce
Nom Banh Chok – Cambodian Noodle Soup
Pad See Ew
Rosol (Polish Chicken Soup)
Smoky chicken skewers
Stir-fried chicken with chillies & basil
Thai green chicken soup
Tom kha gai
Chicken Lollipop
Extra crispy chicken wings
Red curry chicken kebabs
Thai chicken cakes with sweet chilli sauce
Lamb Tzatziki Burgers
Lamb and Lemon Souvlaki
Adana kebab
kofta burgers
Cajun spiced fish tacos
Honey Teriyaki Salmon
Laksa King Prawn Noodles
Mee goreng mamak
Pad Thai
Prawn stir-fry
Salmon noodle soup
Shrimp Chow Fun
Shrimp With Snow Peas
Singapore Noodles with Shrimp
Spicy Thai prawn noodles
Thai curry noodle soup
Thai fried rice with prawns & peas
Thai-style fish broth with greens
Tom yum (hot & sour) soup with prawns
Tom yum soup with prawns
Fish Soup (Ukha)
Egg Foo Young
Drunken noodles (pad kee mao)
BBQ Pork Sloppy Joes
Barbecue pork buns
Chickpea, chorizo & spinach stew
Chorizo & chickpea soup
Hot and Sour Soup
Spaghetti with Spanish flavours
Vietnamese Grilled Pork (bun-thit-nuong)
Bai Sach Chrouk – Grilled Pork with Rice
Wontons
Ramen Noodles with Boiled Egg
French Lentils With Garlic and Thyme
Pizza Express Margherita
Black Bean soup
Broccoli & Stilton soup
Clam chowder
Oyster Mushroom Soup
Chilli prawn linguine
Fettucine alfredo
Fettuccine Alfredo
Pilchard puttanesca
Spaghetti alla Carbonara
French Onion Soup
Split Pea Soup
Snert (Dutch Split Pea Soup)
Mushroom soup with buckwheat
Corba
Red Peas Soup
Tunisian Lamb Soup
Chorba Hamra bel Frik (Algerian Lamb, Tomato, and Freekeh Soup)
Napa Cabbage with Dried Shrimp
Quick salt & pepper squid
Salt & pepper squid
Lakror me Kungull Summer Squash Pie
`),
]);
// Parts of a meal, party food, breads and sauces rather than a meal.
export const SKIP = new Set(`
Achiote Oil (Aceite Achiotado) Recipe
Ají de Aguacate Recipe (Colombian Spicy Avocado Sauce)
Baingan Bharta
Baked brie with sorrel jam
Beetroot & red cabbage sauerkraut
Bitterballen (Dutch meatballs)
Bolita di Keshi
Chicken Liver Pate Recipe
Conch Fritters
Cream Cheese Tart
Creamy Aji green sauce
Dominican Bakes
Ezme
Frog Legs Recipe in Garlic Butter
Grilled corn with garlic mayo & grated cheese
Ham croquetas
Jamon & wild garlic croquetas
Macaroni Pudding
Madombi: Dumplings from Botswana
Muraba-E-Kadu (Pumpkin Jam)
Padron peppers
Papas Chorreadas Recipe (Potatoes with Cream and Cheese Sauce)
Paracuca (Roasted Peanuts)
Patatas bravas
Air fryer patatas bravas
Poutine
Prahok Ktis – Pork and Coconut Dip
Red onion pickle
Rosemary braised red cabbage with kabanos
Sukuma Wiki
Syrian Bread
Three-cheese souffles
Turkish rice (vermicelli rice)
Ugali – Kenyan cornmeal
Vegan Chocolate Cake
Yorkshire Puddings
user
Sauerkraut pierogii
Antiguan Breakfast (Chop Up and ‘Saltfish’)
Purple sprouting broccoli tempura with nuoc cham
Beetroot latkes
Avocado dip with new potatoes
`.trim().split('\n'));
