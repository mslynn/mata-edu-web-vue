<template>
  <div class="learn-page">
    <header class="learn-header">
      <div class="header-left">
        <button class="back-btn" @click="goBack">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div class="header-meta">
          <span class="chapter-name">{{ chapterName || currentChapterName || courseName }}</span>
          <span v-if="courseName" class="course-name">{{ courseName }}</span>
        </div>
      </div>
    </header>

    <div class="learn-body">
      <main class="preview-area">
        <div class="preview-content">
          <div class="learn-richtext-view">
            <div class="learn-richtext-header">
              <div class="learn-richtext-meta">
                <span class="learn-richtext-course">{{ courseName || t("growth.teacherTraining") }}</span>
                <span class="learn-richtext-divider">/</span>
                <span class="learn-richtext-chapter">{{ chapterName || currentChapterName || t("common.noData") }}</span>
              </div>
            </div>

            <div v-if="lessonPlanLoading" class="preview-loading">
              <div class="spinner"></div>
              <span>{{ t("common.loading") }}</span>
            </div>
            <div v-else-if="lessonPlanHtml" class="lesson-plan-surface learn-lesson-plan-surface">
              <ShadowRichTextRenderer class="lesson-plan-content learn-lesson-plan-content" :html="lessonPlanHtml" />
            </div>
            <div v-else class="empty-preview">
              <p>{{ t("common.noData") }}</p>
            </div>
          </div>
        </div>
      </main>
    </div>

    <Transition name="drawer">
      <aside v-if="resourceDrawerVisible" class="resource-sidebar">
        <div class="resource-sidebar__inner">
          <div class="resource-sidebar__nav">
            <button class="resource-nav-item active" type="button">
              <span class="resource-nav-item__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                </svg>
              </span>
              <span class="resource-nav-item__label">资料</span>
            </button>
          </div>

          <div class="resource-sidebar__panel">
            <div class="resource-sidebar__body">
              <div v-if="resources.length > 0" class="resource-sidebar__list">
                <div
                  v-for="item in resources"
                  :key="item.resourceId"
                  class="resource-item"
                  :class="{ active: selectedResource?.resourceId === item.resourceId }"
                  @click="selectResource(item)"
                >
                  <img
                    class="resource-icon"
                    :src="getFileIconSrc(getFileType(item.fileName))"
                    :alt="getFileType(item.fileName)"
                  />
                  <div class="item-info">
                    <span class="item-name" :title="item.fileName">{{ item.fileName }}</span>
                  </div>
                </div>
              </div>
              <div v-else class="resource-sidebar__empty">{{ t("common.noData") }}</div>
            </div>
          </div>
        </div>
      </aside>
    </Transition>

    <button
      class="resource-fab"
      @click="resourceDrawerVisible = !resourceDrawerVisible"
      :aria-pressed="resourceDrawerVisible"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"></path>
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import ShadowRichTextRenderer from "~/components/ShadowRichTextRenderer.vue";
import { growthAdmin } from "~/composables/api/growth";

import docIcon from "~/assets/images/doc.png";
import xlsIcon from "~/assets/images/xls.png";
import pdfIcon from "~/assets/images/pdf.png";
import pptIcon from "~/assets/images/ppt.png";
import mp4Icon from "~/assets/images/mp4.png";
import pngIcon from "~/assets/images/png.png";

definePageMeta({ layout: "blank" });

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const { getTeacherCourseDetail, getTeacherCourseChapterResourceList } = growthAdmin();

const chapterId = computed(() => String(route.params.id || ""));
const chapterName = computed(() => String(route.query.chapterName || ""));
const courseName = computed(() => String(route.query.courseName || ""));
const courseId = computed(() => String(route.query.courseId || ""));

const resourceDrawerVisible = ref(false);
const lessonPlanLoading = ref(false);
const lessonPlanHtml = ref("");
const currentChapterName = ref("");

interface ChapterItem {
  id: string;
  name: string;
  lessonPlan?: string;
}

interface ResourceItem {
  resourceId: number;
  chapterId: string;
  resourceType: number;
  resourceCategory: number;
  resourceName: string;
  ossId: string;
  fileName: string;
  resourceUrl?: string;
}

const resources = ref<ResourceItem[]>([]);
const selectedResource = ref<ResourceItem | null>(null);
const chapterList = ref<ChapterItem[]>([]);

const decodeHtmlEntities = (content: string) => {
  if (!content) return "";
  if (import.meta.client) {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = content;
    return textarea.value;
  }

  return content
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
};

const decodeBase64Utf8 = (value: string) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").replace(/\s+/g, "");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
};

