// Reads the amounts in a recipe and scales them to another number of servings.
//
// In an ingredient, the number at the start changes: "700 g beef", "4-5 eggs", "~40 g walnuts".
// In a step or a note, a number with a kitchen unit changes ("2 tbsp butter"), and so does a number
// in curly brackets ("{2} onions"). Any other number stays: minutes, degrees, "3 beans".

const NUMBER = String.raw`\d+ \d+/\d+|\d+/\d+|\d+(?:[.,]\d+)?`
const RANGE = `(${NUMBER})(?:[-–](${NUMBER}))?`
const UNIT = String.raw`(kg|g|dl|cl|ml|l|tbsp|tsp|oz|lb)\b`

// The space or the end after it keeps "2% milk" as it is written.
const INGREDIENT_AMOUNT = new RegExp(String.raw`^(~?)${RANGE}(?: ?${UNIT})?(?=\s|$)\s*`)
const BRACKETS = String.raw`\{(~?)${RANGE}(?: ?${UNIT})?\}`
// Not in the middle of a longer number, such as the "15 g" of "2.15 g".
const MEASURED = String.raw`(?<![\d/.,–-])${RANGE} ?${UNIT}`
const TEXT_AMOUNT = new RegExp(`${BRACKETS}|${MEASURED}`, 'g')

const FRACTIONS = [
  { value: 0, text: '' },
  { value: 1 / 8, text: '1/8' },
  { value: 1 / 4, text: '1/4' },
  { value: 1 / 3, text: '1/3' },
  { value: 1 / 2, text: '1/2' },
  { value: 2 / 3, text: '2/3' },
  { value: 3 / 4, text: '3/4' },
  { value: 1, text: '' },
]

// For a sum: "500 g" and "500 g" are "1 kg".
const LARGER_UNIT = { g: 'kg', ml: 'l' }

// Too little to measure.
const PINCH = 'a pinch'

const SMALLER_UNIT = {
  kg: { unit: 'g', times: 1000, below: 1 },
  l: { unit: 'ml', times: 1000, below: 1 },
  tbsp: { unit: 'tsp', times: 3, below: 1 / 2 },
}

// "2" is 2, "1,5" is 1.5, "3/4" is 0.75 and "1 1/2" is 1.5.
export function readNumber(text) {
  return text
    .replace(',', '.')
    .split(' ')
    .map((part) => part.split('/').map(Number))
    .reduce((sum, [top, bottom = 1]) => sum + top / bottom, 0)
}

function roundWeight(value) {
  let step = 5
  if (value < 50) {
    step = 1
  }
  if (value < 10) {
    step = 0.5
  }
  return String(Math.max(Math.round(value / step) * step, step))
}

function roundToFraction(value) {
  if (value < 1 / 8) {
    return '1/8'
  }
  const whole = Math.floor(value)
  const rest = value - whole
  const nearest = FRACTIONS.reduce((best, fraction) =>
    Math.abs(fraction.value - rest) < Math.abs(best.value - rest) ? fraction : best,
  )
  if (nearest.value === 1) {
    return String(whole + 1)
  }
  if (whole === 0) {
    return nearest.text
  }
  return `${whole} ${nearest.text}`.trim()
}

function roundNumber(value, unit) {
  if (unit === 'g' || unit === 'ml') {
    return roundWeight(value)
  }
  if (unit === 'kg' || unit === 'l') {
    return String(Math.round(value * 10) / 10)
  }
  return roundToFraction(value)
}

// "2 tbsp" for half of the servings is "1 tbsp". The first number of a range is `low`, and a
// single number has no `high`.
function scaleAmount({ low, high = low, unit }, factor) {
  return writeRange(readNumber(low) * factor, readNumber(high) * factor, unit)
}

function writeRange(low, high, unit) {
  let from = low
  let to = high
  let shownUnit = unit

  const smaller = SMALLER_UNIT[unit]
  if (smaller && from < smaller.below) {
    from *= smaller.times
    to *= smaller.times
    shownUnit = smaller.unit
  }
  if (shownUnit === 'tsp' && to < 0.1) {
    return PINCH
  }

  const first = roundNumber(from, shownUnit)
  const last = roundNumber(to, shownUnit)
  const numbers = first === last ? last : `${first}-${last}`
  return shownUnit ? `${numbers} ${shownUnit}` : numbers
}

function writeAmount({ about, low, high, unit }, factor) {
  if (factor !== 1) {
    const scaled = scaleAmount({ low, high, unit }, factor)
    return scaled === PINCH ? PINCH : about + scaled
  }
  const numbers = high ? `${low}-${high}` : low
  return about + (unit ? `${numbers} ${unit}` : numbers)
}

