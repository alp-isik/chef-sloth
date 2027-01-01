// Hides the menu at the left and brings it back. It stays in one place, in the corner over the menu or the bar.

import { MenuIcon } from './icons.jsx'

export function MenuButton({ isOpen, onChange }) {
  const label = isOpen ? 'Hide the menu' : 'Show the menu'
  return (
    <button
      type="button"
      className="icon-button menu-button"
      aria-label={label}
      title={label}
      onClick={() => onChange(!isOpen)}
    >
      <MenuIcon />
    </button>
  )
}
