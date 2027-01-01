// "Just pick for me" for who is too tired to choose: a small slot machine that stops on one recipe of the page.
// usePickRoll.js does the picking and the roll, and src/pickForMe.js has the rules.

import { useEffect, useEffectEvent, useRef } from 'react'
import { listFacts, timeText } from '../amounts/servings.js'
import { closeDialog, openDialog, useIsDialogOpen } from '../browser/address.js'
import { closeOnBackdrop } from '../browser/pressOutside.js'
import { noteMove } from '../browser/secondPress.js'
import { useAllergies } from '../browser/useAllergies.js'
import { AllergyWarning } from './AllergyWarning.jsx'
import { CloseIcon, SLOTH_PICTURE } from './icons.jsx'
import { PageLink } from './PageLink.jsx'
import './pick-for-me.css'
import { rollPicture, usePickRoll } from './usePickRoll.js'

// Words stand in for a picture that is not there yet, so a tile is never empty.
function RollTile({ recipe, hasPicture }) {
  return (
    <div className="picture name-only">
      {hasPicture ? (
        <img src={rollPicture(recipe)} alt="" decoding="sync" />
      ) : (
        <p>{recipe.picture === '' ? 'No photo yet. Trust the sloth.' : recipe.name}</p>
      )}
    </div>
  )
}

// `hiddenCount`: how many more recipes the page has, with something that the person can not eat.
export function PickForMe({ tiles, hiddenCount }) {
  const [allergies] = useAllergies()
  const isOpen = useIsDialogOpen('pick')
  const buttonRef = useRef(null)
  const dialogRef = useRef(null)
  const mainButtonRef = useRef(null)
  const { spin, isDone, loaded, stripRef, startSpin, stopSpin, isLatePress, clearSpin } =
    usePickRoll(tiles, allergies)
  const result = spin?.result
  const canSpinAgain = Boolean(result) && !spin.isOnly

  // The allergies can change in another tab. A pick from before that can have what the person can not eat.
  useEffect(() => {
    if (spin && spin.allergies !== allergies) {
      dialogRef.current.close()
    }
  }, [allergies, spin])

  const open = useEffectEvent(() => {
    dialogRef.current.showModal()
    startSpin()
    mainButtonRef.current.focus()
  })

  // The step in the history opens and closes it, so the buttons of the browser and a reload do that too.
  useEffect(() => {
    if (!isOpen) {
      dialogRef.current.close()
    } else if (!dialogRef.current.open) {
      open()
    }
  }, [isOpen])

  function mainText() {
    if (!isDone) {
      return 'Stop'
    }
    return canSpinAgain ? 'Spin again' : 'Close'
  }

  function pressMain() {
    // Each press puts another button in its place.
    noteMove()
    if (!isDone) {
      stopSpin()
    } else if (!canSpinAgain) {
      dialogRef.current.close()
    } else {
      startSpin()
    }
  }

  // The roll ended by itself just before somebody pressed "Stop".
  function stopLatePress(event) {
    if (isLatePress(event)) {
      event.preventDefault()
      event.stopPropagation()
      noteMove()
    }
  }

  // Safari does not give a pressed button the focus, so the browser alone would not bring it back.
  function handleClose() {
    clearSpin()
    buttonRef.current.focus({ preventScroll: true })
    closeDialog('pick')
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="pick-button"
        aria-haspopup="dialog"
        onClick={() => openDialog('pick')}
      >
        Just pick for me
      </button>
      <dialog
        ref={dialogRef}
        className="pick-dialog"
        aria-labelledby="pick-title"
        onClick={closeOnBackdrop}
        onClose={handleClose}
      >
        <div className="pick-top">
          <h2 id="pick-title">Too tired to choose?</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Close"
            title="Close"
            onClick={() => dialogRef.current.close()}
          >
            <CloseIcon />
          </button>
        </div>

        {result && (
          <div className="pick-window" aria-hidden="true" onClick={stopSpin}>
            <div key={spin.id} ref={stripRef} className={isDone ? 'pick-strip done' : 'pick-strip'}>
              {[result, ...spin.roll].map((recipe, index) => (
                <RollTile
                  key={index}
                  recipe={recipe}
                  hasPicture={loaded.has(rollPicture(recipe))}
                />
              ))}
              {spin.before ? (
                <RollTile recipe={spin.before} hasPicture={loaded.has(rollPicture(spin.before))} />
              ) : (
                <div className="picture">
                  <img src={SLOTH_PICTURE} alt="" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* A screen reader hears what shows here, so only the result. */}
        <div role="status" className="pick-words">
          {result && !isDone && (
            <p className="pick-wait" aria-hidden="true">
              Choosing, so you do not have to.
            </p>
          )}
          {spin && !result && <NothingFits hasTiles={tiles.length + hiddenCount > 0} />}
          {result && (
            <div key={spin.id} className={isDone ? 'pick-result' : 'pick-result hidden-yet'}>
              <p className="pick-line">
                {spin.isOnly ? 'The only one that fits. Easy.' : spin.line}
              </p>
              <p className="pick-name">{result.name}</p>
              <p className="text-muted">{timeText(result) || listFacts(result)}</p>
              <AllergyWarning recipe={result} allergies={allergies} />
              {allergies.length > 0 && (
                <p className="pick-labels">We go by the ingredients. Always read the labels too.</p>
              )}
            </div>
          )}
        </div>

        <div className="pick-end" onClickCapture={stopLatePress}>
          <button ref={mainButtonRef} type="button" onClick={pressMain}>
            {mainText()}
          </button>
          {result && isDone && (
            <PageLink slug={result.slug} className="cook">
              {result.kind === 'drink' ? 'Make this' : 'Cook this'}
            </PageLink>
          )}
        </div>
      </dialog>
    </>
  )
}

function NothingFits({ hasTiles }) {
  return hasTiles ? (
    <p>
      Everything here has something that you can not eat. Close this, then press another kind on top
      or search for something else.
    </p>
  ) : (
    <p>There is no recipe here to pick from. Close this, then show all recipes.</p>
  )
}
