import { expect, test, vi } from 'vitest'
import { keepIsMenuOpen, readIsMenuOpen } from './useMenuOpen.js'

test('the menu is open at the first visit, and stays as somebody left it', () => {
  let saved = null
  vi.stubGlobal('localStorage', {
    getItem: () => saved,
    setItem: (key, value) => {
      saved = value
    },
  })
  expect(readIsMenuOpen()).toBe(true)
  keepIsMenuOpen(false)
  expect(readIsMenuOpen()).toBe(false)
  keepIsMenuOpen(true)
  expect(readIsMenuOpen()).toBe(true)
  vi.unstubAllGlobals()
})

test('a browser that blocks site data has the menu open', () => {
  const block = () => {
    throw new Error('Access is denied.')
  }
  vi.stubGlobal('localStorage', { getItem: block, setItem: block })
  expect(() => keepIsMenuOpen(false)).not.toThrow()
  expect(readIsMenuOpen()).toBe(true)
  vi.unstubAllGlobals()
})
