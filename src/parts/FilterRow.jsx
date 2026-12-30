// The filters of the list: "All" and three words, and under them one row. Only one filter is on at a time.
// A word shows its whole section, and the row then holds only the parts of it. With "All", the row holds every part.
// A part that is pressed under "All" leaves that word on and the row in its place.
// A second press on a part takes it off, so all of the word that is on shows again.

import { useEffect, useRef } from 'react'
import { addressOf } from '../kinds.js'
import { PageLink } from './PageLink.jsx'

export function FilterRow({ filters, chosen, query, lazy, tried, onChange }) {
  const rowRef = useRef(null)
  const isRowStaying = useRef(false)
  // The section of the word that is on. It is empty for "All", and on a recipe, where the row has every part too.
  const rowSection = chosen?.section ?? ''
  const words = filters.filter(({ isWord }) => isWord)
  const parts = filters.filter(
    ({ isWord, section }) => !isWord && (rowSection === '' || section === rowSection),
  )

  // Another section has other parts, so its row begins at the start.
  useEffect(() => {
    rowRef.current.scrollLeft = 0
  }, [rowSection])

  // The chosen one can be outside of the screen, such as after a link to the last one.
  // When a part goes off, or on under "All", the row stays where the finger is.
  useEffect(() => {
    if (isRowStaying.current) {
      isRowStaying.current = false
      return
    }
    const row = rowRef.current
    const link = row.querySelector('[aria-current]')
    if (link) {
      row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2
    }
  }, [chosen?.label])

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
    const search = { q: query, lazy, tried, ...addressOf(next) }
    const open = () => {
      isRowStaying.current = !isWord && rowSection === ''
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
      <ul ref={rowRef} className="kinds sideways">
        {parts.map((filter, index) => (
          <li key={filter.label} className={isNewSection(index) ? 'new-section' : undefined}>
            {linkTo(filter)}
          </li>
        ))}
      </ul>
    </>
  )
}
