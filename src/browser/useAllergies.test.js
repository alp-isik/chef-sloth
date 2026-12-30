import { beforeEach, expect, test, vi } from 'vitest'

// Outside a page there is no render, so the hook only reads what it would show.
vi.mock('react', () => ({ useSyncExternalStore: (subscribe, read) => read() }))

let saved
let isBlocked

// The book as it is after a reload, on a phone that keeps `saved`.
async function openBook() {
  vi.resetModules()
  const { useAllergies } = await import('./useAllergies.js')
  return useAllergies
}

beforeEach(() => {
  saved = null
  isBlocked = false
  vi.stubGlobal('window', { addEventListener: () => {} })
  vi.stubGlobal('localStorage', {
    getItem: () => saved,
    setItem: (key, value) => {
      if (isBlocked) {
        throw new Error('The quota has been exceeded.')
      }
      saved = value
    },
  })
  return () => vi.unstubAllGlobals()
})

test('a choice is there after a reload, in the order of the page', async () => {
  let useAllergies = await openBook()
  const [, save] = useAllergies()
  save(['milk', 'almonds'])
  useAllergies = await openBook()
  const [allergies, , isKept] = useAllergies()
  expect(allergies).toEqual(['almonds', 'milk'])
  expect(isKept).toBe(true)
})

test('a choice that the browser can not save counts, and is known as not kept until one is saved', async () => {
  const useAllergies = await openBook()
  const [, save] = useAllergies()
  isBlocked = true
  save(['milk'])
  expect(useAllergies()).toEqual([['milk'], save, false])
  isBlocked = false
  save(['milk', 'eggs'])
  expect(useAllergies()).toEqual([['milk', 'eggs'], save, true])
})

// App.jsx compares the list itself, so hidden recipes that were shown hide again after each change.
test('each change gives a new list, also back to the same allergies', async () => {
  const useAllergies = await openBook()
  const [, save] = useAllergies()
  save(['milk'])
  const [before] = useAllergies()
  expect(useAllergies()[0]).toBe(before)
  save(['milk', 'eggs'])
  save(['milk'])
  expect(useAllergies()[0]).toEqual(before)
  expect(useAllergies()[0]).not.toBe(before)
})
