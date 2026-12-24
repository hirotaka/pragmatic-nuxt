<script setup lang="ts">
import { Field as FormischField, Form as FormischForm, type SubmitHandler, useForm } from "@formisch/vue";
import { toast } from "vue-sonner";
import { commentFormSchema } from "#layers/discussions/app/utils/discussionForms";

interface CommentCreateFormProps {
  disabled?: boolean;
  discussionId: string;
}

const props = defineProps<CommentCreateFormProps>();
const emit = defineEmits<{
  success: [];
}>();
const createComment = useCommentCreate();
const isWriting = ref(false);
const isDisabled = computed(() => props.disabled || isWriting.value);
const form = useForm({
  schema: commentFormSchema,
  initialInput: { body: "" },
  validate: "blur",
});

const handleSubmit: SubmitHandler<typeof commentFormSchema> = async (input) => {
  if (isDisabled.value) return;

  isWriting.value = true;
  try {
    await createComment(props.discussionId, input);
  }
  catch {
    return;
  }
  finally {
    isWriting.value = false;
  }

  toast.success("Comment Created");
  emit("success");
};
</script>

<template>
  <FormischForm
    id="create-comment"
    :of="form"
    @submit="handleSubmit"
  >
    <FieldGroup>
      <FormischField
        v-slot="field"
        :of="form"
        :path="['body']"
      >
        <FormischTextField
          id="body"
          v-model="field.input"
          label="Body"
          :field="field"
          :disabled="isDisabled"
          :submitted="form.isSubmitted"
          :rows="2"
        />
      </FormischField>
    </FieldGroup>
  </FormischForm>
</template>
