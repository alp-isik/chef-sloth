// Walks through the book as a person with each allergy: the list with each search, kind and stop of the slider,
// "Just pick for me", and the page of every recipe with its versions and the cards of other dishes.
// What a recipe has is read straight from its ingredients, steps and notes, not with the code of the warnings.

import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'
import { readFoods } from '../build/readFoods.js'
import { ALLERGENS, NUTS } from './allergens.js'
import { App } from './App.jsx'
import { groupByPage, tileOf } from './drinkVersions.js'
import { listKinds } from './kinds.js'
import { STOPS } from './laziness.js'
import { AllergyWarning } from './parts/AllergyWarning.jsx'
import { RecipeTile } from './parts/RecipeTile.jsx'
import { listCandidates } from './pickForMe.js'
import { recipes } from './recipes.js'

// What the app asks of the browser, which a test does not have.
const browser = vi.hoisted(() => {
  globalThis.window = { addEventListener: () => {} }
  return { address: null, allergies: [] }
})
vi.mock('./browser/address.js', () => ({
  useAddress: () => browser.address,
  useIsDialogOpen: () => false,
  hasMoved: () => false,
  openPage: () => {},
  goBack: () => {},
  replacePage: () => {},
  openPicture: () => {},
  pathOf: (slug) => `/${slug}/`,
  listPath: () => '/',
}))
vi.mock('./browser/useAllergies.js', () => ({
  useAllergies: () => [browser.allergies, () => {}, true],
}))
vi.mock('./browser/theme.js', () => ({ currentTheme: () => 'light' }))
vi.mock('./browser/useCookingProgress.js', () => ({
  useCookingProgress: () => ({ progress: { ticked: [], servings: null } }),
}))
vi.mock('./browser/useScreenOn.js', () => ({ useScreenOn: () => '' }))

const bySlug = new Map(recipes.map((recipe) => [recipe.slug, recipe]))
const pages = groupByPage(recipes)
const tiles = pages.map((page) => tileOf(page))
const kinds = listKinds(pages)

beforeEach(() => {
  browser.address = null
  browser.allergies = []
})

// "has" when the dish needs it, "maybe" when it can be left out or a label decides, or "" for nothing or traces.
function levelIn({ ingredients, boughtAllergens }, id) {
  const levels = (foods) =>
    foods.flatMap(({ allergens }) => allergens.filter((each) => each.id === id)).map((a) => a.level)
  const needed = [
    ...ingredients.filter(({ optional }) => !optional),
    { allergens: boughtAllergens },
  ]
  if (levels(needed).includes('has')) {
    return 'has'
  }
  return levels([...ingredients, ...needed]).some((level) => level !== 'trace') ? 'maybe' : ''
}

function open(slug, search, id) {
  browser.address = { slug, search: new URLSearchParams(search), from: null }
  browser.allergies = [id]
  return renderToStaticMarkup(<App />)
}

// The links with this class, as [{ recipe, html }].
function linksIn(html, className) {
  return [...html.matchAll(/<a href="\/([^"/]+)\/"[^>]*?class="([^"]*)".*?<\/a>/gs)]
    .filter(([, , classes]) => classes === className)
    .map(([link, slug]) => ({ recipe: bySlug.get(slug), html: link }))
}

function expectSign({ recipe, html }, id) {
  const level = levelIn(recipe, id)
  if (level === 'has') {
    expect(html, `${recipe.slug}, ${id}`).toContain(`Has ${id}`)
  } else if (level === 'maybe') {
    expect(html, `${recipe.slug}, ${id}`).toMatch(/Leave out the |Read (the label|\d+ labels)/)
  }
}

function expectFittingTiles(html, id) {
  const found = linksIn(html, 'recipe-tile')
  for (const link of found) {
    expect(levelIn(link.recipe, id), `${link.recipe.slug}, ${id}`).not.toBe('has')
    expectSign(link, id)
  }
  return found.length
}

test.each(ALLERGENS)('%s: the list, with each kind and each stop of the slider', (id) => {
  for (const { kind, group } of kinds) {
    for (const { minutes } of STOPS) {
      expectFittingTiles(open('', { kind, group, lazy: minutes }, id), id)
    }
  }
  expect(expectFittingTiles(open('', {}, id), id)).toBeGreaterThan(0)
})

test.each(ALLERGENS)(
  '%s: the search for each recipe, and the tile when it is shown again',
  (id) => {
    for (const recipe of recipes) {
      expectFittingTiles(open('', { q: recipe.name }, id), id)
      const tile = <RecipeTile recipe={{ ...recipe, versions: [recipe], facts: '' }} />
      expectSign({ recipe, html: renderToStaticMarkup(tile) }, id)
    }
  },
)

test.each(ALLERGENS)('%s: "Just pick for me"', (id) => {
  for (const recipe of listCandidates(tiles, [id])) {
    expect(levelIn(recipe, id), recipe.slug).not.toBe('has')
    const html = renderToStaticMarkup(<AllergyWarning recipe={recipe} allergies={[id]} />)
    expectSign({ recipe, html }, id)
  }
})

test.each(ALLERGENS)('%s: the page of each recipe, its versions and the cards', (id) => {
  for (const recipe of recipes) {
    const html = open(recipe.slug, {}, id)
    const warning = html.match(/<section aria-label="Allergy warning".*?<\/section>/s)?.[0] ?? ''
    expectSign({ recipe, html: warning }, id)

    const cards = linksIn(html, 'serve-with-card')
    expect(cards).toHaveLength(recipe.serveWith.length + recipe.goesWith.length)
    cards.forEach((card) => expectSign(card, id))

    const versions = html.match(/<div class="versions">.*?<\/div>/s)?.[0] ?? ''
    const offered = [...versions.matchAll(/href="\/([^"/]+)\/"/g)].map(([, slug]) => slug)
    for (const slug of offered.filter((other) => other !== recipe.slug)) {
      expect(levelIn(bySlug.get(slug), id), `${slug} on ${recipe.slug}, ${id}`).not.toBe('has')
    }
    expect(offered.includes(recipe.slug)).toBe(recipe.page !== '')
  }
})

