    <template>
    <div ref="coursePageRef" class="course-page" :style="courseAdaptiveStyle">
        <!-- 创建/编辑课程弹窗 -->
        <CreateCourseModal v-model="showCreateModal" :edit-data="editCourseData" @confirm="handleCreateCourse" />

        <!-- 删除课程确认弹窗 -->
        <DeleteCourseModal v-model:visible="showDeleteModal" @confirm="confirmDeleteCourse" />

        <div class="course-page__content">
            <div class="course-header-tools">
                <MInput
                    v-model="searchKeyword"
                    clearable
                    :placeholder="$t('common.searchPlaceholder')"
                    class="course-search course-search__input"
                >
                    <template #prefix>
                        <svg class="course-search__icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </template>
                </MInput>

                <button class="course-create-btn" @click="openCreateModal">
                    <span class="course-create-btn__icon">+</span>
                    <span>{{ $t('course.createCourse') }}</span>
                </button>
            </div>

            <div class="course-topbar">
                <div class="course-topbar__tabs">
                    <button
                        v-for="stage in stageTabs"
                        :key="stage.value"
                        :class="['course-pill', { 'is-active': courseStage === stage.value }]"
                        @click="courseStage = stage.value"
                    >
                        <span>{{ stage.label }}</span>
                        <span class="course-pill__count">{{ getStageCount(stage.value) }}</span>
                    </button>
                </div>
            </div>

            <div class="course-workspace">
                <aside class="course-sidebar">
                    <div class="course-sidebar__panel">
                        <div class="course-sidebar__header">
                            <div class="course-sidebar__heading">Filters</div>
                            <button class="course-sidebar__clear" @click="clearCourseFilters">Clear all</button>
                        </div>

                        <div class="course-sidebar__group">
                            <button
                                type="button"
                                class="course-sidebar__group-head"
                                :aria-expanded="isMainCategoryExpanded"
                                @click="isMainCategoryExpanded = !isMainCategoryExpanded"
                            >
                                <span class="course-sidebar__group-title">Main Category</span>
                                <span :class="['course-sidebar__chevron', { 'is-collapsed': !isMainCategoryExpanded }]"></span>
                            </button>
                            <div :class="['course-sidebar__collapse', { 'is-collapsed': !isMainCategoryExpanded }]">
                                <div class="course-sidebar__collapse-inner">
                                    <div class="course-sidebar__list">
                                        <button
                                            v-for="cat in sidebarMainCategories"
                                            :key="cat.value"
                                            :class="['course-sidebar__item', { 'is-active': activeCategory === cat.value }]"
                                            @click="handleMainCategoryClick(cat)"
                                        >
                                            <span class="course-sidebar__bullet"></span>
                                            <span class="course-sidebar__item-label">{{ cat.label }}</span>
                                            <span class="course-sidebar__count">{{ getTopCategoryCount(cat.value) }}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div v-if="sidebarSubCategories.length > 0" class="course-sidebar__group">
                            <button
                                type="button"
                                class="course-sidebar__group-head"
                                :aria-expanded="isSubCategoryExpanded"
                                @click="isSubCategoryExpanded = !isSubCategoryExpanded"
                            >
                                <span class="course-sidebar__group-title">Subcategory</span>
                                <span :class="['course-sidebar__chevron', { 'is-collapsed': !isSubCategoryExpanded }]"></span>
                            </button>
                            <div :class="['course-sidebar__collapse', { 'is-collapsed': !isSubCategoryExpanded }]">
                                <div class="course-sidebar__collapse-inner">
                                    <div class="course-sidebar__list">
                                        <button
                                            v-for="sub in sidebarSubCategories"
                                            :key="sub.value"
                                            :class="['course-sidebar__item', { 'is-active': activeSubCategory === sub.value }]"
                                            @click="handleSubCategoryClick(sub)"
                                        >
                                            <span class="course-sidebar__bullet"></span>
                                            <span class="course-sidebar__item-label">{{ sub.label }}</span>
                                            <span class="course-sidebar__count">{{ getSubCategoryCount(sub.value) }}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div v-if="activeThirdCategoryOptions.length > 0" class="course-sidebar__group">
                            <button
                                type="button"
                                class="course-sidebar__group-head"
                                :aria-expanded="isThirdCategoryExpanded"
                                @click="isThirdCategoryExpanded = !isThirdCategoryExpanded"
                            >
                                <span class="course-sidebar__group-title">Topic</span>
                                <span :class="['course-sidebar__chevron', { 'is-collapsed': !isThirdCategoryExpanded }]"></span>
                            </button>
                            <div :class="['course-sidebar__collapse', { 'is-collapsed': !isThirdCategoryExpanded }]">
                                <div class="course-sidebar__collapse-inner">
                                    <div class="course-sidebar__list">
                                        <button
                                            v-for="third in activeThirdCategoryOptions"
                                            :key="third.value"
                                            :class="['course-sidebar__item', {
                                                'is-active': activeThirdCategory === third.value
                                            }]"
                                            @click="handleThirdCategoryClick(activeSubCategory, third.value)"
                                        >
                                            <span class="course-sidebar__bullet"></span>
                                            <span class="course-sidebar__item-label">{{ third.label }}</span>
                                            <span class="course-sidebar__count">{{ getThirdCategoryCount(activeSubCategory, third.value) }}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                <section class="course-main">
                    <div class="course-board">
                        <div class="course-board__scroll">
                            <div v-if="loading" class="course-grid course-grid--loading">
                                <div v-for="i in 10" :key="i" class="course-card course-card--skeleton">
                                    <el-skeleton animated :rows="0">
                                        <template #template>
                                            <div class="course-cover">
                                                <el-skeleton-item variant="rect" class="course-card__cover-skeleton" />
                                            </div>
                                            <div class="course-card__body">
                                                <el-skeleton-item variant="text" class="course-card__title-skeleton" />
                                            </div>
                                        </template>
                                    </el-skeleton>
                                </div>
                            </div>

                            <div v-else class="course-grid">
                                <div
                                    v-for="course in filteredCourseList"
                                    :key="course.id"
                                    class="course-card group"
                                    :class="getCourseCardStateClass(course)"
                                    @click="handleCourseCardClick(course)"
                                >
                                    <div class="course-cover">
                                        <div v-if="course.category === 'custom'" class="course-card__actions">
                                            <div class="tooltip-wrapper group relative">
                                                <button
                                                    class="course-card__action-btn"
                                                    @click.stop.prevent="handleEditCourse(course)"
                                                >
                                                    <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                <div class="tooltip-content">{{ $t('common.edit') }}<span class="tooltip-arrow"></span></div>
                                            </div>
                                            <div
                                                v-if="activeSubCategory !== 'public' && Number(course.coursePermission) !== 1"
                                                class="tooltip-wrapper group relative"
                                            >
                                                <button
                                                    class="course-card__action-btn course-card__action-btn--danger"
                                                    @click.stop.prevent="handleDeleteCourse(course)"
                                                >
                                                    <svg class="w-4 h-4 text-gray-500 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                                <div class="tooltip-content">{{ $t('common.delete') }}<span class="tooltip-arrow"></span></div>
                                            </div>
                                        </div>

                                        <template v-else-if="course.category === 'shared'">
                                            <div class="course-card__actions">
                                                <div v-if="course.canAdd" class="tooltip-wrapper group relative">
                                                    <button
                                                        class="course-card__action-btn course-card__action-btn--accent"
                                                        @click.stop.prevent="handleAddToMyCourse(course)"
                                                    >
                                                        <svg class="w-4 h-4 text-[#005BC2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                                                        </svg>
                                                    </button>
                                                    <div class="tooltip-content">{{ $t('common.add') }}<span class="tooltip-arrow"></span></div>
                                                </div>
                                                <div v-else class="tooltip-wrapper group relative">
                                                    <button
                                                        class="course-card__action-btn"
                                                        @click.stop.prevent="handleEditCourse(course)"
                                                    >
                                                        <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                        </svg>
                                                    </button>
                                                    <div class="tooltip-content">{{ $t('common.edit') }}<span class="tooltip-arrow"></span></div>
                                                </div>
                                            </div>
                                            <span v-if="course.isOwner" class="course-card__tag course-card__tag--mine">我的</span>
                                            <span v-else-if="course.createByName" class="course-card__tag course-card__tag--shared">{{ course.createByName }}</span>
                                        </template>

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
                                        <div class="course-card__desc">{{ getCourseDescription(course) }}</div>
                                        <div class="course-card__meta">
                                            <span>{{ getCourseLessonText(course) }}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div v-if="!loading && !filteredCourseList.length" class="course-empty-state">
                                <p>{{ $t('course.noChapter') }}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { ref, shallowRef, computed, watch, onMounted, onUnmounted } from 'vue'
