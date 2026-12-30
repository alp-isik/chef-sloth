import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { TextWithAmounts } from './TextWithAmounts.jsx'

test.each([
  ['Boil it for 30 min.', 'Boil it for 30\u00a0min.'],
  ['Done at 75 °C inside.', 'Done at 75\u00a0°C inside.'],
])('a number and its unit never stand on two lines: %s', (text, expected) => {
  expect(renderToStaticMarkup(<TextWithAmounts text={text} factor={1} />)).toBe(expected)
})
