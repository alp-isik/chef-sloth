// Opens the app on a wide screen as a visitor: what the menu at the left shows, marks and opens.

import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { App } from '../App.jsx'

// What the app asks of the browser, which a test does not have.
const browser = vi.hoisted(() => {
  globalThis.window = { addEventListener: () => {} }
  return { address: null, isWide: true, isMenuOpen: true }
})
vi.mock('../browser/address.js', async (importOriginal) => ({
  ...(await importOriginal()),
  useAddress: () => browser.address,
  useIsDialogOpen: () => false,
}))
vi.mock('../browser/useIsWide.js', () => ({ useIsWide: () => browser.isWide }))
vi.mock('../browser/useMenuOpen.js', () => ({ useMenuOpen: () => [browser.isMenuOpen, () => {}] }))
vi.mock('../browser/useAllergies.js', () => ({ useAllergies: () => [[], () => {}, true] }))
vi.mock('../browser/theme.js', () => ({ currentTheme: () => 'light' }))
vi.mock('../browser/useCookingProgress.js', () => ({
  useCookingProgress: () => ({ progress: { ticked: [], servings: null } }),
}))
vi.mock('../browser/useScreenOn.js', () => ({ useScreenOn: () => '' }))

function open(slug, search = '', isWide = true, isMenuOpen = true) {
  browser.address = { slug, search: new URLSearchParams(search), from: null }
  browser.isWide = isWide
  browser.isMenuOpen = isMenuOpen
  return renderToStaticMarkup(<App />)
}

// The filters in the menu, as { label, count, mark, href }.
function filtersIn(html) {
  const nav = html.match(/<nav aria-label="Kinds">(.*?)<\/nav>/s)[1]
  return [...nav.matchAll(/<a ([^>]*)>(.*?)<\/a>/gs)].map(([, attributes, content]) => {
    const [, label, count] = content.replaceAll(/<[^>]*>/g, '').match(/^(.*?) (\d+)$/)
    return {
      label,
      count: Number(count),
      mark: attributes.match(/aria-current="(\w+)"/)?.[1],
      href: attributes.match(/href="([^"]*)"/)[1].replaceAll('&amp;', '&'),
    }
  })
}
const labels = (html) => filtersIn(html).map(({ label }) => label)
const marked = (html) =>
  filtersIn(html)
    .filter(({ mark }) => mark)
    .map(({ label, mark }) => `${label} ${mark}`)
const linkOf = (html, name) => filtersIn(html).find(({ label }) => label === name).href

test('a wide and a narrow screen each have the filters and the name of the book once', () => {
  for (const isWide of [true, false]) {
    const html = open('', '', isWide)
    expect(html.match(/<nav /g)).toHaveLength(1)
    expect(html.match(/class="book-name"/g)).toHaveLength(1)
    expect(html.includes('Skip the menu')).toBe(isWide)
  }
})

test('a hidden menu takes its filters along, and the name and the button to bring it back stay', () => {
  for (const slug of ['', 'bolognese']) {
    const html = open(slug, '', true, false)
    expect(html).not.toContain('<nav ')
    expect(html.match(/class="book-name"/g)).toHaveLength(1)
    expect(html).toContain('aria-label="Show the menu"')
  }
  expect(open('')).toContain('aria-label="Hide the menu"')
})

test('a narrow window has no button for the menu, and always its filters', () => {
  const html = open('', '', false, false)
  expect(html).not.toContain('the menu"')
  expect(html).toContain('<nav aria-label="Kinds">')
})

test('the menu comes first, then the search, the buttons and the page', () => {
  const html = open('')
  const places = ['Skip the menu', '<nav ', 'type="search"', 'Shopping', 'Allergies', '<main'].map(
    (text) => html.indexOf(text),
  )
  expect(places).not.toContain(-1)
  expect(places).toEqual(places.toSorted((a, b) => a - b))
})

test('every section stands in the menu with its parts under it, whatever is open', () => {
  const all = [
    'All recipes',
    ...['Food', 'Breakfast', 'Turkish', 'Italian', 'Greek and Lebanese', 'Indian', 'Asian'],
    ...['Mexican', 'American', 'Northern European'],
    ...['Desserts', 'From the oven', 'No oven'],
    ...['Drinks', 'Coffee', 'Matcha and tea', 'Treats', 'Syrups and sauces'],
  ]
  expect(labels(open(''))).toEqual(all)
  expect(labels(open('', 'kind=drink'))).toEqual(all)
  expect(labels(open('bolognese'))).toEqual(all)
})

test('the open filter is marked, and with a part also its word', () => {
  expect(marked(open(''))).toEqual(['All recipes page'])
  expect(marked(open('', 'kind=drink'))).toEqual(['Drinks page'])
  expect(marked(open('', 'kind=dish&group=Turkish'))).toEqual(['Food true', 'Turkish page'])
})

test('a part that was pressed under "All" in a narrow window has the mark of its own word', () => {
  const html = open('', 'kind=dish&group=Turkish&under=all')
  expect(marked(html)).toEqual(['Food true', 'Turkish page'])
  expect(linkOf(html, 'Turkish')).toBe('/')
})

test.each(['bolognese', 'shopping-list', 'send-a-recipe', 'no-such-recipe'])(
  'nothing in the menu is marked on /%s/',
  (slug) => {
    expect(marked(open(slug))).toEqual([])
  },
)

test('a second press on the open filter shows all recipes again, and keeps the search and the slider', () => {
  const html = open('', 'q=milk&lazy=20&kind=drink&group=Coffee')
  expect(linkOf(html, 'Coffee')).toBe('/?q=milk&lazy=20')
  expect(linkOf(html, 'Treats')).toBe('/?q=milk&lazy=20&kind=drink&group=Treats')
  expect(linkOf(html, 'Drinks')).toBe('/?q=milk&lazy=20&kind=drink')
  expect(linkOf(open('', 'kind=drink'), 'Drinks')).toBe('/')
})

test('a search changes the numbers, and a filter with nothing left stays with 0', () => {
  const html = open('', 'q=tiramisu')
  expect(labels(html)).toEqual(labels(open('')))
  const countOf = (name) => filtersIn(html).find(({ label }) => label === name).count
  expect([countOf('Turkish'), countOf('Drinks')]).toEqual([0, 0])
  expect(countOf('Desserts')).toBeGreaterThan(0)
})
