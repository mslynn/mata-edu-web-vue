<template>
  <div ref="studentHomePageRef" class="student-home-page" :style="pageAdaptiveStyle">
    <!-- 上课通知弹窗 -->
    <Teleport to="body">
      <div v-if="showClassNotification" class="class-notification-overlay">
        <div class="class-notification-modal">
          <div class="notification-icon">
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FF9900"
              stroke-width="2"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </div>
          <h2 class="notification-title">{{ $t("studentHome.notificationTitle") }}</h2>
          <p class="notification-desc">
            {{
              $t("studentHome.notificationDesc", {
                className: classInfo.className || $t("studentHome.notificationClassFallback"),
              })
            }}
          </p>
          <!-- <div class="notification-actions">
            <button class="btn-later" @click="laterEnter">稍后进入</button>
            <button class="btn-enter" @click="enterClassroom">立即进入</button>
          </div> -->
        </div>
      </div>
    </Teleport>

    <header class="student-home-header">
      <div class="student-home-header__inner">
        <NuxtLink to="/student" class="student-home-logo">
          <img :src="studentLogo" alt="玛塔创想AI智学云" />
        </NuxtLink>

        <div class="student-home-actions">
          <div ref="studentLangDropdownRef" class="student-lang-entry">
            <button
              type="button"
              class="student-lang-trigger"
              :aria-expanded="showStudentLangDropdown ? 'true' : 'false'"
              @click.stop="toggleStudentLangDropdown"
            >
              <span class="student-lang-trigger__value">{{ currentStudentLanguageLabel }}</span>
              <svg
                class="student-lang-trigger__arrow"
                :class="{ 'is-open': showStudentLangDropdown }"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <Transition name="dropdown">
              <div v-if="showStudentLangDropdown" class="student-lang-dropdown">
                <button
                  v-for="option in studentLanguageOptions"
                  :key="option.value"
                  type="button"
                  class="student-lang-dropdown__item"
                  :class="{ 'is-active': currentStudentLocale === option.value }"
                  @click.stop="switchStudentLocale(option.value)"
                >
                  <span>{{ option.label }}</span>
                  <svg
                    v-if="currentStudentLocale === option.value"
                    class="student-lang-dropdown__check"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                </button>
              </div>
            </Transition>
          </div>

          <div class="student-user-entry" ref="dropdownRef">
            <button type="button" class="student-user-trigger" @click="toggleDropdown">
              <div class="student-user-meta">
                <p class="student-user-meta__welcome">{{ $t("studentHome.welcomeBack") }}</p>
                <p class="student-user-meta__name">
                  {{ displayUserName }} {{ $t("studentHome.classmateSuffix") }}
                </p>
              </div>
              <img
                :src="resolvedAvatar"
                alt="用户头像"
                class="student-user-avatar"
                @error="handleAvatarError"
              />
            </button>

            <Transition name="dropdown">
              <div v-if="showDropdown" class="student-user-dropdown">
                <div class="student-user-dropdown-head">
                  <p class="student-user-dropdown-name">{{ displayUserName }}</p>
                </div>

                <button
                  v-if="showModuleSwitch"
                  type="button"
                  class="student-user-dropdown-item"
                  @click="handleModuleSwitch"
                >
                  {{ $t("sidebar.moduleSwitch") }}
                </button>
                <button
                  type="button"
                  class="student-user-dropdown-item"
                  @click="handleProfile"
                >
                  {{ $t("sidebar.personalCenter") }}
                </button>
                <button
                  type="button"
                  class="student-user-dropdown-item student-user-dropdown-item--danger"
                  @click="handleLogout"
                >
                  {{ $t("sidebar.logout") }}
                </button>
              </div>
            </Transition>
          </div>
        </div>
      </div>
    </header>

    <div class="student-home-shell">
      <main class="student-home-main">
        <section
          class="student-home-hero"
          :style="learningCenterCardStyle"
          @click="goLessonsRecord"
        >
          <div class="student-home-hero__copy">
            <h1 class="student-home-hero__title">{{ studentGreetingText }}</h1>
            <h2 class="student-home-hero__section-title">{{ $t("studentHome.learningCenterTitle") }}</h2>
            <p class="student-home-hero__desc">
              {{ $t("studentHome.learningCenterDesc") }}
            </p>

            <div class="student-home-hero__stats">
              <article class="student-home-hero-stat student-home-hero-stat--course">
                <span class="student-home-hero-stat__label">{{ $t("studentHome.lastLesson") }}</span>
                <div class="student-home-hero-stat__value-row">
                  <span class="student-home-hero-stat__accent"></span>
                  <strong class="student-home-hero-stat__value student-home-hero-stat__value--ellipsis">
                    {{ learningCenterData.chapterName }}
                  </strong>
                </div>
              </article>

              <article class="student-home-hero-stat">
                <span class="student-home-hero-stat__label">{{ $t("studentHome.unfinishedTask") }}</span>
                <div class="student-home-hero-stat__value-row">
                  <strong class="student-home-hero-stat__value student-home-hero-stat__value--primary">
                    {{ learningCenterData.unCommitTaskNum }}
                  </strong>
                  <span class="student-home-hero-stat__value-note">{{ $t("studentHome.taskUnit") }}</span>
                </div>
              </article>

              <article class="student-home-hero-stat">
                <span class="student-home-hero-stat__label">{{ $t("studentHome.unfinishedTest") }}</span>
                <div class="student-home-hero-stat__value-row">
                  <strong class="student-home-hero-stat__value">
                    {{ learningCenterData.unCommitTestNum }}
                  </strong>
                  <span class="student-home-hero-stat__value-note">{{ $t("studentHome.testUnit") }}</span>
                </div>
              </article>
            </div>
          </div>

          <div class="student-home-hero__visual" :style="studentHeroVisualStyle" aria-hidden="true">
            <img
              :src="heroBannerIllustration"
              alt=""
              class="student-home-hero__image"
            />
          </div>

          <div class="student-home-hero__glow student-home-hero__glow--top"></div>
          <div class="student-home-hero__glow student-home-hero__glow--bottom"></div>
        </section>

        <section class="student-home-shortcuts">
          <button
            type="button"
            class="student-shortcut-card student-shortcut-card--course"
            @click="router.push('/student/course')"
          >
            <div class="student-shortcut-card__icon-wrap">
              <div class="student-shortcut-card__icon">
                <img :src="studentCourseCenterIcon" :alt="$t('studentHome.courseCenterTitle')" />
              </div>
            </div>
            <div class="student-shortcut-card__content">
              <h2 class="student-shortcut-card__title">{{ $t("studentHome.courseCenterTitle") }}</h2>
              <p class="student-shortcut-card__desc">{{ $t("studentHome.courseCenterDesc") }}</p>
            </div>
          </button>

          <button
            type="button"
            class="student-shortcut-card student-shortcut-card--study"
            @click="goStudyCenter"
          >
            <div class="student-shortcut-card__icon-wrap">
              <div class="student-shortcut-card__icon">
                <img :src="studentStudyCenterIcon" :alt="$t('studentHome.studyCenterTitle')" />
              </div>
            </div>
            <div class="student-shortcut-card__content">
              <h2 class="student-shortcut-card__title">{{ $t("studentHome.studyCenterTitle") }}</h2>
              <p class="student-shortcut-card__desc">{{ $t("studentHome.studyCenterDesc") }}</p>
            </div>
          </button>

          <button
            type="button"
            class="student-shortcut-card student-shortcut-card--event"
            @click="goEventCenter"
          >
            <div class="student-shortcut-card__icon-wrap">
              <div class="student-shortcut-card__icon">
                <img :src="studentCompetitionCenterIcon" :alt="$t('studentHome.eventCenterTitle')" />
              </div>
            </div>
            <div class="student-shortcut-card__content">
              <h2 class="student-shortcut-card__title">{{ $t("studentHome.eventCenterTitle") }}</h2>
              <p class="student-shortcut-card__desc">{{ $t("studentHome.eventCenterDesc") }}</p>
            </div>
          </button>
        </section>

        <section class="student-home-section student-home-section--tools">
          <div class="teacher2-section__header">
            <div>
              <h2 class="teacher2-section__title">{{ $t("studentHome.toolCenterTitle") }}</h2>
              <p class="teacher2-section__subtitle">{{ $t("studentHome.toolCenterDesc") }}</p>
            </div>
            <button class="teacher2-section__link" type="button" @click="goToStudentToolCenter">
              <span>{{ $t("studentHome.viewMore") }}</span>
              <svg
                class="teacher2-section__link-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <div class="teacher2-tool-grid">
            <article
              v-for="item in studentDashboardToolCards"
              :key="item.key"
              class="teacher2-tool-card"
              @click="handleOpenTool(item.key)"
            >
              <div class="teacher2-tool-card__media">
                <img
                  :src="item.image"
                  :alt="item.label"
                  class="teacher2-tool-card__logo"
                />
              </div>

              <div class="teacher2-tool-card__content">
                <h3 class="teacher2-tool-card__title">
                  {{ studentToolTitleMap[item.key] }}
                  <span class="teacher2-tool-card__subtitle">{{ studentToolSubtitleMap[item.key] }}</span>
                </h3>
                <p class="teacher2-tool-card__desc">{{ studentToolDescriptions[item.key] }}</p>
              </div>
            </article>
          </div>
        </section>

        <section class="student-home-section student-home-section--ai">
          <div class="teacher2-section__header">
            <div>
              <h2 class="teacher2-section__title">{{ $t("studentHome.aiCenterTitle") }}</h2>
              <p class="teacher2-section__subtitle">{{ $t("studentHome.aiCenterDesc") }}</p>
            </div>
            <button class="teacher2-section__link" type="button" @click="goToStudentAICenter">
              <span>{{ $t("studentHome.viewMore") }}</span>
              <svg
                class="teacher2-section__link-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          <div class="teacher2-ai-grid">
            <article
              v-for="item in studentDashboardAICards"
              :key="item.key"
              class="teacher2-ai-card"
              @click="handleOpenStudentAIModal(item.key)"
            >
              <div
                class="teacher2-ai-card__cover"
                :style="{ background: studentAiBackgroundMap[item.key] }"
              >
                <img
                  :src="item.image"
                  :alt="item.label"
                  class="teacher2-ai-card__image"
                />
                <div
                  class="teacher2-ai-card__overlay"
                  :style="{ background: studentAiOverlayMap[item.key] }"
                ></div>
              </div>

              <div class="teacher2-ai-card__body">
                <h3 class="teacher2-ai-card__title">{{ item.label }}</h3>
              </div>
            </article>
          </div>
        </section>
      </main>
    </div>

    <div
      v-if="showStudentAIModelSelectModal"
      class="modal-overlay"
      @click="closeStudentAIModelSelectModal"
    >
      <div class="modal-content model-select-modal" @click.stop>
        <div class="modal-header">
          <span class="modal-title">{{ currentStudentAIModel?.label || "" }}</span>
          <button class="close-btn" @click="closeStudentAIModelSelectModal">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M1 1l12 12M13 1l-12 12" />
            </svg>
          </button>
        </div>
        <div class="modal-body model-select-body">
          <div class="model-select-section">
            <div class="model-select-section-head">
              <div>
                <div class="model-select-section-title">新建模型</div>
                <div class="model-select-section-desc">
                  从空白开始创建一个新的模型项目。
                </div>
              </div>
              <button class="btn-confirm model-select-create-btn" @click="openStudentAICreateModal">
                创建项目
              </button>
            </div>
          </div>

          <div class="model-select-section">
            <div class="model-select-section-head model-select-section-head--stack">
              <div class="model-select-section-title-row">
                <div class="model-select-section-title">我的模型</div>
                <span v-if="savedStudentAIModels.length" class="model-select-count">
                  {{ savedStudentAIModels.length }}
                </span>
              </div>
              <div class="model-select-section-desc">继续编辑你已创建的模型。</div>
            </div>

            <div v-if="savedStudentAIModelsLoading" class="model-list-empty">加载中...</div>
            <div v-else-if="!savedStudentAIModels.length" class="model-list-empty">
              暂无已创建模型
            </div>
            <div v-else class="model-card-grid">
              <div
                v-for="item in savedStudentAIModels"
                :key="item.id"
                class="model-card"
                @click="handleOpenStudentAISavedModel(item)"
              >
                <button
                  class="model-card-delete"
                  type="button"
                  @click.stop="handleDeleteStudentAISavedModel(item)"
                >
                  删除
                </button>
                <div class="model-card-cover">
                  <img :src="getSavedStudentAIModelCover(item.toolKey)" alt="" />
                </div>
                <div class="model-card-body">
                  <div class="model-card-name">{{ item.name }}</div>
                  <div class="model-card-time">
                    {{ item.updatedAt ? formatSavedStudentAIModelTime(item.updatedAt) : "-" }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer modal-footer--single">
          <button class="btn-cancel" @click="closeStudentAIModelSelectModal">取消</button>
        </div>
      </div>
    </div>

    <div
      v-if="showStudentAICreateModal"
      class="modal-overlay"
      @click="closeStudentAICreateModal"
    >
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <span class="modal-title">
            {{ currentStudentAIModel ? `新建${currentStudentAIModel.label}` : "新建模型" }}
          </span>
          <button class="close-btn" @click="closeStudentAICreateModal">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M1 1l12 12M13 1l-12 12" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-item">
            <span class="form-label">名称</span>
            <input
              v-model="studentAIModelName"
              type="text"
              class="form-input"
              placeholder="请输入模型名称"
              @keyup.enter="handleStudentAIConfirm"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="closeStudentAICreateModal">取消</button>
          <button class="btn-confirm" @click="handleStudentAIConfirm">确定</button>
        </div>
      </div>
    </div>

    <div
      v-if="showWorkbenchIframeModal"
      class="iframe-modal-overlay"
      @click.self="closeWorkbenchIframeModal"
    >
      <div class="iframe-modal-container">
        <div class="iframe-modal-header">
          <span class="iframe-modal-title">{{ currentWorkbenchName || "工作台" }}</span>
          <button class="iframe-close-btn" @click="closeWorkbenchIframeModal">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="iframe-modal-body">
          <div v-if="workbenchIframeLoading" class="iframe-loading">
            <div class="loading-spinner"></div>
            <span class="loading-text">加载中...</span>
          </div>
          <iframe
            ref="workbenchIframeRef"
            :src="currentWorkbenchUrl"
            class="tool-iframe"
            :class="{ hidden: workbenchIframeLoading }"
            frameborder="0"
            allowfullscreen
            allow="camera; microphone; bluetooth; serial"
            @load="onWorkbenchIframeLoad"
          />
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import { ElMessageBox } from "element-plus";
import { useAuth } from "~/composables/api/useAuth";
import { aiAdmin } from "~/composables/api/ai";
import { personalcenterApi } from "~/composables/api/personalcenter";
import { student } from "~/composables/api/student";
import { useIframeFileBridge } from "~/composables/useIframeFileBridge";
import { ElMessage } from "~/components/ui";
import defaultAvatar from "~/assets/newimages/user.png";
import studentLogo from "~/assets/newimages/logo.svg";
import heroBannerIllustration from "~/assets/images/banner.svg";
import tool2Icon from "~/assets/images/tool2.png";
import tool1Icon from "~/assets/images/tool1.png";
import tool4Icon from "~/assets/images/too4.png";
import aigcCover1 from "~/assets/images/ai-practice/tuxiang.webp";
import aigcCover2 from "~/assets/images/ai-practice/shoushi.webp";
import aigcCover3 from "~/assets/images/ai-practice/yuyin.webp";
import aigcCover4 from "~/assets/images/ai-practice/zitai.webp";
import studentCourseCenterIcon from "~/assets/newimages/1.png";
import studentStudyCenterIcon from "~/assets/newimages/3.png";
import studentCompetitionCenterIcon from "~/assets/newimages/4.png";
import learningCenterBg from "~/assets/newimages/bg3.png";

definePageMeta({
  layout: "blank",
});

const config = useRuntimeConfig();
const { t } = useI18n();
const { logout, user } = useAuth();
const { ssoLogin, getAiList, createAi, updateAi, deleteAi, deleteOss } = aiAdmin();
const { addOpus, uploadOSS } = personalcenterApi();
const { getStudentList } = student();
const {
  parseMessageData,
  getMessageType,
  pickMessagePayload,
  pickMessageFileName,
  toZipFile,
  toWorkFile,
  toUploadFile,
  uploadFileToOSS,
  downloadFileFromOSS,
  isMessageFromIframe,
  postFileBufferToIframe,
} = useIframeFileBridge();
const router = useRouter();
const STUDENT_ONGOING_CLASSROOM_KEY = "student_ongoing_classroom";
const STUDENT_PAUSE_AUTO_ENTER_KEY = "student_pause_auto_enter_classroom";
const STUDENT_CLASS_TIMER_STATE_KEY = "student_classroom_timer_state";
const STUDENT_LESSON_ENTER_STATE_KEY = "student_classroom_lesson_enter";
const STUDENT_PENDING_TASK_NOTICE_KEY = "student_pending_classroom_task_notice";
const STUDENT_CLASSROOM_CONFIRM_TIMEOUT = 10000;
const STUDENT_NOTIFY_HEARTBEAT_INTERVAL = 30000;
const STUDENT_TALEMAP_URL =
  "https://www.mediafire.com/file_premium/rz1j080mpbsdhus/MatataCode-TaleMap-v1.0.0-win-x64.exe/file";

type StudentDashboardToolKey = "vincibot" | "nous" | "talemap";
type StudentDashboardAIKey =
  | "imageClassModel"
  | "gestureClassModel"
  | "voiceClassModel"
  | "poseClassModel";

type StudentDashboardAICardItem = {
  key: StudentDashboardAIKey;
  label: string;
  image: string;
};

type SavedStudentAIModelRecord = {
  id: string;
  toolKey: StudentDashboardAIKey;
  name: string;
  updatedAt: number;
  fileName: string;
  mimeType: string;
  size: number;
  zipBlob: Blob;
  ossId?: string;
  optType?: string;
  url?: string;
};

type SavedStudentAIModelListItem = {
  id: string;
  toolKey: StudentDashboardAIKey;
  name: string;
  updatedAt: number;
  fileName: string;
  mimeType: string;
  size: number;
  ossId?: string;
  optType?: string;
  url?: string;
};

const learningCenterData = reactive({
  chapterName: "暂无",
  unCommitTaskNum: 0,
  unCommitTestNum: 0,
});
const studentHeroVisualStyle = {
  "--student-home-hero-art": `url("${heroBannerIllustration}")`,
} as Record<string, string>;
const learningCenterCardStyle = {
  "--learning-center-bg": `url(${learningCenterBg})`,
} as Record<string, string>;
const studentHomePageRef = ref<HTMLElement | null>(null);
let studentHomeResizeObserver: ResizeObserver | null = null;
const studentHomeLayoutWidth = ref(1360);

const getStudentHomeLayoutWidth = () => {
  if (typeof window === "undefined") {
    return 1360;
  }

  const clientWidth = document.documentElement?.clientWidth || 0;
  const pageClientWidth = studentHomePageRef.value?.clientWidth || 0;
  const outerWidth = window.outerWidth || 0;
  const innerWidth = window.innerWidth || 0;
  const referenceWidth =
    outerWidth ||
    innerWidth ||
    clientWidth ||
    1360;
  const visibleWidthCandidates = [clientWidth, pageClientWidth].filter(width => width > 0);
  const visibleWidth = visibleWidthCandidates.length
    ? Math.min(...visibleWidthCandidates)
    : referenceWidth;
  const boundedWidth = Math.min(referenceWidth, visibleWidth);
  return Math.max(1280, Math.round(boundedWidth));
};

const syncStudentHomeLayoutWidth = () => {
  studentHomeLayoutWidth.value = getStudentHomeLayoutWidth();
};

const studentHomeShellWidth = computed(() => {
  if (studentHomeLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(studentHomeLayoutWidth.value))}px`;
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(studentHomeLayoutWidth.value * 0.9))
  )}px`;
});

