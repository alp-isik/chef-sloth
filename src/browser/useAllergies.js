// What the person can not eat, for every recipe. Kept in localStorage: it stays on this phone, and it is there
// before the page draws the first time.

import { useSyncExternalStore } from 'react'
import { ALLERGENS } from '../allergens.js'

const KEY = 'recipes.allergies'
const listeners = new Set()

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return ALLERGENS.filter((id) => saved.includes(id))
  } catch {
    // Nothing is kept, or the browser blocks site data.
    return []
  }
}

// `isKept` is false when the browser could not save the last change.
let choice = { allergies: read(), isKept: true }

function show(allergies, isKept) {
  choice = { allergies, isKept }
  for (const listener of listeners) {
    listener()
  }
}

// The same book in another tab.
window.addEventListener('storage', ({ key }) => {
  if (key === KEY || key === null) {
    show(read(), true)
  }
})

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function save(ids) {
  // Always in the order of the list, so a warning reads the same each time.
  const allergies = ALLERGENS.filter((id) => ids.includes(id))
  try {
    localStorage.setItem(KEY, JSON.stringify(allergies))
    show(allergies, true)
  } catch {
    // Site data is blocked or full: the choice lasts until the page closes, and the dialog says so.
    show(allergies, false)
  }
}

export function useAllergies() {
  const { allergies, isKept } = useSyncExternalStore(subscribe, () => choice)
  return [allergies, save, isKept]
}
