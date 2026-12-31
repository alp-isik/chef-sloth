// The button in the bar that opens the shopping list, with the number of its dishes.

import { useShoppingList } from '../browser/useShoppingList.js'
import { SHOPPING_SLUG } from '../shoppingList.js'
import { PageLink } from './PageLink.jsx'
import './shopping.css'

export function ShoppingLink({ isOpen }) {
  const { dishes } = useShoppingList().list
  return (
    <PageLink
      slug={SHOPPING_SLUG}
      className="bar-button shopping-link"
      aria-current={isOpen ? 'page' : undefined}
    >
      <span>
        Shopping<span className="sr-only"> list</span>
      </span>
      {dishes.length > 0 && (
        <b>
          {dishes.length}
          <span className="sr-only"> {dishes.length === 1 ? 'dish' : 'dishes'}</span>
        </b>
      )}
    </PageLink>
  )
}