// These name a food that nobody eats with the dish: the dish itself, a wrong one, one that is left out, a shelf or a hint on a label.
const NOTES_WITHOUT_SIGN = [
  'Overmix = tough bread',
  'Caramel sauce or caramel spread from a jar does not work here',
  'More time? Leave the bowl in the fridge for 2 h or the whole night. Then it holds without the egg too.',
  'Take the thick caramel from a tin or a jar',
  'A bought caramel sauce (karamellsaus) stands with the ice cream toppings.',
  'Read the label of the breadcrumbs when you can not have milk or egg',
  'No bacon? Fried mushrooms or leftover minced beef are good too.',
]

// The bread that is the dish itself, and "No milk."
const STEPS_WITHOUT_SIGN = ['puffy-fried-bread', 'quick-lahmacun', 'turkish-tea']

const textOf = (html) => html.replace(/<[^>]+>/g, '').replaceAll('\u00a0', ' ')
const linesOf = (html, className) => {
  const list = html.match(new RegExp(`<[uo]l class="${className}">(.*?)</[uo]l>`, 's'))?.[1] ?? ''
  return list.split('</li>').filter(Boolean)
}
const signsOf = (html) =>
  [...html.matchAll(/<span class="allergy-mark.*?<span class="sr-only">\. <\/span>(.*?)<\/span>/gs)]
    .map(([, words]) => words)
    .join('. ')
const withoutSigns = (html) => textOf(html.split('<span class="allergy-mark')[0])

// A step or a note says "oil" for the olive oil of the ingredients.
const namesFoodWith = (text, id) =>
  readFoods(text).allergens.some(
    (each) => each.id === id && each.level !== 'trace' && each.source !== 'oil',
  )

test.each(ALLERGENS)('%s: no line of a page names a food with it without a sign', (id) => {
  const isNut = NUTS.includes(id)
  for (const recipe of recipes) {
    const html = open(recipe.slug, {}, id)
    const where = `${recipe.slug}, ${id}`
    const signs = signsOf(linesOf(html, 'ingredients').join(''))

    // The foods of a step stand in the ingredients, so their sign is there.
    if (!STEPS_WITHOUT_SIGN.includes(recipe.slug)) {
      const steps = linesOf(html, 'steps').map(withoutSigns)
      for (const step of steps.filter((text) => namesFoodWith(text, id))) {
        expect(signs, `${where}: ${step}`).toContain(id)
      }
    }

    for (const line of linesOf(html, 'notes')) {
      const note = withoutSigns(line)
      const isExpected =
        namesFoodWith(note, id) &&
        !(isNut && note.startsWith('Allergic to nuts?')) &&
        !NOTES_WITHOUT_SIGN.some((start) => note.startsWith(start))
      if (isExpected) {
        expect(signsOf(line), `${where}: ${note}`).toContain(id)
      }
    }
  }
})

test.each([
  ['pesto-chicken-pasta', 'fish', 'Tuna works', 'Has fish'],
  ['pesto-chicken-pasta', 'pine nuts', 'From scratch', 'Has pine nuts'],
  ['crispy-smashed-potatoes', 'fish', 'Good next to chicken or fish', 'Has fish'],
  ['iced-vanilla-shaken-espresso', 'milk', 'Whole milk works too', 'Has milk'],
  ['lime-fish-tacos', 'mustard', 'For children', 'May have mustard'],
  ['butter-pot-roast', 'sesame', 'Eat it with', 'May have sesame'],
  ['creamy-tomato-chicken', 'sesame', 'Bread, pasta or rice', 'May have sesame'],
  ['tavuk-sote', 'wheat', 'Start the rice pilaf', 'Has wheat'],
])('the note on "%s" with %s: "%s" says "%s"', (slug, id, start, sign) => {
  const note = linesOf(open(slug, {}, id), 'notes').find((line) => textOf(line).startsWith(start))
  expect(textOf(note)).toContain(sign)
})

test.each([
  ['chicken-korma', 'almonds', 'With almonds', 'Has almonds'],
  ['nutty-banana-bread-with-ferrero-rocher', 'walnuts', 'With Ferrero Rochers', 'Has walnuts'],
  ['turkish-breakfast', 'sesame', 'With tahini', 'Has sesame'],
  ['bolognese', 'eggs', 'With parmesan', 'May have eggs'],
])('the step on "%s" with %s: "%s" says "%s"', (slug, id, words, sign) => {
  const step = linesOf(open(slug, {}, id), 'steps').find((line) => textOf(line).includes(words))
  expect(signsOf(step)).toContain(sign)
})

test('the step that names the dish of a card has the sign of that dish', () => {
  const steps = linesOf(open('slow-cooked-white-beans-with-beef', {}, 'wheat'), 'steps')
  expect(textOf(steps.find((line) => line.includes('rice pilaf')))).toContain('Has wheat')
})

test('the way back to a drink has the sign of that drink', () => {
  browser.allergies = ['milk']
  browser.address = {
    slug: 'chai-concentrate',
    search: new URLSearchParams(),
    from: 'chai-latte',
  }
  const html = renderToStaticMarkup(<App />)
  expect(html).toMatch(/Back to Chai latte.*?Has milk.*?<header/s)
})
