<template>
  <div
    ref="lessonsRecordPageRef"
    class="lessonsrecord-page"
    :style="pageAdaptiveStyle"
  >
    <div class="lessonsrecord-shell">
      <div class="lessonsrecord-topbar">
        <button class="lessonsrecord-back" type="button" @click="router.back()">
          <svg
            class="lessonsrecord-back__icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span class="lessonsrecord-back__text">返回</span>
        </button>
      </div>

      <div class="lessonsrecord-main">
        <section class="lessonsrecord-section">
          <div class="lessonsrecord-section__header">
            <h2 class="lessonsrecord-section__title">我的课程</h2>
            <span class="lessonsrecord-section__underline"></span>
          </div>

          <div class="carousel-shell">
            <div class="carousel-frame">
              <button
                class="carousel-arrow"
                type="button"
                aria-label="上一门课程"
                @click="scrollCarousel(-1)"
              >
                <svg
                  class="carousel-arrow__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <div ref="carouselRef" class="carousel-viewport">
                <div v-if="isCarouselLoading" class="carousel-skeleton-list">
                  <div
                    v-for="idx in 5"
                    :key="`skeleton-${idx}`"
                    class="carousel-skeleton-card skeleton-card"
                    :class="idx === 2 ? 'is-emphasis' : ''"
                  ></div>
                </div>
                <div
                  v-else-if="carouselCourses.length > 0"
                  class="carousel-track"
                  :class="carouselCourses.length <= 2 ? 'carousel-track--compact' : ''"
                  :style="{ transform: `translateX(-${carouselOffset}px)` }"
                >
                  <div
                    v-for="course in carouselCourses"
                    :key="course.courseId"
                    class="carousel-item"
                    :class="
                      String(course.courseId) === selectedCourseId
                        ? 'carousel-item--active'
                        : 'carousel-item--inactive'
                    "
                    @click="selectCourse(String(course.courseId))"
                  >
                    <div
                      class="course-card"
                      :class="
                        String(course.courseId) === selectedCourseId
                          ? 'course-card--active'
                          : 'course-card--inactive'
                      "
                    >
                      <div v-if="course.taskStatus === 1" class="task-unsubmitted-badge">
                        <span>任务未提交</span>
                      </div>
                      <div class="course-card__media" :class="course.bgClass">
                        <img
                          v-if="course.coverUrl"
                          :src="course.coverUrl"
                          alt=""
                          class="course-card__image"
                        />
                        <div v-else class="course-card__placeholder">
                          {{ course.title }}
                        </div>
                      </div>
                    </div>
                    <p class="course-card__caption">
                      {{ course.title }}
                    </p>
                  </div>
                </div>
                <div v-else class="lessonsrecord-empty-state lessonsrecord-empty-state--carousel">
                  暂无课程
                </div>
              </div>

              <button
                class="carousel-arrow"
                type="button"
                aria-label="下一门课程"
                @click="scrollCarousel(1)"
              >
                <svg
                  class="carousel-arrow__icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        </section>

        <div class="lessonsrecord-divider"></div>

        <section class="lessonsrecord-panel">
          <div class="record-tabs">
            <button
              class="record-tab"
              :class="activeTab === 'lessons' ? 'record-tab--active' : 'record-tab--inactive'"
              @click="activeTab = 'lessons'"
            >
              {{ $t("lessonsRecord.classRecord") }}
            </button>
            <button
              v-if="showEvaluationTab"
              class="record-tab"
              :class="activeTab === 'evaluation' ? 'record-tab--active' : 'record-tab--inactive'"
              @click="activeTab = 'evaluation'"
            >
              课程测评
            </button>
          </div>

          <div class="lesson-record-panel">
          <template v-if="activeTab === 'lessons'">
            <!-- 记录骨架屏 -->
            <div v-if="lessonRecordLoading && lessonSkeletonCount > 0" class="lesson-grid">
              <el-skeleton
                v-for="idx in lessonSkeletonCount"
                :key="`lesson-skeleton-${idx}`"
                animated
                class="lesson-card lesson-card--skeleton"
              >
                <template #template>
                  <div class="lesson-skeleton-inner">
                    <el-skeleton-item variant="rect" class="lesson-skeleton-corner" />
                    <el-skeleton-item variant="text" class="lesson-skeleton-title" />
                    <el-skeleton-item variant="text" class="lesson-skeleton-meta" />
                    <el-skeleton-item variant="rect" class="lesson-skeleton-tag" />
                    <div class="lesson-skeleton-actions">
                      <el-skeleton-item
                        variant="button"
                        class="lesson-skeleton-btn lesson-skeleton-btn--primary"
                      />
                      <el-skeleton-item variant="button" class="lesson-skeleton-btn" />
                    </div>
                  </div>
                </template>
              </el-skeleton>
            </div>

            <!-- 记录卡片网格 -->
            <div v-else-if="lessonRecords.length > 0" class="lesson-grid">
              <div v-for="record in lessonRecords" :key="record.id" class="lesson-card">
                <div v-if="record.isLastLesson" class="lesson-last-corner">上次课</div>

                <h3 class="lesson-title">{{ record.title }}</h3>

                <div class="lesson-meta">
                  <span class="lesson-meta__item">
                    <svg
                      class="lesson-meta__icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path d="M20 21a8 8 0 1 0-16 0" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>{{ record.teacher }}</span>
                  </span>
                  <span class="lesson-meta__divider">|</span>
                  <span class="lesson-meta__item">
                    <svg
                      class="lesson-meta__icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v5l3 3" />
                    </svg>
                    <span>{{ record.time }}</span>
                  </span>
                </div>

                <span
                  class="lesson-task-tag"
                  :class="taskTagClass(record.taskStatus)"
                >
                  {{ taskTagLabel(record.taskStatus) }}
                </span>

                <div class="lesson-actions">
                  <button
                    v-for="(btn, bIdx) in record.actions"
                    :key="bIdx"
                    class="lesson-btn"
                    :class="
                      btn.disabled
                        ? 'lesson-btn--disabled'
                        : btn.primary
                          ? 'lesson-btn--primary'
                          : 'lesson-btn--secondary'
                    "
                    @click="handleLessonAction(btn, record)"
                  >
                    {{ btn.label }}
                  </button>
                </div>
              </div>
            </div>

            <div
              v-else-if="!lessonRecordLoading"
              class="lessonsrecord-empty-state"
            >
              暂无上课记录
            </div>
          </template>

          <div
            v-else-if="evaluationLoading"
            class="lessonsrecord-empty-state"
          >
            测评加载中...
          </div>

          <div v-else-if="evaluationRecords.length > 0" class="evaluation-grid">
            <div
              v-for="record in evaluationRecords"
              :key="record.id"
              class="evaluation-card"
            >
              <h3 class="evaluation-title">{{ record.title }}</h3>

              <div class="evaluation-time">
                考试时间：{{ record.examTime }}
              </div>

              <span
                class="evaluation-status"
                :class="evaluationStatusClass(getEffectiveEvaluationStatus(record))"
              >
                {{ evaluationStatusLabel(getEffectiveEvaluationStatus(record)) }}
              </span>

              <div
                v-if="getEffectiveEvaluationStatus(record) === 2 && record.starScore > 0"
                class="evaluation-score-stars"
              >
                <StarRating
                  :model-value="record.starScore"
                  :size="18"
                  :gap="3"
                  fill-color="#f7b84b"
                  empty-color="#d9e0e7"
                  readonly
                />
              </div>

              <div
                v-if="shouldShowEvaluationFooter(record)"
                class="evaluation-footer"
              >
                <div
                  v-if="getEvaluationActionLabel(getEffectiveEvaluationStatus(record))"
                  class="evaluation-actions"
                >
                  <button
                    class="evaluation-btn"
                    @click="handleEvaluationAction(record)"
                  >
                    {{ getEvaluationActionLabel(getEffectiveEvaluationStatus(record)) }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            v-else
            class="lessonsrecord-empty-state"
          >
            暂无课程测评
          </div>
        </div>
        </section>
      </div>
    </div>

    <Transition name="evaluation-countdown-float">
      <div
        v-if="activeCountdownRecord"
        class="evaluation-countdown-floating"
      >
        <span class="evaluation-countdown-label">考试倒计时：</span>
        <span class="evaluation-countdown-box">
          {{ activeCountdownDisplay.minutes }}
        </span>
        <span class="evaluation-countdown-separator">:</span>
        <span class="evaluation-countdown-box">
          {{ activeCountdownDisplay.seconds }}
        </span>
      </div>
    </Transition>

    <Transition name="evaluation-resume-float">
      <button
        v-if="showResumeEvaluationEntry"
        class="evaluation-resume-floating"
        type="button"
        @click="resumeEvaluationExam"
      >
        <span class="evaluation-resume-text">考试进行中</span>
        <span class="evaluation-resume-bars" aria-hidden="true">
          <span class="evaluation-resume-bar"></span>
          <span class="evaluation-resume-bar"></span>
          <span class="evaluation-resume-bar"></span>
          <span class="evaluation-resume-bar"></span>
        </span>
      </button>
    </Transition>

    <Teleport to="body">
      <Transition name="evaluation-start-modal">
        <div
          v-if="showExamStartModal"
          class="exam-start-overlay"
        >
          <div class="exam-start-backdrop" @click="closeExamStartModal"></div>
          <div class="exam-start-modal">
            <button class="exam-start-close" @click="closeExamStartModal" aria-label="关闭">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>

            <h3 class="exam-start-title">考试开始提示</h3>
            <div class="exam-start-content">
              <div class="exam-start-line">
                考试名称：{{ examStartRecord?.title || "-" }}
              </div>
              <div class="exam-start-line">
                考试已开始，点击开始考试，进入考试页面
              </div>
            </div>

            <button class="exam-start-btn" @click="handleExamStartConfirm">
              开始考试
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>

    <StudentTaskAnswerModal
      v-model="evaluationAnswerVisible"
      :evaluation-id="activeEvaluationId"
      :task-name="activeEvaluationName"
      :readonly="evaluationAnswerReadonly"
      @submitted="handleEvaluationSubmitted"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount, nextTick, watch } from "vue";
