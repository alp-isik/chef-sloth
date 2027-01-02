// The X that takes a line or a dish off the shopping list. `label` says which one.

import { CloseIcon } from './icons.jsx'

export function RemoveButton({ label, onClick }) {
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <CloseIcon />
    </button>
  )
}
