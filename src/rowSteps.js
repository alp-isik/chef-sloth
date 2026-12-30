// How far the row of filters goes on for a press on one of its arrows. All numbers are pixels from the start of the row.

// A pill that is wider than the row must not stop it.
const LEAST_STEP_PX = 40

// `room` is the part at each end that an arrow covers, and `pills` are { start, end } in the order of the row.
// The first pill that is not in full sight comes to the other end, so no pill is skipped.
export function nextPlace(way, { left, width, room, pills }) {
  if (way === 'right') {
    const next = pills.find(({ end }) => end > left + width - room) ?? pills.at(-1)
    return Math.max(next.start - room, left + LEAST_STEP_PX)
  }
  const next = pills.findLast(({ start }) => start < left + room) ?? pills[0]
  return Math.min(next.end + room - width, left - LEAST_STEP_PX)
}
