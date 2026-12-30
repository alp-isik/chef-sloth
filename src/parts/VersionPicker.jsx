// The versions of a drink, such as hot or iced, in quiet rows above its recipe. Each one is a link, so
// it has an address of its own. The page stays where it is, and the focus on the link.
// `onLeave` gets the one that opens.

import { replacePage } from '../browser/address.js'
import { PageLink } from './PageLink.jsx'

export function VersionPicker({ choices, onLeave }) {
  return (
    <div className="versions">
      {choices.map(({ label, options }) => (
        <nav key={label} aria-label={label}>
          <ul>
            {options.map(({ value, slug, isChosen }) => (
              <li key={value}>
                <PageLink
                  slug={slug}
                  onOpen={(path) => {
                    onLeave(slug)
                    replacePage(path)
                  }}
                  aria-current={isChosen ? 'true' : undefined}
                >
                  {value}
                </PageLink>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
  )
}
