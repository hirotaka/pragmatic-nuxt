export function validateFormFieldOnBlur(field: {
  handleBlur: () => void;
  validate: (cause: "change") => unknown;
}) {
  field.handleBlur();
  // Reuse the change error so editing can clear an error first shown on blur.
  field.validate("change");
}

export function showFormFieldError(
  meta: { isBlurred: boolean; isTouched: boolean; isValid: boolean },
  hasSubmitAttempt: boolean,
) {
  return !meta.isValid && (meta.isBlurred || (meta.isTouched && hasSubmitAttempt));
}