import { cursorAdmin } from '~/composables/api/curosr'
import { useCourseMenuStore, type CourseMenuNode } from '~/stores/courseMenu'

definePageMeta({
    layout: 'sidebar'
})

const router = useRouter()
const { getCursorTreeMenu, getCursorList, createCursor, editCursor, deleteCursor, copyCursor } = cursorAdmin()
const coursePageRef = ref<HTMLElement | null>(null)
const courseLayoutWidth = ref(1360)
let coursePageResizeObserver: ResizeObserver | null = null

// 获取当前用户ID
const currentUserId = ref<string>('')
const initUserInfo = () => {
    if (process.client) {
        const userInfo = localStorage.getItem('user_info')
        if (userInfo) {
            const user = JSON.parse(userInfo)
            currentUserId.value = user.user_id || ''
        }
    }
}

const courseMenuStore = useCourseMenuStore()

// 一级分类 - 主分类（从接口获取，不含自定义和共享）
const mainCategories = shallowRef<{ label: string; value: string; count?: number }[]>([])

// 一级分类 - 特殊分类（自定义和共享，从接口获取但单独处理）
const extraCategories = shallowRef<{ label: string; value: string; count?: number }[]>([])

const activeCategory = ref('')

// 二级分类映射表：一级分类 -> 对应的二级分类列表（从接口获取）
const subCategoryMap = shallowRef<Record<string, { label: string; value: string; hasChildren?: boolean; count?: number }[]>>({})

// 三级分类映射表：二级分类 -> 对应的三级分类列表
const thirdCategoryMap = shallowRef<Record<string, { label: string; value: string; count?: number }[]>>({})

// 当前选中的三级分类
const activeThirdCategory = ref('')

const getMenuLeafCount = (node?: CourseMenuNode): number => {
    if (!node) {
        return 0
    }
    if (!node.children || node.children.length === 0) {
        return 1
    }
    return node.children.reduce((sum, child) => sum + getMenuLeafCount(child), 0)
}

