import { describe, expect, test } from 'vitest'
import { readRecipes } from '../build/readRecipes.js'
import { groupByPage } from './drinkVersions.js'
import { findTiles, listFittingPages } from './findTiles.js'
import { listFilters } from './filters.js'
import { listCandidates } from './pickForMe.js'

const recipes = readRecipes('recipes').map((recipe) => ({ ...recipe, picture: '' }))
const pages = groupByPage(recipes)
const ALL = { kind: '', group: '' }

function findFor(allergies, fields) {
  const start = { query: '', lazy: '', tried: '', filter: ALL, isShowingHidden: false }
  return findTiles(pages, { ...start, allergies, ...fields })
}

const slugsIn = ({ tiles }) => tiles.flatMap(({ versions }) => versions.map(({ slug }) => slug))

test('with no allergy everything is there, and nothing is hidden', () => {
  expect(findFor([])).toMatchObject({ hiddenCount: 0, hiddenIds: [] })
  expect(findFor([]).tiles).toHaveLength(pages.length)
})

test('what has it in the dish is hidden, what can be left out or has a label stays', () => {
  const found = findFor(['milk'])
  expect(found.hiddenIds).toEqual(['milk'])
  expect(found.hiddenCount).toBeGreaterThan(50)
  expect(found.tiles.length + found.hiddenCount).toBe(pages.length)
  // Cream is in the korma, and only the cheese on top of the bolognese has milk.
  expect(slugsIn(found)).not.toContain('chicken-korma')
  expect(slugsIn(found)).toContain('bolognese')
  expect(slugsIn(findFor(['almonds']))).toContain('chicken-korma')
})

test('only what hides something is named', () => {
  expect(findFor(['almonds', 'milk']).hiddenIds).toEqual(['milk'])
  expect(findFor(['almonds'])).toMatchObject({ hiddenCount: 0, hiddenIds: [] })
})

test('a drink page stays with the versions that fit', () => {
  const shaken = findFor(['milk'], { query: 'shaken espresso' })
  expect(slugsIn(shaken)).toContain('iced-vanilla-shaken-espresso')
  expect(slugsIn(shaken)).not.toContain('iced-caramel-shaken-espresso')
})

describe('the way back', () => {
  test('shows all, and the count stays', () => {
    const all = findFor(['milk'], { isShowingHidden: true })
    expect(all.tiles).toHaveLength(pages.length)
    expect(all.hiddenCount).toBe(findFor(['milk']).hiddenCount)
  })
})

test('it holds with a search, a kind and the lazy slider', () => {
  expect(findFor(['milk'], { query: 'korma' })).toMatchObject({ tiles: [], hiddenCount: 1 })
  expect(findFor(['milk'], { query: 'no such food' })).toMatchObject({ tiles: [], hiddenCount: 0 })

  const lazy = findFor(['milk'], { lazy: '10', filter: { kind: 'dish', group: '' } })
  expect(lazy.hiddenCount).toBeGreaterThan(0)
  expect(lazy.tiles.every(({ kind }) => kind === 'dish')).toBe(true)
  expect(slugsIn(lazy)).not.toContain('chicken-korma')
})

test('the number on each filter is the number of tiles that it shows, also 0', () => {
  const choices = ['', 'yes', 'no'].flatMap((tried) => [
    { query: '', lazy: '', tried },
    { query: '', lazy: '5', tried },
    { query: 'chicken', lazy: '25', tried },
  ])
  for (const choice of choices) {
    for (const allergies of [[], ['milk'], ['eggs', 'wheat']]) {
      const filters = listFilters(pages, listFittingPages(pages, { allergies, ...choice }))
      // Four words and fifteen buttons.
      expect(filters).toHaveLength(19)
      for (const filter of filters) {
        const { tiles } = findFor(allergies, { filter, ...choice })
        expect(filter.count, filter.label).toBe(tiles.length)
      }
    }
  }
  const milk = { allergies: ['milk'], query: '', lazy: '', tried: '' }
  const filters = listFilters(pages, listFittingPages(pages, milk))
  const breakfast = filters.find(({ label }) => label === 'Breakfast')
  expect(breakfast).toMatchObject({ count: 0 })
})

