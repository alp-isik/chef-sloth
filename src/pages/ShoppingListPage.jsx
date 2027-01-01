// What to buy for the picked dishes, to tick off in the shop. On a phone the food stands first and the dishes under it.

import { useState } from 'react'
import { markOf } from '../allergyWarnings.js'
import { goBack } from '../browser/address.js'
import { noteMove } from '../browser/secondPress.js'
import { sendText } from '../browser/send.js'
import { useAllergies } from '../browser/useAllergies.js'
import { usePageStart } from '../browser/usePageStart.js'
import { changeShoppingList, EMPTY_LIST, useShoppingList } from '../browser/useShoppingList.js'
import { AllergyMark } from '../parts/AllergyMark.jsx'
import { AllergySign } from '../parts/AllergySign.jsx'
import { BackIcon, CloseIcon } from '../parts/icons.jsx'
import { PageLink } from '../parts/PageLink.jsx'
import { SendButton } from '../parts/SendButton.jsx'
import '../parts/shopping.css'
import { SEND_SLUG } from '../sentRecipe.js'
import {
  amountOfDish,
  listToBuy,
  SHOPPING_TITLE,
  withoutTicksOf,
  writeListText,
} from '../shoppingList.js'
import { removedText, undoAfter } from '../undo.js'

const MOST_LETTERS = 100
const ownId = (text) => `own|${text}`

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

  // Makes the change, and returns the list from before and from after it.
  function changeList(change) {
    let before
    let after
    changeShoppingList((newest) => {
      const changes = change(newest)
      before = newest
      after = { ...newest, ...changes }
      return changes
    })
    return { before, after }
  }

  function clearAll() {
    const change = changeList(() => EMPTY_LIST)
    setUndo({ ...undoAfter(null, { ...change, names: [] }), said: 'List cleared' })
    noteMove()
    focusHeading()
  }

  function remove(name, change) {
    const next = undoAfter(undo, { ...changeList(change), names: [name] })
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

// One line to tick off. `own` is its text when the person wrote it, and only such a line can be removed: the others go
// with their dish.
function FoodLine({ line, isTicked, onTick, onRemove }) {
  const { amount, name, slug, optional, bought, mark, own } = line
  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={isTicked}
          onChange={(event) => onTick(event.target.checked)}
        />
        <span className="min-w-0">
          {amount && <strong>{amount}</strong>} {name}
          {optional && <span className="quiet-word"> optional</span>}
          {slug && !bought && <span className="quiet-word"> homemade</span>}
          <AllergyMark mark={mark} />
        </span>
      </label>
      {slug && (
        <PageLink slug={slug} className="text-link">
          Recipe<span className="sr-only"> for {name}</span>
        </PageLink>
      )}
      {own !== undefined && <RemoveButton label={`Remove ${own}`} onClick={onRemove} />}
    </li>
  )
}

function RemoveButton({ label, onClick }) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <CloseIcon />
    </button>
  )
}

// A line that belongs to no recipe, such as milk for the coffee.
function OwnLineForm() {
  const [text, setText] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const line = text.trim()
    if (line === '') {
      return
    }
    // Written again: it is needed again, so the old line loses its tick.
    changeShoppingList(({ own, ticked }) => ({
      own: own.includes(line) ? own : [...own, line],
      ticked: ticked.filter((id) => id !== ownId(line)),
    }))
    setText('')
  }

  return (
    <form className="own-line" onSubmit={handleSubmit}>
      <input
        type="text"
        aria-label="Something else to buy"
        placeholder="Something else, such as milk"
        autoComplete="off"
        enterKeyHint="done"
        maxLength={MOST_LETTERS}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit" className="text-link">
        Add
      </button>
    </form>
  )
}
