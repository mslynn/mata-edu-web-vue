<template>
  <div
    ref="pageRef"
    class="prepare-page"
    :style="{ '--prepare-shell-width': prepareShellWidth }"
  >
    <div class="prepare-header">
      <div class="prepare-header__inner">
        <div class="header-left">
          <a href="javascript:;" class="back-link" @click="goBack">
            <svg
              class="back-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </a>
          <div class="prepare-breadcrumb">
            <button
              type="button"
              class="prepare-breadcrumb__link"
              @click="goToCourseDetail"
            >
              {{ courseInfo.name || t("course.courseResource") }}
            </button>
            <span class="prepare-breadcrumb__separator">/</span>
            <div class="chapter-dropdown" :class="{ open: dropdownOpen }">
              <button class="dropdown-trigger" @click.stop="dropdownOpen = !dropdownOpen">
                <span class="dropdown-text">{{ currentChapterName }}</span>
                <svg
                  class="dropdown-arrow"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              <Transition name="dropdown">
                <div v-if="dropdownOpen" class="dropdown-menu">
                  <div
                    v-for="chapter in chapterList"
                    :key="chapter.id"
                    class="dropdown-item"
                    :class="{ active: chapter.id === currentChapterId }"
                    @click="selectChapter(chapter)"
                  >
                    {{ chapter.name }}
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>

        <div class="header-right">
          <button class="btn-white" @click="handleFinish">
            {{ t("prepare.exitPrepare") }}
          </button>
        </div>
      </div>
    </div>

    <div class="prepare-body">
      <div class="prepare-layout">
        <main class="preview-panel">
          <div class="preview-panel__body">
            <template v-if="activeTab === 'resource'">
              <section v-if="currentChapterInfoCard" class="lesson-intro-card">
                <h2 class="lesson-intro-card__title">
                  {{ currentChapterInfoCard.title }}
                </h2>

                <div
                  v-if="currentChapterInfoMeta.length > 0"
                  class="lesson-intro-card__meta"
                >
                  <div
                    v-for="meta in currentChapterInfoMeta"
                    :key="`${meta.type}-${meta.value}`"
                    class="lesson-intro-card__meta-item"
                  >
                    <span class="lesson-intro-card__meta-icon" aria-hidden="true">
                      <svg
                        v-if="meta.type === 'duration'"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <circle cx="12" cy="12" r="9"></circle>
                        <path d="M12 7v5l3 2"></path>
                      </svg>
                      <svg
                        v-else-if="meta.type === 'difficulty'"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path d="M5 19V9"></path>
                        <path d="M10 19V5"></path>
                        <path d="M15 19v-8"></path>
                        <path d="M20 19v-4"></path>
                      </svg>
                      <svg
                        v-else
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                      >
                        <path
                          d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1z"
                        ></path>
                      </svg>
                    </span>
                    <span>{{ meta.value }}</span>
                  </div>
                </div>

                <p v-if="currentChapterInfoCard.intro" class="lesson-intro-card__desc">
                  {{ currentChapterInfoCard.intro }}
                </p>
              </section>

              <div v-if="lessonPlanLoading" class="preview-panel__empty">
                {{ t("common.loading") }}
              </div>
              <div v-else-if="lessonPlanHtml" class="lesson-plan-surface">
                <ShadowRichTextRenderer
                  class="lesson-plan-content"
                  :html="lessonPlanHtml"
                />
              </div>
              <div v-else class="preview-panel__empty">{{ t("common.noData") }}</div>
            </template>

            <template v-else>
              <div v-if="previewLoading" class="preview-panel__empty">
                {{ t("common.loading") }}
              </div>
              <div v-else-if="!selectedResource" class="preview-panel__empty">
                {{ t("prepare.selectResourceToPreview") }}
              </div>
              <div v-else-if="embeddedMcEditorVisible" class="embedded-editor-wrapper">
                <div class="embedded-editor-header">
                  <div class="embedded-editor-meta">
                    <span class="embedded-editor-title">{{
                      selectedResource.fileName || "MatataCode"
                    }}</span>
                    <span class="embedded-editor-desc">
                      {{
                        embeddedMcEditorHasExistingFile ? "编辑个人程序" : "新建个人程序"
                      }}
                    </span>
                  </div>
                  <button class="embedded-editor-close" @click="closePrepareMcEditor">
                    退出编辑
                  </button>
                </div>
                <div class="embedded-editor-body">
                  <div v-if="embeddedMcEditorLoading" class="embedded-editor-loading">
                    <div class="spinner"></div>
                    <span>{{ t("common.loading") }}</span>
                  </div>
                  <iframe
                    ref="prepareMcIframeRef"
                    :src="embeddedMcEditorUrl"
                    class="embedded-editor-iframe"
                    :class="{ hidden: embeddedMcEditorLoading }"
                    frameborder="0"
                    allowfullscreen
                    allow="camera; microphone; bluetooth; serial"
                    @load="onPrepareMcIframeLoad"
                  />
                </div>
              </div>
              <div v-else-if="embeddedAiEditorVisible" class="embedded-editor-wrapper">
                <div class="embedded-editor-header">
                  <div class="embedded-editor-meta">
                    <span class="embedded-editor-title">{{
                      selectedResource.fileName || "AI实践资源"
                    }}</span>
                    <span class="embedded-editor-desc">
                      {{
                        embeddedAiEditorHasExistingFile ? "编辑训练模型" : "新建训练模型"
                      }}
                    </span>
                  </div>
                  <button class="embedded-editor-close" @click="closePrepareAiEditor">
                    退出编辑
                  </button>
                </div>
                <div class="embedded-editor-body">
                  <div v-if="embeddedAiEditorLoading" class="embedded-editor-loading">
                    <div class="spinner"></div>
                    <span>{{ t("common.loading") }}</span>
                  </div>
                  <component
                    :is="currentPrepareAiWorkbenchComponent"
                    :key="`${
                      selectedResource?.resourceId || ''
                    }-${currentPrepareAiResourceType}`"
                    v-bind="currentPrepareAiWorkbenchProps"
                    v-else-if="currentPrepareAiWorkbenchComponent"
                    class="embedded-ai-workbench"
                  />
                  <iframe
                    v-else
                    ref="prepareAiIframeRef"
                    :src="embeddedAiEditorUrl"
                    class="embedded-editor-iframe"
                    :class="{ hidden: embeddedAiEditorLoading }"
                    frameborder="0"
                    allowfullscreen
                    allow="camera; microphone; bluetooth; serial"
                    @load="onPrepareAiIframeLoad"
                  />
                </div>
              </div>
              <div v-else-if="exercisePreviewData" class="exercise-preview-wrapper">
                <div class="exercise-preview-body">
                  <div
                    v-for="(question, index) in exercisePreviewData.questions || []"
                    :key="question.questionId || index"
                    class="exercise-preview-question"
                  >
                    <div class="exercise-preview-question-title">
                      {{ index + 1 }}. {{ question.questionName || "未命名题目" }}
                      <span class="exercise-preview-question-score"
                        >（{{ question.score || 0 }}分）</span
                      >
                    </div>

                    <div v-if="question.imageUrl" class="exercise-preview-image-wrap">
                      <img :src="question.imageUrl" class="exercise-preview-image" />
                    </div>

                    <div
                      v-if="
                        question.questionType === 'single' ||
                        question.questionType === 'multiple' ||
                        question.questionType === 'judge'
                      "
                      class="exercise-preview-options"
                    >
                      <div
                        v-for="(opt, optIdx) in question.options || []"
                        :key="opt.optionId || opt.tempId || optIdx"
                        class="exercise-preview-option"
                      >
                        <span class="exercise-preview-option-label"
                          >{{ opt.optionLabel }}.</span
                        >
                        <span class="exercise-preview-option-text">{{
                          opt.optionText
                        }}</span>
                      </div>
                    </div>

                    <div
                      v-else-if="question.questionType === 'blank'"
                      class="exercise-preview-answer-list"
                    >
                      <div
                        v-for="(ans, ansIdx) in question.answers || []"
                        :key="ansIdx"
                        class="exercise-preview-answer-item"
                      >
                        填空{{ ansIdx + 1 }}：{{ ans.blankText || "-" }}
                      </div>
                    </div>

                    <div
                      v-else-if="question.questionType === 'connect'"
                      class="exercise-preview-connect"
                    >
                      <div class="exercise-preview-connect-column">
                        <div
                          v-for="(opt, optIdx) in getPrepareExerciseSourceOptions(
                            question
                          )"
                          :key="opt.optionId || opt.tempId || optIdx"
                          class="exercise-preview-option"
                        >
                          <span class="exercise-preview-option-label">
                            {{ getPrepareExerciseConnectDisplayLabel(question, opt) }}.
                          </span>
                          <span class="exercise-preview-option-text">{{
                            opt.optionText
                          }}</span>
                        </div>
                      </div>
                      <div class="exercise-preview-connect-column">
                        <div
                          v-for="(opt, optIdx) in getPrepareExerciseTargetOptions(
                            question
                          )"
                          :key="opt.optionId || opt.tempId || optIdx"
                          class="exercise-preview-option"
                        >
                          <span class="exercise-preview-option-label">
                            {{ getPrepareExerciseConnectDisplayLabel(question, opt) }}.
                          </span>
                          <span class="exercise-preview-option-text">{{
                            opt.optionText
                          }}</span>
                        </div>
                      </div>
                    </div>

                    <div class="exercise-preview-actions">
                      <button
                        class="exercise-preview-analysis-btn"
                        @click="togglePrepareExerciseAnalysis(index)"
                      >
                        答案解析
                      </button>
                    </div>

                    <div
                      v-if="expandedExerciseAnalysis.includes(index)"
                      class="exercise-preview-analysis"
                    >
                      <div class="exercise-preview-analysis-title">
                        正确答案：{{ getPrepareExerciseCorrectAnswerText(question) }}
                      </div>
                      <div class="exercise-preview-analysis-text">
                        {{ question.analysis || "暂无解析" }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div v-else-if="selectedResource" class="preview-content">
                <div v-if="previewFileType === 'image'" class="image-preview-wrapper">
                  <img
                    :src="resolvePreviewResourceUrl(selectedResource)"
                    class="preview-image"
                  />
                </div>
                <div
                  v-else-if="previewFileType === 'video'"
                  class="video-preview-wrapper"
                >
                  <video
                    :src="resolvePreviewResourceUrl(selectedResource)"
                    controls
                    class="preview-video"
                    preload="metadata"
                  >
                    {{ t("prepare.browserNotSupportVideo") }}
                  </video>
                </div>
                <div
                  v-else-if="
                    ['word', 'ppt', 'pdf', 'excel'].includes(previewFileType) &&
                    previewUrl
                  "
                  class="doc-preview-wrapper"
                >
                  <iframe
                    :src="previewUrl"
                    class="doc-preview-iframe"
                    frameborder="0"
                    allowfullscreen
                  ></iframe>
                </div>
                <div v-else-if="previewFileType === 'ucd'" class="ucd-preview-wrapper">
                  <div class="ucd-preview-card">
                    <div class="ucd-icon">
                      <span>ucd</span>
                    </div>
                    <p class="ucd-filename">{{ selectedResource.fileName }}</p>
                    <div class="ucd-actions">
                      <button
                        class="ucd-btn ucd-btn-edit"
                        @click="editUcdFile(selectedResource)"
                      >
                        {{ t("common.edit") }}
                      </button>
                      <button
                        class="ucd-btn ucd-btn-download"
                        @click="downloadResource(selectedResource)"
                      >
                        {{ t("common.download") }}
                      </button>
                    </div>
                  </div>
                </div>
                <div
                  v-else-if="previewFileType === 'mc' || previewFileType === 'sb3'"
                  class="ucd-preview-wrapper"
                >
                  <div class="ucd-preview-card">
                    <div class="ucd-icon mc-icon">
                      <span>{{ previewFileType }}</span>
                    </div>
                    <p class="ucd-filename">{{ selectedResource.fileName }}</p>
                    <div class="ucd-actions">
                      <button
                        class="ucd-btn ucd-btn-edit"
                        @click="editMcFile(selectedResource)"
                      >
                        {{ t("common.edit") }}
                      </button>
                      <button
                        class="ucd-btn ucd-btn-download"
                        @click="downloadResource(selectedResource)"
                      >
                        {{ t("common.download") }}
                      </button>
                    </div>
                  </div>
                </div>
                <div v-else class="preview-unsupported">
                  <p>{{ t("prepare.previewNotSupported") }}</p>
                </div>
              </div>
            </template>
          </div>
        </main>
      </div>
    </div>

    <Transition name="drawer">
      <aside v-if="resourceDrawerVisible" class="resource-sidebar">
        <div class="resource-sidebar__inner">
          <div class="resource-sidebar__nav">
            <button
              v-for="tab in tabs"
              :key="tab.value"
              class="resource-nav-item"
              :class="{ active: activeTab === tab.value }"
              @click="activeTab = tab.value"
            >
              <span class="resource-nav-item__icon">
                <svg
                  v-if="tab.value === 'resource'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                  <path
                    d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
                  ></path>
                </svg>
                <svg
                  v-else-if="tab.value === 'task'"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                  ></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                </svg>
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              </span>
              <span class="resource-nav-item__label">{{ tab.label }}</span>
            </button>
          </div>

          <div class="resource-sidebar__panel">
            <div v-if="activeTab === 'personal'" class="resource-sidebar__toolbar">
              <button class="toolbar-btn" @click="openLinkPlatformModal">
                {{ t("prepare.linkPlatformResource") }}
              </button>
              <button
                class="toolbar-btn toolbar-btn--primary"
                @click="showUploadModal = true"
              >
                {{ t("prepare.uploadPersonalResource") }}
              </button>
            </div>

            <div class="resource-sidebar__body">
              <template v-if="activeResourceGroups.length > 0">
                <div
                  v-for="group in activeResourceGroups"
                  :key="group.resourceName"
                  class="resource-section"
                >
                  <button
                    class="section-header"
                    @click="toggleSection(group.resourceName)"
                  >
                    <svg
                      class="section-arrow"
                      :class="{ expanded: expandedSections[group.resourceName] }"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                    <span
                      >{{ group.resourceName }} ({{
                        group.resourceList?.length || 0
                      }})</span
                    >
                  </button>

                  <div
                    v-if="expandedSections[group.resourceName]"
                    class="section-content"
                  >
                    <div
                      v-for="item in group.resourceList"
                      :key="item.resourceId"
                      class="resource-item"
                      :class="{
                        active:
                          selectedResource?.resourceId === item.resourceId &&
                          activeTab !== 'resource',
                      }"
                      @click="handleResourceClick(item)"
                    >
                      <div class="item-info">
                        <span class="item-name" :title="item.fileName">{{
                          item.fileName
                        }}</span>
                      </div>
                      <button
                        class="item-download"
                        :class="{ 'is-disabled': !item.ossId }"
                        :disabled="!item.ossId"
                        @click.stop="downloadResource(item)"
                        :title="
                          item.ossId
                            ? t('common.download')
                            : t('prepare.noDownloadResource')
                        "
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="7 10 12 15 17 10"></polyline>
                          <line x1="12" y1="15" x2="12" y2="3"></line>
                        </svg>
                      </button>
                      <button
                        v-if="
                          activeTab === 'personal' &&
                          selectedResource?.resourceId === item.resourceId
                        "
                        class="item-delete"
                        @click.stop="deletePersonalResource(item)"
                        :title="t('common.delete')"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path
                            d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                          ></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </template>

              <div v-else class="resource-sidebar__empty">{{ t("common.noData") }}</div>
            </div>
          </div>
        </div>
      </aside>
    </Transition>

    <button
      class="resource-fab"
      @click="resourceDrawerVisible = !resourceDrawerVisible"
      :aria-pressed="resourceDrawerVisible"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path
          d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"
        ></path>
      </svg>
    </button>

    <UploadPersonalResourceModal
      v-model:visible="showUploadModal"
      :chapter-id="String(currentChapterId)"
      @uploaded="handleResourceUploaded"
    />

    <LinkPlatformResourceModal
      v-model:visible="showLinkModal"
      :chapter-id="String(currentChapterId)"
      :linked-exercise-ids="linkedExerciseIds"
      :linked-work-resources="linkedWorkResources"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";
import { cursorAdmin } from "~/composables/api/curosr";
import { aiAdmin } from "~/composables/api/ai";
import { taskmanagementcenterApi } from "~/composables/api/taskmanagement";
import { useIframeFileBridge } from "~/composables/useIframeFileBridge";
import ShadowRichTextRenderer from "~/components/ShadowRichTextRenderer.vue";
import AiFaceTaskWorkbench from "~/components/ai/AiFaceTaskWorkbench.vue";
import AiGraffitiTaskWorkbench from "~/components/ai/AiGraffitiTaskWorkbench.vue";
import AiHandwrittenTaskWorkbench from "~/components/ai/AiHandwrittenTaskWorkbench.vue";
import AiImageTaskWorkbench from "~/components/ai/AiImageTaskWorkbench.vue";
import AiQaTaskWorkbench from "~/components/ai/AiQaTaskWorkbench.vue";
import AiSongTaskWorkbench from "~/components/ai/AiSongTaskWorkbench.vue";
import AiStoryTaskWorkbench from "~/components/ai/AiStoryTaskWorkbench.vue";
import AiTtsTaskWorkbench from "~/components/ai/AiTtsTaskWorkbench.vue";
import ObjectRecognitionExperiencePage from "~/pages/system/ai/material/experience.vue";
import HandExperiencePage from "~/pages/system/opt/hand/experience.vue";
import PoseExperiencePage from "~/pages/system/opt/pose/experience.vue";
import AsrSpeechPage from "~/pages/system/opt/asr/speech.vue";
import TuringTestPage from "~/pages/system/opt/turing/test.vue";

definePageMeta({ layout: "blank" });

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const config = useRuntimeConfig();

const pageRef = ref<HTMLElement | null>(null);
const prepareLayoutWidth = ref(1360);

const {
  getCursorDetail,
  getChapterResourceList,
  deleteChapterResource,
  downloadOSS,
  uploadOSS,
  createChapterResource,
} = cursorAdmin();
const { ssoLogin, deleteOss, createAi, updateAi } = aiAdmin();
const { getDetailExercise } = taskmanagementcenterApi();
const {
  downloadFileFromOSS,
  postFileBufferToIframe,
  parseMessageData,
  getMessageType,
  pickMessagePayload,
  pickMessageFileName,
  isMessageFromIframe,
  toUploadFile,
  toWorkFile,
} = useIframeFileBridge();

interface ChapterItem {
  id: string;
  name: string;
  lessonPlan?: string;
  chapterTitle?: string;
  lessonIntro?: string;
  lessonDuration?: string;
  lessonDifficulty?: string;
}

interface ResourceItem {
  resourceId: number;
  chapterId: string;
  resourceType: number;
  resourceCategory: number;
  resourceName: string;
  ossId: string;
  fileName: string;
  modifyNum: number;
  updateStatus?: number | string | null;
  fileType?: string;
  fileTypeName?: string;
  resourceUrl?: string;
  taskUrl?: string;
  previewUrl?: string;
  resourceOssId?: string;
  url?: string;
  raw?: Record<string, any>;
}

interface ResourceGroup {
  resourceCategory: number | null;
  resourceName: string;
  resourceList: ResourceItem[];
}

const showUploadModal = ref(false);
const showLinkModal = ref(false);
const resourceDrawerVisible = ref(false);

const courseInfo = ref({
  name: "",
  id: "",
  courseStageLabels: "",
  courseLabels: "",
});
const chapterList = ref<ChapterItem[]>([]);
const currentChapterId = ref<string>("");
const dropdownOpen = ref(false);
const activeTab = ref<"resource" | "task" | "personal">("resource");
const selectedResource = ref<ResourceItem | null>(null);
const lessonPlanLoading = ref(false);
const lessonPlanHtml = ref("");
const previewLoading = ref(false);
const previewUrl = ref("");
const embeddedMcEditorVisible = ref(false);
const embeddedMcEditorLoading = ref(false);
const embeddedMcEditorUrl = ref("");
const embeddedMcEditorFile = ref<File | null>(null);
const prepareMcIframeRef = ref<HTMLIFrameElement | null>(null);
const savingPrepareMcResource = ref(false);
const currentPrepareMcResource = ref<ResourceItem | null>(null);
const embeddedMcEditorHasExistingFile = computed(() =>
  Boolean(currentPrepareMcResource.value?.resourceUrl)
);
const embeddedAiEditorVisible = ref(false);
const embeddedAiEditorLoading = ref(false);
const embeddedAiEditorUrl = ref("");
const embeddedAiEditorFile = ref<File | null>(null);
const prepareAiIframeRef = ref<HTMLIFrameElement | null>(null);
const savingPrepareAiResource = ref(false);
const currentPrepareAiResource = ref<ResourceItem | null>(null);
const embeddedAiEditorHasExistingFile = computed(() =>
  Boolean(currentPrepareAiResource.value?.resourceUrl)
);
const exercisePreviewData = ref<any | null>(null);
const expandedExerciseAnalysis = ref<number[]>([]);

const teachingResources = ref<ResourceGroup[]>([]);
const taskResources = ref<ResourceGroup[]>([]);
const personalResourceGroups = ref<ResourceGroup[]>([]);
const expandedSections = reactive<Record<string, boolean>>({});
const PREPARE_AI_TYPE_MAP: Record<string, { label: string; type: number }> = {
  image_cls: { label: "图像分类训练", type: 1 },
  gesture_cls: { label: "手势分类模型", type: 2 },
  audio_cls: { label: "语音分类模型", type: 3 },
  pose_cls: { label: "姿态分类模型", type: 4 },
};
const PREPARE_AI_WORKBENCH_COMPONENT_MAP: Record<string, any> = {
  ai_draw: AiImageTaskWorkbench,
  ai_qa: AiQaTaskWorkbench,
  intelligent_qa: AiQaTaskWorkbench,
  ai_story: AiStoryTaskWorkbench,
  ai_song: AiSongTaskWorkbench,
  face_rec: AiFaceTaskWorkbench,
  image_rec: ObjectRecognitionExperiencePage,
  handwritten_digit_rec: AiHandwrittenTaskWorkbench,
  doodle_rec: AiGraffitiTaskWorkbench,
  speech_synthesis: AiTtsTaskWorkbench,
  speech_transcription: AsrSpeechPage,
  pose_rec: PoseExperiencePage,
  gesture_rec: HandExperiencePage,
  emotion_rec_feedback: AiFaceTaskWorkbench,
  turing_test: TuringTestPage,
};
const PREPARE_AI_TYPE_ALIAS_MAP: Record<string, string> = {
  image: "image_cls",
  audio: "audio_cls",
  voice: "audio_cls",
  pose: "pose_cls",
  gesture: "gesture_cls",
  hand: "gesture_cls",
  face: "face_rec",
};

const getPrepareLayoutWidth = () => {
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

const syncPrepareLayoutWidth = () => {
  prepareLayoutWidth.value = getPrepareLayoutWidth();
};

const prepareShellWidth = computed(() => {
  if (prepareLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(prepareLayoutWidth.value))}px`;
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(prepareLayoutWidth.value * 0.9))
  )}px`;
});

const closeDropdown = (e: MouseEvent) => {
  const target = e.target as HTMLElement;
  if (!target.closest(".chapter-dropdown")) {
    dropdownOpen.value = false;
  }
};

const goBack = () => {
  router.back();
};

const goToCourseDetail = () => {
  router.push(`/system/course/${route.params.id}`);
};

type ResourceTabValue = "resource" | "task" | "personal";

const tabs = computed<
  Array<{ label: string; value: ResourceTabValue; resourceType: number }>
>(() => [
  { label: t("prepare.teachingResource"), value: "resource", resourceType: 1 },
  { label: t("prepare.learningTask"), value: "task", resourceType: 2 },
  { label: t("prepare.personalResource"), value: "personal", resourceType: 3 },
]);

const currentChapter = computed(() => {
  return (
    chapterList.value.find((chapter) => chapter.id === currentChapterId.value) || null
  );
});

const currentChapterName = computed(() => {
  return currentChapter.value?.name || t("prepare.selectChapter");
});

const currentChapterInfoCard = computed(() => {
  if (!currentChapter.value) return null;

  return {
    title: currentChapter.value.name || currentChapter.value.chapterTitle || "",
    intro: formatRichTextToPlainText(currentChapter.value.lessonIntro || ""),
  };
});

const currentChapterInfoMeta = computed<
  Array<{
    type: "duration" | "difficulty" | "stage" | "label";
    value: string;
  }>
>(() => {
  const meta: Array<{
    type: "duration" | "difficulty" | "stage" | "label";
    value: string;
  }> = [];

  const duration = String(currentChapter.value?.lessonDuration || "").trim();
  const difficulty = String(currentChapter.value?.lessonDifficulty || "").trim();
  const stage = String(courseInfo.value.courseStageLabels || "").trim();
  const labels = String(courseInfo.value.courseLabels || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (duration) {
    meta.push({ type: "duration", value: duration });
  }

  if (difficulty) {
    meta.push({ type: "difficulty", value: difficulty });
  }

  if (stage) {
    meta.push({ type: "stage", value: stage });
  }

  labels.forEach((label) => {
    meta.push({ type: "label", value: label });
  });

  return meta;
});

const activeResourceGroups = computed(() => {
  if (activeTab.value === "resource") return teachingResources.value;
  if (activeTab.value === "task") return taskResources.value;
  return personalResourceGroups.value;
});

const previewFileType = computed(() => {
  return resolveResourceFileType(selectedResource.value);
});

const firstNonEmptyString = (...values: unknown[]) => {
  for (const value of values) {
    const text = String(value || "").trim();
    if (text && text !== "undefined" && text !== "null") {
      return text;
    }
  }
  return "";
};

const inferPrepareAiTypeFromText = (item?: ResourceItem | null) => {
  const textSource = [item?.fileName, item?.resourceName, item?.fileTypeName]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    textSource.includes("ai画图") ||
    textSource.includes("智能生图") ||
    textSource.includes("ai智能生图")
  ) {
    return "ai_draw";
  }
  if (textSource.includes("ai问答") || textSource.includes("智能问答")) return "ai_qa";
  if (textSource.includes("ai讲故事") || textSource.includes("故事")) return "ai_story";
  if (textSource.includes("ai歌曲") || textSource.includes("歌曲创作")) return "ai_song";
  if (textSource.includes("人脸识别")) return "face_rec";
  if (textSource.includes("物品识别")) return "image_rec";
  if (textSource.includes("手写数字识别")) return "handwritten_digit_rec";
  if (textSource.includes("涂鸦识别")) return "doodle_rec";
  if (textSource.includes("语音合成")) return "speech_synthesis";
  if (textSource.includes("语音转写")) return "speech_transcription";
  if (textSource.includes("姿态识别")) return "pose_rec";
  if (textSource.includes("手势识别")) return "gesture_rec";
  if (textSource.includes("情绪识别")) return "emotion_rec_feedback";
  if (textSource.includes("图灵测试")) return "turing_test";
  if (textSource.includes("图像分类")) return "image_cls";
  if (textSource.includes("语音分类")) return "audio_cls";
  if (textSource.includes("姿态分类")) return "pose_cls";
  if (textSource.includes("手势分类")) return "gesture_cls";

  return "";
};

const getPrepareAiResourceType = (item?: ResourceItem | null) => {
  const rawFileType = String(item?.fileType || "")
    .trim()
    .toLowerCase();
  if (
    PREPARE_AI_TYPE_MAP[rawFileType] ||
    PREPARE_AI_WORKBENCH_COMPONENT_MAP[rawFileType]
  ) {
    return rawFileType;
  }

  const aliasType = PREPARE_AI_TYPE_ALIAS_MAP[rawFileType];
  if (aliasType) {
    return aliasType;
  }

  return inferPrepareAiTypeFromText(item);
};

const resolvePreviewResourceUrl = (item?: ResourceItem | null) => {
  if (!item) return "";
  return firstNonEmptyString(
    item.resourceUrl,
    item.taskUrl,
    item.previewUrl,
    item.url,
    item.raw?.resourceUrl,
    item.raw?.taskUrl,
    item.raw?.previewUrl,
    item.raw?.url
  );
};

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

const decodeBase64Utf8 = (value: string) => {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").replace(/\s+/g, "");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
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

const findLessonPlanHtml = (payload: unknown): string => {
  if (typeof payload === "string") {
    const content = payload.trim();
    if (!content) return "";
    if (/[<][a-z!/]/i.test(content) || content.includes("&nbsp;")) {
      return content;
    }
    return "";
  }

  if (Array.isArray(payload)) {
    for (const item of payload) {
      const html = findLessonPlanHtml(item);
      if (html) return html;
    }
    return "";
  }

  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const preferredKeys = [
      "html",
      "content",
      "lessonPlan",
      "value",
      "htmlContent",
      "richText",
    ];
    for (const key of preferredKeys) {
      const html = findLessonPlanHtml(record[key]);
      if (html) return html;
    }

    for (const value of Object.values(record)) {
      const html = findLessonPlanHtml(value);
      if (html) return html;
    }
  }

  return "";
};

const normalizeLessonPlanHtml = (content: string) => {
  const decoded = decodeHtmlEntities(content || "").trim();
  if (!decoded) return "";

  const blockMatch = decoded.match(/<!--\s*MATA_LESSON_BLOCK:([\s\S]+?)-->/);
  if (!blockMatch?.[1]) {
    return decoded;
  }

  try {
    const decodedPayload = decodeBase64Utf8(blockMatch[1].trim());
    if (/[<][a-z!/]/i.test(decodedPayload)) {
      return decodedPayload;
    }

    const parsed = JSON.parse(decodedPayload);
    const extractedHtml = findLessonPlanHtml(parsed);
    if (extractedHtml) {
      return extractedHtml;
    }

    return decoded.replace(/<!--\s*MATA_LESSON_BLOCK:[\s\S]+?-->/g, "").trim();
  } catch (error) {
    console.error("解析 lessonPlan 失败:", error);
    return decoded.replace(/<!--\s*MATA_LESSON_BLOCK:[\s\S]+?-->/g, "").trim();
  }
};

const renderLessonPlan = async () => {
  lessonPlanLoading.value = true;
  try {
    lessonPlanHtml.value = normalizeLessonPlanHtml(
      currentChapter.value?.lessonPlan || ""
    );
  } finally {
    lessonPlanLoading.value = false;
  }
};

const clearPreviewState = () => {
  closePrepareMcEditor();
  closePrepareAiEditor();
  previewLoading.value = false;
  previewUrl.value = "";
  selectedResource.value = null;
  exercisePreviewData.value = null;
  expandedExerciseAnalysis.value = [];
};

const getCurrentResourceType = () => {
  const currentTab = tabs.value.find((tab) => tab.value === activeTab.value);
  return currentTab?.resourceType || 1;
};

const loadCourseDetail = async () => {
  try {
    const data = await getCursorDetail(String(route.params.id));
    if (!data) return;

    courseInfo.value.name = data.courseName || "";
    courseInfo.value.id = String(route.params.id);
    courseInfo.value.courseStageLabels = String(data.courseStageLabels || "");
    courseInfo.value.courseLabels = String(data.courseLabels || "");
    chapterList.value = (data.chapterList || []).map((chapter: any, idx: number) => ({
      id: String(chapter.chapterId || idx + 1),
      name: chapter.chapterName || t("prepare.defaultChapter", { idx: idx + 1 }),
      lessonPlan: String(chapter.lessonPlan || ""),
      chapterTitle: String(chapter.chapterTitle || ""),
      lessonIntro: String(chapter.lessonIntro || ""),
      lessonDuration: String(chapter.lessonDuration || ""),
      lessonDifficulty: String(chapter.lessonDifficulty || ""),
    }));

    const routeChapterId = route.query.chapterId ? String(route.query.chapterId) : "";
    if (
      routeChapterId &&
      chapterList.value.some((chapter) => chapter.id === routeChapterId)
    ) {
      currentChapterId.value = routeChapterId;
    } else {
      currentChapterId.value = chapterList.value[0]?.id || "";
    }
  } catch (error) {
    console.error(t("prepare.loadCourseDetailFailed"), error);
  }
};

const loadChapterResources = async (chapterId: string, resourceType?: number) => {
  try {
    const type = resourceType ?? getCurrentResourceType();
    const data = await getChapterResourceList(chapterId, type);
    if (!data) return;

    if (type === 1) {
      teachingResources.value = data || [];
      teachingResources.value.forEach((group) => {
        if (expandedSections[group.resourceName] === undefined) {
          expandedSections[group.resourceName] = true;
        }
      });
    } else if (type === 2) {
      taskResources.value = data || [];
      taskResources.value.forEach((group) => {
        if (expandedSections[group.resourceName] === undefined) {
          expandedSections[group.resourceName] = true;
        }
      });
    } else if (type === 3) {
      personalResourceGroups.value = data || [];
      personalResourceGroups.value.forEach((group) => {
        if (expandedSections[group.resourceName] === undefined) {
          expandedSections[group.resourceName] = true;
        }
      });
    }
  } catch (error) {
    console.error(t("prepare.loadChapterResourceFailed"), error);
  }
};

const selectChapter = async (chapter: ChapterItem) => {
  currentChapterId.value = chapter.id;
  dropdownOpen.value = false;
  clearPreviewState();

  await Promise.allSettled([
    renderLessonPlan(),
    loadChapterResources(chapter.id, 1),
    loadChapterResources(chapter.id, 2),
    loadChapterResources(chapter.id, 3),
  ]);

  if (activeTab.value !== "resource") {
    autoSelectPreviewResource();
  }
};

const toggleSection = (name: string) => {
  expandedSections[name] = !expandedSections[name];
};

const getFileType = (fileName: string) => {
  const ext = fileName?.split(".").pop()?.toLowerCase() || "";
  const typeMap: Record<string, string> = {
    doc: "word",
    docx: "word",
    ppt: "ppt",
    pptx: "ppt",
    xls: "excel",
    xlsx: "excel",
    pdf: "pdf",
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    webp: "image",
    mp4: "video",
    mov: "video",
    webm: "video",
    avi: "video",
    ucd: "ucd",
    mc: "mc",
    sb3: "sb3",
  };
  return typeMap[ext] || "default";
};

const getResourceUrlFileType = (url?: string) => {
  if (!url) return "default";
  const cleanUrl = String(url).split("?")[0].split("#")[0];
  return getFileType(cleanUrl);
};

const normalizeProgramToolId = (value: unknown): "mc" | "sb3" | "" => {
  const normalizedValue = String(value || "")
    .trim()
    .toLowerCase();
  if (!normalizedValue) return "";
  if (normalizedValue.includes("nous") || normalizedValue.includes("sb3")) return "sb3";
  if (
    normalizedValue.includes("vincibot") ||
    normalizedValue.includes("vinci") ||
    normalizedValue.includes("mc") ||
    normalizedValue.includes("ucode4")
  ) {
    return "mc";
  }
  return "";
};

const resolveResourceFileType = (item?: ResourceItem | null) => {
  if (!item) return "default";

  if (isPrepareAiResource(item)) {
    return getPrepareAiResourceType(item) || "default";
  }

  const directToolType = normalizeProgramToolId(item.fileType);
  if (directToolType) {
    return directToolType;
  }

  const fileNameType = getFileType(item.fileName || "");
  if (fileNameType !== "default") {
    return fileNameType;
  }

  const resourceUrlType = getResourceUrlFileType(resolvePreviewResourceUrl(item));
  if (resourceUrlType !== "default") {
    return resourceUrlType;
  }

  const rawFileType = String(item.fileType || "")
    .trim()
    .toLowerCase();
  if (rawFileType) {
    return getFileType(rawFileType) !== "default"
      ? getFileType(rawFileType)
      : rawFileType;
  }

  const rawFileTypeName = String(item.fileTypeName || "")
    .trim()
    .toLowerCase();
  const nameSource = `${String(item.fileName || "")} ${String(
    item.resourceName || ""
  )}`.toLowerCase();
  if (rawFileTypeName.includes("word") || rawFileTypeName.includes("doc")) return "word";
  if (rawFileTypeName.includes("ppt")) return "ppt";
  if (rawFileTypeName.includes("excel") || rawFileTypeName.includes("xls"))
    return "excel";
  if (rawFileTypeName.includes("pdf")) return "pdf";
  if (
    rawFileTypeName.includes("image") ||
    rawFileTypeName.includes("png") ||
    rawFileTypeName.includes("jpg") ||
    rawFileTypeName.includes("图片")
  )
    return "image";
  if (
    rawFileTypeName.includes("video") ||
    rawFileTypeName.includes("mp4") ||
    rawFileTypeName.includes("视频")
  )
    return "video";
  if (rawFileTypeName.includes("mc")) return "mc";
  if (rawFileTypeName.includes("sb3")) return "sb3";
  if (rawFileTypeName.includes("ucd")) return "ucd";
  if (nameSource.includes(".mc") || nameSource.includes("vincibot")) return "mc";
  if (nameSource.includes(".sb3") || nameSource.includes("nous")) return "sb3";
  if (nameSource.includes(".ucd")) return "ucd";
  if (nameSource.includes(".pdf")) return "pdf";
  if (nameSource.includes(".ppt") || nameSource.includes(".pptx")) return "ppt";
  if (nameSource.includes(".doc") || nameSource.includes(".docx")) return "word";
  if (nameSource.includes(".xls") || nameSource.includes(".xlsx")) return "excel";
  if (
    nameSource.includes(".png") ||
    nameSource.includes(".jpg") ||
    nameSource.includes(".jpeg") ||
    nameSource.includes(".gif") ||
    nameSource.includes(".webp")
  )
    return "image";
  if (
    nameSource.includes(".mp4") ||
    nameSource.includes(".mov") ||
    nameSource.includes(".webm") ||
    nameSource.includes(".avi")
  )
    return "video";

  return "default";
};

const base64Encode = (str: string) => {
  return btoa(
    encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(parseInt(p1, 16))
    )
  );
};

const getPptPreviewUrl = (url: string) => {
  const previewBaseUrl =
    (config.public.previewBaseUrl as string)?.trim() ||
    "https://edu-view.matatastudio.com";
  return `${previewBaseUrl}/onlinePreview?url=${encodeURIComponent(base64Encode(url))}`;
};

const isPrepareAiResource = (item?: ResourceItem | null) => {
  return Boolean(getPrepareAiResourceType(item));
};

const isPrepareExerciseResource = (item?: ResourceItem | null) => {
  return [6, 11].includes(Number(item?.resourceCategory));
};

const getPrepareExerciseId = (item?: ResourceItem | null) => {
  return String(
    (item as any)?.exerciseId || item?.resourceId || (item as any)?.id || ""
  ).trim();
};

const getPrepareExerciseOptionKeyCandidates = (opt: any): string[] => {
  return [opt?.tempId, opt?.optionId, opt?.id]
    .filter(Boolean)
    .map((id: any) => String(id));
};

const sortPrepareExerciseOptionsBySequence = (options: any[]) => {
  return [...(options || [])].sort(
    (a: any, b: any) => Number(a?.sequence ?? 0) - Number(b?.sequence ?? 0)
  );
};

const getPrepareExerciseSourceOptions = (question: any) => {
  return sortPrepareExerciseOptionsBySequence(
    (question.options || []).filter((opt: any) => opt.groupType === "source")
  );
};

const getPrepareExerciseTargetOptions = (question: any) => {
  return sortPrepareExerciseOptionsBySequence(
    (question.options || []).filter((opt: any) => opt.groupType === "target")
  );
};

const getPrepareExerciseOptionIndex = (list: any[], opt: any) => {
  const optIds = getPrepareExerciseOptionKeyCandidates(opt);
  return list.findIndex((item: any) => {
    const itemIds = getPrepareExerciseOptionKeyCandidates(item);
    return itemIds.some((id: string) => optIds.includes(id));
  });
};

const toLowerAlphabetLabel = (index: number) => {
  if (index < 0) return "";
  let n = index + 1;
  let result = "";
  while (n > 0) {
    n -= 1;
    result = String.fromCharCode(97 + (n % 26)) + result;
    n = Math.floor(n / 26);
  }
  return result;
};

const getPrepareExerciseConnectDisplayLabel = (question: any, opt: any) => {
  const groupType = String(opt?.groupType || "").toLowerCase();
  if (groupType === "source") {
    const index = getPrepareExerciseOptionIndex(
      getPrepareExerciseSourceOptions(question),
      opt
    );
    return index >= 0 ? String(index + 1) : String(opt?.optionLabel || "");
  }
  if (groupType === "target") {
    const index = getPrepareExerciseOptionIndex(
      getPrepareExerciseTargetOptions(question),
      opt
    );
    return index >= 0 ? toLowerAlphabetLabel(index) : String(opt?.optionLabel || "");
  }
  return String(opt?.optionLabel || "");
};

const getPrepareExerciseOptionLabel = (question: any, optionTempId: string) => {
  const optionId = String(optionTempId || "");
  const matchedOption = (question.options || []).find((opt: any) =>
    getPrepareExerciseOptionKeyCandidates(opt).includes(optionId)
  );
  return matchedOption ? String(matchedOption.optionLabel || "") : optionId;
};

const getPrepareExerciseCorrectAnswerText = (question: any) => {
  if (question.questionType === "blank") {
    return (
      (question.answers || [])
        .map((ans: any) => ans.blankText)
        .filter(Boolean)
        .join("；") || "-"
    );
  }
  if (question.questionType === "connect") {
    return (
      (question.answers || [])
        .map(
          (ans: any) =>
            `${getPrepareExerciseOptionLabel(
              question,
              ans.optionTempId
            )}→${getPrepareExerciseOptionLabel(question, ans.matchOptionTempId)}`
        )
        .join("，") || "-"
    );
  }
  const correctTempIds = (question.answers || []).map((ans: any) =>
    String(ans.optionTempId || "")
  );
  const correctLabels = (question.options || [])
    .filter((opt: any) =>
      getPrepareExerciseOptionKeyCandidates(opt).some((id) => correctTempIds.includes(id))
    )
    .map((opt: any) => String(opt.optionLabel || ""));
  return correctLabels.join("、") || "-";
};

const loadPrepareExerciseDetail = async (item: ResourceItem) => {
  const exerciseId = getPrepareExerciseId(item);
  if (!exerciseId) {
    exercisePreviewData.value = null;
    return;
  }

  expandedExerciseAnalysis.value = [];
  exercisePreviewData.value = await getDetailExercise(exerciseId);
};

const togglePrepareExerciseAnalysis = (index: number) => {
  const currentIndex = expandedExerciseAnalysis.value.indexOf(index);
  if (currentIndex > -1) {
    expandedExerciseAnalysis.value.splice(currentIndex, 1);
    return;
  }
  expandedExerciseAnalysis.value.push(index);
};

const editUcdFile = (item: ResourceItem) => {
  ElMessage.info(`${item.fileName || "UCD"} 暂不支持在线编辑`);
};

const getPrepareProgramToolId = (item: ResourceItem): "vincibot" | "nous" => {
  return /\.sb3$/i.test(item.fileName) ? "nous" : "vincibot";
};

const getPrepareProgramReceiveMessageType = (item: ResourceItem) => {
  return /\.sb3$/i.test(item.fileName) ? "receive-works-sb3" : "receive-works-mc";
};

const getPrepareProgramFileName = (item: ResourceItem) => {
  if (/\.[^.]+$/i.test(item.fileName || "")) return item.fileName;
  return `${item.fileName || "project"}.${
    getPrepareProgramToolId(item) === "nous" ? "sb3" : "mc"
  }`;
};

const buildPrepareToolIframeUrl = async (toolId: "vincibot" | "nous") => {
  const baseUrl =
    toolId === "nous"
      ? String(config.public.nousCreateUrl || "").trim()
      : String(config.public.vincibotCreateUrl || "").trim();
  if (!baseUrl) {
    throw new Error("当前未配置编程平台地址");
  }

  const ssoData = await ssoLogin();
  const accessToken =
    (typeof ssoData === "string" ? ssoData : "") ||
    (ssoData as any)?.accessToken ||
    (ssoData as any)?.token ||
    (ssoData as any)?.access_token ||
    "";
  if (!accessToken) {
    throw new Error("获取编程平台Token失败");
  }

  const lang = toolId === "vincibot" ? "zh-CN" : "zh";
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}token=${encodeURIComponent(
    accessToken
  )}&lang=${lang}&ch=aiedu`;
};