const pageAdaptiveStyle = computed(() => ({
  "--student-home-shell-width": studentHomeShellWidth.value,
}));
const showDropdown = ref(false);
const dropdownRef = ref<HTMLElement | null>(null);
const { $i18n } = useNuxtApp();
const currentStudentLocale = computed(() => $i18n.locale.value);
const studentLanguageOptions = [
  { value: "zh", label: "中文" },
  { value: "en", label: "English" },
] as const;
const currentStudentLanguageLabel = computed(() => {
  return studentLanguageOptions.find((item) => item.value === currentStudentLocale.value)?.label || "中文";
});
const showStudentLangDropdown = ref(false);
const studentLangDropdownRef = ref<HTMLElement | null>(null);
const toggleStudentLangDropdown = () => {
  showStudentLangDropdown.value = !showStudentLangDropdown.value;
};
const switchStudentLocale = (lang: "zh" | "en") => {
  $i18n.locale.value = lang;
  localStorage.setItem("locale", lang);
  showStudentLangDropdown.value = false;
};
const studentDashboardToolCards: Array<{
  key: StudentDashboardToolKey;
  label: string;
  image: string;
}> = [
  {
    key: "vincibot",
    label: "VinciBot",
    image: tool1Icon,
  },
  {
    key: "nous",
    label: "Nous",
    image: tool2Icon,
  },
  {
    key: "talemap",
    label: "MatataCode(TaleMap)",
    image: tool4Icon,
  },
];
const studentToolTitleMap: Record<StudentDashboardToolKey, string> = {
  vincibot: "MatataCode",
  nous: "MatataCode",
  talemap: "MatataCode",
};
const studentToolSubtitleMap: Record<StudentDashboardToolKey, string> = {
  vincibot: "(VinciBot)",
  nous: "(Nous)",
  talemap: "(TaleMap)",
};
const studentToolDescriptions = computed<Record<StudentDashboardToolKey, string>>(() => ({
  vincibot: t("teacher.homePage.tools.vincibotDesc"),
  nous: t("teacher.homePage.tools.nousDesc"),
  talemap: t("teacher.homePage.tools.talemapDesc"),
}));
const studentDashboardAICards = computed<StudentDashboardAICardItem[]>(() => [
  {
    key: "imageClassModel",
    label: t("teacher.homePage.aiCards.imageClassModel"),
    image: aigcCover1,
  },
  {
    key: "gestureClassModel",
    label: t("teacher.homePage.aiCards.gestureClassModel"),
    image: aigcCover2,
  },
  {
    key: "voiceClassModel",
    label: t("teacher.homePage.aiCards.voiceClassModel"),
    image: aigcCover3,
  },
  {
    key: "poseClassModel",
    label: t("teacher.homePage.aiCards.poseClassModel"),
    image: aigcCover4,
  },
]);
const studentDashboardToolCardMap = Object.fromEntries(
  studentDashboardToolCards.map((item) => [item.key, item])
) as Record<StudentDashboardToolKey, typeof studentDashboardToolCards[number]>;
const studentDashboardAICardMap = computed(() =>
  Object.fromEntries(studentDashboardAICards.value.map((item) => [item.key, item])) as Record<
    StudentDashboardAIKey,
    StudentDashboardAICardItem
  >
);
const studentAiBackgroundMap: Record<StudentDashboardAIKey, string> = {
  imageClassModel: "#E4DFFF",
  gestureClassModel: "#A4C1FF",
  voiceClassModel: "#FFA44F",
  poseClassModel: "#F56965",
};
const studentAiOverlayMap: Record<StudentDashboardAIKey, string> = {
  imageClassModel: "linear-gradient(180deg, transparent 0%, rgba(89, 72, 211, 0.4) 100%)",
  gestureClassModel: "linear-gradient(180deg, transparent 0%, rgba(0, 91, 194, 0.4) 100%)",
  voiceClassModel: "linear-gradient(180deg, transparent 0%, rgba(144, 78, 0, 0.4) 100%)",
  poseClassModel: "linear-gradient(180deg, transparent 0%, rgba(172, 52, 52, 0.4) 100%)",
};
const STUDENT_HOME_AI_TYPE_MAP: Record<StudentDashboardAIKey, number> = {
  imageClassModel: 1,
  gestureClassModel: 2,
  voiceClassModel: 3,
  poseClassModel: 4,
};
const STUDENT_HOME_AI_OPT_TYPE_MAP: Record<StudentDashboardAIKey, string> = {
  imageClassModel: "image_cls",
  gestureClassModel: "gesture_cls",
  voiceClassModel: "audio_cls",
  poseClassModel: "pose_cls",
};
const STUDENT_AI_MODEL_DB_NAME = "mata-ai-models-db";
const STUDENT_AI_MODEL_STORE_NAME = "models";
const STUDENT_AI_TM_ZIP_RECEIVE_MESSAGE_TYPE = "receive-tm-zip";
const showWorkbenchIframeModal = ref(false);
const currentWorkbenchUrl = ref("");
const currentWorkbenchName = ref("");
const currentWorkbenchKind = ref<"tool" | "ai" | "">("");
const currentWorkbenchToolId = ref<StudentDashboardToolKey | "">("");
const currentWorkbenchAiOptType = ref("");
const currentWorkbenchAiProjectName = ref("");
const currentWorkbenchCacheKey = ref("");
const workbenchIframeLoading = ref(true);
const workbenchIframeRef = ref<HTMLIFrameElement | null>(null);
const savingWorkbench = ref(false);
const savedStudentAIProjectZipCache = new Map<string, File>();
const showStudentAIModelSelectModal = ref(false);
const showStudentAICreateModal = ref(false);
const currentStudentAIModel = ref<StudentDashboardAICardItem | null>(null);
const studentAIModelName = ref("");
const currentEditingStudentAIModelId = ref("");
const currentEditingStudentAIOssId = ref("");
const isEditingStudentAIModel = ref(false);
const savedStudentAIModels = ref<SavedStudentAIModelListItem[]>([]);
const savedStudentAIModelsLoading = ref(false);

