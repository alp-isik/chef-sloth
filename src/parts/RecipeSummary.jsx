// The line about a recipe and its facts. With more versions of a drink, all of them lie on the same spot
// and only the chosen one shows: the room is that of the longest, so nothing under it moves.

import { timeText } from '../amounts/servings.js'
import { notTriedText } from '../tried.js'

const FACTS = [
  { name: 'Time', read: timeText },
  { name: 'Makes', read: ({ makes }) => makes },
  { name: 'Served in', read: ({ glass, size }) => [glass, size].filter(Boolean).join(', ') },
  { name: 'Tags', read: ({ tags }) => tags.join(', ') },
]

export function RecipeSummary({ versions, chosen }) {
  return (
    <div className="summary">
      {versions.map((recipe) => (
        <div key={recipe.slug} className={recipe === chosen ? undefined : 'invisible'}>
          {recipe.also && <p className="mt-3 text-xl text-muted">{recipe.also}</p>}
          {recipe.about && <p className="mt-2 text-xl text-muted">{recipe.about}</p>}
          {recipe.bought && <p className="mt-2 text-xl text-muted">A bought one is fine too.</p>}
          <dl className="facts">
            {FACTS.map(({ name, read }) => ({ name, value: read(recipe) }))
              .filter(({ value }) => value)
              .map(({ name, value }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
          </dl>
          {!recipe.tried && <p className="mt-3 text-muted">{notTriedText(recipe)}</p>}
        </div>
      ))}
    </div>
  )
}
