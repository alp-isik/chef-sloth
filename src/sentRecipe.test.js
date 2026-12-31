import { expect, test } from 'vitest'
import { parseRecipe } from '../build/parseRecipe.js'
import { EMPTY_DRAFT, listMissing, writeMailLink, writeRecipe, writeSubject } from './sentRecipe.js'

const SOUP = {
  name: 'Lentil soup',
  makes: '4 servings',
  ingredients: '250 g red lentils\n2 onions\n1 tbsp sunflower oil',
  steps: 'Fry the onions for 5 min.\nBoil it all for 30 min.',
  origin: 'My grandmother',
  sender: 'Işık',
}

const SOUP_TEXT = `# Lentil soup

servings: 4

## Ingredients

- 250 g red lentils
- 2 onions
- 1 tbsp sunflower oil

## Steps

1. Fry the onions for 5 min.
2. Boil it all for 30 min.

## Notes

- Where it is from: My grandmother
- Sent by: Işık`

test('a sent recipe has the form of a recipe file', () => {
  expect(writeRecipe(SOUP)).toBe(SOUP_TEXT)
})

test('the build can read it', () => {
  const { recipe } = parseRecipe(writeRecipe(SOUP), 'lentil-soup')
  expect(recipe.name).toBe('Lentil soup')
  expect(recipe.servings).toBe(4)
  expect(recipe.ingredients).toHaveLength(3)
  expect(recipe.steps).toHaveLength(2)
  expect(recipe.notes).toHaveLength(2)
})

test('what is optional and empty leaves no line behind', () => {
  const text = writeRecipe({ ...SOUP, makes: '', origin: ' ', sender: '' })
  expect(text).not.toContain('servings')
  expect(text).not.toContain('Notes')
  expect(text.endsWith('30 min.')).toBe(true)
})

test('signs, numbers and empty lines that people type do not show twice', () => {
  const text = writeRecipe({
    ...SOUP,
    ingredients: '- 1.5 dl milk\r\n\n•  2   eggs\n',
    steps: '1. Whisk it.\n\n2) Bake it.\n3 eggs go on top.',
  })
  expect(text).toContain('## Ingredients\n\n- 1.5 dl milk\n- 2 eggs\n\n')
  expect(text).toContain('1. Whisk it.\n2. Bake it.\n3. 3 eggs go on top.')
})

test.each([
  ['4', 'servings: 4'],
  ['for 6 people', 'servings: 6'],
  ['1 loaf', 'makes: 1 loaf'],
  ['1 pan, for 2-3', 'makes: 1 pan, for 2-3'],
])('"%s" is written as "%s"', (makes, line) => {
  expect(writeRecipe({ ...SOUP, makes })).toContain(`\n\n${line}\n\n`)
})

test('names the fields that still need something, in the order of the page', () => {
  expect(listMissing(EMPTY_DRAFT)).toEqual(['name', 'ingredients', 'steps'])
  expect(listMissing({ ...EMPTY_DRAFT, name: 'Soup', ingredients: ' \n ' })).toEqual([
    'ingredients',
    'steps',
  ])
  expect(listMissing(SOUP)).toEqual([])
})

// Reads the link as a mail app does.
function readMail(href) {
  const { protocol, pathname, searchParams } = new URL(href.replaceAll('+', '%2B'))
  return {
    to: protocol + pathname,
    subject: searchParams.get('subject'),
    body: searchParams.get('body'),
  }
}

test('the mail link has the whole recipe, also with signs that a link uses itself', () => {
  const draft = { ...SOUP, name: 'Mac & cheese?', sender: 'A+B #1' }
  const { href, hasRecipe } = writeMailLink(draft)
  const { to, subject, body } = readMail(href)
  expect(hasRecipe).toBe(true)
  expect(to).toBe('mailto:alp@isik.no')
  expect(subject).toBe('A recipe for Chef Sloth: Mac & cheese?')
  expect(subject).toBe(writeSubject(draft))
  expect(body.replaceAll('\r\n', '\n')).toBe(writeRecipe(draft))
})

test('a recipe that is too long for a link asks to paste it', () => {
  const { href, hasRecipe } = writeMailLink({ ...SOUP, steps: 'Stir it well.\n'.repeat(200) })
  expect(hasRecipe).toBe(false)
  expect(readMail(href).body).toBe('Paste the recipe here.')
})
