<template>
  <FaceExperiencePageV2 :student-view="route.query.studentView === '1'" />
</template>

<script setup lang="ts">
import FaceExperiencePageV2 from "../../opt/face/experience2.vue";

definePageMeta({
  layout: false,
});

const route = useRoute();
</script>