// 加载菜单数据
const applyMenuData = (data: CourseMenuNode[]) => {
    const mainList: { label: string; value: string; count?: number }[] = []
    const extraList: { label: string; value: string; count?: number }[] = []
    const nextSubCategoryMap: Record<string, { label: string; value: string; hasChildren?: boolean; count?: number }[]> = {}
    const nextThirdCategoryMap: Record<string, { label: string; value: string; count?: number }[]> = {}

    data.forEach((item: CourseMenuNode) => {
        const isCustomCourse = item.menuId === null && (item.menuName === '自定义课程' || item.menuName === 'Custom Course')
        const isSharedCourse = item.menuId === null && (item.menuName === '共享课程' || item.menuName === 'Shared Course')
        const menuValue = item.menuId !== null ? String(item.menuId) : (isCustomCourse ? 'custom' : (isSharedCourse ? 'shared' : item.menuName))
        const menuItem = {
            label: item.menuName,
            value: menuValue,
            count: getMenuLeafCount(item),
        }

        if (item.menuId === null) {
            extraList.push(menuItem)
            if (isCustomCourse) {
                nextSubCategoryMap[menuValue] = [
                    { label: t('common.privateVisible'), value: 'private', count: 1 },
                    { label: t('common.schoolVisible'), value: 'public', count: 1 },
                ]
            } else if (isSharedCourse) {
                nextSubCategoryMap[menuValue] = [
                    { label: t('common.all'), value: 'all', count: 1 },
                ]
            }
        } else {
            mainList.push(menuItem)
            const children = item.children || []
            const hasAll = children.some((c) => c.menuName === '全部')
            const subList: { label: string; value: string; hasChildren?: boolean; count?: number }[] = []

            if (!hasAll) {
                subList.push({ label: t('common.all'), value: 'all', count: getMenuLeafCount(item) })
            }

            children.forEach((child: CourseMenuNode) => {
                const childValue = child.menuId !== null ? String(child.menuId) : 'all'
                const hasGrandChildren = child.children && child.children.length > 0

                subList.push({
                    label: child.menuName,
                    value: childValue,
                    hasChildren: hasGrandChildren,
                    count: getMenuLeafCount(child),
                })

                if (hasGrandChildren && child.children) {
                    const hasThirdAll = child.children.some((c) => c.menuName === '全部')
                    const thirdList: { label: string; value: string; count?: number }[] = []

                    if (!hasThirdAll) {
                        thirdList.push({ label: t('common.all'), value: 'all', count: getMenuLeafCount(child) })
                    }

                    child.children.forEach((grandChild: CourseMenuNode) => {
                        thirdList.push({
                            label: grandChild.menuName,
                            value: grandChild.menuId !== null ? String(grandChild.menuId) : 'all',
                            count: getMenuLeafCount(grandChild),
                        })
                    })
                    nextThirdCategoryMap[childValue] = thirdList
                }
            })

            nextSubCategoryMap[menuValue] = subList
        }
    })

    mainCategories.value = mainList
    extraCategories.value = extraList
    subCategoryMap.value = nextSubCategoryMap
    thirdCategoryMap.value = nextThirdCategoryMap
}

const loadMenuData = async () => {
    try {
        const cachedData = courseMenuStore.tree
        const data = cachedData.length ? cachedData : await getCursorTreeMenu()
        if (data && Array.isArray(data)) {
            if (!cachedData.length) {
                courseMenuStore.setTree(data)
            }
            applyMenuData(data)

            if (mainCategories.value.length > 0 && mainCategories.value[0]) {
                const firstCategoryValue = mainCategories.value[0].value
                activeCategory.value = firstCategoryValue
                const subList = subCategoryMap.value[firstCategoryValue]
                const firstSelectableSub = subList?.find((sub) => sub.value !== 'all')
                if (firstSelectableSub) {
                    activeSubCategory.value = firstSelectableSub.value
                }
                await loadCourseList()
            }
            initialized.value = true
        }
    } catch (error) {
        console.error('获取课程菜单失败:', error)
    }
}

// 根据当前一级分类计算二级分类列表
const subCategories = computed(() => {
    return subCategoryMap.value[activeCategory.value] || [{ label: t('common.all'), value: 'all' }]
})

const activeSubCategory = ref('all')
const isMainCategoryExpanded = ref(true)
const isSubCategoryExpanded = ref(true)
const isThirdCategoryExpanded = ref(true)

const sidebarMainCategories = computed(() => {
    return [...mainCategories.value, ...extraCategories.value]
})

const sidebarSubCategories = computed(() => {
    return subCategories.value.filter((sub) => sub.value !== 'all')
})

const activeThirdCategoryOptions = computed(() => {
    return (thirdCategoryMap.value[activeSubCategory.value] || []).filter((third) => third.value !== 'all')
})

const handleMainCategoryClick = (category: { label: string; value: string }) => {
    activeCategory.value = category.value
}

// 点击二级分类
const handleSubCategoryClick = (sub: { label: string; value: string; hasChildren?: boolean }) => {
    if (activeSubCategory.value === sub.value) {
        activeSubCategory.value = 'all'
        activeThirdCategory.value = ''
        return
    }
    activeSubCategory.value = sub.value
    // 如果有三级分类，默认选中第一个
    const thirdList = thirdCategoryMap.value[sub.value]
    const firstSelectableThird = thirdList?.find((item) => item.value !== 'all')
    activeThirdCategory.value = firstSelectableThird ? firstSelectableThird.value : ''
}

const handleThirdCategoryClick = (subValue: string, thirdValue: string) => {
    if (activeSubCategory.value === subValue && activeThirdCategory.value === thirdValue) {
        activeThirdCategory.value = ''
        return
    }
    activeSubCategory.value = subValue
    activeThirdCategory.value = thirdValue
}

const resetActiveSubCategory = () => {
    const fallbackSub = sidebarSubCategories.value[0]
    if (fallbackSub) {
        handleSubCategoryClick(fallbackSub)
    }
}

// 监听一级分类变化，重置二级分类为第一个
watch(activeCategory, (newVal) => {
    // 自定义课程默认选中"个人可见"
    if (newVal === 'custom') {
        activeSubCategory.value = 'all'
        activeThirdCategory.value = ''
    } else {
        activeSubCategory.value = 'all'
        activeThirdCategory.value = ''
    }
})

