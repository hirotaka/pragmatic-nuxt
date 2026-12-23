<script setup lang="ts">
import { useForm } from "@formwerk/core";
import { toast } from "vue-sonner";

const props = defineProps<{ afterSave: () => Promise<void> }>();
const createDiscussion = useDiscussionCreate();
const form = useForm({
  id: "create-discussion",
  schema: createDiscussionInputSchema,
  disableHtmlValidation: true,
  scrollToInvalidFieldOnSubmit: false,
  initialValues: { title: "", body: "" },
});

const { handleSubmit, isSubmitting } = useFormSubmission(form.handleSubmit(async (data) => {
  try {
    await createDiscussion(data.toObject());
  }
  catch {
    return;
  }

  toast.success("Discussion Created");
  await props.afterSave();
}));
</script>

<template>
  <form
    :id="form.formProps.id"
    novalidate
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <FormTextField
        name="title"
        label="Title"
        type="text"
        :locked="isSubmitting"
      />
      <FormTextField
        name="body"
        label="Body"
        multiline
        :rows="5"
        :locked="isSubmitting"
      />
    </FieldGroup>
  </form>
</template>
