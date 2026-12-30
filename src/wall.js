// Which tiles of a wall are large, two columns wide and two rows high.

// The first and the seventh of every ten, so the wall never looks like a table.
// A recipe with no picture has nothing to show large. A part with a few recipes, or the end of a long one, has too
// few small tiles to fill the room next to a large one. The only tile of the page is large, but not the only one of a
// part: it would look more important than the parts next to it.
export function isLargeTile(tiles, index, isInPart) {
  const isInPattern = index % 10 === 0 || index % 10 === 6
  const hasNeighbors =
    (tiles.length === 1 && !isInPart) || (tiles.length > 4 && tiles.length - index > 3)
  return tiles[index].picture !== '' && isInPattern && hasNeighbors
}
