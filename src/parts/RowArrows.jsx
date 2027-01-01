// An arrow at each end of a row that goes on sideways, only for a mouse (styles/filters.css): a finger swipes, and
// with the keyboard the row follows the focus. An arrow is only there while the row has more that way.

import { useEffect, useState } from 'react'
import { noteMove } from '../browser/secondPress.js'
import { nextPlace } from '../rowSteps.js'
import { BackIcon, ForwardIcon } from './icons.jsx'

// `content` says what the row holds now: something else in it can be longer or shorter.
export function RowArrows({ rowRef, content }) {
  const [hasLeft, setHasLeft] = useState(false)
  const [hasRight, setHasRight] = useState(false)

  useEffect(() => {
    const row = rowRef.current
    const findMore = () => {
      setHasLeft(row.scrollLeft > 1)
      setHasRight(row.scrollLeft + row.clientWidth < row.scrollWidth - 1)
    }
    // It also calls once at the start.
    const observer = new ResizeObserver(findMore)
    observer.observe(row)
    row.addEventListener('scroll', findMore)
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', findMore)
    }
  }, [rowRef, content])

  function showMore(way) {
    const row = rowRef.current
    const left = nextPlace(way, {
      left: row.scrollLeft,
      width: row.clientWidth,
      room: parseFloat(getComputedStyle(row).scrollPaddingLeft),
      pills: [...row.children].map(({ offsetLeft, offsetWidth }) => ({
        start: offsetLeft,
        end: offsetLeft + offsetWidth,
      })),
    })
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    row.scrollTo({ left, behavior: isStill ? 'instant' : 'smooth' })

    // At the end of the row this arrow goes away. A quick next press is not meant for the pill under it.
    if (left <= 1 || left + row.clientWidth >= row.scrollWidth - 1) {
      noteMove()
    }
  }

  return (
    <>
      <RowArrow way="left" isShown={hasLeft} onPress={showMore}>
        <BackIcon />
      </RowArrow>
      <RowArrow way="right" isShown={hasRight} onPress={showMore}>
        <ForwardIcon />
      </RowArrow>
    </>
  )
}

// It takes no focus, because it goes away at the end of the row.
function RowArrow({ way, isShown, onPress, children }) {
  const label = `Show more to the ${way}`
  return (
    <div className={`row-arrow ${way} ${isShown ? '' : 'invisible'}`}>
      <button
        type="button"
        className="round-button"
        tabIndex={-1}
        aria-label={label}
        title={label}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onPress(way)}
      >
        {children}
      </button>
    </div>
  )
}
