// What a person chose above the list, next to the filter (filters.js): { query, lazy, tried }.
// - `query` is the text in the search.
// - `lazy` is the stop of the slider (laziness.js).
// - `tried` is the choice of "Tried or not" (tried.js).
// Each one is '' when it is off. They live in the address, such as "/?q=beans&lazy=10&tried=no", so a link and the back
// button bring them back.

import { chooseLaziness } from './laziness.js'
import { chooseTried } from './tried.js'

export const NO_CHOICES = { query: '', lazy: '', tried: '' }

// `search` are the URLSearchParams of the address.
export function readChoices(search) {
  return {
    query: search.get('q') ?? '',
    lazy: chooseLaziness(search.get('lazy') ?? ''),
    tried: chooseTried(search.get('tried') ?? ''),
  }
}

// The other way: what the address says about them.
export function addressOfChoices({ query, lazy, tried }) {
  return { q: query, lazy, tried }
}
