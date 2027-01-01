// One filter of the list with its number, for the rows on top and for the menu at the left.

import { addressOfChoices } from '../choices.js'
import { addressOf } from '../kinds.js'
import { PageLink } from './PageLink.jsx'

// `next` is the filter that a press opens: this one, or what shows again when it is on already. `mark` is its aria-current.
// `choices` are the other ones of the list, which stay when somebody presses a filter.
export function FilterLink({ filter, next, mark, choices, onChange, children }) {
  const search = { ...addressOfChoices(choices), ...addressOf(next) }
  return (
    <PageLink search={search} onOpen={() => onChange(search)} aria-current={mark}>
      {children}
      {/* The room of the highest number, so nothing next to it moves when a search changes it. */}
      <span className="count" style={{ minWidth: `${String(filter.most).length}ch` }}>
        {' '}
        {filter.count}
      </span>
    </PageLink>
  )
}
