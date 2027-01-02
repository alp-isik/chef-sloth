// The list of recipes: the controls above it, what a search finds, and the wall of tiles.

import { useId } from 'react'
import { changeSearch } from '../browser/address.js'
import { noteMove } from '../browser/secondPress.js'
import { usePageStart } from '../browser/usePageStart.js'
import { addressOfChoices } from '../choices.js'
import { emptyListText } from '../emptyList.js'
import { addressOfFilter, placeOf, splitInParts } from '../filters.js'
import { findTiles } from '../findTiles.js'
import { sortForWall } from '../kinds.js'
import { HiddenLine } from '../parts/HiddenLine.jsx'
import { LazySlider } from '../parts/LazySlider.jsx'
import { PageFoot } from '../parts/PageFoot.jsx'
import { PageLink } from '../parts/PageLink.jsx'
import { PickForMe } from '../parts/PickForMe.jsx'
import { RecipeTile } from '../parts/RecipeTile.jsx'
import { TriedChoice } from '../parts/TriedChoice.jsx'
import { SEND_SLUG } from '../sentRecipe.js'
import { isLargeTile } from '../wall.js'
import { recipesText } from '../words.js'

const FIRST_RECIPE = 'slow-cooked-white-beans-with-beef'

// `choices` are { query, lazy, tried }, see choices.js. `searched` is the query with its typing mistakes made good.
export function RecipeListPage({
  pages,
  choices,
  searched,
  chosenFilter,
  onChange,
  allergies,
  isShowingHidden,
  onShowHidden,
}) {
  const { query, lazy, tried } = choices
  const place = placeOf(chosenFilter)
  const headingRef = usePageStart(place)
  const isSearch = query.trim() !== ''

  // What the list shows with these values of the slider and "Tried or not".
  const findWith = (others) =>
    findTiles(pages, {
      query: searched,
      filter: chosenFilter,
      allergies,
      isShowingHidden,
      ...others,
    })
  const { tiles: found, hiddenCount, hiddenIds } = findWith({ lazy, tried })
  const isNothingFound = found.length === 0 && hiddenCount === 0
  const sorted = sortForWall(found)
  const ordered = [
    ...sorted.filter(({ slug }) => slug === FIRST_RECIPE),
    ...sorted.filter(({ slug }) => slug !== FIRST_RECIPE),
  ]
  // What a search finds is one wall.
  const parts = isSearch ? [{ label: '', tiles: ordered }] : splitInParts(ordered, chosenFilter)
  const tiles = parts.flatMap((part) => part.tiles)

  const listName = chosenFilter.kind === '' ? 'All recipes' : chosenFilter.label
  const foundText = isNothingFound ? 'Nothing found' : `${recipesText(found.length)} found`
  const heading = isSearch ? foundText : listName

  // The page stays where it is, so the control does not move away under the finger.
  function changeInPlace(change) {
    changeSearch({
      ...addressOfChoices({ ...choices, ...change }),
      ...addressOfFilter(chosenFilter),
    })
  }

  function showAll() {
    // The tiles come in the place of the button, and a double tap would open one.
    noteMove()
    onChange({})
    headingRef.current.focus({ preventScroll: true })
  }

  return (
    <main className="wall-page">
      <div className="list-head">
        <h1 ref={headingRef} tabIndex={-1}>
          {heading}
        </h1>
        <PickForMe tiles={tiles} hiddenCount={hiddenCount} />
        <LazySlider lazy={lazy} onChange={(minutes) => changeInPlace({ lazy: minutes })} />
        <TriedChoice tried={tried} onChange={(value) => changeInPlace({ tried: value })} />
      </div>

      <div role="status">
        {searched !== query && found.length + hiddenCount > 0 && (
          <p className="mb-4 text-muted">
            Nothing for “{query.trim()}”, so this is “{searched}”.
          </p>
        )}
        {(isSearch || lazy !== '' || tried !== '') && found.length > 0 && (
          <p className="sr-only">{foundText}</p>
        )}
        {isNothingFound && (
          <p className="text-xl">
            {emptyListText({ query: query.trim(), place, lazy, tried }, (others) => {
              const { tiles: otherTiles, hiddenCount: otherHidden } = findWith(others)
              return otherTiles.length + otherHidden > 0
            })}
          </p>
        )}
      </div>
      {isNothingFound && (
        <button type="button" className="text-link mt-2" onClick={showAll}>
          Show all recipes
        </button>
      )}
      {isNothingFound && isSearch && (
        <p className="mt-4 text-muted">
          Do you know a good one?{' '}
          <PageLink slug={SEND_SLUG} className="underlined-link">
            Send me the recipe
          </PageLink>
        </p>
      )}

      <HiddenLine
        count={hiddenCount}
        ids={hiddenIds}
        allergies={allergies}
        isShowing={isShowingHidden}
        onChange={onShowHidden}
      />

      {parts.map((part) => (
        <WallPart key={part.label} {...part} />
      ))}
      {found.length > 0 && (
        <PageFoot>
          <p>
            Do you have a good recipe? <PageLink slug={SEND_SLUG}>Send it to me</PageLink>
          </p>
        </PageFoot>
      )}
    </main>
  )
}

// The tiles of one part of the list under its heading, or the whole list with no heading of its own.
function WallPart({ label, tiles }) {
  const headingId = useId()
  const isInPart = label !== ''
  const wall = (
    <ul className="wall">
      {tiles.map((recipe, index) => {
        const isLarge = isLargeTile(tiles, index, isInPart)
        return (
          <li key={recipe.slug} className={isLarge ? 'large' : undefined}>
            <RecipeTile recipe={recipe} isLarge={isLarge} NameTag={isInPart ? 'h3' : 'h2'} />
          </li>
        )
      })}
    </ul>
  )
  if (!isInPart) {
    return wall
  }
  return (
    <section className="wall-part" aria-labelledby={headingId}>
      <h2 id={headingId}>{label}</h2>
      {wall}
    </section>
  )
}
