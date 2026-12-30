import { describe, expect, test } from 'vitest'
import { parseRecipe } from './parseRecipe.js'

const SOUP = `# Lentil soup

kind: dish
group: Turkish
about: Ready before the rice
servings: 4
time: 40 min
work: 25 min
tags: soup, quick

## Ingredients

- 250 g red lentils
- 2 onion(s)
- salt

## Steps

1. Fry (5 min): Fry {2} chopped onion(s).
2. Boil it all for 30 min.

## Notes

- Too thick? Add water.
`

const DISH = 'kind: dish\ngroup: Turkish'

// The problems of the soup after one change, as "line: message".
function problemsAfter(from, to) {
  expect(SOUP).toContain(from)
  return parseRecipe(SOUP.replace(from, to)).problems.map(
    ({ line, message }) => `${line}: ${message}`,
  )
}

test('reads a recipe', () => {
  expect(parseRecipe(SOUP)).toEqual({
    problems: [],
    links: [],
    recipe: {
      name: 'Lentil soup',
      also: '',
      kind: 'dish',
      tried: false,
      group: 'Turkish',
      page: '',
      choice: '',
      flavor: '',
      about: 'Ready before the rice',
      servings: 4,
      makes: '',
      bought: false,
      work: '25 min',
      time: '40 min',
      tags: ['soup', 'quick'],
      serveWith: [],
      glass: '',
      size: '',
      ingredients: [
        {
          text: '250 g red lentils',
          slug: '',
          linkName: '',
          optional: false,
          allergens: [{ id: 'wheat', level: 'trace', source: 'red lentils' }],
        },
        { text: '2 onion(s)', slug: '', linkName: '', optional: false, allergens: [] },
        { text: 'salt', slug: '', linkName: '', optional: false, allergens: [] },
      ],
      steps: [
        { name: 'Fry', time: '5 min', text: 'Fry {2} chopped onion(s).' },
        { name: '', time: '', text: 'Boil it all for 30 min.' },
      ],
      notes: [{ text: 'Too thick? Add water.', allergens: [] }],
    },
  })
})

test('reads "tried: yes"', () => {
  const { recipe, problems } = parseRecipe(SOUP.replace('kind: dish', 'kind: dish\ntried: yes'))
  expect(problems).toEqual([])
  expect(recipe.tried).toBe(true)
})

test.each(['no', 'Yes', 'true'])('"tried: %s" stops the build', (value) => {
  expect(problemsAfter('kind: dish', `kind: dish\ntried: ${value}`)).toEqual([
    `4: Write "tried: yes" when you made it, or remove the line, not "${value}".`,
  ])
})

test('reads a file from Windows, with a mark at the start', () => {
  expect(parseRecipe(`\uFEFF${SOUP.replaceAll('\n', '\r\n')}`)).toEqual(parseRecipe(SOUP))
})

test('reads the extra fields of a drink', () => {
  const text = SOUP.replace(
    DISH,
    'kind: drink\ngroup: Coffee\npage: Latte\nchoice: Iced\nflavor: Vanilla\nglass: tall glass\nsize: 400 ml',
  )
  const { recipe, problems } = parseRecipe(text)
  expect(problems).toEqual([])
  expect(recipe).toMatchObject({
    kind: 'drink',
    group: 'Coffee',
    page: 'Latte',
    choice: 'Iced',
    flavor: 'Vanilla',
    glass: 'tall glass',
    size: '400 ml',
  })
})

describe('a syrup or sauce that shops sell too', () => {
  const withName = (name, bought) =>
    parseRecipe(SOUP.replace('Lentil soup', name).replace('time:', `bought: ${bought}\ntime:`))

  test('says "bought: yes"', () => {
    const { recipe, problems } = withName('Caramel sauce', 'yes')
    expect(problems).toEqual([])
    expect(recipe.bought).toBe(true)
  })

  test.each([
    ['Caramel sauce', 'no', 'Write "bought: yes" when shops sell it'],
    ['Pistachio syrup', 'yes', 'The allergy table does not know a bought "Pistachio syrup".'],
  ])('%s with "bought: %s" stops the build', (name, bought, message) => {
    expect(withName(name, bought).problems).toEqual([
      { line: 7, message: expect.stringContaining(message) },
    ])
  })
})

test('reads a second name', () => {
  const { recipe, problems } = parseRecipe(SOUP.replace('kind:', 'also: Mercimek çorbası\nkind:'))
  expect(problems).toEqual([])
  expect(recipe.also).toBe('Mercimek çorbası')
})

