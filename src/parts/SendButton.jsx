// Sends a recipe or the shopping list to somebody. A phone opens its share sheet, and a PC copies it and says so for a
// moment.

import { useEffect, useState } from 'react'
import { SendIcon } from './icons.jsx'

const ANSWER_TIME = 4000

// `send` is a function of browser/send.js with what to send, and returns its answer. `copied` and `failed` say what
// happened, and a screen reader hears them too.
export function SendButton({ label, copied, failed, send }) {
  // The words on the button, and what a screen reader hears.
  const answers = {
    '': { short: 'Send', spoken: '' },
    copied: { short: copied, spoken: copied },
    failed: { short: 'Not copied', spoken: failed },
  }
  const [answer, setAnswer] = useState({ result: '' })

  useEffect(() => {
    if (answer.result === '') {
      return undefined
    }
    const timer = setTimeout(() => setAnswer({ result: '' }), ANSWER_TIME)
    return () => clearTimeout(timer)
  }, [answer])

  async function handleClick() {
    setAnswer({ result: await send() })
  }

  // All the words lie on the same spot, so the button has the room of the longest from the start.
  return (
    <div className="shrink-0 print:hidden">
      <button type="button" className="text-link" aria-label={label} onClick={handleClick}>
        <span className="grid justify-items-end">
          {Object.entries(answers).map(([result, { short }]) => (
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
        {answers[answer.result].spoken}
      </span>
    </div>
  )
}