const downloadPrepareProgramFile = async (item: ResourceItem) => {
  if (item.ossId) {
    return downloadFileFromOSS(
      item.ossId,
      getPrepareProgramFileName(item),
      "application/octet-stream"
    );
  }
  if (item.resourceUrl) {
    const response = await fetch(item.resourceUrl);
    if (!response.ok) {
      throw new Error(`下载程序文件失败: ${response.status}`);
    }
    const blob = await response.blob();
    return new File([blob], getPrepareProgramFileName(item), {
      type: blob.type || "application/octet-stream",
      lastModified: Date.now(),
    });
  }
  return null;
};

const closePrepareMcEditor = () => {
  embeddedMcEditorVisible.value = false;
  embeddedMcEditorLoading.value = false;
  embeddedMcEditorUrl.value = "";
  embeddedMcEditorFile.value = null;
  currentPrepareMcResource.value = null;
  savingPrepareMcResource.value = false;
};

const buildPrepareAiIframeUrl = async (
  fileType: string,
  projectName: string,
  optId = ""
) => {
  const toolConfig = PREPARE_AI_TYPE_MAP[fileType];
  if (!toolConfig) {
    throw new Error("当前资源类型不支持训练模型编辑");
  }

  const ssoData = await ssoLogin();
  const accessToken =
    (typeof ssoData === "string" ? ssoData : "") ||
    (ssoData as any)?.accessToken ||
    (ssoData as any)?.token ||
    (ssoData as any)?.access_token ||
    "";
  if (!accessToken) {
    throw new Error("获取AI工具Token失败");
  }

  return `https://pre.matatalab.com/?token=${encodeURIComponent(accessToken)}&type=${
    toolConfig.type
  }&projectName=${encodeURIComponent(projectName)}&lang=zh&ch=aiedu&type2=opt${
    optId ? `&optId=${encodeURIComponent(optId)}` : ""
  }`;
};

