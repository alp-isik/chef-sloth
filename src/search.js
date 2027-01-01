// The search over names, kinds, kitchens, tags and ingredients, and the word "vegetarian". It also reads the address,
// which can say more than the short name: "slow-cooked-white-beans-with-beef".

import { scaleIngredient } from './amounts/amounts.js'
import { kindLabel } from './kinds.js'

// These letters are not a plain letter with a mark, so normalize() keeps them.
const OTHER_LETTERS = { ı: 'i', ø: 'o', æ: 'ae', ß: 'ss' }

// "Tatlı biber salçası" becomes "tatli biber salcasi", so both ways of typing find it.
function plainLetters(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .replace(/[ıøæß]/g, (letter) => OTHER_LETTERS[letter])
}

// Words that say nothing about the food: "chicken with tomato" is a search for chicken and tomato.
const SMALL_WORDS = ['a', 'and', 'for', 'in', 'of', 'or', 'the', 'with']
// What people type, and the word of the book for it.
const OTHER_WORDS = [
  [/\byogurt\b/g, 'yoghurt'],
  [/\bground (beef|meat)\b/g, 'minced'],
  [/\bchill?i(es)?\b/g, 'chili'],
  [/\bcilantro\b/g, 'coriander'],
  [/\bkylling\b/g, 'chicken'],
  [/\bfast\b/g, 'quick'],
  [/\b(dinner|lunch)\b/g, 'dishes'],
  // "veggie", also half of it or with a letter wrong at its end.
  [/\bveg(g\w*|ies?)\b/g, 'vegetarian'],
]

function searchText(recipe) {
  const { slug, name, also, kind, group, page, choice, flavor, tags, ingredients } = recipe
  const ingredientNames = ingredients.map(({ text }) => scaleIngredient(text, 1).name)
  const parts = [slug, slug.replaceAll('-', ' '), name, also, kindLabel(kind), group]
  const diet = recipe.isVegetarian ? 'vegetarian' : ''
  return plainLetters(
    [...parts, page, choice, flavor, diet, ...tags, ...ingredientNames].join('\n'),
  )
}

function wordsOf(query) {
  const text = OTHER_WORDS.reduce(
    (typed, [word, inBook]) => typed.replace(word, inBook),
    plainLetters(query).replaceAll('’', "'"),
  )
  const words = text.split(/[\s,;]+/).filter(Boolean)
  const wanted = words.filter((word) => !SMALL_WORDS.includes(word))
  return wanted.length > 0 ? wanted : words
}

// Is one letter wrong, missing or too many? "chiken" is one letter from "chicken". The first letter must be right:
// "custard" is no "mustard".
function isOneLetterOff(a, b) {
  const [short, long] = a.length < b.length ? [a, b] : [b, a]
  if (a[0] !== b[0] || long.length - short.length > 1) {
    return false
  }
  let same = 0
  while (same < short.length && short[same] === long[same]) {
    same += 1
  }
  const restOfShort = short.slice(short.length === long.length ? same + 1 : same)
  return restOfShort === long.slice(same + 1)
}

// A shorter word is one letter from another food: "beer" is no "beef", and "pear" no "peas".
const SHORTEST_TYPO = 5

// The search with its typing mistakes made good: a word that no recipe has becomes the word of the book that is
// one letter off. Returns the same text when there is nothing to correct.
export function correctQuery(recipes, query) {
  const text = recipes.map(searchText).join('\n')
  const typed = wordsOf(query)
  if (typed.every((word) => text.includes(word))) {
    return query
  }
  const inBook = [...new Set(text.split(/[^\p{L}]+/u))]
  return typed
    .map((word) => {
      if (word.length < SHORTEST_TYPO || text.includes(word)) {
        return word
      }
      return inBook.find((other) => isOneLetterOff(word, other)) ?? word
    })
    .join(' ')
}

// Each word that is typed must be in the recipe, in any order.
export function searchRecipes(recipes, query) {
  const words = wordsOf(query)
  if (words.length === 0) {
    return recipes
  }
  return recipes.filter((recipe) => {
    const text = searchText(recipe)
    return words.every((word) => text.includes(word))
  })
}
