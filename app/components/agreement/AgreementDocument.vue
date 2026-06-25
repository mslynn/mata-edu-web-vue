<template>
  <div class="policy-page">
    <div class="policy-container">
      <article class="policy-content" v-html="html"></article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { renderAgreementMarkdown } from "~/utils/agreementMarkdown";

const props = defineProps<{
  content: string;
}>();

const html = computed(() => renderAgreementMarkdown(props.content));
</script>

<style scoped>
.policy-page {
  min-height: 100vh;
  background: #f5f6f8;
  padding: 40px 16px;
  overflow-y: auto;
}

.policy-container {
  max-width: 800px;
  margin: 0 auto;
  background: #fff;
  border-radius: 8px;
  padding: 48px 56px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.policy-content {
  color: #4e5969;
  font-size: 15px;
  line-height: 1.9;
}

.policy-content :deep(h1) {
  margin: 0 0 32px;
  color: #1f2329;
  font-size: 26px;
  font-weight: 600;
  text-align: center;
}

.policy-content :deep(h2) {
  margin: 28px 0 12px;
  color: #1f2329;
  font-size: 18px;
  font-weight: 600;
}

.policy-content :deep(h3),
.policy-content :deep(h4),
.policy-content :deep(h5),
.policy-content :deep(h6) {
  margin: 20px 0 10px;
  color: #1f2329;
  font-size: 16px;
  font-weight: 600;
}

.policy-content :deep(p) {
  margin: 0 0 12px;
  text-align: justify;
}

.policy-content :deep(strong) {
  color: #1f2329;
  font-weight: 600;
}

.policy-content :deep(ul),
.policy-content :deep(ol) {
  margin: 8px 0 12px 20px;
  padding-left: 20px;
}

.policy-content :deep(li) {
  margin-bottom: 6px;
}

.policy-content :deep(hr) {
  margin: 20px 0;
  border: 0;
  border-top: 1px solid #e5e6eb;
}

@media (max-width: 640px) {
  .policy-page {
    padding: 20px 12px;
  }

  .policy-container {
    padding: 28px 20px;
  }
}
</style>