const downloadPrepareAiFile = async (item: ResourceItem) => {
  if (item.ossId) {
    return downloadFileFromOSS(
      String(item.ossId),
      `${item.fileName || "project"}.zip`,
      "application/zip"
    );
  }
  if (item.resourceUrl) {
    const response = await fetch(item.resourceUrl);
    if (!response.ok) {
      throw new Error(`下载AI模型文件失败: ${response.status}`);
    }
    const blob = await response.blob();
    return new File([blob], `${item.fileName || "project"}.zip`, {
      type: blob.type || "application/zip",
      lastModified: Date.now(),
    });
  }
  return null;
};

const closePrepareAiEditor = () => {
  embeddedAiEditorVisible.value = false;
  embeddedAiEditorLoading.value = false;
  embeddedAiEditorUrl.value = "";
  embeddedAiEditorFile.value = null;
  currentPrepareAiResource.value = null;
  savingPrepareAiResource.value = false;
};

const currentPrepareAiResourceType = computed(() =>
  getPrepareAiResourceType(currentPrepareAiResource.value)
);
const currentPrepareAiWorkbenchComponent = computed(
  () => PREPARE_AI_WORKBENCH_COMPONENT_MAP[currentPrepareAiResourceType.value] || null
);
const currentPrepareAiWorkbenchProps = computed(() => {
  if (
    [
      "ai_draw",
      "ai_qa",
      "intelligent_qa",
      "turing_test",
      "speech_transcription",
    ].includes(currentPrepareAiResourceType.value)
  ) {
    return {
      embedded: true,
    };
  }

  if (currentPrepareAiResourceType.value === "gesture_rec") {
    return {
      embedded: true,
    };
  }

  return {};
});