import { useI18n } from "vue-i18n";
import { student } from "~/composables/api/student";
import StudentTaskAnswerModal from "~/components/student/StudentTaskAnswerModal.vue";
import StarRating from "~/components/ui/StarRating.vue";
import { scoreToStars } from "~/utils/star-rating";

definePageMeta({
  layout: "blank",
});

const { t } = useI18n();
const { getStudentCourseList, getStudentChapterList, getStudentCourseTest } = student();
const route = useRoute();
const router = useRouter();
const lessonsRecordPageRef = ref<HTMLElement | null>(null);
let lessonsRecordResizeObserver: ResizeObserver | null = null;
const lessonsRecordLayoutWidth = ref(1360);
const activeTab = ref<"lessons" | "evaluation">(
  String(route.query.tab || "") === "evaluation" ? "evaluation" : "lessons"
);

const getLessonsRecordLayoutWidth = () => {
  if (typeof window === "undefined") {
    return 1360;
  }

  const clientWidth = document.documentElement?.clientWidth || 0;
  const pageClientWidth = lessonsRecordPageRef.value?.clientWidth || 0;
  const outerWidth = window.outerWidth || 0;
  const innerWidth = window.innerWidth || 0;
  const referenceWidth = outerWidth || innerWidth || clientWidth || 1360;
  const visibleWidthCandidates = [clientWidth, pageClientWidth].filter((width) => width > 0);
  const visibleWidth = visibleWidthCandidates.length
    ? Math.min(...visibleWidthCandidates)
    : referenceWidth;
  const boundedWidth = Math.min(referenceWidth, visibleWidth);

  return Math.max(1280, Math.round(boundedWidth));
};

const syncLessonsRecordLayoutWidth = () => {
  lessonsRecordLayoutWidth.value = getLessonsRecordLayoutWidth();
};

const lessonsRecordShellWidth = computed(() => {
  if (lessonsRecordLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(lessonsRecordLayoutWidth.value))}px`;
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(lessonsRecordLayoutWidth.value * 0.9))
  )}px`;
});

const pageAdaptiveStyle = computed(() => ({
  "--lessonsrecord-shell-width": lessonsRecordShellWidth.value,
}));

// 轮播
const carouselRef = ref<HTMLElement | null>(null);
const carouselOffset = ref(0);
const selectedCourseId = ref("");
const carouselCardWidth = 204;
const carouselGap = 26;
const carouselStep = carouselCardWidth + carouselGap;
const carouselSidePadding = 0;
const isCarouselLoading = ref(false);

const getMaxOffset = () => {
  const containerWidth = carouselRef.value?.clientWidth || 600;
  return Math.max(
    0,
    carouselCourses.value.length * carouselStep + carouselSidePadding * 2 - containerWidth
  );
};

const scrollCarousel = (dir: number) => {
  if (carouselCourses.value.length <= 1) return;

  const currentIndex = carouselCourses.value.findIndex(
    (item) => String(item.courseId) === selectedCourseId.value
  );
  const safeCurrentIndex = currentIndex >= 0 ? currentIndex : 0;
  const targetIndex = Math.max(
    0,
    Math.min(carouselCourses.value.length - 1, safeCurrentIndex + dir)
  );
  const targetCourse = carouselCourses.value[targetIndex];
  if (!targetCourse) return;

  selectedCourseId.value = String(targetCourse.courseId);
  scrollToCourse(String(targetCourse.courseId));
};

