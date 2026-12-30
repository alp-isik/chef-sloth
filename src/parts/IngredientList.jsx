// The ingredients, each with a box to tick. One that can be left out says "optional". One with a recipe of its
// own has a link to it, and says "or buy it" when shops sell it. One with something that the person can not eat
// says so. `ticked` has the texts from the recipe file, so a tick stays right when the servings change or a line
// above it is added.

import { Fragment } from 'react'
import { markOf } from '../allergyWarnings.js'
import { scaleIngredient } from '../amounts/amounts.js'
import { AllergyMark } from './AllergyMark.jsx'
import { PageLink } from './PageLink.jsx'

export function IngredientList({ ingredients, factor, allergies, ticked, onTick }) {
  return (
    <ul className="ingredients">
      {ingredients.map((ingredient) => {
        const { text, slug, optional, bought } = ingredient
        const { amount, name } = scaleIngredient(text, factor)
        const quietWords = [
          optional && (bought ? 'optional,' : 'optional'),
          bought && 'or buy it',
        ].filter(Boolean)
        return (
          <li key={text}>
            <label>
              <input
                type="checkbox"
                checked={ticked.includes(text)}
                onChange={(event) => onTick(text, event.target.checked)}
              />
              <span>
                {amount && <strong className="whitespace-nowrap">{amount}</strong>} {name}
                {quietWords.map((word) => (
                  <Fragment key={word}>
                    {' '}
                    <span className="quiet-word">{word}</span>
                  </Fragment>
                ))}
                <AllergyMark mark={markOf(ingredient, allergies)} />
              </span>
            </label>
            {slug && (
              <PageLink slug={slug} className="text-link">
                Recipe<span className="sr-only"> for {name}</span>
              </PageLink>
            )}
          </li>
        )
      })}
    </ul>
  )
}