const openPrepareAiEditor = async (item: ResourceItem) => {
  const fileType = getPrepareAiResourceType(item);
  if (!fileType) {
    ElMessage.warning("当前资源类型暂不支持预览");
    return;
  }

  try {
    currentPrepareAiResource.value = item;
    embeddedAiEditorVisible.value = true;
    embeddedAiEditorLoading.value = true;
    embeddedAiEditorUrl.value = "";
    embeddedAiEditorFile.value = null;

    if (PREPARE_AI_WORKBENCH_COMPONENT_MAP[fileType]) {
      embeddedAiEditorLoading.value = false;
      return;
    }

    if (!PREPARE_AI_TYPE_MAP[fileType]) {
      throw new Error("当前资源类型暂不支持预览");
    }

    if (item.resourceUrl) {
      embeddedAiEditorFile.value = await downloadPrepareAiFile(item);
    }

    embeddedAiEditorUrl.value = await buildPrepareAiIframeUrl(
      fileType,
      item.fileName || PREPARE_AI_TYPE_MAP[fileType].label,
      item.resourceUrl ? String(item.resourceId || "") : ""
    );
  } catch (error) {
    console.error("打开 AI 训练模型编辑器失败", error);
    closePrepareAiEditor();
    ElMessage.error(
      error instanceof Error ? error.message : "打开 AI 训练模型编辑器失败"
    );
  }
};

