import { expect, test } from 'vitest'
import { readRecipes } from '../build/readRecipes.js'
import { ALLERGENS } from './allergens.js'
import { listTraces, listWarnings } from './allergyWarnings.js'
import { groupByPage, pageKey, tileOf } from './drinkVersions.js'
import { isInFilter } from './filters.js'
import { addPick, listCandidates, listRoll, pickNext } from './pickForMe.js'

const recipes = readRecipes('recipes').map((recipe) => ({ ...recipe, picture: '' }))
const tiles = groupByPage(recipes).map((page) => tileOf(page))
const find = (slug) => recipes.find((recipe) => recipe.slug === slug)

function makeRecipe(slug, fields) {
  return { slug, page: '', kind: 'dish', group: '', picture: '', ingredients: [], ...fields }
}

function makeFood(level, optional = false) {
  return { optional, allergens: [{ id: 'milk', level, source: 'butter' }] }
}

function makeTile(...versions) {
  const full = versions.map((version) => ({ boughtAllergens: [], ...version }))
  return { ...full[0], versions: full }
}

function slugsFor(tilesOfPage, allergies = []) {
  return listCandidates(tilesOfPage, allergies).map(({ slug }) => slug)
}

test('a recipe with it in a needed ingredient is out', () => {
  const tile = makeTile(makeRecipe('butter-rice', { ingredients: [makeFood('has')] }))
  expect(slugsFor([tile], ['milk'])).toEqual([])
  expect(slugsFor([tile], ['eggs'])).toEqual(['butter-rice'])
  expect(slugsFor([tile])).toEqual(['butter-rice'])
})

test('it is out too when an optional ingredient has it as well', () => {
  const ingredients = [makeFood('has', true), makeFood('has')]
  expect(slugsFor([makeTile(makeRecipe('gratin', { ingredients }))], ['milk'])).toEqual([])
})

test('one with it only in an optional ingredient, or with a label to read, can come', () => {
  const tile = makeTile(
    makeRecipe('soup', { ingredients: [makeFood('has', true), makeFood('check')] }),
  )
  expect(slugsFor([tile], ['milk'])).toEqual(['soup'])
})

test('one allergy of several is enough to be out', () => {
  const tile = makeTile(makeRecipe('butter-rice', { ingredients: [makeFood('has')] }))
  expect(slugsFor([tile], ['eggs', 'milk'])).toEqual([])
})

test('of a drink with more versions, one that fits comes, a version with a picture first', () => {
  const milky = makeRecipe('latte', { page: 'Latte', picture: 'a', ingredients: [makeFood('has')] })
  const plain = makeRecipe('oat-latte', { page: 'Latte' })
  const iced = makeRecipe('iced-oat-latte', { page: 'Latte', picture: 'b' })
  expect(slugsFor([makeTile(milky, plain, iced)], ['milk'])).toEqual(['iced-oat-latte'])
  expect(slugsFor([makeTile(milky, plain, iced)])).toEqual(['latte'])
  expect(slugsFor([makeTile(milky)], ['milk'])).toEqual([])
})

// Read straight from the ingredients, not with the code of the warnings.
test('in the whole book, nothing with a picked allergen in a needed ingredient ever comes', () => {
  for (const id of ALLERGENS) {
    for (const recipe of listCandidates(tiles, [id])) {
      const needed = recipe.ingredients.filter(({ optional }) => !optional)
      const inside = [...needed.flatMap(({ allergens }) => allergens), ...recipe.boughtAllergens]
      expect(inside.filter((each) => each.id === id && each.level === 'has')).toEqual([])
    }
  }
})

test('in the whole book, each one that can come with an allergen in it has words to show', () => {
  let count = 0
  for (const id of ALLERGENS) {
    for (const recipe of listCandidates(tiles, [id])) {
      const inside = [...recipe.ingredients, { allergens: recipe.boughtAllergens }]
      if (inside.some(({ allergens }) => allergens.some((each) => each.id === id))) {
        count += 1
        const titles = listWarnings(recipe, [id]).map(({ title }) => title)
        const lines = [...titles, ...listTraces(recipe, [id])]
        expect(lines.length, recipe.slug).toBeGreaterThan(0)
        expect(lines.every((line) => /^(Leave out|Read the label|Traces of)/.test(line))).toBe(true)
      }
    }
  }
  expect(count).toBeGreaterThan(0)
})

test('known recipes of the book', () => {
  const korma = [makeTile(find('chicken-korma'))]
  expect(slugsFor(korma, ['almonds'])).toEqual(['chicken-korma'])
  expect(slugsFor(korma, ['milk'])).toEqual([])
  // The milk is in the caramel sauce, a recipe of its own.
  expect(slugsFor([makeTile(find('blended-caramel-coffee'))], ['milk'])).toEqual([])
})

test('the drinks give only drinks, and a syrup comes only when the page shows nothing else', () => {
  const drinks = tiles.filter((tile) => isInFilter(tile, { kind: 'drink', group: '' }))
  expect(new Set(listCandidates(drinks, []).map(({ kind }) => kind))).toEqual(new Set(['drink']))

  const group = 'Syrups and sauces'
  expect(listCandidates(tiles, []).some((recipe) => recipe.group === group)).toBe(false)
  const syrups = tiles.filter((tile) => isInFilter(tile, { kind: 'drink', group }))
  expect(listCandidates(syrups, [])).toHaveLength(syrups.length)
})

test('no tiles give no candidates', () => {
  expect(listCandidates([], ['milk'])).toEqual([])
})

test.each([2, 3, 5, 20])(
  'of %i recipes, one comes again only after most of the others',
  (count) => {
    const candidates = Array.from({ length: count }, (_, index) => makeRecipe(`recipe-${index}`))
    let earlier = []
    const picks = []
    for (let turn = 0; turn < 300; turn += 1) {
      const pick = pickNext(candidates, earlier)
      earlier = addPick(earlier, pick)
      picks.push(pageKey(pick))
    }
    expect(new Set(picks).size).toBe(count)
    picks.forEach((key, index) => {
      const next = picks.indexOf(key, index + 1)
      if (next !== -1) {
        const between = new Set(picks.slice(index + 1, next))
        expect(between.size).toBeGreaterThan((count - 1) / 2)
      }
    })
  },
)

test('the only one comes each time, and picks of another kind do not count', () => {
  const [soup, stew] = [makeRecipe('soup'), makeRecipe('stew')]
  expect(pickNext([soup], ['soup'])).toBe(soup)
  expect(pickNext([soup, stew], ['soup', 'latte', 'cake'])).toBe(stew)
})

test('only what can come rolls past, never the same one twice in a row, pictures first', () => {
  for (const count of [2, 3, 30]) {
    const candidates = Array.from({ length: count }, (_, index) =>
      makeRecipe(`recipe-${index}`, { picture: index < 12 ? 'photo' : '' }),
    )
    const [result] = candidates
    const strip = [result, ...listRoll(candidates, result)]
    expect(strip.length).toBeGreaterThan(5)
    expect(strip.every((recipe) => candidates.includes(recipe))).toBe(true)
    expect(strip.some((recipe, index) => recipe === strip[index + 1])).toBe(false)
    expect(strip.every(({ picture }) => picture === 'photo')).toBe(true)
  }
  const soup = makeRecipe('soup')
  expect(listRoll([soup], soup)).toEqual([])
})
