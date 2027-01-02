// Checks the drinks that share a page. Its versions must fit together: each button leads to exactly one recipe.
// Each check gets the `page` with its `versions`, and calls addProblem(recipe, message) for what is wrong.

import { DRINK_CHOICES, FLAVORS } from '../src/kinds.js'

// The buttons of a version in words: "Iced, Vanilla".
const buttonsOf = ({ choice, flavor }) => [choice, flavor].filter(Boolean).join(', ')

function checkPageName({ page, versions, recipes }, addProblem) {
  const [first] = versions
  if (versions.length === 1) {
    addProblem(
      first,
      `It is the only recipe with "page: ${page}". Check the name, or remove the line.`,
    )
  }
  const other = recipes.find((recipe) => recipe.page === '' && recipe.name === page)
  if (other) {
    addProblem(
      other,
      `Its name is also the page of ${first.slug}.md. Add "page: ${page}", or rename it.`,
    )
  }
}

function checkEachVersion({ page, versions }, addProblem) {
  const [first] = versions
  versions.forEach((version, index) => {
    if (version.group !== first.group) {
      addProblem(
        version,
        `The page "${page}" is in the group "${first.group}" in ${first.slug}.md.`,
      )
    }
    const same = versions
      .slice(0, index)
      .find((earlier) => buttonsOf(earlier) === buttonsOf(version))
    if (same) {
      addProblem(
        version,
        `${same.slug}.md is already "${buttonsOf(version)}" on the page "${page}".`,
      )
    }
  })
}

// The fields that some versions have and others do not.
function findUnevenFields(versions) {
  return ['choice', 'flavor'].filter((field) => {
    const count = versions.filter((version) => version[field] !== '').length
    return count > 0 && count < versions.length
  })
}

// Each choice comes in each flavor of the page. Else a button has no recipe to open.
function checkEachButton({ page, versions }, addProblem) {
  const [first] = versions
  const choices = DRINK_CHOICES.filter((choice) => versions.some((each) => each.choice === choice))
  const flavors = FLAVORS.filter((flavor) => versions.some((each) => each.flavor === flavor))
  for (const choice of choices) {
    for (const flavor of flavors) {
      if (!versions.some((each) => each.choice === choice && each.flavor === flavor)) {
        addProblem(first, `The page "${page}" has no recipe for "${choice}, ${flavor}". Add one.`)
      }
    }
  }
}

// Returns a text for each mistake, such as "recipes/iced-latte.md - what is wrong".
export function findPageProblems(recipes) {
  const problems = []
  const addProblem = ({ slug }, message) => problems.push(`recipes/${slug}.md - ${message}`)
  const pages = Object.groupBy(
    recipes.filter(({ page }) => page !== ''),
    ({ page }) => page,
  )

  for (const [page, versions] of Object.entries(pages)) {
    checkPageName({ page, versions, recipes }, addProblem)
    checkEachVersion({ page, versions }, addProblem)

    const uneven = findUnevenFields(versions)
    for (const field of uneven) {
      const without = versions.find((version) => version[field] === '')
      addProblem(
        without,
        `Other recipes on the page "${page}" have a "${field}". Add one here too.`,
      )
    }
    if (uneven.length === 0) {
      checkEachButton({ page, versions }, addProblem)
    }
  }
  return problems
}
