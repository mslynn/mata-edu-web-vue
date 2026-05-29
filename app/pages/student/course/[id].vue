<template>
  <div class="course-detail-page">
    <div class="course-detail-shell">
      <div class="course-breadcrumb">
        <div class="course-breadcrumb__trail">
          <span class="course-breadcrumb__link" @click="goCourseCenter">{{ $t('nav.home') }}</span>
          <span class="course-breadcrumb__separator">/</span>
          <span class="course-breadcrumb__link" @click="goCourseCenter">{{ $t('studentHome.courseCenterTitle') }}</span>
          <span class="course-breadcrumb__separator">/</span>
          <span class="course-breadcrumb__current">{{ courseInfo.name || $t('course.courseResource') }}</span>
        </div>
      </div>

      <!-- 课程信息卡片 -->
      <div class="course-info-card">
        <div class="course-cover">
          <img v-if="courseInfo.courseCoverUrl" :src="courseInfo.courseCoverUrl" :alt="$t('common.courseCover')" />
          <div v-else class="cover-placeholder">
            <span>{{ $t('common.courseCover') }}</span>
          </div>
        </div>
        <div class="course-content">
          <div class="course-content__head">
            <h2 class="course-title">{{ courseInfo.name }}</h2>
            <span class="course-meta-badge">{{ chapters.length }}{{ $t('course.chapter') }}</span>
          </div>
          <p class="course-desc">{{ courseInfo.description || '暂无课程简介' }}</p>
          <button class="evaluation-btn">{{ $t('course.courseEvaluation') }}</button>
        </div>
      </div>

      <!-- 章节详情 -->
      <div class="chapter-section">
        <div class="section-title">{{ $t('course.chapterDetails') }}</div>
        <div class="chapter-list">
          <NuxtLink
            v-for="chapter in chapters"
            :key="chapter.id"
            :to="`/student/course/preview/${route.params.id}?chapterId=${chapter.id}`"
            class="chapter-item"
          >
            <span class="chapter-item__name">{{ chapter.name }}</span>
            <svg class="chapter-item__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { cursorAdmin } from '~/composables/api/curosr'

definePageMeta({ layout: 'blank' })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { getCursorDetail } = cursorAdmin()

const courseInfo = ref({
  name: '',
  description: '',
  courseCoverUrl: ''
})

const chapters = ref<{ id: number; name: string }[]>([])

const goCourseCenter = () => {
  router.push('/student/course')
}

onMounted(async () => {
  try {
    const data = await getCursorDetail(String(route.params.id))
    if (data) {
      courseInfo.value.name = data.courseName || ''
      courseInfo.value.description = data.courseDesc || ''
      courseInfo.value.courseCoverUrl = data.courseCoverUrl || ''
      
      if (data.chapterList && Array.isArray(data.chapterList)) {
        chapters.value = data.chapterList.map((c: any, idx: number) => ({
          id: c.chapterId || idx + 1,
          name: c.chapterName || `${t('course.chapter')}${idx + 1}`
        }))
      }
    }
  } catch (error) {
    console.error('Failed to load course details:', error)
  }
})
</script>

<style scoped>
.course-detail-page {
  min-height: 100vh;
  background:
    radial-gradient(circle at top right, rgba(75, 142, 255, 0.16), transparent 24%),
    linear-gradient(180deg, #f4f8ff 0%, #f8f9fa 100%);
  padding: 20px 0 24px;
}

.course-detail-shell {
  width: min(1880px, max(1280px, 96.5vw));
  min-height: calc(100vh - 44px);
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

.course-info-card {
  display: flex;
  gap: 24px;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 24px;
  border: 1px solid #dbe7f5;
  padding: 24px;
  box-shadow: 0 16px 34px rgba(18, 43, 73, 0.06);
}

.course-cover {
  width: 200px;
  aspect-ratio: 1 / 1;
  border-radius: 20px;
  overflow: hidden;
  flex-shrink: 0;
  background: linear-gradient(180deg, #eef4fb 0%, #e4edf8 100%);
}
.course-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 14px;
}

.course-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.course-content__head {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.course-title {
  font-size: 32px;
  font-weight: 600;
  color: #31445d;
  line-height: 1.3;
}

.course-meta-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 76px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  background: #edf5ff;
  color: #005bc2;
  font-size: 14px;
  font-weight: 600;
}

.course-desc {
  font-size: 15px;
  color: #5f6f86;
  line-height: 1.9;
  margin-bottom: 20px;
}

.evaluation-btn {
  width: fit-content;
  padding: 10px 22px;
  background: linear-gradient(90deg, #005bc2 0%, #2d7ef7 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(0, 91, 194, 0.18);
  transition: all 0.2s ease;
}

.evaluation-btn:hover {
  background: linear-gradient(90deg, #004fa9 0%, #246fe0 100%);
}

.chapter-section {
  flex: 0 0 560px;
  height: 560px;
  min-height: 560px;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.92);
  border-radius: 24px;
  border: 1px solid #dbe7f5;
  padding: 20px 24px 24px;
  box-shadow: 0 16px 34px rgba(18, 43, 73, 0.06);
}
.section-title {
  font-size: 22px;
  font-weight: 600;
  color: #31445d;
  margin-bottom: 18px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5edf7;
  text-align: left;
}
.chapter-list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding-right: 4px;
}
.chapter-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  background: #f8fbff;
  border-radius: 14px;
  border: 1px solid #e5edf7;
  font-size: 15px;
  color: #31445d;
  transition: all 0.2s ease;
}
.chapter-item:hover {
  background: #edf5ff;
  border-color: #b9d3fb;
  color: #005bc2;
}

.chapter-item__name {
  flex: 1;
  min-width: 0;
}

.chapter-item__arrow {
  width: 16px;
  height: 16px;
  color: #8da0bb;
  flex-shrink: 0;
}

.loading-state, .empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
  color: #999;
}

@media (max-width: 1360px) {
  .course-info-card {
    align-items: flex-start;
  }

  .course-cover {
    width: 180px;
  }

  .chapter-section {
    flex-basis: 500px;
    height: 500px;
    min-height: 500px;
  }
}
</style>
