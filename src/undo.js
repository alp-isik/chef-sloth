// What "Undo" on the shopping list brings back. Somebody who taps twice on an X takes off two things, because the next
// one moves up under the finger. So quick removals share one undo, and no tap is lost.

// From one removal to the next. Slower ones are two decisions, and then only the last one comes back.
const SAME_GO_MS = 1000

// `undo` is the one from before, or null. Returns the new one: { before, after, names, at }. `before` is the list to
// bring back, and `after` the list as text that the removal left, to see if something else changed since then.
export function undoAfter(undo, { before, after, names, at = performance.now() }) {
  const isSameGo =
    undo !== null && at - undo.at < SAME_GO_MS && undo.after === JSON.stringify(before)
  return {
    before: isSameGo ? undo.before : before,
    after: JSON.stringify(after),
    names: isSameGo ? [...undo.names, ...names] : names,
    at,
  }
}

// The number stands first, because a phone has no room for many names.
export function removedText(names) {
  return names.length > 1 ? `Removed ${names.length}: ${names.join(', ')}` : `Removed: ${names[0]}`
}