const scrollToCourse = (courseId: string) => {
  const index = carouselCourses.value.findIndex(
    (item) => String(item.courseId) === courseId
  );
  if (index < 0) return;
  const containerWidth = carouselRef.value?.clientWidth || 600;
  const maxOffset = getMaxOffset();
  const cardCenter = index * carouselStep + carouselCardWidth / 2 + carouselSidePadding;
  const targetOffset = cardCenter - containerWidth / 2;
  carouselOffset.value = Math.max(0, Math.min(maxOffset, targetOffset));
};

const selectCourse = (courseId: string) => {
  selectedCourseId.value = courseId;
  scrollToCourse(courseId);
};

const getInitialCourseId = (list: StudentCourseItem[]) => {
  const queryCourseId = route.query.courseId;
  const externalCourseId = Array.isArray(queryCourseId)
    ? String(queryCourseId[0] || "")
    : String(queryCourseId || "");
  if (
    externalCourseId &&
    list.some((item) => String(item.courseId) === externalCourseId)
  ) {
    return externalCourseId;
  }
  return list.length > 0 ? String(list[0]?.courseId || "") : "";
};

// 轮播课程背景渐变
const defaultCourseBgClass = "from-teal-400 to-cyan-500";
const bgClasses = [
  "from-teal-400 to-cyan-500",
  "from-purple-400 to-indigo-500",
  "from-blue-400 to-cyan-400",
  "from-green-400 to-teal-500",
  "from-orange-400 to-amber-500",
];

interface StudentCourseItem {
  courseId: string | number;
  courseName?: string;
  courseCoverUrl?: string;
  courseDesc?: string;
  courseLabels?: string;
  taskStatus?: number;
}

interface CarouselCourse {
  courseId: string | number;
  title: string;
  coverUrl: string;
  taskStatus: number;
  bgClass: string;
}

interface LessonRecordItem {
  id: string;
  chapterId: string;
  title: string;
  teacher: string;
  time: string;
  isLastLesson: boolean;
  taskStatus: 0 | 1 | 2 | 3;
  actions: {
    type: "doTask" | "viewCourseResource" | "taskDone";
    label: string;
    primary: boolean;
    disabled?: boolean;
  }[];
}

interface EvaluationRecordItem {
  id: string;
  title: string;
  courseId: string;
  examTime: string;
  examStartTime: string;
  examEndTime: string;
  score: number | null;
  totalScore: number | null;
  starScore: number;
  status: 0 | 1 | 2 | 3;
}

const carouselCourses = ref<CarouselCourse[]>([]);
const lessonRecords = ref<LessonRecordItem[]>([]);
const evaluationRecords = ref<EvaluationRecordItem[]>([]);
const lessonRecordLoading = ref(false);
const evaluationLoading = ref(false);
const evaluationLoadedCourseIds = ref<Record<string, boolean>>({});
const evaluationHiddenCourseIds = ref<Record<string, boolean>>({});
const evaluationCache = ref<Record<string, EvaluationRecordItem[]>>({});
const nowTimestamp = ref(Date.now());
const showExamStartModal = ref(false);
const examStartRecord = ref<EvaluationRecordItem | null>(null);
const evaluationAnswerVisible = ref(false);
const activeEvaluationId = ref("");
const activeEvaluationName = ref("");
const evaluationAnswerReadonly = ref(false);
const resumeEvaluationRecord = ref<EvaluationRecordItem | null>(null);
const lastAutoOpenedEvaluationId = ref("");
let lessonRecordRequestSeq = 0;
let evaluationRequestSeq = 0;
let evaluationCountdownTimer: number | null = null;
const STUDENT_PENDING_EVALUATION_NOTICE_KEY = "student_pending_evaluation_notice";
const STUDENT_EVALUATION_NOTICE_UPDATED_EVENT = "student-evaluation-notice-updated";
const lessonSkeletonCount = computed(() => lessonRecords.value.length);
const shownExamStartRecordIds = new Set<string>();
const showEvaluationTab = computed(() => {
  if (!selectedCourseId.value) return false;
  if (!evaluationLoadedCourseIds.value[selectedCourseId.value]) return false;
  return evaluationHiddenCourseIds.value[selectedCourseId.value] !== true;
});

const loadStudentCourseList = async () => {
  isCarouselLoading.value = true;
  try {
    const data = await getStudentCourseList();
    const list = Array.isArray(data) ? data : [];
    carouselCourses.value = list.map((item: StudentCourseItem, index: number) => ({
      courseId: item.courseId,
      title: String(item.courseName || `课程 ${index + 1}`),
      coverUrl: String(item.courseCoverUrl || ""),
      taskStatus: Number(item.taskStatus ?? 0),
      bgClass: bgClasses[index % bgClasses.length] || defaultCourseBgClass,
    }));
    const initialCourseId = getInitialCourseId(list);
    selectedCourseId.value = initialCourseId;
    await nextTick();
    if (initialCourseId) scrollToCourse(initialCourseId);
  } catch (error) {
    console.error("获取上课记录课程列表失败", error);
    carouselCourses.value = [];
    selectedCourseId.value = "";
  } finally {
    isCarouselLoading.value = false;
  }
};

