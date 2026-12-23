<script setup lang="ts">
const props = defineProps<{
  discussionId: string;
}>();
</script>

<template>
  <Card>
    <CardHeader>
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Comments</CardTitle>
          <CardDescription>Continue the discussion with your team.</CardDescription>
        </div>
        <CommentCreateDrawer
          :key="props.discussionId"
          :discussion-id="props.discussionId"
        />
      </div>
    </CardHeader>
    <CardContent>
      <CommentList
        :key="props.discussionId"
        :discussion-id="props.discussionId"
      />
    </CardContent>
  </Card>
</template>
