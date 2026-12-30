// Tried or not: a recipe file says it with "tried: yes". The address says what to show, such as "/?tried=no".

const TRIED = 'yes'
const NOT_TRIED = 'no'

// `short` stands on the button. With nothing chosen it says what the button is for.
export const TRIED_CHOICES = [
  { value: '', label: 'All recipes', short: 'Tried or not' },
  { value: TRIED, label: 'Tried by the cook', short: 'Tried' },
  { value: NOT_TRIED, label: 'Not tried yet', short: 'Not tried' },
]

export function triedLabel(tried) {
  return TRIED_CHOICES.find(({ value }) => value === tried).label
}

export function fitsTried(recipe, tried) {
  return tried === '' || recipe.tried === (tried === TRIED)
}

// An address can have another word: then every recipe shows.
export function chooseTried(value) {
  return TRIED_CHOICES.some((choice) => choice.value === value) ? value : ''
}

// The recipes that a list with this choice has: "No untried recipe found".
export function triedWord(tried) {
  return { [TRIED]: 'tried', [NOT_TRIED]: 'untried' }[tried] ?? ''
}

export function notTriedText({ kind }) {
  return kind === 'drink' ? 'Not made yet' : 'Not cooked yet'
}