test('reads an ingredient that has a recipe of its own', () => {
  const text = SOUP.replace('- salt', '- 2 tbsp [chili oil](chili-oil), warm')
  const { recipe, problems, links } = parseRecipe(text)
  expect(problems).toEqual([])
  expect(recipe.ingredients[2]).toEqual({
    text: '2 tbsp chili oil, warm',
    slug: 'chili-oil',
    linkName: 'chili oil',
    optional: false,
    allergens: [],
  })
  expect(links).toEqual([{ slug: 'chili-oil', line: 15 }])
})

describe('an ingredient that can be left out', () => {
  const withOptional = (ingredients, step) =>
    parseRecipe(
      SOUP.replace('- 250 g red lentils', ingredients).replace('Boil it all for 30 min.', step),
    )

  test('is optional, and the word is not a part of its name', () => {
    const { recipe, problems } = withOptional(
      '- fresh mint (optional)\n- 250 g red lentils',
      'Boil it all. With mint: tear it over the soup.',
    )
    expect(problems).toEqual([])
    expect(recipe.ingredients).toContainEqual({
      text: 'fresh mint',
      slug: '',
      linkName: '',
      optional: true,
      allergens: [],
    })
  })

  test('stands at the end of the list, and the rest keeps its order', () => {
    const { recipe } = withOptional(
      '- fresh mint (optional)\n- 250 g red lentils\n- 2 tbsp cream (optional)',
      'Boil it all. With mint or cream: put it on top.',
    )
    expect(recipe.ingredients.map(({ text }) => text)).toEqual([
      '250 g red lentils',
      '2 onion(s)',
      'salt',
      'fresh mint',
      '2 tbsp cream',
    ])
  })

  test('can have a recipe of its own', () => {
    const { recipe, problems } = withOptional(
      '- 2 tbsp [chili oil](chili-oil) (optional)',
      'Boil it all. With chili oil: pour 2 tbsp over it.',
    )
    expect(problems).toEqual([])
    expect(recipe.ingredients.at(-1)).toEqual({
      text: '2 tbsp chili oil',
      slug: 'chili-oil',
      linkName: 'chili oil',
      optional: true,
      allergens: [],
    })
  })

  test('needs a part of a step that can be skipped', () => {
    const { problems } = withOptional('- fresh mint (optional)', 'Boil it all with the mint.')
    expect(problems).toEqual([
      {
        line: 13,
        message:
          'No step says what to do with "fresh mint". Give it a part of its own that can be skipped, such as "With almonds: put them on top."',
      },
    ])
  })

  test.each(['mint (optional), torn', 'optional: mint', 'mint (Optional)', 'mint, optional'])(
    'has the word at the end of the line, not as in "%s"',
    (ingredient) => {
      expect(problemsAfter('- salt', `- ${ingredient}`)).toEqual([
        '15: Write "(optional)" once, at the end of the line: "1 lime, sliced (optional)".',
      ])
    },
  )
})

test.each(['breakfast', 'dessert'])('takes the kind "%s", with no group', (kind) => {
  expect(problemsAfter(DISH, `kind: ${kind}`)).toEqual([])
})

test('reads the dishes that go with it', () => {
  const text = SOUP.replace('tags:', 'serve with: rice-pilaf, green-salad\ntags:')
  const { recipe, problems, links } = parseRecipe(text)
  expect(problems).toEqual([])
  expect(recipe.serveWith).toEqual(['rice-pilaf', 'green-salad'])
  expect(links).toEqual([
    { slug: 'rice-pilaf', line: 9 },
    { slug: 'green-salad', line: 9 },
  ])
})

test('an empty place between the dishes that go with it', () => {
  expect(problemsAfter('tags: soup, quick', 'serve with: rice-pilaf,')).toEqual([
    '9: A name under "serve with" is empty. Write one comma between two recipes.',
  ])
})

