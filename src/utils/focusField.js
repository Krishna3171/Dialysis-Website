/** Moves focus to a named field, or to the first option of a named group. */
export function focusField(form, name) {
  const field = form.elements[name]
  const control = field instanceof RadioNodeList ? field[0] : field
  control.focus()
}