interface StudentClassroomInfo {
  classId?: string;
  className?: string;
  teacherPeerId?: string;
  courseId?: string;
  chapterId?: string;
  chapterName?: string;
}

interface PendingClassroomTaskNotice extends StudentClassroomInfo {
  action?: string;
  taskName?: string;
  createdAt?: number;
}

const firstNonEmptyString = (...values: any[]) => {
  for (const value of values) {
    if (value === null || value === undefined) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const displayUserName = computed(() => {
  return (
    user.value?.nickName ||
    user.value?.userName ||
    user.value?.nickname ||
    user.value?.nick_name ||
    user.value?.user_name ||
    "用户"
  );
});

const studentGreetingText = computed(() => {
  const hour = new Date().getHours();
  const name = displayUserName.value || "同学";
  if (hour < 11) return `上午好，${name}`;
  if (hour < 14) return `中午好，${name}`;
  if (hour < 18) return `下午好，${name}`;
  return `晚上好，${name}`;
});

const showModuleSwitch = computed(() => {
  const roleKey = user.value?.role_key;
  return roleKey === "city_admin" || roleKey === "district_admin";
});

const resolvedAvatar = computed(() => {
  const avatar = String(
    user.value?.avatar ||
    user.value?.avatarUrl ||
    user.value?.headImg ||
    user.value?.headimg ||
    ""
  ).trim();
  return avatar || defaultAvatar;
});

// 上课通知弹窗
const showClassNotification = ref(false);
const classInfo = ref<StudentClassroomInfo>({
  classId: "",
  className: "",
  teacherPeerId: "", // 教师的 PeerJS ID
  courseId: "",
  chapterId: "",
  chapterName: "",
});
const hasConfirmedOngoingClassroom = ref(false);
let storedClassroomValidationTimer: ReturnType<typeof setTimeout> | null = null;

// WebSocket 连接
let notifyWs: WebSocket | null = null;
let notifyHeartbeatTimer: ReturnType<typeof setInterval> | null = null;
const signalingUrl =
  (config.public.signalingUrl as string) || "ws://192.168.0.55:8001/resource/websocket";

const loadLearningCenterData = async () => {
  try {
    const data = await getStudentList();
    const source = data || {};
    learningCenterData.chapterName = String(source.chapterName || "暂无");
    learningCenterData.unCommitTaskNum = Number(source.unCommitTaskNum ?? 0) || 0;
    learningCenterData.unCommitTestNum = Number(source.unCommitTestNum ?? 0) || 0;
  } catch (error) {
    console.error("获取学习与任务中心数据失败:", error);
  }
};

const getCurrentUserId = () => {
  if (!import.meta.client) {
    return "";
  }

  try {
    const rawUserInfo = localStorage.getItem("user_info");
    if (!rawUserInfo) {
      return "";
    }

    const userInfo = JSON.parse(rawUserInfo);
    return String(userInfo?.user_id || userInfo?.userId || userInfo?.id || "");
  } catch {
    return "";
  }
};

const getToolAccessToken = async () => {
  const ssoData = await ssoLogin();
  const accessToken =
    (typeof ssoData === "string" ? ssoData : "") ||
    ssoData?.accessToken ||
    ssoData?.token ||
    ssoData?.access_token ||
    "";

  if (!accessToken) {
    throw new Error("获取工具Token失败");
  }

  return accessToken;
};

const buildStudentToolIframeUrl = async (toolId: "vincibot" | "nous") => {
  const baseUrl =
    toolId === "nous"
      ? String(config.public.nousCreateUrl || "").trim()
      : String(config.public.vincibotCreateUrl || "").trim();

  if (!baseUrl) {
    throw new Error("当前未配置工具地址");
  }

  const token = await getToolAccessToken();
  const lang = toolId === "vincibot" ? "zh-CN" : "zh";
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}token=${encodeURIComponent(token)}&lang=${lang}&ch=aiedu`;
};

const buildStudentAiIframeUrl = async (
  toolKey: StudentDashboardAIKey,
  projectName: string,
  optId = ""
) => {
  const type = STUDENT_HOME_AI_TYPE_MAP[toolKey];
  if (!type) {
    throw new Error("当前未配置 AI 模型类型");
  }

  const token = await getToolAccessToken();
  return `https://pre.matatalab.com/?token=${encodeURIComponent(
    token
  )}&type=${type}&projectName=${encodeURIComponent(
    projectName
  )}&lang=zh&ch=aiedu&type2=opt${optId ? `&optId=${encodeURIComponent(optId)}` : ""}`;
};

const downloadZipFile = (zipFile: File) => {
  const downloadUrl = URL.createObjectURL(zipFile);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = zipFile.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
};

const openStudentAIModelDb = () => {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("当前环境不支持 IndexedDB"));
      return;
    }

    const request = window.indexedDB.open(STUDENT_AI_MODEL_DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STUDENT_AI_MODEL_STORE_NAME)) {
        db.createObjectStore(STUDENT_AI_MODEL_STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("打开本地模型库失败"));
  });
};

const saveStudentAIModelRecord = async (record: SavedStudentAIModelRecord) => {
  const db = await openStudentAIModelDb();

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STUDENT_AI_MODEL_STORE_NAME, "readwrite");
    const store = transaction.objectStore(STUDENT_AI_MODEL_STORE_NAME);

    store.put(record);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      reject(transaction.error || new Error("保存本地模型失败"));
    };
  });
};

const getStudentAIModelRecord = async (modelId: string) => {
  const db = await openStudentAIModelDb();

  return new Promise<SavedStudentAIModelRecord | null>((resolve, reject) => {
    const transaction = db.transaction(STUDENT_AI_MODEL_STORE_NAME, "readonly");
    const store = transaction.objectStore(STUDENT_AI_MODEL_STORE_NAME);
    const request = store.get(modelId);

    request.onsuccess = () =>
      resolve((request.result as SavedStudentAIModelRecord | undefined) || null);
    request.onerror = () => reject(request.error || new Error("读取模型文件失败"));
    transaction.oncomplete = () => db.close();
    transaction.onerror = () =>
      reject(transaction.error || new Error("读取模型文件失败"));
  });
};

const deleteStudentAIModelRecord = async (modelId: string) => {
  const db = await openStudentAIModelDb();

  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STUDENT_AI_MODEL_STORE_NAME, "readwrite");
    const store = transaction.objectStore(STUDENT_AI_MODEL_STORE_NAME);
    const request = store.delete(modelId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error("删除本地模型失败"));
    transaction.oncomplete = () => db.close();
    transaction.onerror = () =>
      reject(transaction.error || new Error("删除本地模型失败"));
  });
};

const generateStudentAIModelId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `student-ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const getStudentAICacheKey = (toolKey: StudentDashboardAIKey, modelId: string) =>
  `ai:${toolKey}:${modelId}`;

