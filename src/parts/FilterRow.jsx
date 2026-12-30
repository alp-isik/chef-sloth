// The filters of the list: "All" and three words, and under them one row. Only one filter is on at a time.
// A word shows its whole section, and the row then holds only the parts of it. With "All", the row holds every part.
// A second press on a part takes it off, so its whole section shows again.

import { useEffect, useRef } from 'react'
import { PageLink } from './PageLink.jsx'
import { RowArrows } from './RowArrows.jsx'

export function FilterRow({ filters, chosen, query, lazy, tried, onChange }) {
  const rowRef = useRef(null)
  const words = filters.filter(({ isWord }) => isWord)
  const parts = filters.filter(
    ({ isWord, section }) => !isWord && (!chosen?.section || section === chosen.section),
  )

  // Another section has other parts, so its row begins at the start.
  useEffect(() => {
    rowRef.current.scrollLeft = 0
  }, [chosen?.section])

  // The chosen one can be outside of the screen, such as after a link to the last one.
  // When a part goes off, the row stays where the finger is.
  useEffect(() => {
    const row = rowRef.current
    const link = row.querySelector('[aria-current]')
    if (link) {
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

  // The filter that is on is the "page". With a part of a section on, the word of that section is marked too.
  const markOf = ({ label, section, isWord }) => {
    if (label === chosen?.label) {
      return 'page'
    }
    return isWord && section === chosen?.section ? 'true' : undefined
  }

  const linkTo = (filter) => {
    const { label, count, most, section, isWord } = filter
    const isPartThatIsOn = !isWord && label === chosen?.label
    const { kind, group } = isPartThatIsOn ? words.find((word) => word.section === section) : filter
    const search = { q: query, lazy, tried, kind, group }
    return (
      <PageLink search={search} onOpen={() => onChange(search)} aria-current={markOf(filter)}>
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
