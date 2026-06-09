<template>
  <FaceIntroPage :student-view="route.query.studentView === '1'" />
</template>

<script setup lang="ts">
import FaceIntroPage from "../../opt/face/index.vue";

definePageMeta({
  layout: false,
});

const route = useRoute();

usePracticePageLayout(() => route.query.studentView === "1");
</script>
