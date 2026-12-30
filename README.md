# Full Cart

Answer a few questions, get a week of meals and a grocery list that fits your budget. Works on phone, iPad and Mac.

Try it: https://venudhanabal744.github.io/full-cart/ (estimated prices only)

- `npm run dev` runs it, and prints a Network address you can open on a phone or iPad on the same Wi-Fi
- `npm test` checks budgets, dietary rules and price matching
- `npm run build` makes `dist/`. A static host can serve it, but without live prices
- Pushing to `main` tests, builds and updates the GitHub Pages site

## Planning a whole day

The Extras step adds iced coffee, snacks and protein shakes. "My whole day" sizes meals and adds snacks to land within 10% of a daily calorie target (2,000 to start), inside the same budget and food rules. "Work it out for me" sets a protein goal from body weight and only adds a shake on days when food falls short. These are general figures, not medical advice.

## Changing your mind

Once you have a plan, changing any answer takes you straight back to it. "Find the cheapest store" prices your week at every store with your other answers unchanged.

## Tracking the week

"My ingredients", next to your meals, is what's in your kitchen now. Ticking a grocery adds it, and pressing Done on a dish takes out what it used. If you hadn't ticked something the dish needed, Done ticks it for you, since you must have had it. Pressing Done again puts everything back.

Meat and fish are counted in pieces, like 8 chicken thighs, on the list, in recipes and in your kitchen. Packs are sold by weight, so the counts use a typical size (`PIECES` in `src/data.js`), and the pack you buy may hold one more or one fewer.

Stores sell whole packs, so most weeks leave food over. "Finish this week" asks about anything you haven't marked, and next week uses up what's left first. The more you have at home, the lower the next week aims to cost. **Save ingredients list** gives you a text file of what to buy, by aisle, and what is already at home. Anything past its rough shelf life isn't counted on until you say it's fine or frozen. **Clear all ingredients** empties your kitchen and unticks your groceries, to start fresh. If the week only fit your budget because of that food, it plans a new one. It is saved in the browser, so each device keeps its own. Pack sizes for Costco and Sam's Club are typical ones, not live.

## Recipes

Every breakfast, lunch and dinner is a published recipe with a photo and a link to the original. They come from:

- [NHS Healthier Families](https://www.nhs.uk/healthier-families/recipes/). Contains public sector information licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
- [EatFresh](https://eatfresh.org). The steps are shortened in our own words (`scripts/steps.json`).
- [TheMealDB](https://www.themealdb.com). Its instructions belong to their authors, so they are loaded when you open a recipe and need a connection.

Servings come from the publisher. Nutrition does too where it's given, and only if our ingredient list adds up to about the same. Otherwise it is added up from the ingredients. When your food rules change an ingredient, the numbers change with it. Allergens are matched from the ingredient list and the steps, so with a serious allergy, read the original recipe too.

`node scripts/recipes.js <folder>` rebuilds `src/recipes.json` and fetches missing photos (on a Mac, which shrinks them). The folder keeps the downloads. Add `--report` to see what was left out and why. Coffees, snacks and shakes are our own simple ideas.

## Live prices

Kroger, Ralphs, Fred Meyer, King Soopers, Smith's, Fry's, Harris Teeter and QFC share one official price service.

1. Create a free account at https://developer.kroger.com and register an app with the **Products** and **Locations** APIs (Production).
2. Copy `.env.example` to `.env.local` and paste in the client ID and secret.
3. Restart `npm run dev`. Those stores now ask for a ZIP code and use that location's shelf prices.

The keys stay in the small server in `server/`, never in the browser. Kroger's terms allow personal use but not saving copies of its prices or showing them publicly, so prices are fetched fresh and only held while the page is open. Read the terms before putting this online for others.

Other chains don't offer a public price service, so their prices are estimates. Tap any price on the grocery list to correct it, and the app remembers it for that store.

The version in the footer comes from `package.json`: raise it with each release. Foods, estimates, stores and dietary rules are in `src/data.js`. What counts as a match for each ingredient is in `server/find.js`. Store logos are in `public/logos/` and belong to their companies.
