<template>
  <div class="event-center-page">
    <div class="event-page-breadcrumb">
      <div class="event-page-breadcrumb__trail">
        <span class="event-page-breadcrumb__link" @click="goHome">{{ $t("nav.home") }}</span>
        <span class="event-page-breadcrumb__separator">/</span>
        <span class="event-page-breadcrumb__current">{{ eventCenterTitle }}</span>
      </div>
    </div>

    <div class="event-page-content">
      <!-- 加载状态 -->
      <div v-if="iframeLoading" class="loading-container">
        <div class="loading-spinner"></div>
        <span class="loading-text">{{ $t('common.loading') }}</span>
      </div>

      <!-- iframe 容器 -->
      <iframe
        v-if="iframeUrl"
        :src="iframeUrl"
        class="event-iframe"
        :class="{ hidden: iframeLoading }"
        frameborder="0"
        allowfullscreen
        @load="onIframeLoad"
      ></iframe>

      <!-- 无链接时的提示 -->
      <div v-else-if="!iframeLoading" class="no-url-container">
        <p>{{ $t('common.noData') }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useTeacherNav } from "~/composables/api/useTeacherNav";
import { useAuth } from "~/composables/api/useAuth";

definePageMeta({
  layout: "blank"
});

const { t, locale } = useI18n();
const router = useRouter();
const { menuItems } = useTeacherNav();
const { user } = useAuth();

const getStoredEventUserInfo = () => {
  if (!import.meta.client) return null;

  try {
    const rawUserInfo = localStorage.getItem("user_info");
    return rawUserInfo ? JSON.parse(rawUserInfo) : null;
  } catch {
    return null;
  }
};

const userRoleKey = computed(() => {
  const storedUserInfo = getStoredEventUserInfo();
  return String(
    user.value?.role_key ||
      user.value?.roleKey ||
      storedUserInfo?.role_key ||
      storedUserInfo?.roleKey ||
      ""
  ).trim();
});

const isStudentSelfView = computed(() => userRoleKey.value === "student");
const eventCenterTitle = computed(() => t("studentHome.eventCenterTitle"));

const goHome = () => {
  router.push(isStudentSelfView.value ? "/student" : "/teacher");
};

if (import.meta.client) {
  setPageLayout(isStudentSelfView.value ? "default" : "sidebar");
  watch(
    userRoleKey,
    (roleKey) => {
      setPageLayout(roleKey === "student" ? "default" : "sidebar");
    },
    { immediate: true }
  );
}

// 加载状态
const iframeLoading = ref(true);

// 从菜单缓存中获取赛事中心的外部链接地址
const baseUrl = computed(() => {
  // 查找赛事中心菜单项
  const eventMenu = menuItems.value.find(
    item =>
      item.path === "/system/event" ||
      item.label?.includes("赛事") ||
      item.label?.toLowerCase().includes("event")
  );
  return eventMenu?.externalUrl || "https://mwrc.matatastudio.com/";
});

// 根据当前语言生成完整的 iframe URL
const iframeUrl = computed(() => {
  if (!baseUrl.value) return "";
  const lang = locale.value === "zh" ? "zh" : "en";
  const separator = baseUrl.value.includes("?") ? "&" : "?";
  return `${baseUrl.value}${separator}lang=${lang}`;
});

// iframe 加载完成
const onIframeLoad = () => {
  iframeLoading.value = false;
};

// 如果找不到 URL，停止加载状态
onMounted(() => {
  if (!baseUrl.value) {
    iframeLoading.value = false;
  }
});
</script>

<style scoped>
.event-center-page {
  width: 100%;
  min-height: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px 28px 32px;
  background: #f3f6fb;
  box-sizing: border-box;
}

.event-page-breadcrumb {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 18px;
  padding: 12px 18px;
  border-radius: 18px;
  border: 1px solid #dbe7f5;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 12px 28px rgba(18, 43, 73, 0.05);
}

.event-page-breadcrumb__trail {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #8b9ab0;
  font-size: 14px;
}

.event-page-breadcrumb__link {
  cursor: pointer;
  transition: color 0.2s ease;
}

.event-page-breadcrumb__link:hover {
  color: #005bc2;
}

.event-page-breadcrumb__separator {
  color: #b5c2d3;
}

.event-page-breadcrumb__current {
  color: #31445d;
  font-weight: 600;
}

.event-page-content {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.06);
}

.event-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.event-iframe.hidden {
  opacity: 0;
}

.loading-container {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.96);
  gap: 16px;
  z-index: 10;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e5e5;
  border-top-color: #ff9900;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loading-text {
  font-size: 14px;
  color: #666;
}

.no-url-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  font-size: 16px;
}
</style>
