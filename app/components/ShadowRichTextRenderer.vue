<template>
  <div ref="hostRef" class="shadow-rich-text-renderer"></div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{
  html: string
}>()

const hostRef = ref<HTMLDivElement | null>(null)
let contentRoot: HTMLDivElement | null = null

const ensureShadowRoot = () => {
  if (!hostRef.value) return

  const shadowRoot = hostRef.value.shadowRoot || hostRef.value.attachShadow({ mode: 'open' })

  if (!contentRoot) {
    contentRoot = document.createElement('div')
    contentRoot.className = 'rich-text-root'
    shadowRoot.appendChild(contentRoot)
  }
}

const renderHtml = () => {
  if (!contentRoot) return
  contentRoot.innerHTML = props.html || ''
}

onMounted(() => {
  ensureShadowRoot()
  renderHtml()
})

watch(
  () => props.html,
  () => {
    ensureShadowRoot()
    renderHtml()
  }
)
</script>

<style scoped>
.shadow-rich-text-renderer {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
