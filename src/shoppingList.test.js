// The expected amounts are worked out by hand from the files in recipes/.

import { expect, test } from 'vitest'
import { readRecipes } from '../build/readRecipes.js'
import { listToBuy, nameInShop, SAME_FOOD, withoutTicksOf, writeListText } from './shoppingList.js'

const recipes = readRecipes('recipes')

function pick(slug, servings) {
  const recipe = recipes.find((each) => each.slug === slug)
  return { recipe, servings: servings ?? recipe.servings }
}

const linesOf = (dishes) =>
  listToBuy(dishes).map(({ amount, name }) => [amount, name].filter(Boolean).join(' '))
const lineWith = (dishes, food) => linesOf(dishes).filter((line) => line.includes(food))

test('the same food in two dishes adds up, each with its own servings', () => {
  // Bolognese for 4, and beef keema for 8, which is twice its file.
  const dishes = [pick('bolognese'), pick('beef-keema-with-peas', 8)]
  // 400 + 2 x 600
  expect(lineWith(dishes, 'minced beef')).toEqual(['1.6 kg minced beef'])
  // 1 + 2 x 1, and the red onion is another thing: 2 x 1/2
  expect(lineWith(dishes, 'onion')).toEqual(['3 onions', '1 red onion'])
  // 2 + 2 x 3
  expect(lineWith(dishes, 'garlic')).toEqual(['8 garlic cloves'])
  // 2 + 2 x 2
  expect(lineWith(dishes, 'tomato paste')).toEqual(['6 tbsp tomato paste'])
  // Bolognese does not say how much. Keema: 2 x 1 in the dish, and 2 x 1/2 for the rice.
  expect(lineWith(dishes, 'salt')).toEqual(['3 tsp + some salt'])
})

test('a sum is in kilos from 1 kg, but only when no gram gets lost', () => {
  // 400 + 600, then 400 + 600 x 3 / 4 = 850, then 400 x 2 + 600 x 3 / 4 = 1250
  const beefFor = (bolognese, keema) =>
    lineWith([pick('bolognese', bolognese), pick('beef-keema-with-peas', keema)], 'minced beef')
  expect(beefFor(4, 4)).toEqual(['1 kg minced beef'])
  expect(beefFor(4, 3)).toEqual(['850 g minced beef'])
  expect(beefFor(8, 3)).toEqual(['1250 g minced beef'])
})

test('two units stand next to each other, never as one sum', () => {
  const dishes = [pick('cottage-pie'), pick('nutty-banana-bread-with-ferrero-rocher')]
  expect(lineWith(dishes, 'flour')).toEqual(['4 tbsp + 180 g flour'])
  // 50 g, and 100 g that is melted
  expect(lineWith(dishes, 'butter')).toEqual(['150 g butter'])
  expect(lineWith([pick('rice-pilaf'), ...dishes], 'butter')).toEqual(['3 tbsp + 150 g butter'])
})

test('one dish says the same as its recipe, with no water from the tap', () => {
  expect(linesOf([pick('nutty-banana-bread-with-ferrero-rocher')])).toEqual([
    '3 very ripe bananas',
    '2 eggs',
    '100 g butter',
    '150 g sugar',
    '1 tsp vanilla',
    '1 tsp baking soda (natron)',
    '1/2 tsp salt',
    '180 g flour',
    '4-5 Ferrero Rochers',
    '~40 g walnuts',
  ])
  expect(lineWith([pick('beef-keema-with-peas'), pick('rice-pilaf')], 'water')).toEqual([])
})

test('a food is optional only when every dish can go without it, and those stand last', () => {
  const optionalOf = (dishes) => listToBuy(dishes).filter(({ optional }) => optional)
  const namesOf = (dishes) => optionalOf(dishes).map(({ name }) => name)
  expect(namesOf([pick('chicken-korma')])).toContain('turmeric')
  const both = [pick('chicken-korma'), pick('beef-keema-with-peas')]
  expect(namesOf(both)).not.toContain('turmeric')
  expect(listToBuy(both).slice(-namesOf(both).length)).toEqual(optionalOf(both))
})

