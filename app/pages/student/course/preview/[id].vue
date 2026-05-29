<template>
  <div class="preview-page">
    <header class="preview-toolbar">
      <div class="preview-toolbar__left">
        <button type="button" class="preview-back-btn" @click="goBack">
          <svg class="preview-back-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7"></path>
          </svg>
        </button>
        <div class="chapter-dropdown" :class="{ open: dropdownOpen }">
          <button class="dropdown-trigger" @click.stop="dropdownOpen = !dropdownOpen">
            <span class="dropdown-text">{{ currentChapterName }}</span>
            <svg class="dropdown-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>
          <Transition name="dropdown">
            <div class="dropdown-menu" v-if="dropdownOpen">
              <div
                v-for="chapter in chapterList"
                :key="chapter.id"
                class="dropdown-item"
                :class="{ active: chapter.id === currentChapterId }"
                @click="selectChapter(chapter)"
              >
                {{ chapter.name }}
              </div>
            </div>
          </Transition>
        </div>
      </div>
      <div class="preview-toolbar__center">
        <span class="preview-course-name">{{ courseInfo.name }}</span>
      </div>
      <div class="preview-toolbar__right"></div>
    </header>

    <div class="preview-body">
      <!-- 左侧资源列表 -->
      <div class="left-sidebar" :class="{ collapsed: panelCollapsed }">
        <!-- 资源列表面板 -->
        <div class="resource-panel">
          <div class="resource-list">
            <template v-if="resources.length > 0">
              <div v-for="group in resources" :key="group.resourceName" class="resource-section">
                <div class="section-header" @click="toggleSection(group.resourceName)">
                  <svg class="section-arrow" :class="{ expanded: expandedSections[group.resourceName] }"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                  <span>{{ group.resourceName }} ({{ group.resourceList?.length || 0 }})</span>
                </div>
                <div v-if="expandedSections[group.resourceName]" class="section-content">
                  <div v-for="item in group.resourceList" :key="item.resourceId" class="resource-item"
                    :class="{ active: selectedResource?.id === item.resourceId }"
                    @click="handleSelectResource(item)">
                    <div class="item-icon" :class="getIconClass(item.fileName)">
                      {{ getIconText(item.fileName) }}
                    </div>
                    <div class="item-info">
                      <span class="item-name">{{ item.fileName }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <div v-else class="empty-content">
              <p class="empty-text">{{ $t('common.noData') }}</p>
            </div>
          </div>
        </div>

        <!-- 折叠按钮 -->
        <button class="collapse-btn" @click="panelCollapsed = !panelCollapsed">
          <svg class="collapse-icon" :class="{ rotated: panelCollapsed }" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
      </div>

      <!-- 右侧预览区域 - 使用通用组件 -->
      <div class="preview-area">
        <FilePreview 
          :resource="selectedResource" 
          :loading="loading"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { cursorAdmin } from '~/composables/api/curosr'
import { useFilePreview } from '~/composables/useFilePreview'

definePageMeta({ layout: 'blank' })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { getCursorDetail, getChapterResourceList } = cursorAdmin()

// 使用文件预览 composable
const { 
  selectedResource, 
  loading, 
  selectResource, 
  clearPreview,
  getFileType,
  getIconClass: getIconClassByType 
} = useFilePreview()

const courseInfo = ref({ name: '' })
const chapterList = ref<{ id: string; name: string }[]>([])
const currentChapterId = ref<string>('')
const dropdownOpen = ref(false)
const panelCollapsed = ref(false)

// 资源数据
interface ResourceItem {
  resourceId: number
  chapterId: string
  resourceType?: number
  resourceCategory: number
  resourceName: string
  ossId: string
  fileName: string
  resourceUrl?: string
}
interface ResourceGroup {
  resourceCategory: number | null
  resourceName: string
  resourceList: ResourceItem[]
}

const resources = ref<ResourceGroup[]>([])
const expandedSections = reactive<Record<string, boolean>>({})

// 获取图标类名
const getIconClass = (fileName: string) => {
  const type = getFileType(fileName)
  const iconMap: Record<string, string> = {
    word: 'icon-word',
    ppt: 'icon-ppt',
    pdf: 'icon-pdf',
    excel: 'icon-excel',
    image: 'icon-image',
    video: 'icon-video',
  }
  return iconMap[type] || 'icon-default'
}

// 获取图标文字
const getIconText = (fileName: string) => {
  const type = getFileType(fileName)
  const textMap: Record<string, string> = {
    word: 'W',
    ppt: 'P',
    pdf: 'PDF',
    excel: 'X',
    image: '图',
    video: '视',
  }
  return textMap[type] || '?'
}

// 选择资源
const handleSelectResource = (item: ResourceItem) => {
  selectResource({
    id: item.resourceId,
    name: item.fileName,
    url: item.resourceUrl || ''
  })
}

// 点击外部关闭下拉框
const closeDropdown = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.chapter-dropdown')) {
    dropdownOpen.value = false
  }
}

