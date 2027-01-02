import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { scaleText } from '../src/amounts/amounts.js'
import { readRecipes } from './readRecipes.js'

const LATTE = `# Vanilla latte

kind: drink
group: Coffee
servings: 1

## Ingredients

- 1 tbsp [vanilla syrup](vanilla-syrup)

## Steps

1. Stir it.
`
const SYRUP = LATTE.replace('Vanilla latte', 'Vanilla syrup').replace(/\[.*/, 'sugar')

let folder

beforeEach(() => {
  folder = fs.mkdtempSync(path.join(os.tmpdir(), 'recipes-'))
  fs.mkdirSync(path.join(folder, 'pictures'))
  fs.mkdirSync(path.join(folder, 'pictures-small'))
})

afterEach(() => {
  fs.rmSync(folder, { recursive: true })
})

function writeRecipe(file, text) {
  fs.writeFileSync(path.join(folder, file), text)
}

test('every recipe in the book is valid', () => {
  expect(readRecipes('recipes').length).toBeGreaterThan(0)
})

test('the example in the docs is a valid recipe', () => {
  const [, example] = fs
    .readFileSync('docs/add-a-recipe.md', 'utf8')
    .match(/```\r?\n(# Lentil soup[^]*?)```/)
  writeRecipe('lentil-soup.md', example)
  expect(readRecipes(folder)).toHaveLength(1)
})

// Else a recipe that gets another name loses its place or its rule without a word.
test('each recipe that the code names is in the book', () => {
  const slugs = readRecipes('recipes').map(({ slug }) => slug)
  for (const file of ['noteFoods.js', 'stepFoods.js']) {
    const named = fs
      .readFileSync(`build/${file}`, 'utf8')
      .matchAll(/^ {2}'?([a-z]+(?:-[a-z]+)*)'?: \[/gm)
    expect(slugs).toEqual(expect.arrayContaining([...named].map(([, slug]) => slug)))
  }
  expect(slugs).toContain('slow-cooked-white-beans-with-beef')
})

// Else the whole batch for 12 goes in the dish of 6.
test.each([
  ['apple-crumble', 6, 'One dish takes six servings'],
  ['oven-chicken-doner', 4, 'One tin takes four servings'],
])('the steps of "%s" say what one dish or tin takes', (slug, written, words) => {
  const { servings, steps } = readRecipes('recipes').find((recipe) => recipe.slug === slug)
  expect(servings).toBe(written)
  const step = steps.map(({ text }) =>
    scaleText(text, 3)
      .map((piece) => piece.text)
      .join(''),
  )
  expect(step.find((text) => text.includes(words))).toMatch(
    /For more, divide .* between two or more/,
  )
})

// The page must show the same size for 1 and for 12 servings.
test.each([
  ['chocolate-mug-cake', 'of about 350 millilitres'],
  ['chocolate-baked-oats', 'of about 350 millilitres'],
  ['turkish-rice-pudding', 'bowls of clay or porcelain for the oven, of about 250 millilitres'],
  ['apple-crumble', 'an oven dish of about 2.5 litres'],
  ['oven-chicken-doner', 'a loaf tin of about 1.5 litres'],
  ['shredded-beef-ragu', '100 grams of pasta for each person'],
  ['pink-vodka-pasta', 'tomato paste is about 140 grams'],
  ['tomato-and-pepper-eggs', 'chopped tomatoes (one is 400 grams)'],
])('a size in "%s" stays the same with the servings', (slug, size) => {
  const { steps, notes } = readRecipes('recipes').find((recipe) => recipe.slug === slug)
  const line = [...steps, ...notes].map(({ text }) => text).find((text) => text.includes(size))
  for (const factor of [1 / 6, 1, 12]) {
    const shown = scaleText(line ?? '', factor).map(({ text }) => text)
    expect(shown.join('')).toContain(size)
  }
})

test('a link finds the recipe with that file name', () => {
  writeRecipe('vanilla-latte.md', LATTE)
  writeRecipe('vanilla-syrup.md', SYRUP)
  const [latte, syrup] = readRecipes(folder)
  expect(latte.ingredients[0].slug).toBe(syrup.slug)
})

test('a link to a recipe that is not there gets its line', () => {
  writeRecipe('vanilla-latte.md', LATTE)
  expect(() => readRecipes(folder)).toThrow(
    'recipes/vanilla-latte.md:9 - There is no recipe "vanilla-syrup".',
  )
})

describe('a food that only a step names', () => {
  const soup = (ingredients, step) =>
    writeRecipe(
      'soup.md',
      `# Soup\n\nkind: dessert\nservings: 2\n\n## Ingredients\n\n${ingredients}\n\n## Steps\n\n1. Boil it.\n2. ${step}\n`,
    )

  test('stops the build, with its step and its name', () => {
    soup('- 1 onion', 'Serve: Eat it with a lot of bread.')
    expect(() => readRecipes(folder)).toThrow('recipes/soup.md - Step 2 names "bread"')
  })

  test('is fine when the list has it, also as optional', () => {
    soup('- 1 onion\n- bread, to dip (optional)', 'Serve: Eat it hot. With bread: dip it in.')
    expect(readRecipes(folder)).toHaveLength(1)
  })

  test('"oil" is the sunflower oil of the list, and with no oil in the list it stops', () => {
    soup('- 1 tbsp sunflower oil', 'Heat 1 tbsp oil.')
    expect(readRecipes(folder)).toHaveLength(1)
    soup('- 1 onion', 'Heat 1 tbsp oil.')
    expect(() => readRecipes(folder)).toThrow('Step 2 names "oil"')
  })

  test('is fine when a linked recipe has the same allergen', () => {
    writeRecipe('vanilla-latte.md', LATTE.replace('Stir it.', 'Stir it, and taste the milk.'))
    writeRecipe('vanilla-syrup.md', SYRUP.replace('sugar', 'milk'))
    expect(readRecipes(folder)).toHaveLength(2)
  })
})

test('a recipe can have a picture with its name', () => {
  writeRecipe('vanilla-syrup.md', SYRUP)
  fs.writeFileSync(path.join(folder, 'pictures', 'vanilla-syrup.webp'), '')
  fs.writeFileSync(path.join(folder, 'pictures-small', 'vanilla-syrup.webp'), '')
  expect(readRecipes(folder)).toHaveLength(1)
})

describe('dishes that are served together', () => {
  function writeDish(slug, serveWith) {
    const line = serveWith ? `\nserve with: ${serveWith}` : ''
    writeRecipe(
      `${slug}.md`,
      `# ${slug}\n\nkind: dish\ngroup: Turkish\nservings: 4${line}\nwork: 10 min\n\n## Ingredients\n\n- salt\n\n## Steps\n\n1. Cook it.\n`,
    )
  }

  function readPairs() {
    return readRecipes(folder).map(({ slug, serveWith, goesWith }) => ({
      slug,
      serveWith,
      goesWith,
    }))
  }

  test('the second one points back by itself, to each dish that names it', () => {
    writeDish('beans', 'rice, salad')
    writeDish('rice')
    writeDish('salad')
    writeDish('stew', 'rice')
    expect(readPairs()).toEqual([
      { slug: 'beans', serveWith: ['rice', 'salad'], goesWith: [] },
      { slug: 'rice', serveWith: [], goesWith: ['beans', 'stew'] },
      { slug: 'salad', serveWith: [], goesWith: ['beans'] },
      { slug: 'stew', serveWith: ['rice'], goesWith: [] },
    ])
  })

  test('two that name each other show each other once', () => {
    writeDish('beans', 'rice')
    writeDish('rice', 'beans')
    expect(readPairs()).toEqual([
      { slug: 'beans', serveWith: ['rice'], goesWith: [] },
      { slug: 'rice', serveWith: ['beans'], goesWith: [] },
    ])
  })

  test.each([
    ['a dish that is not there', 'rice', 'There is no recipe "rice".'],
    ['the dish itself', 'beans', '"beans" is this recipe itself.'],
  ])('%s gets its line', (_, serveWith, message) => {
    writeDish('beans', serveWith)
    expect(() => readRecipes(folder)).toThrow(`recipes/beans.md:6 - ${message}`)
  })

  test('the same dish twice gets one message', () => {
    writeDish('beans', 'rice, rice')
    writeDish('rice')
    expect(() => readRecipes(folder)).toThrow(
      'Fix the recipes first:\n\nrecipes/beans.md:6 - "rice" is in "serve with" twice. Keep one.\n',
    )
  })
})

describe('versions of a drink on one page', () => {
  function writeVersion(slug, fields) {
    const lines = ['group: Coffee', ...fields].join('\n')
    writeRecipe(`${slug}.md`, SYRUP.replace('Vanilla syrup', slug).replace('group: Coffee', lines))
  }

  test('hot and iced, each plain and with vanilla, fit together', () => {
    writeVersion('latte', ['page: Latte', 'choice: Hot', 'flavor: Plain'])
    writeVersion('vanilla-latte', ['page: Latte', 'choice: Hot', 'flavor: Vanilla'])
    writeVersion('iced-latte', ['page: Latte', 'choice: Iced', 'flavor: Plain'])
    writeVersion('iced-vanilla-latte', ['page: Latte', 'choice: Iced', 'flavor: Vanilla'])
    expect(readRecipes(folder)).toHaveLength(4)
  })

  test.each([
    [
      'the same button twice',
      ['page: Latte', 'choice: Hot'],
      ['page: Latte', 'choice: Hot'],
      'recipes/b.md - a.md is already "Hot" on the page "Latte".',
    ],
    [
      'a page with one version, such as after a typing mistake',
      ['page: Latte', 'choice: Hot'],
      ['page: Late', 'choice: Iced'],
      'recipes/a.md - It is the only recipe with "page: Latte".',
    ],
    [
      'a version with no flavor next to one with a flavor',
      ['page: Latte', 'choice: Hot', 'flavor: Vanilla'],
      ['page: Latte', 'choice: Iced'],
      'recipes/b.md - Other recipes on the page "Latte" have a "flavor".',
    ],
    [
      'a button that leads nowhere',
      ['page: Latte', 'choice: Hot', 'flavor: Vanilla'],
      ['page: Latte', 'choice: Iced', 'flavor: Plain'],
      'recipes/a.md - The page "Latte" has no recipe for "Hot, Plain".',
    ],
  ])('%s stops the build', (_, first, second, message) => {
    writeVersion('a', first)
    writeVersion('b', second)
    expect(() => readRecipes(folder)).toThrow(message)
  })

  test('two groups on one page, and a recipe with the name of the page', () => {
    writeVersion('a', ['page: Latte', 'choice: Hot'])
    writeRecipe('b.md', SYRUP.replace('group: Coffee', 'group: Treats\npage: Latte\nchoice: Iced'))
    writeVersion('Latte', [])
    expect(() => readRecipes(folder)).toThrow(/The page "Latte" is in the group "Coffee"/)
    expect(() => readRecipes(folder)).toThrow(/Its name is also the page of a\.md/)
  })
})

// Else a tile shows the old photo, or loads the large one.
// By name only: whether both show the same photo, a person must see.
test('each picture has its small one for the tiles', () => {
  expect(fs.readdirSync('recipes/pictures-small')).toEqual(fs.readdirSync('recipes/pictures'))
})

test('a file name that cannot be an address, and a picture with no recipe', () => {
  writeRecipe('Vanilla Syrup.md', SYRUP)
  fs.writeFileSync(path.join(folder, 'pictures', 'soup.webp'), '')
  expect(() => readRecipes(folder)).toThrow(/Vanilla Syrup\.md:1[^]*soup\.webp - No recipe/)
})

test('a picture with no small one stops the build', () => {
  writeRecipe('vanilla-syrup.md', SYRUP)
  fs.writeFileSync(path.join(folder, 'pictures', 'vanilla-syrup.webp'), '')
  expect(() => readRecipes(folder)).toThrow(
    'recipes/pictures/vanilla-syrup.webp - Its small one is missing.',
  )
})

test('a recipe takes over the allergens of the recipe that it links to', () => {
  writeRecipe('vanilla-latte.md', LATTE)
  writeRecipe('vanilla-syrup.md', SYRUP.replace('sugar', 'cream\n- 100 g dark chocolate'))
  const [latte] = readRecipes(folder)
  expect(latte.ingredients[0].allergens).toContainEqual({
    id: 'milk',
    level: 'has',
    source: 'vanilla syrup',
  })
  expect(latte.ingredients[0].allergens).toContainEqual({
    id: 'almonds',
    level: 'trace',
    source: 'dark chocolate in the vanilla syrup',
  })
})

test('links that go in a circle stop the build', () => {
  writeRecipe('vanilla-latte.md', LATTE)
  writeRecipe(
    'vanilla-syrup.md',
    LATTE.replace('[vanilla syrup](vanilla-syrup)', '[latte](vanilla-latte)'),
  )
  expect(() => readRecipes(folder)).toThrow('Its links go in a circle')
})
