// The bar on top, and under it the page that belongs to the address.

import { useEffect, useMemo, useState } from 'react'
import { changeSearch, hasMoved, listPath, openPage, useAddress } from './browser/address.js'
import { useAllergies } from './browser/useAllergies.js'
import { groupByPage } from './drinkVersions.js'
import { listFittingPages } from './findTiles.js'
import { chooseKind, listKinds } from './kinds.js'
import { chooseLaziness } from './laziness.js'
import { NotFoundPage } from './pages/NotFoundPage.jsx'
import { RecipeListPage } from './pages/RecipeListPage.jsx'
import { RecipePage } from './pages/RecipePage.jsx'
import { SendRecipePage } from './pages/SendRecipePage.jsx'
import { ShoppingListPage } from './pages/ShoppingListPage.jsx'
import { TopBar } from './parts/TopBar.jsx'
import { recipes } from './recipes.js'
import { correctQuery } from './search.js'
import { SEND_SLUG } from './sentRecipe.js'
import { SHOPPING_SLUG } from './shoppingList.js'
import { chooseTried } from './tried.js'

const pages = groupByPage(recipes)
const findRecipe = (slug) => recipes.find((recipe) => recipe.slug === slug)

export function App() {
  const { slug, search, from } = useAddress()
  const isList = slug === ''
  const isShopping = slug === SHOPPING_SLUG
  const isSending = slug === SEND_SLUG
  const query = isList ? (search.get('q') ?? '') : ''
  const searched = useMemo(() => correctQuery(recipes, query), [query])
  const lazy = isList ? chooseLaziness(search.get('lazy') ?? '') : ''
  const tried = isList ? chooseTried(search.get('tried') ?? '') : ''
  const [allergies] = useAllergies()
  // The choice of allergies for which the person wants to see the hidden recipes too. Each change makes a new
  // list, so it hides them again, also when the same ones are picked once more.
  const [shownFor, setShownFor] = useState(null)
  const isShowingHidden = shownFor === allergies
  const kinds = useMemo(
    () =>
      listKinds(
        pages,
        listFittingPages(pages, {
          allergies: isShowingHidden ? [] : allergies,
          query: searched,
          lazy,
          tried,
        }),
      ),
    [allergies, isShowingHidden, searched, lazy, tried],
  )
  const chosenKind = chooseKind(
    kinds,
    search.get('kind') ?? '',
    search.get('group') ?? '',
    search.get('under') ?? '',
  )

  // Some phones share the canonical address of the page. It is the one of the file that the browser loaded, so after
  // a page change or with a search it is wrong. Without it, they share the address in the bar.
  useEffect(() => {
    if (hasMoved() || search.size > 0) {
      document.querySelector('link[rel="canonical"]')?.remove()
    }
  }, [slug, search])

  // On the list, a search or another kind changes the address with no new step for the back button.
  function showList(values) {
    if (!isList) {
      openPage(listPath(values))
      return
    }
    changeSearch(values)
    window.scrollTo(0, 0)
  }

  return (
    <>
      <TopBar
        kinds={kinds}
        chosenKind={isList ? chosenKind : null}
        query={query}
        lazy={lazy}
        tried={tried}
        isList={isList}
        isShopping={isShopping}
        onChange={showList}
      />
      {isShopping && (
        <ShoppingListPage
          recipes={recipes}
          recipeBefore={findRecipe(from)}
          isFromSending={from === SEND_SLUG}
        />
      )}
      {isSending && <SendRecipePage />}
      {isList && (
        <RecipeListPage
          pages={pages}
          query={query}
          searched={searched}
          lazy={lazy}
          tried={tried}
          chosenKind={chosenKind}
          onChange={showList}
          allergies={allergies}
          isShowingHidden={isShowingHidden}
          onShowHidden={(isOn) => setShownFor(isOn ? allergies : null)}
        />
      )}
      {!isList && !isShopping && !isSending && <PageOfRecipe slug={slug} from={from} />}
    </>
  )
}

// `from` is the address of the page before this one, which can be a recipe too.
function PageOfRecipe({ slug, from }) {
  const recipe = findRecipe(slug)
  if (!recipe) {
    return <NotFoundPage />
  }
  const page = pages.find(({ versions }) => versions.includes(recipe))
  return (
    <RecipePage
      key={page.name}
      page={page}
      recipe={recipe}
      recipeBefore={findRecipe(from)}
      isFromShopping={from === SHOPPING_SLUG}
      serveWith={recipe.serveWith.map(findRecipe)}
      goesWith={recipe.goesWith.map(findRecipe)}
    />
  )
}
