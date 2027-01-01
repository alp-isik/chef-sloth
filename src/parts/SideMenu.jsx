// The menu at the left on a computer: the name, and every filter of the list in one column, each section under its word.
// A phone has the same filters in two rows (FilterRow.jsx). CSS shows one of the two.

import { addressOfChoices } from '../choices.js'
import { addressOf } from '../kinds.js'
import { APP_NAME } from '../names.js'
import { SLOTH_PICTURE } from './icons.jsx'
import { PageLink } from './PageLink.jsx'
import './side-menu.css'

// The same props as the FilterRow.
export function SideMenu({ filters, chosen, choices, onChange }) {
  const words = filters.filter(({ isWord }) => isWord)
  const partsOf = ({ section }) =>
    filters.filter((filter) => !filter.isWord && section !== '' && filter.section === section)

  const linkTo = (filter) => {
    const isOn = filter.label === chosen?.label
    // A second press on a part shows all of its word again.
    const next =
      isOn && !filter.isWord ? words.find(({ section }) => section === filter.section) : filter
    const search = { ...addressOfChoices(choices), ...addressOf(next) }
    return (
      <PageLink
        search={search}
        onOpen={() => onChange(search)}
        aria-current={isOn ? 'page' : undefined}
      >
        {filter.label === 'All' ? 'All recipes' : filter.label}
        <span className="count"> {filter.count}</span>
      </PageLink>
    )
  }

  return (
    <div className="side-menu">
      <PageLink slug="" className="book-name">
        <img src={SLOTH_PICTURE} alt="" width="40" height="40" />
        {APP_NAME}
      </PageLink>
      <nav aria-label="Kinds">
        {words.map((word) => (
          <div key={word.label} className="side-section">
            <div className="side-word">{linkTo(word)}</div>
            <ul>
              {partsOf(word).map((part) => (
                <li key={part.label}>{linkTo(part)}</li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}
