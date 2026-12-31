// The Vite plugin of the recipes.
// - It gives the app every recipe as `virtual:recipes`, and stops the build when a file has a mistake.
// - It writes a page for each recipe, so its address also opens on a host that only serves files,
//   and a chat shows its photo and its name.

import fs from 'node:fs'
import path from 'node:path'
import { SEND_SLUG } from '../src/sentRecipe.js'
import { SHOPPING_SLUG } from '../src/shoppingList.js'
import { makePages } from './pageHead.js'
import { readRecipes } from './readRecipes.js'

const MODULE = 'virtual:recipes'
// Vite's sign for a module that is not a file.
const RESOLVED_MODULE = `\0${MODULE}`

// The build gives a picture a new name. This finds it by the name of its file in recipes/pictures/.
function findPicture(bundle, slug) {
  const source = `recipes/pictures/${slug}.webp`
  return Object.values(bundle).find((file) => file.originalFileNames?.includes(source))?.fileName
}

export function recipePlugin() {
  let recipeFolder
  let outFolder

  return {
    name: 'recipes',

    configResolved(config) {
      recipeFolder = path.join(config.root, 'recipes')
      outFolder = path.resolve(config.root, config.build.outDir)
    },

    resolveId(id) {
      return id === MODULE ? RESOLVED_MODULE : null
    },

    load(id) {
      if (id !== RESOLVED_MODULE) {
        return null
      }
      return `export default ${JSON.stringify(readRecipes(recipeFolder))}`
    },

    // With `npm run dev`, a saved recipe shows at once.
    configureServer(server) {
      server.watcher.on('all', (event, file) => {
        if (path.relative(recipeFolder, file).startsWith('..')) {
          return
        }
        const recipeModule = server.moduleGraph.getModuleById(RESOLVED_MODULE)
        if (recipeModule) {
          server.moduleGraph.invalidateModule(recipeModule)
        }
        server.ws.send({ type: 'full-reload' })
      })
    },

    writeBundle(options, bundle) {
      const write = (file, page) => {
        fs.mkdirSync(path.dirname(path.join(outFolder, file)), { recursive: true })
        fs.writeFileSync(path.join(outFolder, file), page)
      }
      const builtPage = fs.readFileSync(path.join(outFolder, 'index.html'), 'utf8')
      const { listPage, notFoundPage, shoppingPage, sendPage, recipePage } = makePages(builtPage)

      write('index.html', listPage)
      // A static host shows this page for an address that does not exist.
      write('404.html', notFoundPage)
      write(`${SHOPPING_SLUG}/index.html`, shoppingPage)
      write(`${SEND_SLUG}/index.html`, sendPage)
      for (const recipe of readRecipes(recipeFolder)) {
        write(`${recipe.slug}/index.html`, recipePage(recipe, findPicture(bundle, recipe.slug)))
      }
    },
  }
}
