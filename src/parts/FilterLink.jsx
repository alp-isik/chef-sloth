// One filter of the list with its number, for the rows on top and for the menu at the left.

import { noteMove } from '../browser/secondPress.js'
import { addressOfChoices } from '../choices.js'
import { addressOfFilter } from '../filters.js'
import { PageLink } from './PageLink.jsx'

// `next` is the filter that a press opens: this one, or what shows again when it is on already.
// `choices` are the other ones of the list, which stay when somebody presses a filter.
export function FilterLink({ filter, next, ariaCurrent, choices, onChange, children }) {
  const search = { ...addressOfChoices(choices), ...addressOfFilter(next) }

  // The second press of a double press would take the filter off again. In the menu another filter still gets a quick
  // next press. The row on top can slide another one under the finger, so there none does.
  function open() {
    noteMove(`.side-menu a:not([data-filter="${filter.label}"])`)
    onChange(search)
  }

  return (
    <PageLink search={search} onOpen={open} aria-current={ariaCurrent} data-filter={filter.label}>
      {children}
      {/* The room of the highest number, so nothing next to it moves when a search changes it. */}
      <span className="count" style={{ minWidth: `${String(filter.most).length}ch` }}>
        {' '}
        {filter.count}
      </span>
    </PageLink>
  )
}
