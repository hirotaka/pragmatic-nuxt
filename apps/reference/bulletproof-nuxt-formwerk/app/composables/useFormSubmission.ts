export function useFormSubmission(submit: (event: Event) => Promise<void>) {
  const isSubmitting = ref(false);

  async function handleSubmit(event: Event) {
    event.preventDefault();
    if (isSubmitting.value) return;

    isSubmitting.value = true;
    try {
      await submit(event);
    }
    finally {
      isSubmitting.value = false;
    }
  }

  return { handleSubmit, isSubmitting };
}
