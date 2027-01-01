// Each `import` with fresh modules is a tab of its own. The tabs share one storage.

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'

const KEY = 'recipes.shopping'
let saved

async function openTab() {
  vi.resetModules()
  const { changeShoppingList, useShoppingList } = await import('./useShoppingList.js')
  function read() {
    let shown
    renderToStaticMarkup(createElement(() => ((shown = useShoppingList()), null)))
    return shown
  }
  return { change: changeShoppingList, read }
}

function storage({ canSave = true } = {}) {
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
  saved = new Map()
  vi.stubGlobal('window', { addEventListener: () => {} })
  vi.stubGlobal('localStorage', storage())
})

test('the list is there on the next visit, and two tabs do not lose a change', async () => {
  const first = await openTab()
  const second = await openTab()
  first.change(() => ({ dishes: [{ slug: 'kofte', servings: 4 }] }))
  second.change(({ own }) => ({ own: [...own, 'milk'] }))
  const later = await openTab()
  expect(later.read()).toEqual({
    list: { dishes: [{ slug: 'kofte', servings: 4 }], own: ['milk'], ticked: [] },
    isKept: true,
  })
})

test('a browser that saves nothing keeps the list while the page is open, and says so', async () => {
  vi.stubGlobal('localStorage', storage({ canSave: false }))
  const tab = await openTab()
  tab.change(() => ({ own: ['milk'] }))
  tab.change(({ own }) => ({ own: [...own, 'tea'] }))
  expect(tab.read()).toEqual({
    list: { dishes: [], own: ['milk', 'tea'], ticked: [] },
    isKept: false,
  })
})

test('what is in the storage and makes no sense counts as nothing', async () => {
  saved.set(KEY, '{"dishes":[{"slug":"kofte","servings":-1},null,{"slug":5}],"own":"milk"}')
  expect((await openTab()).read().list).toEqual({ dishes: [], own: [], ticked: [] })
  saved.set(KEY, 'no list')
  expect((await openTab()).read().list).toEqual({ dishes: [], own: [], ticked: [] })
})

test('a change says what the list was and what it is now, also when nothing is saved', async () => {
  for (const canSave of [true, false]) {
    vi.stubGlobal('localStorage', storage({ canSave }))
    const tab = await openTab()
    const { before, after } = tab.change(() => ({ own: ['milk'] }))
    expect(before.own).toEqual([])
    expect(after).toEqual(tab.read().list)
    tab.change(() => before)
    expect(tab.read().list).toEqual(before)
  }
})
