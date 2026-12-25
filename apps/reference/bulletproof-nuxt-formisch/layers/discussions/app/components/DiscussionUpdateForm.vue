<script setup lang="ts">
import { Field as FormischField, Form as FormischForm, type SubmitHandler, useForm } from "@formisch/vue";
import { toast } from "vue-sonner";
import { discussionFormSchema } from "#layers/discussions/app/utils/discussionForms";

interface DiscussionUpdateFormProps {
  body: string;
  disabled?: boolean;
  discussionId: string;
  title: string;
}

const props = defineProps<DiscussionUpdateFormProps>();
const emit = defineEmits<{
  success: [];
}>();
const updateDiscussion = useDiscussionUpdate(() => props.discussionId);
const isWriting = ref(false);
const isDisabled = computed(() => props.disabled || isWriting.value);
const form = useForm({
  schema: discussionFormSchema,
  initialInput: { title: props.title, body: props.body },
  validate: "blur",
});

const handleSubmit: SubmitHandler<typeof discussionFormSchema> = async (input) => {
  if (isDisabled.value) return;

  isWriting.value = true;
  try {
    await updateDiscussion(input);
  }
  catch {
    return;
  }
  finally {
    isWriting.value = false;
  }

  toast.success("Discussion Updated");
  emit("success");
};
</script>

<template>
  <FormischForm
    id="update-discussion"
    :of="form"
    @submit="handleSubmit"
  >
    <FieldGroup class="gap-6">
      <FormischField
        v-slot="field"
        :of="form"
        :path="['title']"
      >
        <FormischTextField
          id="title"
          v-model="field.input"
          label="Title"
          type="text"
          :field="field"
          :disabled="isDisabled"
          :submitted="form.isSubmitted"
        />
      </FormischField>
      <FormischField
        v-slot="field"
        :of="form"
        :path="['body']"
      >
        <FormischTextField
          id="body"
          v-model="field.input"
          label="Body"
          :rows="5"
          :field="field"
          :disabled="isDisabled"
          :submitted="form.isSubmitted"
        />
      </FormischField>
    </FieldGroup>
  </FormischForm>
</template>
