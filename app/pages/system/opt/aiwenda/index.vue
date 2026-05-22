<template>
  <AiWendaTaskWorkbench :student-view="route.query.studentView === '1'" />
</template>

<script setup lang="ts">
import AiWendaTaskWorkbench from "~/components/ai/AiWendaTaskWorkbench.vue";

definePageMeta({
  layout: false,
});

const route = useRoute();
</script>
