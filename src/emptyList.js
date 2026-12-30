// What a list with no recipe says: which filter hides them all, and what to do.

import { workLimitText } from './laziness.js'
import { triedLabel, triedWord } from './tried.js'
import { startWithCapital } from './words.js'

const MOVE_SLOTH = 'move the sloth to the left'

// `hasTiles` says if the list has a recipe with other filters: hasTiles({ lazy: '', tried }).
function findWayOut({ lazy, tried }, hasTiles) {
  const showTriedToo = `choose “${triedLabel('')}” in place of “${triedLabel(tried)}”`
  const isTooLazy = lazy !== '' && hasTiles({ lazy: '', tried })
  const isHiddenByTried = tried !== '' && hasTiles({ lazy, tried: '' })
  if (isTooLazy && isHiddenByTried) {
    return { isTooLazy, isHiddenByTried, text: `${MOVE_SLOTH}, or ${showTriedToo}` }
  }
  if (isTooLazy) {
    return { isTooLazy, isHiddenByTried, text: MOVE_SLOTH }
  }
  if (isHiddenByTried) {
    return { isTooLazy, isHiddenByTried, text: showTriedToo }
  }
  const needsBoth = lazy !== '' && tried !== '' && hasTiles({ lazy: '', tried: '' })
  return {
    isTooLazy: needsBoth,
    isHiddenByTried: needsBoth,
    text: needsBoth ? `${MOVE_SLOTH}, and ${showTriedToo}` : '',
  }
}

export function emptyListText({ query, place, lazy, tried }, hasTiles) {
  const { isTooLazy, isHiddenByTried, text } = findWayOut({ lazy, tried }, hasTiles)
  const sentence = [
    isHiddenByTried ? `No ${triedWord(tried)} recipe found` : 'No recipe found',
    query && `for “${query}”`,
    place && `in “${place}”`,
    isTooLazy && `with ${workLimitText(lazy)}`,
  ]
    .filter(Boolean)
    .join(' ')
  return text ? `${sentence}. ${startWithCapital(text)}.` : `${sentence}.`
}