onMounted(async () => {
  document.addEventListener('click', closeDropdown)

  try {
    const data = await getCursorDetail(String(route.params.id))
    if (data) {
      courseInfo.value.name = data.courseName || ''
      if (data.chapterList && Array.isArray(data.chapterList)) {
        chapterList.value = data.chapterList.map((c: any, idx: number) => ({
          id: String(c.chapterId || idx + 1),
          name: c.chapterName || `${t('course.chapter')}${idx + 1}`
        }))

        // 从 URL 获取 chapterId 或默认选中第一个
        const urlChapterId = route.query.chapterId ? String(route.query.chapterId) : null
        if (urlChapterId && chapterList.value.some(c => c.id === urlChapterId)) {
          currentChapterId.value = urlChapterId
        } else if (chapterList.value.length > 0 && chapterList.value[0]) {
          currentChapterId.value = chapterList.value[0].id
        }

        if (currentChapterId.value) {
          await loadChapterResources(currentChapterId.value)
        }
      }
    }
  } catch (error) {
    console.error('Failed to load course details:', error)
  }
})

onUnmounted(() => document.removeEventListener('click', closeDropdown))

const goBack = () => router.back()

const currentChapterName = computed(() => {
  const chapter = chapterList.value.find(c => c.id === currentChapterId.value)
  return chapter?.name || t('prepare.selectChapter')
})

const selectChapter = async (chapter: { id: string; name: string }) => {
  currentChapterId.value = chapter.id
  dropdownOpen.value = false
  clearPreview() // 清空预览
  await loadChapterResources(chapter.id)
}

// 加载章节资源（学生只能看教学资源 resourceType=1）
const loadChapterResources = async (chapterId: string) => {
  try {
    const data = await getChapterResourceList(chapterId)
    if (data) {
      resources.value = data || []
      resources.value.forEach(group => {
        if (expandedSections[group.resourceName] === undefined) {
          expandedSections[group.resourceName] = true
        }
      })
      
      // 自动选中第一个资源
      const firstGroup = resources.value[0]
      const firstResource = firstGroup?.resourceList?.[0]
      if (firstResource) {
        handleSelectResource(firstResource)
      }
    }
  } catch (error) {
    console.error('Failed to load chapter resources:', error)
  }
}

const toggleSection = (name: string) => {
  expandedSections[name] = !expandedSections[name]
}
</script>

