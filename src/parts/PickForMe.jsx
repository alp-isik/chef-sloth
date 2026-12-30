// "Just pick for me" for who is too tired to choose: a small slot machine that stops on one recipe of the page.
// src/pickForMe.js has the rules. The result is known before the roll, so the dialog has its room from the start.

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { listFacts, timeText } from '../amounts/servings.js'
import { closeDialog, openDialog, useIsDialogOpen } from '../browser/address.js'
import { closeOnBackdrop } from '../browser/pressOutside.js'
import { useAllergies } from '../browser/useAllergies.js'
import { addPick, listCandidates, listRoll, pickNext } from '../pickForMe.js'
import { AllergyWarning } from './AllergyWarning.jsx'
import { CloseIcon, SLOTH_PICTURE } from './icons.jsx'
import { PageLink } from './PageLink.jsx'
import './pick-for-me.css'

const ROLL_MS = 1800
// A picture that takes longer comes later, and its tile shows the name.
const PICTURES_MS = 1500
// Who presses "Stop" just after the end does not want a new roll.
const LATE_PRESS_MS = 400
const LINES = [
  'Fine, this one.',
  'The sloth has spoken.',
  'Done. No more thinking today.',
  'It looked at you first.',
  'Your couch agrees.',
  'The hard part is over.',
]

// Also after a visit to a recipe, until the page loads again.
let earlierPicks = []
let nextLine = Math.floor(Math.random() * LINES.length)

const rollPicture = ({ picture, smallPicture }) => smallPicture || picture

async function loadPicture(src) {
  const image = new Image()
  image.src = src
  await image.decode()
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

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
  const [spin, setSpin] = useState(null)
  const [isDone, setIsDone] = useState(false)
  const [loaded, setLoaded] = useState(() => new Set())
  const buttonRef = useRef(null)
  const dialogRef = useRef(null)
  const mainButtonRef = useRef(null)
  const stripRef = useRef(null)
  const spinCount = useRef(0)
  const doneAt = useRef(0)
  const result = spin?.result
  const canSpinAgain = Boolean(result) && !spin.isOnly

  // The allergies can change in another tab. A pick from before that can have what the person can not eat.
  useEffect(() => {
    if (spin && spin.allergies !== allergies) {
      dialogRef.current.close()
    }
  }, [allergies, spin])

  function load(recipe) {
    const picture = rollPicture(recipe)
    if (picture === '' || loaded.has(picture)) {
      return null
    }
    return loadPicture(picture).then(
      () => setLoaded((before) => new Set(before).add(picture)),
      // It did not load: the tile keeps the name.
      () => {},
    )
  }

  function finish(id) {
    if (id === spinCount.current) {
      doneAt.current = performance.now()
      setIsDone(true)
    }
  }

  async function startSpin() {
    const candidates = listCandidates(tiles, allergies)
    doneAt.current = 0
    spinCount.current += 1
    const id = spinCount.current
    if (candidates.length === 0) {
      setSpin({ id, allergies, result: null })
      setIsDone(true)
      return
    }

    const picked = pickNext(candidates, earlierPicks)
    earlierPicks = addPick(earlierPicks, picked)
    nextLine = (nextLine + 1) % LINES.length
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const roll = isStill ? [] : listRoll(candidates, picked)
    setSpin({
      id,
      allergies,
      result: picked,
      roll,
      before: result ?? null,
      line: LINES[nextLine],
      isOnly: candidates.length === 1,
    })
    setIsDone(false)

    await Promise.race([Promise.all([picked, ...roll].map(load)), wait(PICTURES_MS)])
    // Closed, stopped, started again or on another page while the pictures loaded.
    if (id !== spinCount.current || doneAt.current > 0 || !stripRef.current) {
      return
    }
    if (roll.length === 0) {
      finish(id)
      return
    }
    const strip = stripRef.current
    const animation = strip.animate(
      [{ transform: getComputedStyle(strip).transform }, { transform: 'none' }],
      { duration: ROLL_MS, easing: 'cubic-bezier(0.3, 0.1, 0.1, 1)', fill: 'both' },
    )
    animation.onfinish = () => finish(id)
  }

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

  function stop() {
    if (!isDone) {
      stripRef.current.getAnimations().forEach((animation) => animation.cancel())
      finish(spin.id)
    }
  }

  function mainText() {
    if (!isDone) {
      return 'Stop'
    }
    return canSpinAgain ? 'Spin again' : 'Close'
  }

  function pressMain() {
    if (!isDone) {
      stop()
    } else if (!canSpinAgain) {
      dialogRef.current.close()
    } else if (performance.now() - doneAt.current > LATE_PRESS_MS) {
      startSpin()
    }
  }

  // Safari does not give a pressed button the focus, so the browser alone would not bring it back.
  function handleClose() {
    spinCount.current += 1
    setSpin(null)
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
          <div className="pick-window" aria-hidden="true" onClick={stop}>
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

        <div className="pick-end">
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
