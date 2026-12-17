<script setup lang="ts">
import type { Element, MDCParseOptions, Root } from '@nuxtjs/mdc'
import { refThrottled } from '@vueuse/core'

const props = defineProps<{
  value: string
  cacheKey: string
  streaming: boolean
}>()

// Limit reparsing of a growing paragraph, not the SDK stream or the final answer.
const preview = refThrottled(toRef(props, 'value'), 50)
const components = { pre: 'PreStream' }

// Transform both inline and reference images before the browser can request them.
function linkImages(parent: Root | Element, inLink = false) {
  for (const node of parent.children) {
    if (node.type !== 'element') continue
    if (node.tagName !== 'img') {
      linkImages(node, inLink || node.tagName === 'a')
      continue
    }
    const { src, alt } = node.properties
    node.tagName = inLink ? 'span' : 'a'
    node.properties = inLink ? {} : { href: src }
    node.children = [{ type: 'text', value: String(alt || 'Image') }]
  }
}

const parserOptions: MDCParseOptions = {
  highlight: false,
  remark: { plugins: { 'remark-mdc': false } },
  rehype: {
    options: { allowDangerousHtml: false },
    plugins: {
      'rehype-raw': false,
      'image-links': { instance: () => (tree: Root) => linkImages(tree) }
    }
  }
}
</script>

<template>
  <MDCCached
    :value="streaming ? preview : value"
    :cache-key="cacheKey"
    :components="components"
    :parser-options="parserOptions"
    class="*:first:mt-0 *:last:mb-0"
  />
</template>
