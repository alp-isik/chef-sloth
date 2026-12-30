// Sends the recipe to somebody. A phone opens its share sheet, and a PC copies the link and says so for a moment.

import { useEffect, useState } from 'react'
import { pathOf } from '../browser/address.js'
import { sendLink } from '../browser/sendLink.js'
import { SendIcon } from './icons.jsx'

const ANSWER_TIME = 4000
// The words on the button, and what a screen reader hears.
const ANSWERS = {
  '': { short: 'Send', spoken: '' },
  copied: { short: 'Link copied', spoken: 'Link copied' },
  failed: { short: 'Not copied', spoken: 'Not copied. Copy the address of this page instead.' },
}

export function SendButton({ recipe }) {
  const [answer, setAnswer] = useState({ result: '' })

  useEffect(() => {
    if (answer.result === '') {
      return undefined
    }
    const timer = setTimeout(() => setAnswer({ result: '' }), ANSWER_TIME)
    return () => clearTimeout(timer)
  }, [answer])

  async function handleClick() {
    setAnswer({ result: await sendLink({ name: recipe.name, path: pathOf(recipe.slug) }) })
  }

  // All the words lie on the same spot, so the button has the room of the longest from the start.
  return (
    <div className="shrink-0 print:hidden">
      <button
        type="button"
        className="text-link"
        aria-label="Send this recipe"
        onClick={handleClick}
      >
        <span className="grid justify-items-end">
          {Object.entries(ANSWERS).map(([result, { short }]) => (
            <span
              key={result}
              className={`col-start-1 row-start-1 inline-flex items-center gap-2 ${
                result === answer.result ? '' : 'invisible'
              }`}
            >
              {result === '' && <SendIcon />}
              {short}
            </span>
          ))}
        </span>
      </button>
      <span role="status" className="sr-only">
        {ANSWERS[answer.result].spoken}
      </span>
    </div>
  )
}
