// Writes a line on the shopping list that belongs to no recipe, such as milk for the coffee.

import { useState } from 'react'
import { changeShoppingList } from '../browser/useShoppingList.js'
import { ownId } from '../shoppingList.js'

const MOST_LETTERS = 100

export function OwnLineForm() {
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
