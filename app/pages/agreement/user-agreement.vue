<template>
  <AgreementDocument :content="userAgreement" />
</template>

<script setup lang="ts">
import userAgreement from "~/assets/agreements/user-agreement.md?raw";

definePageMeta({ layout: "blank" });
</script>
