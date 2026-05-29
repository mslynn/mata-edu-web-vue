<template>
  <div
    ref="customExercisePageRef"
    class="custom-exercise-page"
    :style="customExerciseAdaptiveStyle"
  >
    <div class="custom-exercise-shell">
    <!-- Row 1: Breadcrumb -->
    <div class="custom-exercise-toolbar">
      <div class="custom-exercise-breadcrumb">
        <span class="custom-exercise-breadcrumb__link" @click="goHome">{{ $t('nav.home') }}</span>
        <span class="custom-exercise-breadcrumb__separator">&gt;</span>
        <span class="custom-exercise-breadcrumb__link" @click="goTaskManagement">{{ $t('taskManagement.title') }}</span>
        <span class="custom-exercise-breadcrumb__separator">&gt;</span>
        <span class="custom-exercise-breadcrumb__current">{{ $t('taskManagement.customExercise') }}</span>
      </div>
      <MButton type="primary" class="custom-exercise-primary-btn" @click="handleNewExercise">
        {{ $t('customExercise.newExercise') }}
      </MButton>
    </div>

    <!-- Row 2: Search Bar & New Button -->
    <section class="custom-exercise-panel">
    <div class="custom-exercise-filter-row">
      <div class="custom-exercise-search">
        <input
          v-model="searchKeyword"
          type="text"
          :placeholder="$t('customExercise.searchPlaceholder')"
          class="custom-exercise-search__input"
          @keyup.enter="handleSearch"
        />
        <svg class="custom-exercise-search__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" @click="handleSearch">
          <circle cx="11" cy="11" r="8"/>
          <path d="m21 21-4.35-4.35"/>
        </svg>
      </div>
    </div>

    <!-- Table Area with Background -->
    <div class="custom-exercise-table-wrap">
      <div class="custom-exercise-table-inner">
        <!-- Table Container -->
        <div class="custom-exercise-table-card">
          <MTable
            :columns="tableColumns"
            :data="exerciseList"
            :loading="loading"
            row-key="id"
            show-index
          >
            <!-- 已关联课程列 - 超长显示省略号和tooltip -->
            <template #linkedCourses="{ row }">
              <MTooltip
                :content="row.linkedCourses && row.linkedCourses !== '-' ? row.linkedCourses : ''"
                placement="top"
              >
                <div class="truncate max-w-[200px]">{{ row.linkedCourses }}</div>
              </MTooltip>
            </template>
            <!-- 操作列 -->
            <template #operation="{ row }">
              <div class="flex items-center justify-center gap-2">
                <button
                  class="px-3 py-1 text-xs border rounded transition-colors"
                  :class="row.hasLiteracy
                    ? 'text-[#005BC2] border-[#005BC2] hover:bg-[#F4F8FF]'
                    : 'text-gray-600 border-gray-300 hover:bg-gray-50'"
                  @click="handleEditScore(row)"
                >
                  {{ row.hasLiteracy ? $t('customExercise.editScoreEvaluation') : $t('customExercise.configureScoreEvaluation') }}
                </button>
                <button
                  class="px-3 py-1 text-xs text-[#005BC2] border border-[#005BC2] rounded hover:bg-[#F4F8FF] transition-colors"
                  @click="handleLinkCourse(row)"
                >
                  {{ $t('customExercise.linkCourse') }}
                </button>
                <!-- More Button with Hover Dropdown -->
                <div class="relative">
                  <button
                    class="px-3 py-1 text-xs text-[#005BC2] border border-[#005BC2] rounded hover:bg-[#F4F8FF] transition-colors"
                    @mouseenter="openOperationMenu(row, $event)"
                    @mouseleave="scheduleCloseOperationMenu"
                  >
                    {{ $t('common.more') }}
                  </button>
                </div>
              </div>
            </template>
          </MTable>
        </div>

        <!-- Pagination -->
        <div class="custom-exercise-pagination">
          <MPagination
            v-model:currentPage="currentPage"
            v-model:pageSize="pageSize"
            :total="total"
            :show-total="true"
            :show-size-changer="true"
          />
        </div>
      </div>
    </div>
    </section>
    </div>

    <!-- Literacy Config Modal -->
    <LiteracyConfigModal
      :visible="literacyModalVisible" 
      :exercise-id="currentEditRow?.id"
      :has-literacy="currentEditRow?.hasLiteracy || false"
      @close="literacyModalVisible = false"
      @config="handleLiteracyConfigConfirm"
    />

    <!-- Link Course Modal -->
    <LinkCourseModal
      :visible="linkCourseModalVisible"
      :exercise-id="currentEditRow?.id"
      @close="linkCourseModalVisible = false"
      @confirm="handleLinkCourseConfirm"
    />

    <Teleport to="body">
      <div v-if="activeOperationMenuId !== null">
        <div
          ref="operationMenuRef"
          class="fixed z-[2000] w-[76px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
          :style="operationMenuStyle"
          @mouseenter="clearOperationMenuCloseTimer"
          @mouseleave="scheduleCloseOperationMenu"
        >
          <button
            class="w-full px-3 py-2 text-[13px] text-center"
            :class="activeOperationRow?.canEdit ? 'text-gray-600 hover:bg-gray-50' : 'text-gray-300 cursor-not-allowed'"
            :disabled="!activeOperationRow?.canEdit"
            @click="activeOperationRow?.canEdit && handleOperationMenuAction('edit')"
          >
            {{ $t('common.edit') }}
          </button>
          <button
            class="w-full px-3 py-2 text-[13px] text-gray-600 hover:bg-gray-50 text-center"
            @click="handleOperationMenuAction('copy')"
          >
            {{ $t('common.copy') }}
          </button>
          <button
            class="w-full px-3 py-2 text-[13px] text-center"
            :class="activeOperationRow?.canDelete ? 'text-gray-600 hover:bg-gray-50' : 'text-gray-300 cursor-not-allowed'"
            :disabled="!activeOperationRow?.canDelete"
            @click="activeOperationRow?.canDelete && handleOperationMenuAction('delete')"
          >
            {{ $t('common.delete') }}
          </button>
        </div>
      </div>
    </Teleport>

    <!-- Delete Confirm Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="deleteModalVisible" class="fixed inset-0 z-50 flex items-center justify-center">
          <div class="absolute inset-0 bg-black/50" @click="deleteModalVisible = false"></div>
          <div class="relative bg-white rounded-lg w-[400px] p-6">
            <button
              class="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              @click="deleteModalVisible = false"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
            <h3 class="text-lg font-medium text-center mb-4">{{ $t('customExercise.confirmDelete') }}</h3>
            <p class="text-gray-600 text-center mb-6">{{ $t('customExercise.deleteConfirmMessage') }}</p>
            <div class="flex justify-center gap-4">
              <button
                class="px-8 py-2 border border-[#005BC2] text-[#005BC2] rounded hover:bg-[#F4F8FF] transition-colors"
                @click="deleteModalVisible = false"
              >
                {{ $t('common.cancel') }}
              </button>
              <button
                class="px-8 py-2 bg-[#005BC2] text-white rounded hover:bg-[#004a9f] transition-colors"
                @click="confirmDelete"
              >
                {{ $t('common.confirm') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import LiteracyConfigModal from '../../components/taskmanagement/LiteracyConfigModal.vue'
import LinkCourseModal from '../../components/taskmanagement/LinkCourseModal.vue'
import { taskmanagementcenterApi } from '../../composables/api/taskmanagement'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
const router = useRouter()
const { getexerciseList, copyExercise, delExercise, saveExercise } = taskmanagementcenterApi()

definePageMeta({ layout: 'blank' })

const customExercisePageRef = ref<HTMLElement | null>(null)
let customExerciseResizeObserver: ResizeObserver | null = null
const customExerciseLayoutWidth = ref(1360)

const getCustomExerciseLayoutWidth = () => {
  if (typeof window === 'undefined') {
    return 1360
  }

  const clientWidth = document.documentElement?.clientWidth || 0
  const pageClientWidth = customExercisePageRef.value?.clientWidth || 0
  const outerWidth = window.outerWidth || 0
  const innerWidth = window.innerWidth || 0
  const referenceWidth = outerWidth || innerWidth || clientWidth || 1360
  const visibleWidthCandidates = [clientWidth, pageClientWidth].filter((width) => width > 0)
  const visibleWidth = visibleWidthCandidates.length
    ? Math.min(...visibleWidthCandidates)
    : innerWidth || referenceWidth

  if (referenceWidth <= 1700) {
    return Math.max(1280, visibleWidth)
  }

  return Math.min(1920, Math.max(1280, referenceWidth))
}

const syncCustomExerciseLayoutWidth = () => {
  customExerciseLayoutWidth.value = getCustomExerciseLayoutWidth()
}

const customExerciseShellWidth = computed(() => {
  if (customExerciseLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(customExerciseLayoutWidth.value))}px`
  }

  return `${Math.min(1920, Math.round(customExerciseLayoutWidth.value * 0.9))}px`
})

const customExerciseAdaptiveStyle = computed(() => ({
  '--custom-exercise-shell-width': customExerciseShellWidth.value
}))

// Search
const searchKeyword = ref('')
const literacyModalVisible = ref(false)
const deleteModalVisible = ref(false)
const linkCourseModalVisible = ref(false)
const currentEditRow = ref<any>(null)
const deleteTargetRow = ref<any>(null)
const activeOperationMenuId = ref<string | number | null>(null)
const activeOperationRow = ref<any>(null)
const operationMenuStyle = ref<Record<string, string>>({})
const operationMenuRef = ref<HTMLElement | null>(null)
const loading = ref(false)
let operationMenuAnchorRect: { top: number; right: number; bottom: number } | null = null
let operationMenuCloseTimer: ReturnType<typeof setTimeout> | null = null

// Pagination
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 练习题列表
const exerciseList = ref<any[]>([])

// 表格列配置
const tableColumns = computed(() => [
  { key: 'exerciseName', title: t('customExercise.exerciseName'), width: '180px' },
  { key: 'questionCount', title: t('customExercise.questionCount'), width: '100px', align: 'center' as const },
  { key: 'totalScore', title: t('customExercise.totalScore'), width: '80px', align: 'center' as const },
  { key: 'lastEditTime', title: t('customExercise.lastEditTime'), width: '160px', align: 'center' as const },
  { key: 'linkedCourses', title: t('customExercise.linkedCourses') },
  { key: 'operation', title: t('common.operation'), width: '320px', align: 'center' as const }
])

// 加载列表数据
const loadExerciseList = async () => {
  loading.value = true
  try {
    const result = await getexerciseList(
      pageSize.value,
      currentPage.value,
      searchKeyword.value || undefined
    )
    exerciseList.value = result.rows.map((item: any) => ({
      id: item.exerciseId,
      exerciseName: item.exerciseName,
      questionCount: item.questionCount || 0,
      totalScore: item.totalScore || 0,
      lastEditTime: item.updateTime || item.createTime || '-',
      linkedCourses: item.courseNames || '-',
      hasLiteracy: item.updateStatus === 1, // 1表示已配置素养评价，显示"修改"
      canEdit: item.editStatus === 1,
      canDelete: item.deleteStatus === 1
    }))
    total.value = result.total
    } catch (error) {
    console.error('加载练习题列表失败:', error)
  } finally {
    closeOperationMenu()
    loading.value = false
  }
}

// 监听分页变化
watch([currentPage, pageSize], () => {
  loadExerciseList()
})

// 初始化加载
onMounted(() => {
  syncCustomExerciseLayoutWidth()
  window.addEventListener('resize', syncCustomExerciseLayoutWidth)
  window.addEventListener('resize', closeOperationMenu)
  window.addEventListener('scroll', closeOperationMenu, true)
  window.visualViewport?.addEventListener('resize', syncCustomExerciseLayoutWidth)
  window.visualViewport?.addEventListener('resize', closeOperationMenu)
  if (window.ResizeObserver && customExercisePageRef.value) {
    customExerciseResizeObserver = new window.ResizeObserver(() => {
      syncCustomExerciseLayoutWidth()
    })
    customExerciseResizeObserver.observe(customExercisePageRef.value)
  }

  loadExerciseList()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncCustomExerciseLayoutWidth)
  window.removeEventListener('resize', closeOperationMenu)
  window.removeEventListener('scroll', closeOperationMenu, true)
  window.visualViewport?.removeEventListener('resize', syncCustomExerciseLayoutWidth)
  window.visualViewport?.removeEventListener('resize', closeOperationMenu)
  customExerciseResizeObserver?.disconnect()
  customExerciseResizeObserver = null
})

// Navigation
const goHome = () => {
  router.push('/teacher')
}

const goTaskManagement = () => {
  router.push('/taskmanagement')
}

// Actions
const handleSearch = () => {
  currentPage.value = 1 // 搜索时重置到第一页
  loadExerciseList()
}

const handleNewExercise = () => {
  router.push('/taskmanagement/add-custom-question')
}

const handleEditScore = (row: any) => {
  console.log('Edit score:', row)
  currentEditRow.value = row
  literacyModalVisible.value = true
}

const handleLiteracyConfigConfirm = async (data: {
  configList: Array<{
    questionId: string | number
    quotaIds: Array<string | number>
  }>
}) => {
  try {
    await saveExercise({
      configList: data.configList
    })
    literacyModalVisible.value = false
    ElMessage.success(t('common.editSuccess'))
    await loadExerciseList()
  } catch (error) {
    console.error('保存素养评价配置失败:', error)
  }
}

const handleLinkCourse = (row: any) => {
  console.log('Link course:', row)
  currentEditRow.value = row
  linkCourseModalVisible.value = true
}

// 关联课程确认回调
const handleLinkCourseConfirm = () => {
  // 关联成功后刷新列表
  loadExerciseList()
}

const closeOperationMenu = () => {
  clearOperationMenuCloseTimer()
  activeOperationMenuId.value = null
  activeOperationRow.value = null
  operationMenuAnchorRect = null
}

const clearOperationMenuCloseTimer = () => {
  if (operationMenuCloseTimer) {
    clearTimeout(operationMenuCloseTimer)
    operationMenuCloseTimer = null
  }
}

const scheduleCloseOperationMenu = () => {
  clearOperationMenuCloseTimer()
  operationMenuCloseTimer = setTimeout(() => {
    closeOperationMenu()
  }, 120)
}

const updateOperationMenuPosition = () => {
  if (!operationMenuAnchorRect || !operationMenuRef.value) {
    return
  }

  const menuWidth = operationMenuRef.value.offsetWidth
  const menuHeight = operationMenuRef.value.offsetHeight
  const gap = 2
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0
  const spaceBelow = viewportHeight - operationMenuAnchorRect.bottom
  const shouldOpenUp = spaceBelow < menuHeight + gap && operationMenuAnchorRect.top > menuHeight + gap
  const top = shouldOpenUp
    ? operationMenuAnchorRect.top - menuHeight - gap
    : operationMenuAnchorRect.bottom + gap
  const left = Math.min(
    Math.max(8, operationMenuAnchorRect.right - menuWidth),
    Math.max(8, viewportWidth - menuWidth - 8)
  )

  operationMenuStyle.value = {
    top: `${Math.max(8, top)}px`,
    left: `${left}px`,
    visibility: 'visible'
  }
}

const openOperationMenu = async (row: any, event: MouseEvent) => {
  const triggerEl = event.currentTarget as HTMLElement | null
  if (!triggerEl) {
    return
  }

  clearOperationMenuCloseTimer()
  operationMenuAnchorRect = triggerEl.getBoundingClientRect()
  operationMenuStyle.value = {
    top: '0px',
    left: '0px',
    visibility: 'hidden'
  }
  activeOperationMenuId.value = row.id
  activeOperationRow.value = row
  await nextTick()
  updateOperationMenuPosition()
}

const handleOperationMenuAction = async (action: string) => {
  const row = activeOperationRow.value
  closeOperationMenu()
  if (!row) {
    return
  }

  await handleAction(action, row)
}

const handleAction = async (action: string, row: any) => {
  console.log('Action:', action, row)
  if (action === 'edit') {
    // 跳转到编辑习题页面，带上id参数
    router.push(`/taskmanagement/add-custom-question?id=${row.id}`)
  } else if (action === 'copy') {
    // 复制练习题
    try {
      await copyExercise(row.id)
       ElMessage.success(t('common.copySuccess'))
      // 复制成功后刷新列表
      await loadExerciseList()
    } catch (error) {
      console.error('复制练习题失败:', error)
    }
  } else if (action === 'delete') {
    // 显示删除确认弹窗
    deleteTargetRow.value = row
    deleteModalVisible.value = true
  }
}

const confirmDelete = async () => {
  if (deleteTargetRow.value) {
    try {
      await delExercise(deleteTargetRow.value.id)
      // 删除成功后重新加载列表
      await loadExerciseList()
      ElMessage.success(t('common.deleteSuccess'))
    } catch (error) {
      console.error('删除练习题失败:', error)
    }
  }
  deleteModalVisible.value = false
  deleteTargetRow.value = null
}
</script>

<style scoped>
.custom-exercise-page {
  min-height: 100vh;
  min-width: 1280px;
  overflow-x: auto;
  overflow-y: hidden;
  background: #f8f9fa;
  color: #122b49;
}

.custom-exercise-shell {
  width: var(--custom-exercise-shell-width);
  min-height: 100vh;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 24px 0 28px;
}

.custom-exercise-toolbar {
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  border: 1px solid #e3edf8;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 8px 22px rgba(18, 43, 73, 0.04);
}

.custom-exercise-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #6b7a90;
}

.custom-exercise-breadcrumb__link {
  cursor: pointer;
  transition: color 0.2s ease;
}

.custom-exercise-breadcrumb__link:hover {
  color: #005bc2;
}

.custom-exercise-breadcrumb__separator {
  color: #9aa8b8;
}

.custom-exercise-breadcrumb__current {
  color: #122b49;
  font-weight: 600;
}

.custom-exercise-primary-btn {
  min-width: 112px;
  height: 36px;
  border: 0 !important;
  border-radius: 6px !important;
  background: #005bc2 !important;
  color: #ffffff !important;
  box-shadow: 0 10px 18px rgba(0, 91, 194, 0.22);
  transition: all 0.2s ease;
}

.custom-exercise-primary-btn:hover {
  background: #004a9f !important;
  box-shadow: 0 12px 22px rgba(0, 91, 194, 0.28);
}

.custom-exercise-panel {
  flex: 1;
  min-height: calc(100vh - 112px);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px 20px 0;
  border: 1px solid #cfe1ff;
  border-radius: 18px;
  background: #eef6ff;
  overflow: hidden;
}

.custom-exercise-filter-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.custom-exercise-search {
  position: relative;
  width: 260px;
}

.custom-exercise-search__input {
  width: 100%;
  height: 36px;
  padding: 0 38px 0 14px;
  border: 1px solid #c8d4e3;
  border-radius: 6px;
  background: #ffffff;
  color: #122b49;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.custom-exercise-search__input:focus {
  border-color: #005bc2;
  box-shadow: 0 0 0 3px rgba(0, 91, 194, 0.1);
}

.custom-exercise-search__icon {
  position: absolute;
  top: 50%;
  right: 12px;
  width: 16px;
  height: 16px;
  color: #91a0b4;
  cursor: pointer;
  transform: translateY(-50%);
  transition: color 0.2s ease;
}

.custom-exercise-search__icon:hover {
  color: #005bc2;
}

.custom-exercise-table-wrap {
  flex: 1;
  min-height: 0;
}

.custom-exercise-table-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 14px;
  border-radius: 14px;
  background: #f7fbff;
}

.custom-exercise-table-card {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border-radius: 10px;
  background: #ffffff;
}

.custom-exercise-pagination {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px 0 0;
}

:deep(.bg-white.rounded-lg.overflow-hidden) {
  overflow: visible !important;
}
:deep(.overflow-x-auto) {
  overflow: visible !important;
}

:deep(.m-table) {
  box-shadow: none;
}

:deep(.m-table__head) {
  background: #eaf3ff !important;
}

:deep(.m-table__head-cell) {
  color: #122b49 !important;
  font-weight: 600;
}

:deep(.m-table__row:hover) {
  background: #f4f8ff;
}

:deep(.m-table__select-box.is-checked) {
  border-color: #005bc2 !important;
  background: #005bc2 !important;
}

:deep(.m-pagination .active),
:deep(.m-pagination [class*="bg-[#FF9900]"]) {
  background: #005bc2 !important;
  border-color: #005bc2 !important;
}

:deep([class*="text-[#FF9900]"]) {
  color: #005bc2 !important;
}

:deep([class*="border-[#FF9900]"]) {
  border-color: #005bc2 !important;
}

:deep([class*="bg-[#FF9900]"]) {
  background-color: #005bc2 !important;
}

:deep([class*="hover:bg-[#FFF7E6]"]:hover),
:deep([class*="hover:bg-[#FF9900]"]:hover) {
  background-color: #f4f8ff !important;
}

:deep([class*="hover:text-[#FF9900]"]:hover) {
  color: #005bc2 !important;
}

@media (max-width: 1700px) {
  .custom-exercise-shell {
    padding: 24px 8px 28px;
  }
}

@media (max-width: 1500px) {
  .custom-exercise-shell {
    padding: 20px 8px 24px;
    gap: 10px;
  }

  .custom-exercise-panel {
    min-height: calc(100vh - 102px);
    padding: 14px 16px 0;
  }
}
</style>
