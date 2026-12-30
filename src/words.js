// Small helpers for the sentences on the page.

// "milk", "milk and eggs", "milk, eggs and fish". With `last` as "or": "milk or eggs".
export function joinWords(words, last = 'and') {
  if (words.length < 2) {
    return words.join('')
  }
  return `${words.slice(0, -1).join(', ')} ${last} ${words.at(-1)}`
}

export function startWithCapital(text) {
  return text[0].toUpperCase() + text.slice(1)
}

export function recipesText(count) {
  return count === 1 ? '1 recipe' : `${count} recipes`
}
