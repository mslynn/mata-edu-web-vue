<template>
  <div class="learn-page">
    <!-- 顶部导航栏 -->
    <header class="learn-header">
      <div class="header-left">
        <button class="back-btn" @click="goBack">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <span class="chapter-name">{{ chapterName }}</span>
      </div>
    </header>

    <!-- 主体内容 -->
    <div class="learn-body">
      <!-- 左侧边栏：资料 -->
      <aside class="sidebar-left" :class="{ collapsed: panelCollapsed }">
        <div class="sidebar-content">
          <div class="section-block">
            <div class="section-title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <span>资料</span>
            </div>
            <div class="resource-list">
              <template v-if="resources.length > 0">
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
                  <span class="resource-name" :title="item.fileName">{{ item.fileName }}</span>
                </div>
              </template>
              <div v-else class="empty-tip">{{ $t('common.noData') }}</div>
            </div>
          </div>
        </div>

        <button class="collapse-btn" @click="panelCollapsed = !panelCollapsed">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path :d="panelCollapsed ? 'M9 18l6-6-6-6' : 'M15 18l-6-6 6-6'" />
          </svg>
        </button>
      </aside>

      <!-- 中间预览区 -->
      <main class="preview-area">
        <div class="preview-content">
          <div v-if="previewLoading" class="preview-loading">
            <div class="spinner"></div>
            <span>{{ $t('common.loading') }}</span>
          </div>
          <div v-else-if="!selectedResource" class="empty-preview">
            <svg class="empty-svg-large" viewBox="0 0 200 200" fill="none">
              <circle cx="100" cy="100" r="80" fill="#e6f0ff" />
              <rect x="55" y="50" width="90" height="110" rx="8" fill="white" stroke="#cfd9e6" stroke-width="2" />
              <circle cx="80" cy="80" r="8" fill="#dbe6f3" />
              <line x1="95" y1="80" x2="130" y2="80" stroke="#dbe6f3" stroke-width="3" stroke-linecap="round" />
              <circle cx="80" cy="105" r="8" fill="#dbe6f3" />
              <line x1="95" y1="105" x2="125" y2="105" stroke="#dbe6f3" stroke-width="3" stroke-linecap="round" />
              <circle cx="80" cy="130" r="8" fill="#dbe6f3" />
              <line x1="95" y1="130" x2="120" y2="130" stroke="#dbe6f3" stroke-width="3" stroke-linecap="round" />
            </svg>
            <p>{{ $t('prepare.selectResourceToPreview') }}</p>
          </div>
          <template v-else>
            <div
              v-if="['word', 'ppt', 'pdf', 'image', 'excel'].includes(getFileType(selectedResource.fileName))"
              class="iframe-preview-wrapper"
            >
              <iframe :src="pptPreviewUrl" class="preview-iframe" frameborder="0" allowfullscreen></iframe>
            </div>
            <div v-else-if="getFileType(selectedResource.fileName) === 'video'" class="video-preview-wrapper">
              <video :src="selectedResource.resourceUrl" controls class="preview-video" preload="metadata">
                {{ $t('prepare.browserNotSupportVideo') }}
              </video>
            </div>
            <div v-else class="empty-preview">
              <p>{{ $t('prepare.previewNotSupported') }}</p>
            </div>
          </template>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { growthAdmin } from '~/composables/api/growth'

import docIcon from '~/assets/images/doc.png'
import xlsIcon from '~/assets/images/xls.png'
import pdfIcon from '~/assets/images/pdf.png'
import pptIcon from '~/assets/images/ppt.png'
import mp4Icon from '~/assets/images/mp4.png'
import pngIcon from '~/assets/images/png.png'

definePageMeta({ layout: 'blank' })

const route = useRoute()
const router = useRouter()
const { getTeacherCourseChapterResourceList } = growthAdmin()

const chapterId = computed(() => route.params.id as string)
const chapterName = computed(() => (route.query.chapterName as string) || '')
const panelCollapsed = ref(false)

interface ResourceItem {
  resourceId: number
  chapterId: string
  resourceType: number
  resourceCategory: number
  resourceName: string
  ossId: string
  fileName: string
  resourceUrl?: string
}

const resources = ref<ResourceItem[]>([])
const selectedResource = ref<ResourceItem | null>(null)
const previewLoading = ref(false)
const pptPreviewUrl = ref('')

const base64Encode = (str: string): string => {
  if (typeof window !== 'undefined') {
    return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16))))
  }
  return str
}