const editMcFile = async (item: ResourceItem) => {
  try {
    currentPrepareMcResource.value = item;
    embeddedMcEditorVisible.value = true;
    embeddedMcEditorLoading.value = true;
    embeddedMcEditorUrl.value = "";
    embeddedMcEditorFile.value = null;

    if (item.resourceUrl) {
      embeddedMcEditorFile.value = await downloadPrepareProgramFile(item);
    }

    embeddedMcEditorUrl.value = await buildPrepareToolIframeUrl(
      getPrepareProgramToolId(item)
    );
  } catch (error) {
    console.error("打开 MC 编辑器失败", error);
    closePrepareMcEditor();
    ElMessage.error(error instanceof Error ? error.message : "打开 MC 编辑器失败");
  }
};

const findPersonalResourceItem = (matcher: (item: ResourceItem) => boolean) => {
  for (const group of personalResourceGroups.value) {
    const matchedItem = (group.resourceList || []).find(matcher);
    if (matchedItem) return matchedItem;
  }
  return null;
};

const handlePrepareMcSaveSuccess = async (file: File, projectName?: string) => {
  if (!currentChapterId.value) {
    throw new Error("缺少章节ID");
  }

  const uploadResult = await uploadOSS(file);
  if (!uploadResult?.ossId) {
    throw new Error("上传程序文件失败");
  }

  const fileExt = /\.sb3$/i.test(file.name) ? ".sb3" : ".mc";
  const baseName =
    (typeof projectName === "string" && projectName.trim()) ||
    file.name.replace(/\.[^.]+$/, "");
  const nextFileName = /\.[^.]+$/i.test(baseName) ? baseName : `${baseName}${fileExt}`;
  const previousResource = currentPrepareMcResource.value;
  const isEditMode = Boolean(previousResource?.resourceUrl);
  const shouldReplacePrevious = Boolean(previousResource?.resourceId);

  await createChapterResource({
    chapterId: currentChapterId.value,
    resourceType: 3,
    ossId: String(uploadResult.ossId),
    fileName: nextFileName,
  });

  if (shouldReplacePrevious && previousResource?.resourceId) {
    try {
      await deleteChapterResource(String(previousResource.resourceId));
    } catch (error) {
      console.warn("删除旧章节资源失败，已保留新资源:", error);
    }
    if (previousResource.ossId) {
      try {
        await deleteOss(String(previousResource.ossId));
      } catch (error) {
        console.warn("删除旧 OSS 文件失败，已保留新文件:", error);
      }
    }
  }

  await loadChapterResources(currentChapterId.value, 3);
  const nextResource =
    findPersonalResourceItem(
      (resource) => String(resource.ossId || "") === String(uploadResult.ossId || "")
    ) || findPersonalResourceItem((resource) => resource.fileName === nextFileName);

  closePrepareMcEditor();
  selectedResource.value = nextResource || null;
  previewLoading.value = false;
  ElMessage.success(isEditMode ? "编辑成功" : "创建成功");
};

