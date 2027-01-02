// Reads all recipe files of a folder, and checks what one file alone can not show: links to other recipes,
// drinks that share a page, and pictures.

import fs from 'node:fs'
import path from 'node:path'
import { findPageProblems } from './drinkPages.js'
import { findCircle, withLinkedAllergens } from './linkedAllergens.js'
import { withOptionalAllergens } from './optionalSteps.js'
import { parseRecipe } from './parseRecipe.js'
import { findFoodsOnlyInSteps } from './stepFoods.js'
import { withVegetarian } from './vegetarian.js'

// The name of a recipe in its address: "lentil-soup.md" is "lentil-soup".
function slugOf(file) {
  return file.replace(/\.md$/, '')
}

// The other direction of "serve with": the recipes that name this one, without those it names itself.
function findGoesWith({ slug, serveWith }, recipes) {
  return recipes
    .filter((other) => other.serveWith.includes(slug) && !serveWith.includes(other.slug))
    .map((other) => other.slug)
}

// A link must lead to another recipe that is there. `slugs` are those of all files.
function findLinkProblems(links, ownSlug, slugs) {
  const problems = []
  for (const { slug, line } of links) {
    if (!slugs.includes(slug)) {
      problems.push({
        line,
        message: `There is no recipe "${slug}". A link holds the name of its file, without ".md".`,
      })
    }
    if (slug === ownSlug) {
      problems.push({
        line,
        message: `"${slug}" is this recipe itself. Name another one, or remove it.`,
      })
    }
  }
  return problems
}

function findCircleProblems(recipes) {
  return recipes.flatMap((recipe) => {
    const circle = findCircle(recipe, recipes)
    // A recipe that only leads to a circle is not the one to fix.
    if (!circle || circle[0] !== circle.at(-1)) {
      return []
    }
    return [`recipes/${recipe.slug}.md - Its links go in a circle: ${circle.join(', ')}.`]
  })
}

function findPictureProblems(folder, recipes) {
  return fs.readdirSync(path.join(folder, 'pictures')).flatMap((picture) => {
    if (!recipes.some(({ slug }) => `${slug}.webp` === picture)) {
      return [
        `recipes/pictures/${picture} - No recipe has this name. A picture has the name of its recipe and ends in .webp.`,
      ]
    }
    // Without it, the tile loads the large picture.
    if (!fs.existsSync(path.join(folder, 'pictures-small', picture))) {
      return [
        `recipes/pictures/${picture} - Its small one is missing. Put the same picture at 560 pixels in recipes/pictures-small/, with the same name.`,
      ]
    }
    return []
  })
}

// A food that is only in a step is not in the ingredients, so its allergens would give no warning.
function findStepProblems(recipes) {
  return recipes.flatMap((recipe) =>
    findFoodsOnlyInSteps(recipe).map(
      ({ step, food }) =>
        `recipes/${recipe.slug}.md - Step ${step} names "${food}", and the ingredients do not have it, so its allergens give no warning. Add it there, such as "- ${food}, to serve (optional)". When it is no food here, add it to the list in build/stepFoods.js.`,
    ),
  )
}

function stopAt(problems) {
  if (problems.length > 0) {
    throw new Error(`Fix the recipes first:\n\n${problems.join('\n')}\n`)
  }
}

// Reads all recipes, or throws one error with every mistake: "recipes/soup.md:12 - what is wrong".
export function readRecipes(folder) {
  const problems = []
  const files = fs
    .readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
  const slugs = files.map(slugOf)

  const recipes = files.map((file) => {
    const ownSlug = slugOf(file)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*\.md$/.test(file)) {
      problems.push(
        `recipes/${file}:1 - The file name is the address: use a-z, 0-9 and "-", such as lentil-soup.md.`,
      )
    }
    const fileText = fs.readFileSync(path.join(folder, file), 'utf8')
    const { recipe, problems: problemsInFile, links } = parseRecipe(fileText, ownSlug)
    for (const { line, message } of problemsInFile) {
      problems.push(`recipes/${file}:${line} - ${message}`)
    }
    for (const { line, message } of findLinkProblems(links, ownSlug, slugs)) {
      problems.push(`recipes/${file}:${line} - ${message}`)
    }
    return { slug: ownSlug, ...recipe }
  })

  stopAt([
    ...problems,
    ...findPageProblems(recipes),
    ...findCircleProblems(recipes),
    ...findPictureProblems(folder, recipes),
  ])

  // Only with good links: an ingredient takes over what is in the recipe that it links to.
  const withAllergens = recipes.map((recipe) =>
    withLinkedAllergens(withVegetarian(recipe, recipes), recipes),
  )
  stopAt(findStepProblems(withAllergens))

  return withAllergens
    .map((recipe) => ({
      ...recipe,
      steps: withOptionalAllergens(recipe),
      goesWith: findGoesWith(recipe, recipes),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
}
