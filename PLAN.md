# Plan

Done work goes to the [devlog](devlog/README.md).

## Now

- [ ] Send a link in the chat apps that my friends use, to see that each one shows the photo (they are WebP).

## Next

- Allergies: read the labels of the products in the kitchen, and correct `build/foodAllergens.js` with them. Then look at sulphites and lupin, which nobody can pick yet.
- Cook what has no `tried: yes` yet, one by one, and correct the amounts and the minutes of work to my taste. Then add the line to its file:
  - Dishes: first the fast dinners, then the ones that cook alone, the snacks, the fish and the bowls.
  - Breakfasts: the Dutch baby, the pancakes, the French toasts, the two with oats, and the Turkish ones with bread or cheese.
  - Desserts: all but the banana bread. The burnt cheesecake first: its time depends on the oven.
  - Drinks: the salted caramel hot chocolate, the lassi, the cream soda and the hot apple juice. The syrups and sauces can wait: I use bought ones, and make only the vanilla sweet cream.
- Use it with no internet. The shopping list needs it most: a page that is open works on, but a shop with no signal can not open it.
- Add a recipe from the phone.

## Decisions

- **One book for everyone.** It goes online as it is: whoever opens the link can use all of it.
- **The app is called Chef Sloth,** after the sloth on its icon. A sloth is lazy, and a chef makes food, desserts and drinks.
- **Every dish and every breakfast is easy to make: at most 30 minutes of work with the hands.** A pot or an oven may cook alone for hours, but a dish that takes a whole evening does not get cooked again. Each one says its minutes, and the build stops above 30. Only the white beans may take 35. Ready sauces from a jar are welcome.
- **The icon is a sleepy sloth with a chef hat and a wooden spoon.** He is Chef Sloth: lazy and in the kitchen, for food and drinks, and its face is clear in a browser tab. The one for the tab is cut closer.
- **Recipes are text files, with no database and no accounts.** One person writes them, git keeps every version, and a static site is free to host.
- **A web app, not a phone app.** Written once, it runs on every phone and computer.
- **Food and drinks in one app.** They share name, ingredients, steps and picture, and a drink only adds a few fields.
- **The filter is four words, All, Food, Desserts and Drinks, and a row of buttons under them.** A word shows its whole section, and the row then holds only the parts of it. All shows every button. They stay in sight, each with the number of recipes that it shows, and one with no recipe in the book is not there. The narrowest phones have no room for the numbers of the words.
- **With a mouse, the row of buttons has an arrow at each end that has more.** A mouse can not swipe, and nothing said that the row goes on. One press shows the next buttons and skips none. A phone has no arrows: a finger swipes. The arrows are not in the way of the Tab key, which brings each button into full sight.
- **Only one filter is on at a time: a part of a section is one choice in two steps.** So the two never cross into an empty list. A second press on a button takes it off, and all of the word that is on shows again: people try that first. The words stay on, one of them always is, and only a press on a word changes it. So a button that is pressed under All leaves All on, and nothing in the row moves. Before, it jumped to Food, the other buttons left the row, and a second press did not lead back to All. The address says it with `under=all`, and a link without it opens the button under its own section. Two rows of filters that work apart from each other were hard to read. The kitchens are buttons again, under Food: with nearly 60 recipes, one list of all food is too long.
- **The dishes stand under eight kitchens:** Turkish, Italian, Greek and Lebanese, Indian, Asian, Mexican, American and Northern European. A name says what kind of food comes, so there is no "Other" for dishes: nobody looks for dinner under that word. American and Mexican are two, and Indian is not a part of Asian, because people pick between them. The kitchen is the one that the taste comes from, also for a home version. A link to a kitchen of before opens Food.
- **The desserts are split into "From the oven" and "No oven", by their tags.** What the oven bakes has the tag `oven` or `baking`, and all the rest counts as no oven.
- **In its file, each dish still names its kitchen and each drink its group,** and the build stops without it. The search reads both, and the drinks stand in the order of their groups: coffee, matcha and tea, treats. A dish has no tag that says its kitchen again. Breakfasts and desserts have no kitchen, so the Turkish ones keep their tag. In the list each kitchen stands under its own heading, because a list of over 100 recipes is cleaner to read with the same names as the buttons. Only what a search finds has the kitchens mixed.
- **The versions of a drink share one page:** hot or iced, and the flavors. A wall with eight lattes is a long list of the same thing. Buttons on the page pick the version, and nothing above the ingredients moves.
- **Each version is still a file of its own,** with three fields for its page and its buttons. The amounts, the steps and the picture differ, and each one keeps its address. Every button must lead to a recipe, so the build stops when one is missing.
- **A tile opens the version on its picture,** so you get what you see. When a search finds only some versions, the tile has the name of the one that it opens.
- **The syrups and sauces are a part of the drinks,** on the page as in a file and an address. They go into drinks, and as a button under that word they need no place of their own next to the food.
- **An old link to all dishes (`?kind=dish`) opens Food.** The dishes have no button for all of them.
- **A name is short, says what it is, and sounds like something you want:** Frappé and Fruit crush, not Blended drink. The name in another language stands next to it. The longer name stays in the address, and the search finds all three.
- **Under All, Food, Desserts and Drinks, each part of the row has its own heading with its recipes under it:** Breakfast, Turkish, Italian and so on, in the order of the buttons. A list of over 100 recipes is cleaner to read that way, and the headings have the same names as the buttons. A chosen part and what a search finds stay one wall. A part with nothing left for the filters loses its heading, and its button stays, with 0.
- **In a part, the recipes with a picture come first.** Now and then one is large, so it never looks like a table, but not in a part of four or fewer: a large one leaves the room next to it empty. The white beans come first in the Turkish part.
- **A recipe with no picture is a small plain tile with its name.** It keeps its place in the wall until its picture is there, and it is never large, because it has nothing to show.
- **Every recipe has a square picture of the same kitchen:** the same oak table, light and camera, so the wall looks like one book. The bowl, plate, pan or mug is another one each time, as in a real home. With one set, every dish looked the same. A photo of the real dish takes its place when it is cooked.
- **The look is clean:** a stone page with lighter tiles by day, slate at night, and the gold of the sloth on what you press or have picked. Red is only for allergies and errors, so a warning never looks like a button. By day the gold has a darker edge: without it, it hardly stands out from the light tiles. The large names are in Besley, the rest in Jost.
- **On a phone, the bar on top scrolls away on a recipe.** Who cooks needs the whole screen for the steps.
- **The slider is one line, with the question in it.** With words above and under it, the controls took half of a phone. On a wide screen it stands on the right, above "Tried or not" and "Just pick for me", as wide as both. What the sloth says shows only while somebody moves him. The heading next to it is as high as both lines, so the two sides weigh the same.
- **"How lazy are you today?" counts the work with the hands, not the total time.** A stew that cooks alone for three hours is lazy food. A drink does not say its work, so it counts as 5 minutes, and a syrup counts with its total time. Food that does not say its work shows only when the slider is off: a guess could promise too little work.
- **The app says what was really made.** A recipe file has `tried: yes`, and a page without it says "Not cooked yet", or "Not made yet" for a drink. The tiles have no badge: most of the book would have one. Each version of a drink counts for itself.
- **"Tried or not" has three choices: all recipes, "Tried by the cook" and "Not tried yet".** It starts with all, so everybody sees the whole book. A drink shows when one of its versions fits, and its tile opens that one. It is one button that opens a list: three buttons next to each other need a line of their own on a phone.
- **The foot of the list and of each recipe says who made the book, and that the photos are AI-generated.** The second one changes when the first photo of a real dish comes in.
- **The slider stays on with a search or another kind,** because it is about the person, not about the list.
- **A new search always goes over the whole book,** so it leaves the chosen kind.
- **The search forgives one wrong letter, and says so:** "Nothing for “chiken”, so this is “chicken”." Only for a word of five letters or more that no recipe has, and with the right first letter: "beer" is no "beef". Small words such as "with" do not count, and "yogurt" finds "yoghurt".
- **"Vegetarian" is worked out from the ingredients, never written in a recipe.** The build stops at a food that is in none of the lists of `build/vegetarianFoods.js`. When in doubt it is no: an optional sausage, "vodka, or chicken stock" and olives (some are filled with anchovy) all take the recipe out. Olives with the stone in are a food of their own, because nothing can be inside. Cheese counts, and a note says to look for one without rennet from calves.
- **The search finds them, with no button of their own:** "vegetarian" and "veggie", also together with other words.
- **The shopping list adds up only the same food in the same unit.** Else the amounts stand next to each other: "4 tbsp + 180 g flour". A wrong sum is worse than two numbers. "Butter, melted" is butter, because the words after the comma say what the cook does. Two names for one food go in a short list by hand (`SAME_FOOD`), and what a shop could sell as another thing, such as "minced beef, not a lean one", stays a line of its own.
- **When one dish does not say how much, the line says "some":** "20 g + some fresh coriander". Water from the tap is not on the list.
- **The button for the list stands under the servings of a recipe,** because the list buys for as many as the page shows. More servings there change the list too, and the recipe opens with the servings of the list. A tile has no button: there is no room next to its name on a phone, and a press on it must open the recipe.
- **A tick is for the amount that was bought.** Another dish with the same food, or more servings, brings the line back. A dish that goes leaves the ticks of the others.
- **A ticked line stays in its place,** so nothing moves under the thumb.
- **The list stays until "Clear all",** not only a day as the ticks of a recipe: people shop for a week. Clearing it and taking a dish off can be undone until the next change.
- **The list that somebody sends says nothing about allergies.** They stay on the phone, as everywhere else. The signs stand on the page.
- **"Send" stands at the top of a recipe, across from the way back,** so it takes no room from the ingredients. A phone opens its share sheet. A PC copies the link, also when it has a share sheet: that is quicker there.
- **Who has a good recipe sends it as a text, with no account and no server.** The app only makes the text, and the person sends it: the share sheet of a phone, a copy on a computer, or an email to the address that stands on alp.isik.no already. Not an issue on GitHub, because that needs an account.
- **A sent recipe has the form of a recipe file,** so it only needs its kind, its group and the last corrections. The name of the sender and where it is from are notes. Only the name of the dish, the ingredients and the steps are needed.
- **What is typed stays after "Send", until "Clear".** The app can not know if a message really went out. "Clear" has an undo.
- **The way to the form stands at the end of the list and under a search that finds nothing,** not in the bar: few people need it.
- **An email link carries the recipe only when it is short.** Some mail apps do nothing with a long link, so the text is always copied too, and a longer recipe is pasted.
- **The back button closes what is open:** the large picture, the allergies and "Just pick for me". The filters, the slider and the search make no step of their own.
- **The ticks and the servings last a day after the last change.** Then the recipe starts fresh, also on a page that stayed open: else the next stew opens crossed out, for the 12 people of last month.
- **The servings go along to another version of a drink.** Two iced lattes stay two when they become hot ones.
- **Frying oil does not change with the servings,** because the pan stays the same size.
- **A syrup or sauce is a recipe of its own,** and each drink links to it. The build stops at a link to a recipe that is not there.
- **The recipe of a syrup or sauce is the main thing, and a bought one is fine too.** Making it is a part of the book, but a pan and a sieve for one spoon of syrup is not for every day. So the ingredient keeps its link "Recipe", with a quiet "or buy it" behind the name.
- **Only what shops or web shops here sell says "or buy it",** with `bought: yes` in its own recipe. Not brown sugar syrup and strawberry puree (hard to find), chai concentrate and cold brew (a bought one has another strength, so the amount would be wrong), and vanilla sweet cream (nobody sells it).
- **A bought one warns by its own label,** also on the page of the syrup. The homemade vanilla syrup has no nuts, but its bought kind can stand next to an almond syrup in the factory. So the page of a drink with vanilla syrup says that traces of almonds are possible.
- **Two dishes that go together are two recipes,** and one names the other. The rice also goes with other dishes, and each keeps its own amounts and picture. The card of the other dish stands above the ingredients, so the cook starts the rice in time. Only a dish that needs the rice names it, not one with its own potatoes, pasta or bread: else the page of the rice becomes a long list of cards.
- **The card of another dish stays when it has the allergen, with the same sign as a tile ("Has wheat").** The dish on the page is fine without it, and a card that goes away explains nothing. Each recipe warns only for itself.
- **The drinks are home versions with plain names,** no names of coffee chains and their products. One serving is one cup, and its parts fit the size of that cup with the ice.
- **A drink has no note about the times.** The steps take about as long for two cups as for one.
- **No orders from guests.** Ordering on a phone would ruin the evening.
- **The amounts in the steps change with the servings too.** Else a step says something else than the list. The build stops when a step counts an ingredient with a fixed number.
- **The times do not change with the servings.** Nobody can work them out from the amounts, so the page says for how many servings they are.
- **Chicken is done at 75 °C, in every recipe.** One number is easy to remember.
- **What is not made in servings does not scale.** One loaf fits one pan.
- **The size of a dish or a tin stays the same with the servings, so the step says how many servings one takes,** and to divide a larger batch. Else 12 servings of crumble go in a dish for six.
- **The amounts are rounded to what a kitchen can measure:** 5 g, 1/8 teaspoon, "a pinch".
- **What can be left out says "optional", in one quiet word behind its name.** Only what the dish is still itself without: a topping, a garnish, extra heat. The syrup of a vanilla latte is not optional.
- **The optional ingredients stand at the end of the list.** One look says what can go, and the steps give the order of cooking.
- **A garnish that you see at once belongs to a savory dish, never to a dessert or a drink.** Green herbs or spring onion make a brown dish look fresh. On a cake or in a glass they are only in the way.
- **A step has a part of its own for each optional ingredient: "With almonds: ...".** So it reads right without it. The build stops when that part is missing. It does not see an optional ingredient that is also named in another sentence.
- **A note about nuts only says "read the label", never that something is safe.** It stands where a bought ingredient often has nuts or a warning about them on its label: korma sauce, pesto, curry paste, hoisin sauce, dark and white chocolate.
- **A person picks once what they can not eat, and each recipe with it warns.** The choice stays on the phone: it is about health, so nothing leaves it. When the browser can not save it, the dialog says "Not saved" next to "Done", where nobody misses it: else the choice is gone on the next visit without a word. The button "Allergies" stands in the bar with a word, not only an icon, because it must be found once.
- **The build stops at a food that is not in the allergy table,** also when it has no allergen. Somebody can get ill from a food that slips through, and a person forgets.
- **Each food stands in the allergy table once.** With two entries of the same name only the last one counts, and a warning goes missing without a word. When two sources disagree, the stricter one stays.
- **Three levels, the same on the tile, the page and in "Just pick for me":** it is in the dish ("Has milk"), it is only in something optional ("Leave out the almond flakes"), or a bought product often has it as an ingredient ("Read the label: korma sauce"). When in doubt between two, the stronger one counts.
- **A sign with one label to read names its food, also after "Leave out ...":** "Leave out the bread, read the label: sucuk". Without the name, a cook reads the label of the bread.
- **A recipe names its oil ("sunflower oil"), never only "oil".** Bare oil can be soy or peanut oil, so 15 recipes warned for nothing.
- **Traces stand only on the page of the recipe, in one quiet line.** With a sign for each trace, nearly half of the book had one for almonds, and nobody believes a sign that is everywhere. The page still names each food, because some people react to traces.
- **A recipe that has it in the dish itself leaves the list.** Who can not have milk does not want to scroll past most of the book. One line says how many are hidden, and shows them again. That lasts until the page loads again or the allergies change, also when they change back. A drink page stays with the versions that fit, in the list and in its buttons. A direct link always opens, with its warning, and that version keeps its button while it is open.
- **The numbers on the filters count what the list shows,** also with the slider and a search, so they fit the tiles under them. One where all are hidden stays, with 0: a button that goes away looks like a mistake.
- **The app never says that a recipe is safe or free of something.** It only knows the ingredients, not the brand or the kitchen. No warning is only that. The build stops at such words in the line under the name.
- **An allergen in an optional ingredient says "Leave out ...",** because the dish still works without it. When a needed ingredient has it too, leaving it out does not help, so it says "Has ...".
- **"Just pick for me" never lands on a recipe with an allergen in an ingredient that the dish needs,** and it never rolls past either. When only an optional ingredient has it, or a label has to be read, the recipe can come, with its warnings above "Cook this". A result with no warning is no word that it is safe. When the allergies change in another tab, the dialog closes, because its pick was for the old ones.
- **"Just pick for me" picks from what the page shows,** so the filters and the search are its settings. A drink with more versions is one pick, and most of the others come before one comes again. A syrup only comes when the page shows nothing else, because nobody has one for dinner.
- **"All nuts" also ticks peanuts, the last box of the nuts.** They are no tree nut, but who reads "All nuts" counts on them, and a warning too many is better than one that is missing. Who can eat them takes that one tick off.
- **Only what a recipe of the book can have is in the list.** Sulphites and lupin are not: no food in the table is looked at for them, and a choice that misses half is worse than none. The dialog says so, and also that wheat is not the only food with gluten.
- **A note that names a food with an allergen has the same small sign as an ingredient,** such as "Has fish" at the tuna in place of the chicken. A note is cooked from too: until December 27 it gave no warning, and who can not have fish read "300 g canned tuna" with no sign on the page. The tile and "Just pick for me" stay the same, and no recipe is hidden for it, because the dish is fine without the idea or the swap. What a step names, and what you eat with the dish, stands in the ingredients, as optional when the dish works without it.
- **The step where an optional food goes in has the sign of that food too,** such as "Has almonds" at "With almonds: put them on top". That is the moment when the cook decides. The other foods of a step have their sign only in the ingredients: a sign at every step is one that nobody reads.
- **A step or a note that names the dish of a card has the sign of that dish,** and so does the way back to a recipe: "Back to Chai latte" says "Has milk".
- **Each recipe is a real page on the host,** so its address opens on any static host, with no server rules. Its file already has the photo, the name and the line, because a chat app does not run the app.
- **The canonical address goes away after the first page change.** Some phones share that one, and it would be the recipe that was open first.
- **A quick second press at the same place never reaches a page or a dialog that just opened.** `src/browser/secondPress.js` does it for the whole app, by time and place, because an iPhone does not count its taps. The arrow of the filters uses it too: when it goes away at the end of the row, the next quick press does not land on the button under it. All other quick presses count.
- **Not without internet yet.** It needs a part that stays in the browser (a service worker).
