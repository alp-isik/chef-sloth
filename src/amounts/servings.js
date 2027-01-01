// The words for the servings and the time of a recipe.

export const MOST_SERVINGS = 100

export function servingsText(servings) {
  return servings === 1 ? '1 serving' : `${servings} servings`
}

// The time on the page of a recipe: "25 min work, ~2 h in total", or only "16 h" with no work in the file.
export function timeText({ work, time }) {
  if (!work) {
    return time
  }
  return time ? `${work} work, ${time} in total` : `${work} work`
}

// What the list says about a recipe: "6 servings, ~3 h", or for a drink "1 serving, 400 ml".
export function listFacts({ makes, servings, time, size }) {
  return [makes || servingsText(servings), time, size].filter(Boolean).join(', ')
}

// The servings of another version of a drink, when somebody goes to it. Two iced lattes stay two when they become hot
// ones. But a version on the shopping list opens with the servings that the list buys for. null: as the file says.
export function servingsToKeep({ shown, listed, written }) {
  const servings = listed ?? shown
  return servings === written ? null : servings
}
