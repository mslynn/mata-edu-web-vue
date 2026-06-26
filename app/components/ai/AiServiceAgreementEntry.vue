<template>
  <div class="ai-service-agreement-entry">
    <template v-if="variant === 'inline'">
      <p class="ai-service-agreement-entry__inline">
        <span>{{ prefixText }}</span>
        <button type="button" class="ai-service-agreement-entry__inline-link" @click="visible = true">
          {{ inlineLinkText }}
        </button>
      </p>
    </template>
    <button v-else type="button" class="ai-service-agreement-entry__button" @click="visible = true">
      <span class="material-symbols-outlined ai-service-agreement-entry__icon">gavel</span>
      <span>{{ label }}</span>
    </button>

    <Teleport to="body">
      <Transition name="ai-service-agreement-fade">
        <div
          v-if="visible"
          class="ai-service-agreement-dialog"
          role="dialog"
          aria-modal="true"
          :aria-label="AI_SERVICE_AGREEMENT_TITLE"
          @click.self="visible = false"
        >
          <section class="ai-service-agreement-dialog__panel">
            <header class="ai-service-agreement-dialog__header">
              <div>
                <p class="ai-service-agreement-dialog__eyebrow">Agreement Description</p>
                <h2>{{ AI_SERVICE_AGREEMENT_TITLE }}</h2>
              </div>
              <button
                type="button"
                class="ai-service-agreement-dialog__close"
                aria-label="Close Agreement Dialog"
                @click="visible = false"
              >
                ×
              </button>
            </header>

            <div class="ai-service-agreement-dialog__body">
              <section
                v-for="section in AI_SERVICE_AGREEMENT_SECTIONS"
                :key="section.title"
                class="ai-service-agreement-dialog__section"
              >
                <h3>{{ section.title }}</h3>
                <p
                  v-for="paragraph in section.paragraphs"
                  :key="paragraph.text"
                  :class="{ 'is-strong': paragraph.strong }"
                >
                  {{ paragraph.text }}
                </p>
              </section>
            </div>

            <footer class="ai-service-agreement-dialog__footer">
              <span>Updated: {{ AI_SERVICE_AGREEMENT_DATES.updatedAt }}</span>
              <span>Effective: {{ AI_SERVICE_AGREEMENT_DATES.effectiveAt }}</span>
            </footer>
          </section>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  AI_SERVICE_AGREEMENT_DATES,
  AI_SERVICE_AGREEMENT_SECTIONS,
  AI_SERVICE_AGREEMENT_TITLE,
} from "~/constants/aiServiceAgreement";

withDefaults(
  defineProps<{
    label?: string;
    inlineLinkText?: string;
    prefixText?: string;
    variant?: "button" | "inline";
  }>(),
  {
    label: "View Generative AI Service Agreement",
    inlineLinkText: "Generative AI Service Agreement",
    prefixText: "Content is AI-generated for reference only. Please comply with the ",
    variant: "button",
  },
);

const visible = ref(false);
</script>

<style scoped>
.ai-service-agreement-entry {
  display: inline-flex;
  max-width: 100%;
}

.ai-service-agreement-entry__button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 10px 14px;
  border: 1px solid rgba(59, 130, 246, 0.22);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #1d4f91;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  box-shadow: 0 10px 30px rgba(29, 79, 145, 0.08);
  transition:
    transform 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background-color 0.2s ease;
}

.ai-service-agreement-entry__button:hover {
  border-color: rgba(59, 130, 246, 0.42);
  background: #ffffff;
  box-shadow: 0 14px 34px rgba(29, 79, 145, 0.14);
  transform: translateY(-1px);
}

.ai-service-agreement-entry__icon {
  font-size: 18px;
}

.ai-service-agreement-entry__inline {
  margin: 0;
  color: #7f8da3;
  font-size: 13px;
  line-height: 1.6;
  text-align: center;
}

.ai-service-agreement-entry__inline-link {
  border: none;
  padding: 0;
  background: transparent;
  color: #4c8dff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.ai-service-agreement-entry__inline-link:hover {
  color: #2f76f5;
}

.ai-service-agreement-dialog {
  position: fixed;
  inset: 0;
  z-index: 5000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(8px);
}

.ai-service-agreement-dialog__panel {
  display: flex;
  width: min(920px, 100%);
  max-height: min(86vh, 920px);
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(191, 219, 254, 0.65);
  border-radius: 24px;
  background: #ffffff;
  box-shadow: 0 28px 80px rgba(15, 23, 42, 0.2);
}

.ai-service-agreement-dialog__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 24px 18px;
  border-bottom: 1px solid #e5eefb;
}

.ai-service-agreement-dialog__eyebrow {
  margin: 0 0 6px;
  color: #4f7bb8;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.ai-service-agreement-dialog__header h2 {
  margin: 0;
  color: #14345f;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.35;
}

.ai-service-agreement-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid #d8e5f8;
  border-radius: 999px;
  background: #f8fbff;
  color: #3f5e8b;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;
}

.ai-service-agreement-dialog__close:hover {
  border-color: #bfd5f5;
  background: #eef5ff;
  transform: translateY(-1px);
}

.ai-service-agreement-dialog__body {
  overflow-y: auto;
  padding: 22px 24px 8px;
}

.ai-service-agreement-dialog__section + .ai-service-agreement-dialog__section {
  margin-top: 20px;
}

.ai-service-agreement-dialog__section h3 {
  margin: 0 0 10px;
  color: #173b6c;
  font-size: 17px;
  font-weight: 700;
}

.ai-service-agreement-dialog__section p {
  margin: 0;
  color: #334155;
  font-size: 14px;
  line-height: 1.9;
  white-space: pre-wrap;
}

.ai-service-agreement-dialog__section p + p {
  margin-top: 10px;
}

.ai-service-agreement-dialog__section p.is-strong {
  color: #1e293b;
  font-weight: 600;
}

.ai-service-agreement-dialog__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  padding: 16px 24px 22px;
  border-top: 1px solid #e5eefb;
  color: #64748b;
  font-size: 13px;
}

.ai-service-agreement-fade-enter-active,
.ai-service-agreement-fade-leave-active {
  transition: opacity 0.2s ease;
}

.ai-service-agreement-fade-enter-from,
.ai-service-agreement-fade-leave-to {
  opacity: 0;
}

@media (max-width: 767px) {
  .ai-service-agreement-dialog {
    padding: 12px;
  }

  .ai-service-agreement-dialog__panel {
    max-height: 92vh;
    border-radius: 20px;
  }

  .ai-service-agreement-dialog__header,
  .ai-service-agreement-dialog__body,
  .ai-service-agreement-dialog__footer {
    padding-left: 16px;
    padding-right: 16px;
  }

  .ai-service-agreement-entry__button {
    padding: 9px 12px;
    font-size: 12px;
  }

  .ai-service-agreement-entry__inline {
    font-size: 12px;
  }
}
</style>