const firstNonEmptyString = (...values: any[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const normalizeTaskStatus = (item: any): 0 | 1 | 2 | 3 => {
  const statusNum = Number(
    item?.taskStatus ?? item?.chapterStatus ?? item?.commitStatus ?? item?.status
  );
  if (statusNum === 0 || statusNum === 1 || statusNum === 2 || statusNum === 3) {
    return statusNum;
  }

  const statusText = firstNonEmptyString(
    item?.taskStatusName,
    item?.taskStatusText,
    item?.statusName,
    item?.status
  ).toLowerCase();
  if (statusText.includes("部分") || statusText.includes("partial")) return 2;
  if (statusText.includes("un") || statusText.includes("未")) return 1;
  if (statusText.includes("已") || statusText.includes("完成")) return 3;
  if (
    statusText.includes("none") ||
    statusText.includes("暂无") ||
    statusText.includes("无") ||
    statusText.includes("暂")
  ) {
    return 0;
  }
  return 0;
};

const taskTagLabel = (status: LessonRecordItem["taskStatus"]) => {
  if (status === 1) return "未完成";
  if (status === 2) return "部分未提交";
  if (status === 3) return "已完成";
  return "暂无任务";
};

const taskTagClass = (status: LessonRecordItem["taskStatus"]) => {
  if (status === 1) return "lesson-task-tag--unfinished";
  if (status === 2) return "lesson-task-tag--partial";
  if (status === 3) return "lesson-task-tag--done";
  return "lesson-task-tag--none";
};

const normalizeLessonRecord = (item: any, index: number): LessonRecordItem => {
  const isLastLesson =
    item?.isLastLesson === 1 || item?.isLastLesson === true || index === 0;
  const taskStatus = normalizeTaskStatus(item);
  const chapterId = firstNonEmptyString(item?.chapterId, item?.id, item?.recordId);
  const title =
    firstNonEmptyString(item?.chapterName, item?.chapterTitle, item?.title, item?.name) ||
    "-";
  const teacher =
    firstNonEmptyString(item?.teacherName, item?.teacher, item?.createByName) || "-";
  const time =
    firstNonEmptyString(
      item?.lessonStartTime,
      item?.lessonTime,
      item?.classTime,
      item?.startTime,
      item?.createTime,
      item?.updateTime
    ) || "-";

  return {
    id: chapterId || `${index}`,
    chapterId,
    title,
    teacher,
    time,
    isLastLesson,
    taskStatus,
    actions:
      taskStatus === 1 || taskStatus === 2
        ? [
            { type: "doTask", label: t("lessonsRecord.doTask"), primary: true },
            {
              type: "viewCourseResource",
              label: t("lessonsRecord.viewCourseResource"),
              primary: false,
            },
          ]
        : taskStatus === 3
          ? [
              {
                type: "taskDone",
                label: "任务已完成",
                primary: true,
                disabled: true,
              },
              {
                type: "viewCourseResource",
                label: t("lessonsRecord.viewCourseResource"),
                primary: false,
              },
            ]
        : [
            {
              type: "viewCourseResource",
              label: t("lessonsRecord.viewCourseResource"),
              primary: false,
            },
          ],
  };
};

const handleLessonAction = (
  action: LessonRecordItem["actions"][number],
  record: LessonRecordItem
) => {
  if (action.disabled) return;
  if (!selectedCourseId.value || !record.chapterId) return;

  if (action.type === "doTask") {
    router.push({
      path: "/student/task",
      query: {
        courseId: selectedCourseId.value,
        chapterId: record.chapterId,
        chapterName: record.title,
      },
    });
    return;
  }

  if (action.type === "viewCourseResource") {
    router.push({
      path: `/student/course/preview/${selectedCourseId.value}`,
      query: { chapterId: record.chapterId },
    });
  }
};

const normalizeLessonList = (data: any): any[] => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.list)) return data.list;
  return [];
};

const evaluationStatusLabel = (status: EvaluationRecordItem["status"]) => {
  if (status === 1) return "考试中";
  if (status === 0) return "未开始";
  if (status === 2) return "已批改";
  return "未完成";
};

const evaluationStatusClass = (status: EvaluationRecordItem["status"]) => {
  if (status === 1) return "evaluation-status--ongoing";
  if (status === 0) return "evaluation-status--upcoming";
  if (status === 2) return "evaluation-status--finished";
  return "evaluation-status--unfinished";
};

const handleEvaluationAction = (record: EvaluationRecordItem) => {
  if (getEffectiveEvaluationStatus(record) === 1) {
    resumeEvaluationRecord.value = record;
  }
  activeEvaluationId.value = record.id;
  activeEvaluationName.value = record.title;
  evaluationAnswerReadonly.value = getEffectiveEvaluationStatus(record) !== 1;
  evaluationAnswerVisible.value = true;
};

const clearStoredEvaluationNoticeIfMatched = (evaluationId: string) => {
  if (typeof window === "undefined" || !evaluationId) return;
  const stored = localStorage.getItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
  if (!stored) return;

  try {
    const parsed = JSON.parse(stored);
    const storedEvaluationId = firstNonEmptyString(parsed?.evaluationId);
    if (storedEvaluationId && storedEvaluationId === evaluationId) {
      localStorage.removeItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
      window.dispatchEvent(new Event(STUDENT_EVALUATION_NOTICE_UPDATED_EVENT));
    }
  } catch {
    localStorage.removeItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
    window.dispatchEvent(new Event(STUDENT_EVALUATION_NOTICE_UPDATED_EVENT));
  }
};

const showResumeEvaluationEntry = computed(() => {
  return !!resumeEvaluationRecord.value && !evaluationAnswerVisible.value;
});

const resumeEvaluationExam = async () => {
  if (!resumeEvaluationRecord.value) return;

  const targetRecord = resumeEvaluationRecord.value;
  activeTab.value = "evaluation";

  if (selectedCourseId.value !== targetRecord.courseId) {
    selectedCourseId.value = targetRecord.courseId;
    await nextTick();
    scrollToCourse(targetRecord.courseId);
  }

  handleEvaluationAction(targetRecord);
};