// 筛选
const courseStatus = ref('')
const courseStage = ref('')
const searchKeyword = ref('')

const stageTabs = [
    { label: 'All Courses', value: '' },
    { label: 'Kindergarten', value: '幼儿园' },
    { label: 'Primary School', value: '小学' },
    { label: 'Middle School', value: '初中' },
    { label: 'High School', value: '高中' },
]

// 创建课程弹窗
const showCreateModal = ref(false)

// 打开创建课程弹窗（新建模式）
const openCreateModal = () => {
    editCourseData.value = null
    showCreateModal.value = true
}

const handleCreateCourse = async (data: any) => {
    try {
        if (editCourseData.value) {
            // 编辑模式
            await editCursor({
                courseId: editCourseData.value.id,
                courseName: data.name,
                courseCoverUrl: data.coverUrl || editCourseData.value.coverUrl || '',
                courseDesc: data.description || '',
                coursePermission: data.permission === 'public' ? 1 : 0,
                courseStageLabels: Array.isArray(data.courseStageLabels) ? data.courseStageLabels.join(',') : '',
                chapterList: data.chapters.map((c: any) => ({
                    chapterId: c.chapterId || undefined,
                    chapterName: c.name,
                    delFlag: c.delFlag,
                })),
            })
        } else {
            // 创建模式
            await createCursor({
                courseName: data.name,
                courseCoverUrl: data.coverUrl || '',
                courseDesc: data.description || '',
                coursePermission: data.permission === 'public' ? 1 : 0,
                courseStageLabels: Array.isArray(data.courseStageLabels) ? data.courseStageLabels.join(',') : '',
                chapterList: data.chapters.map((c: any) => ({
                    chapterName: c.name,
                    delFlag: c.delFlag,
                })),
            })
        }
        // 刷新课程列表
        loadCourseList()
    } catch (error) {
        console.error('操作失败:', error)
    }
}

// 编辑自定义课程
const editCourseData = ref<any>(null)

const handleEditCourse = (course: any) => {
    // 构造编辑数据
    editCourseData.value = {
        id: course.id,
        name: course.name,
        description: course.description || '',
        permission: course.coursePermission === 1 ? 'public' : 'private',
        coverUrl: course.cover || '',
        coverOssId: course.coverOssId || '',
        chapters: course.chapters || [{ id: 1, name: '第一章' }],
        hours: course.hours,
    }
    showCreateModal.value = true
}

// 删除自定义课程
const showDeleteModal = ref(false)
const courseToDelete = ref<any>(null)

const handleDeleteCourse = (course: any) => {
    courseToDelete.value = course
    showDeleteModal.value = true
}

const confirmDeleteCourse = async () => {
    if (courseToDelete.value) {
        try {
            await deleteCursor(String(courseToDelete.value.id))
            courseToDelete.value = null
            // 刷新课程列表
            loadCourseList()
        } catch (error) {
            console.error('删除课程失败:', error)
        }
    }
}

// 添加共享课程到我的自定义课程
const handleAddToMyCourse = async (course: any) => {
    console.log(course)
    try {
        await copyCursor(course.id)
        // 刷新课程列表
        loadCourseList()
        ElMessage.success(t('common.addSuccess'))
    } catch (error) {
        console.error('添加到我的课程失败:', error)
    }
}

const { t } = useI18n()

const getCourseLayoutWidth = () => {
    if (typeof window === 'undefined') {
        return 1360
    }

    const clientWidth = document.documentElement?.clientWidth || 0
    const pageClientWidth = coursePageRef.value?.clientWidth || 0
    const outerWidth = window.outerWidth || 0
    const innerWidth = window.innerWidth || 0
    const referenceWidth = outerWidth || innerWidth || clientWidth || 1360
    const visibleWidthCandidates = [clientWidth, pageClientWidth].filter((width) => width > 0)
    const visibleWidth = visibleWidthCandidates.length ? Math.min(...visibleWidthCandidates) : referenceWidth
    const boundedWidth = Math.min(referenceWidth, visibleWidth)

    return Math.max(1280, Math.round(boundedWidth))
}

const syncCourseLayoutWidth = () => {
    courseLayoutWidth.value = getCourseLayoutWidth()
}

const courseShellWidth = computed(() => {
    if (courseLayoutWidth.value <= 1700) {
        return `${Math.max(1280, Math.round(courseLayoutWidth.value))}px`
    }

    return `${Math.min(1920, Math.max(1280, Math.round(courseLayoutWidth.value * 0.9)))}px`
})

const courseAdaptiveStyle = computed(() => ({
    '--course-shell-width': courseShellWidth.value,
}))

const statusOptions = computed(() => [
    { label: t('common.all'), value: '' },
    { label: t('common.opened'), value: 'opened' },
    { label: t('common.notOpened'), value: 'not_opened' },
    { label: t('common.expired'), value: 'expired' },
    { label: t('common.trial'), value: 'trial' },
])

const stripHtmlTags = (content?: string) => {
    return String(content || '')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/p>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim()
}

const getCourseDescription = (course: Course) => {
    const plainText = stripHtmlTags(course.description)
    if (plainText) {
        return plainText
    }

    return t('course.noChapter')
}

const getCourseLessonText = (course: Course) => {
    if (course.hours && Number(course.hours) > 0) {
        return `${course.hours} Lessons`
    }

    return course.courseStageLabels || statusConfig.value[course.status]?.label || '--'
}

const getTopCategoryCount = (categoryValue: string) => {
    return mainCategories.value.find((item) => item.value === categoryValue)?.count || extraCategories.value.find((item) => item.value === categoryValue)?.count || ''
}

