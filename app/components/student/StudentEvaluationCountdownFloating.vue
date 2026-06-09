<template>
  <ClientOnly>
    <Transition name="evaluation-countdown-float">
      <div
        v-if="showCountdown"
        class="evaluation-countdown-floating"
      >
        <span class="evaluation-countdown-label">考试倒计时：</span>
        <span class="evaluation-countdown-box">
          {{ countdownDisplay.minutes }}
        </span>
        <span class="evaluation-countdown-separator">:</span>
        <span class="evaluation-countdown-box">
          {{ countdownDisplay.seconds }}
        </span>
      </div>
    </Transition>

    <Transition name="evaluation-resume-float">
      <button
        v-if="showResumeEntry"
        class="evaluation-resume-floating"
        type="button"
        @click="goPrepareEvaluation"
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
                考试名称：{{ activeRecord?.evaluationName || activeNotice?.evaluationName || "-" }}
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
  </ClientOnly>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { student } from "~/composables/api/student";

const route = useRoute();
const router = useRouter();
const { getStudentCourseList, getStudentCourseTest } = student();

const STUDENT_PENDING_EVALUATION_NOTICE_KEY = "student_pending_evaluation_notice";
const STUDENT_EVALUATION_NOTICE_UPDATED_EVENT = "student-evaluation-notice-updated";
const STUDENT_EVALUATION_PROMPT_PREFIX = "student_evaluation_start_prompt_";

interface StoredEvaluationNotice {
  courseId?: string;
  evaluationId?: string;
  evaluationName?: string;
  examTime?: string;
  examStartTime?: string;
  examEndTime?: string;
  expireAt?: number;
}

interface GlobalEvaluationRecord extends StoredEvaluationNotice {
  status: 0 | 1 | 2 | 3;
}

const activeNotice = ref<StoredEvaluationNotice | null>(null);
const globalEvaluationRecords = ref<GlobalEvaluationRecord[]>([]);
const nowTimestamp = ref(Date.now());
const showExamStartModal = ref(false);
let nowTimer: ReturnType<typeof setInterval> | null = null;
let globalEvaluationRefreshTimer: ReturnType<typeof setInterval> | null = null;

const firstNonEmptyString = (...values: any[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const splitEvaluationTimeRange = (value: string) => {
  const text = String(value || "").trim();
  if (!text) return ["", ""] as const;

  const fullDateTimeRangeMatch = text.match(
    /^(\d{4}[-/]\d{1,2}[-/]\d{1,2}\s+\d{1,2}:\d{2}(?::\d{2})?)\s*-\s*(\d{1,2}:\d{2}(?::\d{2})?|\d{4}[-/]\d{1,2}[-/]\d{1,2}\s+\d{1,2}:\d{2}(?::\d{2})?)$/
  );
  if (fullDateTimeRangeMatch) {
    return [
      String(fullDateTimeRangeMatch[1] || "").trim(),
      String(fullDateTimeRangeMatch[2] || "").trim(),
    ] as const;
  }

  const match = text.match(/^(.*)\s+-\s+(.+)$/);
  if (!match) return [text, ""] as const;
  return [String(match[1] || "").trim(), String(match[2] || "").trim()] as const;
};

const parseEvaluationDateTime = (value: string) => {
  const text = String(value || "").trim();
  if (!text || text === "-") return null;
  const parsed = new Date(text.replace(/-/g, "/"));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const resolveNoticeStartText = (notice: StoredEvaluationNotice) => {
  const directStart = firstNonEmptyString(notice.examStartTime);
  if (directStart) return directStart;

  const [rangeStart] = splitEvaluationTimeRange(firstNonEmptyString(notice.examTime));
  return rangeStart;
};

const resolveNoticeEndText = (notice: StoredEvaluationNotice) => {
  const directEnd = firstNonEmptyString(notice.examEndTime);
  if (directEnd) return directEnd;

  const [rangeStart, rangeEnd] = splitEvaluationTimeRange(firstNonEmptyString(notice.examTime));
  if (!rangeEnd) return "";

  if (/\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(rangeEnd)) {
    return rangeEnd;
  }

  const startDate = rangeStart.match(/^(\d{4}[-/]\d{1,2}[-/]\d{1,2})/);
  if (startDate) {
    return `${startDate[1]} ${rangeEnd}`;
  }

  return rangeEnd;
};

const readStoredEvaluationNotice = () => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored) as StoredEvaluationNotice;
    const expireAt = Number(parsed?.expireAt || 0);
    if (expireAt && expireAt < Date.now()) {
      localStorage.removeItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
    return null;
  }
};

const syncStoredEvaluationNotice = () => {
  activeNotice.value = readStoredEvaluationNotice();
};

const persistActiveNotice = () => {
  if (typeof window === "undefined" || !activeNotice.value) return;

  const expireAt = (() => {
    const endText = firstNonEmptyString(activeNotice.value?.examEndTime);
    if (endText) {
      const parsed = new Date(endText.replace(/-/g, "/"));
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.getTime();
      }
    }
    return Number(activeNotice.value?.expireAt || 0) || Date.now() + 4 * 60 * 60 * 1000;
  })();

  localStorage.setItem(
    STUDENT_PENDING_EVALUATION_NOTICE_KEY,
    JSON.stringify({
      ...activeNotice.value,
      expireAt,
    })
  );
};

