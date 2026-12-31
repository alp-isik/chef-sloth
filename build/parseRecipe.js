// Reads one recipe file. The form is described in docs/add-a-recipe.md, and checkRecipe.js checks what is in it.
// The slug is its file name without ".md".
// Returns { recipe, problems, links }: each problem has a line number and says what is wrong and what
// to do. The links are the other recipes that this one names, each with its line number.

import { checkRecipe } from './checkRecipe.js'
import { readNote } from './noteFoods.js'
import { readFoods } from './readFoods.js'

const FIELDS = [
  'also',
  'kind',
  'tried',
  'group',
  'page',
  'choice',
  'flavor',
  'about',
  'servings',
  'makes',
  'bought',
  'work',
  'time',
  'tags',
  'serve with',
  'glass',
  'size',
]
const SECTIONS = ['Ingredients', 'Steps', 'Notes']

// "Meat (10-15 min): Heat the oil." has the name "Meat", the time "10-15 min" and the text after it.
// The name is short and ends at the first colon, before the first sentence ends.
const STEP_NAME = /^((?:(?!\. )[^:]){1,40}?)(?: \(([^():]+)\))?: (.+)$/

// "2 tbsp [vanilla syrup](vanilla-syrup)" is an ingredient with a recipe of its own.
const LINK = /\[([^[\]]+)\]\(([^()]+)\)/

// "2 tbsp almond flakes (optional)" can be left out of the dish.
const OPTIONAL = / \(optional\)$/

// A linked recipe says itself what is in it, so only the words around the link are read here.
function readIngredient({ text, line }) {
  const [, linkName = '', slug = ''] = text.match(LINK) ?? []
  const needed = text.replace(OPTIONAL, '')
  const { foods, unknown, allergens } = readFoods(needed.replace(LINK, ''))
  return {
    text: needed.replace(LINK, '$1'),
    slug,
    linkName,
    optional: OPTIONAL.test(text),
    allergens,
    foods,
    unknown,
    hasFood: slug !== '' || foods.length > 0,
    line,
  }
}

// The optional ones stand together at the end of the list. The rest keeps its order.
function optionalLast(ingredients) {
  return ingredients.toSorted((a, b) => Number(a.optional) - Number(b.optional))
}

// "serve with: rice-pilaf, salad" names the dishes that go on the table with this one.
function readServeWith(field) {
  if (!field?.value) {
    return []
  }
  return field.value.split(',').map((slug) => ({ slug: slug.trim(), line: field.line }))
}

function readStep(text) {
  const match = text.match(STEP_NAME)
  if (!match) {
    return { name: '', time: '', text }
  }
  const [, name, time = '', rest] = match
  return { name, time, text: rest }
}

// Cuts the file in its name, its fields and its sections. Each part keeps its line number.
function readParts(lines, addProblem) {
  const fields = {}
  const sections = {}
  let name = ''
  let section = null

  function readField(text, line) {
    const match = text.match(/^([^:]+):\s*(.*)$/)
    if (!match) {
      addProblem(
        line,
        `"${text}" does not fit here. A line above the ingredients looks like "time: 30 min".`,
      )
      return
    }
    const [, field, value] = match
    if (!FIELDS.includes(field)) {
      addProblem(line, `"${field}" is not a field. The fields are: ${FIELDS.join(', ')}.`)
    } else if (fields[field]) {
      addProblem(line, `"${field}" is in the file twice. Keep one.`)
    } else {
      fields[field] = { value, line }
      if (value === '') {
        addProblem(line, `"${field}" is empty. Fill it in, or remove the line.`)
      }
    }
  }

  function startSection(title, line) {
    section = title
    if (!SECTIONS.includes(title)) {
      addProblem(
        line,
        `"${title}" is not a part of a recipe. The parts are: ${SECTIONS.join(', ')}.`,
      )
    } else if (sections[title]) {
      addProblem(line, `"${title}" is in the file twice. Keep one.`)
    }
    sections[title] ??= []
  }

  function readStepLine(text, line) {
    const match = text.match(/^(\d+)\. +(.+)$/)
    if (!match) {
      addProblem(line, `A step is one line that starts with its number, such as "1. ": "${text}"`)
      return
    }
    const expected = sections.Steps.length + 1
    if (Number(match[1]) !== expected) {
      addProblem(line, `This is step ${expected}, but the number says ${match[1]}.`)
    }
    sections.Steps.push({ text: match[2], line })
  }

  function readListLine(text, line) {
    const match = text.match(/^- +(.+)$/)
    if (!match) {
      addProblem(line, `A line under "${section}" starts with "- ": "${text}"`)
      return
    }
    sections[section].push({ text: match[1], line })
  }

  lines.forEach((rawText, index) => {
    const text = rawText.trim()
    const line = index + 1
    if (text === '') {
      return
    }
    if (/[½¼¾⅓⅔⅛]/.test(text)) {
      addProblem(line, 'Write a fraction with a slash, such as 1/2, so the amount can change.')
    }
    if (text.startsWith('## ')) {
      startSection(text.slice(3).trim(), line)
    } else if (name === '' && section === null) {
      name = text.replace(/^# +/, '')
      if (!text.startsWith('# ')) {
        addProblem(line, 'The first line is the name, such as "# Pancakes".')
      }
    } else if (section === null) {
      readField(text, line)
    } else if (section === 'Steps') {
      readStepLine(text, line)
    } else {
      readListLine(text, line)
    }
  })
  return { name, fields, sections }
}

export function parseRecipe(fileText, slug) {
  const problems = []
  function addProblem(line, message) {
    problems.push({ line, message })
  }

  // The first sign can be an invisible mark that some editors put at the start of a file.
  const lines = fileText
    .replace(/^\uFEFF/, '')
    .trimEnd()
    .split(/\r?\n/)
  const { name, fields, sections } = readParts(lines, addProblem)
  const ingredients = (sections.Ingredients ?? []).map(readIngredient)
  const serveWith = readServeWith(fields['serve with'])
  const lastLine = lines.length
  checkRecipe({ name, slug, fields, sections, ingredients, serveWith, lastLine }, addProblem)

  const textOf = (field) => fields[field]?.value ?? ''
  const linesOf = (title) => (sections[title] ?? []).map(({ text }) => text)
  const recipe = {
    name,
    also: textOf('also'),
    kind: textOf('kind'),
    tried: textOf('tried') === 'yes',
    group: textOf('group'),
    page: textOf('page'),
    choice: textOf('choice'),
    flavor: textOf('flavor'),
    about: textOf('about'),
    servings: fields.servings ? Number(fields.servings.value) : null,
    makes: textOf('makes'),
    bought: textOf('bought') === 'yes',
    work: textOf('work'),
    time: textOf('time'),
    tags: fields.tags ? fields.tags.value.split(',').map((tag) => tag.trim()) : [],
    serveWith: serveWith.map(({ slug }) => slug),
    glass: textOf('glass'),
    size: textOf('size'),
    ingredients: optionalLast(ingredients).map(({ text, slug, linkName, optional, allergens }) => ({
      text,
      slug,
      linkName,
      optional,
      allergens,
    })),
    steps: linesOf('Steps').map(readStep),
    notes: linesOf('Notes').map((text) => readNote(text, slug, ingredients)),
  }
  return {
    recipe,
    problems: problems.sort((a, b) => a.line - b.line),
    links: [...serveWith, ...ingredients]
      .filter(({ slug }) => slug !== '')
      .map(({ slug, line }) => ({ slug, line })),
  }
}
