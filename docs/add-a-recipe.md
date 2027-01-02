# Add a recipe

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

## Allergens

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

## Vegetarian

`build/vegetarianFoods.js` says for each food of the allergy table if a vegetarian eats it. The build stops at a food that is in none of its lists. Not sure, or only some brands are fine? Write it in `NOT_VEGETARIAN`. A recipe with cheese gets a note by itself, so do not write one.

## Steps and notes

A food that a step names must be in the ingredients, or it gives no warning. "Eat it with bread" needs `- bread, to dip (optional)`, and the build stops without it. A word that is no food there, such as the milk in "No milk", goes in the short list in `build/stepFoods.js`.

A note is for ideas and swaps. When it names a food of the table, the page puts the same small sign under it as at an ingredient: "Has fish" at "Tuna works in place of the chicken". It changes nothing on the tile, so what you eat with the dish still goes in the ingredients.

- The build does not stop at a word in a note that the table does not know, and that food gets no sign. So look at the page with the allergy picked, and add the food when it is missing.
- A food that nobody eats there, such as the egg in "It holds without the egg", goes in the short list in `build/noteFoods.js`.

The page never says that a recipe is safe or free of something. The build stops at "without", "free", "safe" or "no milk" in `about`.

A picture goes in `recipes/pictures/`, with the name of the recipe. `lentil-soup.webp` is a square picture of 960 pixels. The same one at 560 pixels goes in `recipes/pictures-small/`: the tiles use it, so the list loads fast. The build stops when it is missing. A recipe without one shows its name on a plain tile.

The build reads every file and stops at a mistake:

```
recipes/lentil-soup.md:20 - "2 chopped onions" does not change with the servings. Write {2}, or write the number as a word when it must stay the same.
```