describe('a mistake gets its line and what to do', () => {
  test.each([
    ['# Lentil soup', 'Lentil soup', '1: The first line is the name, such as "# Pancakes".'],
    [
      'kind: dish',
      'kind: food',
      '3: "food" is not a kind. The kinds are: breakfast, dish, dessert, drink.',
    ],
    [
      DISH,
      '',
      '1: The recipe has no kind. Add "kind: dish" under the name. The kinds are: breakfast, dish, dessert, drink.',
    ],
    [DISH, 'kind: drink', '3: A drink needs a group, such as "group: Coffee".'],
    [DISH, 'kind: drink\ngroup: Smoothies', '4: A drink needs a group'],
    [DISH, 'kind: dish', '3: A dish needs a group, such as "group: Turkish".'],
    [
      DISH,
      'kind: dish\ngroup: Thai',
      '4: A dish needs a group, such as "group: Turkish". The groups are: Turkish, Italian, Greek and Middle Eastern, Indian, Asian, Mexican, American, Northern European.',
    ],
    [DISH, 'kind: dish\ngroup: Coffee', '4: A dish needs a group'],
    [DISH, 'kind: drink\ngroup: Turkish', '4: A drink needs a group'],
    [DISH, 'kind: breakfast\ngroup: Turkish', '4: "group" is only for a dish or a drink.'],
    [DISH, 'kind: dessert\ngroup: Treats', '4: "group" is only for a dish or a drink.'],
    [DISH, 'kind: drink\ngroup: Coffee\npage: Latte', '5: A drink with a "page" also needs'],
    [DISH, 'kind: drink\ngroup: Coffee\nchoice: Iced', '5: "choice" needs a "page"'],
    [
      DISH,
      'kind: drink\ngroup: Coffee\npage: Latte\nflavor: Vanila',
      '6: "Vanila" is not a flavor. They stand in src/kinds.js: Plain, Brown sugar,',
    ],
    ['time: 40 min', 'page: Soups', '7: "page" is only for a drink.'],
    ['- salt', '- 1 tsp [chili oil]', '15: A link to a recipe looks like'],
    ['time: 40 min', 'tme: 40 min', '7: "tme" is not a field.'],
    ['time: 40 min', 'time:', '7: "time" is empty.'],
    ['time: 40 min', 'servings: 5', '7: "servings" is in the file twice.'],
    ['time: 40 min', 'glass: tall', '7: "glass" is only for a drink.'],
    ['time: 40 min', 'makes: 1 pot', '7: Keep "servings" or "makes", not both.'],
    ['servings: 4', '', '1: Add "servings: 4", or "makes: 1 loaf"'],
    ['servings: 4', 'servings: 4-5', '6: Servings is a whole number from 1 to 100, not "4-5".'],
    ['servings: 4', 'servings: 0', '6: Servings is a whole number from 1 to 100, not "0".'],
    ['soup, quick', 'soup, , quick', '9: A tag is empty.'],
    ['## Steps', '## Stepz', '17: "Stepz" is not a part of a recipe.'],
    ['## Notes', '## Steps', '22: "Steps" is in the file twice.'],
    ['- salt', 'salt', '15: A line under "Ingredients" starts with "- ": "salt"'],
    ['- salt', '- 2 onion(s)', '15: "2 onion(s)" is in the list twice.'],
    ['- salt', '- {1} egg', '15: Curly brackets are only for the steps and the notes.'],
    ['- salt', '- ½ tsp salt', '15: Write a fraction with a slash, such as 1/2'],
    ['2. Boil', '3. Boil', '20: This is step 2, but the number says 3.'],
    ['2. Boil', 'Boil', '20: A step is one line that starts with its number'],
    ['Fry {2} chopped', 'Fry {two} chopped', '19: Curly brackets hold one amount'],
    ['Fry {2} chopped', 'Fry 2 chopped', '19: "2 chopped onions" does not change'],
  ])('%s -> %s', (from, to, expected) => {
    expect(problemsAfter(from, to).join('\n')).toContain(expected)
  })

  test('a file with no ingredients and steps', () => {
    const messages = parseRecipe(
      '# Tea\n\nkind: dish\ngroup: Turkish\nservings: 1\nwork: 5 min\n',
    ).problems
    expect(messages).toEqual([
      { line: 6, message: 'The recipe has no ingredients. Add them under "## Ingredients".' },
      { line: 6, message: 'The recipe has no steps. Add them under "## Steps".' },
    ])
  })

  test('an empty file', () => {
    expect(parseRecipe('').problems.map(({ line }) => line)).toEqual([1, 1, 1, 1, 1])
  })
})

test.each([
  ['Creamy and without milk', 'without'],
  ['Gluten-free and quick', 'free'],
  ['Safe for all', 'Safe'],
  ['Soft, with no eggs', 'no eggs'],
])('"%s" stops the build: a recipe never says what it is free of', (about, claim) => {
  expect(problemsAfter('about: Ready before the rice', `about: ${about}`)).toEqual([
    expect.stringContaining(`5: Never say what a recipe is free of ("${claim}").`),
  ])
})

test('"no oven" says how it is made, so it is fine', () => {
  expect(problemsAfter('about: Ready before the rice', 'about: Cold, with no oven')).toEqual([])
})