const config = useRuntimeConfig()
const getPptPreviewUrl = (url: string): string => {
  const previewBaseUrl = (config.public.previewBaseUrl as string)?.trim() || 'http://192.168.0.145:8012'
  return `${previewBaseUrl}/onlinePreview?url=${encodeURIComponent(base64Encode(url))}`
}

onMounted(async () => {
  if (chapterId.value) {
    await loadChapterResources(chapterId.value)
  }
})

const goBack = () => router.back()

const loadChapterResources = async (id: string) => {
  try {
    const data = await getTeacherCourseChapterResourceList(id)
    if (data) {
      resources.value = data || []
      if (resources.value.length > 0 && resources.value[0]) {
        selectResource(resources.value[0])
      }
    }
  } catch (error) {
    console.error('Failed to load chapter resources:', error)
  }
}

const getFileType = (fileName: string) => {
  const ext = fileName?.split('.').pop()?.toLowerCase() || ''
  const typeMap: Record<string, string> = {
    doc: 'word', docx: 'word',
    ppt: 'ppt', pptx: 'ppt',
    xls: 'excel', xlsx: 'excel',
    pdf: 'pdf',
    jpg: 'image', jpeg: 'image', png: 'image', gif: 'image', bmp: 'image', webp: 'image', svg: 'image',
    mp4: 'video', mov: 'video', webm: 'video'
  }
  return typeMap[ext] || 'default'
}

const getFileIconSrc = (type: string) => {
  const iconMap: Record<string, string> = {
    word: docIcon,
    excel: xlsIcon,
    ppt: pptIcon,
    pdf: pdfIcon,
    video: mp4Icon,
    image: pngIcon
  }
  return iconMap[type] || docIcon
}

const selectResource = async (item: ResourceItem) => {
  if (selectedResource.value?.resourceId === item.resourceId) return
  pptPreviewUrl.value = ''
  selectedResource.value = item
  previewLoading.value = true

  try {
    const fileType = getFileType(item.fileName)
    if (['word', 'ppt', 'pdf', 'image', 'excel'].includes(fileType) && item.resourceUrl) {
      pptPreviewUrl.value = getPptPreviewUrl(item.resourceUrl)
    }
    previewLoading.value = false
  } catch (error) {
    console.error('Failed to load preview:', error)
    previewLoading.value = false
  }
}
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

/* 顶部导航 */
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

.back-btn:hover { background: rgba(255, 255, 255, 0.25); }

.chapter-name {
  color: white;
  font-size: 14px;
  font-weight: 500;
}

/* 主体 */
.learn-body {
  flex: 1;
  width: min(1920px, max(var(--classroom-min-width), 100%));
  min-width: var(--classroom-min-width);
  margin: 0 auto;
  display: flex;
  overflow: hidden;
}

/* 左侧栏 */
.sidebar-left {
  width: 260px;
  background: white;
  border-right: 1px solid var(--classroom-border);
  display: flex;
  flex-direction: column;
  position: relative;
  transition: width 0.3s;
}

.sidebar-left.collapsed { width: 0; }
.sidebar-left.collapsed .sidebar-content {
  opacity: 0;
  pointer-events: none;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  transition: opacity 0.2s;
}

.collapse-btn {
  position: absolute;
  top: 50%;
  right: -12px;
  transform: translateY(-50%);
  width: 24px;
  height: 48px;
  background: white;
  border: 1px solid var(--classroom-border);
  border-radius: 0 4px 4px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.section-block { border-bottom: 1px solid rgba(174, 179, 181, 0.2); }

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  background: #f8f9fa;
}

.resource-list { padding: 8px 12px; }

.resource-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  color: #333;
}

.resource-item:hover { background: var(--classroom-primary-soft); }
.resource-item.active {
  background: var(--classroom-primary-light);
  color: var(--classroom-primary);
}

.resource-icon {
  width: 30px;
  height: 30px;
  flex-shrink: 0;
  object-fit: contain;
}

.resource-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-tip {
  padding: 8px;
  color: #999;
  font-size: 12px;
  text-align: center;
}

/* 预览区 */
.preview-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #eef1f5;
  position: relative;
}

.preview-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.iframe-preview-wrapper {
  width: 100%;
  height: 100%;
}

.preview-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.video-preview-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #000;
}

.preview-video {
  max-width: 100%;
  max-height: 100%;
}

.empty-preview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  gap: 16px;
}

.empty-preview p { margin: 0; font-size: 14px; }

.empty-svg-large {
  width: 140px;
  height: 140px;
}

/* 加载 */
.preview-loading {
  width: 100%;
  height: 100%;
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
  to { transform: rotate(360deg); }
}
</style>