const getSubCategoryCount = (subValue: string) => {
    return subCategories.value.find((item) => item.value === subValue)?.count || ''
}

const getThirdCategoryCount = (subValue: string, thirdValue: string) => {
    return thirdCategoryMap.value[subValue]?.find((item) => item.value === thirdValue)?.count || ''
}

const getStageCount = (stageValue: string) => {
    if (!stageValue) {
        return courseList.value.length
    }

    return courseList.value.filter((course) =>
        String(course.courseStageLabels || '')
            .split(',')
            .map((s) => s.trim())
            .includes(stageValue)
    ).length
}

const clearCourseFilters = () => {
    courseStatus.value = ''
    const defaultMain = sidebarMainCategories.value[0]
    if (defaultMain) {
        activeCategory.value = defaultMain.value
        return
    }

    const defaultSub = sidebarSubCategories.value.find((item) => item.value !== 'all') || sidebarSubCategories.value[0]
    if (defaultSub) {
        handleSubCategoryClick(defaultSub)
    }
}

onMounted(() => {
    syncCourseLayoutWidth()
    initUserInfo()
    if (process.client) {
        loadMenuData()
    }
    window.addEventListener('resize', syncCourseLayoutWidth)
    window.visualViewport?.addEventListener('resize', syncCourseLayoutWidth)
    if (window.ResizeObserver && coursePageRef.value) {
        coursePageResizeObserver = new window.ResizeObserver(() => {
            syncCourseLayoutWidth()
        })
        coursePageResizeObserver.observe(coursePageRef.value)
    }
})

onUnmounted(() => {
    window.removeEventListener('resize', syncCourseLayoutWidth)
    window.visualViewport?.removeEventListener('resize', syncCourseLayoutWidth)
    coursePageResizeObserver?.disconnect()
    coursePageResizeObserver = null
    if (searchTimer) {
        clearTimeout(searchTimer)
        searchTimer = null
    }
})

// 课程状态配置
const statusConfig = computed(() => ({
    opened: { label: t('common.opened'), color: 'text-green-600', bg: 'bg-green-50' },
    not_opened: { label: t('common.notOpened'), color: 'text-gray-500', bg: 'bg-gray-100' },
    expired: { label: t('common.expired'), color: 'text-red-500', bg: 'bg-red-50' },
    trial: { label: t('common.trial'), color: 'text-blue-500', bg: 'bg-blue-50' },
} as Record<string, { label: string; color: string; bg: string }>))

// 课程类型定义
interface Course {
    id: number
    name: string
    hours: number
    canAdd?: boolean // 共享课程是否可添加（别人创建的）
    isOwner?: boolean // 是否是自己创建的
    createBy?: string // 创建者ID
    createByName?: string // 创建者名字
    category: string
    subCategory: string
    status: string
    description?: string
    coursePermission?: number // 0=仅自己可见，1=全校老师可见
    chapters?: { id: number; name: string }[]
    cover?: string // 课程封面
    courseStageLabels?: string
}

// 课程列表数据
const courseList = shallowRef<Course[]>([])
const loading = ref(false)
const debouncedSearchKeyword = ref('')
let searchTimer: ReturnType<typeof setTimeout> | null = null

const filteredCourseList = computed(() => {
    const keyword = debouncedSearchKeyword.value.trim().toLowerCase()
    const stage = courseStage.value
    return courseList.value.filter((course) => {
        const matchStatus =
            !courseStatus.value || activeCategory.value === 'custom' || activeCategory.value === 'shared'
                ? true
                : course.status === courseStatus.value

        const matchKeyword = !keyword
            ? true
            : [
                course.name,
                course.description,
                course.createByName
            ].some((field) => String(field || '').toLowerCase().includes(keyword))

        const matchStage = !stage
            ? true
            : String(course.courseStageLabels || '')
                .split(',')
                .map((s) => s.trim())
                .includes(stage)

        return matchStatus && matchKeyword && matchStage
    })
})

const canEnterCourse = (course: Course) => {
    // 海外版课程中心默认全部开放，统一允许进入
    return true
}

const getCourseCardStateClass = (course: Course) => {
    return canEnterCourse(course)
        ? 'cursor-pointer'
        : 'cursor-not-allowed opacity-80'
}

const handleCourseCardClick = (course: Course) => {
    if (!canEnterCourse(course)) {
        ElMessage.warning(
            course.status === 'expired'
                ? '该课程已过期，暂时无法进入'
                : '该课程暂未开通，暂时无法进入'
        )
        return
    }
    router.push(`/system/course/${course.id}`)
}

