<!--
 * @Author: your name
 * @Date: 2026-05-14 14:24:02
 * @LastEditTime: 2026-05-14 14:24:02
 * @LastEditors: your name
 * @Description: In User Settings Edit
 * @FilePath: \mata-edu-web\app\pages\system\opt\graffiti\index.vue
-->

<script setup lang="ts">
const route = useRoute();

definePageMeta({
  layout: false,
});

await navigateTo({
  path: "/system/opt/graffiti/spot",
  query: route.query,
}, { replace: true });
</script>
