<template>
  <div class="course-page">
    <div class="course-page__content">
      <div class="course-breadcrumb">
        <div class="course-breadcrumb__trail">
          <span class="course-breadcrumb__link" @click="goStudentHome">{{ $t('nav.home') }}</span>
          <span class="course-breadcrumb__separator">/</span>
          <span class="course-breadcrumb__current">{{ $t('studentHome.courseCenterTitle') }}</span>
        </div>
      </div>

      <div class="course-topbar">
        <div class="course-topbar__tabs">
          <button
            v-for="cat in mainCategories"
            :key="cat.value"
            :class="['course-pill', { 'is-active': activeCategory === cat.value }]"
            @click="activeCategory = cat.value"
          >
            {{ cat.label }}
          </button>
        </div>
      </div>

      <div class="course-tools">
        <div class="course-tools__left">
          <div class="course-filter-strip">
            <span class="course-filter-strip__label">分类</span>
            <button
              v-for="sub in subCategories"
              :key="sub.value"
              :class="['course-filter-strip__item', { 'is-active': activeSubCategory === sub.value }]"
              @click="handleSubCategoryClick(sub)"
            >
              {{ sub.label }}
            </button>
          </div>

          <div
            v-if="thirdCategories.length > 0"
            class="course-filter-strip course-filter-strip--secondary"
          >
            <span class="course-filter-strip__label">子类</span>
            <button
              v-for="third in thirdCategories"
              :key="third.value"
              :class="['course-filter-strip__item', { 'is-active': activeThirdCategory === third.value }]"
              @click="activeThirdCategory = third.value"
            >
              {{ third.label }}
            </button>
          </div>
        </div>

        <div class="course-tools__right">
          <div v-if="activeCategory !== '教师课程'" class="course-status-filter">
            <span class="course-status-filter__label">{{ $t('common.openStatus') }}</span>
            <div class="relative">
              <button
                type="button"
                class="course-status-trigger"
                @click="showStatusDropdown = !showStatusDropdown"
              >
                <span>{{ activeStatusLabel }}</span>
                <svg
                  class="course-status-trigger__arrow"
                  :class="{ 'is-open': showStatusDropdown }"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>
              <Transition name="dropdown">
                <div v-if="showStatusDropdown" class="course-status-dropdown">
                  <div
                    v-for="option in statusOptions"
                    :key="option.value"
                    class="course-status-dropdown__item"
                    :class="{ 'is-active': activeStatus === option.value }"
                    @click="selectStatus(option.value)"
                  >
                    {{ option.label }}
                  </div>
                </div>
              </Transition>
            </div>
          </div>

          <div class="course-search">
            <svg
              class="course-search__icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              v-model="searchKeyword"
              type="text"
              :placeholder="$t('common.searchPlaceholder')"
              class="course-search__input"
            />
          </div>
        </div>
      </div>

      <div class="course-board">
        <div class="course-board__scroll">
          <div v-if="loading" class="course-board__state">
            <div class="course-board__text">{{ $t('common.loading') }}</div>
          </div>

          <div v-else-if="courseList.length > 0" class="course-grid">
            <NuxtLink
              v-for="course in courseList"
              :key="course.id"
              :to="`/student/course/${course.id}`"
              class="course-card group"
            >
              <div class="course-cover">
                <span
                  v-if="activeCategory !== '教师课程' && course.status && statusConfig[course.status]"
                  class="course-card__status"
                  :class="getCourseStatusBadgeClass(course.status)"
                >
                  {{ statusConfig[course.status]?.label }}
                </span>

                <img
                  v-if="course.cover"
                  :src="course.cover"
                  alt="课程封面"
                  loading="lazy"
                  decoding="async"
                  fetchpriority="low"
                  class="course-card__image"
                />
                <template v-else>
                  <div class="course-card__cover-empty">
                    <span class="text-gray-400 text-sm">{{ $t('common.courseCover') }}</span>
                  </div>
                  <svg class="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                    <line x1="0" y1="0" x2="100%" y2="100%" stroke="#ccc" stroke-width="1" />
                    <line x1="100%" y1="0" x2="0" y2="100%" stroke="#ccc" stroke-width="1" />
                  </svg>
                </template>
              </div>

              <div class="course-card__body">
                <div class="course-card__title">{{ course.name }}</div>
                <div class="course-card__meta">{{ course.name || '-' }}</div>
              </div>
            </NuxtLink>
          </div>

          <div v-else class="course-board__state">
            <div class="course-board__text">{{ $t('course.noChapter') }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { cursorAdmin } from '~/composables/api/curosr'

definePageMeta({
  layout: 'blank'
})

const { t } = useI18n()
const { getCursorTreeMenu, getCursorList } = cursorAdmin()
const router = useRouter()

// 菜单树数据接口返回结构
interface MenuNode {
  menuId: number | null
  menuName: string
  parentId: number | null
  menuLevel: number | null
  isVisible: number | null
  children?: MenuNode[]
}

// 一级分类
const mainCategories = ref<{ label: string; value: string }[]>([])
const activeCategory = ref('')

// 二级分类映射表
const subCategoryMap = ref<Record<string, { label: string; value: string; hasChildren?: boolean }[]>>({})

// 三级分类映射表
const thirdCategoryMap = ref<Record<string, { label: string; value: string }[]>>({})

const activeSubCategory = ref('all')
const activeThirdCategory = ref('')

// 搜索
const searchKeyword = ref('')

// 开通状态筛选（常规课程用）
const showStatusDropdown = ref(false)
const activeStatus = ref('')
const statusOptions = computed(() => [
  { label: t('common.all'), value: '' },
  { label: t('common.opened'), value: '1' },
  { label: t('common.notOpened'), value: '0' },
  { label: t('common.expired'), value: '2' },
  { label: t('common.trial'), value: '3' },
])
const activeStatusLabel = computed(() => {
  const found = statusOptions.value.find(s => s.value === activeStatus.value)
  return found ? found.label : t('common.all')
})
const selectStatus = (value: string) => {
  activeStatus.value = value
  showStatusDropdown.value = false
}

const goStudentHome = () => {
  router.push('/student')
}

// 点击外部关闭下拉框
const closeDropdown = (e: MouseEvent) => {
  const target = e.target as HTMLElement
  if (!target.closest('.relative')) {
    showStatusDropdown.value = false
  }
}

// 加载菜单数据
const loadMenuData = async () => {
  try {
    const data = await getCursorTreeMenu()
    if (data && Array.isArray(data)) {
      const mainList: { label: string; value: string }[] = []

      data.forEach((item: MenuNode) => {
        // 使用 menuId 或 menuName 作为 value
        const menuValue = item.menuId !== null ? String(item.menuId) : item.menuName
        mainList.push({
          label: item.menuName,
          value: menuValue,
        })

        // 解析二级分类
        const children = item.children || []
        const hasAll = children.some((c) => c.menuName === '全部')
        const subList: { label: string; value: string; hasChildren?: boolean }[] = []

        if (!hasAll) {
          subList.push({ label: t('common.all'), value: 'all' })
        }

        children.forEach((child: MenuNode) => {
          const childValue = child.menuId !== null ? String(child.menuId) : 'all'
          const hasGrandChildren = child.children && child.children.length > 0

          subList.push({
            label: child.menuName,
            value: childValue,
            hasChildren: hasGrandChildren,
          })

          // 三级分类
          if (hasGrandChildren && child.children) {
            const hasThirdAll = child.children.some((c) => c.menuName === '全部')
            const thirdList: { label: string; value: string }[] = []

            if (!hasThirdAll) {
              thirdList.push({ label: t('common.all'), value: 'all' })
            }

            child.children.forEach((grandChild: MenuNode) => {
              thirdList.push({
                label: grandChild.menuName,
                value: grandChild.menuId !== null ? String(grandChild.menuId) : 'all',
              })
            })
            thirdCategoryMap.value[childValue] = thirdList
          }
        })

        subCategoryMap.value[menuValue] = subList
      })

      mainCategories.value = mainList

      // 默认选中第一个分类
      if (mainCategories.value.length > 0 && mainCategories.value[0]) {
        activeCategory.value = mainCategories.value[0].value
        const subList = subCategoryMap.value[activeCategory.value]
        if (subList && subList.length > 0 && subList[0]) {
          activeSubCategory.value = subList[0].value
        }
        await loadCourseList()
      }
      initialized.value = true
    }
  } catch (error) {
    console.error('获取课程菜单失败:', error)
  }
}

// 二级分类列表
const subCategories = computed(() => {
  return subCategoryMap.value[activeCategory.value] || [{ label: t('common.all'), value: 'all' }]
})

// 三级分类列表
const thirdCategories = computed(() => {
  return thirdCategoryMap.value[activeSubCategory.value] || []
})

// 点击二级分类
const handleSubCategoryClick = (sub: { label: string; value: string; hasChildren?: boolean }) => {
  activeSubCategory.value = sub.value
  const thirdList = thirdCategoryMap.value[sub.value]
  if (thirdList && thirdList.length > 0 && thirdList[0]) {
    activeThirdCategory.value = thirdList[0].value
  } else {
    activeThirdCategory.value = ''
  }
}

// 监听一级分类变化
watch(activeCategory, (newVal) => {
  const subList = subCategoryMap.value[newVal]
  if (subList && subList.length > 0 && subList[0]) {
    activeSubCategory.value = subList[0].value
  } else {
    activeSubCategory.value = 'all'
  }
})

// 课程列表
interface Course {
  id: number
  name: string
  hours: number
  cover?: string
  status?: string // 开通状态
}

// 状态配置
const statusConfig = computed(() => ({
  opened: { label: t('common.opened'), color: 'text-green-600', bg: 'bg-green-50' },
  not_opened: { label: t('common.notOpened'), color: 'text-gray-500', bg: 'bg-gray-100' },
  expired: { label: t('common.expired'), color: 'text-red-500', bg: 'bg-red-50' },
  trial: { label: t('common.trial'), color: 'text-blue-500', bg: 'bg-blue-50' },
} as Record<string, { label: string; color: string; bg: string }>))

const getCourseStatusBadgeClass = (status?: string) => {
  switch (status) {
    case 'opened':
      return 'course-card__status--opened'
    case 'expired':
      return 'course-card__status--expired'
    case 'trial':
      return 'course-card__status--trial'
    default:
      return 'course-card__status--default'
  }
}

const courseList = ref<Course[]>([])
const loading = ref(false)

// 加载课程列表
const loadCourseList = async () => {
  loading.value = true
  try {
    const params: any = {}

    // 教师课程使用 courseType
    if (activeCategory.value === '教师课程') {
      params.courseType = 3
    } else {
      // 普通课程使用 menuId
      let menuId: number
      if (activeThirdCategory.value && activeThirdCategory.value !== 'all') {
        menuId = Number(activeThirdCategory.value)
      } else if (activeSubCategory.value && activeSubCategory.value !== 'all') {
        menuId = Number(activeSubCategory.value)
      } else {
        menuId = Number(activeCategory.value)
      }

      if (isNaN(menuId)) {
        courseList.value = []
        loading.value = false
        return
      }
      params.menuId = menuId
    }

    // 搜索
    if (searchKeyword.value) {
      params.name = searchKeyword.value
    }

    // 开通状态（仅常规课程）
    if (activeCategory.value !== '教师课程' && activeStatus.value) {
      params.openStatus = activeStatus.value
    }

    const data = await getCursorList(params)
    if (data && Array.isArray(data)) {
      courseList.value = data.map((item: any) => ({
        id: item.courseId,
        name: item.courseName,
        hours: item.courseHours || item.chapterCount || 0,
        cover: item.courseCoverUrl || item.courseCover || '',
        status: item.openStatus === 1 ? 'opened' : item.openStatus === 2 ? 'expired' : item.openStatus === 3 ? 'trial' : 'not_opened',
      }))
    } else {
      courseList.value = []
    }
  } catch (error) {
    console.error('获取课程列表失败:', error)
    courseList.value = []
  } finally {
    loading.value = false
  }
}

const initialized = ref(false)

// 监听分类变化
watch([activeCategory, activeSubCategory, activeThirdCategory, searchKeyword, activeStatus], () => {
  if (initialized.value) {
    loadCourseList()
  }
})

onMounted(() => {
  if (process.client) {
    loadMenuData()
  }
  document.addEventListener('click', closeDropdown)
})

onUnmounted(() => {
  document.removeEventListener('click', closeDropdown)
})
</script>

<style scoped>
.course-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(75, 142, 255, 0.16), transparent 24%),
    linear-gradient(180deg, #f4f8ff 0%, #f8f9fa 100%);
  overflow: hidden;
  padding: 20px 0 24px;
}

