// The steps. Their foods stand in the ingredients, with their signs. What a cook can skip, such as "With almonds:",
// and the dish of a card have a sign here too.

import { TextSigns } from './TextSigns.jsx'
import { TextWithAmounts } from './TextWithAmounts.jsx'

export function StepList({ steps, factor, dishes, allergies }) {
  return (
    <ol className="steps">
      {steps.map((step, index) => (
        <li key={index}>
          {step.name && (
            <h3>
              {step.name} {step.time && <span className="step-time">{step.time}</span>}
            </h3>
          )}
          <p>
            <TextWithAmounts text={step.text} factor={factor} />
          </p>
          <TextSigns
            text={step.text}
            allergens={step.allergens}
            dishes={dishes}
            allergies={allergies}
          />
        </li>
      ))}
    </ol>
  )
}
