<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError<{ loggedOut?: boolean }> }>()
const title = computed(() => props.error.statusCode === 404 ? 'Page not found' : 'Could not open this page')
const description = computed(() => {
  if (props.error.statusCode === 404) return 'This page could not be found.'
  if (props.error.data?.loggedOut) return 'You are logged out, but the home page could not be opened.'
  return 'Please try again or return to the home page.'
})

useSeoMeta({ title, description })

useHead({
  htmlAttrs: {
    lang: 'en'
  }
})

function handleError() {
  return clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-screen flex-col items-center justify-center gap-6 bg-background text-foreground">
    <p class="text-8xl font-bold">
      {{ error.statusCode }}
    </p>
    <h1 class="text-xl font-semibold">
      {{ title }}
    </h1>
    <p class="text-lg text-muted-foreground">
      {{ description }}
    </p>
    <button
      class="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
      @click="handleError"
    >
      Go back home
    </button>
  </div>
</template>
