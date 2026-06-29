<template>
  <div
    ref="pageRef"
    class="course-detail-page"
    :style="{ '--course-shell-width': courseShellWidth }"
  >
    <div class="course-detail-shell">
      <div class="course-detail-breadcrumb">
        <button type="button" class="course-detail-breadcrumb__back" @click="goBack">
          <svg
            class="course-detail-breadcrumb__back-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <button type="button" class="course-detail-breadcrumb__link" @click="goBack">
          {{ $t("course.courseResource") }}
        </button>
        <span class="course-detail-breadcrumb__separator">/</span>
        <span class="course-detail-breadcrumb__current">{{
          courseInfo.name || "--"
        }}</span>
      </div>

      <section class="course-hero-card">
        <div class="course-hero-card__media">
          <img
            v-if="courseInfo.courseCoverUrl"
            :src="courseInfo.courseCoverUrl"
            :alt="$t('common.courseCover')"
            class="course-hero-card__image"
          />
          <div v-else class="course-hero-card__placeholder">
            <span>{{ courseInfo.name?.slice(0, 2) || "Course" }}</span>
          </div>
        </div>

        <div class="course-hero-card__content">
          <div class="course-hero-card__badges">
            <span class="course-hero-card__badge course-hero-card__badge--primary">
              {{ courseLabelList[0] || $t("course.courseResource") }}
            </span>
            <!-- <span class="course-hero-card__badge">{{ chapters.length }} Chapters</span>
            <span class="course-hero-card__badge">{{ evaluationList.length }} Lessons</span> -->
          </div>

          <div class="course-hero-card__heading">
            <div class="course-hero-card__title-block">
              <h1 class="course-hero-card__title">{{ courseInfo.name || "--" }}</h1>
              <p class="course-hero-card__desc">
                {{ courseInfo.description || $t("common.noData") }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="course-section-card">
        <div class="course-section-card__header">
          <div class="course-section-card__header-main">
            <button
              type="button"
              class="course-section-card__toggle"
              @click="chaptersExpanded = !chaptersExpanded"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                :style="{
                  transform: chaptersExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                }"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <h2 class="course-section-card__title">
              {{ $t("course.curriculumChapters") }}
            </h2>
            <span class="course-section-card__count"
              >{{ chapters.length }} {{ $t("course.lessons") }}</span
            >
          </div>
        </div>

        <div v-if="chaptersExpanded && chapters.length > 0" class="chapter-list">
          <article
            v-for="chapter in chapters"
            :key="chapter.id"
            class="chapter-row"
            :class="{ active: activeChapter === chapter.id }"
            @click="activeChapter = chapter.id"
          >
            <div class="chapter-row__main">
              <div class="chapter-row__icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path
                    d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                  />
                </svg>
              </div>
              <div class="chapter-row__copy">
                <h3 class="chapter-row__name">{{ chapter.name }}</h3>
              </div>
            </div>

            <div class="chapter-row__actions">
              <button
                class="chapter-row__btn chapter-row__btn--ghost"
                @click.stop="handlePrepare(chapter)"
              >
                Continue Prep
              </button>
              <button
                class="chapter-row__btn chapter-row__btn--primary"
                @click.stop="handleStartClass(chapter)"
              >
                Start Class
              </button>
            </div>
          </article>
        </div>
        <div
          v-else-if="chaptersExpanded && chapters.length === 0"
          class="course-empty-state"
        >
          {{ $t("common.noData") }}
        </div>
      </section>

      <section class="course-section-card">
        <div class="course-section-card__header">
          <div class="course-section-card__header-main">
            <button
              type="button"
              class="course-section-card__toggle"
              @click="evaluationExpanded = !evaluationExpanded"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                :style="{
                  transform: evaluationExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                }"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
            <h2 class="course-section-card__title">Curriculum Evaluation</h2>
          </div>
        </div>

        <div v-if="evaluationExpanded && evaluationLoading" class="course-empty-state">
          Loading...
        </div>
        <div
          v-else-if="evaluationExpanded && evaluationLoadError"
          class="course-empty-state"
        >
          {{ evaluationLoadError }}
        </div>
        <div
          v-else-if="evaluationExpanded && evaluationList.length === 0"
          class="course-empty-state"
        >
          No course evaluations available
        </div>
        <div v-else-if="evaluationExpanded" class="evaluation-list">
          <article
            v-for="item in evaluationList"
            :key="item.exerciseId"
            class="evaluation-row"
          >
            <div class="evaluation-row__copy">
              <h3 class="evaluation-row__title">{{ item.exerciseName }}</h3>
              <p class="evaluation-row__desc">
                {{ getEvaluationStatusText(item.status) }}
              </p>
            </div>

            <div class="evaluation-row__actions">
              <button
                class="evaluation-row__btn evaluation-row__btn--primary"
                @click="handleStartEvaluation"
              >
                Start Test
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>

    <CourseEvaluationModal
      v-model:visible="showEvaluationModal"
      :course-id="String(route.params.id)"
      @distribute="handleDistribute"
    />

    <SetExamModal
      v-model:visible="showSetExamModal"
      :course-id="String(route.params.id)"
      :exercise-id="currentSetExamExerciseId"
      @submit="handleExamSubmit"
      @withdraw="handleExamWithdraw"
    />

    <ExerciseDetailModal
      v-model="showExerciseDetailModal"
      :exercise-id="currentExerciseId"
      detail-source="courseEvaluation"
    />

    <SelectGradingClassModal
      v-model:visible="showGradingClassModal"
      :loading="gradingClassLoading"
      :options="gradingClassOptions"
      @select="handleGradingClassSelect"
    />

    <StartClassModal
      v-model:visible="showStartClassModal"
      :class-list="startClassData.classList"
      :initial-course-id="startClassData.initialCourseId"
      :initial-chapter-id="startClassData.initialChapterId"
      :class-only="true"
      theme="teacher2"
      ref="startClassModalRef"
      @confirm="handleStartClassConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { cursorAdmin } from "~/composables/api/curosr";
