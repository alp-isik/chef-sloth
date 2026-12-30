// Sends the address of a recipe to somebody: with the share sheet of the phone, or as a copied link.

// A PC can have a share sheet too, but there a copied link is quicker.
function hasShareSheet() {
  return 'share' in navigator && window.matchMedia('(pointer: coarse)').matches
}

// Returns "copied", "failed" when the browser gives no way, or "" when the share sheet did the work.
export async function sendLink({ name, path }) {
  const url = new URL(path, window.location.origin).href
  if (hasShareSheet()) {
    try {
      await navigator.share({ title: name, url })
      return ''
    } catch (error) {
      // Somebody closed the share sheet.
      if (error.name === 'AbortError') {
        return ''
      }
    }
  }
  try {
    // Not there on a page without https.
    await navigator.clipboard.writeText(url)
    return 'copied'
  } catch {
    return 'failed'
  }
}