const findLessonPlanHtml = (payload: unknown): string => {
  if (typeof payload === "string") {
    const content = payload.trim();
    if (!content) return "";
    if (/[<][a-z!/]/i.test(content) || content.includes("&nbsp;")) {
      return content;
    }
    return "";
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const html = findLessonPlanHtml(item);
      if (html) return html;
    }
    return "";
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const preferredKeys = ["html", "content", "lessonPlan", "value", "htmlContent", "richText"];
    for (const key of preferredKeys) {
      const html = findLessonPlanHtml(record[key]);
      if (html) return html;
    }

    for (const value of Object.values(record)) {
      const html = findLessonPlanHtml(value);
      if (html) return html;
    }
  }

  return "";
};

const normalizeLessonPlanHtml = (content: string) => {
  const decoded = decodeHtmlEntities(content || "").trim();
  if (!decoded) return "";

  const blockMatch = decoded.match(/<!--\s*MATA_LESSON_BLOCK:([\s\S]+?)-->/);
  if (!blockMatch?.[1]) {
    return decoded;
  }

  try {
    const decodedPayload = decodeBase64Utf8(blockMatch[1].trim());
    if (/[<][a-z!/]/i.test(decodedPayload)) {
      return decodedPayload;
    }

    const parsed = JSON.parse(decodedPayload);
    const extractedHtml = findLessonPlanHtml(parsed);
    if (extractedHtml) {
      return extractedHtml;
    }

    return decoded.replace(/<!--\s*MATA_LESSON_BLOCK:[\s\S]+?-->/g, "").trim();
  } catch (error) {
    console.error("解析 growth lessonPlan 失败:", error);
    return decoded.replace(/<!--\s*MATA_LESSON_BLOCK:[\s\S]+?-->/g, "").trim();
  }
};

const renderLessonPlan = async () => {
  lessonPlanLoading.value = true;
  try {
    const currentChapter = chapterList.value.find((item) => item.id === chapterId.value);
    currentChapterName.value = currentChapter?.name || chapterName.value;
    lessonPlanHtml.value = normalizeLessonPlanHtml(currentChapter?.lessonPlan || "");
  } finally {
    lessonPlanLoading.value = false;
  }
};

const loadCourseDetail = async () => {
  if (!courseId.value) {
    lessonPlanHtml.value = "";
    currentChapterName.value = chapterName.value;
    return;
  }

  try {
    const data = await getTeacherCourseDetail(courseId.value);
    chapterList.value = (data?.chapters || data?.chapterList || []).map((item: any) => ({
      id: String(item.chapterId || item.id || ""),
      name: item.chapterName || item.name || "",
      lessonPlan: String(item.lessonPlan || ""),
    }));
    await renderLessonPlan();
  } catch (error) {
    console.error("加载 growth 课程详情失败:", error);
    lessonPlanHtml.value = "";
    currentChapterName.value = chapterName.value;
  }
};

const loadChapterResources = async () => {
  if (!chapterId.value) return;
  try {
    const data = await getTeacherCourseChapterResourceList(chapterId.value);
    resources.value = data || [];
    if (resources.value.length > 0 && resources.value[0]) {
      selectedResource.value = resources.value[0];
    }
  } catch (error) {
    console.error("加载 growth 章节资源失败:", error);
    resources.value = [];
  }
};

const selectResource = (item: ResourceItem) => {
  selectedResource.value = item;
};

const getFileType = (fileName: string) => {
  const ext = fileName?.split(".").pop()?.toLowerCase() || "";
  const typeMap: Record<string, string> = {
    doc: "word",
    docx: "word",
    ppt: "ppt",
    pptx: "ppt",
    xls: "excel",
    xlsx: "excel",
    pdf: "pdf",
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    bmp: "image",
    webp: "image",
    svg: "image",
    mp4: "video",
    mov: "video",
    webm: "video",
  };
  return typeMap[ext] || "default";
};

const getFileIconSrc = (type: string) => {
  const iconMap: Record<string, string> = {
    word: docIcon,
    excel: xlsIcon,
    ppt: pptIcon,
    pdf: pdfIcon,
    video: mp4Icon,
    image: pngIcon,
  };
  return iconMap[type] || docIcon;
};

const goBack = () => router.back();

onMounted(async () => {
  await Promise.allSettled([loadCourseDetail(), loadChapterResources()]);
});
</script>

