import { expect, test } from 'vitest'
import { makePages } from './pageHead.js'

const BUILT_PAGE = `<head>
<meta
  name="description"
  content="Easy food."
/>
<title>Chef Sloth</title>
</head>`

const { listPage, notFoundPage, shoppingPage, sendPage, recipePage } = makePages(BUILT_PAGE)

test('a recipe has its own title, line, address and photo, with whole addresses', () => {
  const page = recipePage(
    { slug: 'bbq-ribs', name: 'BBQ ribs', about: 'Soft in foil' },
    'assets/bbq-ribs-123.webp',
  )
  expect(page).toContain('<title>BBQ ribs - Chef Sloth</title>')
  expect(page).toContain('<meta name="description" content="Soft in foil" />')
  expect(page).toContain('<meta property="og:title" content="BBQ ribs" />')
  expect(page).toContain('<meta property="og:description" content="Soft in foil" />')
  expect(page).toContain('<link rel="canonical" href="https://alp.isik.no/chef-sloth/bbq-ribs/" />')
  expect(page).toContain(
    '<meta property="og:image" content="https://alp.isik.no/chef-sloth/assets/bbq-ribs-123.webp" />',
  )
  expect(page).not.toContain('Easy food.')
})

test('a recipe with no photo and no line has the icon and the line of the app', () => {
  const page = recipePage({ slug: 'soup', name: 'Soup', about: '' }, undefined)
  expect(page).toContain('content="https://alp.isik.no/chef-sloth/icon-512.png"')
  expect(page).toContain('<meta property="og:description" content="Easy food." />')
})

test('a sign of HTML in a name stays text', () => {
  const page = recipePage({ slug: 'mac', name: 'Mac & "cheese" <$&>', about: 'Good' }, undefined)
  expect(page).toContain('content="Mac &amp; &quot;cheese&quot; &lt;$&amp;&gt;"')
})

test('the list has its own address, and the page for a wrong address has none', () => {
  expect(listPage).toContain('<link rel="canonical" href="https://alp.isik.no/chef-sloth/" />')
  expect(notFoundPage).toContain('noindex')
  expect(notFoundPage).not.toContain('canonical')
})

test('the shopping list opens at its own address, and no search engine lists it', () => {
  expect(shoppingPage).toContain('<title>Shopping list - Chef Sloth</title>')
  expect(shoppingPage).toContain('https://alp.isik.no/chef-sloth/shopping-list/')
  expect(shoppingPage).toContain('noindex')
})

test('the form that sends a recipe has its own title and address', () => {
  expect(sendPage).toContain('<title>Send me a recipe - Chef Sloth</title>')
  expect(sendPage).toContain('https://alp.isik.no/chef-sloth/send-a-recipe/')
})

test('a page with no description stops the build', () => {
  expect(() => makePages('<title>Chef Sloth</title>')).toThrow('description')
})