const parseEvaluationDateTime = (value: string) => {
  const text = String(value || "").trim();
  if (!text || text === "-") return null;
  const parsed = new Date(text.replace(/-/g, "/"));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getEvaluationStartTimestamp = (record: EvaluationRecordItem) => {
  const date = parseEvaluationDateTime(record.examStartTime);
  return date ? date.getTime() : null;
};

const getEffectiveEvaluationStatus = (record: EvaluationRecordItem): EvaluationRecordItem["status"] => {
  if (record.status !== 0) return record.status;
  const startTimestamp = getEvaluationStartTimestamp(record);
  if (startTimestamp !== null && nowTimestamp.value >= startTimestamp) {
    return 1;
  }
  return record.status;
};

const getEvaluationCountdownSeconds = (record: EvaluationRecordItem) => {
  if (record.status !== 0) return null;
  const startTimestamp = getEvaluationStartTimestamp(record);
  if (startTimestamp === null) return null;

  const diffSeconds = Math.floor((startTimestamp - nowTimestamp.value) / 1000);
  if (diffSeconds <= 0 || diffSeconds > 60) return null;
  return diffSeconds;
};

const getEvaluationCountdownDisplay = (record: EvaluationRecordItem) => {
  const totalSeconds = Math.max(0, getEvaluationCountdownSeconds(record) || 0);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return { minutes, seconds };
};

const shouldShowEvaluationFooter = (record: EvaluationRecordItem) => {
  return !!getEvaluationActionLabel(getEffectiveEvaluationStatus(record));
};

const activeCountdownRecord = computed(() => {
  return (
    evaluationRecords.value.find(
      (record) => getEvaluationCountdownSeconds(record) !== null
    ) || null
  );
});

const activeCountdownDisplay = computed(() => {
  if (!activeCountdownRecord.value) {
    return { minutes: "00", seconds: "00" };
  }
  return getEvaluationCountdownDisplay(activeCountdownRecord.value);
});

const closeExamStartModal = () => {
  showExamStartModal.value = false;
};

const handleExamStartConfirm = () => {
  if (examStartRecord.value) {
    handleEvaluationAction(examStartRecord.value);
  }
  showExamStartModal.value = false;
};

const buildEvaluationExamTime = (item: any) => {
  const fullRange = firstNonEmptyString(item?.examTime);
  if (fullRange) return fullRange;

  const start = firstNonEmptyString(item?.examStartTime);
  const end = firstNonEmptyString(item?.examEndTime);
  if (start && end) return `${start}-${end}`;
  if (start) return start;
  if (end) return end;
  return "-";
};

const getEvaluationActionLabel = (status: number) => {
  if (status === 1) return "去考试";
  if (status === 0) return "";
  return "查看详情";
};

const normalizeEvaluationRecord = (item: any, index: number): EvaluationRecordItem => {
  const statusNum = Number(item?.status ?? 0);
  const status: 0 | 1 | 2 | 3 =
    statusNum === 0 || statusNum === 1 || statusNum === 2 || statusNum === 3
      ? statusNum
      : 0;

  return {
    id: firstNonEmptyString(item?.evaluationId, item?.id, `evaluation-${index}`),
    title: firstNonEmptyString(item?.evaluationName, item?.title, item?.name) || "-",
    courseId: String(selectedCourseId.value || ""),
    examTime: buildEvaluationExamTime(item),
    examStartTime: firstNonEmptyString(item?.examStartTime),
    examEndTime: firstNonEmptyString(item?.examEndTime),
    score: item?.score === null || item?.score === undefined ? null : Number(item.score),
    totalScore:
      item?.totalScore === null || item?.totalScore === undefined
        ? null
        : Number(item.totalScore),
    starScore: scoreToStars(item?.score, item?.totalScore),
    status,
  };
};

const updateEvaluationCountdownState = () => {
  const targetRecord = evaluationRecords.value.find((record) => {
    if (shownExamStartRecordIds.has(record.id)) return false;
    if (record.status !== 0) return false;
    const startTimestamp = getEvaluationStartTimestamp(record);
    return startTimestamp !== null && nowTimestamp.value >= startTimestamp;
  });

  if (!targetRecord) return;

  shownExamStartRecordIds.add(targetRecord.id);
  examStartRecord.value = targetRecord;
  showExamStartModal.value = true;
};

const handleEvaluationSubmitted = async () => {
  clearStoredEvaluationNoticeIfMatched(activeEvaluationId.value);
  evaluationAnswerVisible.value = false;
  resumeEvaluationRecord.value = null;
  if (selectedCourseId.value) {
    await loadEvaluationRecords(selectedCourseId.value);
  }
};

const tryAutoOpenEvaluationFromRoute = () => {
  const queryEvaluationId = Array.isArray(route.query.evaluationId)
    ? String(route.query.evaluationId[0] || "")
    : String(route.query.evaluationId || "");
  if (!queryEvaluationId) {
    lastAutoOpenedEvaluationId.value = "";
    return;
  }
  if (lastAutoOpenedEvaluationId.value === queryEvaluationId) return;

  const matchedRecord = evaluationRecords.value.find((item) => item.id === queryEvaluationId);
  if (!matchedRecord) return;

  lastAutoOpenedEvaluationId.value = queryEvaluationId;
  activeTab.value = "evaluation";
  handleEvaluationAction(matchedRecord);
};

const loadLessonRecords = async (courseId: string) => {
  if (!courseId) {
    lessonRecords.value = [];
    return;
  }

  const requestId = ++lessonRecordRequestSeq;
  lessonRecordLoading.value = true;
  try {
    const data = await getStudentChapterList(courseId);
    if (requestId !== lessonRecordRequestSeq) return;

    const list = normalizeLessonList(data);
    lessonRecords.value = list.map((item: any, index: number) =>
      normalizeLessonRecord(item, index)
    );
  } catch (error) {
    if (requestId !== lessonRecordRequestSeq) return;
    console.error("获取上课记录章节列表失败", error);
    lessonRecords.value = [];
  } finally {
    if (requestId === lessonRecordRequestSeq) {
      lessonRecordLoading.value = false;
    }
  }
};

const loadEvaluationRecords = async (courseId: string) => {
  if (!courseId) {
    evaluationRecords.value = [];
    return;
  }

  const requestId = ++evaluationRequestSeq;
  evaluationLoading.value = true;
  try {
    const data = await getStudentCourseTest(courseId);
    if (requestId !== evaluationRequestSeq) return;

    const list = Array.isArray(data) ? data : [];
    const normalizedList = list.map((item: any, index: number) =>
      normalizeEvaluationRecord(item, index)
    );
    evaluationCache.value[courseId] = normalizedList;
    evaluationLoadedCourseIds.value[courseId] = true;
    evaluationHiddenCourseIds.value[courseId] = normalizedList.length === 0;
    evaluationRecords.value = normalizedList;
    if (normalizedList.length === 0 && activeTab.value === "evaluation") {
      activeTab.value = "lessons";
    }
  } catch (error) {
    if (requestId !== evaluationRequestSeq) return;
    console.error("获取学生课程测评列表失败", error);
    evaluationRecords.value = [];
    evaluationLoadedCourseIds.value[courseId] = true;
    evaluationHiddenCourseIds.value[courseId] = true;
  } finally {
    if (requestId === evaluationRequestSeq) {
      evaluationLoading.value = false;
    }
  }
};

const syncEvaluationRecordsByCourse = async (courseId: string) => {
  if (!courseId) {
    evaluationRecords.value = [];
    return;
  }

  if (evaluationLoadedCourseIds.value[courseId]) {
    evaluationRecords.value = evaluationCache.value[courseId] || [];
    if (evaluationHiddenCourseIds.value[courseId]) {
      activeTab.value = "lessons";
    }
    return;
  }

  await loadEvaluationRecords(courseId);
};

onMounted(() => {
  syncLessonsRecordLayoutWidth();
  window.addEventListener("resize", syncLessonsRecordLayoutWidth);
  window.visualViewport?.addEventListener("resize", syncLessonsRecordLayoutWidth);
  if (window.ResizeObserver && lessonsRecordPageRef.value) {
    lessonsRecordResizeObserver = new window.ResizeObserver(() => {
      syncLessonsRecordLayoutWidth();
    });
    lessonsRecordResizeObserver.observe(lessonsRecordPageRef.value);
  }
  loadStudentCourseList();
  evaluationCountdownTimer = window.setInterval(() => {
    nowTimestamp.value = Date.now();
  }, 1000);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", syncLessonsRecordLayoutWidth);
  window.visualViewport?.removeEventListener("resize", syncLessonsRecordLayoutWidth);
  lessonsRecordResizeObserver?.disconnect();
  lessonsRecordResizeObserver = null;
  if (evaluationCountdownTimer) {
    clearInterval(evaluationCountdownTimer);
    evaluationCountdownTimer = null;
  }
});

watch(
  () => selectedCourseId.value,
  (courseId) => {
    loadLessonRecords(courseId);
    void syncEvaluationRecordsByCourse(courseId);
  }
);

watch(
  () => route.query.courseId,
  async (newCourseId) => {
    const targetId = Array.isArray(newCourseId)
      ? String(newCourseId[0] || "")
      : String(newCourseId || "");
    if (!targetId || carouselCourses.value.length === 0) return;
    if (!carouselCourses.value.some((item) => String(item.courseId) === targetId)) return;
    await nextTick();
    selectedCourseId.value = targetId;
    scrollToCourse(targetId);
  }
);

watch(
  () => route.query.tab,
  (tab) => {
    activeTab.value = String(tab || "") === "evaluation" ? "evaluation" : "lessons";
  }
);

watch(
  () => route.query.evaluationId,
  () => {
    const queryEvaluationId = Array.isArray(route.query.evaluationId)
      ? String(route.query.evaluationId[0] || "")
      : String(route.query.evaluationId || "");
    if (!queryEvaluationId) {
      lastAutoOpenedEvaluationId.value = "";
    }
    tryAutoOpenEvaluationFromRoute();
  },
  { immediate: true }
);

watch(
  [() => nowTimestamp.value, () => evaluationRecords.value],
  () => {
    updateEvaluationCountdownState();
    tryAutoOpenEvaluationFromRoute();
  },
  { deep: true }
);

watch(
  () => evaluationAnswerVisible.value,
  (visible) => {
    if (visible) return;
    if (!resumeEvaluationRecord.value) return;
    if (evaluationAnswerReadonly.value) {
      resumeEvaluationRecord.value = null;
      return;
    }
    if (getEffectiveEvaluationStatus(resumeEvaluationRecord.value) !== 1) {
      resumeEvaluationRecord.value = null;
    }
  }
);
</script>

<style scoped>
.lessonsrecord-page {
  --lessonsrecord-min-width: 1280px;
  --lessonsrecord-max-width: 1920px;
  --lessonsrecord-shell-width: var(--lessonsrecord-min-width);
  --lessonsrecord-side-padding: clamp(48px, 4vw, 92px);
  min-width: var(--lessonsrecord-min-width);
  min-height: 100vh;
  overflow-x: auto;
  overflow-y: auto;
  background: #ffffff;
  color: #1f2937;
  font-family: "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.lessonsrecord-page::-webkit-scrollbar,
.carousel-viewport::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.lessonsrecord-page::-webkit-scrollbar-track,
.carousel-viewport::-webkit-scrollbar-track {
  background: transparent;
}

.lessonsrecord-page::-webkit-scrollbar-thumb,
.carousel-viewport::-webkit-scrollbar-thumb {
  background-color: rgba(174, 179, 181, 0.32);
  border-radius: 999px;
}

.lessonsrecord-shell {
  width: min(
    var(--lessonsrecord-max-width),
    max(var(--lessonsrecord-min-width), calc(100% - (var(--lessonsrecord-side-padding) * 2)))
  );
  max-width: var(--lessonsrecord-shell-width);
  min-width: var(--lessonsrecord-min-width);
  margin: 0 auto;
  padding: 18px 0 46px;
  box-sizing: border-box;
}

.lessonsrecord-topbar {
  display: flex;
  align-items: center;
  min-height: 38px;
  padding: 0 0 10px;
}

.lessonsrecord-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #6b7280;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.lessonsrecord-back:hover {
  color: #005bc2;
}

.lessonsrecord-back__icon {
  width: 14px;
  height: 14px;
}

.lessonsrecord-main {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding-top: 26px;
}

.lessonsrecord-section__header {
  margin-bottom: 16px;
}

.lessonsrecord-section__title {
  margin: 0;
  color: #111827;
  font-size: 22px;
  font-weight: 800;
  line-height: 1.35;
}

.lessonsrecord-section__underline {
  display: block;
  width: 22px;
  height: 4px;
  margin-top: 7px;
  border-radius: 999px;
  background: #005bc2;
}

.carousel-shell {
  position: relative;
  min-height: 326px;
  padding: 8px 12px 10px;
}

.carousel-frame {
  position: relative;
  padding: 0 52px;
}

.carousel-arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  width: 30px;
  height: 30px;
  margin-top: -15px;
  border: 1px solid rgba(203, 213, 225, 0.86);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.98);
  color: #64748b;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.08);
  transition: transform 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
  cursor: pointer;
}

