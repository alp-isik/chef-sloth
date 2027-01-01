// The bar on top of every page: the icon and the name of the book, the search, the shopping list, the allergies, light
// or dark, and the filters of the list.

import { addressOfChoices } from '../choices.js'
import { APP_NAME } from '../names.js'
import { AllergyButton } from './AllergyButton.jsx'
import { FilterRow } from './FilterRow.jsx'
import { SearchIcon, SLOTH_PICTURE } from './icons.jsx'
import { PageLink } from './PageLink.jsx'
import { ShoppingLink } from './ShoppingLink.jsx'
import { ThemeButton } from './ThemeButton.jsx'

// `chosenKind` is null on a page that is not the list. `choices` are { query, lazy, tried }, see choices.js.
export function TopBar({ kinds, chosenKind, choices, isList, isShopping, onChange }) {
  // The list changes with each letter, so "Search" on the phone only closes the keyboard.
  function handleSubmit(event) {
    event.preventDefault()
    document.activeElement?.blur()
  }

  return (
    <header className={isList ? 'top-bar' : 'top-bar on-recipe'}>
      <div className="bar-line">
        <PageLink slug="" className="book-name">
          <img src={SLOTH_PICTURE} alt="" width="40" height="40" />
          {APP_NAME}
        </PageLink>
        <form role="search" className="search" onSubmit={handleSubmit}>
          <SearchIcon />
          {/* A new search always goes over the whole book, so it leaves the chosen kind. */}
          <input
            type="search"
            aria-label="Search a recipe, a tag or an ingredient"
            placeholder="Search a recipe or an ingredient"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={100}
            value={choices.query}
            onChange={(event) =>
              onChange(addressOfChoices({ ...choices, query: event.target.value }))
            }
          />
        </form>
        <ShoppingLink isOpen={isShopping} />
        <div className="bar-buttons">
          <AllergyButton />
          <ThemeButton />
        </div>
      </div>
      <nav aria-label="Kinds">
        <FilterRow filters={kinds} chosen={chosenKind} choices={choices} onChange={onChange} />
      </nav>
    </header>
  )
}
