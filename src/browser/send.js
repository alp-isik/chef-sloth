// Sends something to somebody: with the share sheet of the phone, or as a copied text.

// A PC can have a share sheet too, but there a copied link is quicker.
function hasShareSheet() {
  return 'share' in navigator && window.matchMedia('(pointer: coarse)').matches
}

// The address of a recipe.
export function sendLink({ name, path }) {
  const url = new URL(path, window.location.origin).href
  return send({ title: name, url }, url)
}

export function sendText({ title, text }) {
  return send({ title, text }, text)
}

// Returns "copied", "failed" when the browser gives no way, or "" when the share sheet did the work.
async function send(shared, copied) {
  if (hasShareSheet()) {
    try {
      await navigator.share(shared)
      return ''
    } catch (error) {
      // Somebody closed the share sheet.
      if (error.name === 'AbortError') {
        return ''
      }
    }
  }
  return copyText(copied)
}

export async function copyText(text) {
  try {
    // Not there on a page without https.
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
