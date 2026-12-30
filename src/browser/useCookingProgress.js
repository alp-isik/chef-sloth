// What the phone remembers of one recipe while somebody cooks it: the ticks and the servings.
// Kept in localStorage, so it is still there after a reload, and two tabs show the same.
// A day after the last change it starts fresh: else the next stew opens crossed out, with the servings of last time.

import { useSyncExternalStore } from 'react'

const KEPT_MS = 24 * 60 * 60 * 1000
const NOTHING = { ticked: [], servings: null }
const listeners = new Set()
// What the browser did not save, by recipe: it blocks site data, or it has no room. It lasts until the page closes.
const notSaved = new Map()

function keyOf(slug) {
  return `recipes.cooking.${slug}`
}

function readText(slug) {
  if (notSaved.has(slug)) {
    return notSaved.get(slug)
  }
  try {
    return localStorage.getItem(keyOf(slug))
  } catch {
    // The browser blocks site data, and nothing changed yet.
    return null
  }
}

// A time far ahead is from a clock that was wrong, and would keep the ticks until then.
function isFresh(savedAt) {
  return Math.abs(Date.now() - savedAt) < KEPT_MS
}

function parseProgress(text) {
  try {
    const { ticked, servings, savedAt } = JSON.parse(text)
    if (!isFresh(savedAt)) {
      return NOTHING
    }
    return {
      ticked: Array.isArray(ticked) ? ticked : [],
      servings: Number.isInteger(servings) && servings > 0 ? servings : null,
    }
  } catch {
    // Nothing is kept, or it is not from this app.
    return NOTHING
  }
}

export function readProgress(slug) {
  return parseProgress(readText(slug))
}

// Changes only what is in `changes`. The rest stays as it is now, also when another tab wrote it.
export function saveProgress(slug, changes) {
  const text = JSON.stringify({ ...readProgress(slug), ...changes, savedAt: Date.now() })
  try {
    localStorage.setItem(keyOf(slug), text)
    notSaved.delete(slug)
  } catch {
    notSaved.set(slug, text)
  }
  for (const listener of listeners) {
    listener()
  }
}

// Changes one tick in the newest list, so a tick that another tab just wrote stays.
export function saveTick(slug, text, isTicked) {
  const others = readProgress(slug).ticked.filter((other) => other !== text)
  saveProgress(slug, { ticked: isTicked ? [...others, text] : others })
}

// The browser sends "storage" only for a change in another tab. Who comes back to a page that stayed open for days
// gets it fresh too, not at the first tick.
function subscribe(listener) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  document.addEventListener('visibilitychange', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
    document.removeEventListener('visibilitychange', listener)
  }
}

export function useCookingProgress(slug) {
  // As text, so React sees whether it changed, also when its day is over.
  const text = useSyncExternalStore(subscribe, () => JSON.stringify(readProgress(slug)))
  return {
    progress: JSON.parse(text),
    saveProgress: (changes) => saveProgress(slug, changes),
    saveTick: (ingredient, isTicked) => saveTick(slug, ingredient, isTicked),
  }
}
