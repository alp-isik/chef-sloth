// A link to another page of the app, without a reload: a recipe by its slug, or the list with a
// `search`, such as { kind: "drink" }. A click that asks for a new tab stays with the browser.
// `onOpen` goes to the page in another way, such as back.

import { listPath, openPage, pathOf } from '../browser/address.js'

export function PageLink({ slug, search, onOpen = openPage, ...props }) {
  const path = search ? listPath(search) : pathOf(slug)

  function handleClick(event) {
    const wantsNewTab = event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
    if (wantsNewTab) {
      return
    }
    event.preventDefault()
    onOpen(path)
  }

  return <a href={path} onClick={handleClick} {...props} />
}
