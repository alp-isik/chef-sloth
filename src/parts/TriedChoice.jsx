// "Tried or not" above the list: all recipes, only the ones that were really made, or only the other ones.
// The list that opens is the one of the browser, so it works with a finger, a mouse and the keyboard.

import { TRIED_CHOICES } from '../tried.js'
import { OpenListIcon } from './icons.jsx'

export function TriedChoice({ tried, onChange }) {
  return (
    <div className={tried === '' ? 'tried-choice' : 'tried-choice is-on'}>
      {TRIED_CHOICES.map(({ value, short }) => (
        <span key={value} aria-hidden="true" className={value === tried ? undefined : 'invisible'}>
          {short}
        </span>
      ))}
      <OpenListIcon />
      <select
        aria-label="Tried or not"
        value={tried}
        onChange={(event) => onChange(event.target.value)}
      >
        {TRIED_CHOICES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}
