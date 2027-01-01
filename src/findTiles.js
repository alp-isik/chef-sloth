// The tiles of the list: what the search finds, what is lazy enough, what was tried or not, and nothing that has what
// the person can not eat in the dish itself. A drink page stays when one of its versions fits, and its tile then
// stands for the ones that fit.
// What can be left out, or has a label to read, stays with a sign.

import { listFitting, listInTheDish } from './allergyWarnings.js'
import { tileOf } from './drinkVersions.js'
import { isInFilter } from './kinds.js'
import { fitsLaziness } from './laziness.js'
import { searchRecipes } from './search.js'
import { fitsTried } from './tried.js'

// The versions of a page that the search finds and that fit the slider and "Tried or not".
function listFound({ versions }, { query, lazy, tried }) {
  return searchRecipes(versions, query).filter(
    (recipe) => fitsLaziness(recipe, lazy) && fitsTried(recipe, tried),
  )
}

// The pages with something left for this person, for the numbers on the buttons of the kinds.
export function listFittingPages(pages, { allergies, ...choices }) {
  return pages.filter((page) => listFitting(listFound(page, choices), allergies).length > 0)
}

// Returns the `tiles`, how many pages have nothing that fits (`hiddenCount`), and what is in them (`hiddenIds`).
// With `isShowingHidden` the tiles have these too. The count stays, so the way back stays.
export function findTiles(pages, { query, lazy, tried, filter, allergies, isShowingHidden }) {
  const tiles = []
  let hiddenCount = 0
  const inTheHidden = new Set()

  for (const page of pages) {
    if (!isInFilter(page, filter)) {
      continue
    }
    const found = listFound(page, { query, lazy, tried })
    if (found.length === 0) {
      continue
    }
    const fitting = listFitting(found, allergies)
    const shown = isShowingHidden ? found : fitting
    if (shown.length > 0) {
      tiles.push(tileOf(page, shown))
    }
    if (fitting.length === 0) {
      hiddenCount += 1
      const ids = found.flatMap((recipe) => listInTheDish(recipe, allergies))
      ids.forEach((id) => inTheHidden.add(id))
    }
  }
  return { tiles, hiddenCount, hiddenIds: allergies.filter((id) => inTheHidden.has(id)) }
}
