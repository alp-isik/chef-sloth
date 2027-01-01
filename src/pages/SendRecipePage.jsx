// The form for somebody who has a good recipe. It makes a text of it and gives that to the share sheet, the clipboard
// or an email. The app has no server, so nothing goes out before a press.

import { useRef, useState } from 'react'
import { goBack } from '../browser/address.js'
import { noteMove } from '../browser/secondPress.js'
import { copyText, sendText } from '../browser/send.js'
import { usePageStart } from '../browser/usePageStart.js'
import { useRecipeDraft } from '../browser/useRecipeDraft.js'
import { OWNER_EMAIL } from '../names.js'
import { FormField } from '../parts/FormField.jsx'
import { BackIcon, SendIcon } from '../parts/icons.jsx'
import { PageLink } from '../parts/PageLink.jsx'
import {
  EMPTY_DRAFT,
  isEmptyDraft,
  listMissing,
  SEND_TITLE,
  writeMailLink,
  writeRecipe,
  writeSubject,
} from '../sentRecipe.js'
import '../parts/recipe-form.css'

const ERRORS = {
  name: 'Write the name of the dish.',
  ingredients: 'Write what goes in it, one thing on each line.',
  steps: 'Write how you make it, one step on each line.',
}

// What the page says after a press: what happened, and what to do now.
const ANSWERS = {
  shared: 'Is it sent? Then you can clear the page. If not, press Send again.',
  copied: 'Copied. Now paste it in a message to me.',
  failed: 'Not copied. Copy the text under this line yourself, and paste it in a message to me.',
  mailed: `The email opens with your recipe in it. Nothing opens? The recipe is copied too: paste it in an email to ${OWNER_EMAIL}.`,
  mailedShort: `Your recipe is copied. Paste it in the email that opens, to ${OWNER_EMAIL}.`,
  mailedFailed: `Is your recipe not in the email? Copy the text under this line, and paste it in an email to ${OWNER_EMAIL}.`,
}

export function SendRecipePage() {
  const headingRef = usePageStart(SEND_TITLE)
  const formRef = useRef(null)
  const { draft, isKept, changeDraft } = useRecipeDraft()
  const [answer, setAnswer] = useState('')
  const [hasTried, setHasTried] = useState(false)
  const [cleared, setCleared] = useState(null)

  const missing = hasTried ? listMissing(draft) : []
  const isEmpty = isEmptyDraft(draft)
  const canUndo = isEmpty && cleared !== null
  const mail = writeMailLink(draft)
  const needsText = answer === 'failed' || answer === 'mailedFailed'

  function change(next) {
    changeDraft(next)
    setAnswer('')
    setCleared(null)
  }

  const fieldProps = (field) => ({
    name: field,
    value: draft[field],
    error: missing.includes(field) ? ERRORS[field] : '',
    onChange: (value) => change({ ...draft, [field]: value }),
  })

  // Goes to the first field that still needs something.
  function isReady() {
    const [first] = listMissing(draft)
    setHasTried(true)
    if (first) {
      formRef.current.elements[first].focus()
    }
    return !first
  }

  async function handleSend() {
    if (!isReady()) {
      return
    }
    const result = await sendText({ title: writeSubject(draft), text: writeRecipe(draft) })
    setAnswer(result || 'shared')
  }

  // The link opens the email. Not everybody has a mail app, so the recipe is copied too.
  async function handleMail(event) {
    if (!isReady()) {
      event.preventDefault()
      return
    }
    const result = await copyText(writeRecipe(draft))
    if (result === 'failed') {
      setAnswer('mailedFailed')
      return
    }
    setAnswer(mail.hasRecipe ? 'mailed' : 'mailedShort')
  }

  function handleClear() {
    // The button gets its other word, and a double tap would take back what it just did.
    noteMove()
    change(canUndo ? cleared : EMPTY_DRAFT)
    setHasTried(false)
    setCleared(canUndo ? null : draft)
  }

  const keptLine = isKept
    ? 'What you type stays in this browser until you clear it.'
    : 'This browser can not keep what you type, so send it before you leave.'

  return (
    <main className="recipe-page">
      <PageLink slug="" onOpen={goBack} className="back-link">
        <BackIcon />
        Back to the recipes
      </PageLink>

      <div className="send-page">
        <div>
          <h1 ref={headingRef} tabIndex={-1}>
            {SEND_TITLE}
          </h1>
          <p className="mt-4 text-xl">
            Do you cook something easy and good? Write it down here, the way you would tell a
            friend.
          </p>
          <p className="mt-4 text-muted">
            I read and try each recipe before it comes in the book, so it may take a while. You need
            no account.
          </p>
          <p className="mt-4 text-muted">Alp, who makes this book</p>
        </div>

        <form ref={formRef} autoComplete="off" onSubmit={(event) => event.preventDefault()}>
          <FormField
            {...fieldProps('name')}
            label="Name of the dish"
            line="The name that you call it at home."
            placeholder="Lentil soup"
          />
          <FormField
            {...fieldProps('ingredients')}
            label="Ingredients"
            line="One on each line, with how much of it."
            placeholder={'250 g red lentils\n2 onions\n1 tbsp sunflower oil\nsalt'}
            rows={6}
          />
          <FormField
            {...fieldProps('steps')}
            label="Steps"
            line="One on each line, with the minutes and the heat."
            placeholder={
              'Fry the chopped onions in the oil for 5 min.\nAdd the lentils and 1 l water.\nBoil it for 30 min.'
            }
            rows={6}
          />
          <FormField
            {...fieldProps('makes')}
            label="How much does it make?"
            placeholder="4 servings, or 1 loaf"
            isOptional
          />
          <FormField
            {...fieldProps('origin')}
            label="Where is it from?"
            placeholder="My grandmother, a book or a website"
            isOptional
          />
          <FormField
            {...fieldProps('sender')}
            label="Your name"
            line="It can stand with the recipe, where everybody reads it."
            placeholder="Ida"
            autoComplete="name"
            isOptional
          />

          <div className="send-actions">
            <button type="button" className="solid-button" onClick={handleSend}>
              <SendIcon />
              Send recipe
            </button>
            <button
              type="button"
              className={isEmpty && !canUndo ? 'text-link invisible' : 'text-link'}
              onClick={handleClear}
            >
              {canUndo ? 'Undo' : 'Clear'}
            </button>
          </div>
          <p role="status" className="send-answer">
            {ANSWERS[answer] ?? keptLine}
          </p>
          <p className="text-muted">
            You do not have my number?{' '}
            <a href={mail.href} className="underlined-link" onClick={handleMail}>
              Email it to {OWNER_EMAIL}
            </a>
          </p>
          {needsText && (
            <textarea
              readOnly
              rows={8}
              className="mt-4"
              aria-label="The recipe as text"
              value={writeRecipe(draft)}
              onFocus={(event) => event.target.select()}
            />
          )}
        </form>
      </div>
    </main>
  )
}
