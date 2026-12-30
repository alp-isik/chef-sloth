// Where the recipes come from: the files in recipes/, read at build time by build/recipePlugin.js.
// The pages get them from App.jsx, so only this file changes when they come from another place.

import recipesFromFiles from 'virtual:recipes'

const pictures = import.meta.glob('/recipes/pictures/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})
// The same pictures at about a third of the size, for the tiles and the cards.
const smallPictures = import.meta.glob('/recipes/pictures-small/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const recipes = recipesFromFiles.map((recipe) => ({
  ...recipe,
  picture: pictures[`/recipes/pictures/${recipe.slug}.webp`] ?? '',
  smallPicture: smallPictures[`/recipes/pictures-small/${recipe.slug}.webp`] ?? '',
}))
