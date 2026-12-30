// The sign on a tile or a card of a recipe: it has something that the person can not eat, what to leave out, or
// which label to read. `versions` are all recipes that the tile stands for.

import { signOf } from '../allergyWarnings.js'
import { useAllergies } from '../browser/useAllergies.js'
import { AllergyIcon } from './icons.jsx'

// The strong one, the usual one and the calm one
const STYLES = {
  has: 'allergy-sign strong',
  'leave out': 'allergy-sign',
  check: 'allergy-sign calm',
}

export function AllergySign({ recipe, versions = [recipe] }) {
  const [allergies] = useAllergies()
  const sign = signOf(recipe, versions, allergies)
  if (!sign) {
    return null
  }
  return (
    <span className={STYLES[sign.level]}>
      <AllergyIcon level={sign.level} />
      {sign.text}
    </span>
  )
}
