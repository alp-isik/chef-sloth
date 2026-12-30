// Each `import` with fresh modules is a tab of its own. The tabs share one storage.

import { beforeEach, expect, test, vi } from 'vitest'

async function openTab() {
  vi.resetModules()
  return import('./useCookingProgress.js')
}

function storageOf(saved, { canSave = true } = {}) {
  return {
    getItem: (key) => saved.get(key) ?? null,
    setItem(key, text) {
      if (!canSave) {
        throw new Error('No room')
      }
      saved.set(key, text)
    },
  }
}

beforeEach(() => {
  vi.unstubAllGlobals()
})

test('a tick in one tab keeps the servings of the other tab', async () => {
  vi.stubGlobal('localStorage', storageOf(new Map()))
  const first = await openTab()
  const second = await openTab()
  second.readProgress('rice-pilaf')
  first.saveProgress('rice-pilaf', { servings: 12 })
  second.saveProgress('rice-pilaf', { ticked: ['60 g orzo'] })
  expect(first.readProgress('rice-pilaf')).toEqual({ ticked: ['60 g orzo'], servings: 12 })
})

// The page of the second tab still shows no tick when it is pressed there.
test('two quick ticks in two tabs both stay', async () => {
  vi.stubGlobal('localStorage', storageOf(new Map()))
  const first = await openTab()
  const second = await openTab()
  first.saveTick('rice-pilaf', 'salt', true)
  second.saveTick('rice-pilaf', '60 g orzo', true)
  expect(second.readProgress('rice-pilaf').ticked).toEqual(['salt', '60 g orzo'])
  first.saveTick('rice-pilaf', '60 g orzo', true)
  second.saveTick('rice-pilaf', 'salt', false)
  expect(first.readProgress('rice-pilaf').ticked).toEqual(['60 g orzo'])
})

test('each recipe keeps its own progress when the browser blocks site data', async () => {
  // Every use of it throws, as in a browser that blocks it.
  vi.stubGlobal('localStorage', undefined)
  const { readProgress, saveProgress } = await openTab()
  saveProgress('beans', { servings: 12 })
  saveProgress('rice-pilaf', { ticked: ['salt'] })
  saveProgress('beans', { ticked: ['2 onion(s)'] })
  expect(readProgress('beans')).toEqual({ ticked: ['2 onion(s)'], servings: 12 })
  expect(readProgress('rice-pilaf')).toEqual({ ticked: ['salt'], servings: null })
})

test('the newest progress counts when the storage is full, not the old one in it', async () => {
  const saved = new Map([
    ['recipes.cooking.beans', `{"ticked":["salt"],"servings":4,"savedAt":${Date.now()}}`],
  ])
  vi.stubGlobal('localStorage', storageOf(saved, { canSave: false }))
  const { readProgress, saveProgress } = await openTab()
  saveProgress('beans', { servings: 12 })
  expect(readProgress('beans')).toEqual({ ticked: ['salt'], servings: 12 })
})

test('it lasts a night, and a day after the last change the recipe starts fresh', async () => {
  vi.stubGlobal('localStorage', storageOf(new Map()))
  vi.useFakeTimers({ now: new Date('2026-12-01T18:00') })
  const { readProgress, saveProgress } = await openTab()
  saveProgress('beans', { ticked: ['salt'], servings: 12 })
  vi.setSystemTime(new Date('2026-12-02T09:00'))
  expect(readProgress('beans')).toEqual({ ticked: ['salt'], servings: 12 })
  vi.setSystemTime(new Date('2026-12-02T18:01'))
  expect(readProgress('beans')).toEqual({ ticked: [], servings: null })
  saveProgress('beans', { ticked: ['2 onion(s)'] })
  expect(readProgress('beans')).toEqual({ ticked: ['2 onion(s)'], servings: null })
  vi.useRealTimers()
})

test('ticks from a clock that was a year ahead do not stay for a year', async () => {
  const savedAt = Date.now() + 365 * 24 * 60 * 60 * 1000
  const saved = new Map([
    ['recipes.cooking.beans', JSON.stringify({ ticked: ['salt'], servings: 9, savedAt })],
  ])
  vi.stubGlobal('localStorage', storageOf(saved))
  const { readProgress } = await openTab()
  expect(readProgress('beans')).toEqual({ ticked: [], servings: null })
})

test('what is in the storage and makes no sense counts as nothing', async () => {
  const saved = new Map([['recipes.cooking.beans', '{"ticked":"salt","servings":-2}']])
  vi.stubGlobal('localStorage', storageOf(saved))
  const { readProgress } = await openTab()
  expect(readProgress('beans')).toEqual({ ticked: [], servings: null })
  expect(readProgress('soup')).toEqual({ ticked: [], servings: null })
})
