import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'
import { IngredientList } from './IngredientList.jsx'

// The real link reads the address of the browser, which a test does not have.
vi.mock('./PageLink.jsx', () => ({ PageLink: ({ children }) => <a>{children}</a> }))

const INGREDIENTS = [
  { text: '600 g chicken', slug: '', optional: false, allergens: [] },
  {
    text: '2 tbsp almond flakes',
    slug: '',
    optional: true,
    allergens: [{ id: 'almonds', level: 'has', source: 'almond flakes' }],
  },
  {
    text: '2 tsp caramel sauce',
    slug: 'caramel-sauce',
    optional: true,
    bought: true,
    allergens: [{ id: 'almonds', level: 'check', source: 'bought caramel sauce' }],
  },
  {
    text: '100 g cocoa powder',
    slug: '',
    optional: false,
    allergens: [{ id: 'almonds', level: 'trace', source: 'cocoa powder' }],
  },
  { text: '60 ml chai', slug: 'chai', optional: false, bought: false, allergens: [] },
]

// What a person reads on each line of the list.
function linesOfTheList(allergies) {
  const html = renderToStaticMarkup(
    <IngredientList
      ingredients={INGREDIENTS}
      factor={2}
      allergies={allergies}
      ticked={[]}
      onTick={() => {}}
    />,
  )
  return html
    .split('</li>')
    .map((line) => line.replace(/<[^>]+>/g, '').trim())
    .filter(Boolean)
}

test('only an ingredient that can be left out says "optional", and only one that shops sell "or buy it"', () => {
  expect(linesOfTheList([])).toEqual([
    '1200 g chicken',
    '4 tbsp almond flakes optional',
    '4 tsp caramel sauce optional, or buy itRecipe for caramel sauce',
    '200 g cocoa powder',
    '120 ml chaiRecipe for chai',
  ])
})

test('an ingredient with something that the person can not eat says so in words', () => {
  expect(linesOfTheList(['almonds'])).toEqual([
    '1200 g chicken',
    '4 tbsp almond flakes optional. Has almonds',
    '4 tsp caramel sauce optional, or buy it. May have almondsRecipe for caramel sauce',
    // Only traces: these stand above the list.
    '200 g cocoa powder',
    '120 ml chaiRecipe for chai',
  ])
})
