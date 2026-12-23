<script setup lang="ts">
import { Plus } from "@lucide/vue";

interface CommentCreateDrawerProps {
  discussionId: string;
}

const props = defineProps<CommentCreateDrawerProps>();
const { refresh } = await useCommentList(props.discussionId);

const handleCreateSuccess = async (close: () => void) => {
  await refresh();
  close();
};
</script>

<template>
  <FormDrawer title="Create Comment">
    <template #triggerButton>
      <Button
        variant="outline"
        size="sm"
      >
        <Plus
          data-icon="inline-start"
          aria-hidden="true"
        />
        Create Comment
      </Button>
    </template>

    <template #default="{ close }">
      <CommentCreateForm
        :discussion-id="props.discussionId"
        :after-save="() => handleCreateSuccess(close)"
      />
    </template>

    <template #submitButton>
      <Button
        type="submit"
        form="create-comment"
        size="sm"
      >
        Submit
      </Button>
    </template>
  </FormDrawer>
</template>
