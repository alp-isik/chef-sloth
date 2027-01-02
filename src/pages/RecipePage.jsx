// One recipe: its name, versions and facts on top, and under them the ingredients and the steps to cook from.

import { listFitting, signOf } from '../allergyWarnings.js'
import { servingsToKeep } from '../amounts/servings.js'
import { goBack, pathOf } from '../browser/address.js'
import { sendLink } from '../browser/send.js'
import { useAllergies } from '../browser/useAllergies.js'
import { readProgress, saveProgress, useCookingProgress } from '../browser/useCookingProgress.js'
import { usePageStart } from '../browser/usePageStart.js'
import { useScreenOn } from '../browser/useScreenOn.js'
import { changeShoppingList, useShoppingList } from '../browser/useShoppingList.js'
import { listVersionButtons } from '../drinkVersions.js'
import { AllergyMark } from '../parts/AllergyMark.jsx'
import { AllergyWarning } from '../parts/AllergyWarning.jsx'
import { BackIcon } from '../parts/icons.jsx'
import { IngredientList } from '../parts/IngredientList.jsx'
import { NoteList } from '../parts/NoteList.jsx'
import { PageLink } from '../parts/PageLink.jsx'
import { PageFoot } from '../parts/PageFoot.jsx'
import { RecipePicture } from '../parts/RecipePicture.jsx'
import { RecipeSummary } from '../parts/RecipeSummary.jsx'
import { SendButton } from '../parts/SendButton.jsx'
import { ServeWith } from '../parts/ServeWith.jsx'
import { ServingsControl } from '../parts/ServingsControl.jsx'
import { ShoppingToggle } from '../parts/ShoppingToggle.jsx'
import { StartAgainButton } from '../parts/StartAgainButton.jsx'
import { StepList } from '../parts/StepList.jsx'
import { VersionPicker } from '../parts/VersionPicker.jsx'
import { ZoomPicture } from '../parts/ZoomPicture.jsx'
import { SHOPPING_SLUG } from '../shoppingList.js'

const SCREEN_TEXT = {
  '': '',
  on: 'The screen stays on while this page is open.',
  off: 'The screen can turn off while this page is open.',
}

// - `recipe` is the chosen version of the `page`.
// - `recipeBefore` is the recipe that this one was opened from, when there is one, such as the drink of a syrup.
// - `isFromShopping`: it was opened from the shopping list.
// - `serveWith` are the dishes that this one names, `goesWith` the ones that name this one.
export function RecipePage({ page, recipe, recipeBefore, isFromShopping, serveWith, goesWith }) {
  const headingRef = usePageStart(recipe.name)
  const screen = useScreenOn()
  const [allergies] = useAllergies()
  const { versions } = page
  // Who shopped for eight cooks for eight, also when the servings of the page are forgotten after a day.
  const { dishes } = useShoppingList().list
  const servingsOnList = (slug) => dishes.find((dish) => dish.slug === slug)?.servings
  const planned = servingsOnList(recipe.slug) ?? recipe.servings
  // As in the list, only the versions that fit. The open one stays, also when a link leads to one that does not.
  const fitting = listFitting(versions, allergies)
  const offered = versions.filter((version) => version === recipe || fitting.includes(version))
  const hasPicture = versions.some(({ picture }) => picture !== '')

  function keepServings(slug) {
    saveProgress(slug, {
      servings: servingsToKeep({
        shown: readProgress(recipe.slug).servings ?? planned,
        listed: servingsOnList(slug),
        written: versions.find((version) => version.slug === slug).servings,
      }),
    })
  }

  return (
    <main className="recipe-page">
      <div className="flex items-center justify-between gap-x-4">
        <PageLink
          slug={isFromShopping ? SHOPPING_SLUG : (recipeBefore?.slug ?? '')}
          onOpen={goBack}
          className="back-link"
        >
          <BackIcon />
          <span className="flex flex-wrap items-center gap-x-3">
            <span>
              Back to {recipeBefore?.name ?? (isFromShopping ? 'the shopping list' : 'the recipes')}
            </span>
            {recipeBefore && <AllergyMark mark={signOf(recipeBefore, [recipeBefore], allergies)} />}
          </span>
        </PageLink>
        <SendButton
          key={recipe.slug}
          label="Send this recipe"
          copied="Link copied"
          failed="Not copied. Copy the address of this page instead."
          send={() => sendLink({ name: recipe.name, path: pathOf(recipe.slug) })}
        />
      </div>

      <header className="recipe-top">
        <div>
          <h1 ref={headingRef} tabIndex={-1}>
            {page.name}
          </h1>
          {versions.length > 1 && (
            <VersionPicker rows={listVersionButtons(offered, recipe)} onLeave={keepServings} />
          )}
          <RecipeSummary versions={versions} chosen={recipe} />
          <ServeWith title="Serve with" recipes={serveWith} />
          <ServeWith title="Goes with" recipes={goesWith} />
        </div>
        {recipe.picture !== '' && <ZoomPicture recipe={recipe} />}
        {recipe.picture === '' && hasPicture && <RecipePicture recipe={recipe} />}
      </header>

      <RecipeBody
        key={recipe.slug}
        recipe={recipe}
        planned={planned}
        dishes={[...serveWith, ...goesWith]}
        screenText={SCREEN_TEXT[screen]}
      />
      <PageFoot />
    </main>
  )
}

// The part to cook from. Each version keeps its own ticks. `planned` are the servings until somebody changes them here.
function RecipeBody({ recipe, planned, dishes, screenText }) {
  const { progress, saveProgress: save, saveTick } = useCookingProgress(recipe.slug)
  const servings = progress.servings ?? planned
  const factor = recipe.servings ? servings / recipe.servings : 1
  const [allergies] = useAllergies()

  // The shopping list buys for as many as the page shows.
  function changeServings(value) {
    save({ servings: value === recipe.servings ? null : value })
    changeShoppingList(({ dishes: listed }) => ({
      dishes: listed.map((dish) =>
        dish.slug === recipe.slug ? { ...dish, servings: value } : dish,
      ),
    }))
  }

  return (
    <div className="recipe-body">
      <AllergyWarning recipe={recipe} allergies={allergies} />
      <section aria-labelledby="ingredients">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="ingredients">Ingredients</h2>
          <StartAgainButton progress={progress} onChange={save} />
        </div>
        {recipe.servings && (
          <ServingsControl
            servings={servings}
            written={recipe.servings}
            hasTimesNote={recipe.kind !== 'drink'}
            onChange={changeServings}
          />
        )}
        <ShoppingToggle slug={recipe.slug} servings={servings} />
        <IngredientList
          ingredients={recipe.ingredients}
          factor={factor}
          allergies={allergies}
          ticked={progress.ticked}
          onTick={saveTick}
        />
      </section>

      <div>
        <section aria-labelledby="steps">
          <h2 id="steps">Steps</h2>
          <p className="min-h-6 text-muted">{screenText}</p>
          <StepList steps={recipe.steps} factor={factor} dishes={dishes} allergies={allergies} />
        </section>

        {recipe.notes.length > 0 && (
          <section aria-labelledby="notes" className="mt-10">
            <h2 id="notes">Notes</h2>
            <NoteList notes={recipe.notes} factor={factor} dishes={dishes} allergies={allergies} />
          </section>
        )}
      </div>
    </div>
  )
}
