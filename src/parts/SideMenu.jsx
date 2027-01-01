// The menu at the left on a wide screen: the name, and every filter of the list in one column, each section under its
// word. A narrow one has the same filters in two rows (FilterRow.jsx).

import { useEffect, useRef } from 'react'
import { BookName } from './BookName.jsx'
import { FilterLink } from './FilterLink.jsx'
import './side-menu.css'

// Every page has a heading that can take the focus.
function skipMenu() {
  document.querySelector('main h1').focus()
}

// The same props as the FilterRow.
export function SideMenu({ filters, chosen, choices, onChange }) {
  const menuRef = useRef(null)
  const headRef = useRef(null)
  const words = filters.filter(({ isWord }) => isWord)
  const wordOf = ({ section }) => words.find((word) => word.section === section)
  const partsOf = (word) => filters.filter((filter) => !filter.isWord && wordOf(filter) === word)
  // `chosen` can be a part that was pressed under "All" in the rows. Here it stands under its own word.
  const open = filters.find(({ label }) => label === chosen?.label)

  // In a low window the open filter can be outside of the menu, such as after a link to the last one.
  useEffect(() => {
    const menu = menuRef.current
    const link = menu.querySelector('[aria-current="page"]')
    if (!link) {
      return
    }
    const end = link.offsetTop + link.offsetHeight
    const top = menu.scrollTop + headRef.current.offsetHeight
    const isInView = link.offsetTop >= top && end <= menu.scrollTop + menu.clientHeight
    if (!isInView) {
      menu.scrollTop = link.offsetTop - (menu.clientHeight - link.offsetHeight) / 2
    }
  }, [open?.label])

  const markOf = (filter) => {
    if (filter === open) {
      return 'page'
    }
    return open && filter === wordOf(open) ? 'true' : undefined
  }

  const linkTo = (filter) => (
    <FilterLink
      filter={filter}
      // A second press on the open one takes it off: all recipes show again.
      next={filter === open ? words[0] : filter}
      mark={markOf(filter)}
      choices={choices}
      onChange={onChange}
    >
      <span className="side-label">{filter.label === 'All' ? 'All recipes' : filter.label}</span>
    </FilterLink>
  )

  return (
    <div ref={menuRef} className="side-menu">
      <div ref={headRef} className="side-head">
        <button type="button" className="skip-menu" onClick={skipMenu}>
          Skip the menu
        </button>
        <BookName />
      </div>
      <nav aria-label="Kinds">
        {words.map((word) => (
          <div key={word.label} className="side-section">
            <div className={word.count === 0 ? 'side-word is-empty' : 'side-word'}>
              {linkTo(word)}
            </div>
            {partsOf(word).length > 0 && (
              <ul>
                {partsOf(word).map((part) => (
                  <li key={part.label}>{linkTo(part)}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}
