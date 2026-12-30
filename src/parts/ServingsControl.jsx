// The buttons that change the servings, and with them every amount. Nobody can work out the times from
// the amounts, so a note says for how many servings they are. A drink takes as long for two as for one.

import { MOST_SERVINGS, servingsText } from '../amounts/servings.js'
import { MinusIcon, PlusIcon } from './icons.jsx'

export function ServingsControl({ servings, written, hasTimesNote, onChange }) {
  const canGoDown = servings > 1
  const canGoUp = servings < MOST_SERVINGS

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="round-button"
          aria-label="Fewer servings"
          aria-disabled={!canGoDown}
          onClick={() => canGoDown && onChange(servings - 1)}
        >
          <MinusIcon />
        </button>
        <output className="min-w-32 text-center text-xl font-semibold tabular-nums">
          {servingsText(servings)}
        </output>
        <button
          type="button"
          className="round-button"
          aria-label="More servings"
          aria-disabled={!canGoUp}
          onClick={() => canGoUp && onChange(servings + 1)}
        >
          <PlusIcon />
        </button>
      </div>
      {hasTimesNote && (
        <p className="mt-2 text-muted">
          The times and the pot size are for {servingsText(written)}.
        </p>
      )}
    </div>
  )
}
