<template>
  <div class="blank-layout">
    <StudentEvaluationNoticeBridge v-if="shouldShowStudentNoticeBridge" />
    <StudentEvaluationCountdownFloating v-if="shouldShowStudentNoticeBridge" />
    <StudentBackToClassroom />
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const route = useRoute();
const shouldShowStudentNoticeBridge = computed(() => {
  if (route.path === "/student/classroom") {
    return false;
  }

  return (
    route.path.startsWith("/student") ||
    route.path === "/system/study" ||
    route.path === "/system/event"
  );
});
</script>

<style scoped>
.blank-layout {
  min-height: 100vh;
}
</style>