// 加载课程列表
const loadCourseList = async () => {
    loading.value = true
    try {
        const params: any = {}

        // 自定义课程和共享课程使用 courseType
        if (activeCategory.value === 'custom') {
            params.courseType = 1
            // 自定义课程的二级分类：0仅自己可见（个人可见）/1全校老师可见（学校可见）
            if (activeSubCategory.value === 'public') {
                params.coursePermission = 1 // 学校可见
            } else if (activeSubCategory.value === 'private') {
                params.coursePermission = 0 // 个人可见（默认）
            }
        } else if (activeCategory.value === 'shared') {
            params.courseType = 2
        } else {
            // 普通课程使用 menuId，优先使用三级分类
            let menuId: number
            if (activeThirdCategory.value && activeThirdCategory.value !== 'all') {
                // 选了具体的三级分类，用三级的menuId
                menuId = Number(activeThirdCategory.value)
            } else if (activeThirdCategory.value === 'all' && activeSubCategory.value && activeSubCategory.value !== 'all') {
                // 三级选"全部"，用二级的menuId（父级）
                menuId = Number(activeSubCategory.value)
            } else if (activeSubCategory.value && activeSubCategory.value !== 'all') {
                // 选了具体的二级分类（没有三级），用二级的menuId
                menuId = Number(activeSubCategory.value)
            } else {
                // 二级选"全部"，用一级的menuId（父级）
                menuId = Number(activeCategory.value)
            }

            if (isNaN(menuId)) {
                courseList.value = []
                loading.value = false
                return
            }
            params.menuId = menuId
        }

        const data = await getCursorList(params)
        if (data && Array.isArray(data)) {
            const nextCourseList = data.map((item: any) => {
                // 共享课程：createBy 等于当前用户ID则可编辑，否则可添加
                const isOwner = String(item.createBy) === String(currentUserId.value)
                const permissionRaw = item.coursePermission ?? item.permission
                const permissionValue = permissionRaw === 'public'
                    ? 1
                    : permissionRaw === 'private'
                        ? 0
                        : Number(permissionRaw)
                return {
                    id: item.courseId,
                    name: item.courseName,
                    hours: item.courseHours || item.chapterCount || 0,
                    category: activeCategory.value,
                    subCategory: activeSubCategory.value,
                    status: item.openStatus === 1 ? 'opened' : item.openStatus === 2 ? 'expired' : item.openStatus === 3 ? 'trial' : 'not_opened',
                    description: item.courseDesc || item.courseDescription || '',
                    cover: item.courseCoverUrl || item.courseCover || '',
                    coverOssId: item.courseCoverOssId || '',
                    createBy: item.createBy,
                    createByName: item.createByName || item.nickName || '',
                    isOwner, // 是否是自己创建的
                    canAdd: !isOwner, // 不是自己创建的才能添加
                    coursePermission: Number.isFinite(permissionValue) ? permissionValue : 0,
                    courseStageLabels: typeof item.courseStageLabels === 'string' ? item.courseStageLabels : '',
                }
            })
            courseList.value = nextCourseList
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

// 是否已完成初始化
const initialized = ref(false)

// 监听分类和筛选条件变化，重新加载课程列表
watch([activeCategory, activeSubCategory, activeThirdCategory], () => {
    // 初始化完成后才响应 watch
    if (initialized.value) {
        loadCourseList()
    }
})

watch(searchKeyword, () => {
    if (initialized.value) {
        if (searchTimer) {
            clearTimeout(searchTimer)
        }
        searchTimer = setTimeout(() => {
            debouncedSearchKeyword.value = searchKeyword.value.trim()
        }, 250)
    }
})
</script>

<style scoped>
.course-page {
    --course-min-width: 1280px;
    --course-max-width: 1920px;
    --course-shell-width: var(--course-min-width);
    position: relative;
    min-width: 0;
    min-height: 100%;
    overflow: visible;
    color: #18212f;
    font-family: 'Manrope', 'PingFang SC', sans-serif;
    background: #f7f9fc;
}

.course-page::before,
.course-page::after {
    display: none;
}

.course-page__content {
    position: relative;
    z-index: 1;
    width: min(100%, var(--course-shell-width));
    min-width: 0;
    min-height: 100%;
    margin: 0 auto;
    padding: 10px 12px 36px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
}

.course-header-tools {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    margin-bottom: 18px;
}

.course-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 24px;
    padding: 0 0 10px;
    border-bottom: 1px solid #e6ebf2;
}

.course-topbar__tabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 44px;
}

.course-topbar__divider {
    display: none;
}

.course-pill {
    min-width: 0;
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: #111827;
    padding: 8px 0 12px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    transition: color 0.2s ease;
}

.course-pill:hover {
    color: #005bc2;
}

.course-pill.is-active {
    color: #005bc2;
    font-weight: 700;
}

.course-pill.is-active::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -11px;
    height: 3px;
    border-radius: 999px;
    background: #005bc2;
}

.course-pill__count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 14px;
    padding: 0 5px;
    border-radius: 999px;
    background: #eef2fb;
    color: #8792a6;
    font-size: 9px;
    font-weight: 700;
    line-height: 1;
}

.course-create-btn {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    border: 0;
    border-radius: 999px;
    background: #005bc2;
    color: #ffffff;
    min-width: 132px;
    height: 34px;
    padding: 0 18px;
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
    box-shadow: none;
    transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
}

.course-create-btn:hover {
    filter: brightness(1.03);
}

.course-create-btn__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 999px;
    background: transparent;
    font-size: 15px;
    line-height: 1;
}

.course-tools {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    margin-bottom: 16px;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
}

.course-search {
    width: 340px;
    max-width: 100%;
}

.course-search__icon {
    width: 18px;
    height: 18px;
    color: #7a8090;
}

.course-status-filter {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 14px 0 16px;
    border: 1px solid rgba(210, 220, 236, 0.9);
    border-radius: 999px;
    background: linear-gradient(180deg, #ffffff 0%, #f7faff 100%);
    box-shadow: 0 6px 16px rgba(80, 103, 136, 0.06);
}

.course-status-filter--sidebar {
    width: 100%;
    min-height: 42px;
    padding-right: 12px;
}

.course-status-filter__label {
    color: #5c6880;
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;
}

.course-status-filter__select {
    width: 96px;
}

.course-status-filter__select--wide {
    width: 100%;
}

.course-workspace {
    display: grid;
    grid-template-columns: 226px minmax(0, 1fr);
    gap: 16px;
    align-items: start;
}

.course-sidebar {
    position: sticky;
    top: 12px;
}

.course-sidebar__panel {
    padding: 18px 18px 20px;
    border: 1px solid #dfe5f2;
    border-radius: 14px;
    background: #ffffff;
    box-shadow: none;
}

.course-sidebar__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 18px;
    padding-bottom: 18px;
    border-bottom: 1px solid #edf1f6;
}

