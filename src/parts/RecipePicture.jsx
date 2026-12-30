// The picture of a recipe on a tile or a card. The page of the recipe itself has ZoomPicture.jsx. The name stands
// next to the picture, so a screen reader can skip it. A drink with no picture, next to a version that has one,
// shows its name in that place.

// The widths of both files, so the browser takes the smallest one that is sharp in its place.
function srcSetOf({ picture, smallPicture }) {
  return smallPicture ? `${smallPicture} 560w, ${picture} 960w` : undefined
}

// `sizes` says how wide the picture shows, as in the `sizes` of an <img>.
export function RecipePicture({ recipe, sizes, isLazy = false }) {
  if (recipe.picture === '') {
    return (
      <div className="picture name-only" aria-hidden="true">
        <p>{recipe.name}</p>
      </div>
    )
  }
  return (
    <div className="picture">
      <img
        key={recipe.slug}
        src={recipe.picture}
        srcSet={srcSetOf(recipe)}
        sizes={sizes}
        alt=""
        loading={isLazy ? 'lazy' : 'eager'}
      />
    </div>
  )
}
