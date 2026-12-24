<script setup lang="ts">
import { Plus } from "@lucide/vue";

const { refreshAfterCreate } = await useDiscussionList();
const isRefreshing = ref(false);

const handleCreateSuccess = async (close: () => void) => {
  isRefreshing.value = true;
  try {
    await refreshAfterCreate();
    close();
  }
  finally {
    isRefreshing.value = false;
  }
};
</script>

<template>
  <FormDrawer title="Create Discussion">
    <template #triggerButton>
      <Button
        variant="outline"
        size="sm"
      >
        <Plus
          data-icon="inline-start"
          aria-hidden="true"
        />
        Create Discussion
      </Button>
    </template>

    <template #default="{ close }">
      <DiscussionCreateForm
        :disabled="isRefreshing"
        @success="handleCreateSuccess(close)"
      />
    </template>

    <template #submitButton>
      <Button
        type="submit"
        form="create-discussion"
        size="sm"
        :disabled="isRefreshing"
      >
        Submit
      </Button>
    </template>
  </FormDrawer>
</template>
