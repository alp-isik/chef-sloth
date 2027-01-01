// If the menu at the left of a wide screen is open. It is, until somebody hides it: that choice is kept.

import { useState } from 'react'

const KEY = 'recipes.menu'
const HIDDEN = 'hidden'

export function readIsMenuOpen() {
  try {
    return localStorage.getItem(KEY) !== HIDDEN
  } catch {
    // The browser blocks site data.
    return true
  }
}

export function keepIsMenuOpen(isOpen) {
  try {
    localStorage.setItem(KEY, isOpen ? 'open' : HIDDEN)
  } catch {
    // Site data is blocked: the choice lasts until the page closes.
  }
}

export function useMenuOpen() {
  const [isOpen, setIsOpen] = useState(readIsMenuOpen)

  function choose(next) {
    keepIsMenuOpen(next)
    setIsOpen(next)
  }

  return [isOpen, choose]
}
