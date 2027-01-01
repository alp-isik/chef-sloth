// The button for light or dark. It shows the sun or the moon of the mode that it turns on.

import { useEffect, useState } from 'react'
import { chooseTheme, currentTheme, followSystemTheme } from '../browser/theme.js'
import { MoonIcon, SunIcon } from './icons.jsx'

export function ThemeButton() {
  const [theme, setTheme] = useState(currentTheme)
  useEffect(() => followSystemTheme(setTheme), [])

  const other = theme === 'dark' ? 'light' : 'dark'
  const label = `Use ${other} mode`

  function handleClick() {
    chooseTheme(other)
    setTheme(other)
  }

  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      title={label}
      onClick={handleClick}
    >
      {other === 'light' ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}
