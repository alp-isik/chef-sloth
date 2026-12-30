// Finds the amounts in a step that would not match the ingredient list when the servings change.

import { scaleIngredient, scaleText } from '../src/amounts/amounts.js'

const NOT_A_COUNT = /^(?:min|minutes?|h|hours?|sec|seconds?|cm|mm)$/i
const WORDS_TO_LOOK_AT = 3

// A number with the words after it, up to the end of that part of the sentence.
const NUMBER_AND_WORDS = /(?<![\d/.,~–-])(\d+(?:[/.,–-]\d+)?) ([^.,:;()+]+)/g

// "Onions", "onion" and "onion(s)" are the same word.
export function wordKey(word) {
  return word
    .toLowerCase()
    .replace(/\((?:s|es)\)/, '')
    .replace(/s$/, '')
}

// The words of the ingredients that are counted ("2 onions"), not weighed ("500 g beans").
function countedWords(ingredients) {
  const words = ingredients
    .map((ingredient) => scaleIngredient(ingredient, 1))
    .filter(({ amount }) => /^~?\d[\d/.,– -]*$/.test(amount))
    .flatMap(({ name }) => name.split(',')[0].split(' '))
    .filter((word) => word.length > 3)
  return new Set(words.map(wordKey))
}

export function hasBadBrackets(text) {
  return scaleText(text, 1).some((piece) => /[{}]/.test(piece.text))
}

const MEASURE = String.raw`(\d[\d/.,– -]*(?:kg|g|dl|cl|ml|l|tbsp|tsp|oz|lb)\b)`
const CONTAINER = String.raw`\b(?:bowl|mug|cup|glass|jar|jug|tin|tube|pan|pot|dish|tray)(?:e?s|\(e?s\))?`
const FIXED_SIZES = [
  // "a mug of about 350 ml", "a tin of tomatoes (400 g)", "one tube is about 140 g", all in one sentence.
  String.raw`${CONTAINER} [^.:;?]*?(?:\(|\b(?:of|is) )(?:about )?${MEASURE}`,
  // "100 g pasta for each person"
  String.raw`${MEASURE}[^.:;?]*? (?:per|for each|for every) `,
].map((pattern) => new RegExp(pattern, 'g'))

// The size of a mug and the amount for one person are the same for 1 and for 12 servings.
// Returns those that would change with the servings, such as ["350 ml"].
export function findGrowingSizes(text) {
  return FIXED_SIZES.flatMap((pattern) => [...text.matchAll(pattern)]).map(([, amount]) => amount)
}

// In "Add 2 diced onions" the 2 never changes, but the onions in the list do.
export function findFixedCounts(text, ingredients) {
  const counted = countedWords(ingredients)
  const found = []

  for (const piece of scaleText(text, 1)) {
    if (piece.isAmount) {
      continue
    }
    for (const [, number, rest] of piece.text.matchAll(NUMBER_AND_WORDS)) {
      const words = rest.trim().split(/\s+/).slice(0, WORDS_TO_LOOK_AT)
      const position = words.findIndex((word) => counted.has(wordKey(word)))
      if (position !== -1 && !NOT_A_COUNT.test(words[0])) {
        found.push({ number, words: [number, ...words.slice(0, position + 1)].join(' ') })
      }
    }
  }
  return found
}