<style scoped>
.preview-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(75, 142, 255, 0.18), transparent 26%),
    linear-gradient(180deg, #f4f8ff 0%, #f8f9fa 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.preview-toolbar {
  height: 56px;
  padding: 0 20px;
  background: linear-gradient(90deg, #005bc2 0%, #2d7ef7 100%);
  color: #ffffff;
  box-shadow: 0 10px 30px rgba(0, 91, 194, 0.18);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.preview-toolbar__left,
.preview-toolbar__right {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 240px;
}

.preview-toolbar__center {
  flex: 1;
  display: flex;
  justify-content: center;
  min-width: 0;
}

.preview-back-btn {
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.preview-back-btn:hover {
  background: rgba(255, 255, 255, 0.22);
  border-color: rgba(255, 255, 255, 0.42);
  transform: translateY(-1px);
}

.preview-back-btn__icon {
  width: 18px;
  height: 18px;
}

.chapter-dropdown { position: relative; }
.dropdown-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 220px;
  height: 38px;
  padding: 0 14px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.dropdown-trigger:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.dropdown-text {
  flex: 1;
  min-width: 0;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-arrow { width: 16px; height: 16px; transition: transform 0.2s; }
.chapter-dropdown.open .dropdown-arrow { transform: rotate(180deg); }
.dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 8px;
  background: #ffffff;
  border: 1px solid #d8e6fb;
  border-radius: 14px;
  box-shadow: 0 18px 38px rgba(18, 43, 73, 0.14);
  min-width: 240px;
  z-index: 100;
  max-height: 300px;
  overflow-y: auto;
  padding: 8px;
}
.dropdown-item {
  padding: 10px 14px;
  cursor: pointer;
  font-size: 14px;
  color: #3c4a5d;
  border-radius: 10px;
}
.dropdown-item:hover { background: #f4f8ff; }
.dropdown-item.active {
  color: #005bc2;
  background: #eaf3ff;
  font-weight: 600;
}

.preview-course-name {
  display: inline-flex;
  align-items: center;
  max-width: min(58vw, 720px);
  height: 38px;
  padding: 0 18px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.preview-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  padding: 14px 16px 16px;
  gap: 14px;
}

.left-sidebar {
  width: 280px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #dbe7f5;
  border-radius: 18px;
  display: flex;
  position: relative;
  transition: width 0.3s;
  box-shadow: 0 12px 28px rgba(18, 43, 73, 0.06);
}
.left-sidebar.collapsed { width: 0; }
.left-sidebar.collapsed .resource-panel { display: none; }

.resource-panel {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px;
}

.resource-section { margin-bottom: 8px; }
.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #31445d;
  border-radius: 10px;
  transition: background 0.2s ease, color 0.2s ease;
}
.section-header:hover {
  background: #f4f8ff;
  color: #005bc2;
}
.section-arrow {
  width: 16px;
  height: 16px;
  transition: transform 0.2s;
  transform: rotate(-90deg);
}
.section-arrow.expanded { transform: rotate(0); }

.section-content { padding-left: 24px; }

.resource-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  border-radius: 12px;
  margin-bottom: 4px;
  border: 1px solid transparent;
  transition: background 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}
.resource-item:hover {
  background: #f7fbff;
  border-color: #dce9fb;
  transform: translateX(2px);
}
.resource-item.active {
  background: #edf5ff;
  border: 1px solid #9bc2ff;
  box-shadow: inset 0 0 0 1px rgba(0, 91, 194, 0.08);
}

.item-icon {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: bold;
  color: white;
  flex-shrink: 0;
}
.icon-word { background: #2B579A; }
.icon-ppt { background: #D24726; }
.icon-pdf { background: #F40F02; }
.icon-excel { background: #217346; }
.icon-image { background: #4CAF50; }
.icon-video { background: #9C27B0; }
.icon-default { background: #999; }

.item-info { flex: 1; min-width: 0; }
.item-name {
  font-size: 13px;
  color: #31445d;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collapse-btn {
  position: absolute;
  right: -14px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 52px;
  background: #ffffff;
  border: 1px solid #dbe7f5;
  border-radius: 0 12px 12px 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  box-shadow: 0 10px 22px rgba(18, 43, 73, 0.08);
}
.collapse-btn:hover { background: #f4f8ff; }
.collapse-icon { width: 16px; height: 16px; transition: transform 0.3s; }
.collapse-icon.rotated { transform: rotate(180deg); }

.preview-area {
  flex: 1;
  overflow: hidden;
  min-width: 0;
  border-radius: 22px;
  border: 1px solid #dbe7f5;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 12px 28px rgba(18, 43, 73, 0.06);
}

.empty-content {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
}
.empty-text { color: #999; font-size: 14px; }

/* 下拉动画 */
.dropdown-enter-active, .dropdown-leave-active {
  transition: opacity 0.2s, transform 0.2s;
}
.dropdown-enter-from, .dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1100px) {
  .preview-toolbar__left,
  .preview-toolbar__right {
    min-width: auto;
  }

  .dropdown-trigger {
    min-width: 180px;
  }

  .preview-course-name {
    max-width: 42vw;
  }

  .left-sidebar {
    width: 248px;
  }
}
</style>
