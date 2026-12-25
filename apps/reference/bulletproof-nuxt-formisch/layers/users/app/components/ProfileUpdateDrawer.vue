<script setup lang="ts">
import { Pen } from "@lucide/vue";

const { user } = useCurrentUser();
const profile = computed(() => ({
  email: user.value?.email ?? "",
  firstName: user.value?.firstName ?? "",
  lastName: user.value?.lastName ?? "",
  bio: user.value?.bio ?? "",
}));
</script>

<template>
  <FormDrawer
    :key="user?.id"
    title="Update Profile"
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
        Update Profile
      </Button>
    </template>

    <template #default="{ close }">
      <ProfileUpdateForm
        :profile="profile"
        @success="close"
      />
    </template>

    <template #submitButton>
      <Button
        type="submit"
        form="update-profile"
        size="sm"
      >
        Submit
      </Button>
    </template>
  </FormDrawer>
</template>
