<template>
  <StoryReadingPage :student-view="route.query.studentView === '1'" />
</template>

<script setup lang="ts">
import StoryReadingPage from "~/components/story/StoryReadingPage.vue";

definePageMeta({
  layout: "sidebar",
});

const route = useRoute();

usePracticePageLayout(() => route.query.studentView === "1");
</script>
