// A step or a note, with the amounts in bold and changed to the servings.

import { scaleText } from '../amounts/amounts.js'

// "10 min" and "75 °C" stay on one line.
function keepTogether(text) {
  return text.replace(/(\d) (min\b|h\b|cm\b|°C)/g, '$1\u00a0$2')
}

export function TextWithAmounts({ text, factor }) {
  return scaleText(text, factor).map((piece, index) =>
    piece.isAmount ? (
      <strong key={index} className="whitespace-nowrap">
        {piece.text}
      </strong>
    ) : (
      keepTogether(piece.text)
    ),
  )
}
