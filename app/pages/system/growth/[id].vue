<template>
    <div class="growth-detail-page flex-1 flex flex-col">
        <!-- 顶部导航 -->
        <div class="detail-header">
            <button class="back-btn" :aria-label="$t('common.back')" @click="goBack">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                </svg>
            </button>
            <div class="breadcrumb">
                <span class="breadcrumb__entry" @click="goBack">{{ $t('growth.teacherTraining') }}</span>
                <span class="breadcrumb__separator">/</span>
                <span class="breadcrumb__current">{{ courseInfo.name }}</span>
            </div>
        </div>

        <!-- 内容区 -->
        <div class="detail-content flex-1 overflow-auto p-6">
            <!-- 课程信息卡片 -->
            <div class="course-info-card bg-white p-6 mb-6 flex gap-6">
                <!-- 封面图 -->
                <div class="cover-box">
                    <img v-if="courseInfo.cover" :src="courseInfo.cover" :alt="courseInfo.name" class="w-full h-full object-cover" />
                    <template v-else>
                        <div class="absolute inset-0 flex items-center justify-center">
                            <span class="text-gray-400 text-sm">{{ $t('common.courseCover') }}</span>
                        </div>
                        <svg class="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                            <line x1="0" y1="0" x2="100%" y2="100%" stroke="#ccc" stroke-width="1" />
                            <line x1="100%" y1="0" x2="0" y2="100%" stroke="#ccc" stroke-width="1" />
                        </svg>
                    </template>
                </div>
                <!-- 课程信息 -->
                <div class="course-meta flex-1">
                    <h1 class="course-meta__title">{{ courseInfo.name }}</h1>
                    <p class="course-meta__desc">{{ courseInfo.description }}</p>
                    <!-- 标签 -->
                    <div v-if="courseInfo.tags.length" class="course-tags">
                        <span v-for="tag in courseInfo.tags" :key="tag" class="course-tag">{{ tag }}</span>
                    </div>
                </div>
            </div>

            <!-- 课程内容标签 -->
            <div class="ml-[20px]">
                <span class="course-content-tab">{{ $t('growth.courseContent') }}</span>
            </div>
            
            <!-- 课程内容 -->
            <div class="course-content bg-white border border-dashed border-gray-300">
                <!-- 章节列表 -->
                <div class="chapter-list">
                    <div 
                        v-for="(chapter, index) in chapterList" 
                        :key="chapter.id"
                        class="chapter-item flex items-center justify-between px-6 py-4 border-b border-gray-100 hover:bg-gray-50"
                    >
                        <span class="text-sm text-gray-700">{{ String(index + 1).padStart(2, '0') }} {{ chapter.name }}</span>
                        <button 
                            class="start-btn"
                            @click="startLearning(chapter)"
                        >
                            {{ $t('growth.startLearning') }}
                        </button>
                    </div>
                </div>
                <!-- 空状态 -->
                <div v-if="!chapterList.length" class="px-6 py-12 text-center text-gray-400">
                    {{ $t('growth.noChapter') }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { growthAdmin } from '~/composables/api/growth'

definePageMeta({
    layout: 'sidebar'
})

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { getTeacherCourseDetail } = growthAdmin()

// 课程信息
const courseInfo = ref({
    id: '',
    name: '',
    description: '',
    cover: '',
    tags: [] as string[]
})

// 章节列表
const chapterList = ref<{ id: string; name: string }[]>([])

// 加载状态
const loading = ref(false)

const decodeHtmlEntities = (content: string) => {
    if (!content) return ''
    if (import.meta.client) {
        const textarea = document.createElement('textarea')
        textarea.innerHTML = content
        return textarea.value
    }
    return content
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
}

const formatRichTextToPlainText = (content: string) => {
    if (!content) return ''

    const normalizedContent = content
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|blockquote)>/gi, '\n')
        .replace(/<li[^>]*>/gi, '• ')
        .replace(/<[^>]+>/g, '')

    return decodeHtmlEntities(normalizedContent)
        .replace(/\r\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
}

// 返回上一页
const goBack = () => {
    router.back()
}

// 开始学习
const startLearning = (chapter: { id: string; name: string }) => {
    navigateTo({
        path: `/system/growth/learn/${chapter.id}`,
        query: {
            chapterName: chapter.name,
            courseName: courseInfo.value.name
        }
    })
}

// 加载课程详情
const loadCourseDetail = async () => {
    const courseId = route.params.id as string
    loading.value = true
    try {
        const data = await getTeacherCourseDetail(courseId)
        if (data) {
            courseInfo.value = {
                id: data.courseId || courseId,
                name: data.courseName || '',
                description: formatRichTextToPlainText(data.courseDesc || data.courseDescription || data.description || ''),
                cover: data.courseCoverUrl || data.coverUrl || '',
                tags: data.tags || []
            }
            // 章节列表
            chapterList.value = (data.chapters || data.chapterList || []).map((item: any) => ({
                id: item.chapterId || item.id,
                name: item.chapterName || item.name
            }))
        }
    } catch (error) {
        console.error('加载课程详情失败:', error)
    } finally {
        loading.value = false
    }
}