.carousel-frame > .carousel-arrow:first-child {
  left: 0;
}

.carousel-frame > .carousel-arrow:last-child {
  right: 0;
}

.carousel-arrow:hover {
  color: #005bc2;
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(0, 91, 194, 0.12);
}

.carousel-arrow__icon {
  width: 14px;
  height: 14px;
}

.carousel-viewport {
  overflow: hidden;
  padding: 20px 0 0;
}

.carousel-skeleton-list,
.carousel-track {
  display: flex;
  width: max-content;
  gap: 26px;
  align-items: flex-start;
  justify-content: flex-start;
  margin: 0 auto;
  padding: 0 0 20px;
  box-sizing: border-box;
}

.carousel-track--compact {
  justify-content: center;
}

.carousel-track {
  transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.carousel-skeleton-card,
.carousel-item {
  width: 204px;
  flex: 0 0 204px;
}

.carousel-skeleton-card {
  height: 286px;
  border-radius: 28px;
}

.carousel-skeleton-card.is-emphasis {
  transform: scale(1.03);
}

.carousel-item {
  cursor: pointer;
  transition: transform 220ms ease-out, opacity 220ms ease-out;
  transform-origin: center center;
}

.carousel-item--active {
  transform: translateY(-8px) scale(1.08);
  opacity: 1;
  z-index: 3;
}

.carousel-item--inactive {
  opacity: 1;
}

.course-card {
  position: relative;
  width: 204px;
  height: 276px;
  overflow: hidden;
  border: 1px solid rgba(191, 219, 254, 0.96);
  border-radius: 26px;
  background: linear-gradient(180deg, #eaf3ff 0%, #dcecff 100%);
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.1);
  transition: border-color 0.24s ease, box-shadow 0.24s ease, transform 0.24s ease;
}

.course-card--inactive:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 26px rgba(0, 91, 194, 0.1);
}

.course-card--active {
  border-color: #005bc2;
  box-shadow:
    0 0 0 2px rgba(0, 91, 194, 0.22),
    0 20px 38px rgba(0, 91, 194, 0.16);
}

.course-card--active::after {
  content: "";
  position: absolute;
  left: 50%;
  bottom: -16px;
  width: 0;
  height: 0;
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-top: 8px solid #2f88ff;
  transform: translateX(-50%);
  filter: drop-shadow(0 4px 10px rgba(0, 91, 194, 0.26));
}

.course-card__media {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: inherit;
}

.course-card__image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 18px;
  color: #33538c;
  font-size: 15px;
  font-weight: 700;
  line-height: 1.45;
  text-align: center;
  background:
    radial-gradient(circle at 50% 34%, rgba(125, 164, 255, 0.78) 0 22%, transparent 23%),
    linear-gradient(180deg, #dfe9ff 0%, #edf3ff 100%);
}

