import { describe, expect, test } from 'vitest'
import { chooseLaziness, fitsLaziness, STOPS } from './laziness.js'

const MUG_CAKE = { name: 'Mug cake', kind: 'dessert', work: '3 min', time: '5 min' }
const TOAST = { name: 'Toast', kind: 'breakfast', work: '10 min', time: '' }
const STEW = { name: 'Stew', kind: 'dish', work: '20 min', time: '~3 h' }
const BEANS = { name: 'Beans', kind: 'dish', work: '35 min', time: '~3 h' }
const LATTE = { name: 'Latte', kind: 'drink', work: '', time: '' }
const COLD_BREW = { name: 'Cold brew', kind: 'drink', work: '', time: '16 h' }
const SYRUP = { name: 'Syrup', kind: 'drink', work: '', time: '15 min' }
const BREAD = { name: 'Bread', kind: 'dessert', work: '', time: '30 min' }
const ALL = [MUG_CAKE, TOAST, STEW, BEANS, LATTE, COLD_BREW, SYRUP, BREAD]

function namesThatFit(lazy) {
  return ALL.filter((recipe) => fitsLaziness(recipe, lazy)).map(({ name }) => name)
}

describe('which recipes fit', () => {
  test('off shows every recipe, also one that does not say its work', () => {
    expect(namesThatFit('')).toEqual(ALL.map(({ name }) => name))
  })

  test('a recipe with exactly the minutes still fits, one with more does not', () => {
    expect(namesThatFit('10')).toContain('Toast')
    expect(namesThatFit('5')).not.toContain('Toast')
  })

  test('the work counts, not the time in the pot', () => {
    expect(namesThatFit('20')).toContain('Stew')
    expect(namesThatFit('15')).not.toContain('Stew')
  })

  test('a drink takes a few minutes, also one that waits in the fridge for hours', () => {
    expect(namesThatFit('5')).toEqual(['Mug cake', 'Latte', 'Cold brew'])
  })

  test('a syrup counts with its total time', () => {
    expect(namesThatFit('10')).not.toContain('Syrup')
    expect(namesThatFit('15')).toContain('Syrup')
  })

  test('food that does not say its work never counts as easy', () => {
    expect(namesThatFit('25')).not.toContain('Bread')
  })

  test('each step to the right shows the same recipes or fewer', () => {
    const counts = STOPS.map(({ minutes }) => namesThatFit(minutes).length)
    expect(counts).toEqual([8, 6, 6, 5, 4, 3])
  })
})

test('an address with other minutes turns the slider off', () => {
  expect(chooseLaziness('10')).toBe('10')
  expect(chooseLaziness('')).toBe('')
  expect(chooseLaziness('7')).toBe('')
  expect(chooseLaziness('soup')).toBe('')
})
