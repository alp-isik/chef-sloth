// "How lazy are you today?": the sloth on a slider of one line, with the question in it. The more he goes to the
// right, the sleepier he gets, and the list keeps only what takes little work. All the way to the left it is off.
// The real slider lies over the words, so the keyboard, a finger and a screen reader work as always.

import { useRef } from 'react'
import { STOPS, workLimitText } from '../laziness.js'
import { OpenListIcon, SLOTH_PICTURE } from './icons.jsx'
import './lazy-slider.css'

const LAST = STOPS.length - 1

export function LazySlider({ lazy, onChange }) {
  const beforeTouch = useRef(lazy)
  const position = STOPS.findIndex(({ minutes }) => minutes === lazy)
  const { mood } = STOPS[position]
  const isOn = lazy !== ''
  // The words stand on the side of the sloth that has more room.
  const side = position / LAST > 0.5 ? 'before' : 'after'

  return (
    <div className="lazy-slider" style={{ '--lazy': position / LAST }}>
      <div className={`lazy-words ${side}`} aria-hidden="true">
        {isOn ? (
          <span>
            <span className="lazy-long">Up to </span>
            {lazy} min
            <span className="lazy-long"> work</span>
          </span>
        ) : (
          <>
            <span>
              How lazy<span className="lazy-long"> are you today</span>?
            </span>
            <span className="lazy-way">
              <OpenListIcon />
            </span>
          </>
        )}
      </div>
      <div className="lazy-sloth" aria-hidden="true">
        <img src={SLOTH_PICTURE} alt="" width="44" height="44" />
        {position >= 2 && <span>z</span>}
        {position >= 4 && <span>z</span>}
        {position === LAST && <span>z</span>}
      </div>
      <input
        type="range"
        aria-label="How lazy are you today?"
        min="0"
        max={LAST}
        value={position}
        aria-valuetext={`${mood}. ${isOn ? workLimitText(lazy) : 'Off, every recipe shows'}`}
        onPointerDown={() => {
          beforeTouch.current = lazy
        }}
        // The browser takes a finger that scrolls the page away from him, but its first touch moved him already.
        onPointerCancel={() => onChange(beforeTouch.current)}
        onChange={(event) => onChange(STOPS[event.target.value].minutes)}
      />
      <p className="lazy-mood" aria-hidden="true">
        {mood}
      </p>
    </div>
  )
}