test.each([
  ['~20 min', ['7: The time of a syrup is one number, such as "20 min" or "16 h", not "~20 min".']],
  ['20 min', []],
  ['16 h', []],
])('a syrup with the time "%s"', (time, problems) => {
  const syrup = SOUP.replace(DISH, 'kind: drink\ngroup: Syrups and sauces')
    .replace('work: 25 min\n', '')
    .replace('time: 40 min', `time: ${time}`)
  expect(parseRecipe(syrup).problems.map(({ line, message }) => `${line}: ${message}`)).toEqual(
    problems,
  )
})

describe('the work with the hands', () => {
  const problemsOf = (text, slug) =>
    parseRecipe(text, slug).problems.map(({ line, message }) => `${line}: ${message}`)
  const withWork = (work) => SOUP.replace('work: 25 min', work)

  test('a dish with none stops the build', () => {
    expect(problemsOf(withWork(''))).toEqual([
      expect.stringContaining('3: A dish says how long the hands are busy. Add "work: 25 min"'),
    ])
  })

  test('30 minutes is fine, 31 is too much', () => {
    expect(problemsOf(withWork('work: 30 min'))).toEqual([])
    expect(problemsOf(withWork('work: 31 min'))).toEqual([
      '8: A dish has at most 30 min of work, and this one has 31. Make it easier.',
    ])
  })

  test('a breakfast has the same rules', () => {
    const breakfast = (work) => withWork(work).replace(DISH, 'kind: breakfast')
    expect(problemsOf(breakfast(''))).toEqual([
      expect.stringContaining('3: A breakfast says how long the hands are busy.'),
    ])
    expect(problemsOf(breakfast('work: 30 min'))).toEqual([])
    expect(problemsOf(breakfast('work: 31 min'))).toEqual([
      '7: A breakfast has at most 30 min of work, and this one has 31. Make it easier.',
    ])
  })

  test('only the white beans may take 35 minutes', () => {
    const beans = 'slow-cooked-white-beans-with-beef'
    expect(problemsOf(withWork('work: 35 min'), beans)).toEqual([])
    expect(problemsOf(withWork('work: 36 min'), beans)).toHaveLength(1)
    expect(problemsOf(withWork('work: 35 min'), 'lentil-soup')).toHaveLength(1)
  })

  test.each(['1 h', '~25 min', '20-25 min', '25'])('"%s" is not a number of minutes', (work) => {
    expect(problemsOf(withWork(`work: ${work}`))).toEqual([
      `8: Work is one number of minutes, such as "25 min", not "${work}".`,
    ])
  })

  test('a drink needs none', () => {
    const drink = withWork('').replace(DISH, 'kind: drink\ngroup: Coffee')
    expect(problemsOf(drink)).toEqual([])
  })
})

describe('a number in a step', () => {
  test('is fine when it counts something that is weighed, or when it is a word', () => {
    expect(problemsAfter('Boil it all for 30 min.', 'Done when 3 lentils are soft.')).toEqual([])
    expect(problemsAfter('Boil it all for 30 min.', 'Keep two onion rings for later.')).toEqual([])
    expect(problemsAfter('Boil it all for 30 min.', 'After 30 min onions are soft.')).toEqual([])
  })

  test.each([
    ['Take {1} mug(s) of about 350 ml.', '350 ml'],
    ['Use bowls of clay, of about 250 ml.', '250 ml'],
    ['A tin of tomatoes (400 g) is better.', '400 g'],
    ['One tube of paste is about 140 g.', '140 g'],
    ['Boil only 100 g pasta for each person.', '100 g'],
  ])('"%s" stops the build: the size would grow with the servings', (step, amount) => {
    expect(problemsAfter('Boil it all for 30 min.', step)).toEqual([
      expect.stringContaining(`"${amount}" grows with the servings`),
    ])
  })

  test.each([
    'Take {1} mug(s) of about 350 millilitres.',
    'Rub the dish with 1 tsp butter.',
    'Put a little of the 200 g cheddar on each of them.',
    'Pour it in the pan. Add 400 ml milk, and stir each time.',
  ])('"%s" is fine', (step) => {
    expect(problemsAfter('Boil it all for 30 min.', step)).toEqual([])
  })

  test('may stay fixed in a recipe with no servings', () => {
    const text = SOUP.replace('servings: 4', 'makes: 1 pot').replace('{2}', '2')
    expect(parseRecipe(text).problems).toEqual([])
  })
})
