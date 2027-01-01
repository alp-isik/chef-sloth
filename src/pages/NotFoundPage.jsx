// The page for an address that no recipe has.

import { usePageStart } from '../browser/usePageStart.js'
import { PageLink } from '../parts/PageLink.jsx'

export function NotFoundPage() {
  const headingRef = usePageStart('No recipe here')

  return (
    <main className="recipe-page">
      <h1 ref={headingRef} tabIndex={-1} className="mt-8 text-4xl">
        No recipe here
      </h1>
      <p className="mt-4 max-w-[45ch] text-xl">
        No recipe has this address. The link may have a mistake, or the recipe has a new name.
      </p>
      <PageLink slug="" className="text-link mt-4">
        Show all recipes
      </PageLink>
    </main>
  )
}
