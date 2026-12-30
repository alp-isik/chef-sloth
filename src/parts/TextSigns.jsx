// The allergy signs at a step or a note: for the foods that it names, and for a dish of a card that it names, such
// as "Serve with the rice pilaf". Two foods with the same words give one sign.

import { markOf, signOf } from '../allergyWarnings.js'
import { AllergyMark } from './AllergyMark.jsx'

export function TextSigns({ text, allergens = [], dishes, allergies }) {
  const named = dishes.filter(({ name }) => text.includes(name.toLowerCase()))
  const marks = [
    markOf({ allergens }, allergies),
    ...named.map((dish) => signOf(dish, [dish], allergies)),
  ].filter(Boolean)
  const byText = new Map(marks.map((mark) => [mark.text, mark]))
  return [...byText.values()].map((mark) => <AllergyMark key={mark.text} mark={mark} />)
}
