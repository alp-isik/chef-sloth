// Opens the list and the recipes as a visitor: what "Tried or not" and the filters show for an address, and what
// each page says.

import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { App } from './App.jsx'
import { recipes } from './recipes.js'

// What the app asks of the browser, which a test does not have.
const browser = vi.hoisted(() => {
  globalThis.window = { addEventListener: () => {} }
  return { address: null }
})
vi.mock('./browser/address.js', async (importOriginal) => ({
  ...(await importOriginal()),
  useAddress: () => browser.address,
  useIsDialogOpen: () => false,
}))
vi.mock('./browser/useAllergies.js', () => ({ useAllergies: () => [[], () => {}, true] }))
vi.mock('./browser/theme.js', () => ({ currentTheme: () => 'light' }))
vi.mock('./browser/useCookingProgress.js', () => ({
  useCookingProgress: () => ({ progress: { ticked: [], servings: null } }),
}))
vi.mock('./browser/useScreenOn.js', () => ({ useScreenOn: () => '' }))

function open(slug, search = '') {
  browser.address = { slug, search: new URLSearchParams(search), from: null }
  return renderToStaticMarkup(<App />)
}

const tilesIn = (html) =>
  [...html.matchAll(/<a href="\/([^"/]+)\/" class="recipe-tile"/g)].map(([, slug]) => slug)
// The choice in the list of the browser, and the words that show on the button.
const chosen = (html) => html.match(/<option [^>]*selected=""[^>]*>(.*?)<\/option>/)[1]
const shownWords = (html) => html.match(/<span aria-hidden="true">(.*?)<\/span>/)[1]

test('the first page shows all, and the address turns the filter on', () => {
  expect([chosen(open('')), shownWords(open(''))]).toEqual(['All recipes', 'Tried or not'])
  expect(tilesIn(open(''))).toContain('tavuk-sote')

  const html = open('', 'tried=yes')
  expect([chosen(html), shownWords(html)]).toEqual(['Tried by the cook', 'Tried'])
  // One tile for each page, and it opens a version that was made.
  const tried = recipes.filter((recipe) => recipe.tried)
  const slugs = tried.map(({ slug }) => slug)
  expect(tilesIn(html)).toHaveLength(new Set(tried.map(({ page, slug }) => page || slug)).size)
  expect(tilesIn(html).filter((slug) => !slugs.includes(slug))).toEqual([])
})

test('"Not tried yet" shows the rest, and each tile opens a recipe that nobody made', () => {
  const html = open('', 'tried=no')
  expect([chosen(html), shownWords(html)]).toEqual(['Not tried yet', 'Not tried'])
  const untried = recipes.filter((recipe) => !recipe.tried)
  const slugs = untried.map(({ slug }) => slug)
  expect(tilesIn(html)).toHaveLength(new Set(untried.map(({ page, slug }) => page || slug)).size)
  expect(tilesIn(html).filter((slug) => !slugs.includes(slug))).toEqual([])
})

test.each(['maybe', 'YES', ''])('the address tried=%s shows all', (word) => {
  const html = open('', `tried=${word}`)
  expect(tilesIn(html)).toEqual(tilesIn(open('')))
  expect(chosen(html)).toBe('All recipes')
})

test('an old link to the dishes shows all food', () => {
  const food = recipes.filter(({ kind }) => kind === 'breakfast' || kind === 'dish')
  expect(tilesIn(open('', 'kind=dish')).toSorted()).toEqual(food.map(({ slug }) => slug).toSorted())
})

test('a link to a kitchen shows its dishes, and the search finds the kitchen', () => {
  const italian = recipes.filter(({ group }) => group === 'Italian').map(({ slug }) => slug)
  expect(italian).toContain('bolognese')
  expect(tilesIn(open('', 'kind=dish&group=Italian')).toSorted()).toEqual(italian.toSorted())
  expect(tilesIn(open('', 'q=italian'))).toEqual(expect.arrayContaining(italian))
})

test('a search with a typing mistake says what it shows', () => {
  const html = open('', 'q=chiken')
  expect(html).toContain('Nothing for “chiken”, so this is “chicken”.')
  expect(tilesIn(html)).toEqual(tilesIn(open('', 'q=chicken')))
  expect(tilesIn(html).length).toBeGreaterThan(0)
})

test('the links of the filters keep it, next to the search and the slider', () => {
  const html = open('', 'tried=yes&lazy=20&q=chicken')
  expect(html).toContain('href="/?q=chicken&amp;lazy=20&amp;tried=yes&amp;kind=food"')
})

// The texts of the links with a mark, as "Drinks true".
const marked = (html) =>
  [...html.matchAll(/<a [^>]*aria-current="(\w+)"[^>]*>([^<]+)</g)].map(
    ([, mark, label]) => `${label} ${mark}`,
  )
// The buttons of the row under the words.
const inRow = (html) =>
  [...html.match(/<ul class="parts sideways">(.*?)<\/ul>/)[1].matchAll(/<a [^>]*>([^<]+)</g)].map(
    ([, label]) => label,
  )

test('the filter that is on is marked, and with a part also the word of its section', () => {
  expect(marked(open(''))).toEqual(['All page'])
  expect(marked(open('', 'kind=drink'))).toEqual(['Drinks page'])
  expect(marked(open('', 'kind=drink&group=Coffee'))).toEqual(['Drinks true', 'Coffee page'])
  expect(marked(open('bolognese'))).toEqual([])
})

// Where a button leads that is on, and one that is off.
const linkOf = (html, label) => html.match(new RegExp(`href="([^"]+)"[^>]*>${label}<`))[1]
// Presses a button on the page and opens where it leads.
const press = (html, label) =>
  open('', linkOf(html, label).split('?')[1]?.replaceAll('&amp;', '&') ?? '')

