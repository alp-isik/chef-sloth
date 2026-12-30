// Finds the foods in the text of an ingredient, and which allergens they have. The table is in foodAllergens.js.

import { FOODS_WITH_ALLERGENS, OTHER_FOODS, OTHER_WORDS } from './foodAllergens.js'
import { wordKey } from './stepAmounts.js'

function withoutPlural(text) {
  return text.toLowerCase().replace(/\(e?s\)/g, '')
}

function keysOf(text) {
  return withoutPlural(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '' && !/^\d/.test(word))
    .map(wordKey)
}

// The form in which a name is compared: "Egg yolks" becomes "egg yolk".
export const phraseOf = (text) => keysOf(text).join(' ')

// Each phrase with its food, or null for a word that is no food.
const PHRASES = new Map([
  ...OTHER_WORDS.map((words) => [phraseOf(words), null]),
  ...OTHER_FOODS.map((name) => [phraseOf(name), { name, has: [], check: [], traces: [] }]),
  ...FOODS_WITH_ALLERGENS.flatMap(({ names, has = [], check = [], traces = [] }) =>
    names.map((name) => [phraseOf(name), { name, names, has, check, traces }]),
  ),
])
const LONGEST = Math.max(...[...PHRASES.keys()].map((phrase) => phrase.split(' ').length))

// The longest name wins, so "coconut milk" is never "milk".
function findPhrase(words) {
  for (let length = Math.min(LONGEST, words.length); length > 0; length--) {
    const phrase = words.slice(0, length).join(' ')
    if (PHRASES.has(phrase)) {
      return { food: PHRASES.get(phrase), length }
    }
  }
  return null
}

// "sour cream (rømme)" is one food with two names. Both stand in one entry, so the first name is enough.
function isNamedAgain({ names }, foods) {
  return names !== undefined && foods.some((food) => food.names === names)
}

// A step or a note says "oil" for the "sunflower oil" of the ingredients, so there it is not a food of its own.
export function isOilOfList(food, ingredients) {
  return food === 'oil' && ingredients.some(({ text }) => /\boil\b/.test(text))
}

// Reads a line such as "2 tbsp almond flakes". Returns the names of all its `foods`, the `unknown` words that are not
// in this file, and its `allergens`: { id, level, source }, with the name of the food as the source.
// Each allergen of a food comes once, with its strongest level: `has`, `check` or `trace`.
export function readFoods(text) {
  const names = []
  const foods = []
  const unknown = []
  // A name never goes over a comma or a bracket: "the coconut, milk and sugar" has milk, not coconut milk.
  for (const part of withoutPlural(text).split(/[,.:;()]/)) {
    let words = keysOf(part)
    while (words.length > 0) {
      const found = findPhrase(words)
      if (!found) {
        unknown.push(words[0])
      } else if (found.food) {
        names.push(found.food.name)
        if (!isNamedAgain(found.food, foods)) {
          foods.push(found.food)
        }
      }
      words = words.slice(found?.length ?? 1)
    }
  }
  return {
    foods: names,
    unknown,
    allergens: foods.flatMap(({ name, has, check, traces }) => [
      ...has.map((id) => ({ id, level: 'has', source: name })),
      ...check
        .filter((id) => !has.includes(id))
        .map((id) => ({ id, level: 'check', source: name })),
      ...traces
        .filter((id) => !has.includes(id) && !check.includes(id))
        .map((id) => ({ id, level: 'trace', source: name })),
    ]),
  }
}