.course-card__placeholder::before {
  content: "";
  width: 88px;
  height: 88px;
  border-radius: 999px;
  background: rgba(115, 149, 244, 0.28);
}

.course-card__caption {
  margin: 16px 0 0;
  color: #0f172a;
  font-size: 13px;
  line-height: 1.45;
  font-weight: 700;
  text-align: center;
  white-space: normal;
  overflow: visible;
  text-overflow: initial;
  transition: color 0.2s ease;
}

.carousel-item--active .course-card__caption {
  color: #005bc2;
  font-weight: 800;
  font-size: 15px;
}

.task-unsubmitted-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 10;
  padding: 4px 10px;
  color: #ffffff;
  font-size: 10px;
  line-height: 1;
  font-weight: 600;
  background: linear-gradient(90deg, #ff623d 0%, #ef3b2d 100%);
  border-radius: 999px;
  box-shadow: 0 8px 16px rgba(255, 111, 151, 0.16);
}

.lessonsrecord-divider {
  width: 100%;
  height: 1px;
  background: rgba(203, 213, 225, 0.78);
}

.lessonsrecord-panel {
  overflow: visible;
  background: transparent;
}

.record-tabs {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 6px 0 0;
}

.record-tab {
  min-width: 76px;
  height: 24px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid transparent;
  font-size: 12px;
  line-height: 1;
  font-weight: 600;
  transition: all 0.2s ease;
}

.record-tab--active {
  background: #005bc2;
  color: #ffffff;
  border-color: #005bc2;
  box-shadow: 0 12px 24px rgba(0, 91, 194, 0.14);
}

.record-tab--inactive {
  background: transparent;
  color: #475569;
}

.lesson-record-panel {
  min-height: 254px;
  padding: 12px 0 0;
  border-top: 0;
  background: transparent;
}

.lesson-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, 372px);
  gap: 18px;
  justify-content: flex-start;
  align-items: stretch;
}

.evaluation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, 372px);
  gap: 18px;
  justify-content: flex-start;
  align-items: stretch;
}

.lesson-card {
  min-height: 128px;
}

.lesson-card,
.evaluation-card {
  position: relative;
  padding: 14px 16px 14px;
  border: 2px solid #2679ff;
  border-radius: 24px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 12px 30px rgba(38, 121, 255, 0.06);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.24s ease;
}

.lesson-card:hover,
.evaluation-card:hover {
  transform: translateY(-2px);
  border-color: #1269ea;
  box-shadow: 0 16px 32px rgba(38, 121, 255, 0.1);
}

.lesson-last-corner {
  position: absolute;
  top: 10px;
  right: 10px;
  min-width: 56px;
  height: 20px;
  padding: 0 10px;
  border-radius: 999px;
  background: #edf4ff;
  color: #005bc2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  line-height: 1;
  font-weight: 600;
}

.lesson-title,
.evaluation-title {
  margin: 0;
  color: #0f172a;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 800;
}

.lesson-title {
  margin-top: 4px;
  padding-right: 64px;
}

.lesson-meta,
.evaluation-time {
  margin-top: 8px;
  color: #64748b;
  font-size: 11px;
  line-height: 1.7;
}

.lesson-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.lesson-meta__item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.lesson-meta__icon {
  width: 12px;
  height: 12px;
  color: #94a3b8;
  flex: 0 0 auto;
}

.lesson-meta__divider {
  color: #cbd5e1;
}

.lesson-task-tag,
.evaluation-status {
  margin-top: 14px;
  width: fit-content;
  min-width: 50px;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  line-height: 1;
  font-weight: 600;
}

.lesson-task-tag--unfinished {
  background: #fff1f1;
  color: #ef4444;
}

.lesson-task-tag--partial {
  background: #fff1df;
  color: #f08b2b;
}

.lesson-task-tag--done {
  background: #edf4ff;
  color: #5b7ec7;
}

.lesson-task-tag--none {
  background: #eef2f5;
  color: #93a0ad;
}

.evaluation-status--unfinished {
  background: #fff0f4;
  color: #ff5f8d;
}

.evaluation-status--ongoing {
  background: #e8f8ee;
  color: #2fa36d;
}

.evaluation-status--finished {
  background: #eef2f5;
  color: #93a0ad;
}

.evaluation-status--upcoming {
  background: #edf4ff;
  color: #005bc2;
}

.lesson-actions,
.evaluation-footer {
  margin-top: auto;
  padding-top: 14px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  flex-wrap: wrap;
}

.lesson-btn,
.evaluation-btn {
  min-width: 102px;
  height: 24px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 10px;
  line-height: 1;
  font-weight: 600;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.lesson-btn--primary {
  border: 1px solid #2f88ff;
  background: #ffffff;
  color: #005bc2;
}

.evaluation-btn {
  border: 1px solid #005bc2;
  background: #005bc2;
  color: #ffffff;
}

.lesson-btn--primary:hover {
  background: #f7fbff;
  border-color: #005bc2;
}

.evaluation-btn:hover {
  background: #0050ab;
  border-color: #0050ab;
}

.lesson-btn--secondary {
  border: 1px solid #dbeafe;
  background: #edf4ff;
  color: #005bc2;
}

.lesson-btn--secondary:hover {
  background: #e0eeff;
  border-color: #c7ddff;
}

.lesson-btn--disabled {
  border: 1px solid #dbe7f7;
  background: #eef4fb;
  color: #64748b;
  cursor: not-allowed;
}

.evaluation-actions,
.evaluation-score-stars {
  display: flex;
  align-items: center;
}

.evaluation-score-stars {
  margin-top: 18px;
}

.lessonsrecord-empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 140px;
  padding: 24px;
  border: 1px dashed rgba(148, 163, 184, 0.42);
  border-radius: 24px;
  background: #ffffff;
  color: #7a838b;
  font-size: 13px;
  font-weight: 500;
  text-align: center;
}

.lessonsrecord-empty-state--carousel {
  min-height: 214px;
}

.lesson-card--skeleton {
  pointer-events: none;
}

.lesson-card--skeleton:hover {
  transform: none;
  box-shadow: none;
  border-color: rgba(146, 191, 255, 0.86);
}

