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

## What's at home

Stores sell whole packs, so most weeks leave food over. "Finish this week" asks which meals you made and when you shopped, then keeps the leftovers under "At home". Next week uses them up first and leaves them off the list. Anything past its rough shelf life isn't counted on until you say it's fine or frozen. It is saved in the browser, so each device keeps its own. Pack sizes for Costco and Sam's Club are typical ones, not live.

## Recipes

Every breakfast, lunch and dinner comes from [TheMealDB](https://www.themealdb.com) and links to the original recipe. Photos are in `public/photos/`. Instructions belong to their authors, so they are loaded from TheMealDB when you open a recipe and need a connection. The source gives no helpings, nutrition or times, so those are our estimates. Allergens are matched from the ingredient list and the steps, so with a serious allergy, read the original recipe too.

`node scripts/recipes.js` rebuilds `src/recipes.json` and downloads any missing photos. Coffees, snacks and shakes are our own simple ideas.

## Live prices

Kroger, Ralphs, Fred Meyer, King Soopers, Smith's, Fry's, Harris Teeter and QFC share one official price service.

1. Create a free account at https://developer.kroger.com and register an app with the **Products** and **Locations** APIs (Production).
2. Copy `.env.example` to `.env.local` and paste in the client ID and secret.
3. Restart `npm run dev`. Those stores now ask for a ZIP code and use that location's shelf prices.

The keys stay in the small server in `server/`, never in the browser. Kroger's terms allow personal use but not saving copies of its prices or showing them publicly, so prices are fetched fresh and only held while the page is open. Read the terms before putting this online for others.

Other chains don't offer a public price service, so their prices are estimates. Tap any price on the grocery list to correct it, and the app remembers it for that store.

The version in the footer comes from `package.json`: raise it with each release. Foods, estimates, stores and dietary rules are in `src/data.js`. What counts as a match for each ingredient is in `server/find.js`. Store logos are in `public/logos/` and belong to their companies.
