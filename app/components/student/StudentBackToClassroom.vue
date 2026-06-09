<template>
  <ClientOnly>
    <button
      v-if="showButton"
      class="student-back-classroom-entry"
      type="button"
      @click="goBackToClassroom"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
      >
        <path d="M15 18l-6-6 6-6" />
      </svg>
      <span>{{ t("studentHome.returnToClassroom") }}</span>
    </button>
  </ClientOnly>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const router = useRouter();
const route = useRoute();

const STUDENT_ONGOING_CLASSROOM_KEY = "student_ongoing_classroom";
const STUDENT_PAUSE_AUTO_ENTER_KEY = "student_pause_auto_enter_classroom";
const STUDENT_CLASS_TIMER_STATE_KEY = "student_classroom_timer_state";
const STUDENT_CLASSROOM_CONFIRM_TIMEOUT = 10000;

interface StudentClassroomInfo {
  classId?: string;
  className?: string;
  teacherPeerId?: string;
  courseId?: string;
  chapterId?: string;
  chapterName?: string;
}

const showBackToClassroomEntry = ref(false);
const hasConfirmedOngoingClassroom = ref(false);
let storedClassroomValidationTimer: ReturnType<typeof setTimeout> | null = null;

const firstNonEmptyString = (...values: any[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const getStoredClassroomInfo = (): StudentClassroomInfo | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(STUDENT_ONGOING_CLASSROOM_KEY);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored);
    const expireAt = Number(parsed?.expireAt || 0);
    if (expireAt && expireAt < Date.now()) {
      localStorage.removeItem(STUDENT_ONGOING_CLASSROOM_KEY);
      localStorage.removeItem(STUDENT_CLASS_TIMER_STATE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(STUDENT_ONGOING_CLASSROOM_KEY);
    localStorage.removeItem(STUDENT_CLASS_TIMER_STATE_KEY);
    return null;
  }
};

const clearStoredClassroomValidationTimer = () => {
  if (storedClassroomValidationTimer) {
    clearTimeout(storedClassroomValidationTimer);
    storedClassroomValidationTimer = null;
  }
};

const isPauseAutoEnterClassroom = () => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STUDENT_PAUSE_AUTO_ENTER_KEY) === "1";
};

const updateBackToClassroomEntry = () => {
  const hasStoredClassroom = !!getStoredClassroomInfo();
  showBackToClassroomEntry.value =
    hasStoredClassroom &&
    (hasConfirmedOngoingClassroom.value || isPauseAutoEnterClassroom());
};

const clearOngoingClassroom = () => {
  if (typeof window === "undefined") return;
  hasConfirmedOngoingClassroom.value = false;
  clearStoredClassroomValidationTimer();
  localStorage.removeItem(STUDENT_ONGOING_CLASSROOM_KEY);
  updateBackToClassroomEntry();
};

const scheduleStoredClassroomValidation = () => {
  clearStoredClassroomValidationTimer();

  const stored = getStoredClassroomInfo();
  if (!stored) {
    hasConfirmedOngoingClassroom.value = false;
    updateBackToClassroomEntry();
    return;
  }

  hasConfirmedOngoingClassroom.value = false;
  updateBackToClassroomEntry();

  storedClassroomValidationTimer = setTimeout(() => {
    if (hasConfirmedOngoingClassroom.value) return;
    clearOngoingClassroom();
    localStorage.removeItem(STUDENT_CLASS_TIMER_STATE_KEY);
    localStorage.removeItem(STUDENT_PAUSE_AUTO_ENTER_KEY);
  }, STUDENT_CLASSROOM_CONFIRM_TIMEOUT);
};

const buildStudentClassroomPath = (info?: StudentClassroomInfo) => {
  const search = new URLSearchParams();
  if (info?.classId) search.set("classId", String(info.classId));
  if (info?.teacherPeerId) search.set("teacherPeerId", String(info.teacherPeerId));
  if (info?.className) search.set("className", String(info.className));
  if (info?.courseId) search.set("courseId", String(info.courseId));
  if (info?.chapterId) search.set("chapterId", String(info.chapterId));
  if (info?.chapterName) search.set("chapterName", String(info.chapterName));
  const query = search.toString();
  return query ? `/student/classroom?${query}` : "/student/classroom";
};

const goBackToClassroom = () => {
  const info = getStoredClassroomInfo();
  if (!info) return;
  localStorage.removeItem(STUDENT_PAUSE_AUTO_ENTER_KEY);
  router.push(buildStudentClassroomPath(info));
};

const handleStorageChange = (event: StorageEvent) => {
  if (
    event.key === STUDENT_ONGOING_CLASSROOM_KEY ||
    event.key === STUDENT_PAUSE_AUTO_ENTER_KEY
  ) {
    updateBackToClassroomEntry();
  }
};

const showButton = computed(() => {
  if (!route.path.startsWith("/student") && route.path !== "/system/study" && route.path !== "/system/event") {
    return false;
  }

  if (route.path === "/student/classroom") {
    return false;
  }

  return showBackToClassroomEntry.value;
});

watch(
  () => route.fullPath,
  () => {
    updateBackToClassroomEntry();
  }
);

onMounted(() => {
  updateBackToClassroomEntry();
  scheduleStoredClassroomValidation();
  window.addEventListener("storage", handleStorageChange);
  window.addEventListener("focus", updateBackToClassroomEntry);
});

onBeforeUnmount(() => {
  clearStoredClassroomValidationTimer();
  window.removeEventListener("storage", handleStorageChange);
  window.removeEventListener("focus", updateBackToClassroomEntry);
});
</script>

<style scoped>
.student-back-classroom-entry {
  position: fixed;
  left: 24px;
  bottom: 120px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 42px;
  padding: 0 18px;
  border: 0;
  border-radius: 999px;
  background: #005bc2;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(0, 91, 194, 0.28);
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
  z-index: 1200;
}

.student-back-classroom-entry:hover {
  background: #004a9f;
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(0, 91, 194, 0.36);
}

@media (min-width: 1024px) {
  .student-back-classroom-entry {
    left: 148px;
  }
}

@media (max-height: 860px) {
  .student-back-classroom-entry {
    bottom: 108px;
  }
}
</style>
