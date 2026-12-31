# Chef Sloth

Easy food, desserts and drinks for little work, in one place, on the phone in the kitchen and on the web. Each recipe is a text file in this repo.

**Live:** [alp.isik.no/chef-sloth](https://alp.isik.no/chef-sloth/)

<p align="center">
  <img src="docs/chef-sloth.webp" width="1000" alt="The food on a computer, under its headings, the page of the tiramisu on a phone, and the first page at night with a sleepy sloth on the slider">
</p>

- **A wall of pictures in parts,** with one filter on top: All, Food, Desserts or Drinks, and under the words the parts of that section, such as Breakfast, Italian, No oven or Coffee. A part shows when it has a recipe. Under a word, each part has its heading with its recipes under it. A chosen part and the result of a search are one wall.
- **How lazy are you today?** Slide the sloth to the right: he gets sleepier, and the list keeps only what takes little work with the hands, from 25 minutes down to 5. It works together with the kinds and the search, and it stands in the address.
- **Tried or not:** show all recipes, only the ones that were really made ("Tried by the cook"), or only the other ones ("Not tried yet"). The page of a recipe that nobody made says "Not cooked yet".
- **The picture of a recipe opens large.** Press it, then zoom with two fingers, a double tap, a click or the wheel, and drag to move. The photos are AI-generated, and each page says so.
- **Made for cooking.** Big steps, ingredients to tick off, and the screen stays on. The ticks are still there after a reload, "Start again" clears them, and a day later the recipe starts fresh.
- **The servings change, and the amounts with them,** in the list and in the steps: "Add 2 diced onions" for 6 becomes "Add 4 diced onions" for 12.
- **What can be left out says "optional",** such as the almonds on the korma. These stand at the end of the ingredients, and the steps read right without them.
- **Allergies:** pick once what you can not eat, such as almonds or milk. Recipes that have it in the dish itself leave the list, and one line says how many, with a way to show them. The others get a sign on the tile when something has to be left out ("Leave out the almond flakes") or when a label decides ("Read the label: korma sauce"). The page of the recipe says the same, also at a note that names such a food, and it names what can have traces. The choice stays on this phone, and the dialog says so when the browser could not save it.
- **"Just pick for me" for who is too tired to choose.** The photos roll past and stop on one recipe of the page: with "Drinks" open it is a drink. A recipe that needs something you can not eat never comes, and one with a label to read says so.
- **The search looks in names, addresses, kinds, kitchens, tags and ingredients.** "salcasi" finds "salçası", "italian" finds the bolognese, and "chiken" finds the chicken and says so. "Vegetarian" or "veggie" finds what has no meat or fish in any ingredient, also not in an optional one or in a linked sauce.
- **A shopping list for the week.** "Add to shopping list" on a recipe puts it on, with the servings that the page shows, and a second press takes it off. "Shopping" in the bar opens one list of what to buy, to tick off in the shop. The same food of two dishes is one line: 400 g and 600 g are 1000 g, but two units stay next to each other ("4 tbsp + 180 g flour"). Allergy signs stand on it as on a recipe, a line of your own fits too, and "Send" sends what is still to buy as text. It stays on this phone until "Clear all", which has an undo.
- **Send a recipe:** the button at the top opens the share sheet of the phone. On a computer it copies the link.
- **One page for each drink.** Buttons pick hot or iced and the flavor, and the picture, the amounts and the steps change with them. Each version has its own address. A version with something that you can not eat has no button.
- **Easy dishes and breakfasts only.** Each one says how long the hands are busy, next to the total time, and that is 30 minutes at most. A pot may cook alone for hours.
- **What to serve with it:** the beans show the rice as a card near the top, and the rice points back. A card has the same allergy sign as a tile in the list.
- **A drink or a dessert links to its syrup or sauce,** when that has a recipe of its own. When shops sell it too, the ingredient says "or buy it".
- **Each recipe has its own address,** to send to a friend. The chat shows its photo, its name and its line.
- **Send me a recipe:** a form for who has a good one, with a link at the end of the list and under a search that finds nothing. It makes a text in the form of the recipe files. The share sheet of the phone sends it, a computer copies it, and a link opens an email with it. What is typed stays in the browser until it is cleared.
- **Light and dark,** as the phone is set, with a button to change it. It can go on the home screen.

What comes next is in the [plan](PLAN.md).

## Add a recipe

Make a file in `recipes/`. Its name is the address: `lentil-soup.md` opens at `/lentil-soup/`. Use only a-z, 0-9 and "-".

```
# Lentil soup

also: Mercimek çorbası
kind: dish
group: Turkish
tried: yes
about: Ready before the rice
servings: 4
work: 15 min
time: 40 min
tags: soup, quick

## Ingredients

- 250 g red lentils
- 2 onion(s)
- 3/4 tsp cumin
- 1 tbsp sunflower oil
- salt

## Steps

1. Fry (5 min): Fry {2} chopped onion(s) in 1 tbsp oil.
2. Boil it all for 30 min.

## Notes

- Too thick? Add water.
```

| Part                       | How to write it                                                                                                                                                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `kind`                     | The section: `breakfast`, `dish`, `dessert` or `drink`.                                                                                                                                                                                                                  |
| `tried`                    | `yes` when you made it from this recipe. Not yet: leave the line out, and the page says "Not cooked yet". Each version of a drink has its own.                                                                                                                           |
| `group`                    | Each dish and each drink has one, and nothing else. A dish names its kitchen: `Turkish`, `Italian`, `Greek and Lebanese`, `Indian`, `Asian`, `Mexican`, `American` or `Northern European`. A drink: `Coffee`, `Matcha and tea`, `Treats` or `Syrups and sauces`.         |
| `page`, `choice`, `flavor` | Only for a drink that shares its page with other versions of it. See below.                                                                                                                                                                                              |
| `also`                     | A second name, such as the one in its own language. You can leave it out. The search finds both names.                                                                                                                                                                   |
| `servings`                 | A whole number. For something that is not made in servings, write `makes: 1 loaf` in its place. Then the amounts do not change.                                                                                                                                          |
| `work`                     | Each dish and each breakfast has it, and it is at most `30 min`: how long the hands are busy. Chopping, stirring and standing at the stove count, a pot or an oven that cooks alone does not. The page shows it next to the time. Only the white beans may take 35.      |
| `bought`                   | `yes` when shops sell it too, such as vanilla syrup. Each recipe with a link to it then says "or buy it". Its name must be in `build/foodAllergens.js`, with what the label of a bought one often says. Not sold: leave the line out.                                    |
| `about`, `time`, `tags`    | You can leave them out. A comma stands between two tags.                                                                                                                                                                                                                 |
| `serve with`               | The dishes that you eat with this one, by their file names, with a comma between two: `rice-pilaf, green-salad`. Each one has a recipe of its own. Write it in one of the two files: the other page then shows "Goes with" by itself. You can leave it out.              |
| `glass`, `size`            | Only for a drink: what one serving goes in, such as `mug` and `350 ml`. You can leave them out.                                                                                                                                                                          |
| Ingredients                | One on each line, with the amount first: `700 g beef`, `3/4 tsp paprika`, `1 1/2 dl milk`, `4-5 dates`, `~40 g walnuts`, or only `salt`. An ingredient with a recipe of its own gets a link, with the file name of that recipe: `2 tbsp [vanilla syrup](vanilla-syrup)`. |
| Steps                      | One on each line, with its number. A step can start with a short name, a time in brackets and a colon.                                                                                                                                                                   |
| Notes                      | You can leave them out.                                                                                                                                                                                                                                                  |

The lazy slider on the first page uses `work`. A dessert without it shows only when the slider is off, a drink without it counts as 5 minutes, and a syrup with its `time`.

Two or more drinks can share one page, each with a file of its own. `iced-vanilla-latte.md` says:

```
page: Latte
choice: Iced
flavor: Vanilla
```

The page has the name Latte, and a button for each choice and each flavor. Use both fields or one of them, the same in every file of the page. All of these files are in the same group, and each mix of a choice and a flavor needs a file. The words for the buttons and their order stand in `src/kinds.js`: a new one goes there first.

How an amount in a step or a note changes with the servings:

- A number with a kitchen unit changes by itself: `2 tbsp butter`. The units are g, kg, ml, cl, dl, l, tsp, tbsp, oz and lb.
- A number without a unit changes only in curly brackets: `{2} onions`. Minutes, degrees and "3 beans" stay as they are.
- `onion(s)` is "onion" for one and "onions" for more. `tomato(es)` works too.
- To keep an amount the same, write it as a word: "one tbsp at a time".
- The size of one thing and the part of one person never change. Write the unit in full: "a mug of about 350 millilitres", "100 grams of pasta for each person". The build stops at "a mug of about 350 ml".

An ingredient that can be left out ends with `(optional)`: `- 2 tbsp almond flakes (optional)`. The dish is still itself without it: a topping, a garnish, extra heat. The page shows these last, so write them where you like. A step gives each one a part of its own that starts with "With" and a word of its name, so a cook can skip it:

```
6. Serve: Put the korma next to the rice. With almonds: put 2 tbsp almond flakes on top.
```

A bought ingredient that often has nuts in it gets a note, always with the same start: `Allergic to nuts? Read the label of the korma sauce: ...`. Never write that something is safe or free of nuts.

### Allergens

`build/foodAllergens.js` says for each food what is in it. The build stops at an ingredient with a word that is not in that file:

```
recipes/lentil-soup.md:14 - The allergy table does not know "tempeh" in "200 g tempeh". Find out what is in it, and add its whole name to build/foodAllergens.js, also when it has no allergen.
```

- `has`: it is in the food itself, such as milk in butter.
- `check`: a bought product where it is often a real ingredient, such as almonds in korma sauce. The tile says "Read the label".
- `traces`: only what can get in where the food is grown or packed, the "may contain" on a label, such as almonds in oat drink. It gives no sign on the tile, and stands in a quiet line on the page of the recipe.
- Not sure? Write the stronger one of the two.
- `build/knownAllergens.txt` has each pair of food and allergen that was looked up. A test stops when one goes missing from the table.
- Each name stands in the file once, and a test checks it. Two names for the same food, such as `sour cream` and `rømme`, go in one entry: the warning then says only the first one.
- A food with none of the allergens goes in the list `OTHER_FOODS`. A word that is no food, such as "chopped", goes in `OTHER_WORDS`.
- An ingredient that links to another recipe takes over what that recipe has. With `bought: yes` in that recipe, it also takes over what the label of the bought one can say, such as traces of almonds for a bought vanilla syrup.

### Vegetarian

`build/vegetarianFoods.js` says for each food of the allergy table if a vegetarian eats it. The build stops at a food that is in none of its lists. Not sure, or only some brands are fine? Write it in `NOT_VEGETARIAN`. A recipe with cheese gets a note by itself, so do not write one.

### Steps and notes

A food that a step names must be in the ingredients, or it gives no warning. "Eat it with bread" needs `- bread, to dip (optional)`, and the build stops without it. A word that is no food there, such as the milk in "No milk", goes in the short list in `build/stepFoods.js`.

A note is for ideas and swaps. When it names a food of the table, the page puts the same small sign under it as at an ingredient: "Has fish" at "Tuna works in place of the chicken". It changes nothing on the tile, so what you eat with the dish still goes in the ingredients.

- The build does not stop at a word in a note that the table does not know, and that food gets no sign. So look at the page with the allergy picked, and add the food when it is missing.
- A food that nobody eats there, such as the egg in "It holds without the egg", goes in the short list in `build/noteFoods.js`.

The page never says that a recipe is safe or free of something. The build stops at "without", "free", "safe" or "no milk" in `about`.

A picture goes in `recipes/pictures/`, with the name of the recipe. `lentil-soup.webp` is a square picture of 960 pixels. The same one at 560 pixels goes in `recipes/pictures-small/`: the tiles use it, so the list loads fast. A recipe without one shows its name on a plain tile.

The build reads every file and stops at a mistake:

```
recipes/lentil-soup.md:20 - "2 chopped onions" does not change with the servings. Write {2}, or write the number as a word when it must stay the same.
```

## Run it

You need Node.js 24.

```
npm install
npm run dev
```

`npm run dev` shows a saved recipe at once. `npm run build` makes the site in `dist/`: only files, so any static host can serve it. The app expects to be in the folder of `SITE_ADDRESS` in `build/siteAddress.js`, the one place with the public address. For the top of a host, use `npm run build -- --base /`. `.github/workflows/deploy-pages.yml` puts it on GitHub Pages at each push to `main`, packed in one file too. The deploy of the repo `alp-isik` takes that file for the folder `/chef-sloth/` of alp.isik.no: by the clock, or at once with `gh workflow run deploy.yml --repo alp-isik/alp-isik`. `npm run preview` opens the built site.

The checks: `npm run lint`, `npm run format:check`, `npm test` and `npm run build`.

## Where things are

- `recipes/`: the recipes and their pictures.
- `build/`: reads and checks the recipe files, and writes a page for each one, for the shopping list and for the form that sends a recipe. `recipePlugin.js` is where it starts: it gives the recipes to the app. `readRecipes.js` reads all files, `parseRecipe.js` reads one and `checkRecipe.js` finds the mistakes in it, with `optionalSteps.js` and `stepAmounts.js` for its steps. `pageHead.js` writes what a chat shows for a link, and `appNamePlugin.js` puts in the name of the app.
- `build/foodAllergens.js`: which food has which allergen. `build/readFoods.js` finds these foods in an ingredient, `build/stepFoods.js` the ones that only a step names, and `build/noteFoods.js` the ones in a note. `build/linkedAllergens.js` takes over what a linked recipe has.
- `build/vegetarian.js`: says if a recipe is vegetarian, with the lists in `build/vegetarianFoods.js`.
- `src/allergens.js`: what a person can pick. `src/allergyWarnings.js` is the one place that says what a person sees of a recipe: if it fits, its warnings and its sign.
- `src/allergyPaths.test.jsx`: opens the list, the search, the slider and every page with each allergy, and stops at a recipe that has it without its sign.
- `src/findTiles.js`: what the list shows for a search, a kind, the lazy slider, "Tried or not" and the allergies. `src/emptyList.js` is what it says when nothing is left.
- `src/App.jsx`: picks the page for the address. The pages are in `src/pages/`, and what they are made of in `src/parts/`.
- `src/browser/`: what the app asks of the browser, such as the address, the theme and what the phone remembers.
- `src/index.css`: the colors and the look of all pages. A large part has a file of its own in `src/parts/`.
- `src/amounts/`: the math of the servings, and the sum of one food in more dishes.
- `src/kinds.js`: the kinds, the kitchens of the dishes, the groups and the versions of the drinks, their order on the page, the filters of the list, and the split of the list in its parts. `src/parts/FilterRow.jsx` shows the filters, and `src/parts/RowArrows.jsx` the arrows of their row for a mouse. `src/rowSteps.js` is the math of one press.
- `src/wall.js`: which tiles of the list are large.
- `src/pickForMe.js`: what "Just pick for me" can pick. `src/parts/PickForMe.jsx` is its button and the roll.
- `src/shoppingList.js`: what to buy for the picked dishes: which foods are the same, and what goes on one line. The page is `src/pages/ShoppingListPage.jsx`, and `src/browser/useShoppingList.js` keeps the list. A food that got two names in the recipes goes in `SAME_FOOD`.
- `src/laziness.js`: the stops of the slider, and which recipes fit each one.
- `src/tried.js`: the choices of "Tried or not", what each one keeps, and the words for a recipe that nobody made yet.
- `src/drinkVersions.js`: puts the versions of a drink on one page.
- `src/recipes.js`: the one place where the pages get their recipes from.
- `src/search.js`: the search, and the typing mistakes it forgives.
- `src/zoom.js`: the math of the large picture.
- `src/words.js`: small helpers for the sentences.
- `src/sentRecipe.js`: the text, the subject and the mail link of a recipe that somebody sends. The page is `src/pages/SendRecipePage.jsx`, and `src/browser/useRecipeDraft.js` keeps what is typed.
- `src/names.js`: the name of the app, and the public email address of who makes it.
- `public/fonts/`: the two fonts, each with its license.

Made with React, Vite and Tailwind CSS. The fonts are [Besley](https://github.com/indestructible-type/Besley) and [Jost](https://github.com/indestructible-type/Jost), both under the SIL Open Font License. The build writes the licenses of the packages in `dist/assets/licenses.md`.

## License

© 2026 Alp Işık. All rights reserved. No license, on purpose: you can read the code and learn from it, but not reuse it.
