// One page can hold several versions of a drink, such as the hot and the iced latte. Each version is a
// recipe file of its own, and its fields `page`, `choice` and `flavor` say where it belongs.
// Every other recipe is a page with one version.

import { listFacts } from './amounts/servings.js'
import { DRINK_CHOICES, FLAVORS } from './kinds.js'

const FIELDS = [
  { field: 'choice', label: 'Kind', order: DRINK_CHOICES },
  { field: 'flavor', label: 'Flavor', order: FLAVORS },
]

function compareVersions(a, b) {
  return (
    DRINK_CHOICES.indexOf(a.choice) - DRINK_CHOICES.indexOf(b.choice) ||
    FLAVORS.indexOf(a.flavor) - FLAVORS.indexOf(b.flavor)
  )
}

// The name of a page with more versions, or else the recipe itself.
export function pageKey({ page, slug }) {
  return page || slug
}

export function groupByPage(recipes) {
  return Object.values(Object.groupBy(recipes, pageKey))
    .map((versions) => {
      const [first] = versions
      return {
        name: first.page || first.name,
        kind: first.kind,
        group: first.group,
        versions: versions.toSorted(compareVersions),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'en'))
}

// The rows of buttons above a recipe. Each button leads to the version that differs only in that field.
export function listVersionButtons(versions, chosen) {
  return FIELDS.filter(({ field }) => chosen[field] !== '').map(({ field, label, order }) => ({
    label,
    options: order.flatMap((value) => {
      const version = versions.find((other) =>
        FIELDS.every((each) =>
          each.field === field ? other[field] === value : other[each.field] === chosen[each.field],
        ),
      )
      return version ? [{ value, slug: version.slug, isChosen: version === chosen }] : []
    }),
  }))
}

// The one that stands for all of them: the first with a picture, or else the first.
export function chooseShown(versions) {
  return versions.find(({ picture }) => picture !== '') ?? versions[0]
}

// What a page shows in the list. A search can find only some of its versions: then the tile has the name
// of the one that it opens. The tile opens the version on its picture.
// `versions` are the ones that the tile stands for.
export function tileOf({ name, versions }, found = versions) {
  const shown = chooseShown(found)
  const isWholePage = versions.length > 1 && found.length === versions.length
  if (isWholePage) {
    return { ...shown, versions, name, facts: `${versions.length} versions` }
  }
  return { ...shown, versions: found, facts: listFacts(shown) }
}
