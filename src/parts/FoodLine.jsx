// One line of the shopping list, to tick off. `own` is its text when the person wrote it, and only such a line can be
// removed: the others go with their dish.

import { AllergyMark } from './AllergyMark.jsx'
import { PageLink } from './PageLink.jsx'
import { RemoveButton } from './RemoveButton.jsx'

export function FoodLine({ line, isTicked, onTick, onRemove }) {
  const { amount, name, slug, optional, bought, mark, own } = line
  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={isTicked}
          onChange={(event) => onTick(event.target.checked)}
        />
        <span className="min-w-0">
          {amount && <strong>{amount}</strong>} {name}
          {optional && <span className="quiet-word"> optional</span>}
          {slug && !bought && <span className="quiet-word"> homemade</span>}
          <AllergyMark mark={mark} />
        </span>
      </label>
      {slug && (
        <PageLink slug={slug} className="text-link">
          Recipe<span className="sr-only"> for {name}</span>
        </PageLink>
      )}
      {own !== undefined && <RemoveButton label={`Remove ${own}`} onClick={onRemove} />}
    </li>
  )
}
