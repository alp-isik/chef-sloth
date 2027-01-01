// Clears the ticks and brings the written servings back, for the next time somebody cooks this.
// Until something else changes, the same button brings everything back.

import { useState } from 'react'
import { noteMove } from '../browser/secondPress.js'

export function StartAgainButton({ progress, onChange }) {
  const [before, setBefore] = useState(null)
  const isFresh = progress.ticked.length === 0 && progress.servings === null
  // Somebody cooks again, here or in another tab, so there is nothing left to undo.
  if (!isFresh && before !== null) {
    setBefore(null)
  }
  const canUndo = isFresh && before !== null
  const isNeeded = !isFresh || canUndo

  function handleClick() {
    // The button gets its other word, and a double tap would take back what it just did.
    noteMove()
    if (canUndo) {
      onChange(before)
      return
    }
    onChange({ ticked: [], servings: null })
    setBefore(progress)
  }

  // Invisible, not gone, so the heading next to it does not move.
  return (
    <button
      type="button"
      className={isNeeded ? 'text-link' : 'text-link invisible'}
      onClick={handleClick}
    >
      {canUndo ? 'Undo' : 'Start again'}
    </button>
  )
}
