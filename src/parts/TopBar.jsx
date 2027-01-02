// The bar on top of every page: the search, the shopping list, the allergies, and light or dark. In a narrow window also
// the name of the book and the filters of the list, which a wide one has in the menu at the left (SideMenu.jsx).
// The name also stands here while that menu is hidden.

import { addressOfChoices } from '../choices.js'
import { AllergyButton } from './AllergyButton.jsx'
import { BookName } from './BookName.jsx'
import { FilterRow } from './FilterRow.jsx'
import { SearchIcon } from './icons.jsx'
import { ShoppingLink } from './ShoppingLink.jsx'
import { ThemeButton } from './ThemeButton.jsx'

// `chosenFilter` is null on a page that is not the list. `choices` are { query, lazy, tried }, see choices.js.
export function TopBar({
  isWide,
  hasMenu,
  filters,
  chosenFilter,
  choices,
  isList,
  isShopping,
  onChange,
}) {
  // The list changes with each letter, so "Search" on the phone only closes the keyboard.
  function handleSubmit(event) {
    event.preventDefault()
    document.activeElement?.blur()
  }

  return (
    <header className={isList ? 'top-bar' : 'top-bar on-recipe'}>
      <div className="bar-line">
        {!hasMenu && <BookName />}
        <form role="search" className="search" onSubmit={handleSubmit}>
          <SearchIcon />
          {/* A new search always goes over the whole book, so it leaves the chosen filter. */}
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
      {!isWide && (
        <nav aria-label="Kinds">
          <FilterRow
            filters={filters}
            chosen={chosenFilter}
            choices={choices}
            onChange={onChange}
          />
        </nav>
      )}
    </header>
  )
}