.lesson-skeleton-inner {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.lesson-skeleton-corner {
  width: 54px;
  height: 24px;
  border-radius: 999px;
  margin-left: auto;
}

.lesson-skeleton-title {
  width: 58%;
  height: 20px;
  border-radius: 10px;
  margin-top: 18px;
}

.lesson-skeleton-meta {
  width: 48%;
  height: 14px;
  border-radius: 10px;
  margin-top: 14px;
}

.lesson-skeleton-tag {
  width: 84px;
  height: 28px;
  border-radius: 999px;
  margin-top: 16px;
}

.lesson-skeleton-actions {
  margin-top: auto;
  padding-top: 18px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.lesson-skeleton-btn {
  width: 88px;
  height: 32px;
  border-radius: 999px;
}

.lesson-skeleton-btn--primary {
  width: 76px;
}

.lesson-card--skeleton :deep(.el-skeleton__item) {
  border-radius: inherit;
}

.evaluation-countdown-floating {
  position: fixed;
  left: 40px;
  bottom: 28px;
  z-index: 50;
  min-height: 60px;
  padding: 0 14px 0 18px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: linear-gradient(90deg, #2679ff 0%, #005bc2 100%);
  box-shadow: 0 18px 28px rgba(0, 91, 194, 0.2);
}

.evaluation-countdown-label {
  color: #ffffff;
  font-size: 13px;
  line-height: 1;
  font-weight: 600;
  white-space: nowrap;
}

.evaluation-countdown-box {
  min-width: 62px;
  height: 48px;
  padding: 0 12px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.98);
  color: #005bc2;
  font-size: 26px;
  line-height: 1;
  font-weight: 700;
}

.evaluation-countdown-separator {
  color: #ffffff;
  font-size: 24px;
  line-height: 1;
  font-weight: 700;
}

.evaluation-countdown-float-enter-active,
.evaluation-countdown-float-leave-active,
.evaluation-resume-float-enter-active,
.evaluation-resume-float-leave-active,
.evaluation-start-modal-enter-active,
.evaluation-start-modal-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.evaluation-countdown-float-enter-from,
.evaluation-countdown-float-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.evaluation-resume-floating {
  position: fixed;
  left: 0;
  bottom: 156px;
  z-index: 55;
  min-width: 160px;
  height: 64px;
  padding: 0 22px 0 24px;
  border-radius: 0 32px 32px 0;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: linear-gradient(90deg, #2679ff 0%, #005bc2 100%);
  color: #ffffff;
  box-shadow: 0 18px 32px rgba(0, 91, 194, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.evaluation-resume-floating:hover {
  transform: translateX(6px);
  box-shadow: 0 20px 36px rgba(0, 91, 194, 0.24);
}

.evaluation-resume-text {
  font-size: 15px;
  line-height: 1;
  font-weight: 700;
  white-space: nowrap;
}

.evaluation-resume-bars {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.evaluation-resume-bar {
  width: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.95);
  animation: evaluation-resume-pulse 1s ease-in-out infinite;
}

.evaluation-resume-bar:nth-child(1) {
  height: 16px;
  animation-delay: 0s;
}

.evaluation-resume-bar:nth-child(2) {
  height: 24px;
  animation-delay: 0.12s;
}

.evaluation-resume-bar:nth-child(3) {
  height: 20px;
  animation-delay: 0.24s;
}

.evaluation-resume-bar:nth-child(4) {
  height: 14px;
  animation-delay: 0.36s;
}

.evaluation-resume-float-enter-from,
.evaluation-resume-float-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

@keyframes evaluation-resume-pulse {
  0%,
  100% {
    opacity: 0.45;
    transform: scaleY(0.72);
  }
  50% {
    opacity: 1;
    transform: scaleY(1);
  }
}

.exam-start-overlay {
  position: fixed;
  inset: 0;
  z-index: 2200;
  display: flex;
  align-items: center;
  justify-content: center;
}

.exam-start-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(12, 15, 16, 0.32);
}

.exam-start-modal {
  position: relative;
  z-index: 1;
  width: min(420px, calc(100vw - 32px));
  border-radius: 24px;
  background: #ffffff;
  padding: 30px 34px 28px;
  border: 1px solid rgba(174, 179, 181, 0.18);
  box-shadow: 0 24px 60px rgba(12, 15, 16, 0.16);
  text-align: center;
}

.exam-start-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #8d9496;
  border-radius: 999px;
  transition: all 0.2s ease;
}

.exam-start-close:hover {
  background: #f2f4f5;
  color: #2e3335;
}

.exam-start-title {
  margin: 0;
  color: #202733;
  font-size: 18px;
  line-height: 1.4;
  font-weight: 700;
}

.exam-start-content {
  margin-top: 30px;
}

.exam-start-line {
  color: #5a6062;
  font-size: 14px;
  line-height: 1.8;
}

.exam-start-btn {
  min-width: 130px;
  height: 40px;
  margin-top: 32px;
  padding: 0 24px;
  border-radius: 999px;
  background: linear-gradient(135deg, #2679ff 0%, #005bc2 100%);
  color: #ffffff;
  font-size: 14px;
  line-height: 1;
  font-weight: 600;
  box-shadow: 0 12px 22px rgba(0, 91, 194, 0.18);
  transition: all 0.2s ease;
}

.exam-start-btn:hover {
  background: linear-gradient(135deg, #1f70f2 0%, #0050ab 100%);
}

.evaluation-start-modal-enter-from,
.evaluation-start-modal-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 1500px) {
  .lessonsrecord-page {
    --lessonsrecord-side-padding: 44px;
  }

  .lessonsrecord-shell {
    padding-bottom: 28px;
  }

  .lessonsrecord-main {
    gap: 18px;
  }

  .carousel-shell {
    min-height: 308px;
    padding: 8px 0 8px;
  }

  .carousel-frame {
    padding: 0 46px;
  }

  .carousel-skeleton-list,
  .carousel-track {
    gap: 20px;
  }

  .carousel-skeleton-card,
  .carousel-item {
    width: 188px;
    flex-basis: 188px;
  }

  .course-card {
    width: 188px;
    height: 252px;
    border-radius: 24px;
  }

  .course-card__caption {
    font-size: 13px;
  }

  .record-tabs {
    padding: 8px 0 0;
  }

  .lesson-record-panel {
    padding: 16px 0 0;
  }

  .lesson-grid {
    grid-template-columns: repeat(auto-fit, 352px);
    gap: 14px;
  }

  .evaluation-grid {
    grid-template-columns: repeat(auto-fit, 352px);
    gap: 14px;
  }

  .lesson-card,
  .evaluation-card {
    min-height: 208px;
    padding: 14px 15px 14px;
    border-radius: 24px;
  }

  .lesson-title,
  .evaluation-title {
    font-size: 14px;
  }

  .lesson-meta,
  .evaluation-time {
    margin-top: 12px;
    font-size: 12px;
  }

  .lesson-task-tag,
  .evaluation-status {
    margin-top: 16px;
  }

  .lesson-actions,
  .evaluation-footer {
    padding-top: 14px;
  }
}

@media (max-width: 1199px) {
  .lessonsrecord-shell {
    min-width: 1280px;
  }
}

@keyframes skeletonShimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.skeleton-card {
  background: linear-gradient(110deg, #e8edf3 8%, #f7f9fc 18%, #e8edf3 33%);
  background-size: 200% 100%;
  animation: skeletonShimmer 1.2s linear infinite;
  box-shadow: 0 8px 18px rgba(17, 24, 39, 0.08);
}
</style>
