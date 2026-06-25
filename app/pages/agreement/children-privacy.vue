<template>
  <AgreementDocument :content="childrenPrivacy" />
</template>

<script setup lang="ts">
import childrenPrivacy from "~/assets/agreements/children-privacy.md?raw";

definePageMeta({ layout: "blank" });
</script>