import { useTeacher } from "~/composables/api/useTeacher";
import { ElMessage } from "~/components/ui";

type ChapterId = string | number;

interface ChapterItem {
  id: ChapterId;
  name: string;
  isPrepare: number;
}

interface CourseEvaluationItem {
  courseId: number | string;
  exerciseId: string;
  exerciseName: string;
  status: number;
}

const { locale } = useI18n();

definePageMeta({ layout: "sidebar" });

const route = useRoute();
const router = useRouter();
const pageRef = ref<HTMLElement | null>(null);
const courseLayoutWidth = ref(1360);
const {
  getCursorDetail,
  startPrepare,
  getCourseEvaluationList,
  startDistribute,
  withdrawExam,
} = cursorAdmin();
const { getClassListNoPage, getTeacherStatus } = useTeacher();

const courseInfo = ref({
  id: route.params.id,
  name: "",
  description: "",
  courseCoverUrl: "",
  courseLabels: "",
});

const chapters = ref<ChapterItem[]>([]);
const activeChapter = ref<ChapterId | null>(null);
const evaluationList = ref<CourseEvaluationItem[]>([]);
const evaluationLoading = ref(false);
const evaluationLoadError = ref("");

const chaptersExpanded = ref(true);
const evaluationExpanded = ref(true);

const showEvaluationModal = ref(false);
const showSetExamModal = ref(false);
const currentSetExamExerciseId = ref<string | null>(null);
const showStartClassModal = ref(false);
const startClassData = reactive({
  classList: [] as { classId: string; className: string }[],
  initialCourseId: "",
  initialChapterId: "",
});

const ongoingClassroomBlockedMessage =
  "Please end the current course before starting a new one";

const goBack = () => {
  router.push("/system/course");
};

const getCourseLayoutWidth = () => {
  if (typeof window === "undefined") {
    return 1360;
  }

  const clientWidth = document.documentElement?.clientWidth || 0;
  const pageClientWidth = pageRef.value?.clientWidth || 0;
  const outerWidth = window.outerWidth || 0;
  const innerWidth = window.innerWidth || 0;
  const referenceWidth = outerWidth || innerWidth || clientWidth || 1360;
  const visibleWidthCandidates = [clientWidth, pageClientWidth].filter(
    (width) => width > 0
  );
  const visibleWidth = visibleWidthCandidates.length
    ? Math.min(...visibleWidthCandidates)
    : referenceWidth;
  const boundedWidth = Math.min(referenceWidth, visibleWidth);

  return Math.max(1280, Math.round(boundedWidth));
};

const syncCourseLayoutWidth = () => {
  courseLayoutWidth.value = getCourseLayoutWidth();
};

