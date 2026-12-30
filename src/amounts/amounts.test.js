// The expected values are worked out by hand, not with the code.

import { describe, expect, test } from 'vitest'
import { readNumber, scaleIngredient, scaleText } from './amounts.js'

function ingredient(text, factor) {
  const { amount, name } = scaleIngredient(text, factor)
  return [amount, name].filter(Boolean).join(' ')
}

function step(text, factor) {
  return scaleText(text, factor)
    .map((piece) => piece.text)
    .join('')
}

const DOUBLE = 2
const HALF = 0.5
const FROM_6_TO_4 = 4 / 6
const FROM_6_TO_1 = 1 / 6
const FROM_6_TO_5 = 5 / 6

test.each([
  ['2', 2],
  ['1.5', 1.5],
  ['1,5', 1.5],
  ['3/4', 0.75],
  ['1 1/2', 1.5],
])('reads %s as %d', (text, number) => {
  expect(readNumber(text)).toBe(number)
})

describe('an ingredient', () => {
  test.each([
    // A plain amount.
    ['700 g beef, cubes', DOUBLE, '1400 g beef, cubes'],
    ['500 g dry white beans (no soaking)', HALF, '250 g dry white beans (no soaking)'],
    ['3 tbsp butter', DOUBLE, '6 tbsp butter'],
    ['1,5 dl milk', DOUBLE, '3 dl milk'],
    // A fraction.
    ['3/4 tsp paprika', DOUBLE, '1 1/2 tsp paprika'],
    ['3/4 tsp paprika', FROM_6_TO_4, '1/2 tsp paprika'],
    ['1/4 tsp chili flakes', HALF, '1/8 tsp chili flakes'],
    ['1 1/2 tsp salt', DOUBLE, '3 tsp salt'],
    ['1 tsp dried oregano', FROM_6_TO_4, '2/3 tsp dried oregano'],
    // A range, and "about".
    ['4-5 Ferrero Rochers', DOUBLE, '8-10 Ferrero Rochers'],
    ['4-5 Ferrero Rochers', HALF, '2-2 1/2 Ferrero Rochers'],
    ['4–5 dates', DOUBLE, '8-10 dates'],
    ['~40 g walnuts', DOUBLE, '~80 g walnuts'],
    // Only the first amount changes.
    ['2 l hot water + top up', DOUBLE, '4 l hot water + top up'],
    ['1 tin(s) tomatoes (400 g)', DOUBLE, '2 tins tomatoes (400 g)'],
    // No amount.
    ['salt', DOUBLE, 'salt'],
    ['2% milk', DOUBLE, '2% milk'],
  ])('%s, times %d: %s', (text, factor, expected) => {
    expect(ingredient(text, factor)).toBe(expected)
  })

  test.each([
    // 700 / 6 = 116.67 and 700 / 6 * 5 = 583.33: to 5 g. 40 / 6 = 6.67: to half a gram.
    ['700 g beef', FROM_6_TO_1, '115 g beef'],
    ['700 g beef', FROM_6_TO_5, '585 g beef'],
    ['40 g walnuts', FROM_6_TO_1, '6.5 g walnuts'],
    // 2 / 6 l = 333 ml, 2 / 6 * 5 = 1.67 l.
    ['2 l hot water', FROM_6_TO_1, '335 ml hot water'],
    ['2 l hot water', FROM_6_TO_5, '1.7 l hot water'],
    ['1 kg flour', HALF, '500 g flour'],
    // A tablespoon is 3 teaspoons: 1 / 6 tbsp = 1/2 tsp.
    ['1 tbsp tomato paste', FROM_6_TO_1, '1/2 tsp tomato paste'],
    ['3 tbsp butter', FROM_6_TO_1, '1/2 tbsp butter'],
    // 1/4 tsp for 6 is 1/24 tsp for 1: nobody can measure that.
    ['1/4 tsp chili flakes', FROM_6_TO_1, 'a pinch of chili flakes'],
    ['0.5 g saffron', FROM_6_TO_1, '0.5 g saffron'],
  ])('rounds to what a kitchen can measure: %s, times %d: %s', (text, factor, expected) => {
    expect(ingredient(text, factor)).toBe(expected)
  })

  test.each([
    ['2 onion(s)', 1, '2 onions'],
    ['2 onion(s)', HALF, '1 onion'],
    ['2 onion(s)', FROM_6_TO_1, '1/3 onion'],
    ['3 garlic clove(s)', HALF, '1 1/2 garlic cloves'],
    ['1 big handful(s) fresh parsley, chopped', 1, '1 big handful fresh parsley, chopped'],
    ['1 big handful(s) fresh parsley, chopped', DOUBLE, '2 big handfuls fresh parsley, chopped'],
    ['2 tomato(es)', HALF, '1 tomato'],
    ['1 kg onion(s)', 1, '1 kg onions'],
  ])('writes one or many: %s, times %d: %s', (text, factor, expected) => {
    expect(ingredient(text, factor)).toBe(expected)
  })
})

describe('a step', () => {
  test('changes each amount with a kitchen unit', () => {
    expect(step('Heat 2 tbsp olive oil + 2 tbsp butter on high heat.', DOUBLE)).toBe(
      'Heat 4 tbsp olive oil + 4 tbsp butter on high heat.',
    )
    expect(step('Taste, then salt slowly (start with 1/2 tsp).', DOUBLE)).toBe(
      'Taste, then salt slowly (start with 1 tsp).',
    )
    expect(step('Add ~100-150 g rice.', HALF)).toBe('Add ~50-75 g rice.')
  })

  test('changes a count in curly brackets', () => {
    expect(step('Add {2} diced onion(s) and {3} sliced garlic clove(s).', DOUBLE)).toBe(
      'Add 4 diced onions and 6 sliced garlic cloves.',
    )
    expect(step('Add {2} diced onion(s).', HALF)).toBe('Add 1 diced onion.')
  })

  test('a pinch has "of" only when its food stands behind it', () => {
    expect(step('Add 1/4 tsp salt. Taste, and add 1/4 tsp.', FROM_6_TO_1)).toBe(
      'Add a pinch of salt. Taste, and add a pinch.',
    )
    expect(step('Stir in the cumin (1/4 tsp), then 1/4 tsp of the salt.', FROM_6_TO_1)).toBe(
      'Stir in the cumin (a pinch), then a pinch of the salt.',
    )
  })

  test('keeps minutes, degrees, sizes and other counts', () => {
    const texts = [
      'Every 30 min: stir the bottom.',
      'Oven 175 °C, top + bottom heat',
      'Keep the level 5 cm under the rim. Medium heat (~6), lid off.',
      'Heat ~3.5, lid a little open.',
      'Done when 3 beans from different spots are creamy inside.',
      'Bake 55-60 min (toothpick clean)',
      'Cut it in 2 large pieces.',
    ]
    expect(texts.map((text) => step(text, DOUBLE))).toEqual(texts)
  })

  test('marks the amounts, so the page can show them in bold', () => {
    expect(scaleText('Stir in 1 tbsp butter.', 1)).toEqual([
      { text: 'Stir in ' },
      { text: '1 tbsp', isAmount: true },
      { text: ' butter.' },
    ])
  })
})
