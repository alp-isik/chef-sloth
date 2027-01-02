// The filters of the list: a word for each section, such as "Food", and a button for each part of it, such as "Turkish".
// A filter is { label, kind, group, section, isWord }. Its kind and its group are the ones of kinds.js, but "food" is
// breakfast and dishes together, and "" is every recipe.
// The address names the filter that is on, such as "/?kind=dish&group=Turkish".

import { GROUPS } from './kinds.js'

// The desserts have no group in their files, their tags say it.
const OVEN = 'From the oven'
const NO_OVEN = 'No oven'
const OVEN_TAGS = ['oven', 'baking']

const word = (label, kind) => ({ label, kind, group: '', section: kind, isWord: true })
const part = (section, kind, group, label = group) => ({ label, kind, group, section })

// A word shows its whole section, and a button one part of it. Only one of them all is on at a time.
const FILTERS = [
  word('All', ''),
  word('Food', 'food'),
  word('Desserts', 'dessert'),
  word('Drinks', 'drink'),
  part('food', 'breakfast', '', 'Breakfast'),
  ...GROUPS.dish.map((group) => part('food', 'dish', group)),
  ...[OVEN, NO_OVEN].map((group) => part('dessert', 'dessert', group)),
  ...GROUPS.drink.map((group) => part('drink', 'drink', group)),
]

function groupOf({ kind, group, versions }) {
  if (kind !== 'dessert') {
    return group
  }
  return versions[0].tags.some((tag) => OVEN_TAGS.includes(tag)) ? OVEN : NO_OVEN
}

export function isInFilter(recipe, { kind, group }) {
  if (kind === '') {
    return true
  }
  const kinds = kind === 'food' ? ['breakfast', 'dish'] : [kind]
  return kinds.includes(recipe.kind) && (group === '' || groupOf(recipe) === group)
}

// The tiles of a list, each part of the chosen word with its name, in the order of the buttons. A part with no tile
// is not there. A list with no parts, such as one kitchen, is one group with no name.
export function splitInParts(tiles, { isWord, section }) {
  if (!isWord) {
    return [{ label: '', tiles }]
  }
  return FILTERS.filter(
    (filter) => !filter.isWord && (section === '' || filter.section === section),
  )
    .map((filter) => ({
      label: filter.label,
      tiles: tiles.filter((tile) => isInFilter(tile, filter)),
    }))
    .filter((part) => part.tiles.length > 0)
}

// The filters above the list, each with the number of recipes that it shows. One with no recipe in the book is not
// there. One where all are hidden stays, with 0. `most` is the number with nothing hidden.
export function listFilters(recipes, shown = recipes) {
  const countIn = (list, filter) => list.filter((recipe) => isInFilter(recipe, filter)).length
  return FILTERS.filter((filter) => countIn(recipes, filter) > 0).map((filter) => ({
    ...filter,
    count: countIn(shown, filter),
    most: countIn(recipes, filter),
  }))
}

// The filter that belongs to an address. The dishes have no filter for all of them, so an old link to them opens
// Food. A group that is not there opens its kind, and a kind that is not there opens every recipe.
// A part stands under its own section, or with under=all under the word "All".
export function chooseFilter(filters, kind, group, under) {
  const wholeKind = kind === 'dish' ? 'food' : kind
  const chosen =
    filters.find((filter) => filter.kind === kind && filter.group === group) ??
    filters.find((filter) => filter.kind === wholeKind && filter.group === '') ??
    filters[0]
  return under === 'all' && !chosen.isWord ? { ...chosen, section: '' } : chosen
}

// What the address says about a filter, for chooseFilter().
export function addressOfFilter({ kind, group, section, isWord }) {
  return { kind, group, under: !isWord && section === '' ? 'all' : '' }
}

// Where the list is, for the title and a sentence. Nothing for the whole book.
export function placeOf({ kind, label }) {
  return kind === '' ? '' : label
}
