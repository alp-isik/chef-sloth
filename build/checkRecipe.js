// Checks what is in one recipe file. Each mistake gets its line, what is wrong and what to do.
// `fields` are the lines above the ingredients, such as { time: { value: "30 min", line: 5 } }.

import { ALLERGENS } from '../src/allergens.js'
import { MOST_SERVINGS } from '../src/amounts/servings.js'
import { DRINK_CHOICES, FLAVORS, GROUPS, isSyrup, KINDS } from '../src/kinds.js'
import { findOptionalsNotInSteps } from './optionalSteps.js'
import { readFoods } from './readFoods.js'
import { findFixedCounts, findGrowingSizes, hasBadBrackets } from './stepAmounts.js'
import { findFoodsNotListed } from './vegetarian.js'

const DRINK_FIELDS = ['page', 'choice', 'flavor', 'glass', 'size']
const KIND_VALUES = KINDS.map(({ value }) => value)
// These kinds stay easy to make: each recipe says its work, and it has a limit.
const EASY_KINDS = ['breakfast', 'dish']
const MOST_WORK = 30
// The one dish that may take longer.
const MOST_WORK_OF = { 'slow-cooked-white-beans-with-beef': 35 }

// "without milk", "gluten-free", "no eggs". What is in a brand or a kitchen, nobody here knows.
const CLAIM = new RegExp(
  String.raw`\b(without|free|safe|no (${[...ALLERGENS, 'nuts', 'gluten', 'dairy'].join('|')}))\b`,
  'i',
)

// A dish names its kitchen and a drink its group. The other kinds have none.
function checkGroup({ fields: { kind, group } }, addProblem) {
  if (!KIND_VALUES.includes(kind?.value)) {
    return
  }
  const groups = GROUPS[kind.value]
  if (!groups) {
    if (group) {
      addProblem(group.line, '"group" is only for a dish or a drink.')
    }
    return
  }
  if (!groups.includes(group?.value)) {
    addProblem(
      (group ?? kind).line,
      `A ${kind.value} needs a group, such as "group: ${groups[0]}". The groups are: ${groups.join(', ')}.`,
    )
  }
}

function checkFields({ name, fields }, addProblem) {
  if (!name) {
    addProblem(1, 'The recipe has no name. The first line is the name, such as "# Pancakes".')
  }
  if (!fields.kind) {
    addProblem(
      1,
      `The recipe has no kind. Add "kind: dish" under the name. The kinds are: ${KIND_VALUES.join(', ')}.`,
    )
  } else if (!KIND_VALUES.includes(fields.kind.value)) {
    addProblem(
      fields.kind.line,
      `"${fields.kind.value}" is not a kind. The kinds are: ${KIND_VALUES.join(', ')}.`,
    )
  }
  const isDrink = fields.kind?.value === 'drink'
  if (!fields.servings && !fields.makes) {
    addProblem(1, 'Add "servings: 4", or "makes: 1 loaf" when it is not made in servings.')
  }
  if (fields.servings && fields.makes) {
    addProblem(fields.makes.line, 'Keep "servings" or "makes", not both.')
  }
  if (fields.servings) {
    const { value, line } = fields.servings
    const isInRange = /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= MOST_SERVINGS
    if (!isInRange) {
      addProblem(line, `Servings is a whole number from 1 to ${MOST_SERVINGS}, not "${value}".`)
    }
  }
  for (const field of DRINK_FIELDS) {
    if (fields[field] && fields.kind && !isDrink) {
      addProblem(fields[field].line, `"${field}" is only for a drink.`)
    }
  }
  if (fields.tags?.value.split(',').some((tag) => tag.trim() === '')) {
    addProblem(fields.tags.line, 'A tag is empty. Write one comma between two tags.')
  }
}

function checkAbout({ fields: { about } }, addProblem) {
  const [claim] = about?.value.match(CLAIM) ?? []
  if (claim) {
    addProblem(
      about.line,
      `Never say what a recipe is free of ("${claim}"). Say what is in it, such as "with coconut drink".`,
    )
  }
}

// The lazy slider counts a syrup with its time. A time that it can not read would count as 5 minutes.
function checkSyrupTime({ fields: { group, time, work } }, addProblem) {
  if (isSyrup({ group: group?.value }) && time && !work && !/^\d+ (min|h)$/.test(time.value)) {
    addProblem(
      time.line,
      `The time of a syrup is one number, such as "20 min" or "16 h", not "${time.value}".`,
    )
  }
}

// A dish or a breakfast says how many minutes the hands are busy, and it stays easy to make.
function checkWork({ slug, fields: { kind, work } }, addProblem) {
  const isEasyKind = EASY_KINDS.includes(kind?.value)
  if (isEasyKind && !work) {
    addProblem(
      kind.line,
      `A ${kind.value} says how long the hands are busy. Add "work: 25 min": chopping, stirring and standing at the stove count, a pot or an oven that cooks alone does not.`,
    )
  }
  if (!work?.value) {
    return
  }
  const [, minutes] = work.value.match(/^(\d+) min$/) ?? []
  if (!minutes) {
    addProblem(work.line, `Work is one number of minutes, such as "25 min", not "${work.value}".`)
    return
  }
  const most = MOST_WORK_OF[slug] ?? MOST_WORK
  if (isEasyKind && Number(minutes) > most) {
    addProblem(
      work.line,
      `A ${kind.value} has at most ${most} min of work, and this one has ${minutes}. Make it easier.`,
    )
  }
}