test('a part pressed under "All" leaves the word and the row, and a second press shows all again', () => {
  const all = open('', 'lazy=20')
  const turkish = press(all, 'Turkish')
  expect(marked(turkish)).toEqual(['All true', 'Turkish page'])
  expect(inRow(turkish)).toEqual(inRow(all))
  expect(tilesIn(turkish)).toEqual(tilesIn(open('', 'kind=dish&group=Turkish&lazy=20')))
  expect(marked(press(turkish, 'Treats'))).toEqual(['All true', 'Treats page'])
  expect(press(turkish, 'Turkish')).toBe(all)
  expect(marked(press(turkish, 'Desserts'))).toEqual(['Desserts page'])
})

test('a part pressed under "Food" leaves that word on, and a second press shows all food again', () => {
  const food = press(open(''), 'Food')
  const turkish = press(food, 'Turkish')
  expect(marked(turkish)).toEqual(['Food true', 'Turkish page'])
  expect(inRow(turkish)).toEqual(inRow(food))
  expect(marked(press(turkish, 'Italian'))).toEqual(['Food true', 'Italian page'])
  expect(press(turkish, 'Turkish')).toBe(food)
})

test('a second press on a button shows its whole section again, and keeps the search', () => {
  const coffee = open('', 'kind=drink&group=Coffee&lazy=20')
  expect(linkOf(coffee, 'Coffee')).toBe('/?lazy=20&amp;kind=drink')
  expect(linkOf(coffee, 'Treats')).toBe('/?lazy=20&amp;kind=drink&amp;group=Treats')
  expect(linkOf(open('', 'kind=breakfast'), 'Breakfast')).toBe('/?kind=food')
  expect(linkOf(open('', 'kind=food'), 'Breakfast')).toBe('/?kind=breakfast')
})

test('"All" has every button, and a word only the parts of its section', () => {
  const drinks = ['Coffee', 'Matcha and tea', 'Treats', 'Syrups and sauces']
  expect(inRow(open(''))).toHaveLength(15)
  expect(inRow(open('bolognese'))).toHaveLength(15)
  expect(inRow(open('', 'kind=drink'))).toEqual(drinks)
  expect(inRow(open('', 'kind=drink&group=Coffee'))).toEqual(drinks)
  expect(inRow(open('', 'kind=dessert'))).toEqual(['From the oven', 'No oven'])
})

test('the row has an arrow for each way with a clear name, and the Tab key goes past both', () => {
  const arrows = [...open('').matchAll(/<button [^>]*title="(Show more[^"]*)"[^>]*>/g)]
  expect(arrows.map(([, title]) => title)).toEqual([
    'Show more to the left',
    'Show more to the right',
  ])
  for (const [button, title] of arrows) {
    expect(button).toContain(`aria-label="${title}"`)
    expect(button).toContain('tabindex="-1"')
  }
})

// Each heading under the title, as "2 Turkish", with the first recipe under it.
const headings = (html) =>
  [...html.matchAll(/<h([123])[^>]*>([^<]+)<\/h\1>/g)].map(([, level, text]) => `${level} ${text}`)
const partNames = (html) =>
  [
    ...html.matchAll(/<section class="wall-part" aria-labelledby="([^"]+)"><h2 id="\1">([^<]+)</g),
  ].map(([, , name]) => name)

test('"All" and a word show each part of the row under its heading', () => {
  for (const search of ['', 'kind=food', 'kind=dessert', 'kind=drink']) {
    const html = open('', search)
    expect(partNames(html), search).toEqual(inRow(html))
    expect(html.match(/<h2 [^>]*>[^<]+<\/h2><ul class="wall">/g)).toHaveLength(inRow(html).length)
  }
})

test('the white beans come first in the Turkish part', () => {
  const shown = headings(open(''))
  expect(shown[shown.indexOf('2 Turkish') + 1]).toBe('3 White beans with beef')
})

test('a chosen part and a search have no headings for parts, and their recipes come right under the title', () => {
  for (const search of ['kind=dish&group=Turkish', 'q=chicken', 'kind=food&q=chicken']) {
    const html = open('', search)
    expect(partNames(html)).toEqual([])
    expect(html).not.toContain('<h3')
  }
})

test('a part with nothing left for the filters loses its heading, and its button stays', () => {
  const html = open('', 'kind=dessert&tried=yes')
  expect(partNames(html)).toEqual(['From the oven'])
  expect(inRow(html)).toEqual(['From the oven', 'No oven'])
})

test('a search with nothing tried says so, with the way out', () => {
  const html = open('', 'tried=yes&q=tiramisu')
  expect(tilesIn(html)).toEqual([])
  expect(html).toContain(
    'No tried recipe found for “tiramisu”. Choose “All recipes” in place of “Tried by the cook”.',
  )

  expect(open('', 'tried=no&kind=dish&q=bolognese')).toContain(
    'No untried recipe found for “bolognese” in “Food”. Choose “All recipes” in place of “Not tried yet”.',
  )
})

test('each recipe says when nobody made it, and that the photos are AI-generated', () => {
  for (const { slug, kind, tried } of recipes) {
    // The other versions of a drink lie under the chosen one, and do not show.
    const shown = open(slug).replaceAll(
      /<div class="invisible">.*?<\/dl>(<p.*?<\/p>)?<\/div>/gs,
      '',
    )
    const words = kind === 'drink' ? 'Not made yet' : 'Not cooked yet'
    expect(shown.split(words).length - 1, slug).toBe(tried ? 0 : 1)
    expect(shown.split('The photos are AI-generated.').length - 1, slug).toBe(1)
  }
})
