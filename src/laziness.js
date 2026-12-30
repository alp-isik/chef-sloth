// "How lazy are you today?": the stops of the slider, and which recipes fit each one.
// The address names a stop by its minutes, such as "/?lazy=10".

// `minutes` is the most work with the hands. The first stop is off, and shows every recipe.
export const STOPS = [
  { minutes: '', mood: 'I could cook' },
  { minutes: '25', mood: 'I could stir a bit' },
  { minutes: '20', mood: 'One onion, ok' },
  { minutes: '15', mood: 'Must I stand?' },
  { minutes: '10', mood: 'My arms sleep' },
  { minutes: '5', mood: 'I can barely move' },
]

// A drink does not say its work, because one glass takes about this long.
const DRINK_MINUTES = 5

// "25 min" is 25. Any other time, such as "~3 h", is null.
function minutesOf(text) {
  const [, minutes] = text.match(/^(\d+) min$/) ?? []
  return minutes ? Number(minutes) : null
}

// A syrup has only its total time, and its work is never longer than that. A cold brew stands for 16 h,
// so there the time says nothing about the hands. Null: nobody knows.
function workMinutes({ kind, work, time }) {
  if (work === '' && kind === 'drink') {
    return minutesOf(time) ?? DRINK_MINUTES
  }
  return minutesOf(work)
}

// A recipe that does not say its work shows only when the slider is off.
export function fitsLaziness(recipe, lazy) {
  if (lazy === '') {
    return true
  }
  const minutes = workMinutes(recipe)
  return minutes !== null && minutes <= Number(lazy)
}

// An address can name minutes that are no stop: then the slider is off.
export function chooseLaziness(minutes) {
  return STOPS.some((stop) => stop.minutes === minutes) ? minutes : ''
}

export function workLimitText(lazy) {
  return `${lazy} minutes of work at most`
}