// The fields of a drink that shares its page with other versions of it.
function checkVersion({ fields }, addProblem) {
  if (fields.page && !fields.choice && !fields.flavor) {
    addProblem(
      fields.page.line,
      'A drink with a "page" also needs a "choice" or a "flavor", for its button on that page.',
    )
  }
  for (const [field, values] of [
    ['choice', DRINK_CHOICES],
    ['flavor', FLAVORS],
  ]) {
    if (!fields[field]) {
      continue
    }
    const { value, line } = fields[field]
    if (!fields.page) {
      addProblem(line, `"${field}" needs a "page", such as "page: Latte".`)
    }
    if (!values.includes(value)) {
      addProblem(
        line,
        `"${value}" is not a ${field}. They stand in src/kinds.js: ${values.join(', ')}.`,
      )
    }
  }
}

function checkServeWith({ serveWith }, addProblem) {
  serveWith.forEach(({ slug, line }, index) => {
    if (slug === '') {
      addProblem(line, 'A name under "serve with" is empty. Write one comma between two recipes.')
    } else if (serveWith.findIndex((other) => other.slug === slug) !== index) {
      addProblem(line, `"${slug}" is in "serve with" twice. Keep one.`)
    }
  })
}

// "tried: yes" says that somebody made it from this recipe. No line means not yet.
function checkTried({ fields: { tried } }, addProblem) {
  if (tried?.value && tried.value !== 'yes') {
    addProblem(
      tried.line,
      `Write "tried: yes" when you made it, or remove the line, not "${tried.value}".`,
    )
  }
}

// "bought: yes" says that shops sell it too, so its label can name an allergen that the recipe does not have.
function checkBought({ name, fields: { bought } }, addProblem) {
  if (!bought?.value) {
    return
  }
  if (bought.value !== 'yes') {
    addProblem(
      bought.line,
      `Write "bought: yes" when shops sell it, or remove the line, not "${bought.value}".`,
    )
    return
  }
  if (readFoods(name).unknown.length > 0) {
    addProblem(
      bought.line,
      `The allergy table does not know a bought "${name}". Find out what its label often says, and add its whole name to build/foodAllergens.js.`,
    )
  }
}

function checkSections({ sections, lastLine }, addProblem) {
  for (const title of ['Ingredients', 'Steps']) {
    if (!sections[title]?.length) {
      addProblem(
        lastLine,
        `The recipe has no ${title.toLowerCase()}. Add them under "## ${title}".`,
      )
    }
  }
}

function checkIngredients({ sections, ingredients }, addProblem) {
  ingredients.forEach(({ text, line }, index) => {
    // The ticks on the page find their ingredient by its text.
    if (ingredients.findIndex((other) => other.text === text) !== index) {
      addProblem(line, `"${text}" is in the list twice. Say what each one is for.`)
    }
    if (/[{}]/.test(text)) {
      addProblem(line, 'Curly brackets are only for the steps and the notes. Remove them here.')
    }
    if (/[[\]]/.test(text)) {
      addProblem(line, 'A link to a recipe looks like "2 tbsp [vanilla syrup](vanilla-syrup)".')
    }
    if (/\boptional\b/i.test(text)) {
      addProblem(
        line,
        'Write "(optional)" once, at the end of the line: "1 lime, sliced (optional)".',
      )
    }
  })

  for (const { text, foods, unknown, hasFood, line } of ingredients) {
    if (unknown.length > 0 || !hasFood) {
      const what = unknown.length > 0 ? `"${unknown.join('", "')}"` : 'a food'
      addProblem(
        line,
        `The allergy table does not know ${what} in "${text}". Find out what is in it, and add its whole name to build/foodAllergens.js, also when it has no allergen.`,
      )
    }
    const notListed = findFoodsNotListed(foods)
    if (notListed.length > 0) {
      addProblem(
        line,
        `Nobody said yet if a vegetarian eats "${notListed.join('", "')}". Add it to one of the lists in build/vegetarianFoods.js.`,
      )
    }
  }

  for (const { text, line } of findOptionalsNotInSteps(ingredients, sections.Steps ?? [])) {
    addProblem(
      line,
      `No step says what to do with "${text}". Give it a part of its own that can be skipped, such as "With almonds: put them on top."`,
    )
  }
}

// The amounts in the steps and the notes must fit the ingredients when the servings change.
function checkAmountsInText({ fields, sections, ingredients }, addProblem) {
  const names = ingredients.map(({ text }) => text)
  for (const { text, line } of [...(sections.Steps ?? []), ...(sections.Notes ?? [])]) {
    if (hasBadBrackets(text)) {
      addProblem(line, 'Curly brackets hold one amount, such as {2} or {2 tbsp}.')
    }
    if (!fields.servings) {
      continue
    }
    for (const amount of findGrowingSizes(text)) {
      addProblem(
        line,
        `"${amount}" grows with the servings, but it is the size of one thing or the part of one person. Write its unit in full, such as "350 millilitres" or "100 grams".`,
      )
    }
    for (const { number, words } of findFixedCounts(text, names)) {
      addProblem(
        line,
        `"${words}" does not change with the servings. Write {${number}}, or write the number as a word when it must stay the same.`,
      )
    }
  }
}

export function checkRecipe(parts, addProblem) {
  checkFields(parts, addProblem)
  checkAbout(parts, addProblem)
  checkGroup(parts, addProblem)
  checkTried(parts, addProblem)
  checkWork(parts, addProblem)
  checkSyrupTime(parts, addProblem)
  checkVersion(parts, addProblem)
  checkServeWith(parts, addProblem)
  checkBought(parts, addProblem)
  checkSections(parts, addProblem)
  checkIngredients(parts, addProblem)
  checkAmountsInText(parts, addProblem)
}
