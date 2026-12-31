// One field of a form: its name, a line that says what it wants, and the field with an example in it. The error takes
// the place of the line, so nothing moves.

import { useId } from 'react'

export function FormField({ label, line, error, isOptional, rows, onChange, ...props }) {
  const id = useId()
  const Field = rows ? 'textarea' : 'input'
  const text = error || line

  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label}
        {isOptional && <span className="quiet-word"> optional</span>}
      </label>
      {text && (
        <p id={`${id}-line`} className={error ? 'field-error' : undefined}>
          {text}
        </p>
      )}
      <Field
        {...props}
        id={id}
        type={rows ? undefined : 'text'}
        rows={rows}
        aria-required={!isOptional}
        aria-invalid={error ? true : undefined}
        aria-describedby={text ? `${id}-line` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
