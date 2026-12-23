<script setup lang="ts">
import { Plus } from "@lucide/vue";

const { refreshAfterCreate } = await useDiscussionList();

const handleCreateSuccess = async (close: () => void) => {
  await refreshAfterCreate();
  close();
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
      <DiscussionCreateForm :after-save="() => handleCreateSuccess(close)" />
    </template>

    <template #submitButton>
      <Button
        type="submit"
        form="create-discussion"
        size="sm"
      >
        Submit
      </Button>
    </template>
  </FormDrawer>
</template>
