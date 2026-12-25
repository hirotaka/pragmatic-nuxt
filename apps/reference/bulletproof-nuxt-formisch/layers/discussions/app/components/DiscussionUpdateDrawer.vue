<script setup lang="ts">
import { Pen } from "@lucide/vue";

interface DiscussionUpdateDrawerProps {
  discussionId: string;
}

const props = defineProps<DiscussionUpdateDrawerProps>();
const { isAdmin } = useCurrentUser();

const { data: discussion, refresh } = await useDiscussion(() => props.discussionId, { server: false });
const isRefreshing = ref(false);

const handleUpdateSuccess = async (close: () => void) => {
  isRefreshing.value = true;
  try {
    await refresh().catch(() => undefined);
    close();
  }
  finally {
    isRefreshing.value = false;
  }
};
</script>

<template>
  <FormDrawer
    v-if="isAdmin && discussion"
    :key="discussion.id"
    title="Update Discussion"
  >
    <template #triggerButton>
      <Button
        variant="outline"
        size="sm"
      >
        <Pen
          data-icon="inline-start"
          aria-hidden="true"
        />
        Update Discussion
      </Button>
    </template>

    <template #default="{ close }">
      <DiscussionUpdateForm
        :body="discussion.body"
        :discussion-id="discussion.id"
        :disabled="isRefreshing"
        :title="discussion.title"
        @success="handleUpdateSuccess(close)"
      />
    </template>

    <template #submitButton>
      <Button
        type="submit"
        form="update-discussion"
        size="sm"
        :disabled="isRefreshing"
      >
        Submit
      </Button>
    </template>
  </FormDrawer>
</template>
