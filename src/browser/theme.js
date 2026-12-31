// Light or dark. The system decides, until somebody uses the button: that choice is kept.
// index.html sets the theme before the page draws, with the same key and colors as here.

const THEME_KEY = 'recipes.theme'
const BAR_COLORS = { light: '#e5e3df', dark: '#24272b' }

// Also holds for a browser that blocks site data, until the page closes.
let hasChosen = false

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function showTheme(theme) {
  document.documentElement.dataset.theme = theme
  for (const tag of document.querySelectorAll('meta[name="theme-color"]')) {
    tag.content = BAR_COLORS[theme]
  }
}

export function chooseTheme(theme) {
  hasChosen = true
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // Site data is blocked: the choice lasts until the page closes.
  }
  showTheme(theme)
}

function hasChoice() {
  if (hasChosen) {
    return true
  }
  try {
    return localStorage.getItem(THEME_KEY) !== null
  } catch {
    return false
  }
}

// Follows the system setting while there is no choice. Returns a function that stops it.
export function followSystemTheme(onChange) {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)')

  function handleChange() {
    if (hasChoice()) {
      return
    }
    showTheme(systemDark.matches ? 'dark' : 'light')
    onChange(currentTheme())
  }

  systemDark.addEventListener('change', handleChange)
  return () => systemDark.removeEventListener('change', handleChange)
}
