import { expect, test } from 'vitest'
import { groupByPage, listVersionButtons, tileOf } from './drinkVersions.js'

function drink(slug, name, page, choice, flavor, picture = '') {
  const kind = { kind: 'drink', group: 'Coffee', servings: 1, makes: '', time: '', size: '350 ml' }
  return { slug, name, page, choice, flavor, picture, ...kind }
}

const HOT = drink('latte', 'Latte', 'Latte', 'Hot', 'Plain')
const HOT_VANILLA = drink('vanilla-latte', 'Vanilla latte', 'Latte', 'Hot', 'Vanilla')
const ICED = drink('iced-latte', 'Iced latte', 'Latte', 'Iced', 'Plain', 'iced.webp')
const ICED_VANILLA = drink('iced-vanilla-latte', 'Iced vanilla latte', 'Latte', 'Iced', 'Vanilla')
const CORTADO = drink('cortado', 'Cortado', '', '', '')

const PAGES = groupByPage([ICED_VANILLA, ICED, HOT, CORTADO, HOT_VANILLA])
const LATTE_PAGE = PAGES[1]

test('one page for each recipe, and one for all versions of a drink, in the order of the buttons', () => {
  expect(PAGES).toEqual([
    { name: 'Cortado', kind: 'drink', group: 'Coffee', versions: [CORTADO] },
    {
      name: 'Latte',
      kind: 'drink',
      group: 'Coffee',
      versions: [HOT, HOT_VANILLA, ICED, ICED_VANILLA],
    },
  ])
})

test('each button changes one thing and keeps the other', () => {
  expect(listVersionButtons(LATTE_PAGE.versions, ICED_VANILLA)).toEqual([
    {
      label: 'Kind',
      options: [
        { value: 'Hot', slug: 'vanilla-latte', isChosen: false },
        { value: 'Iced', slug: 'iced-vanilla-latte', isChosen: true },
      ],
    },
    {
      label: 'Flavor',
      options: [
        { value: 'Plain', slug: 'iced-latte', isChosen: false },
        { value: 'Vanilla', slug: 'iced-vanilla-latte', isChosen: true },
      ],
    },
  ])
})

test('a tile has the name of its page, and opens the version on its picture', () => {
  expect(tileOf(LATTE_PAGE)).toMatchObject({
    name: 'Latte',
    slug: 'iced-latte',
    picture: 'iced.webp',
    facts: '4 versions',
  })
})

test('a search that finds some versions opens the first of them, with its own name', () => {
  expect(tileOf(LATTE_PAGE, [HOT_VANILLA, ICED_VANILLA])).toMatchObject({
    name: 'Vanilla latte',
    slug: 'vanilla-latte',
    picture: '',
    facts: '1 serving, 350 ml',
  })
})

test('a recipe with no versions keeps its name and its facts', () => {
  expect(tileOf(PAGES[0])).toMatchObject({ name: 'Cortado', facts: '1 serving, 350 ml' })
})
