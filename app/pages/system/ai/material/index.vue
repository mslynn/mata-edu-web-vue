<template>
  <ObjectRecognitionIntroPage :student-view="route.query.studentView === '1'" />
</template>

<script setup lang="ts">
import ObjectRecognitionIntroPage from "../../opt/material/index.vue";

definePageMeta({
  layout: false,
});

const route = useRoute();

usePracticePageLayout(() => route.query.studentView === "1");
</script>
