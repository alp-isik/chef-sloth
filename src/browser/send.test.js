// The test has no real browser, so its share sheet and its clipboard are small copies.

import { beforeEach, expect, test, vi } from 'vitest'
import { sendLink, sendText } from './send.js'

const SOUP = { name: 'Red lentil soup', path: '/red-lentil-soup/' }
const ADDRESS = 'https://book.example/red-lentil-soup/'

let shared
let copied

function openBrowser({ isPhone = true, share, writeText }) {
  vi.stubGlobal('window', {
    location: { origin: 'https://book.example' },
    matchMedia: () => ({ matches: isPhone }),
  })
  vi.stubGlobal('navigator', {
    ...(share && { share }),
    ...(writeText && { clipboard: { writeText } }),
  })
}

const share = async (data) => shared.push(data)
const writeText = async (text) => copied.push(text)
const failWith = (name) => async () => {
  throw new DOMException('No', name)
}

beforeEach(() => {
  shared = []
  copied = []
})

test('a phone opens its share sheet, with the name and the address', async () => {
  openBrowser({ share, writeText })
  expect(await sendLink(SOUP)).toBe('')
  expect(shared).toEqual([{ title: 'Red lentil soup', url: ADDRESS }])
  expect(copied).toEqual([])
})

test('a text goes to the share sheet of a phone, and a PC copies it', async () => {
  const list = { title: 'Shopping list', text: '- 500 g minced beef' }
  openBrowser({ share, writeText })
  expect(await sendText(list)).toBe('')
  expect(shared).toEqual([list])
  openBrowser({ isPhone: false, share, writeText })
  expect(await sendText(list)).toBe('copied')
  expect(copied).toEqual(['- 500 g minced beef'])
})

test('a closed share sheet is no error, and copies nothing', async () => {
  openBrowser({ share: failWith('AbortError'), writeText })
  expect(await sendLink(SOUP)).toBe('')
  expect(copied).toEqual([])
})

test.each([
  ['a phone with no share sheet', { writeText }],
  ['a share sheet that does not open', { share: failWith('NotAllowedError'), writeText }],
  ['a PC', { isPhone: false, share, writeText }],
])('%s copies the link', async (_, browser) => {
  openBrowser(browser)
  expect(await sendLink(SOUP)).toBe('copied')
  expect(copied).toEqual([ADDRESS])
  expect(shared).toEqual([])
})

test.each([
  ['no clipboard', {}],
  ['a clipboard that says no', { writeText: failWith('NotAllowedError') }],
])('%s: says that it failed', async (_, browser) => {
  openBrowser(browser)
  expect(await sendLink(SOUP)).toBe('failed')
})
