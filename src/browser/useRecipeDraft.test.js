// The test has no real browser, so its storage is a small copy.

import { beforeEach, expect, test, vi } from 'vitest'
import { EMPTY_DRAFT } from '../sentRecipe.js'
import { readDraft, saveDraft } from './useRecipeDraft.js'

const SOUP = { ...EMPTY_DRAFT, name: 'Soup', steps: 'Boil it.\n' }

let kept

beforeEach(() => {
  kept = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => kept.set(key, value),
    removeItem: (key) => kept.delete(key),
  })
})

test('what is typed is there again after a reload', () => {
  expect(saveDraft(SOUP)).toBe(true)
  expect(readDraft()).toEqual(SOUP)
})

test('a cleared recipe leaves nothing behind', () => {
  saveDraft(SOUP)
  saveDraft(EMPTY_DRAFT)
  expect(kept.size).toBe(0)
  expect(readDraft()).toEqual(EMPTY_DRAFT)
})

test.each(['not json', 'null', '{"name":5}'])('starts empty with a broken save: %s', (saved) => {
  vi.stubGlobal('localStorage', { getItem: () => saved })
  expect(readDraft()).toEqual(EMPTY_DRAFT)
})

test('says so when the browser saves nothing', () => {
  vi.stubGlobal('localStorage', undefined)
  expect(readDraft()).toEqual(EMPTY_DRAFT)
  expect(saveDraft(SOUP)).toBe(false)
})
