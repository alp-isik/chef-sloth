// Puts a recipe on the shopping list, with the servings that the page shows, and takes it off again.

import { changeShoppingList, useShoppingList } from '../browser/useShoppingList.js'
import { SHOPPING_SLUG, withoutTicksOf } from '../shoppingList.js'
import { CheckIcon, PlusIcon } from './icons.jsx'
import { PageLink } from './PageLink.jsx'
import './shopping.css'

export function ShoppingToggle({ slug, servings }) {
  const isOn = useShoppingList().list.dishes.some((dish) => dish.slug === slug)

  function handleClick() {
    changeShoppingList(({ dishes, ticked }) => {
      const others = dishes.filter((dish) => dish.slug !== slug)
      return isOn
        ? { dishes: others, ticked: withoutTicksOf(slug, ticked) }
        : { dishes: [...others, { slug, servings }] }
    })
  }

  // Both words lie on the same spot, and the link has its room from the start, so nothing moves.
  return (
    <div className="shopping-toggle">
      <button type="button" className={isOn ? 'is-on' : undefined} onClick={handleClick}>
        <span className={isOn ? 'invisible' : undefined}>
          <PlusIcon />
          Add to shopping list
        </span>
        <span className={isOn ? undefined : 'invisible'}>
          <CheckIcon />
          On the shopping list
          <span className="sr-only">, press to take it off</span>
        </span>
      </button>
      <PageLink slug={SHOPPING_SLUG} className={isOn ? 'text-link' : 'text-link invisible'}>
        Open<span className="sr-only"> the shopping list</span>
      </PageLink>
    </div>
  )
}
