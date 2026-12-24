<script setup lang="ts">
useHead({
  title: "Discussions",
});
</script>

<template>
  <PageContent
    title="Discussions"
    description="Create, update, and moderate team discussions."
  >
    <template #actions>
      <DiscussionCreateDrawer />
    </template>
    <DiscussionList />
  </PageContent>
</template>
