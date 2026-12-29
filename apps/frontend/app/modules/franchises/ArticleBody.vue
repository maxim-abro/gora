<script setup lang="ts">
import type { ArticleNode } from '@gora/shared'
import { h, type VNodeChild } from 'vue'
import Cover from './Cover.vue'
const props = defineProps<{ body: ArticleNode }>()
function content(node: ArticleNode): VNodeChild {
  if (node.type === 'text') {
    let value: VNodeChild = node.text
    for (const mark of node.marks ?? []) {
      if (mark.type === 'link') {
        const href = mark.attrs?.href
        if (href && /^https?:\/\//i.test(href))
          value = h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, [value])
      } else value = h({ bold: 'strong', italic: 'em', underline: 'u', strike: 's' }[mark.type], [value])
    }
    return value
  }
  if (node.type === 'image' && node.attrs?.src)
    return h(Cover, { source: node.attrs.src, alt: node.attrs.alt || '', loading: 'lazy' })
  const children = node.content?.map(content) ?? []
  switch (node.type) {
    case 'heading':
      return h(node.attrs?.level === 3 ? 'h4' : 'h3', children)
    case 'orderedList':
      return h('ol', { start: node.attrs?.start }, children)
    case 'image':
      return null
    default:
      return h(
        {
          doc: 'div',
          paragraph: 'p',
          listItem: 'li',
          bulletList: 'ul',
          blockquote: 'blockquote',
          hardBreak: 'br',
          horizontalRule: 'hr',
        }[node.type],
        children,
      )
  }
}
const Body = () => content(props.body)
</script>
<template>
  <div class="prose"><Body /></div>
</template>
<style scoped>
.prose {
  font-size: 16px;
  line-height: 1.8;
  color: #d9dce6;
  overflow-wrap: anywhere;
}
.prose :deep(p) {
  margin: 1em 0;
  white-space: pre-wrap;
}
.prose :deep(:is(h3, h4)) {
  font-size: 1.35em;
  color: white;
  font-weight: 700;
  margin: 1.3em 0 0.45em;
  line-height: 1.3;
}
.prose :deep(h4) {
  font-size: 1.12em;
}
.prose :deep(a) {
  text-decoration: underline;
  color: var(--color-accent);
}
.prose :deep(ul) {
  list-style: disc;
}
.prose :deep(ol) {
  list-style: decimal;
}
.prose :deep(:is(ul, ol)) {
  padding-left: 1.5em;
}
.prose :deep(li p) {
  margin: 0.2em 0;
}
.prose :deep(blockquote) {
  border-left: 3px solid var(--color-accent);
  padding-left: 1em;
}
.prose :deep(img) {
  border-radius: 10px;
  display: block;
  margin: 1.5em auto;
  max-height: 70vh;
  max-width: 100%;
}
.prose :deep(hr) {
  border-color: var(--color-line);
  margin: 1.4em 0;
}
</style>
