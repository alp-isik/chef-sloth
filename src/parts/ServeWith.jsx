// The dishes that you eat with this one, each as a card that opens its recipe. A card stays also when that dish has
// something that the person can not eat, with the same sign as on its tile.

import { useId } from 'react'
import { AllergySign } from './AllergySign.jsx'
import { PageLink } from './PageLink.jsx'
import { RecipePicture } from './RecipePicture.jsx'
import './serve-with.css'

export function ServeWith({ title, recipes }) {
  const headingId = useId()
  if (recipes.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId} className="serve-with">
      <h2 id={headingId}>{title}</h2>
      <ul className="serve-with-cards">
        {recipes.map((recipe) => (
          <li key={recipe.slug}>
            <PageLink slug={recipe.slug} className="serve-with-card">
              {recipe.picture && <RecipePicture recipe={recipe} sizes="6rem" />}
              <div className="min-w-0">
                <p className="serve-with-name">{recipe.name}</p>
                {recipe.also && <p className="text-muted">{recipe.also}</p>}
                <div className="serve-with-end">
                  {recipe.time && <p className="text-muted">{recipe.time}</p>}
                  <AllergySign recipe={recipe} />
                </div>
              </div>
            </PageLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
