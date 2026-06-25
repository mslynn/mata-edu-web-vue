<template>
  <AgreementDocument :content="privacyPolicy" />
</template>

<script setup lang="ts">
import privacyPolicy from "~/assets/agreements/privacy-policy.md?raw";

definePageMeta({ layout: "blank" });
</script>