const getSavedStudentAIModelCover = (toolKey: StudentDashboardAIKey) => {
  return studentDashboardAICardMap.value[toolKey]?.image || aigcCover1;
};

const formatSavedStudentAIModelTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleString("zh-CN", {
    hour12: false,
  });
};

const getStudentAIToolKeyByOptType = (optType?: string) => {
  const toolKeyMap: Record<string, StudentDashboardAIKey> = {
    image_cls: "imageClassModel",
    gesture_cls: "gestureClassModel",
    audio_cls: "voiceClassModel",
    pose_cls: "poseClassModel",
  };

  return optType ? toolKeyMap[optType] || null : null;
};

const getStudentAIFileNameFromUrl = (url?: string, fallbackName = "project.zip") => {
  if (!url) {
    return fallbackName;
  }

  try {
    const pathname = new URL(url).pathname;
    const lastSegment = pathname.split("/").filter(Boolean).pop();
    return lastSegment ? decodeURIComponent(lastSegment) : fallbackName;
  } catch {
    return fallbackName;
  }
};

const normalizeStudentAIModelTimestamp = (
  value: unknown,
  fallbackValue = Date.now()
) => {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? fallbackValue : parsed;
  }

  return fallbackValue;
};

const resetStudentAIModelState = (clearCurrentModel = true) => {
  showStudentAIModelSelectModal.value = false;
  showStudentAICreateModal.value = false;
  studentAIModelName.value = "";
  savedStudentAIModels.value = [];
  savedStudentAIModelsLoading.value = false;

  if (clearCurrentModel) {
    currentStudentAIModel.value = null;
    currentEditingStudentAIModelId.value = "";
    currentEditingStudentAIOssId.value = "";
    isEditingStudentAIModel.value = false;
  }
};

const loadSavedStudentAIModels = async () => {
  if (!currentStudentAIModel.value) {
    savedStudentAIModels.value = [];
    return;
  }

  savedStudentAIModelsLoading.value = true;

  try {
    const targetOptType = STUDENT_HOME_AI_OPT_TYPE_MAP[currentStudentAIModel.value.key] || "";
    const userId = getCurrentUserId();
    const response = await getAiList({
      optType: targetOptType,
      userId,
    });
    const list = Array.isArray(response)
      ? response
      : response?.rows || response?.list || response?.records || [];

    savedStudentAIModels.value = list
      .filter((item: any) => !targetOptType || item.optType === targetOptType)
      .map((item: any) => {
        const modelName = item.optName || item.name || item.projectName || "-";
        const toolKey =
          getStudentAIToolKeyByOptType(item.optType) || currentStudentAIModel.value?.key;

        return {
          id: String(
            item.optId || item.id || item.aiId || item.ossId || generateStudentAIModelId()
          ),
          toolKey: toolKey || currentStudentAIModel.value?.key || "imageClassModel",
          name: modelName,
          updatedAt: normalizeStudentAIModelTimestamp(
            item.updateTime || item.updatedAt || item.createTime,
            0
          ),
          fileName:
            item.fileName || getStudentAIFileNameFromUrl(item.url, `${modelName}.zip`),
          mimeType: item.mimeType || "application/octet-stream",
          size: Number(item.size || 0),
          ossId: item.ossId ? String(item.ossId) : "",
          optType: item.optType || "",
          url: item.url || "",
        } satisfies SavedStudentAIModelListItem;
      })
      .sort(
        (a: SavedStudentAIModelListItem, b: SavedStudentAIModelListItem) =>
          b.updatedAt - a.updatedAt
      );
  } catch (error) {
    console.error("加载学生首页 AI 模型列表失败:", error);
    savedStudentAIModels.value = [];
  } finally {
    savedStudentAIModelsLoading.value = false;
  }
};

const downloadStudentAIModelZipFile = async (item: SavedStudentAIModelListItem) => {
  const fallbackFileName =
    item.fileName || getStudentAIFileNameFromUrl(item.url, `${item.name || "project"}.zip`);

  if (item.url) {
    const response = await fetch(item.url);
    if (!response.ok) {
      throw new Error(`下载模型文件失败: ${response.status}`);
    }

    const blob = await response.blob();
    return new File([blob], fallbackFileName, {
      type: item.mimeType || blob.type || "application/zip",
      lastModified: item.updatedAt || Date.now(),
    });
  }

  if (item.ossId) {
    return downloadFileFromOSS(
      item.ossId,
      fallbackFileName,
      item.mimeType || "application/zip"
    );
  }

  return null;
};

const openStudentAIIframe = async (
  tool: StudentDashboardAICardItem,
  projectName: string,
  modelId: string
) => {
  currentWorkbenchKind.value = "ai";
  currentWorkbenchToolId.value = "";
  currentWorkbenchAiOptType.value = STUDENT_HOME_AI_OPT_TYPE_MAP[tool.key] || "";
  currentWorkbenchAiProjectName.value = projectName;
  currentWorkbenchName.value = tool.label;
  currentWorkbenchCacheKey.value = getStudentAICacheKey(tool.key, modelId);
  currentWorkbenchUrl.value = await buildStudentAiIframeUrl(
    tool.key,
    projectName,
    isEditingStudentAIModel.value ? modelId : ""
  );
  workbenchIframeLoading.value = true;
  showStudentAIModelSelectModal.value = false;
  showStudentAICreateModal.value = false;
  showWorkbenchIframeModal.value = true;
};

const closeWorkbenchIframeModal = () => {
  const shouldRestoreAIModelSelect =
    currentWorkbenchKind.value === "ai" && Boolean(currentStudentAIModel.value);

  showWorkbenchIframeModal.value = false;
  currentWorkbenchUrl.value = "";
  currentWorkbenchName.value = "";
  currentWorkbenchKind.value = "";
  currentWorkbenchToolId.value = "";
  currentWorkbenchAiOptType.value = "";
  currentWorkbenchAiProjectName.value = "";
  currentWorkbenchCacheKey.value = "";
  workbenchIframeLoading.value = true;
  savingWorkbench.value = false;

  if (shouldRestoreAIModelSelect) {
    showStudentAIModelSelectModal.value = true;
    void loadSavedStudentAIModels();
  }
};

const postCachedStudentAIZipToWorkbenchIframe = async () => {
  if (currentWorkbenchKind.value !== "ai" || !currentWorkbenchCacheKey.value) {
    return;
  }

  const zipFile = savedStudentAIProjectZipCache.get(currentWorkbenchCacheKey.value);
  if (!zipFile) {
    return;
  }

  await postFileBufferToIframe({
    file: zipFile,
    iframeUrl: currentWorkbenchUrl.value,
    iframeWindow: workbenchIframeRef.value?.contentWindow,
    type: STUDENT_AI_TM_ZIP_RECEIVE_MESSAGE_TYPE,
    additionalData: {
      optId: currentEditingStudentAIModelId.value || undefined,
    },
  });
};

const onWorkbenchIframeLoad = () => {
  workbenchIframeLoading.value = false;
  window.setTimeout(() => {
    void postCachedStudentAIZipToWorkbenchIframe();
  }, 300);
};

const handleOpenTool = (toolId: StudentDashboardToolKey) => {
  const tool = studentDashboardToolCardMap[toolId];
  if (!tool) {
    return;
  }

  void (async () => {
    if (toolId === "talemap") {
      window.open(STUDENT_TALEMAP_URL, "_blank");
      return;
    }

    currentWorkbenchKind.value = "tool";
    currentWorkbenchToolId.value = toolId;
    currentWorkbenchAiOptType.value = "";
    currentWorkbenchAiProjectName.value = "";
    currentWorkbenchCacheKey.value = "";
    currentWorkbenchName.value = tool.label;
    currentWorkbenchUrl.value = await buildStudentToolIframeUrl(toolId);
    workbenchIframeLoading.value = true;
    showWorkbenchIframeModal.value = true;
  })().catch((error) => {
    console.error("打开学生首页工具失败:", error);
    ElMessage.error(error instanceof Error ? error.message : "打开工具失败");
  });
};

const handleOpenStudentAIModal = (key: StudentDashboardAIKey) => {
  const aiCard = studentDashboardAICardMap.value[key];
  if (!aiCard) {
    return;
  }

  currentStudentAIModel.value = aiCard;
  studentAIModelName.value = "";
  savedStudentAIModels.value = [];
  showStudentAIModelSelectModal.value = true;
  void loadSavedStudentAIModels();
};

const closeStudentAIModelSelectModal = () => {
  resetStudentAIModelState();
};

const openStudentAICreateModal = () => {
  studentAIModelName.value = "";
  showStudentAIModelSelectModal.value = false;
  showStudentAICreateModal.value = true;
};

const closeStudentAICreateModal = () => {
  showStudentAICreateModal.value = false;
  studentAIModelName.value = "";

  if (currentStudentAIModel.value) {
    showStudentAIModelSelectModal.value = true;
    return;
  }

  resetStudentAIModelState();
};

const handleStudentAIConfirm = async () => {
  if (!currentStudentAIModel.value) {
    return;
  }

  const trimmedName = studentAIModelName.value.trim();
  if (!trimmedName) {
    ElMessage.warning("请输入模型名称");
    return;
  }

  isEditingStudentAIModel.value = false;
  currentEditingStudentAIModelId.value = generateStudentAIModelId();
  currentEditingStudentAIOssId.value = "";

  try {
    await openStudentAIIframe(
      currentStudentAIModel.value,
      trimmedName,
      currentEditingStudentAIModelId.value
    );
  } catch (error) {
    console.error("打开学生首页 AI 创建弹窗失败:", error);
    ElMessage.error(error instanceof Error ? error.message : "打开 AI 实践失败");
  }
};

