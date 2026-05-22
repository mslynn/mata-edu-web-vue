<template>
  <div class="student-center-wrapper">
    <div class="student-center-shell">
      <button class="student-center-back" type="button" @click="router.push('/student')">
        <svg
          class="student-center-back__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        <span>返回</span>
      </button>
    </div>
    <AiPracticeCenterPage />
  </div>
</template>

<script setup lang="ts">
import AiPracticeCenterPage from "~/pages/system/opt/index.vue";
const router = useRouter();

definePageMeta({
  layout: "blank",
});
</script>

<style scoped>
.student-center-wrapper {
  min-width: 1280px;
}

.student-center-shell {
  width: min(1920px, max(1280px, 90vw));
  margin: 0 auto;
  padding: 20px 0 0;
  box-sizing: border-box;
}

.student-center-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #5a6062;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.student-center-back__icon {
  width: 16px;
  height: 16px;
}

@media (max-width: 1700px) {
  .student-center-shell {
    width: min(1920px, max(1280px, 100vw - 80px));
  }
}

@media (max-width: 1500px) {
  .student-center-shell {
    width: min(1920px, max(1280px, 100vw - 72px));
    padding-top: 16px;
  }
}
</style>
