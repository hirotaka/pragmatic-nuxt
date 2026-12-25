<script setup lang="ts">
interface DiscussionViewProps {
  discussionId: string;
}

const props = defineProps<DiscussionViewProps>();
const { data: discussion } = await useDiscussion(() => props.discussionId);
</script>

<template>
  <Card v-if="discussion">
    <CardHeader>
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex flex-col gap-1 text-sm text-muted-foreground">
          <span>{{ formatDate(discussion.createdAt) }}</span>
          <span v-if="discussion.author">
            by {{ discussion.author.firstName }} {{ discussion.author.lastName }}
          </span>
        </div>
        <DiscussionUpdateDrawer :discussion-id="discussion.id" />
      </div>
    </CardHeader>
    <CardContent>
      <MarkdownPreview
        :value="discussion.body"
        class="text-sm"
      />
    </CardContent>
  </Card>
</template>
