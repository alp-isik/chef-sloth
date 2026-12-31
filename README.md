# Chef Sloth

Easy food, desserts and drinks for little work, in one place, on the phone in the kitchen and on the web. Each recipe is a text file in this repo.

**Live:** [alp.isik.no/chef-sloth](https://alp.isik.no/chef-sloth/)

<p align="center">
  <img src="docs/chef-sloth.webp" width="1000" alt="The food on a computer, under its headings, the page of the tiramisu on a phone, and the first page at night with a sleepy sloth on the slider">
</p>

- **How lazy are you today?** Slide the sloth to the right: he gets sleepier, and the list keeps only what takes little work with the hands, from 25 minutes down to 5.
- **Allergies:** pick once what you can not eat. Recipes that need it leave the list, and the others say what to leave out or which label to read.
- **"Just pick for me"** for who is too tired to choose. The photos roll past and stop on one recipe.
- **Made for cooking:** big steps, ingredients to tick off, and the screen stays on. The servings change, and the amounts with them.
- **A shopping list for the week:** the same food of two dishes is one line, to tick off in the shop.
- **A search that forgives:** "salcasi" finds "salçası", and "chiken" finds the chicken.
- **Send me a recipe:** a form for who has a good one.

[Everything it does](docs/features.md), and [what comes next](PLAN.md).

Made with React, Vite and Tailwind CSS. There is no server: the build turns text files into the pages.

## Interesting in the code

- **A recipe with a mistake never goes online.** The build reads every file and stops with the file, the line and what to change ([checkRecipe.js](build/checkRecipe.js)).
- **No allergy sign gets lost.** A test opens the list, the search, the slider and every page with each allergy, and stops at a recipe without its sign ([allergyPaths.test.jsx](src/allergyPaths.test.jsx)).
- **The amounts change in the steps too,** not only in the list: "Add 2 diced onions" for 6 becomes "Add 4 diced onions" for 12 ([src/amounts](src/amounts)).

[Where things are](docs/structure.md), and [how to add a recipe](docs/add-a-recipe.md).

## Run it

You need Node.js 24.

```
npm install
npm run dev
```

`npm run dev` shows a saved recipe at once. The checks: `npm run lint`, `npm run format:check`, `npm test` and `npm run build`.

## Go live

`npm run build` makes the site in `dist/`: only files, so any static host can serve it, and `npm run preview` opens it. The app expects to be in the folder of `SITE_ADDRESS` in `build/siteAddress.js`. For the top of a host, use `npm run build -- --base /`.

A push to `main` puts it on GitHub Pages ([deploy-pages.yml](.github/workflows/deploy-pages.yml)), packed in one file too. The deploy of the repo [alp-isik](https://github.com/alp-isik/alp-isik) takes that file for alp.isik.no/chef-sloth: by the clock, or at once with `gh workflow run deploy.yml --repo alp-isik/alp-isik`.

## Fonts

The fonts are [Besley](https://github.com/indestructible-type/Besley) and [Jost](https://github.com/indestructible-type/Jost), both under the SIL Open Font License. The build writes the licenses of the packages in `dist/assets/licenses.md`.

## License

© 2026 Alp Işık. All rights reserved. No license, on purpose: you can read the code and learn from it, but not reuse it.