const handleOpenStudentAISavedModel = async (item: SavedStudentAIModelListItem) => {
  if (!currentStudentAIModel.value) {
    return;
  }

  try {
    const cacheKey = getStudentAICacheKey(item.toolKey, item.id);
    const cachedFile = savedStudentAIProjectZipCache.get(cacheKey);
    if (cachedFile) {
      isEditingStudentAIModel.value = true;
      currentEditingStudentAIModelId.value = item.id;
      currentEditingStudentAIOssId.value = item.ossId || "";
      await openStudentAIIframe(currentStudentAIModel.value, item.name, item.id);
      return;
    }

    const localRecord = await getStudentAIModelRecord(item.id);
    if (localRecord) {
      const localFile = new File([localRecord.zipBlob], localRecord.fileName, {
        type: localRecord.mimeType || "application/octet-stream",
        lastModified: localRecord.updatedAt,
      });
      savedStudentAIProjectZipCache.set(cacheKey, localFile);
      isEditingStudentAIModel.value = true;
      currentEditingStudentAIModelId.value = item.id;
      currentEditingStudentAIOssId.value = item.ossId || localRecord.ossId || "";
      await openStudentAIIframe(currentStudentAIModel.value, item.name, item.id);
      return;
    }

    const remoteFile = await downloadStudentAIModelZipFile(item);
    if (remoteFile) {
      savedStudentAIProjectZipCache.set(cacheKey, remoteFile);
      await saveStudentAIModelRecord({
        id: item.id,
        toolKey: item.toolKey,
        name: item.name,
        updatedAt: item.updatedAt || Date.now(),
        fileName: remoteFile.name,
        mimeType: remoteFile.type || item.mimeType || "application/octet-stream",
        size: remoteFile.size,
        zipBlob: remoteFile,
        ossId: item.ossId || "",
        optType: item.optType || "",
        url: item.url || "",
      });
      isEditingStudentAIModel.value = true;
      currentEditingStudentAIModelId.value = item.id;
      currentEditingStudentAIOssId.value = item.ossId || "";
      await openStudentAIIframe(currentStudentAIModel.value, item.name, item.id);
      return;
    }

    ElMessage.error("读取模型文件失败");
  } catch (error) {
    console.error("学生首页读取 AI 模型文件失败:", error);
    ElMessage.error(error instanceof Error ? error.message : "读取模型文件失败");
  }
};

const handleDeleteStudentAISavedModel = async (item: SavedStudentAIModelListItem) => {
  try {
    await ElMessageBox.confirm(`确认删除模型“${item.name}”吗？`, "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
  } catch {
    return;
  }

  try {
    await deleteAi(item.id);
    await deleteStudentAIModelRecord(item.id);
    savedStudentAIProjectZipCache.delete(getStudentAICacheKey(item.toolKey, item.id));
    savedStudentAIModels.value = savedStudentAIModels.value.filter(
      (model) => model.id !== item.id
    );
    ElMessage.success("删除成功");
  } catch (error) {
    console.error("学生首页删除 AI 模型失败:", error);
    ElMessage.error(error instanceof Error ? error.message : "删除失败");
  }
};

const handleWorkbenchToolMessage = async (messageData: any, messageType: string) => {
  if (messageType === "saveProject") {
    const zipPayload = pickMessagePayload(messageData, [
      "payload",
      "data",
      "file",
      "blob",
      "arrayBuffer",
      "result",
    ]);
    const zipFile = toZipFile(zipPayload);
    if (!zipFile) {
      return;
    }

    try {
      downloadZipFile(zipFile);
      ElMessage.success(`项目已下载：${zipFile.name}`);
    } catch (error) {
      console.error("下载学生首页项目文件失败:", error);
      ElMessage.error("下载项目文件失败");
    }
    return;
  }

  if (messageType !== "send-works-sb3" && messageType !== "send-works-mc") {
    return;
  }

  const worksPayload = pickMessagePayload(messageData, [
    "payload",
    "data",
    "file",
    "blob",
    "arrayBuffer",
  ]) as any;

  const nestedPayload =
    worksPayload &&
    typeof worksPayload === "object" &&
    !(worksPayload instanceof File) &&
    !(worksPayload instanceof Blob) &&
    !(worksPayload instanceof ArrayBuffer) &&
    !ArrayBuffer.isView(worksPayload)
      ? worksPayload
      : null;

  const workFilePayload = nestedPayload
    ? messageType === "send-works-mc"
      ? nestedPayload.mc || nestedPayload.file || nestedPayload.payload
      : nestedPayload.sb3 || nestedPayload.file || nestedPayload.payload
    : worksPayload;

  const coverFile = nestedPayload?.cover instanceof File ? nestedPayload.cover : null;
  const workFile = toWorkFile(
    workFilePayload,
    pickMessageFileName(messageData),
    messageType === "send-works-mc" ? ".mc" : ".sb3"
  );

  if (!workFile) {
    return;
  }

  if (!coverFile) {
    ElMessage.warning("当前作品缺少封面文件，无法保存");
    return;
  }

  if (savingWorkbench.value) {
    return;
  }

  savingWorkbench.value = true;
  try {
    const uploadResult = await uploadFileToOSS(workFile, "上传作品文件失败");
    const coverUploadResult = await uploadOSS(coverFile);
    const opusName =
      (typeof messageData?.projectName === "string" && messageData.projectName.trim()) ||
      workFile.name.replace(/\.[^.]+$/, "");
    const opusType = currentWorkbenchToolId.value === "nous" ? "nous" : "vinci";

    if (!uploadResult?.ossId || !coverUploadResult?.ossId) {
      throw new Error("作品保存参数不完整");
    }

    await addOpus({
      opusName,
      opusOssId: String(uploadResult.ossId),
      coverOssId: String(coverUploadResult.ossId),
      opusType,
    });

    ElMessage.success("作品已保存到个人中心");
    closeWorkbenchIframeModal();
  } catch (error) {
    console.error("保存学生首页作品失败:", error);
    ElMessage.error(error instanceof Error ? error.message : "保存作品失败");
  } finally {
    savingWorkbench.value = false;
  }
};

const handleWorkbenchAIMessage = async (messageData: any, messageType: string) => {
  if (messageType !== "send-tm-zip") {
    return;
  }

  if (savingWorkbench.value) {
    return;
  }

  savingWorkbench.value = true;
  try {
    const rawPayload = pickMessagePayload(messageData, [
      "payload",
      "data",
      "file",
      "blob",
      "arrayBuffer",
      "result",
    ]);
    const uploadFile =
      toUploadFile(rawPayload, pickMessageFileName(messageData)) ||
      toUploadFile(rawPayload, `${currentWorkbenchAiProjectName.value || "project"}.zip`);

    if (!uploadFile) {
      throw new Error("AI模型文件格式不正确");
    }

    const activeToolKey = currentStudentAIModel.value?.key;
    const saveMode = isEditingStudentAIModel.value ? "edit" : "create";
    if (!activeToolKey) {
      throw new Error("当前 AI 模型上下文不存在");
    }

    const previousCacheKey = currentWorkbenchCacheKey.value;
    if (previousCacheKey) {
      savedStudentAIProjectZipCache.set(previousCacheKey, uploadFile);
    }

    if (isEditingStudentAIModel.value && currentEditingStudentAIOssId.value) {
      try {
        await deleteOss(currentEditingStudentAIOssId.value);
      } catch (error) {
        console.warn("学生首页删除旧 OSS 对象失败，继续上传新文件:", error);
      }
    }

    const uploadResult = await uploadFileToOSS(uploadFile, "上传AI模型文件失败");
    const userId = getCurrentUserId();
    const optName =
      (typeof messageData?.projectName === "string" && messageData.projectName.trim()) ||
      currentWorkbenchAiProjectName.value ||
      uploadFile.name.replace(/\.[^.]+$/, "");

    if (!uploadResult?.ossId || !userId || !currentWorkbenchAiOptType.value) {
      throw new Error("AI模型保存参数不完整");
    }

    let finalModelId = currentEditingStudentAIModelId.value || generateStudentAIModelId();
    if (isEditingStudentAIModel.value && currentEditingStudentAIModelId.value) {
      await updateAi({
        optId: currentEditingStudentAIModelId.value,
        optName,
        optType: currentWorkbenchAiOptType.value,
        userId,
        ossId: uploadResult.ossId,
      });
      finalModelId = currentEditingStudentAIModelId.value;
    } else {
      const createResult = await createAi({
        optName,
        optType: currentWorkbenchAiOptType.value,
        userId,
        ossId: uploadResult.ossId,
      });
      finalModelId = String(
        createResult?.optId || createResult?.id || currentEditingStudentAIModelId.value || finalModelId
      );
    }

    const finalCacheKey = getStudentAICacheKey(activeToolKey, finalModelId);
    currentEditingStudentAIModelId.value = finalModelId;
    currentEditingStudentAIOssId.value = String(uploadResult.ossId);
    currentWorkbenchCacheKey.value = finalCacheKey;
    currentWorkbenchAiProjectName.value = optName;
    savedStudentAIProjectZipCache.set(finalCacheKey, uploadFile);
    if (previousCacheKey && previousCacheKey !== finalCacheKey) {
      savedStudentAIProjectZipCache.delete(previousCacheKey);
    }

    await saveStudentAIModelRecord({
      id: finalModelId,
      toolKey: activeToolKey,
      name: optName,
      updatedAt: Date.now(),
      fileName: uploadFile.name,
      mimeType: uploadFile.type || "application/octet-stream",
      size: uploadFile.size,
      zipBlob: uploadFile,
      ossId: String(uploadResult.ossId),
      optType: currentWorkbenchAiOptType.value,
      url: uploadResult?.url || "",
    });

    isEditingStudentAIModel.value = true;
    await loadSavedStudentAIModels();
    ElMessage.success(saveMode === "edit" ? "保存成功" : "创建成功");
  } catch (error) {
    console.error("保存学生首页 AI 模型失败:", error);
    ElMessage.error(error instanceof Error ? error.message : "保存 AI 模型失败");
  } finally {
    savingWorkbench.value = false;
  }
};

const handleWorkbenchIframeMessage = async (event: MessageEvent) => {
  if (
    !showWorkbenchIframeModal.value ||
    !isMessageFromIframe({
      event,
      iframeWindow: workbenchIframeRef.value?.contentWindow,
      iframeUrl: currentWorkbenchUrl.value,
    })
  ) {
    return;
  }

  const messageData = parseMessageData(event.data) as any;
  const messageType = getMessageType(messageData);

  if (
    !messageData ||
    (typeof messageData !== "object" && typeof messageData !== "string")
  ) {
    return;
  }

  if (messageType === "close-ai-embedded") {
    closeWorkbenchIframeModal();
    return;
  }

  if (currentWorkbenchKind.value === "tool") {
    await handleWorkbenchToolMessage(messageData, messageType);
    return;
  }

  if (currentWorkbenchKind.value === "ai") {
    await handleWorkbenchAIMessage(messageData, messageType);
  }
};

const getStoredClassroomInfo = () => {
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

const clearNotifyHeartbeatTimer = () => {
  if (notifyHeartbeatTimer) {
    clearInterval(notifyHeartbeatTimer);
    notifyHeartbeatTimer = null;
  }
};

const startNotifyHeartbeat = () => {
  clearNotifyHeartbeatTimer();
  notifyHeartbeatTimer = setInterval(() => {
    if (!notifyWs || notifyWs.readyState !== WebSocket.OPEN) {
      return;
    }

    const heartbeatMsg = JSON.stringify({ type: "HEARTBEAT" });
    notifyWs.send(heartbeatMsg);
    console.log(
      `[学生端] 心跳发送（每${STUDENT_NOTIFY_HEARTBEAT_INTERVAL / 1000}秒）:`,
      heartbeatMsg,
      new Date().toLocaleTimeString("zh-CN", { hour12: false })
    );
  }, STUDENT_NOTIFY_HEARTBEAT_INTERVAL);
};

const clearStudentLessonEnterState = () => {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STUDENT_LESSON_ENTER_STATE_KEY);
};

const updateBackToClassroomEntry = () => {
  const hasStoredClassroom = !!getStoredClassroomInfo();
  if (!hasStoredClassroom) {
    hasConfirmedOngoingClassroom.value = false;
  }
};

const normalizeClassroomInfo = (
  info?: StudentClassroomInfo,
  fallback?: StudentClassroomInfo | null
) => {
  return {
    classId: firstNonEmptyString(info?.classId, fallback?.classId),
    className: firstNonEmptyString(info?.className, fallback?.className),
    teacherPeerId: firstNonEmptyString(info?.teacherPeerId, fallback?.teacherPeerId),
    courseId: firstNonEmptyString(info?.courseId, fallback?.courseId),
    chapterId: firstNonEmptyString(info?.chapterId, fallback?.chapterId),
    chapterName: firstNonEmptyString(info?.chapterName, fallback?.chapterName),
  };
};

const saveOngoingClassroom = (info?: StudentClassroomInfo) => {
  if (typeof window === "undefined") return;
  const nextInfo = normalizeClassroomInfo(info, getStoredClassroomInfo());
  localStorage.setItem(
    STUDENT_ONGOING_CLASSROOM_KEY,
    JSON.stringify({
      ...nextInfo,
      expireAt: Date.now() + 2 * 60 * 60 * 1000,
    })
  );
};

const savePendingClassroomTaskNotice = (notice?: PendingClassroomTaskNotice) => {
  if (typeof window === "undefined" || !notice) return;
  const nextInfo = normalizeClassroomInfo(notice, getStoredClassroomInfo());
  localStorage.setItem(
    STUDENT_PENDING_TASK_NOTICE_KEY,
    JSON.stringify({
      ...nextInfo,
      action: firstNonEmptyString(notice.action),
      taskName: firstNonEmptyString(notice.taskName),
      createdAt: Date.now(),
    })
  );
};

const clearPendingClassroomTaskNotice = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STUDENT_PENDING_TASK_NOTICE_KEY);
};

