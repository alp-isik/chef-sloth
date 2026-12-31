// A recipe that somebody types in to send. It becomes a text in the form of the files in recipes/, which a person can
// read in a message too.

import { APP_NAME, OWNER_EMAIL } from './names.js'

export const SEND_SLUG = 'send-a-recipe'
export const SEND_TITLE = 'Send me a recipe'
export const SEND_LINE =
  'Do you cook something easy and good? Write it down, and it may come in the book.'

export const EMPTY_DRAFT = {
  name: '',
  makes: '',
  ingredients: '',
  steps: '',
  origin: '',
  sender: '',
}

// Some mail apps do nothing at all with a longer address.
const LONGEST_MAIL_LINK = 1900

// "4", "4 servings" or "for 4 people". Everything else is not made in servings, such as "1 loaf".
const SERVINGS = /^(?:for )?(\d+)(?: (?:servings?|portions?|people|persons?))?$/i

// What people put in front of a line by themselves: "- ", "* " or "• ", and "1. " or "1) " at a step.
const BULLET = /^[-*•–]\s+/
const STEP_NUMBER = /^\d+[.)]\s+/

function readLine(text) {
  return text.trim().replace(/\s+/g, ' ')
}

function readLines(text, sign) {
  return text
    .split('\n')
    .map((line) => readLine(line).replace(sign, ''))
    .filter((line) => line !== '')
}

function writeMakes(makes) {
  const [, servings] = makes.match(SERVINGS) ?? []
  return servings ? `servings: ${servings}` : `makes: ${makes}`
}

// The fields that a recipe can not do without, in the order of the page, and still have nothing in them.
export function listMissing(draft) {
  return ['name', 'ingredients', 'steps'].filter((field) => draft[field].trim() === '')
}

export function isEmptyDraft(draft) {
  return Object.values(draft).every((value) => value === '')
}

export function writeRecipe(draft) {
  const makes = readLine(draft.makes)
  const origin = readLine(draft.origin)
  const sender = readLine(draft.sender)
  const ingredients = readLines(draft.ingredients, BULLET)
  const steps = readLines(draft.steps, BULLET).map((step) => step.replace(STEP_NUMBER, ''))
  const notes = [origin && `Where it is from: ${origin}`, sender && `Sent by: ${sender}`].filter(
    Boolean,
  )
  const parts = [
    `# ${readLine(draft.name)}`,
    makes && writeMakes(makes),
    '## Ingredients',
    ingredients.map((line) => `- ${line}`).join('\n'),
    '## Steps',
    steps.map((step, index) => `${index + 1}. ${step}`).join('\n'),
    notes.length > 0 && '## Notes',
    notes.map((note) => `- ${note}`).join('\n'),
  ]
  return parts.filter(Boolean).join('\n\n')
}

export function writeSubject(draft) {
  return `A recipe for ${APP_NAME}: ${readLine(draft.name)}`
}

// The link that opens an email with the recipe in it. `hasRecipe` is false when the recipe is too long for a link: then
// the email asks to paste it.
export function writeMailLink(draft) {
  const linkWith = (body) =>
    `mailto:${OWNER_EMAIL}?subject=${encodeURIComponent(writeSubject(draft))}&body=${encodeURIComponent(body)}`
  // An email ends its lines with both signs.
  const href = linkWith(writeRecipe(draft).replaceAll('\n', '\r\n'))
  if (href.length <= LONGEST_MAIL_LINK) {
    return { href, hasRecipe: true }
  }
  return { href: linkWith('Paste the recipe here.'), hasRecipe: false }
}