const clearStoredEvaluationNotice = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STUDENT_PENDING_EVALUATION_NOTICE_KEY);
  activeNotice.value = null;
};

const normalizeFetchedExamTime = (item: any) => {
  const full = firstNonEmptyString(item?.examTime);
  if (full) return full;

  const start = firstNonEmptyString(item?.examStartTime);
  const end = firstNonEmptyString(item?.examEndTime);
  if (start && end) return `${start}-${end}`;
  return start || end || "";
};

const hydrateNoticeFromEvaluationList = async () => {
  const courseId = firstNonEmptyString(activeNotice.value?.courseId);
  const evaluationId = firstNonEmptyString(activeNotice.value?.evaluationId);
  if (!courseId || !evaluationId) return;

  const hasResolvedStartTime =
    !!firstNonEmptyString(activeNotice.value?.examStartTime) ||
    !!parseEvaluationDateTime(resolveNoticeStartText(activeNotice.value || {}));
  const hasResolvedEndTime =
    !!firstNonEmptyString(activeNotice.value?.examEndTime) ||
    !!parseEvaluationDateTime(resolveNoticeEndText(activeNotice.value || {}));

  if (hasResolvedStartTime && hasResolvedEndTime) {
    return;
  }

  try {
    const data = await getStudentCourseTest(courseId);
    const list = Array.isArray(data) ? data : [];
    const matched = list.find((item: any) => {
      const currentId = firstNonEmptyString(item?.evaluationId, item?.id, item?.exerciseId);
      return currentId === evaluationId;
    });
    if (!matched || !activeNotice.value) return;

    activeNotice.value = {
      ...activeNotice.value,
      evaluationName:
        firstNonEmptyString(
          activeNotice.value.evaluationName,
          matched?.evaluationName,
          matched?.title,
          matched?.name
        ) || activeNotice.value.evaluationName,
      examTime:
        firstNonEmptyString(activeNotice.value.examTime, normalizeFetchedExamTime(matched)) ||
        activeNotice.value.examTime,
      examStartTime:
        firstNonEmptyString(activeNotice.value.examStartTime, matched?.examStartTime) ||
        activeNotice.value.examStartTime,
      examEndTime:
        firstNonEmptyString(activeNotice.value.examEndTime, matched?.examEndTime) ||
        activeNotice.value.examEndTime,
    };
    persistActiveNotice();
  } catch (error) {
    console.error("补充测评倒计时信息失败", error);
  }
};

const normalizeEvaluationStatus = (item: any): 0 | 1 | 2 | 3 => {
  const statusNum = Number(item?.status ?? 0);
  if (statusNum === 0 || statusNum === 1 || statusNum === 2 || statusNum === 3) {
    return statusNum;
  }
  return 0;
};

const buildGlobalEvaluationRecord = (courseId: string, item: any): GlobalEvaluationRecord => ({
  courseId,
  evaluationId: firstNonEmptyString(item?.evaluationId, item?.id, item?.exerciseId),
  evaluationName: firstNonEmptyString(item?.evaluationName, item?.title, item?.name) || "-",
  examTime: normalizeFetchedExamTime(item),
  examStartTime: firstNonEmptyString(item?.examStartTime),
  examEndTime: firstNonEmptyString(item?.examEndTime),
  status: normalizeEvaluationStatus(item),
  expireAt: 0,
});