const onPrepareMcIframeLoad = async () => {
  embeddedMcEditorLoading.value = false;
  if (
    !embeddedMcEditorFile.value ||
    !embeddedMcEditorUrl.value ||
    !currentPrepareMcResource.value
  )
    return;

  window.setTimeout(async () => {
    await postFileBufferToIframe({
      file: embeddedMcEditorFile.value,
      iframeUrl: embeddedMcEditorUrl.value,
      iframeWindow: prepareMcIframeRef.value?.contentWindow,
      type: getPrepareProgramReceiveMessageType(
        currentPrepareMcResource.value as ResourceItem
      ),
    });
  }, 300);
};

const onPrepareAiIframeLoad = async () => {
  embeddedAiEditorLoading.value = false;
  if (
    !embeddedAiEditorFile.value ||
    !embeddedAiEditorUrl.value ||
    !currentPrepareAiResource.value?.resourceUrl
  ) {
    return;
  }

  window.setTimeout(async () => {
    await postFileBufferToIframe({
      file: embeddedAiEditorFile.value,
      iframeUrl: embeddedAiEditorUrl.value,
      iframeWindow: prepareAiIframeRef.value?.contentWindow,
      type: "receive-tm-zip",
      additionalData: {
        optId: String(currentPrepareAiResource.value?.resourceId || ""),
      },
    });
  }, 300);
};

