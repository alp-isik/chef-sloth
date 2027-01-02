// The button in the bar with its dialog, where a person picks what they can not eat. Each tick counts at once.
// Only what a recipe of the book can have is in the list.

import { useEffect, useRef } from 'react'
import { hasAllNuts, NUTS, OTHER_ALLERGENS } from '../allergens.js'
import { closeDialog, openDialog, useIsDialogOpen } from '../browser/address.js'
import { closeOnBackdrop } from '../browser/pressOutside.js'
import { useAllergies } from '../browser/useAllergies.js'
import { recipes } from '../recipes.js'
import { startWithCapital } from '../words.js'
import './allergies.css'

const IN_THE_BOOK = new Set(
  recipes
    .flatMap(({ ingredients }) => ingredients)
    .flatMap(({ allergens }) => allergens)
    .map(({ id }) => id),
)
const NUTS_IN_THE_BOOK = NUTS.filter((id) => IN_THE_BOOK.has(id))
const OTHERS_IN_THE_BOOK = OTHER_ALLERGENS.filter((id) => IN_THE_BOOK.has(id))

function TickBox({ name, isPicked, onChange }) {
  return (
    <label>
      <input type="checkbox" checked={isPicked} onChange={onChange} />
      {startWithCapital(name)}
    </label>
  )
}

export function AllergyButton() {
  const dialogRef = useRef(null)
  const isOpen = useIsDialogOpen('allergies')
  const [allergies, setAllergies, isKept] = useAllergies()
  const isAllNuts = hasAllNuts(allergies)
  // "All nuts" is one tick, so it counts as one.
  const count = isAllNuts ? allergies.length - NUTS.length + 1 : allergies.length

  useEffect(() => {
    if (isOpen) {
      dialogRef.current.showModal()
    } else {
      dialogRef.current.close()
    }
  }, [isOpen])

  function toggle(id) {
    setAllergies(
      allergies.includes(id) ? allergies.filter((other) => other !== id) : [...allergies, id],
    )
  }

  function toggleAllNuts() {
    const others = allergies.filter((id) => !NUTS.includes(id))
    setAllergies(isAllNuts ? others : [...others, ...NUTS])
  }

  const listTickBoxes = (ids) =>
    ids.map((id) => (
      <TickBox key={id} name={id} isPicked={allergies.includes(id)} onChange={() => toggle(id)} />
    ))

  return (
    <>
      <button
        type="button"
        className="bar-button"
        aria-haspopup="dialog"
        onClick={() => openDialog('allergies')}
      >
        Allergies
        {count > 0 && (
          <b>
            {count}
            <span className="sr-only"> picked</span>
          </b>
        )}
      </button>
      <dialog
        ref={dialogRef}
        className="allergy-dialog"
        aria-labelledby="allergy-title"
        onClick={closeOnBackdrop}
        onClose={() => closeDialog('allergies')}
      >
        <h2 id="allergy-title">What can you not eat?</h2>
        <p className="mt-2">
          Recipes with it are hidden from the list. On the others, a sign says what to leave out or
          which label to read.
        </p>
        <p className="mt-2">
          Possible traces stand only on the page of the recipe. We go by the ingredients, so always
          read the labels too.
        </p>
        <p className="mt-2">
          Wheat is not the only food with gluten: check oats too. Sulphites and lupin are not in
          this list.
        </p>
        <fieldset>
          <legend>Nuts</legend>
          <div className="tick-boxes">
            <TickBox name="All nuts" isPicked={isAllNuts} onChange={toggleAllNuts} />
            {listTickBoxes(NUTS_IN_THE_BOOK)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Other food</legend>
          <div className="tick-boxes">{listTickBoxes(OTHERS_IN_THE_BOOK)}</div>
        </fieldset>
        <form method="dialog" className="dialog-end">
          <p role="status" className={isKept ? 'text-muted' : undefined}>
            {isKept
              ? 'Your choice stays on this device.'
              : 'Not saved: pick again on your next visit.'}
          </p>
          <button>Done</button>
        </form>
      </dialog>
    </>
  )
}
