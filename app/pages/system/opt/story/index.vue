<template>
  <StoryCreatorPage :student-view="route.query.studentView === '1'" />
</template>

<script setup lang="ts">
import StoryCreatorPage from "~/components/story/StoryCreatorPage.vue";

definePageMeta({
  layout: "sidebar",
});

const route = useRoute();

usePracticePageLayout(() => route.query.studentView === "1");
</script>