const fetchGlobalEvaluationRecords = async () => {
  try {
    const courseData = await getStudentCourseList();
    const courseList = Array.isArray(courseData) ? courseData : [];
    const courseIds = courseList
      .map((item: any) => String(item?.courseId || "").trim())
      .filter(Boolean);

    if (courseIds.length === 0) {
      globalEvaluationRecords.value = [];
      return;
    }

    const result = await Promise.all(
      courseIds.map(async (courseId) => {
        try {
          const evaluationData = await getStudentCourseTest(courseId);
          const list = Array.isArray(evaluationData) ? evaluationData : [];
          return list.map((item: any) => buildGlobalEvaluationRecord(courseId, item));
        } catch (error) {
          console.error(`获取课程 ${courseId} 测评列表失败`, error);
          return [];
        }
      })
    );

    globalEvaluationRecords.value = result.flat();
  } catch (error) {
    console.error("获取全局学生测评列表失败", error);
    globalEvaluationRecords.value = [];
  }
};

const getPromptStorageKey = (evaluationId: string) =>
  `${STUDENT_EVALUATION_PROMPT_PREFIX}${evaluationId}`;

const hasShownExamStartPrompt = (evaluationId: string) => {
  if (typeof window === "undefined" || !evaluationId) return false;
  return sessionStorage.getItem(getPromptStorageKey(evaluationId)) === "1";
};

const markExamStartPromptShown = (evaluationId: string) => {
  if (typeof window === "undefined" || !evaluationId) return;
  sessionStorage.setItem(getPromptStorageKey(evaluationId), "1");
};

const showEntryOnRoute = computed(() => {
  if (route.path === "/student/classroom" || route.path === "/student/lessonsrecord") {
    return false;
  }
  return (
    route.path.startsWith("/student") ||
    route.path === "/system/study" ||
    route.path === "/system/event"
  );
});

const mergedEvaluationRecords = computed<GlobalEvaluationRecord[]>(() => {
  const recordMap = new Map<string, GlobalEvaluationRecord>();

  const appendRecord = (record: GlobalEvaluationRecord | null | undefined) => {
    if (!record) return;
    const courseId = firstNonEmptyString(record.courseId);
    const evaluationId = firstNonEmptyString(record.evaluationId);
    if (!courseId || !evaluationId) return;

    const key = `${courseId}__${evaluationId}`;
    const existing = recordMap.get(key);
    if (!existing) {
      recordMap.set(key, record);
      return;
    }

    recordMap.set(key, {
      ...existing,
      ...record,
      evaluationName: firstNonEmptyString(record.evaluationName, existing.evaluationName),
      examTime: firstNonEmptyString(record.examTime, existing.examTime),
      examStartTime: firstNonEmptyString(record.examStartTime, existing.examStartTime),
      examEndTime: firstNonEmptyString(record.examEndTime, existing.examEndTime),
    });
  };

  globalEvaluationRecords.value.forEach((record) => appendRecord(record));
  if (activeNotice.value) {
    appendRecord({
      ...activeNotice.value,
      status: 0,
    });
  }

  return [...recordMap.values()];
});

const getRecordStartTimestamp = (record: StoredEvaluationNotice | null | undefined) => {
  if (!record) return null;
  const startDate = parseEvaluationDateTime(resolveNoticeStartText(record));
  return startDate ? startDate.getTime() : null;
};

const getRecordEndTimestamp = (record: StoredEvaluationNotice | null | undefined) => {
  if (!record) return null;
  const endDate = parseEvaluationDateTime(resolveNoticeEndText(record));
  return endDate ? endDate.getTime() : null;
};

const getEffectiveRecordStatus = (record: GlobalEvaluationRecord) => {
  if (record.status !== 0) return record.status;
  const start = getRecordStartTimestamp(record);
  if (start !== null && nowTimestamp.value >= start) {
    return 1;
  }
  return record.status;
};

const activeCountdownRecord = computed(() => {
  if (!showEntryOnRoute.value) return null;

  return (
    [...mergedEvaluationRecords.value]
      .filter((record) => {
        const start = getRecordStartTimestamp(record);
        if (start === null) return false;
        const diffSeconds = Math.floor((start - nowTimestamp.value) / 1000);
        return diffSeconds > 0 && diffSeconds <= 60;
      })
      .sort((a, b) => {
        const aStart = getRecordStartTimestamp(a) || 0;
        const bStart = getRecordStartTimestamp(b) || 0;
        return aStart - bStart;
      })[0] || null
  );
});

