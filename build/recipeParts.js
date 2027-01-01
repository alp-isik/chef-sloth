// Cuts a recipe file in its name, its fields and its sections, line by line:
// {
//   name: "Lentil soup",
//   fields: { time: { value: "30 min", line: 5 } },
//   sections: { Ingredients: [{ text: "2 onions", line: 9 }], Steps: [...], Notes: [...] },
// }
// Each part keeps its line number, so a mistake can say where it is.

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

function checkFractions({ text, line }, addProblem) {
  if (/[½¼¾⅓⅔⅛]/.test(text)) {
    addProblem(line, 'Write a fraction with a slash, such as 1/2, so the amount can change.')
  }
}

// "# Pancakes"
function readName({ text, line }, addProblem) {
  if (!text.startsWith('# ')) {
    addProblem(line, 'The first line is the name, such as "# Pancakes".')
  }
  return text.replace(/^# +/, '')
}

// "time: 30 min"
function addField(fields, { text, line }, addProblem) {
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
    return
  }
  if (fields[field]) {
    addProblem(line, `"${field}" is in the file twice. Keep one.`)
    return
  }
  fields[field] = { value, line }
  if (value === '') {
    addProblem(line, `"${field}" is empty. Fill it in, or remove the line.`)
  }
}

// "## Steps". A section that is not known or comes twice still gets its lines, so they give no second problem.
function addSection(sections, title, line, addProblem) {
  if (!SECTIONS.includes(title)) {
    addProblem(line, `"${title}" is not a part of a recipe. The parts are: ${SECTIONS.join(', ')}.`)
  } else if (sections[title]) {
    addProblem(line, `"${title}" is in the file twice. Keep one.`)
  }
  sections[title] ??= []
}

// "1. Fry the onions."
function addStep(steps, { text, line }, addProblem) {
  const match = text.match(/^(\d+)\. +(.+)$/)
  if (!match) {
    addProblem(line, `A step is one line that starts with its number, such as "1. ": "${text}"`)
    return
  }
  const [, number, step] = match
  const expected = steps.length + 1
  if (Number(number) !== expected) {
    addProblem(line, `This is step ${expected}, but the number says ${number}.`)
  }
  steps.push({ text: step, line })
}

// "- 2 onions", in the ingredients and the notes
function addListLine(sections, title, { text, line }, addProblem) {
  const match = text.match(/^- +(.+)$/)
  if (!match) {
    addProblem(line, `A line under "${title}" starts with "- ": "${text}"`)
    return
  }
  sections[title].push({ text: match[1], line })
}

export function readParts(lines, addProblem) {
  const fields = {}
  const sections = {}
  let name = ''
  // The section that the lines belong to now. Null above the first one.
  let section = null

  lines.forEach((lineText, index) => {
    const text = lineText.trim()
    const line = index + 1
    if (text === '') {
      return
    }
    checkFractions({ text, line }, addProblem)

    if (text.startsWith('## ')) {
      section = text.slice(3).trim()
      addSection(sections, section, line, addProblem)
    } else if (name === '' && section === null) {
      name = readName({ text, line }, addProblem)
    } else if (section === null) {
      addField(fields, { text, line }, addProblem)
    } else if (section === 'Steps') {
      addStep(sections.Steps, { text, line }, addProblem)
    } else {
      addListLine(sections, section, { text, line }, addProblem)
    }
  })
  return { name, fields, sections }
}
