// The small sign in a text: at an ingredient, a note, a step or the way back. `mark` is { level, text }, or null.

import { AllergyIcon } from './icons.jsx'

export function AllergyMark({ mark }) {
  if (!mark) {
    return null
  }
  return (
    <span className={mark.level === 'check' ? 'allergy-mark calm' : 'allergy-mark'}>
      <AllergyIcon level={mark.level} />
      <span className="sr-only">. </span>
      {mark.text}
    </span>
  )
}
