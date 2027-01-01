// A recipe in the list: its picture with the name under it. With no picture, the name stands on the tile.
// The sign about the allergies is on its corner. `NameTag` is the heading level of the name on the page.

import { AllergySign } from './AllergySign.jsx'
import { PageLink } from './PageLink.jsx'
import { RecipePicture } from './RecipePicture.jsx'

// As wide as the columns of the wall in styles/wall.css: two on a phone, three on a tablet, four on a computer. From
// 90rem on the wall does not grow, and with the menu hidden only a little.
const SIZES =
  '(min-width: 90rem) 21rem, (max-width: 43.75rem) 46vw, (max-width: 62.5rem) 31vw, 24vw'
const LARGE_SIZES =
  '(min-width: 90rem) 42rem, (max-width: 43.75rem) 94vw, (max-width: 62.5rem) 63vw, 48vw'

export function RecipeTile({ recipe, isLarge = false, NameTag = 'h2' }) {
  const sign = <AllergySign recipe={recipe} versions={recipe.versions} />

  return (
    <PageLink slug={recipe.slug} className="recipe-tile">
      {recipe.picture ? (
        <>
          <RecipePicture recipe={recipe} sizes={isLarge ? LARGE_SIZES : SIZES} isLazy />
          <NameTag>{recipe.name}</NameTag>
        </>
      ) : (
        <div className="picture name-only">
          <NameTag>{recipe.name}</NameTag>
          {sign}
        </div>
      )}
      <p>{recipe.facts}</p>
      {recipe.picture && sign}
    </PageLink>
  )
}
