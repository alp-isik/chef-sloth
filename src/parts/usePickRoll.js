// The roll of "Just pick for me": it picks a recipe, loads the pictures and rolls the strip down to the result.
// PickForMe.jsx draws what comes out of it. The result is known before the strip moves.
//
// A spin is { id, allergies, before, result, roll, line, isOnly }:
// - `result` is the picked recipe, or null when nothing fits.
// - `roll` are the recipes that roll past, and `before` is the result of the spin before this one.
// - `allergies` are the ones that it was picked for.

import { useRef, useState } from 'react'
import { addPick, listCandidates, listRoll, pickNext } from '../pickForMe.js'

const ROLL_MS = 1800
// A picture that takes longer comes later, and its tile shows the name.
const PICTURES_MS = 1500
// Who presses "Stop" just after the end wants none of the buttons that came in its place.
const LATE_PRESS_MS = 400
const LINES = [
  'Fine, this one.',
  'The sloth has spoken.',
  'Done. No more thinking today.',
  'It looked at you first.',
  'Your couch agrees.',
  'The hard part is over.',
]

// Also after a visit to a recipe, until the page loads again.
let earlierPicks = []
let nextLine = Math.floor(Math.random() * LINES.length)

export const rollPicture = ({ picture, smallPicture }) => smallPicture || picture

async function loadPicture(src) {
  const image = new Image()
  image.src = src
  await image.decode()
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Picks one of the candidates, and remembers it, so it does not come again soon.
function pickOne(candidates) {
  const result = pickNext(candidates, earlierPicks)
  earlierPicks = addPick(earlierPicks, result)
  nextLine = (nextLine + 1) % LINES.length
  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  return {
    result,
    roll: isStill ? [] : listRoll(candidates, result),
    line: LINES[nextLine],
    isOnly: candidates.length === 1,
  }
}

// The styles hold the strip at its start, so the first picture of the animation is where it stands now.
function rollDown(strip) {
  return strip.animate([{ transform: getComputedStyle(strip).transform }, { transform: 'none' }], {
    duration: ROLL_MS,
    easing: 'cubic-bezier(0.3, 0.1, 0.1, 1)',
    fill: 'both',
  })
}

// `stripRef` goes on the strip of pictures.
export function usePickRoll(tiles, allergies) {
  const [spin, setSpin] = useState(null)
  const [isDone, setIsDone] = useState(false)
  const [loaded, setLoaded] = useState(() => new Set())
  const stripRef = useRef(null)
  // The number of the newest spin. An older one that still waits for its pictures sees that it is too late.
  const newestId = useRef(0)
  const doneAt = useRef(0)
  const isStopped = useRef(false)

  function load(recipe) {
    const picture = rollPicture(recipe)
    if (picture === '' || loaded.has(picture)) {
      return null
    }
    return loadPicture(picture).then(
      () => setLoaded((before) => new Set(before).add(picture)),
      // It did not load: the tile keeps the name.
      () => {},
    )
  }

  function finish(id) {
    if (id === newestId.current) {
      doneAt.current = performance.now()
      setIsDone(true)
    }
  }

  async function startSpin() {
    const candidates = listCandidates(tiles, allergies)
    doneAt.current = 0
    isStopped.current = false
    newestId.current += 1
    const id = newestId.current
    if (candidates.length === 0) {
      setSpin({ id, allergies, result: null })
      setIsDone(true)
      return
    }

    const picked = pickOne(candidates)
    setSpin({ id, allergies, before: spin?.result ?? null, ...picked })
    setIsDone(false)

    const pictures = [picked.result, ...picked.roll].map(load)
    await Promise.race([Promise.all(pictures), wait(PICTURES_MS)])
    // Closed, stopped, started again or on another page while the pictures loaded.
    if (id !== newestId.current || doneAt.current > 0 || !stripRef.current) {
      return
    }
    if (picked.roll.length === 0) {
      finish(id)
      return
    }
    rollDown(stripRef.current).onfinish = () => finish(id)
  }

  // The result shows at once.
  function stopSpin() {
    if (!isDone) {
      isStopped.current = true
      stripRef.current.getAnimations().forEach((animation) => animation.cancel())
      finish(spin.id)
    }
  }

  // Was this press meant for "Stop"? After a press on "Stop" itself, secondPress.js knows that by the place, but not for
  // the keyboard (0 in `detail`).
  function isLatePress({ detail }) {
    const isJustDone = doneAt.current > 0 && performance.now() - doneAt.current < LATE_PRESS_MS
    return isJustDone && (!isStopped.current || detail === 0)
  }

  // For the next time that somebody opens it.
  function clearSpin() {
    newestId.current += 1
    setSpin(null)
  }

  return { spin, isDone, loaded, stripRef, startSpin, stopSpin, isLatePress, clearSpin }
}