const handlePrepareMcIframeMessage = async (event: MessageEvent) => {
  if (
    !embeddedMcEditorVisible.value ||
    !isMessageFromIframe({
      event,
      iframeWindow: prepareMcIframeRef.value?.contentWindow,
      iframeUrl: embeddedMcEditorUrl.value,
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
    closePrepareMcEditor();
    return;
  }

  if (messageType !== "send-works-mc" && messageType !== "send-works-sb3") {
    return;
  }

  if (savingPrepareMcResource.value) {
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

  const workFile = toWorkFile(
    workFilePayload,
    pickMessageFileName(messageData),
    messageType === "send-works-mc" ? ".mc" : ".sb3"
  );

  if (!workFile) {
    ElMessage.error("当前程序文件格式不正确");
    return;
  }

  savingPrepareMcResource.value = true;
  try {
    await handlePrepareMcSaveSuccess(
      workFile,
      typeof messageData?.projectName === "string" ? messageData.projectName : ""
    );
  } catch (error) {
    console.error("保存 MC 资源失败", error);
    ElMessage.error(error instanceof Error ? error.message : "保存 MC 资源失败");
  } finally {
    savingPrepareMcResource.value = false;
  }
};

const handlePrepareAiSaveSuccess = async (file: File, projectName?: string) => {
  const resource = currentPrepareAiResource.value;
  if (!resource) {
    throw new Error("缺少当前 AI 资源");
  }

  const uploadResult = await uploadOSS(file);
  const ossId = uploadResult?.ossId;
  const userId = (() => {
    try {
      const rawUserInfo = localStorage.getItem("user_info");
      if (!rawUserInfo) return "";
      const userInfo = JSON.parse(rawUserInfo);
      return userInfo?.user_id || userInfo?.userId || userInfo?.id || "";
    } catch {
      return "";
    }
  })();
  const optType = getPrepareAiResourceType(resource);
  const optName =
    (typeof projectName === "string" && projectName.trim()) ||
    resource.fileName ||
    PREPARE_AI_TYPE_MAP[optType]?.label ||
    "训练模型";

  if (!ossId || !userId || !optType) {
    throw new Error("AI 模型保存参数不完整");
  }

  if (resource.resourceUrl) {
    await updateAi({
      optId: String(resource.resourceId),
      optName,
      optType,
      userId,
      ossId,
    });
  } else {
    await createAi({
      optName,
      optType,
      userId,
      ossId,
    });
  }

  await loadChapterResources(String(currentChapterId.value), 3);
  const nextResource =
    findPersonalResourceItem(
      (item) => String(item.resourceId) === String(resource.resourceId)
    ) || findPersonalResourceItem((item) => getPrepareAiResourceType(item) === optType);

  closePrepareAiEditor();
  if (nextResource) {
    selectedResource.value = nextResource;
  }
  previewLoading.value = false;
  ElMessage.success(resource.resourceUrl ? "编辑成功" : "创建成功");
};

const handlePrepareAiIframeMessage = async (event: MessageEvent) => {
  if (
    !embeddedAiEditorVisible.value ||
    !isMessageFromIframe({
      event,
      iframeWindow: prepareAiIframeRef.value?.contentWindow,
      iframeUrl: embeddedAiEditorUrl.value,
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
    closePrepareAiEditor();
    return;
  }

  if (messageType !== "send-tm-zip") {
    return;
  }

  if (savingPrepareAiResource.value) {
    return;
  }

  const zipPayload = pickMessagePayload(messageData, [
    "payload",
    "data",
    "file",
    "blob",
    "arrayBuffer",
    "result",
  ]);
  const uploadFile = toUploadFile(zipPayload, pickMessageFileName(messageData));
  if (!uploadFile) {
    ElMessage.error("当前模型文件格式不正确");
    return;
  }

  savingPrepareAiResource.value = true;
  try {
    await handlePrepareAiSaveSuccess(
      uploadFile,
      typeof messageData?.projectName === "string" ? messageData.projectName : ""
    );
  } catch (error) {
    console.error("保存 AI 训练模型失败", error);
    ElMessage.error(error instanceof Error ? error.message : "保存 AI 训练模型失败");
  } finally {
    savingPrepareAiResource.value = false;
  }
};

const selectResource = async (item: ResourceItem) => {
  if (
    selectedResource.value?.resourceId === item.resourceId &&
    !isPrepareAiResource(item)
  ) {
    return;
  }
  if (
    selectedResource.value?.resourceId === item.resourceId &&
    isPrepareAiResource(item) &&
    embeddedAiEditorVisible.value
  ) {
    return;
  }

  closePrepareMcEditor();
  closePrepareAiEditor();
  exercisePreviewData.value = null;
  previewUrl.value = "";
  selectedResource.value = item;
  previewLoading.value = true;
  const fileType = resolveResourceFileType(item);
  const resourceUrl = resolvePreviewResourceUrl(item);

  try {
    if (["word", "ppt", "pdf", "image", "excel"].includes(fileType) && resourceUrl) {
      previewUrl.value = getPptPreviewUrl(resourceUrl);
    } else if (isPrepareExerciseResource(item)) {
      await loadPrepareExerciseDetail(item);
    } else if (isPrepareAiResource(item)) {
      await openPrepareAiEditor(item);
    } else if (
      fileType === "mc" ||
      fileType === "sb3" ||
      fileType === "ucd" ||
      fileType === "video"
    ) {
      // 这些类型在模板中走专用预览分支
    }
  } catch (error) {
    console.error(t("prepare.loadFailed"), error);
  } finally {
    previewLoading.value = false;
  }
};

const handleResourceClick = (item: ResourceItem) => {
  if (activeTab.value === "resource") {
    return;
  }
  selectResource(item);
};

const autoSelectPreviewResource = () => {
  const firstGroup = activeResourceGroups.value[0];
  const firstResource = firstGroup?.resourceList?.[0];
  if (firstResource) {
    selectResource(firstResource);
  }
};

const downloadResource = async (item: ResourceItem) => {
  if (!item.ossId) return;

  try {
    const blobUrl = await downloadOSS(item.ossId);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = item.fileName;
    link.click();
    URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error(t("prepare.downloadFailed"), error);
  }
};

const deletePersonalResource = async (item: ResourceItem) => {
  try {
    await deleteChapterResource(String(item.resourceId));
    if (!currentChapterId.value) return;

    await loadChapterResources(currentChapterId.value, 3);
    if (selectedResource.value?.resourceId === item.resourceId) {
      clearPreviewState();
      if (activeTab.value === "personal") {
        autoSelectPreviewResource();
      }
    }
  } catch (error) {
    console.error(t("prepare.deleteResourceFailed"), error);
  }
};

const handleResourceUploaded = async () => {
  if (!currentChapterId.value) return;
  await loadChapterResources(currentChapterId.value, 3);
  if (activeTab.value === "personal" && !selectedResource.value) {
    autoSelectPreviewResource();
  }
};

const openLinkPlatformModal = async () => {
  if (!currentChapterId.value) {
    ElMessage.warning("缺少章节ID");
    return;
  }

  await Promise.allSettled([
    loadChapterResources(currentChapterId.value, 2),
    loadChapterResources(currentChapterId.value, 3),
  ]);
  showLinkModal.value = true;
};

watch(showLinkModal, (visible) => {
  if (!visible && currentChapterId.value) {
    loadChapterResources(currentChapterId.value, 3);
  }
});

const linkedExerciseIds = computed(() => {
  return taskResources.value.flatMap((group) =>
    (group.resourceList || []).map((item: any) =>
      String(item.exerciseId || item.resourceId || item.id || "")
    )
  );
});

const linkedWorkResources = computed(() => {
  return personalResourceGroups.value.flatMap((group) => group.resourceList || []);
});

const handleFinish = () => router.push(`/system/course/${route.params.id}`);

watch(activeTab, async () => {
  if (!currentChapterId.value) return;

  clearPreviewState();
  if (activeTab.value === "resource") {
    await renderLessonPlan();
    return;
  }

  await loadChapterResources(currentChapterId.value);
  autoSelectPreviewResource();
});

watch(currentChapter, () => {
  renderLessonPlan();
});

onMounted(async () => {
  syncPrepareLayoutWidth();
  document.addEventListener("click", closeDropdown);
  window.addEventListener("resize", syncPrepareLayoutWidth);
  window.visualViewport?.addEventListener("resize", syncPrepareLayoutWidth);
  window.addEventListener("message", handlePrepareMcIframeMessage);
  window.addEventListener("message", handlePrepareAiIframeMessage);

  await loadCourseDetail();

  if (currentChapterId.value) {
    await Promise.allSettled([
      renderLessonPlan(),
      loadChapterResources(currentChapterId.value, 1),
      loadChapterResources(currentChapterId.value, 2),
      loadChapterResources(currentChapterId.value, 3),
    ]);

    if (activeTab.value !== "resource") {
      autoSelectPreviewResource();
    }
  }
});

onUnmounted(() => {
  document.removeEventListener("click", closeDropdown);
  window.removeEventListener("resize", syncPrepareLayoutWidth);
  window.visualViewport?.removeEventListener("resize", syncPrepareLayoutWidth);
  window.removeEventListener("message", handlePrepareMcIframeMessage);
  window.removeEventListener("message", handlePrepareAiIframeMessage);
});
</script>

<style scoped>
.prepare-page {
  --prepare-shell-width: 1360px;
  min-height: 100vh;
  background: #ffffff;
}

.prepare-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e6edf8;
}

.prepare-header__inner {
  width: 100%;
  margin: 0;
  min-height: 68px;
  padding: 0 20px 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  box-sizing: border-box;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #72819a;
}

.back-icon {
  width: 18px;
  height: 18px;
}

.prepare-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #8b97aa;
  font-size: 13px;
}

.prepare-breadcrumb__link {
  border: none;
  background: transparent;
  padding: 0;
  color: inherit;
  cursor: pointer;
}

.chapter-dropdown {
  position: relative;
  z-index: 61;
  min-width: 0;
}

.chapter-dropdown.open {
  z-index: 62;
}

.dropdown-trigger {
  min-width: 160px;
  max-width: min(320px, 28vw);
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid #dbe5f2;
  border-radius: 12px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: #25314c;
  font-size: 14px;
  cursor: pointer;
}

.dropdown-arrow {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.dropdown-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  width: 260px;
  max-height: 320px;
  overflow-y: auto;
  background: #ffffff;
  border: 1px solid #dbe5f2;
  border-radius: 14px;
  box-shadow: 0 14px 32px rgba(15, 40, 84, 0.12);
  padding: 8px;
  z-index: 63;
}

.dropdown-item {
  padding: 10px 12px;
  border-radius: 10px;
  color: #4d5b73;
  cursor: pointer;
}

.dropdown-item.active,
.dropdown-item:hover {
  background: #eef4ff;
  color: #2d66ed;
}

.btn-white {
  min-height: 40px;
  padding: 0 16px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #2d66ed 0%, #1657ea 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.prepare-body {
  width: 100%;
  margin: 0;
  padding: 28px 20px 40px 16px;
  box-sizing: border-box;
  background: #ffffff;
}

.prepare-layout {
  display: block;
  background: #ffffff;
}

.preview-panel {
  flex: 1;
  min-width: 0;
  min-height: calc(100vh - 156px);
  background: #ffffff;
  /* border: 1px solid #e7edf7;
  border-radius: 28px;
  box-shadow: 0 14px 32px rgba(15, 40, 84, 0.05); */
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.preview-panel__body {
  flex: 1;
  min-height: 0;
  padding: 24px 28px 32px;
  display: flex;
  flex-direction: column;
}

.lesson-intro-card {
  margin-bottom: 24px;
  padding: 4px 0 0;
}

.lesson-intro-card__title {
  margin: 0;
  color: #101828;
  font-size: 24px;
  line-height: 1.35;
  font-weight: 700;
}

.lesson-intro-card__meta {
  margin-top: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
}

.lesson-intro-card__meta-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #475467;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 500;
}

.lesson-intro-card__meta-icon {
  width: 16px;
  height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #2d66ed;
  flex-shrink: 0;
}

.lesson-intro-card__meta-icon svg {
  width: 16px;
  height: 16px;
}

.lesson-intro-card__desc {
  margin: 18px 0 0;
  color: #1f2937;
  font-size: 14px;
  line-height: 1.75;
  font-weight: 400;
}

.preview-panel__empty {
  flex: 1;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #97a3b5;
  font-size: 14px;
  text-align: center;
}

.lesson-plan-surface {
  flex: 1;
  min-height: 520px;
  border-radius: 24px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcff 100%);
  border: 1px solid #edf2fb;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.lesson-plan-content {
  display: block;
  width: 100%;
  height: 100%;
}

.preview-content,
.exercise-preview-wrapper,
.doc-preview-wrapper,
.image-preview-wrapper,
.video-preview-wrapper,
.embedded-editor-wrapper,
.ucd-preview-wrapper {
  flex: 1;
  min-height: 0;
}

.embedded-editor-wrapper {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.embedded-editor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: 20px;
  background: #ffffff;
}

.embedded-editor-meta {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.embedded-editor-title {
  color: #1f2937;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
}

.embedded-editor-desc {
  color: #94a3b8;
  font-size: 13px;
}

.embedded-editor-close {
  min-width: 96px;
  height: 38px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.embedded-editor-body {
  position: relative;
  flex: 1;
  min-height: 680px;
  border-radius: 22px;
  background: #ffffff;
  overflow: hidden;
}

.embedded-editor-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.88);
  z-index: 2;
}

.embedded-editor-iframe {
  width: 100%;
  height: 100%;
  min-height: 680px;
  border: none;
  display: block;
}

.embedded-editor-iframe.hidden {
  visibility: hidden;
}

.doc-preview-wrapper {
  border-radius: 22px;
  overflow: hidden;
  border: 1px solid #e7edf7;
  background: #ffffff;
}

.doc-preview-iframe {
  width: 100%;
  height: 100%;
  min-height: 720px;
  border: none;
  display: block;
}

.image-preview-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 22px;
  border: 1px solid #e7edf7;
  background: #f8fbff;
  overflow: auto;
  padding: 24px;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 18px;
  box-shadow: 0 14px 26px rgba(15, 40, 84, 0.12);
}

.video-preview-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 22px;
  border: 1px solid #e7edf7;
  background: #0f172a;
  overflow: hidden;
}

