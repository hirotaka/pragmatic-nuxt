import type { FieldElementProps } from "@formisch/vue";

export function markFieldBlurred(field: FieldElementProps) {
  // Formisch validates the entire form. Marking on focus would reveal an
  // existing error just by tabbing into an untouched field.
  field.onFocus();
  field.onBlur();
}