const confirmOngoingClassroom = (info?: StudentClassroomInfo) => {
  hasConfirmedOngoingClassroom.value = true;
  clearStoredClassroomValidationTimer();
  saveOngoingClassroom(info);
};

const clearOngoingClassroom = () => {
  if (typeof window === "undefined") return;
  hasConfirmedOngoingClassroom.value = false;
  clearStoredClassroomValidationTimer();
  localStorage.removeItem(STUDENT_ONGOING_CLASSROOM_KEY);
  clearPendingClassroomTaskNotice();
};

const clearClassTimerState = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STUDENT_CLASS_TIMER_STATE_KEY);
};

const isPauseAutoEnterClassroom = () => {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(STUDENT_PAUSE_AUTO_ENTER_KEY) === "1";
};

const setPauseAutoEnterClassroom = (paused: boolean) => {
  if (typeof window === "undefined") return;
  if (paused) {
    localStorage.setItem(STUDENT_PAUSE_AUTO_ENTER_KEY, "1");
  } else {
    localStorage.removeItem(STUDENT_PAUSE_AUTO_ENTER_KEY);
  }
};

const scheduleStoredClassroomValidation = () => {
  clearStoredClassroomValidationTimer();

  const stored = getStoredClassroomInfo();
  if (!stored) {
    hasConfirmedOngoingClassroom.value = false;
    return;
  }

  hasConfirmedOngoingClassroom.value = false;

  storedClassroomValidationTimer = setTimeout(() => {
    if (hasConfirmedOngoingClassroom.value) return;
    console.log("[学生端首页] 未收到当前课堂确认，清理旧课堂缓存");
    clearOngoingClassroom();
    clearClassTimerState();
    setPauseAutoEnterClassroom(false);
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

const isClassBeginMessage = (message: any) => {
  const type = String(message?.type || "")
    .trim()
    .toUpperCase();
  return type === "CLASS_BEGIN" || type === "CLASS_START";
};

const toggleDropdown = () => {
  showDropdown.value = !showDropdown.value;
};

const handleModuleSwitch = () => {
  showDropdown.value = false;
  router.push("/district");
};

const handleProfile = () => {
  showDropdown.value = false;
  router.push("/personalcenter");
};

const handleLogout = () => {
  showDropdown.value = false;
  if (notifyWs) {
    notifyWs.close();
    notifyWs = null;
  }
  clearOngoingClassroom();
  clearClassTimerState();
  clearStudentLessonEnterState();
  setPauseAutoEnterClassroom(false);
  logout();
};

const handleClickOutside = (event: MouseEvent) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
    showDropdown.value = false;
  }

  if (
    studentLangDropdownRef.value &&
    !studentLangDropdownRef.value.contains(event.target as Node)
  ) {
    showStudentLangDropdown.value = false;
  }
};

const handleAvatarError = (event: Event) => {
  const target = event.target as HTMLImageElement | null;
  if (!target) return;
  target.src = defaultAvatar;
};

// 连接 WebSocket 监听上课通知
onMounted(() => {
  syncStudentHomeLayoutWidth();
  window.addEventListener("resize", syncStudentHomeLayoutWidth);
  if (window.ResizeObserver && studentHomePageRef.value) {
    studentHomeResizeObserver = new ResizeObserver(() => {
      syncStudentHomeLayoutWidth();
    });
    studentHomeResizeObserver.observe(studentHomePageRef.value);
  }
  connectNotifyWebSocket();
  loadLearningCenterData();
  updateBackToClassroomEntry();
  document.addEventListener("click", handleClickOutside);
  window.addEventListener("message", handleWorkbenchIframeMessage);
});

onUnmounted(() => {
  window.removeEventListener("resize", syncStudentHomeLayoutWidth);
  if (studentHomeResizeObserver) {
    studentHomeResizeObserver.disconnect();
    studentHomeResizeObserver = null;
  }
  clearStoredClassroomValidationTimer();
  clearNotifyHeartbeatTimer();
  if (notifyWs) {
    notifyWs.close();
    notifyWs = null;
  }
  document.removeEventListener("click", handleClickOutside);
  window.removeEventListener("message", handleWorkbenchIframeMessage);
});

// 连接通知 WebSocket
const connectNotifyWebSocket = () => {
  // 如果已经有连接，先关闭
  clearNotifyHeartbeatTimer();
  if (notifyWs) {
    console.log("[学生端] 关闭旧的 WebSocket 连接");
    notifyWs.close();
    notifyWs = null;
  }

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  let wsUrl = signalingUrl;
  if (token) {
    const separator = signalingUrl.includes("?") ? "&" : "?";
    wsUrl = `${signalingUrl}${separator}Authorization=${encodeURIComponent(
      `Bearer ${token}`
    )}`;
  }

  console.log("[学生端] 连接通知 WebSocket");
  notifyWs = new WebSocket(wsUrl);

  notifyWs.onopen = () => {
    console.log("[学生端] WebSocket 连接成功，等待上课通知...");
    // 发送学生在线状态
    const statusMsg = JSON.stringify({ type: "STUDENT_STATUS", status: "online" });
    notifyWs?.send(statusMsg);
    console.log("[学生端] 发送:", statusMsg);
    startNotifyHeartbeat();
    scheduleStoredClassroomValidation();
  };

  notifyWs.onmessage = (event) => {
    console.log("[学生端首页] 收到消息:", event.data);
    try {
      const message = JSON.parse(event.data);

      // 处理上课通知 - 直接跳转到课堂
      if (isClassBeginMessage(message)) {
        console.log("[学生端首页] 收到上课通知，直接进入课堂！");
        const nextClassInfo = normalizeClassroomInfo(
          {
            classId: message.classId || message.roomId,
            className: message.className,
            teacherPeerId: message.peerId || message.teacherPeerId,
            courseId: message.courseId,
            chapterId: message.chapterId,
            chapterName: message.chapterName,
          },
          getStoredClassroomInfo()
        );
        classInfo.value = nextClassInfo;
        confirmOngoingClassroom(nextClassInfo);
        if (isPauseAutoEnterClassroom()) {
          console.log("[学生端首页] 当前为手动返回首页，暂停自动进入课堂");
          return;
        }
        router.push(buildStudentClassroomPath(nextClassInfo));
      }

      // 处理下课通知
      if (message.type === "CLASS_END") {
        console.log("[学生端] 收到下课通知");
        clearOngoingClassroom();
        clearClassTimerState();
        clearStudentLessonEnterState();
        setPauseAutoEnterClassroom(false);
        ElMessage.info("老师已下课");
      }

      if (message.type === "CLASS_INTERACTION") {
        const action = firstNonEmptyString(message.action);
        if (
          action === "question" ||
          action === "question_revoke" ||
          action === "question_redo"
        ) {
          const nextClassInfo = normalizeClassroomInfo(
            {
              classId: message.classId || message.roomId,
              className: message.className,
              teacherPeerId: message.peerId || message.teacherPeerId,
              courseId: message.courseId,
              chapterId: message.chapterId,
              chapterName: message.chapterName,
            },
            getStoredClassroomInfo()
          );

          classInfo.value = nextClassInfo;
          confirmOngoingClassroom(nextClassInfo);
          savePendingClassroomTaskNotice({
            ...nextClassInfo,
            action,
            taskName: message.taskName,
          });

          const noticeText =
            action === "question_revoke"
              ? firstNonEmptyString(message.taskName, "老师撤回了课堂任务")
              : action === "question_redo"
                ? firstNonEmptyString(message.taskName, "老师已将课堂任务打回重做")
                : firstNonEmptyString(message.taskName, "老师下发了新的课堂任务");

          ElMessage.info(
            isPauseAutoEnterClassroom() ? `${noticeText}，可返回课堂查看` : noticeText
          );
        }
      }
    } catch (e) {
      console.log("[学生端] 非 JSON 消息:", event.data);
    }
  };

  notifyWs.onclose = () => {
    clearNotifyHeartbeatTimer();
    console.log("[学生端] WebSocket 断开");
  };

  notifyWs.onerror = (error) => {
    console.error("[学生端] WebSocket 错误:", error);
  };
};

const goLessonsRecord = () => {
  router.push("/student/lessonsrecord");
};

const goStudyCenter = () => {
  router.push("/system/study");
};

const goEventCenter = () => {
  router.push("/system/event");
};

const goToStudentToolCenter = () => {
  router.push("/student/tool-center");
};

const goToStudentAICenter = () => {
  router.push("/student/ai-center");
};

</script>

<style scoped>
.student-home-page {
  --student-home-min-width: 1280px;
  --student-home-max-width: 1920px;
  --student-home-shell-width: var(--student-home-min-width);
  --student-home-side-padding: clamp(28px, 2.2vw, 40px);
  min-height: 100dvh;
  overflow-y: auto;
  overflow-x: auto;
  background:
    radial-gradient(circle at top right, rgba(160, 202, 255, 0.28), transparent 24%),
    radial-gradient(circle at left center, rgba(74, 142, 255, 0.14), transparent 22%),
    linear-gradient(180deg, #eef4ff 0%, #f7f9ff 26%, #edf4ff 100%);
  color: #26354d;
  font-family: "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.student-home-shell {
  width: min(
    var(--student-home-max-width),
    max(var(--student-home-min-width), calc(100% - (var(--student-home-side-padding) * 2)))
  );
  max-width: var(--student-home-shell-width, 1360px);
  min-width: var(--student-home-min-width);
  margin: 0 auto;
  padding: 28px 0 52px;
  box-sizing: border-box;
}

.student-home-header {
  position: sticky;
  top: 0;
  z-index: 50;
  min-width: var(--student-home-min-width);
  background: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid rgba(226, 233, 243, 0.92);
}

.student-home-header__inner {
  width: min(
    var(--student-home-max-width),
    max(var(--student-home-min-width), calc(100% - (var(--student-home-side-padding) * 2)))
  );
  max-width: var(--student-home-shell-width, 1360px);
  min-width: var(--student-home-min-width);
  height: 84px;
  margin: 0 auto;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.student-home-logo {
  display: inline-flex;
  align-items: center;
}

.student-home-logo img {
  width: 184px;
  height: 30px;
  display: block;
  object-fit: contain;
}

.student-home-actions {
  display: inline-flex;
  align-items: center;
  gap: 16px;
}

.student-lang-entry {
  position: relative;
}

.student-lang-trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid #dbe4ef;
  border-radius: 999px;
  background: #ffffff;
  color: #4a5568;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.student-lang-trigger:hover {
  border-color: #005bc2;
  color: #005bc2;
  box-shadow: 0 8px 18px rgba(0, 91, 194, 0.08);
}

.student-lang-trigger__value {
  white-space: nowrap;
}

.student-lang-trigger__arrow {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  transition: transform 0.2s ease;
}

.student-lang-trigger__arrow.is-open {
  transform: rotate(180deg);
}

.student-lang-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 152px;
  padding: 6px;
  border: 1px solid #e7edf4;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
  z-index: 30;
}

.student-lang-dropdown__item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  padding: 10px 10px;
  font-size: 13px;
  font-weight: 500;
  color: #4a5568;
  cursor: pointer;
  transition: all 0.2s ease;
}