const activeOngoingRecord = computed(() => {
  if (!showEntryOnRoute.value) return null;

  return (
    [...mergedEvaluationRecords.value]
      .filter((record) => {
        const status = getEffectiveRecordStatus(record);
        if (status !== 1) return false;
        const end = getRecordEndTimestamp(record);
        return end === null || nowTimestamp.value <= end;
      })
      .sort((a, b) => {
        const aStart = getRecordStartTimestamp(a) || 0;
        const bStart = getRecordStartTimestamp(b) || 0;
        return bStart - aStart;
      })[0] || null
  );
});

const activeRecord = computed(() => activeCountdownRecord.value || activeOngoingRecord.value);

const countdownSeconds = computed(() => {
  const record = activeCountdownRecord.value;
  if (!record) return null;
  const start = getRecordStartTimestamp(record);
  if (start === null) return null;

  const diffSeconds = Math.floor((start - nowTimestamp.value) / 1000);
  if (diffSeconds <= 0 || diffSeconds > 60) return null;
  return diffSeconds;
});

const showCountdown = computed(() => {
  return !!activeCountdownRecord.value && countdownSeconds.value !== null;
});

const showResumeEntry = computed(() => {
  return !!activeOngoingRecord.value && !showExamStartModal.value;
});

const countdownDisplay = computed(() => {
  const totalSeconds = Math.max(0, countdownSeconds.value || 0);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return { minutes, seconds };
});

const goPrepareEvaluation = () => {
  if (!activeRecord.value) return;
  router.push({
    path: "/student/lessonsrecord",
    query: {
      tab: "evaluation",
      courseId: activeRecord.value.courseId || undefined,
      evaluationId: activeRecord.value.evaluationId || undefined,
    },
  });
};

const closeExamStartModal = () => {
  showExamStartModal.value = false;
};

const handleExamStartConfirm = () => {
  showExamStartModal.value = false;
  goPrepareEvaluation();
};

const handleStorageChange = (event: StorageEvent) => {
  if (event.key === STUDENT_PENDING_EVALUATION_NOTICE_KEY) {
    syncStoredEvaluationNotice();
  }
};

const handleEvaluationNoticeUpdated = () => {
  syncStoredEvaluationNotice();
};

watch(
  [activeRecord, nowTimestamp, showEntryOnRoute],
  () => {
    const currentRecord = activeRecord.value;
    const evaluationId = firstNonEmptyString(currentRecord?.evaluationId);
    if (!currentRecord || !showEntryOnRoute.value || !evaluationId) {
      showExamStartModal.value = false;
      return;
    }

    const endTimestamp = getRecordEndTimestamp(currentRecord);
    if (endTimestamp && nowTimestamp.value > endTimestamp) {
      if (
        activeNotice.value &&
        firstNonEmptyString(activeNotice.value.evaluationId) === evaluationId
      ) {
        clearStoredEvaluationNotice();
      }
      showExamStartModal.value = false;
      return;
    }

    const startTimestamp = getRecordStartTimestamp(currentRecord);
    if (
      startTimestamp &&
      nowTimestamp.value >= startTimestamp &&
      !hasShownExamStartPrompt(evaluationId)
    ) {
      markExamStartPromptShown(evaluationId);
      showExamStartModal.value = true;
    }
  },
  { immediate: true }
);

watch(
  () => [
    activeNotice.value?.courseId,
    activeNotice.value?.evaluationId,
    activeNotice.value?.examStartTime,
    activeNotice.value?.examEndTime,
    activeNotice.value?.examTime,
  ],
  () => {
    void hydrateNoticeFromEvaluationList();
  },
  { immediate: true }
);

onMounted(() => {
  syncStoredEvaluationNotice();
  void fetchGlobalEvaluationRecords();
  nowTimer = setInterval(() => {
    nowTimestamp.value = Date.now();
  }, 1000);
  globalEvaluationRefreshTimer = setInterval(() => {
    void fetchGlobalEvaluationRecords();
  }, 30000);
  window.addEventListener("storage", handleStorageChange);
  window.addEventListener(STUDENT_EVALUATION_NOTICE_UPDATED_EVENT, handleEvaluationNoticeUpdated);
  window.addEventListener("focus", syncStoredEvaluationNotice);
  window.addEventListener("focus", fetchGlobalEvaluationRecords);
});

onBeforeUnmount(() => {
  if (nowTimer) {
    clearInterval(nowTimer);
    nowTimer = null;
  }
  if (globalEvaluationRefreshTimer) {
    clearInterval(globalEvaluationRefreshTimer);
    globalEvaluationRefreshTimer = null;
  }
  window.removeEventListener("storage", handleStorageChange);
  window.removeEventListener(STUDENT_EVALUATION_NOTICE_UPDATED_EVENT, handleEvaluationNoticeUpdated);
  window.removeEventListener("focus", syncStoredEvaluationNotice);
  window.removeEventListener("focus", fetchGlobalEvaluationRecords);
});
</script>