describe('"Tried by the cook"', () => {
  function food(slug, fields) {
    const texts = { page: '', choice: '', flavor: '', group: '', picture: '', also: '', about: '' }
    const facts = { servings: 2, makes: '', time: '', size: '', glass: '', tags: [] }
    const start = { name: slug, kind: 'dish', work: '10 min', tried: false, ingredients: [] }
    return { slug, ...texts, ...facts, ...start, boughtAllergens: [], ...fields }
  }
  const latte = (slug, choice, fields) =>
    food(slug, { kind: 'drink', group: 'Coffee', page: 'Latte', choice, work: '', ...fields })
  const butter = { text: 'butter', allergens: [{ id: 'milk', level: 'has', source: 'butter' }] }

  const book = groupByPage([
    food('rice', { tried: true, ingredients: [butter] }),
    food('stew', { tried: true, work: '25 min', group: 'Turkish' }),
    food('curry', { work: '25 min', group: 'Asian', ingredients: [butter] }),
    food('pie', { kind: 'dessert' }),
    food('cortado', { kind: 'drink', group: 'Coffee', work: '' }),
    latte('hot-latte', 'Hot', { picture: 'hot.webp' }),
    latte('iced-latte', 'Iced', { tried: true }),
  ])
  const start = { query: '', lazy: '', tried: 'yes', filter: ALL, isShowingHidden: false }
  const find = (fields) => findTiles(book, { ...start, allergies: [], ...fields })
  const slugs = (fields) => find(fields).tiles.map(({ slug }) => slug)

  test('off shows every recipe, on only what was made', () => {
    expect(find({ tried: '' }).tiles).toHaveLength(book.length)
    expect(slugs()).toEqual(['iced-latte', 'rice', 'stew'])
  })

  test('a drink opens on the version that was made, with its name', () => {
    const [tile] = find({ filter: { kind: 'drink', group: '' } }).tiles
    expect(tile).toMatchObject({ slug: 'iced-latte', name: 'iced-latte', picture: '' })
    expect(tile.versions).toHaveLength(1)
    expect(slugs({ tried: '' })).toContain('hot-latte')
  })

  test('it works together with a kind, a group, the slider, the search and the allergies', () => {
    expect(slugs({ filter: { kind: 'dish', group: '' } })).toEqual(['rice', 'stew'])
    expect(slugs({ filter: { kind: 'dessert', group: '' } })).toEqual([])
    expect(slugs({ filter: { kind: 'drink', group: 'Coffee' } })).toEqual(['iced-latte'])
    expect(slugs({ lazy: '10' })).toEqual(['iced-latte', 'rice'])
    expect(slugs({ query: 'stew' })).toEqual(['stew'])
    expect(slugs({ query: 'pie' })).toEqual([])
    expect(find({ allergies: ['milk'] })).toMatchObject({ hiddenCount: 1, hiddenIds: ['milk'] })
    expect(slugs({ allergies: ['milk'] })).toEqual(['iced-latte', 'stew'])
  })

  test('"Just pick for me" only picks what was made', () => {
    const picks = listCandidates(find().tiles, []).map(({ slug }) => slug)
    expect(picks).toEqual(['iced-latte', 'rice', 'stew'])
  })

  describe('"Not tried yet"', () => {
    const untried = (fields) => slugs({ tried: 'no', ...fields })

    test('shows only what nobody made, and a drink opens on a version that was not made', () => {
      expect(untried()).toEqual(['cortado', 'curry', 'hot-latte', 'pie'])
      const { tiles } = find({ tried: 'no', query: 'latte' })
      expect(tiles[0]).toMatchObject({ slug: 'hot-latte', name: 'hot-latte' })
      expect(tiles[0].versions).toHaveLength(1)
    })

    test('it works together with a kind, a kitchen, the slider, the search and the allergies', () => {
      expect(untried({ filter: { kind: 'dish', group: '' } })).toEqual(['curry'])
      expect(untried({ filter: { kind: 'dish', group: 'Asian' } })).toEqual(['curry'])
      expect(untried({ filter: { kind: 'dish', group: 'Turkish' } })).toEqual([])
      expect(slugs({ filter: { kind: 'dish', group: 'Turkish' } })).toEqual(['stew'])
      expect(untried({ lazy: '10' })).toEqual(['cortado', 'hot-latte', 'pie'])
      expect(untried({ query: 'asian' })).toEqual(['curry'])
      expect(untried({ query: 'stew' })).toEqual([])
      expect(untried({ allergies: ['milk'] })).toEqual(['cortado', 'hot-latte', 'pie'])
      expect(find({ tried: 'no', allergies: ['milk'] }).hiddenCount).toBe(1)
    })

    test('"Just pick for me" only picks what was not made', () => {
      const picks = listCandidates(find({ tried: 'no' }).tiles, []).map(({ slug }) => slug)
      expect(picks).toEqual(['cortado', 'curry', 'hot-latte', 'pie'])
    })
  })
})