.student-lang-dropdown__item:hover {
  background: #f4f8ff;
  color: #005bc2;
}

.student-lang-dropdown__item.is-active {
  background: #edf4ff;
  color: #005bc2;
  font-weight: 600;
}

.student-lang-dropdown__check {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}

.student-home-info {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  object-fit: cover;
  cursor: pointer;
}

.student-user-entry {
  position: relative;
}

.student-user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-height: 56px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  box-shadow: none;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.student-user-trigger:hover {
  transform: translateY(-1px);
}

.student-user-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.student-user-meta__welcome {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #7f8ea9;
}

.student-user-meta__name {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.1;
  color: #17212f;
}

.student-user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 2px solid #ffffff;
  box-shadow: 0 6px 16px rgba(92, 124, 177, 0.18);
}

.student-user-dropdown {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 196px;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 18px 44px rgba(112, 140, 187, 0.22);
  border: 1px solid rgba(218, 228, 244, 0.92);
  padding: 10px 0;
  z-index: 30;
}

.student-user-dropdown-head {
  padding: 10px 18px 14px;
  border-bottom: 1px solid rgba(231, 236, 245, 0.96);
}

.student-user-dropdown-name {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  color: #30435f;
}

.student-user-dropdown-item {
  width: 100%;
  border: none;
  background: transparent;
  text-align: left;
  padding: 12px 18px;
  font-size: 14px;
  color: #51657f;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.student-user-dropdown-item:hover {
  background: #f2f7ff;
  color: #005bc2;
}

.student-user-dropdown-item--danger:hover {
  color: #ea4335;
}

.student-home-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 34px;
}

.student-home-section {
  min-width: 0;
}

.student-home-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: stretch;
  gap: 18px;
  min-height: 246px;
  padding: 34px 36px;
  border-radius: 24px;
  background: #005bc2;
  background-repeat: no-repeat;
  background-size: cover;
  box-shadow: 0 18px 46px rgba(38, 121, 255, 0.12);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.student-home-hero:hover {
  transform: translateY(-2px);
  box-shadow: 0 30px 58px rgba(89, 130, 197, 0.3);
}

.student-home-hero__copy {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
}

.student-home-hero__title {
  margin: 0;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 500;
  color: #ffffff;
}

.student-home-hero__section-title {
  margin: 12px 0 0;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.92);
}

.student-home-hero__desc {
  max-width: 620px;
  margin: 14px 0 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.7;
  color: rgba(243, 248, 255, 0.84);
}

.student-home-hero__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: auto;
  padding-top: 22px;
}

.student-home-hero-stat {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 92px;
  padding: 18px 20px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(241, 246, 255, 0.12);
  box-shadow: 0 10px 24px rgba(12, 54, 121, 0.1);
}

.student-home-hero-stat__label {
  font-size: 12px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.68);
}

.student-home-hero-stat__value-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.student-home-hero-stat__value {
  font-size: 20px;
  line-height: 1.3;
  font-weight: 500;
  color: #ffffff;
}

.student-home-hero-stat__value--primary {
  color: #2679ff;
}

.student-home-hero-stat__value--ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.student-home-hero-stat__value-note {
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
}

.student-home-hero-stat__accent {
  width: 6px;
  height: 24px;
  border-radius: 999px;
  background: #2679ff;
  flex-shrink: 0;
}

.student-home-hero__visual {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
}

.student-home-hero__image {
  width: 100%;
  max-width: 236px;
  height: auto;
  object-fit: contain;
  background: transparent;
  box-shadow: none;
  filter: drop-shadow(0 14px 28px rgba(13, 45, 102, 0.16));
}

.student-home-shortcuts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  min-width: 0;
  gap: 18px;
}

.student-shortcut-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  min-height: 168px;
  padding: 22px 18px;
  border: none;
  border-radius: 18px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 10px 40px -10px rgba(38, 121, 255, 0.08);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.student-shortcut-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 22px 42px rgba(126, 156, 204, 0.24);
}

.student-shortcut-card--course {
  background: linear-gradient(135deg, #256cf1 0%, #3f85ff 100%);
}

.student-shortcut-card--study {
  background: linear-gradient(135deg, #27b96e 0%, #4fd98f 100%);
}

.student-shortcut-card--event {
  background: linear-gradient(135deg, #ff983a 0%, #ffb04f 100%);
}

.student-shortcut-card__icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 92px;
  height: 92px;
  border-radius: 999px;
  overflow: hidden;
}

.student-shortcut-card__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  flex-shrink: 0;
}

.student-shortcut-card__icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.student-shortcut-card__content {
  min-width: 0;
}

.student-shortcut-card__title {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  color: #ffffff;
}

.student-shortcut-card__desc {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.86);
}

.teacher2-section__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 22px;
}

.teacher2-section__title {
  margin: 0;
  color: #2e3335;
  font-family: "Plus Jakarta Sans", "PingFang SC", sans-serif;
  font-size: 22px;
  font-weight: 500;
}

.teacher2-section__subtitle {
  margin: 4px 0 0;
  color: #5a6062;
  font-size: 14px;
  font-weight: 500;
}

.teacher2-section__link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: 0;
  background: transparent;
  color: #005bc2;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.teacher2-section__link-arrow {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.teacher2-tool-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  min-width: 0;
  gap: 18px;
}

.teacher2-tool-card {
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 132px;
  height: 132px;
  padding: 18px 20px;
  border: 1px solid rgba(174, 179, 181, 0.1);
  border-radius: 20px;
  background: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.teacher2-tool-card:hover {
  background: #005bc2;
  box-shadow: 0 18px 34px rgba(0, 91, 194, 0.12);
}

.teacher2-tool-card__content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  min-width: 0;
  flex: 1;
  align-self: stretch;
}

.teacher2-tool-card__media {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 72px;
  height: 72px;
  overflow: visible;
  transition: background-color 0.2s ease;
}

.teacher2-tool-card__logo {
  width: 84px;
  height: 84px;
  object-fit: contain;
}

.teacher2-tool-card__title {
  margin: 0;
  color: #2e3335;
  font-size: 18px;
  font-weight: 500;
  line-height: 1.1;
  overflow: hidden;
  transition: color 0.2s ease;
}

.teacher2-tool-card:hover .teacher2-tool-card__title,
.teacher2-tool-card:hover .teacher2-tool-card__desc {
  color: #ffffff;
}

.teacher2-tool-card__subtitle {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: inherit;
  line-height: inherit;
}

.teacher2-tool-card__desc {
  margin: 0;
  color: #5a6062;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: color 0.2s ease;
}

.teacher2-ai-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  min-width: 0;
  gap: 18px;
}

.teacher2-ai-card {
  overflow: hidden;
  border: 1px solid rgba(174, 179, 181, 0.1);
  border-radius: 24px;
  background: #ffffff;
  cursor: pointer;
  transition: box-shadow 0.2s ease;
}