// "a pinch of salt", but "add a pinch." with no food behind it.
function joinPinch(amountText, after) {
  return amountText === PINCH && /^ (?!of\b)\p{L}/u.test(after) ? `${PINCH} of` : amountText
}

// One onion, half an onion, but two onions and 500 g onions.
function isPlural({ low, high = low, unit }, factor) {
  return Boolean(unit) || readNumber(high) * factor > 1
}

// "onion(s)" is "onions" or "onion", and "tomato(es)" works the same way.
function writeEndings(text, plural) {
  return text.replace(/\((s|es)\)/g, plural ? '$1' : '')
}

// "2 onion(s)" is { amount: { low: "2", ... }, food: "onion(s)" }. "salt" has null as its amount.
export function splitIngredient(text) {
  const match = text.match(INGREDIENT_AMOUNT)
  if (!match) {
    return { amount: null, food: text }
  }
  const [whole, about, low, high, unit] = match
  return { amount: { about, low, high, unit }, food: text.slice(whole.length) }
}

// "2 onion(s)" for the double is { amount: "4", name: "onions" }.
export function scaleIngredient(text, factor) {
  const { amount, food } = splitIngredient(text)
  if (!amount) {
    return { amount: '', name: writeEndings(food, true) }
  }
  const name = writeEndings(food, isPlural(amount, factor))
  return { amount: joinPinch(writeAmount(amount, factor), ` ${name}`), name }
}

// The same food in more dishes. Each part is { amount, factor }, with the amount of splitIngredient(). Only the same
// unit adds up: "100 g" and "50 g" are "150 g", but "800 g" and "2" are "800 g + 2". The ones with no unit stand last,
// next to the name: "800 g + 2 tomatoes". An amount that no recipe says is "some".
export function addIngredients(food, parts) {
  const measured = parts.filter(({ amount }) => amount)
  if (measured.length === 0) {
    return { amount: '', name: writeEndings(food, true) }
  }
  const byUnit = Map.groupBy(measured, ({ amount }) => amount.unit ?? '')
  const units = [...byUnit.keys()].sort((a, b) => Number(a === '') - Number(b === ''))
  const amounts = units.map((unit) => addSameUnit(byUnit.get(unit)))
  const isOne = units.length === 1 && amounts[0].isOne
  const texts = amounts.map(({ text }) => text)
  if (measured.length < parts.length) {
    texts.push('some')
  }
  const name = writeEndings(food, !isOne)
  return { amount: joinPinch(texts.join(' + '), ` ${name}`), name }
}

// A kilo is written with one decimal, so "1250 g" stays in grams: no gram gets lost.
function writeSum(from, to, unit) {
  const fits = from >= 1000 && from % 100 === 0 && to % 100 === 0
  return fits && LARGER_UNIT[unit]
    ? writeRange(from / 1000, to / 1000, LARGER_UNIT[unit])
    : writeRange(from, to, unit)
}

function addSameUnit(parts) {
  const [{ amount, factor }] = parts
  if (parts.length === 1) {
    return { text: writeAmount(amount, factor), isOne: !isPlural(amount, factor) }
  }
  const add = (numberOf) =>
    parts.reduce((sum, part) => sum + readNumber(numberOf(part.amount)) * part.factor, 0)
  const from = add(({ low }) => low)
  const to = add(({ low, high = low }) => high)
  const about = parts.some((part) => part.amount.about) ? '~' : ''
  return { text: about + writeSum(from, to, amount.unit), isOne: !amount.unit && to <= 1 }
}

// Cuts a step in pieces, so the page can show each amount in bold:
// [{ text: "Add " }, { text: "4", isAmount: true }, { text: " diced onions." }]
export function scaleText(text, factor) {
  const pieces = []
  let end = 0
  let plural = true

  for (const match of text.matchAll(TEXT_AMOUNT)) {
    const [whole, about = '', low, high, unit, measuredLow, measuredHigh, measuredUnit] = match
    const amount = {
      about,
      low: low ?? measuredLow,
      high: high ?? measuredHigh,
      unit: unit ?? measuredUnit,
    }
    pieces.push({ text: writeEndings(text.slice(end, match.index), plural) })
    end = match.index + whole.length
    pieces.push({
      text: joinPinch(writeAmount(amount, factor), text.slice(end)),
      isAmount: true,
    })
    plural = isPlural(amount, factor)
  }
  pieces.push({ text: writeEndings(text.slice(end), plural) })
  return pieces.filter((piece) => piece.text !== '')
}
