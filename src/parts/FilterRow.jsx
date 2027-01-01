// The filters of the list: "All" and three words, and under them one row. Only one filter is on at a time.
// A word shows its whole section, and the row then holds only the parts of it. With "All", the row holds every part.
// A part that is pressed under "All" leaves that word on and the row in its place.
// A second press on a part takes it off, so all of the word that is on shows again.

import { useEffect, useRef } from 'react'
import { addressOfChoices } from '../choices.js'
import { addressOf } from '../kinds.js'
import { PageLink } from './PageLink.jsx'
import { RowArrows } from './RowArrows.jsx'

// `filters` are the words and the parts of kinds.js, and `chosen` is the one that is on, or null on a recipe. `choices`
// are the other ones of the list, which stay when somebody presses a filter.
export function FilterRow({ filters, chosen, choices, onChange }) {
  const rowRef = useRef(null)
  // The part that the row does not move for, because it was pressed there under "All".
  const placedPart = useRef('')
  // The section of the word that is on. It is empty for "All", and on a recipe, where the row has every part too.
  const rowSection = chosen?.section ?? ''
  const words = filters.filter(({ isWord }) => isWord)
  const parts = filters.filter(
    ({ isWord, section }) => !isWord && (rowSection === '' || section === rowSection),
  )

  // Another section has other parts, so its row begins at the start.
  useEffect(() => {
    rowRef.current.scrollLeft = 0
    placedPart.current = ''
  }, [rowSection])

  // The chosen one can be outside of the screen, such as after a link to the last one.
  // When a part goes off, or on under "All", the row stays where the finger is, also after a recipe and back.
  useEffect(() => {
    const row = rowRef.current
    const link = row.querySelector('[aria-current]')
    if (link && chosen.label !== placedPart.current) {
      row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2
    }
  }, [chosen?.label])

  // The browser may leave a pill under an arrow when the keyboard gets there. Not for a press: the pill would move away
  // under the mouse.
  function showWhole({ target }) {
    if (target.matches(':focus-visible')) {
      target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }

  // The filter that is on is the "page". With a part on, the word that it stands under is marked too.
  const markOf = ({ label, section, isWord }) => {
    if (label === chosen?.label) {
      return 'page'
    }
    return isWord && section === chosen?.section ? 'true' : undefined
  }

  const linkTo = (filter) => {
    const { label, count, most, isWord } = filter
    const isPartThatIsOn = !isWord && label === chosen?.label
    const next = isPartThatIsOn
      ? words.find((word) => word.section === rowSection)
      : { ...filter, section: rowSection }
    const search = { ...addressOfChoices(choices), ...addressOf(next) }
    const open = () => {
      placedPart.current = !isWord && rowSection === '' ? label : ''
      onChange(search)
    }
    return (
      <PageLink search={search} onOpen={open} aria-current={markOf(filter)}>
        {label}
        {/* The room of the highest number, so the row holds still when a filter changes it. */}
        <span className="count" style={{ minWidth: `${String(most).length}ch` }}>
          {' '}
          {count}
        </span>
      </PageLink>
    )
  }

  const isNewSection = (index) => index > 0 && parts[index - 1].section !== parts[index].section

  return (
    <>
      <ul className="words">
        {words.map((word) => (
          <li key={word.label}>{linkTo(word)}</li>
        ))}
      </ul>
      <div className="kinds-line">
        <ul ref={rowRef} className="kinds sideways" onFocus={showWhole}>
          {parts.map((filter, index) => (
            <li key={filter.label} className={isNewSection(index) ? 'new-section' : undefined}>
              {linkTo(filter)}
            </li>
          ))}
        </ul>
        <RowArrows rowRef={rowRef} content={chosen?.section} />
      </div>
    </>
  )
}