test('a drink needs its homemade part, until the recipe of that part is on the list too', () => {
  const chai = '120 ml chai concentrate'
  expect(linesOf([pick('iced-chai-latte')])).toContain(chai)
  const both = linesOf([pick('iced-chai-latte'), pick('chai-concentrate')])
  expect(both).not.toContain(chai)
  expect(both).toContain('6 whole cloves')
})

test('a line keeps what each dish says about allergens', () => {
  const butter = listToBuy([pick('rice-pilaf')]).find(({ name }) => name === 'butter')
  expect(butter.allergens).toContainEqual({ id: 'milk', level: 'has', source: 'butter' })
})

test('another dish or more servings bring a ticked line back, and a dish that goes does not', () => {
  const partsOf = (dishes) => listToBuy(dishes).find(({ name }) => name === 'minced beef').parts
  const isTicked = (dishes, ticked) => partsOf(dishes).every((id) => ticked.includes(id))
  const both = [pick('bolognese'), pick('beef-keema-with-peas')]
  expect(isTicked(both, partsOf([both[0]]))).toBe(false)
  expect(isTicked([pick('bolognese', 6)], partsOf([both[0]]))).toBe(false)
  expect(isTicked([both[1]], withoutTicksOf('bolognese', partsOf(both)))).toBe(true)
  expect(withoutTicksOf('bolognese', partsOf([both[0]]))).toEqual([])
})

test('the text for a chat has the dishes, and what is still to buy', () => {
  const dishes = [pick('rice-pilaf', 3), pick('nutty-banana-bread-with-ferrero-rocher')]
  const [rice, orzo] = listToBuy(dishes)
  const nuts = listToBuy(dishes).at(-1)
  expect(writeListText({ dishes, lines: [rice, orzo, nuts], own: ['milk'] })).toBe(
    [
      'Shopping list',
      `For ${dishes[0].recipe.name} (3 servings), ${dishes[1].recipe.name} (1 loaf)`,
      '',
      '- 200 g baldo rice, or another short, round rice',
      '- 30 g orzo',
      '- ~40 g walnuts (optional)',
      '- milk',
    ].join('\n'),
  )
})

// The amounts are for the servings in each file.
test.each([
  ['parmesan', 'chicken-risotto', 'creamy-tomato-chickpeas', '110 g parmesan, grated'],
  ['cheddar', 'beef-enchiladas', 'loaded-fries', '300 g cheddar, grated'],
  ['cocoa powder', 'chocolate-mug-cake', 'tiramisu', '4 tbsp cocoa powder, unsweetened'],
  [
    'dried tomatoes',
    'creamy-tomato-chicken',
    'creamy-tomato-chickpeas',
    '160 g dried tomatoes in oil',
  ],
  ['breadcrumbs', 'izmir-kofte', 'fiskegrateng', '50 g + 4 tbsp breadcrumbs (strøkavring)'],
  [
    'chicken thighs',
    'oven-chicken-doner',
    'chicken-shawarma',
    '1.6 kg chicken thighs, no bone and no skin (lårfilet)',
  ],
])('%s with two names, in %s and %s, is one line', (food, first, second, line) => {
  expect(lineWith([pick(first), pick(second)], food)).toEqual([line])
})

// The ticks of a phone are kept with the words of the recipe, so a food that gets another name here keeps them.
test('a tick is for the words of the recipe, not for the name on the list', () => {
  const dishes = [pick('chicken-risotto', 4), pick('creamy-tomato-chickpeas', 4)]
  expect(listToBuy(dishes).find(({ name }) => name.includes('parmesan')).parts).toEqual([
    'chicken-risotto|4|60 g parmesan, grated',
    'creamy-tomato-chickpeas|4|50 g grated parmesan',
  ])
})

test('each name of SAME_FOOD is in a recipe', () => {
  const foods = recipes
    .flatMap(({ ingredients }) => ingredients)
    .map(({ text }) => text.replace(/^~?[\d/ .-]+(?:(?:g|kg|ml|l|tsp|tbsp) )?/, ''))
  const cut = foods.map((food) => food.replace(/, (?:melted|cold|chopped|sliced|whipped)$/, ''))
  const names = Object.keys(SAME_FOOD)
  expect(names.filter((name) => !cut.includes(name))).toEqual([])
  expect(names.filter((name) => nameInShop(name) !== SAME_FOOD[name])).toEqual([])
})
