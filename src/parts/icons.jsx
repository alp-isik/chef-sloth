// The icons: one set, drawn with one line thickness, in the color of the text. And the sloth of the app.

export const SLOTH_PICTURE = `${import.meta.env.BASE_URL}icon-192.png`

function Icon({ path }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      className="shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  )
}

// The tag on a product
function LabelIcon() {
  return <Icon path="M4 12.5V5a1 1 0 0 1 1-1h7.5l8 8-8.5 8.5zM8.5 8.5h.01" />
}

// A page with a menu at its left
export function MenuIcon() {
  return <Icon path="M4 5h16v14H4zM9.5 5v14" />
}

export function SearchIcon() {
  return <Icon path="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l5 5" />
}

export function ZoomInIcon() {
  return <Icon path="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l5 5M8.5 11h5M11 8.5v5" />
}

export function ZoomOutIcon() {
  return <Icon path="M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13M16 16l5 5M8.5 11h5" />
}

export function CloseIcon() {
  return <Icon path="M6.5 6.5l11 11M17.5 6.5l-11 11" />
}

export function BackIcon() {
  return <Icon path="M15 5l-7 7 7 7" />
}

export function ForwardIcon() {
  return <Icon path="M9 5l7 7-7 7" />
}

// The share sign of a phone: out of the box and up.
export function SendIcon() {
  return <Icon path="M12 15V3.5M7.5 8L12 3.5L16.5 8M8 11.5H5.5v9h13v-9H16" />
}

export function CheckIcon() {
  return <Icon path="M5 12.5l4.5 4.5L19 7.5" />
}

export function MinusIcon() {
  return <Icon path="M6 12h12" />
}

export function PlusIcon() {
  return <Icon path="M6 12h12M12 6v12" />
}

export function SunIcon() {
  return (
    <Icon path="M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M18.4 5.6l-1.1 1.1M6.7 17.3l-1.1 1.1" />
  )
}

function WarningIcon() {
  return <Icon path="M12 4L2.75 20h18.5zM12 10v4.5M12 17.25v.01" />
}

// There is more to choose under it.
export function OpenListIcon() {
  return <Icon path="M6 9.5l6 6 6-6" />
}

// The sign for a level of allergyWarnings.js: a calm one when only a label has to be read.
export function AllergyIcon({ level }) {
  return level === 'check' ? <LabelIcon /> : <WarningIcon />
}

export function MoonIcon() {
  return <Icon path="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
}
