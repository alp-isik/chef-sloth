// The line above the list that says how many recipes are out because of the allergies, with the way back.
// It stays when they are shown, so the button is still under the finger.

import { eitherOf } from '../allergyWarnings.js'
import { recipesText } from '../words.js'

export function HiddenLine({ count, ids, allergies, isShowing, onChange }) {
  if (count === 0) {
    // Empty, but there: a screen reader only hears words that come into a line that it knows.
    return (
      <p className="sr-only">
        <span role="status" />
      </p>
    )
  }
  const state = isShowing ? 'in the list' : 'hidden'
  const them = count === 1 ? 'it' : 'them'

  return (
    <p className="hidden-line">
      <span role="status">
        {recipesText(count)} with {eitherOf(ids, allergies)} {count === 1 ? 'is' : 'are'} {state}.
      </span>{' '}
      <button type="button" className="text-link" onClick={() => onChange(!isShowing)}>
        {isShowing ? `Hide ${them}` : `Show ${them}`}
      </button>
    </p>
  )
}