.course-sidebar__heading {
    color: #101828;
    font-size: 16px;
    font-weight: 700;
}

.course-sidebar__clear {
    border: 0;
    background: transparent;
    color: #005bc2;
    font-size: 12px;
    font-weight: 700;
    padding: 0;
}

.course-sidebar__group + .course-sidebar__group {
    margin-top: 18px;
    padding-top: 18px;
    border-top: 1px solid #edf1f6;
}

.course-sidebar__group-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    margin-bottom: 12px;
    padding: 0;
    border: 0;
    background: transparent;
    text-align: left;
    cursor: pointer;
}

.course-sidebar__group-head--stack {
    margin-bottom: 8px;
}

.course-sidebar__group-title {
    color: #101828;
    font-size: 15px;
    font-weight: 700;
}

.course-sidebar__group-caption {
    margin: 10px 0 8px 24px;
    color: #b1b9c9;
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
}

.course-sidebar__list {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.course-sidebar__collapse {
    display: grid;
    grid-template-rows: 1fr;
    opacity: 1;
    transition: grid-template-rows 0.24s ease, opacity 0.18s ease;
}

.course-sidebar__collapse.is-collapsed {
    grid-template-rows: 0fr;
    opacity: 0;
}

.course-sidebar__collapse-inner {
    overflow: hidden;
}

.course-sidebar__subcategory-groups {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.course-sidebar__subcategory-group + .course-sidebar__subcategory-group {
    padding-top: 2px;
}

.course-sidebar__item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 34px;
    padding: 0;
    border: 0;
    background: transparent;
    color: #334155;
    text-align: left;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.45;
    border-radius: 6px;
    transition: color 0.2s ease, background-color 0.2s ease;
}

.course-sidebar__item:hover {
    color: #005bc2;
    background: rgba(239, 244, 255, 0.55);
}

.course-sidebar__item.is-active {
    color: #005bc2;
    font-weight: 500;
}

.course-sidebar__bullet {
    width: 16px;
    height: 16px;
    border: 1.5px solid #8f99ab;
    border-radius: 2px;
    background: #ffffff;
    flex-shrink: 0;
    position: relative;
    transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
}

.course-sidebar__item.is-active .course-sidebar__bullet {
    border-color: #2f5ee5;
    background: #2f5ee5;
}

.course-sidebar__item.is-active .course-sidebar__bullet::after {
    content: "";
    position: absolute;
    left: 4px;
    top: 1px;
    width: 4px;
    height: 8px;
    border-right: 2px solid #ffffff;
    border-bottom: 2px solid #ffffff;
    transform: rotate(45deg);
}

.course-sidebar__item-label {
    flex: 1;
    min-width: 0;
    line-height: 1.35;
}

.course-sidebar__count {
    min-width: 14px;
    color: #9aa4b6;
    font-size: 12px;
    font-weight: 400;
    line-height: 1;
    text-align: right;
}

.course-sidebar__chevron {
    width: 8px;
    height: 8px;
    border-right: 1.5px solid #98a2b3;
    border-bottom: 1.5px solid #98a2b3;
    transform: rotate(45deg);
    margin-right: 2px;
    margin-top: -3px;
    flex-shrink: 0;
    transition: transform 0.22s ease, border-color 0.2s ease;
}

.course-sidebar__group-head:hover .course-sidebar__chevron {
    border-color: #005bc2;
}

.course-sidebar__chevron.is-collapsed {
    transform: rotate(-45deg);
    margin-top: 0;
}

.course-main {
    min-width: 0;
}

.course-board {
    flex: 1;
    min-height: 0;
    padding-top: 0;
}

.course-board__scroll {
    height: auto;
    min-height: 0;
    max-height: none;
    overflow: visible;
    padding: 0 0 28px;
}

.course-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    justify-content: stretch;
    align-content: start;
    gap: 14px;
}

.course-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: 1px solid #edf1f6;
    border-radius: 12px;
    background: #ffffff;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.course-card:hover {
    transform: translateY(-2px);
    border-color: #dce6f5;
    box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08);
}

.course-card.cursor-not-allowed:hover {
    transform: none;
    border-color: #edf1f6;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.course-cover {
    position: relative;
    overflow: hidden;
    aspect-ratio: 16 / 9;
    background: linear-gradient(180deg, rgba(0, 91, 194, 0.06) 0%, rgba(243, 247, 255, 0.96) 100%);
}

.course-card__image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center center;
    transition: transform 0.45s ease;
}

.course-card:hover .course-card__image {
    transform: scale(1.03);
}

.course-card.cursor-not-allowed:hover .course-card__image {
    transform: none;
}

.course-card__actions {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 10;
    display: flex;
    gap: 6px;
}

.course-card__action-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: 0;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.98);
    box-shadow: 0 10px 18px rgba(25, 27, 35, 0.12);
    transition: background-color 0.2s ease, transform 0.2s ease;
}

.course-card__action-btn:hover {
    transform: translateY(-1px);
    background: #ffffff;
}

.course-card__action-btn--danger:hover {
    background: #fff1f2;
}

.course-card__action-btn--accent:hover {
    background: #eef4ff;
}

.course-card__tag {
    position: absolute;
    right: 0;
    bottom: 0;
    z-index: 10;
    border-top-left-radius: 14px;
    padding: 7px 12px;
    font-size: 12px;
    font-weight: 800;
    line-height: 1;
}

.course-card__tag--mine {
    background: rgba(0, 91, 194, 0.94);
    color: #ffffff;
}

.course-card__tag--shared {
    background: rgba(52, 199, 89, 0.95);
    color: #ffffff;
}

