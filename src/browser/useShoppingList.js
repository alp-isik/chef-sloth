// The shopping list of this phone: the picked dishes with their servings, lines of the person's own, and the ticks.
// Kept in localStorage until somebody clears it, and two tabs show the same.

import { useSyncExternalStore } from 'react'

const KEY = 'recipes.shopping'
export const EMPTY_LIST = { dishes: [], own: [], ticked: [] }
const listeners = new Set()

const textsIn = (values) =>
  Array.isArray(values) ? values.filter((value) => typeof value === 'string') : []

function isDish(dish) {
  const { slug, servings } = dish ?? {}
  return (
    typeof slug === 'string' && (servings === null || (Number.isInteger(servings) && servings > 0))
  )
}

function read() {
  try {
    const { dishes, own, ticked } = JSON.parse(localStorage.getItem(KEY))
    return {
      dishes: Array.isArray(dishes) ? dishes.filter(isDish) : [],
      own: textsIn(own),
      ticked: textsIn(ticked),
    }
  } catch {
    // Nothing is kept, it is not from this app, or the browser blocks site data.
    return EMPTY_LIST
  }
}

// `isKept` is false when the browser could not save the last change.
let current = { list: read(), isKept: true }

function show(list, isKept) {
  current = { list, isKept }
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

// `change` gets the newest list, also when another tab just wrote it, and returns what is different in it.
// Returns the list from before and from after the change, for an undo.
export function changeShoppingList(change) {
  const newest = current.isKept ? read() : current.list
  const list = { ...newest, ...change(newest) }
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
    show(list, true)
  } catch {
    // Site data is blocked or full: the list lasts until the page closes, and the page of the list says so.
    show(list, false)
  }
  return { before: newest, after: list }
}

const readCurrent = () => current

// The second time is for a page that is drawn with no browser, as in the tests.
export function useShoppingList() {
  return useSyncExternalStore(subscribe, readCurrent, readCurrent)
}
