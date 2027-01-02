// The address of the page: "/" is the list, "/?q=beans" a search, "/lentil-soup/" a recipe.
// The app can sit in a subfolder of a host, so each path starts with BASE_URL.

import { useSyncExternalStore } from 'react'
import { noteMove } from './secondPress.js'

const BASE = import.meta.env.BASE_URL
const listeners = new Set()

// True after the first page change in the app, so not for the page that the browser loaded.
let hasMovedOnce = false

function announce() {
  for (const listener of listeners) {
    listener()
  }
}

window.addEventListener('popstate', () => {
  hasMovedOnce = true
  announce()
})

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function readAddress() {
  return window.location.pathname + window.location.search
}

// A link can miss the "/" at the end, or have "/index.html".
function slugOf(path) {
  return path
    .slice(BASE.length)
    .replace(/(^|\/)index\.html$/, '')
    .replace(/\/$/, '')
}

// `from` is the page before this one in the app: "" is the list, and null is no page.
export function useAddress() {
  const [path, query = ''] = useSyncExternalStore(subscribe, readAddress).split('?')
  return {
    slug: slugOf(path),
    search: new URLSearchParams(query),
    from: window.history.state?.from ?? null,
  }
}

export function hasMoved() {
  return hasMovedOnce
}

// A recipe is a folder on the host. With the "/" at the end, the host does not redirect a reload,
// which would lose the way back to the list.
export function pathOf(slug) {
  return slug === '' ? BASE : `${BASE}${slug}/`
}

export function openPage(path) {
  noteMove()
  if (path === readAddress() && !window.history.state?.dialog) {
    // The page is open already: another step would make the next press on "Back" do nothing.
    window.scrollTo(0, 0)
    return
  }
  hasMovedOnce = true
  const state = { from: slugOf(window.location.pathname) }
  if (window.history.state?.dialog) {
    // A link in a dialog takes its place, so back from the new page does not open the dialog again.
    window.history.replaceState(state, '', path)
  } else {
    window.history.pushState(state, '', path)
  }
  announce()
  window.scrollTo(0, 0)
}

// Another version of the same drink: the page stays where it is, with no new step for the back button.
export function replacePage(path) {
  hasMovedOnce = true
  window.history.replaceState(window.history.state, '', path)
  announce()
}

// Back to the page before this one as it was, such as the list with its search and its place.
// A recipe that was opened from a link has no page before it, and then the path opens anew.
export function goBack(path) {
  noteMove()
  if (typeof window.history.state?.from === 'string') {
    window.history.back()
    return
  }
  openPage(path)
}

// An open dialog is a step of its own at the same address, so the back button closes it. `name` says which one.
// `from` stays in the step, because the page under the dialog is the same.
export function openDialog(name) {
  noteMove()
  window.history.pushState({ ...window.history.state, dialog: name }, '')
  announce()
}

export function closeDialog(name) {
  noteMove()
  if (isDialogOpen(name)) {
    window.history.back()
  }
}

function isDialogOpen(name) {
  return window.history.state?.dialog === name
}

export function useIsDialogOpen(name) {
  return useSyncExternalStore(subscribe, () => isDialogOpen(name))
}

// The list with a search, a section or a group: { kind: "drink", group: "Treats" }.
export function listPath(values) {
  const search = new URLSearchParams(Object.entries(values).filter(([, value]) => value !== ''))
  return search.size > 0 ? `${BASE}?${search}` : BASE
}

// Keeps the search in the address without a new step for the back button.
export function changeSearch(values) {
  window.history.replaceState(window.history.state, '', listPath(values))
  announce()
}
