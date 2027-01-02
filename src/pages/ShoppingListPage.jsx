// What to buy for the picked dishes, to tick off in the shop. On a phone the food stands first and the dishes under it.

import { useState } from 'react'
import { markOf } from '../allergyWarnings.js'
import { goBack } from '../browser/address.js'
import { noteMove } from '../browser/secondPress.js'
import { sendText } from '../browser/send.js'
import { useAllergies } from '../browser/useAllergies.js'
import { usePageStart } from '../browser/usePageStart.js'
import { changeShoppingList, EMPTY_LIST, useShoppingList } from '../browser/useShoppingList.js'
import { AllergySign } from '../parts/AllergySign.jsx'
import { FoodLine } from '../parts/FoodLine.jsx'
import { BackIcon } from '../parts/icons.jsx'
import { OwnLineForm } from '../parts/OwnLineForm.jsx'
import { PageLink } from '../parts/PageLink.jsx'
import { RemoveButton } from '../parts/RemoveButton.jsx'
import { SendButton } from '../parts/SendButton.jsx'
import '../parts/shopping.css'
import { SEND_SLUG } from '../sentRecipe.js'
import {
  amountOfDish,
  listToBuy,
  ownId,
  SHOPPING_TITLE,
  withoutTicksOf,
  writeListText,
} from '../shoppingList.js'
import { removedText, undoAfter } from '../undo.js'

