// The notes under the steps, with their amounts and their allergy signs.

import { TextSigns } from './TextSigns.jsx'
import { TextWithAmounts } from './TextWithAmounts.jsx'

export function NoteList({ notes, factor, dishes, allergies }) {
  return (
    <ul className="notes">
      {notes.map(({ text, allergens }) => (
        <li key={text}>
          <TextWithAmounts text={text} factor={factor} />
          <TextSigns text={text} allergens={allergens} dishes={dishes} allergies={allergies} />
        </li>
      ))}
    </ul>
  )
}