<style scoped>
.evaluation-countdown-floating {
  position: fixed;
  left: 24px;
  bottom: 56px;
  z-index: 1200;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  border-radius: 28px;
  background: linear-gradient(90deg, #2d7ef7 0%, #005bc2 100%);
  box-shadow: 0 16px 36px rgba(0, 91, 194, 0.24);
  color: #fff;
}

.evaluation-countdown-label {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.evaluation-countdown-box {
  min-width: 44px;
  height: 48px;
  padding: 0 10px;
  border-radius: 14px;
  background: #fff;
  color: #005bc2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.evaluation-countdown-separator {
  font-size: 28px;
  font-weight: 800;
  line-height: 1;
}

.evaluation-resume-floating {
  position: fixed;
  left: 24px;
  bottom: 56px;
  z-index: 1200;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 18px;
  border: 0;
  border-radius: 999px;
  background: linear-gradient(135deg, #ffb84d 0%, #ff9900 100%);
  box-shadow: 0 14px 30px rgba(255, 153, 0, 0.24);
  color: #fff;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.evaluation-resume-floating:hover {
  transform: translateY(-2px);
  box-shadow: 0 16px 34px rgba(255, 153, 0, 0.32);
}

.evaluation-resume-text {
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
}

.evaluation-resume-bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 3px;
  height: 18px;
}

.evaluation-resume-bar {
  width: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  animation: evaluation-resume-wave 1s ease-in-out infinite;
}

.evaluation-resume-bar:nth-child(1) {
  height: 8px;
}

.evaluation-resume-bar:nth-child(2) {
  height: 14px;
  animation-delay: 0.12s;
}

.evaluation-resume-bar:nth-child(3) {
  height: 18px;
  animation-delay: 0.24s;
}

.evaluation-resume-bar:nth-child(4) {
  height: 11px;
  animation-delay: 0.36s;
}

.evaluation-countdown-float-enter-active,
.evaluation-countdown-float-leave-active,
.evaluation-resume-float-enter-active,
.evaluation-resume-float-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.evaluation-countdown-float-enter-from,
.evaluation-countdown-float-leave-to,
.evaluation-resume-float-enter-from,
.evaluation-resume-float-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

.exam-start-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.exam-start-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(15, 23, 42, 0.38);
}

.exam-start-modal {
  position: relative;
  z-index: 1;
  width: min(420px, calc(100vw - 32px));
  border-radius: 22px;
  background: #fff;
  padding: 30px 28px 28px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.2);
}

.exam-start-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  border-radius: 999px;
  transition: all 0.2s ease;
}

.exam-start-close:hover {
  background: #f1f5f9;
  color: #475569;
}

.exam-start-title {
  margin: 0;
  color: #0f172a;
  font-size: 20px;
  font-weight: 700;
  text-align: center;
}

.exam-start-content {
  margin-top: 18px;
  display: grid;
  gap: 10px;
  color: #475569;
  font-size: 15px;
  line-height: 1.7;
}

.exam-start-line {
  text-align: center;
}

.exam-start-btn {
  min-width: 138px;
  height: 44px;
  margin: 26px auto 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24px;
  border-radius: 12px;
  background: linear-gradient(180deg, #2d7ef7 0%, #005bc2 100%);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  box-shadow: 0 12px 24px rgba(0, 91, 194, 0.18);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.exam-start-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(0, 91, 194, 0.24);
}

.evaluation-start-modal-enter-active,
.evaluation-start-modal-leave-active {
  transition: opacity 0.2s ease;
}

.evaluation-start-modal-enter-from,
.evaluation-start-modal-leave-to {
  opacity: 0;
}

@keyframes evaluation-resume-wave {
  0%,
  100% {
    transform: scaleY(0.72);
    opacity: 0.8;
  }

  50% {
    transform: scaleY(1);
    opacity: 1;
  }
}

@media (min-width: 1024px) {
  .evaluation-countdown-floating,
  .evaluation-resume-floating {
    left: 148px;
  }
}

@media (max-height: 860px) {
  .evaluation-countdown-floating,
  .evaluation-resume-floating {
    bottom: 46px;
  }
}
</style>
