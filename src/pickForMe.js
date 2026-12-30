// "Just pick for me": which recipes can come, which one is next, and what rolls past before it.
// It is about health too: a recipe that has what the person can not eat never comes, and never rolls past.

import { listFitting } from './allergyWarnings.js'
import { chooseShown, pageKey } from './drinkVersions.js'
import { isSyrup } from './kinds.js'

// This part of the other recipes comes before one comes again.
const OTHERS_FIRST = 0.75
const ROLL_LENGTH = 9

// One recipe for each tile on the page: the version with a picture first, as on the tile.
// Out is what has it in an ingredient that the dish needs. An optional one can be left out, and a label can be
// read: these come with their warnings.
// Nobody has a syrup for dinner, so one only comes when the page shows nothing else.
export function listCandidates(tiles, allergies) {
  const drinksAndFood = tiles.filter((tile) => !isSyrup(tile))
  const wanted = drinksAndFood.length > 0 ? drinksAndFood : tiles
  return wanted
    .map(({ versions }) => listFitting(versions, allergies))
    .filter((fitting) => fitting.length > 0)
    .map(chooseShown)
}

// `earlier` has the keys of the picks before this one, the newest last.
// A page with many versions, such as the latte, is one pick. Else half of the picks are a latte.
export function pickNext(candidates, earlier, random = Math.random) {
  const keys = candidates.map(pageKey)
  const came = earlier.filter((key) => keys.includes(key))
  const waitCount = Math.ceil((candidates.length - 1) * OTHERS_FIRST)
  const waiting = waitCount > 0 ? came.slice(-waitCount) : []
  const free = candidates.filter((recipe) => !waiting.includes(pageKey(recipe)))
  return free[Math.floor(random() * free.length)]
}

export function addPick(earlier, recipe) {
  const key = pageKey(recipe)
  return [...earlier.filter((other) => other !== key), key]
}

// The recipes that roll past, the ones with a picture first, and the same one never twice in a row.
// The first one stands next to the result.
export function listRoll(candidates, result, random = Math.random) {
  if (candidates.length < 2) {
    return []
  }
  const others = candidates
    .filter((recipe) => recipe !== result)
    .map((recipe) => ({ recipe, place: random() + (recipe.picture === '' ? 1 : 0) }))
    .sort((a, b) => a.place - b.place)
    .map(({ recipe }) => recipe)
  const circle = [...others, result]
  return Array.from({ length: ROLL_LENGTH }, (_, index) => circle[index % circle.length])
}