<style scoped>
.learn-page {
  --classroom-min-width: 1280px;
  --classroom-primary: #005bc2;
  --classroom-primary-hover: #004a9f;
  --classroom-primary-soft: #f4f8ff;
  --classroom-primary-light: #e6f0ff;
  --classroom-border: rgba(174, 179, 181, 0.28);
  height: 100vh;
  min-width: var(--classroom-min-width);
  display: flex;
  flex-direction: column;
  overflow-x: auto;
  overflow-y: hidden;
  background: #f8f9fa;
  color: #2e3335;
  font-family: "Manrope", "PingFang SC", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.learn-header {
  height: 50px;
  width: 100%;
  min-width: var(--classroom-min-width);
  background: linear-gradient(135deg, var(--classroom-primary) 0%, var(--classroom-primary-hover) 100%);
  display: flex;
  align-items: center;
  padding: 0 16px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.back-btn {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 8px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

.chapter-name {
  color: white;
  font-size: 14px;
  font-weight: 600;
}

.course-name {
  color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
}

.learn-body {
  flex: 1;
  width: min(1920px, max(var(--classroom-min-width), 100%));
  min-width: var(--classroom-min-width);
  margin: 0 auto;
  display: flex;
  overflow: hidden;
}

.preview-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  position: relative;
}

.preview-content {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  min-height: 0;
  overflow-y: auto;
}

.learn-richtext-view {
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px;
  box-sizing: border-box;
  background: #f8f9fa;
}

.learn-richtext-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.learn-richtext-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #7a8aa0;
  font-size: 13px;
  font-weight: 500;
}

.learn-richtext-course,
.learn-richtext-chapter {
  color: #415167;
}

.learn-richtext-divider {
  color: #b6c1ce;
}

.lesson-plan-surface {
  flex: 1;
  min-height: 0;
  width: 100%;
  background: #ffffff;
  border: 1px solid #e7edf7;
  border-radius: 24px;
  box-shadow: 0 18px 38px rgba(15, 40, 84, 0.08);
  overflow: hidden;
}

.lesson-plan-content {
  width: 100%;
  min-height: 100%;
}

.learn-lesson-plan-surface {
  padding: 0;
}

.learn-lesson-plan-content {
  min-height: 100%;
}

.empty-preview {
  width: 100%;
  height: 100%;
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  gap: 16px;
}

.empty-preview p {
  margin: 0;
}

.preview-loading {
  width: 100%;
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #666;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e5e5;
  border-top-color: var(--classroom-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.resource-sidebar {
  position: fixed;
  top: 92px;
  right: 24px;
  bottom: 92px;
  width: 392px;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid #e7edf7;
  border-radius: 28px;
  box-shadow: 0 18px 38px rgba(15, 40, 84, 0.08);
  overflow: hidden;
  z-index: 40;
}

.resource-sidebar__inner {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: row-reverse;
}

.resource-sidebar__nav {
  width: 88px;
  flex-shrink: 0;
  padding: 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-left: 1px solid #edf2f8;
  background: linear-gradient(180deg, #fcfdff 0%, #f4f7fc 100%);
}

.resource-nav-item {
  position: relative;
  min-height: 84px;
  padding: 12px 6px;
  border: none;
  border-radius: 18px;
  background: linear-gradient(160deg, #4b8eff 0%, #2d66ed 55%, #1a4fd1 100%);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 14px 26px rgba(45, 102, 237, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.28);
}

.resource-nav-item__icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
}

.resource-nav-item__icon svg {
  width: 20px;
  height: 20px;
}

.resource-nav-item__label {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.35;
  text-align: center;
}

.resource-sidebar__panel {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.resource-sidebar__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}

.resource-sidebar__list {
  display: flex;
  flex-direction: column;
}

.resource-sidebar__empty {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #97a3b5;
  font-size: 14px;
}

.resource-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid #edf2f8;
  background: #ffffff;
  cursor: pointer;
}

.resource-item + .resource-item {
  margin-top: 10px;
}

.resource-item.active {
  border-color: rgba(45, 102, 237, 0.28);
  background: #f8fbff;
  box-shadow: inset 0 0 0 1px rgba(45, 102, 237, 0.06);
}

.resource-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  object-fit: contain;
}

.item-info {
  min-width: 0;
  flex: 1;
}

.item-name {
  display: block;
  color: #2c3748;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  word-break: break-all;
}

.resource-fab {
  position: fixed;
  right: 28px;
  bottom: 28px;
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #2d66ed 0%, #1657ea 100%);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 18px 34px rgba(45, 102, 237, 0.28);
  cursor: pointer;
  z-index: 45;
}

.resource-fab svg {
  width: 22px;
  height: 22px;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateX(16px);
}
</style>