.course-card__cover-empty {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.course-card__body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    gap: 6px;
    min-height: 96px;
    padding: 12px 12px 14px;
    background: #ffffff;
}

.course-card__title {
    color: #18212f;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.45;
    text-align: left;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
    overflow: hidden;
    transition: color 0.22s ease;
}

.course-card__desc {
    color: #6b7280;
    font-size: 11px;
    line-height: 1.45;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: 30px;
}

.course-card__meta {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #98a2b3;
    font-size: 10px;
    line-height: 1;
}

.course-card:hover .course-card__title {
    color: #005bc2;
}

.course-card--skeleton {
    padding: 0;
}

.course-card--skeleton :deep(.el-skeleton) {
    display: flex;
    flex-direction: column;
    height: 100%;
}

.course-card__cover-skeleton {
    display: block;
    width: 100%;
    height: 100% !important;
    border-radius: 0;
}

.course-card__title-skeleton {
    display: block;
    width: 72%;
    height: 16px !important;
    margin: 0 auto;
}

.course-empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100%;
    color: #788196;
    font-size: 14px;
}

.course-cover-skeleton {
    background: linear-gradient(110deg, #e8edf3 8%, #f7f9fc 18%, #e8edf3 33%);
    background-size: 200% 100%;
    animation: courseCoverShimmer 1.2s linear infinite;
}

@keyframes courseCoverShimmer {
    0% {
        background-position: 200% 0;
    }
    100% {
        background-position: -200% 0;
    }
}

.tooltip-wrapper {
    display: inline-block;
}

.tooltip-content {
    position: absolute;
    top: calc(100% + 8px);
    left: 50%;
    transform: translateX(-50%);
    padding: 6px 12px;
    background: #18212f;
    color: #ffffff;
    font-size: 12px;
    border-radius: 6px;
    white-space: nowrap;
    opacity: 0;
    visibility: hidden;
    transition: all 0.2s ease;
    z-index: 100;
}

.tooltip-arrow {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 5px solid transparent;
    border-bottom-color: #18212f;
}

.tooltip-wrapper:hover .tooltip-content {
    opacity: 1;
    visibility: visible;
}

:deep(.course-search__input > input) {
    height: 34px !important;
    border: 0 !important;
    border-radius: 999px !important;
    background: #f2f4f7 !important;
    padding: 0 34px 0 34px !important;
    color: #18212f !important;
    font-size: 11px !important;
    box-shadow: none !important;
}

:deep(.course-search__input > input::placeholder) {
    color: #7d8799 !important;
}

:deep(.course-search__input > input:focus) {
    border-color: #cfe0f8 !important;
    background: #ffffff !important;
    box-shadow:
        0 0 0 2px rgba(0, 91, 194, 0.08) !important;
}

:deep(.course-search__input > .absolute:first-child) {
    left: 12px !important;
    color: #6f7b90 !important;
}

:deep(.course-search__input > button) {
    right: 12px !important;
}

:deep(.course-status-filter__select > div) {
    min-height: auto !important;
    border: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    padding: 0 !important;
    box-shadow: none !important;
}

:deep(.course-status-filter__select > div > span:first-child) {
    color: #005bc2 !important;
    font-size: 14px !important;
    font-weight: 800 !important;
}

:deep(.course-status-filter__select > div > svg) {
    color: #7a8090 !important;
}

:deep(.course-status-filter__select > div.ring-2) {
    box-shadow: none !important;
}

:global(.course-status-filter__dropdown) {
    min-width: 110px !important;
    max-height: none !important;
    overflow: visible !important;
    border: 1px solid rgba(194, 198, 215, 0.7) !important;
    border-radius: 14px !important;
    box-shadow: 0 18px 36px rgba(25, 27, 35, 0.12) !important;
    padding: 6px 0 !important;
}

:global(.course-status-filter__dropdown > div.py-1) {
    max-height: none !important;
    overflow: visible !important;
}

:global(.course-status-filter__dropdown > div.py-1 > div) {
    margin: 0 8px 4px !important;
    border-radius: 8px !important;
    padding: 10px 14px !important;
    color: #5a606f !important;
    font-size: 13px !important;
    font-weight: 600 !important;
    white-space: nowrap !important;
    overflow: hidden !important;
    text-overflow: ellipsis !important;
    transition: background-color 0.2s ease, color 0.2s ease !important;
}

:global(.course-status-filter__dropdown > div.py-1 > div:not(.text-gray-700)) {
    background: #eef4ff !important;
    color: #005bc2 !important;
    font-weight: 800 !important;
}

:global(.course-status-filter__dropdown > div.py-1 > div.text-gray-700:hover) {
    background: #f5f8ff !important;
    color: #005bc2 !important;
}

.course-page::-webkit-scrollbar,
.course-board__scroll::-webkit-scrollbar {
    width: 6px;
    height: 6px;
}

.course-page::-webkit-scrollbar-track,
.course-board__scroll::-webkit-scrollbar-track {
    background: transparent;
}

.course-page::-webkit-scrollbar-thumb,
.course-board__scroll::-webkit-scrollbar-thumb {
    background-color: rgba(174, 179, 181, 0.3);
    border-radius: 999px;
}

@media (max-width: 1780px) {
    .course-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 1580px) {
    .course-search {
        width: 100%;
    }

    .course-topbar {
        margin-bottom: 16px;
    }
}

@media (max-width: 1320px) {
    .course-topbar {
        flex-wrap: wrap;
    }

    .course-workspace {
        grid-template-columns: 1fr;
    }

    .course-sidebar {
        position: static;
    }

    .course-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

}

@media (max-width: 900px) {
    .course-grid {
        grid-template-columns: 1fr;
    }
}
</style>