.course-page__content {
  width: min(1880px, max(1280px, 96.5vw));
  height: calc(100vh - 44px);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.course-breadcrumb {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 16px;
  padding: 12px 18px;
  border-radius: 18px;
  border: 1px solid #dbe7f5;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 12px 28px rgba(18, 43, 73, 0.05);
}

.course-breadcrumb__trail {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #8b9ab0;
  font-size: 14px;
}

.course-breadcrumb__link {
  cursor: pointer;
  transition: color 0.2s ease;
}

.course-breadcrumb__link:hover {
  color: #005bc2;
}

.course-breadcrumb__separator {
  color: #b5c2d3;
}

.course-breadcrumb__current {
  color: #31445d;
  font-weight: 600;
}

.course-topbar {
  flex-shrink: 0;
  padding: 12px 18px;
  border-radius: 20px;
  border: 1px solid #dbe7f5;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 14px 30px rgba(18, 43, 73, 0.06);
}

.course-topbar__tabs {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.course-pill {
  min-width: 118px;
  height: 42px;
  padding: 0 18px;
  border-radius: 999px;
  border: 1px solid #d8e6fb;
  background: #ffffff;
  color: #5f6f86;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.course-pill:hover {
  border-color: #9bc2ff;
  color: #005bc2;
  background: #f7fbff;
}

.course-pill.is-active {
  border-color: transparent;
  background: linear-gradient(90deg, #005bc2 0%, #2d7ef7 100%);
  color: #ffffff;
  box-shadow: 0 10px 22px rgba(0, 91, 194, 0.18);
}

.course-tools {
  flex-shrink: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 20px;
  border-radius: 22px;
  border: 1px solid #dbe7f5;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 14px 30px rgba(18, 43, 73, 0.06);
}

.course-tools__left {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.course-tools__right {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.course-filter-strip {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.course-filter-strip--secondary {
  padding-top: 4px;
}

.course-filter-strip__label {
  color: #7b8ba3;
  font-size: 14px;
  font-weight: 500;
}

.course-filter-strip__item {
  min-width: 96px;
  height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid #d8e6fb;
  background: #ffffff;
  color: #5f6f86;
  font-size: 14px;
  transition: all 0.2s ease;
}

.course-filter-strip__item:hover {
  border-color: #9bc2ff;
  color: #005bc2;
  background: #f7fbff;
}

.course-filter-strip__item.is-active {
  border-color: #9bc2ff;
  background: #edf5ff;
  color: #005bc2;
  font-weight: 600;
}

.course-status-filter {
  display: flex;
  align-items: center;
  gap: 8px;
}

.course-status-filter__label {
  color: #7b8ba3;
  font-size: 14px;
  white-space: nowrap;
}

.course-status-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 118px;
  height: 42px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid #d8e6fb;
  background: #ffffff;
  color: #5f6f86;
  font-size: 14px;
  transition: all 0.2s ease;
}

.course-status-trigger:hover {
  border-color: #9bc2ff;
  color: #005bc2;
  background: #f7fbff;
}

.course-status-trigger__arrow {
  width: 16px;
  height: 16px;
  color: #8da0bb;
  transition: transform 0.2s ease;
}

.course-status-trigger__arrow.is-open {
  transform: rotate(180deg);
}

.course-status-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  width: 100%;
  padding: 8px;
  border-radius: 14px;
  border: 1px solid #d8e6fb;
  background: #ffffff;
  box-shadow: 0 18px 38px rgba(18, 43, 73, 0.14);
  z-index: 20;
}

.course-status-dropdown__item {
  padding: 10px 12px;
  border-radius: 10px;
  color: #5f6f86;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.course-status-dropdown__item:hover {
  background: #f4f8ff;
}

.course-status-dropdown__item.is-active {
  background: #edf5ff;
  color: #005bc2;
  font-weight: 600;
}

.course-search {
  position: relative;
}

.course-search__icon {
  position: absolute;
  left: 14px;
  top: 50%;
  width: 18px;
  height: 18px;
  color: #94a3b8;
  transform: translateY(-50%);
}

.course-search__input {
  width: 300px;
  height: 42px;
  padding: 0 14px 0 42px;
  border: 1px solid #d8e6fb;
  border-radius: 12px;
  background: #ffffff;
  color: #31445d;
  font-size: 14px;
  outline: none;
  transition: all 0.2s ease;
}

.course-search__input:focus {
  border-color: #9bc2ff;
  box-shadow: 0 0 0 3px rgba(0, 91, 194, 0.08);
}

.course-board {
  flex: 1;
  min-height: 0;
  padding: 18px;
  border-radius: 24px;
  border: 1px solid #dbe7f5;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 16px 34px rgba(18, 43, 73, 0.06);
}

.course-board__scroll {
  height: 100%;
  overflow-y: auto;
  padding-right: 4px;
}

.course-board__state {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-board__text {
  color: #94a3b8;
  font-size: 15px;
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 22px;
}

.course-cover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 18px;
  overflow: hidden;
  background: linear-gradient(180deg, #eef4fb 0%, #e4edf8 100%);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.course-card {
  display: flex;
  flex-direction: column;
  aspect-ratio: 1 / 1;
  min-height: 0;
  padding: 16px;
  border-radius: 24px;
  border: 1px solid #e3ebf5;
  background: #ffffff;
  box-shadow: 0 10px 26px rgba(18, 43, 73, 0.06);
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}

.course-card:hover {
  transform: translateY(-4px);
  border-color: #b9d3fb;
  box-shadow: 0 18px 34px rgba(18, 43, 73, 0.1);
}

.course-card:hover .course-cover {
  box-shadow: 0 16px 28px rgba(32, 86, 154, 0.14);
}

.course-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-card__cover-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-card__body {
  flex: 1;
  min-height: 0;
  padding: 14px 8px 2px;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-card__title {
  color: #31445d;
  font-size: 18px;
  line-height: 1.45;
  font-weight: 500;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.course-card__meta {
  margin-top: 8px;
  color: #8fa1b8;
  font-size: 15px;
  line-height: 1.4;
}

.course-card__status {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 56px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  box-shadow: 0 8px 18px rgba(18, 43, 73, 0.08);
}

.course-card__status--opened {
  background: #e8f7ef;
  color: #1a8f5b;
}

.course-card__status--expired {
  background: #feecec;
  color: #d64545;
}

.course-card__status--trial {
  background: #edf5ff;
  color: #005bc2;
}

.course-card__status--default {
  background: #f3f4f6;
  color: #6b7280;
}

/* 下拉框动画 */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1600px) {
  .course-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 1360px) {
  .course-page__content {
    width: max(1280px, 96vw);
  }

  .course-tools {
    flex-direction: column;
    align-items: stretch;
  }

  .course-tools__right {
    justify-content: flex-end;
  }
}
</style>