.preview-video {
  width: 100%;
  max-height: 100%;
  display: block;
}

.ucd-preview-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}

.ucd-preview-card {
  width: min(100%, 420px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  padding: 32px 28px;
  border-radius: 24px;
  background: #ffffff;
}

.ucd-icon {
  width: 88px;
  height: 88px;
  border-radius: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-size: 22px;
  font-weight: 800;
  text-transform: uppercase;
  background: linear-gradient(160deg, #4b8eff 0%, #2d66ed 100%);
  box-shadow: 0 18px 32px rgba(45, 102, 237, 0.28);
}

.ucd-icon.mc-icon {
  background: linear-gradient(160deg, #ff9a55 0%, #f76d2d 100%);
  box-shadow: 0 18px 32px rgba(247, 109, 45, 0.28);
}

.ucd-filename {
  margin: 0;
  color: #243444;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.6;
  text-align: center;
  word-break: break-all;
}

.ucd-actions {
  display: flex;
  gap: 12px;
}

.ucd-btn {
  min-width: 110px;
  height: 40px;
  padding: 0 18px;
  border: none;
  border-radius: 999px;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease;
}

.ucd-btn:hover {
  transform: translateY(-1px);
}

.ucd-btn-edit {
  background: linear-gradient(90deg, #4b8eff 0%, #2d66ed 100%);
  box-shadow: 0 10px 20px rgba(45, 102, 237, 0.24);
}

.ucd-btn-edit:hover {
  box-shadow: 0 14px 24px rgba(45, 102, 237, 0.32);
}

.ucd-btn-download {
  background: #f1f4fa;
  color: #2d66ed;
  box-shadow: inset 0 0 0 1px #d9e3f1;
}

.ucd-btn-download:hover {
  background: #e8eef9;
}

.preview-unsupported {
  flex: 1;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #97a3b5;
  font-size: 14px;
  border-radius: 22px;
  border: 1px dashed #d9e3f1;
  background: #fbfcff;
}

.exercise-preview-body {
  height: 100%;
  overflow-y: auto;
  border-radius: 22px;
  border: 1px solid #e7edf7;
  background: #ffffff;
  padding: 22px;
}

.exercise-preview-question {
  border: 1px solid #eef2f7;
  border-radius: 16px;
  padding: 18px;
  margin-bottom: 16px;
}

.exercise-preview-question:last-child {
  margin-bottom: 0;
}

.exercise-preview-question-title {
  font-size: 15px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.6;
}

.exercise-preview-question-score {
  color: #94a3b8;
  font-weight: 400;
}

.exercise-preview-image-wrap {
  margin-top: 12px;
}

.exercise-preview-image {
  max-width: 260px;
  max-height: 180px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.exercise-preview-options,
.exercise-preview-answer-list {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.exercise-preview-connect {
  margin-top: 14px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.exercise-preview-connect-column {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.exercise-preview-option,
.exercise-preview-answer-item {
  font-size: 14px;
  color: #475569;
  line-height: 1.6;
}

.exercise-preview-option-label {
  color: #0f172a;
  font-weight: 600;
  margin-right: 6px;
}

.exercise-preview-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.exercise-preview-analysis-btn {
  min-width: 96px;
  height: 34px;
  padding: 0 16px;
  border: 1px solid #2d66ed;
  border-radius: 18px;
  background: #ffffff;
  color: #2d66ed;
  font-size: 13px;
  cursor: pointer;
}

.exercise-preview-analysis {
  margin-top: 16px;
  padding: 12px 14px;
  background: #f6f9ff;
  border-left: 3px solid #2d66ed;
  border-radius: 8px;
}

.exercise-preview-analysis-title {
  color: #2d66ed;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
}

.exercise-preview-analysis-text {
  color: #475569;
  font-size: 14px;
  line-height: 1.6;
}

.resource-sidebar {
  position: fixed;
  top: 92px;
  right: 24px;
  bottom: 92px;
  width: 392px;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.98);
  border: 1px solid #e7edf7;
  border-radius: 28px;
  box-shadow: 0 18px 38px rgba(15, 40, 84, 0.08);
  overflow: hidden;
  z-index: 40;
}

.resource-sidebar__inner {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: row-reverse;
}

.resource-sidebar__nav {
  width: 88px;
  flex-shrink: 0;
  padding: 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-left: 1px solid #edf2f8;
  background: linear-gradient(180deg, #fcfdff 0%, #f4f7fc 100%);
}

.resource-nav-item {
  position: relative;
  min-height: 84px;
  padding: 12px 6px;
  border: none;
  border-radius: 18px;
  background: transparent;
  color: #66758f;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background 0.22s ease, color 0.22s ease, transform 0.22s ease,
    box-shadow 0.22s ease;
}

.resource-nav-item:hover {
  background: rgba(45, 102, 237, 0.06);
  color: #2d66ed;
  transform: translateY(-1px);
}

.resource-nav-item.active {
  background: linear-gradient(160deg, #4b8eff 0%, #2d66ed 55%, #1a4fd1 100%);
  color: #ffffff;
  box-shadow: 0 14px 26px rgba(45, 102, 237, 0.32),
    inset 0 1px 0 rgba(255, 255, 255, 0.28);
  transform: translateY(-1px);
}

.resource-nav-item.active:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 30px rgba(45, 102, 237, 0.36),
    inset 0 1px 0 rgba(255, 255, 255, 0.32);
}

.resource-nav-item__icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: rgba(45, 102, 237, 0.08);
  transition: background 0.22s ease, transform 0.22s ease;
}

.resource-nav-item:hover .resource-nav-item__icon {
  background: rgba(45, 102, 237, 0.14);
}

.resource-nav-item.active .resource-nav-item__icon {
  background: rgba(255, 255, 255, 0.22);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
}

.resource-nav-item__icon svg {
  width: 20px;
  height: 20px;
}

.resource-nav-item__label {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.35;
  text-align: center;
  white-space: pre-line;
  letter-spacing: 0.1px;
}

.resource-nav-item.active .resource-nav-item__label {
  font-weight: 700;
}

.resource-sidebar__panel {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.resource-sidebar__toolbar {
  padding: 14px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toolbar-btn {
  min-height: 38px;
  padding: 0 14px;
  border: 1px solid #d6deeb;
  border-radius: 12px;
  background: #ffffff;
  color: #4d5b73;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.toolbar-btn--primary {
  border-color: transparent;
  background: linear-gradient(135deg, #2d66ed 0%, #1657ea 100%);
  color: #ffffff;
}

.resource-sidebar__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}

.resource-sidebar__empty {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #97a3b5;
  font-size: 14px;
}

.resource-fab {
  position: fixed;
  right: 28px;
  bottom: 28px;
  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;
  background: linear-gradient(135deg, #2d66ed 0%, #1657ea 100%);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 18px 34px rgba(45, 102, 237, 0.28);
  cursor: pointer;
  z-index: 45;
}

.resource-fab svg {
  width: 22px;
  height: 22px;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

.resource-section + .resource-section {
  margin-top: 16px;
}

.section-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: none;
  background: transparent;
  color: #223045;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  text-align: left;
}

.section-arrow {
  width: 16px;
  height: 16px;
  transition: transform 0.2s ease;
}

.section-arrow.expanded {
  transform: rotate(180deg);
}

.section-content {
  padding-top: 10px;
}

.resource-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 14px;
  border: 1px solid #edf2f8;
  background: #ffffff;
  cursor: pointer;
}

.resource-item + .resource-item {
  margin-top: 10px;
}

.resource-item.active {
  border-color: rgba(45, 102, 237, 0.28);
  background: #f8fbff;
  box-shadow: inset 0 0 0 1px rgba(45, 102, 237, 0.06);
}

.item-info {
  min-width: 0;
  flex: 1;
}

.item-name {
  display: block;
  color: #2c3748;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  word-break: break-all;
}

.item-download,
.item-delete {
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: #f5f8fc;
  color: #6f7f96;
  cursor: pointer;
  flex-shrink: 0;
}

.item-download svg,
.item-delete svg {
  width: 15px;
  height: 15px;
}

.item-download.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 1280px) {
  .resource-sidebar {
    width: min(360px, calc(100vw - 32px));
  }

  .preview-panel {
    min-height: 700px;
  }
}

@media (max-width: 1024px) {
  .prepare-header__inner,
  .prepare-body {
    width: 100%;
  }

  .prepare-header__inner {
    min-height: auto;
    padding-top: 12px;
    padding-bottom: 12px;
    flex-direction: column;
    align-items: stretch;
  }

  .header-left,
  .header-right {
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .doc-preview-iframe {
    min-height: 560px;
  }

  .resource-sidebar {
    top: auto;
    left: 16px;
    right: 16px;
    bottom: 92px;
    width: auto;
  }

  .exercise-preview-connect {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>
