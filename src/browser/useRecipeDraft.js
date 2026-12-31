// The recipe that somebody types in to send. Kept in localStorage until they clear it: it stays on this phone, also
// after a reload.

import { useState } from 'react'
import { EMPTY_DRAFT, isEmptyDraft } from '../sentRecipe.js'

const KEY = 'recipes.draft'

export function readDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    const fields = Object.keys(EMPTY_DRAFT).filter((field) => typeof saved[field] === 'string')
    return { ...EMPTY_DRAFT, ...Object.fromEntries(fields.map((field) => [field, saved[field]])) }
  } catch {
    // Nothing is kept, or the browser blocks site data.
    return EMPTY_DRAFT
  }
}

// Returns false when the browser could not save it.
export function saveDraft(draft) {
  try {
    if (isEmptyDraft(draft)) {
      localStorage.removeItem(KEY)
    } else {
      localStorage.setItem(KEY, JSON.stringify(draft))
    }
    return true
  } catch {
    return false
  }
}

export function useRecipeDraft() {
  const [draft, setDraft] = useState(readDraft)
  const [isKept, setIsKept] = useState(true)

  function changeDraft(next) {
    setDraft(next)
    setIsKept(saveDraft(next))
  }

  return { draft, isKept, changeDraft }
}
