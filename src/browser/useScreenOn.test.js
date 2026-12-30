// The test has no real page, so `document` and the lock of the phone are small copies.

import { beforeEach, expect, test, vi } from 'vitest'
import { keepScreenOn } from './useScreenOn.js'

let page
let locks
let phoneSaysNo

function makeLock() {
  const lock = new EventTarget()
  lock.release = () => lock.dispatchEvent(new Event('release'))
  return lock
}

// The browser tells the page that it is hidden, or in sight again.
function show(visibilityState) {
  page.visibilityState = visibilityState
  page.dispatchEvent(new Event('visibilitychange'))
}

const settle = () => new Promise((resolve) => setTimeout(resolve))

beforeEach(() => {
  page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
  locks = []
  phoneSaysNo = false
  vi.stubGlobal('document', page)
  vi.stubGlobal('navigator', {
    wakeLock: {
      async request() {
        if (phoneSaysNo) {
          throw new Error('The battery is low')
        }
        locks.push(makeLock())
        return locks.at(-1)
      },
    },
  })
})

test('says "off" when the phone takes the lock back, and "on" after a return to the page', async () => {
  const told = []
  keepScreenOn((state) => told.push(state))
  await settle()
  expect(told).toEqual(['on'])

  locks.at(-1).release()
  expect(told).toEqual(['on', 'off'])

  show('hidden')
  show('visible')
  await settle()
  expect(told).toEqual(['on', 'off', 'on'])
})

test('says nothing when the page is hidden, and "off" when the phone says no on return', async () => {
  const told = []
  keepScreenOn((state) => told.push(state))
  await settle()
  show('hidden')
  locks.at(-1).release()
  expect(told).toEqual(['on'])

  phoneSaysNo = true
  show('visible')
  await settle()
  expect(told).toEqual(['on', 'off'])
})

test('gives the lock back when the page closes, and says nothing any more', async () => {
  const told = []
  const stop = keepScreenOn((state) => told.push(state))
  await settle()
  const release = vi.spyOn(locks[0], 'release')
  stop()
  expect(release).toHaveBeenCalledOnce()
  show('visible')
  await settle()
  expect(locks).toHaveLength(1)
  expect(told).toEqual(['on'])
})