// `recipeBefore` is the recipe that the list was opened from, when there is one. `isFromSending`: it was opened from the
// form that sends a recipe.
export function ShoppingListPage({ recipes, recipeBefore, isFromSending }) {
  const headingRef = usePageStart(SHOPPING_TITLE)
  const { list, isKept } = useShoppingList()
  const [allergies] = useAllergies()
  // What undo.js made of the last "Clear all" or of what went, and what to say about it. Undo shows only while the list
  // is still as that left it: else it would take away what was added after it.
  const [undo, setUndo] = useState(null)
  const canUndo = undo !== null && undo.after === JSON.stringify(list)

  // A recipe can leave the book while it is still on the list of a phone.
  const dishes = list.dishes
    .map(({ slug, servings }) => ({ recipe: recipes.find((each) => each.slug === slug), servings }))
    .filter(({ recipe }) => recipe)
  const lines = listToBuy(dishes)
  const isTicked = (parts) => parts.every((id) => list.ticked.includes(id))
  const rows = [
    ...lines.map((line) => ({ ...line, mark: markOf(line, allergies) })),
    ...list.own.map((text) => ({ key: ownId(text), name: text, parts: [ownId(text)], own: text })),
  ]
  const toBuy = rows.filter(({ parts }) => !isTicked(parts))
  const isEmpty = rows.length === 0 && dishes.length === 0

  function tick(parts, isOn) {
    changeShoppingList(({ ticked }) => {
      const others = ticked.filter((id) => !parts.includes(id))
      return { ticked: isOn ? [...others, ...parts] : others }
    })
  }

  // For the keyboard, because the button that was pressed goes away.
  function focusHeading() {
    headingRef.current.focus({ preventScroll: true })
  }

  function bringBack() {
    // On a phone the note goes away, and what is under it does not get a quick second tap.
    noteMove()
    changeShoppingList(() => undo.before)
    focusHeading()
  }

  function clearAll() {
    const change = changeShoppingList(() => EMPTY_LIST)
    setUndo({ ...undoAfter(null, { ...change, names: [] }), said: 'List cleared' })
    noteMove()
    focusHeading()
  }

  function remove(name, change) {
    const next = undoAfter(undo, { ...changeShoppingList(change), names: [name] })
    setUndo({ ...next, said: removedText(next.names) })
    // The rows move, and on a phone "Undo" can come under the finger. A quick next tap only counts on another X.
    noteMove('.shopping-body .icon-button')
    focusHeading()
  }

  function takeOff({ slug, name }) {
    remove(name, (newest) => ({
      dishes: newest.dishes.filter((dish) => dish.slug !== slug),
      ticked: withoutTicksOf(slug, newest.ticked),
    }))
  }

  function removeOwn(text) {
    remove(text, ({ own, ticked }) => ({
      own: own.filter((other) => other !== text),
      ticked: ticked.filter((id) => id !== ownId(text)),
    }))
  }

  const send = () =>
    sendText({
      title: SHOPPING_TITLE,
      text: writeListText({
        dishes,
        lines: toBuy.filter(({ own }) => own === undefined),
        own: toBuy.flatMap(({ own }) => own ?? []),
      }),
    })

  return (
    <main className="recipe-page">
      <div className="flex items-center justify-between gap-x-4">
        <PageLink
          slug={isFromSending ? SEND_SLUG : (recipeBefore?.slug ?? '')}
          onOpen={goBack}
          className="back-link"
        >
          <BackIcon />
          Back to {recipeBefore?.name ?? (isFromSending ? 'your recipe' : 'the recipes')}
        </PageLink>
        {toBuy.length > 0 && (
          <SendButton
            label="Send the shopping list"
            copied="List copied"
            failed="Not copied. The browser does not allow it."
            send={send}
          />
        )}
      </div>

      <div className="shopping-head">
        <h1 ref={headingRef} tabIndex={-1}>
          {SHOPPING_TITLE}
        </h1>
        {/* Invisible, not gone, so nothing under them moves. */}
        <div className="shopping-actions">
          <button
            type="button"
            className={isEmpty ? 'text-link invisible' : 'text-link'}
            onClick={clearAll}
          >
            Clear all
          </button>
          {/* On a phone it lies over the lower edge of the screen, because this line is often far above. */}
          <div className={canUndo ? 'undo-note' : 'undo-note invisible'}>
            <span>{undo?.said}</span>
            <button type="button" className="text-link" onClick={bringBack}>
              Undo
            </button>
          </div>
        </div>
      </div>
      {!isKept && (
        <p role="status">Not saved: this browser keeps the list only until the page closes.</p>
      )}

      <div className="shopping-body">
        <section aria-labelledby="to-buy">
          <h2 id="to-buy">To buy</h2>
          <p role="status" className="min-h-6 text-muted tabular-nums">
            {rows.length > 0 && progressText(rows.length - toBuy.length, rows.length)}
          </p>
          {rows.length === 0 && (
            <p className="mt-2 text-xl">
              Nothing yet. Open a recipe and press “Add to shopping list”, or write a line of your
              own.
            </p>
          )}
          <ul className="ingredients">
            {rows.map((row) => (
              <FoodLine
                key={row.key}
                line={row}
                isTicked={isTicked(row.parts)}
                onTick={(isOn) => tick(row.parts, isOn)}
                onRemove={() => removeOwn(row.own)}
              />
            ))}
          </ul>
          <OwnLineForm />
        </section>

        <section aria-labelledby="dishes">
          <h2 id="dishes">Dishes</h2>
          {dishes.length === 0 && <p className="text-muted">No dish on the list.</p>}
          <ul className="shopping-dishes">
            {dishes.map(({ recipe, servings }) => (
              <li key={recipe.slug}>
                <div>
                  <PageLink slug={recipe.slug}>{recipe.name}</PageLink>
                  <p className="text-muted">{amountOfDish({ recipe, servings })}</p>
                  <AllergySign recipe={recipe} />
                </div>
                <RemoveButton
                  label={`Take ${recipe.name} off the list`}
                  onClick={() => takeOff(recipe)}
                />
              </li>
            ))}
          </ul>
          <PageLink slug="" className="text-link">
            {dishes.length === 0 ? 'Show all recipes' : 'Add another dish'}
          </PageLink>
        </section>
      </div>
    </main>
  )
}

function progressText(done, all) {
  return done === all ? 'All done.' : `${done} of ${all} done`
}