const courseShellWidth = computed(() => {
  if (courseLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(courseLayoutWidth.value))}px`;
  }

  return `${Math.min(1920, Math.max(1280, Math.round(courseLayoutWidth.value * 0.9)))}px`;
});

const courseLabelList = computed(() => {
  if (!courseInfo.value.courseLabels) return [];
  return courseInfo.value.courseLabels
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
});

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

const formatRichTextToPlainText = (content: string) => {
  if (!content) return "";

  const normalizedContent = content
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|blockquote)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "");

  return decodeHtmlEntities(normalizedContent)
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

const loadCourseDetail = async () => {
  try {
    const data = await getCursorDetail(String(route.params.id));
    if (data) {
      courseInfo.value.name = data.courseName || courseInfo.value.name;
      courseInfo.value.description = formatRichTextToPlainText(
        data.courseDesc || courseInfo.value.description
      );
      courseInfo.value.courseCoverUrl = data.courseCoverUrl || "";
      courseInfo.value.courseLabels = data.courseLabels || "";
      chapters.value = (data.chapterList || []).map((chapter: any, idx: number) => ({
        id: chapter.chapterId || idx + 1,
        name: chapter.chapterName || `Chapter ${idx + 1}`,
        isPrepare: chapter.isPrepare || 0,
      }));

      if (!activeChapter.value && chapters.value.length > 0) {
        activeChapter.value = chapters.value[0]?.id || null;
      }
    }
  } catch (error) {
    console.error("Failed to load course details:", error);
  }
};

const loadEvaluations = async () => {
  evaluationLoading.value = true;
  evaluationLoadError.value = "";

  try {
    const data = await getCourseEvaluationList(String(route.params.id));
    evaluationList.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Failed to get course evaluation list:", error);
    evaluationLoadError.value = "Failed to load course evaluation list";
    evaluationList.value = [];
  } finally {
    evaluationLoading.value = false;
  }
};

const getEvaluationStatusText = (status: number) => {
  if (status === 2) return "全部下发";
  if (status === 1) return "部分下发";
  return "未下发";
};

const handleDistribute = (item: any) => {
  console.log("Distribute evaluation:", item);
};

const handleExamSubmit = async (data: any) => {
  try {
    await startDistribute(data);
    ElMessage.success("Evaluation distributed successfully");
    showSetExamModal.value = false;
    await loadEvaluations();
  } catch (error) {
    console.error("Failed to distribute evaluation:", error);
    ElMessage.error("Failed to distribute evaluation");
  }
};

const handleExamWithdraw = async (data: any) => {
  try {
    await withdrawExam(data);
    ElMessage.success("Evaluation withdrawn successfully");
    showSetExamModal.value = false;
    await loadEvaluations();
  } catch (error) {
    console.error("Failed to withdraw evaluation:", error);
    ElMessage.error("Failed to withdraw evaluation");
  }
};

const handleGradingClassSelect = async (option: { value: string; label: string }) => {
  await router.push({
    path: "/taskmanagement",
    query: {
      tab: "assessment",
      classId: option.value,
      courseId: String(route.params.id),
      exerciseId: String(currentGradingExerciseId.value || ""),
    },
  });
};

const handleStartEvaluation = () => {
  showEvaluationModal.value = true;
};

const ensureNoOngoingClassroomBeforeStart = async () => {
  try {
    const status = await getTeacherStatus();
    if (status?.isTeach) {
      ElMessage.error(ongoingClassroomBlockedMessage);
      return false;
    }
  } catch (error) {
    console.error("校验进行中课堂失败:", error);
  }

  return true;
};

const beginClassDirectly = async (data: {
  classId: string;
  courseId: string;
  chapterId: string;
  className: string;
}) => {
  const { beginClass } = useTeacher();

  try {
    await beginClass({
      classId: data.classId,
      courseId: data.courseId,
      chapterId: data.chapterId,
      peerId: data.classId,
    });
    navigateTo(
      `/system/classroom/${data.chapterId}?classId=${
        data.classId
      }&className=${encodeURIComponent(data.className)}&courseId=${
        data.courseId
      }&from=course&autoQuickLogin=1`
    );
  } catch (error: any) {
    console.error("Failed to start class:", error);
    ElMessage.error("Failed to start class");
  }
};

const handleStartClassConfirm = async (data: {
  classId: string;
  courseId: string;
  chapterId: string;
}) => {
  const className =
    startClassData.classList.find((item) => item.classId === data.classId)?.className ||
    "";

  if (!(await ensureNoOngoingClassroomBeforeStart())) {
    return;
  }

  await beginClassDirectly({
    classId: data.classId,
    className,
    courseId: data.courseId,
    chapterId: data.chapterId,
  });
};

const handlePrepare = async (chapter: ChapterItem) => {
  if (chapter.isPrepare === 0) {
    try {
      await startPrepare(String(chapter.id), String(route.params.id));
      chapter.isPrepare = 1;
    } catch (error) {
      console.error("Failed to start preparation:", error);
      return;
    }
  }

  navigateTo(`/system/course/prepare/${route.params.id}?chapterId=${chapter.id}`);
};

const handleStartClass = async (chapter: ChapterItem) => {
  if (!(await ensureNoOngoingClassroomBeforeStart())) {
    return;
  }

  try {
    startClassData.initialCourseId = String(route.params.id);
    startClassData.initialChapterId = String(chapter.id);

    const classListRes = await getClassListNoPage();

    startClassData.classList = Array.isArray(classListRes)
      ? classListRes.map((item: any) => ({
          classId: String(item.classId || item.id),
          className: item.className,
        }))
      : [];

    if (startClassData.classList.length === 0) {
      ElMessage.warning("No classes available, unable to start class");
      return;
    }

    showStartClassModal.value = true;
  } catch (error) {
    console.error("Failed to get class setup:", error);
    ElMessage.error("Failed to start class");
  }
};

watch(locale, () => {
  loadCourseDetail();
  loadEvaluations();
});

onMounted(async () => {
  await Promise.allSettled([loadCourseDetail(), loadEvaluations()]);
  syncCourseLayoutWidth();
  window.addEventListener("resize", syncCourseLayoutWidth);
  window.visualViewport?.addEventListener("resize", syncCourseLayoutWidth);
});

onBeforeUnmount(() => {
  if (typeof window === "undefined") return;

  window.removeEventListener("resize", syncCourseLayoutWidth);
  window.visualViewport?.removeEventListener("resize", syncCourseLayoutWidth);
});
</script>

<style scoped>
.course-detail-page {
  --course-shell-width: 1360px;
  min-height: 100%;
  /* background: radial-gradient(
      circle at top left,
      rgba(120, 166, 255, 0.18),
      transparent 22%
    ),
    linear-gradient(180deg, #f8faff 0%, #f4f7fb 100%); */
}

.course-detail-shell {
  width: min(100%, 1800px, var(--course-shell-width));
  margin: 0 auto;
  padding: 24px clamp(20px, 2vw, 36px) 40px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  box-sizing: border-box;
}

.course-detail-breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #95a2b5;
  font-size: 13px;
  line-height: 1;
}

.course-detail-breadcrumb__back,
.course-detail-breadcrumb__link {
  border: none;
  background: transparent;
  padding: 0;
  color: inherit;
  cursor: pointer;
  transition: color 0.2s ease;
}

.course-detail-breadcrumb__back:hover,
.course-detail-breadcrumb__link:hover {
  color: #2d66ed;
}

.course-detail-breadcrumb__back {
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.course-detail-breadcrumb__back-icon {
  width: 16px;
  height: 16px;
}

.course-detail-breadcrumb__separator {
  color: #c0cbda;
}

.course-detail-breadcrumb__current {
  color: #5a6880;
  font-weight: 600;
}

.course-hero-card,
.course-section-card {
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #e7edf7;
  border-radius: 24px;
  box-shadow: 0 14px 32px rgba(15, 40, 84, 0.05);
}

.course-hero-card {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 20px;
  min-height: 192px;
  padding: 30px 24px;
  align-items: center;
}

.course-hero-card__media {
  width: 180px;
  height: 140px;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(145deg, #0f1f38 0%, #1e3358 60%, #356de8 100%);
  flex-shrink: 0;
}

.course-hero-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-hero-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 28px;
  font-weight: 800;
}

.course-hero-card__content {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.course-hero-card__heading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.course-hero-card__action {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.course-hero-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.course-hero-card__badge {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 8px;
  background: #f3f7fd;
  color: #6b7990;
  font-size: 11px;
  font-weight: 700;
}

.course-hero-card__badge--primary {
  background: #ebf2ff;
  color: #2d66ed;
}

.course-hero-card__heading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.course-hero-card__title-block {
  min-width: 0;
}

.course-hero-card__title {
  margin: 0 0 6px;
  color: #0f172a;
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 700;
  line-height: 1.2;
}

.course-hero-card__desc {
  margin: 0;
  color: #7a8597;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.course-primary-action {
  flex-shrink: 0;
  min-width: 150px;
  min-height: 36px;
  padding: 0 18px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #2d66ed 0%, #1657ea 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(45, 102, 237, 0.18);
}

.course-section-card {
  padding: 16px;
}

.course-section-card__header {
  margin-bottom: 8px;
}

.course-section-card__header-main {
  display: flex;
  align-items: center;
  gap: 10px;
}

.course-section-card__toggle {
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: #90a0b7;
  padding: 0;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.course-section-card__toggle svg {
  width: 14px;
  height: 14px;
  transition: transform 0.2s ease;
}

.course-section-card__title {
  margin: 0;
  color: #162033;
  font-size: 16px;
  font-weight: 700;
}

.course-section-card__count {
  display: inline-flex;
  align-items: center;
  min-height: 18px;
  padding: 0 6px;
  border-radius: 6px;
  background: #eef2f7;
  color: #8a97aa;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.chapter-list,
.evaluation-list {
  display: flex;
  flex-direction: column;
  max-height: 480px;
  overflow-y: auto;
  padding-right: 4px;
}

.chapter-list::-webkit-scrollbar,
.evaluation-list::-webkit-scrollbar {
  width: 6px;
}

.chapter-list::-webkit-scrollbar-track,
.evaluation-list::-webkit-scrollbar-track {
  background: #f5f7fa;
  border-radius: 3px;
}

.chapter-list::-webkit-scrollbar-thumb,
.evaluation-list::-webkit-scrollbar-thumb {
  background: #d1d9e6;
  border-radius: 3px;
}

.chapter-list::-webkit-scrollbar-thumb:hover,
.evaluation-list::-webkit-scrollbar-thumb:hover {
  background: #b8c5d8;
}

.chapter-row,
.evaluation-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 22px 18px;
  border-radius: 18px;
}

.chapter-row:hover,
.chapter-row.active,
.evaluation-row:hover {
  background: #fbfdff;
}

.chapter-row__main {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.chapter-row__icon {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #ebf2ff;
  color: #2d66ed;
}

.chapter-row__icon svg {
  width: 16px;
  height: 16px;
}

.chapter-row__copy,
.evaluation-row__copy {
  min-width: 0;
}

.chapter-row__name,
.evaluation-row__title {
  margin: 0;
  color: #1a2740;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.35;
}

.evaluation-row__desc {
  margin: 6px 0 0;
  color: #8a97aa;
  font-size: 12px;
  line-height: 1.6;
}

.chapter-row__actions,
.evaluation-row__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.chapter-row__btn,
.evaluation-row__btn {
  min-height: 38px;
  padding: 0 16px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.chapter-row__btn--ghost,
.evaluation-row__btn--outline {
  border: 1px solid #d9e2ef;
  background: #ffffff;
  color: #4f5f78;
}

.chapter-row__btn--ghost:hover,
.evaluation-row__btn--outline:hover {
  border-color: #c7d7f3;
  color: #2d66ed;
  background: #f8fbff;
}

.chapter-row__btn--primary,
.evaluation-row__btn--primary {
  border: none;
  background: linear-gradient(135deg, #2d66ed 0%, #1657ea 100%);
  color: #ffffff;
  box-shadow: 0 12px 20px rgba(45, 102, 237, 0.18);
}

.chapter-row__btn--primary:hover,
.evaluation-row__btn--primary:hover {
  color: #ffffff;
  background: linear-gradient(135deg, #255ee5 0%, #0f4fe0 100%);
}

.evaluation-row__btn--disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.course-empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
  color: #97a3b5;
  font-size: 14px;
}

@media (max-width: 1080px) {
  .course-hero-card {
    grid-template-columns: 1fr;
  }

  .course-hero-card__heading,
  .chapter-row,
  .evaluation-row {
    flex-direction: column;
    align-items: stretch;
  }

  .chapter-row__actions,
  .evaluation-row__actions {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
}

@media (max-width: 720px) {
  .course-detail-shell {
    padding-left: 16px;
    padding-right: 16px;
  }

  .course-primary-action,
  .chapter-row__btn,
  .evaluation-row__btn {
    width: 100%;
  }

  .chapter-row__actions,
  .evaluation-row__actions {
    justify-content: stretch;
  }
}
</style>
