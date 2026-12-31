// The part of the <head> that says what a page is. A chat app and a search engine read it from the file, because
// they do not run the app. The addresses are always the public ones, also in a build for another folder.

import { APP_NAME } from '../src/names.js'
import { SEND_LINE, SEND_SLUG, SEND_TITLE } from '../src/sentRecipe.js'
import { SHOPPING_SLUG, SHOPPING_TITLE } from '../src/shoppingList.js'
import { SITE_ADDRESS } from './siteAddress.js'

const TITLE = `<title>${APP_NAME}</title>`
const DESCRIPTION = /<meta\s+name="description"\s+content="([^"]*)"\s*\/?>/
const APP_ICON = 'icon-512.png'

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function writeHead({ title, description, path, picture, pictureAlt }) {
  const address = SITE_ADDRESS + path
  const tags = [
    ['name', 'description', description],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', APP_NAME],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', address],
    ['property', 'og:image', SITE_ADDRESS + (picture ?? APP_ICON)],
    ['property', 'og:image:alt', pictureAlt],
    // A photo shows large, and the icon small.
    ['name', 'twitter:card', picture ? 'summary_large_image' : 'summary'],
  ]
  return [
    `<link rel="canonical" href="${escapeHtml(address)}" />`,
    ...tags.map(([key, name, value]) => `<meta ${key}="${name}" content="${escapeHtml(value)}" />`),
  ].join('\n    ')
}

// Takes the built index.html, and gives the page of the list, of the shopping list, of the form that sends a recipe, of
// one recipe, and of an address that does not exist.
export function makePages(builtPage) {
  const description = builtPage.match(DESCRIPTION)?.[1]
  if (!description || !builtPage.includes(TITLE)) {
    throw new Error(
      `index.html needs ${TITLE} and a description, or the pages cannot get their own.`,
    )
  }

  function makePage(title, head) {
    return builtPage
      .replace(TITLE, () => `<title>${escapeHtml(title)}</title>`)
      .replace(DESCRIPTION, () => head)
  }

  return {
    listPage: makePage(
      APP_NAME,
      writeHead({ title: APP_NAME, description, path: '', pictureAlt: APP_NAME }),
    ),
    notFoundPage: makePage(APP_NAME, '<meta name="robots" content="noindex" />'),
    // A search engine has nothing to find there: each person sees a list of their own.
    shoppingPage: makePage(
      `${SHOPPING_TITLE} - ${APP_NAME}`,
      [
        '<meta name="robots" content="noindex" />',
        writeHead({
          title: SHOPPING_TITLE,
          description: 'What to buy for the dishes that you pick.',
          path: `${SHOPPING_SLUG}/`,
          pictureAlt: APP_NAME,
        }),
      ].join('\n    '),
    ),
    // `picture` is its file in the built site, and undefined when the recipe has none yet.
    recipePage: ({ slug, name, about }, picture) =>
      makePage(
        `${name} - ${APP_NAME}`,
        writeHead({
          title: name,
          description: about || description,
          path: `${slug}/`,
          picture,
          pictureAlt: picture ? name : APP_NAME,
        }),
      ),
    sendPage: makePage(
      `${SEND_TITLE} - ${APP_NAME}`,
      writeHead({
        title: SEND_TITLE,
        description: SEND_LINE,
        path: `${SEND_SLUG}/`,
        pictureAlt: APP_NAME,
      }),
    ),
  }
}