onMounted(() => {
    loadCourseDetail()
})
</script>

<style scoped>
.growth-detail-page {
    height: calc(100vh - 70px);
    overflow: hidden;
    background:
        radial-gradient(circle at top left, rgba(75, 142, 255, 0.14) 0%, transparent 26%),
        radial-gradient(circle at top right, rgba(0, 91, 194, 0.1) 0%, transparent 24%),
        linear-gradient(180deg, #f7fbff 0%, #f3f8ff 18%, #ffffff 100%);
}

.detail-header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 24px 10px;
}

.detail-content {
    position: relative;
}

.back-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
    border: 1px solid rgba(194, 214, 242, 0.92);
    border-radius: 12px;
    background: linear-gradient(180deg, #ffffff 0%, #f4f8ff 100%);
    color: #005bc2;
    box-shadow: 0 10px 24px rgba(0, 91, 194, 0.08);
    cursor: pointer;
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease,
        border-color 0.2s ease,
        background-color 0.2s ease;
}

.back-btn:hover {
    transform: translateY(-1px);
    border-color: rgba(75, 142, 255, 0.45);
    background: #ffffff;
    box-shadow: 0 14px 28px rgba(0, 91, 194, 0.12);
}

.breadcrumb {
    display: inline-flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    min-height: 42px;
    padding: 0 14px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.86);
    border: 1px solid rgba(214, 228, 248, 0.95);
    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.04);
    backdrop-filter: blur(14px);
    color: #6a7a92;
    font-size: 13px;
}

.breadcrumb__entry {
    color: #005bc2;
    font-weight: 700;
    cursor: pointer;
    transition: color 0.2s ease;
}

.breadcrumb__entry:hover {
    color: #4b8eff;
}

.breadcrumb__separator {
    color: #a1b3cf;
}

.breadcrumb__current {
    color: #23344e;
    font-weight: 600;
}

.cover-box {
    width: 220px;
    height: 276px;
    flex-shrink: 0;
    background: linear-gradient(180deg, #f7fbff 0%, #edf4ff 100%);
    border-radius: 22px;
    overflow: hidden;
    position: relative;
    box-shadow: inset 0 0 0 1px rgba(214, 228, 248, 0.9);
}

.course-info-card {
    border-radius: 28px;
    border: 1px solid rgba(221, 233, 248, 0.96);
    box-shadow: 0 20px 48px rgba(15, 23, 42, 0.05);
    position: relative;
    overflow: hidden;
    background:
        radial-gradient(circle at top right, rgba(75, 142, 255, 0.1) 0%, transparent 28%),
        linear-gradient(180deg, #ffffff 0%, #fcfdff 100%);
}

.course-info-card::before {
    content: "";
    position: absolute;
    inset: 0 0 auto auto;
    width: 220px;
    height: 220px;
    background: radial-gradient(circle, rgba(75, 142, 255, 0.16) 0%, transparent 68%);
    pointer-events: none;
}

.course-meta {
    position: relative;
    z-index: 1;
    padding: 8px 0;
}

.course-meta__title {
    margin: 8px 0 16px;
    color: #22324a;
    font-size: 38px;
    line-height: 1.14;
    font-weight: 800;
}

.course-meta__desc {
    margin: 0 0 20px;
    max-width: 780px;
    color: #6b7280;
    font-size: 15px;
    line-height: 1.9;
    white-space: pre-wrap;
}

.course-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.course-tag {
    display: inline-flex;
    align-items: center;
    min-height: 34px;
    padding: 0 14px;
    border-radius: 999px;
    background: #f4f8ff;
    border: 1px solid #d7e6fb;
    color: #356bb3;
    font-size: 13px;
    font-weight: 600;
}

.course-content-tab {
    display: inline-block;
    min-width: 100px;
    height: 38px;
    line-height: 38px;
    padding: 0 20px;
    background: linear-gradient(135deg, #4b8eff 0%, #005bc2 100%);
    color: white;
    font-size: 14px;
    border-radius: 14px 14px 0 0;
    box-shadow: 0 12px 24px rgba(0, 91, 194, 0.18);
}

.course-content {
    border-radius: 0 18px 18px 18px;
    background: rgba(255, 255, 255, 0.92);
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.04);
    border-color: #d9e5f5 !important;
}

.start-btn {
    width: 121px;
    height: 38px;
    background: linear-gradient(135deg, #4b8eff 0%, #005bc2 100%);
    color: white;
    font-size: 14px;
    border: none;
    border-radius: 10px;
    box-shadow: 0 10px 22px rgba(0, 91, 194, 0.16);
    cursor: pointer;
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease,
        filter 0.2s ease;
}

.start-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 14px 28px rgba(0, 91, 194, 0.22);
    filter: saturate(1.03);
}

.chapter-item {
    transition:
        background-color 0.2s ease,
        transform 0.2s ease;
}

.chapter-item:hover {
    background: #f7fbff;
}
</style>
