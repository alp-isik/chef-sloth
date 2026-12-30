// The warnings of a recipe for this person, above its ingredients, and under them the quiet lines about traces.
// With nothing to say there is no box, and no word that the recipe is safe: a label can still say something else.

import { listTraces, listWarnings } from '../allergyWarnings.js'
import { AllergyIcon } from './icons.jsx'

export function AllergyWarning({ recipe, allergies }) {
  const warnings = listWarnings(recipe, allergies)
  const traces = listTraces(recipe, allergies)
  if (warnings.length === 0 && traces.length === 0) {
    return null
  }
  const isOnlyLabels = warnings.every(({ level }) => level === 'check')

  return (
    <section aria-label="Allergy warning" className="allergy-info">
      {warnings.length > 0 && (
        <ul className={isOnlyLabels ? 'allergy-warning calm' : 'allergy-warning'}>
          {warnings.map(({ level, title, text }) => (
            <li key={title + text} className={level === 'check' ? 'calm' : undefined}>
              <AllergyIcon level={level} />
              <p>
                <strong>{title}</strong>
                {text && `: ${text}`}
              </p>
            </li>
          ))}
        </ul>
      )}
      {traces.map((line) => (
        <p key={line} className="allergy-traces">
          {line}
        </p>
      ))}
    </section>
  )
}