.teacher2-ai-card:hover {
  box-shadow: 0 20px 40px rgba(46, 51, 53, 0.08);
}

.teacher2-ai-card__cover {
  position: relative;
  height: clamp(224px, 14vw, 248px);
  overflow: hidden;
}

.teacher2-ai-card__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.teacher2-ai-card:hover .teacher2-ai-card__image {
  transform: scale(1.1);
}

.teacher2-ai-card__overlay {
  position: absolute;
  inset: 0;
}

.teacher2-ai-card__body {
  padding: clamp(20px, 1.5vw, 24px);
}

.teacher2-ai-card__title {
  margin: 0;
  font-size: clamp(20px, 1.35vw, 22px);
  font-weight: 500;
  text-align: center;
}

@media (max-width: 1700px) {
  .student-home-shell {
    padding-top: 24px;
    padding-bottom: 42px;
  }

  .student-home-header__inner {
    height: 80px;
  }

  .student-home-hero {
    grid-template-columns: minmax(0, 1fr) 250px;
    min-height: 220px;
    padding: 28px 30px;
  }

  .student-home-hero__title {
    font-size: 26px;
  }

  .student-home-hero__section-title {
    font-size: 26px;
  }

  .student-home-hero__image {
    max-width: 208px;
  }

  .student-shortcut-card {
    min-height: 152px;
    padding: 20px 16px;
  }

  .student-shortcut-card__title {
    font-size: 18px;
  }

  .student-shortcut-card__desc {
    font-size: 12px;
  }

  .teacher2-tool-card {
    min-height: 122px;
    height: 122px;
    padding: 16px 18px;
    gap: 16px;
  }

  .teacher2-tool-card__media,
  .teacher2-tool-card__logo {
    width: 72px;
    height: 72px;
  }

  .teacher2-tool-card__title {
    font-size: 16px;
  }

  .teacher2-tool-card__desc {
    font-size: 11px;
  }

}

@media (max-width: 1500px) {
  .student-home-page {
    --student-home-side-padding: 36px;
  }

  .student-home-shell {
    padding-top: 20px;
    padding-bottom: 34px;
  }

  .student-home-header__inner {
    height: 72px;
  }

  .student-home-logo img {
    width: 164px;
    height: 28px;
  }

  .student-home-actions {
    gap: 12px;
  }

  .student-lang-trigger {
    min-height: 36px;
    padding: 0 12px;
    font-size: 12px;
  }

  .student-user-meta__welcome {
    font-size: 13px;
  }

  .student-user-meta__name {
    font-size: 18px;
  }

  .student-user-avatar {
    width: 42px;
    height: 42px;
  }

  .student-home-main {
    gap: 28px;
  }

  .student-home-hero {
    grid-template-columns: minmax(0, 1fr) 220px;
    min-height: 198px;
    padding: 24px 26px;
    border-radius: 18px;
  }

  .student-home-hero__title {
    font-size: 23px;
  }

  .student-home-hero__section-title {
    margin-top: 10px;
    font-size: 23px;
  }

  .student-home-hero__desc {
    max-width: 460px;
    margin-top: 10px;
    font-size: 13px;
  }

  .student-home-hero__stats {
    gap: 12px;
    padding-top: 18px;
  }

  .student-home-hero-stat {
    min-height: 82px;
    padding: 16px 16px;
    border-radius: 16px;
  }

  .student-home-hero-stat__value {
    font-size: 18px;
  }

  .student-home-hero-stat__value-note {
    font-size: 13px;
  }

  .student-home-hero__image {
    max-width: 176px;
  }

  .student-home-shortcuts,
  .teacher2-tool-grid,
  .teacher2-ai-grid {
    gap: 14px;
  }

  .student-shortcut-card {
    min-height: 136px;
    padding: 18px 14px;
    border-radius: 16px;
    gap: 14px;
  }

  .student-shortcut-card__icon-wrap {
    width: 78px;
    height: 78px;
  }

  .student-shortcut-card__title {
    font-size: 17px;
  }

  .student-shortcut-card__desc {
    font-size: 11px;
  }

  .teacher2-tool-card {
    min-height: 112px;
    height: 112px;
    padding: 14px 16px;
    border-radius: 18px;
    gap: 14px;
  }

  .teacher2-tool-card__media,
  .teacher2-tool-card__logo {
    width: 64px;
    height: 64px;
  }

  .teacher2-tool-card__title {
    font-size: 15px;
  }

  .teacher2-tool-card__desc {
    font-size: 11px;
  }

}

@media (max-width: 1199px) {
  .student-home-shell {
    min-width: 1280px;
  }
}

@media (max-width: 768px) {
  .model-select-body,
  .modal-body,
  .modal-footer {
    padding-left: 20px;
    padding-right: 20px;
  }

  .model-select-section-head {
    flex-direction: column;
    align-items: stretch;
  }

  .model-select-create-btn,
  .btn-confirm,
  .btn-cancel {
    width: 100%;
  }

  .modal-footer {
    flex-direction: column-reverse;
  }

  .model-card-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }

  .model-card-cover {
    height: 82px;
  }
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2200;
}

.modal-content {
  width: 480px;
  max-width: 90vw;
  overflow: hidden;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  animation: modalFadeIn 0.3s ease;
}

.model-select-modal {
  width: 620px;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: linear-gradient(135deg, #005bc2, #3d82ef);
  color: #ffffff;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
}

.close-btn {
  display: flex;
  padding: 4px;
  border: none;
  background: transparent;
  color: #ffffff;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.2s ease;
}

.close-btn:hover {
  opacity: 1;
}

.modal-body {
  padding: 40px 48px;
}

.model-select-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 28px 32px;
}

.model-select-section {
  border: 1px solid #dbe6f5;
  border-radius: 14px;
  padding: 18px 20px;
  background: linear-gradient(180deg, #fdfefe 0%, #f5f9ff 100%);
}

.model-select-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.model-select-section-head--stack {
  flex-direction: column;
  align-items: stretch;
}

.model-select-section-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.model-select-section-title {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
}

.model-select-section-desc {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.6;
  color: #7d8fad;
}

.model-select-count {
  min-width: 24px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  background: #e9f2ff;
  color: #005bc2;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.model-select-create-btn {
  width: auto;
  min-width: 120px;
  padding: 0 20px;
  flex-shrink: 0;
}

.model-card-grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 14px;
  max-height: 280px;
  overflow-y: auto;
}

.model-card {
  position: relative;
  overflow: hidden;
  border: 1px solid #dbe6f5;
  border-radius: 14px;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.model-card:hover {
  transform: translateY(-2px);
  border-color: #005bc2;
  box-shadow: 0 12px 22px rgba(61, 130, 239, 0.14);
}

.model-card-delete {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  min-width: 52px;
  height: 28px;
  border: none;
  border-radius: 999px;
  background: rgba(255, 77, 79, 0.92);
  color: #ffffff;
  font-size: 12px;
  line-height: 28px;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transform: translateY(-4px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.model-card:hover .model-card-delete {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.model-card-delete:hover {
  background: #ff4d4f;
}

.model-card-cover {
  height: 96px;
  background: #f3f3f3;
}

.model-card-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.student-user-name {
  max-width: 120px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1;
  color: #40566f;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.model-card-body {
  padding: 10px 12px 12px;
}

.model-card-name {
  font-size: 13px;
  font-weight: 600;
  color: #333333;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.model-card-time {
  margin-top: 6px;
  font-size: 11px;
  color: #999999;
}

.model-list-empty {
  margin-top: 16px;
  border: 1px dashed #e5d3b6;
  border-radius: 12px;
  padding: 24px 16px;
  text-align: center;
  font-size: 13px;
  color: #999999;
  background: rgba(255, 255, 255, 0.7);
}

.form-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.form-label {
  width: 40px;
  flex-shrink: 0;
  font-size: 14px;
  color: #333333;
}

.form-input {
  flex: 1;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.form-input:focus {
  border-color: #005bc2;
}

.modal-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 20px 48px 40px;
}

.modal-footer--single {
  padding-top: 0;
}

.btn-confirm {
  width: 120px;
  height: 40px;
  border: none;
  border-radius: 4px;
  background: linear-gradient(135deg, #005bc2, #3d82ef);
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-confirm:hover {
  background: linear-gradient(135deg, #0a66cf, #4a8eff);
}

.btn-cancel {
  width: 120px;
  height: 40px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  background: #ffffff;
  color: #666666;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-cancel:hover {
  border-color: #999999;
  color: #333333;
}

.iframe-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2100;
}

.iframe-modal-container {
  width: 95vw;
  height: 90vh;
  max-width: 1400px;
  background: #ffffff;
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
}

.iframe-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: #ffffff;
}

.iframe-modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #333333;
}

.iframe-close-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #666666;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.iframe-close-btn:hover {
  background: #f5f5f5;
  color: #333333;
}

.iframe-modal-body {
  flex: 1;
  position: relative;
}

.tool-iframe {
  width: 100%;
  height: 100%;
  border: none;
}

.tool-iframe.hidden {
  visibility: hidden;
}

.iframe-loading {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.96);
  z-index: 2;
}

.loading-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid #f3f3f3;
  border-top-color: #005bc2;
  border-radius: 50%;
  animation: tool-iframe-spin 0.8s linear infinite;
}

.loading-text {
  font-size: 14px;
  color: #666666;
}

.dropdown-enter-active {
  transition: all 0.2s ease-out;
}

.dropdown-leave-active {
  transition: all 0.15s ease-in;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 上课通知弹窗样式 */
.class-notification-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.class-notification-modal {
  background: white;
  border-radius: 20px;
  padding: 40px 50px;
  text-align: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.notification-icon {
  margin-bottom: 20px;
  animation: ring 0.5s ease-in-out infinite alternate;
}

@keyframes ring {
  from {
    transform: rotate(-10deg);
  }
  to {
    transform: rotate(10deg);
  }
}

@keyframes tool-iframe-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.notification-title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 10px;
}

.notification-desc {
  font-size: 16px;
  color: #666;
  margin-bottom: 30px;
}

.notification-actions {
  display: flex;
  gap: 20px;
  justify-content: center;
}

.btn-later {
  padding: 12px 30px;
  border: 1px solid #ddd;
  border-radius: 25px;
  background: white;
  color: #666;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-later:hover {
  background: #f5f5f5;
}

.btn-enter {
  padding: 12px 30px;
  border: none;
  border-radius: 25px;
  background: linear-gradient(135deg, #005bc2, #3d82ef);
  color: white;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 15px rgba(61, 130, 239, 0.32);
}

.btn-enter:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 153, 0, 0.5);
}
</style>
