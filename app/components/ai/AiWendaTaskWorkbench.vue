<template>
  <div
    ref="aiwendaPageRef"
    class="aiwenda-page"
    :class="{
      'aiwenda-page--embedded': props.embedded,
      'aiwenda-page--student': isStudentView,
    }"
    :style="pageAdaptiveStyle"
  >
    <div
      class="aiwenda-layout"
      :class="{
        'aiwenda-layout--embedded': props.embedded,
        'aiwenda-layout--student': isStudentView,
      }"
    >
      <TeacherSidebar v-if="!isStudentView && !embedded" />

      <main class="aiwenda-main" :class="{ 'aiwenda-main--student': isStudentView }">
        <div v-if="isStudentView" class="aiwenda-student-topbar">
          <NuxtLink :to="backToAICenterPath" class="aiwenda-student-back">
            <span class="material-symbols-outlined">arrow_back</span>
            <span>{{ t("common.back") }}</span>
          </NuxtLink>
        </div>

        <nav v-if="!isStudentView && !embedded" class="aiwenda-breadcrumb" :aria-label="t('aiwenda.breadcrumbAria')">
          <NuxtLink :to="backToAICenterPath" class="aiwenda-breadcrumb__back">
            <span>{{ t("aiwenda.aiPracticeCenter") }}</span>
          </NuxtLink>
          <span class="material-symbols-outlined aiwenda-breadcrumb__separator">
            chevron_right
          </span>
          <span class="aiwenda-breadcrumb__current">{{ t("aiwenda.freeChat") }}</span>
        </nav>

        <div class="aiwenda-content-grid">
          <section class="aiwenda-workspace">
          <div class="aiwenda-roles">
            <div class="aiwenda-role-head">
              <div class="aiwenda-section-title">{{ t("aiwenda.recommendedRoles") }}</div>
              <button type="button" class="aiwenda-role-view-all" @click="openRoleDialog">
                {{ t("aiwenda.viewAll") }}
              </button>
            </div>
            <div class="aiwenda-role-list">
              <button
                v-for="role in roleCards"
                :key="role.key"
                type="button"
                class="aiwenda-role-card"
                :class="{ 'is-active': activeRoleKey === role.key }"
                @click="handleRoleClick(role.key)"
              >
                <span class="aiwenda-role-card__icon" :class="`is-${role.key}`">
                  <span class="material-symbols-outlined">{{ role.icon }}</span>
                </span>
                <span class="aiwenda-role-card__text">
                  <strong>{{ role.name }}</strong>
                  <small>{{ role.roleDesc }}</small>
                </span>
              </button>
            </div>
          </div>

          <div ref="chatListRef" class="aiwenda-chat-list">
            <div
              v-for="message in chatMessages"
              :key="message.id"
              class="aiwenda-message"
              :class="`is-${message.role}`"
            >
              <div v-if="message.role === 'assistant'" class="aiwenda-avatar is-assistant">
                <span class="material-symbols-outlined">smart_toy</span>
              </div>

              <div class="aiwenda-message__body">
                <div class="aiwenda-message__bubble">
                  <div
                    v-if="message.role === 'assistant'"
                    class="aiwenda-message__markdown"
                    v-html="renderAiwendaMarkdown(message.content)"
                  ></div>
                  <p v-else>{{ message.content }}</p>
                  <div v-if="message.fileName" class="aiwenda-message__file">
                    <span class="material-symbols-outlined">description</span>
                    <span>{{ message.fileName }}</span>
                  </div>
                </div>
                <div v-if="message.role === 'assistant' && !message.pending" class="aiwenda-message__actions">
                  <span v-if="message.stopped" class="aiwenda-message__stopped-tag">({{ t("aiwenda.stopped") }})</span>
                  <button type="button" @click="copyMessageContent(message.content)" :title="t('aiwenda.copy')">
                    <span class="material-symbols-outlined">content_copy</span>
                    <span>{{ t("aiwenda.copy") }}</span>
                  </button>
                  <button type="button" @click="retryMessage(message)" :title="t('aiwenda.retry')">
                    <span class="material-symbols-outlined">refresh</span>
                    <span>{{ t("aiwenda.retry") }}</span>
                  </button>
                  <span class="aiwenda-message__actions-spacer"></span>
                  <button v-if="!message.stopped" type="button" class="aiwenda-message__like" :title="t('aiwenda.helpful')">
                    <span class="material-symbols-outlined">thumb_up</span>
                  </button>
                  <button v-if="!message.stopped" type="button" class="aiwenda-message__dislike" :title="t('aiwenda.notHelpful')">
                    <span class="material-symbols-outlined">thumb_down</span>
                  </button>
                </div>
                <time>{{ message.time }}</time>
              </div>

              <div v-if="message.role === 'user'" class="aiwenda-avatar is-user">
                <img :src="teacherAvatar" :alt="t('aiwenda.userAvatar')" />
              </div>
            </div>

            <div v-if="suggestedQuestions.length && !chatRequesting" class="aiwenda-suggestions">
              <p class="aiwenda-suggestions__label">{{ t("aiwenda.suggestionLabel") }}</p>
              <button
                v-for="(q, i) in suggestedQuestions"
                :key="i"
                type="button"
                class="aiwenda-suggestions__item"
                @click="composerText = q; void handleSendMessage()"
              >
                {{ q }}
              </button>
            </div>
          </div>

          <div v-if="showScrollUp || showScrollDown" class="aiwenda-scroll-btns">
            <button v-if="showScrollUp" type="button" class="aiwenda-scroll-btn" :title="t('aiwenda.backToTop')" @click="scrollChatToTop">
              <span class="material-symbols-outlined">arrow_upward</span>
            </button>
            <button v-if="showScrollDown" type="button" class="aiwenda-scroll-btn" :title="t('aiwenda.backToBottom')" @click="scrollChatToBottom">
              <span class="material-symbols-outlined">arrow_downward</span>
            </button>
          </div>

          <div v-if="chatRequesting" class="aiwenda-stop-wrap">
            <button type="button" class="aiwenda-stop-btn" @click="handleStopChat">
              <span class="material-symbols-outlined">pause_circle</span>
              {{ t("aiwenda.stopAnswer") }}
            </button>
          </div>

          <div class="aiwenda-toolbar">
            <button
              v-if="lastAssistantMessage && !chatRequesting"
              type="button"
              class="aiwenda-toolbar__btn is-retry"
              @click="retryMessage(lastAssistantMessage!)"
            >
              <span class="material-symbols-outlined">refresh</span>
              {{ t("aiwenda.regenerate") }}
            </button>
            <div
              class="aiwenda-quota-wrap"
              @mouseenter="showQuotaPopover = true; loadQuotaInfo()"
              @mouseleave="showQuotaPopover = false"
            >
              <button type="button" class="aiwenda-toolbar__btn">
                <span class="material-symbols-outlined">bolt</span>
                {{ t("aiwenda.quotaDetails") }}
              </button>
              <div v-if="showQuotaPopover" class="aiwenda-quota-popover">
                <div v-if="!quotaItems.length" class="aiwenda-quota-popover__row">
                  <span>{{ t("aiwenda.noQuota") }}</span>
                </div>
                <div v-for="item in quotaItems" :key="item.name" class="aiwenda-quota-popover__row">
                  <span>{{ item.name }}</span>
                  <strong>{{ item.limit }}</strong>
                </div>
              </div>
            </div>
          </div>

          <div class="aiwenda-composer">
            <div class="aiwenda-composer__row-input">
              <span class="aiwenda-composer__ai-icon">
                <span class="material-symbols-outlined">smart_toy</span>
              </span>
              <textarea
                v-model="composerText"
                class="aiwenda-composer__input"
                rows="1"
                :placeholder="t('aiwenda.composerPlaceholder')"
                :disabled="chatRequesting"
                maxlength="3000"
                @keydown="handleComposerKeydown"
              ></textarea>
            </div>
            <div v-if="aiUploadFile" class="aiwenda-upload-file">
              <div class="aiwenda-upload-file__icon">
                <span class="material-symbols-outlined">{{ aiUploadFile.fileType === 'image' ? 'image' : 'description' }}</span>
              </div>
              <div class="aiwenda-upload-file__info">
                <span class="aiwenda-upload-file__name">{{ aiUploadFile.name }}</span>
                <span v-if="aiUploading" class="aiwenda-upload-file__status">{{ t("aiwenda.uploading") }}</span>
                <span v-else-if="aiUploadError" class="aiwenda-upload-file__status is-error">{{ aiUploadError }}</span>
              </div>
              <button type="button" class="aiwenda-upload-file__remove" @click="handleRemoveFile">
                <span class="material-symbols-outlined">close</span>
              </button>
            </div>
            <div class="aiwenda-composer__row-toolbar">
              <span class="aiwenda-composer__info">
                <span class="aiwenda-composer__hint">{{ t("aiwenda.composerHint") }}</span>
                <span class="aiwenda-composer__count">{{ composerText.length }} / 3000</span>
              </span>
              <span class="aiwenda-composer__tools">
                <button
                  type="button"
                  class="aiwenda-thinking-btn"
                  :class="{ 'is-on': enableThinking }"
                  @click="enableThinking = !enableThinking"
                >
                  <span class="material-symbols-outlined">psychology</span>
                  <span>{{ t("aiwenda.deepThinking") }}</span>
                </button>
                <div class="aiwenda-upload-wrap">
                  <button
                    type="button"
                    class="aiwenda-upload-btn"
                    :disabled="aiUploading"
                    :aria-label="t('aiwenda.uploadAttachment')"
                    @click="triggerUpload"
                  >
                    <span class="material-symbols-outlined">upload_file</span>
                  </button>
                  <div class="aiwenda-upload-tooltip">
                    {{ t("aiwenda.uploadTooltip") }}
                  </div>
                  <input
                    ref="uploadInputRef"
                    type="file"
                    :accept="AI_UPLOAD_ACCEPT"
                    class="aiwenda-upload-input"
                    @change="handleFileChange"
                  />
                </div>
                <button
                  type="button"
                  class="aiwenda-send-btn"
                  :disabled="!canSendMessage"
                  @click="handleSendMessage"
                >
                  {{ t("aiwenda.startQuestion") }}
                  <span class="material-symbols-outlined">arrow_forward</span>
                </button>
              </span>
            </div>
          </div>
          <AiServiceAgreementEntry
            variant="inline"
            class="aiwenda-agreement-inline"
          />
          </section>

          <aside class="aiwenda-history">
          <div class="aiwenda-history__title">{{ t("aiwenda.historyTitle") }}</div>
          <div class="aiwenda-history__list">
            <div v-if="!historyCards.length" class="aiwenda-history__empty">{{ t("aiwenda.noHistory") }}</div>
            <button
              v-for="(item, idx) in historyCards"
              :key="item.id"
              type="button"
              class="aiwenda-history-card"
              :class="{ 'is-active': item.active, 'menu-up': idx >= historyCards.length - 2 }"
              @click="handleHistoryClick(item)"
            >
              <div class="aiwenda-history-card__head">
                <span>{{ item.title }}</span>
              </div>
              <span
                ref="moreRefs"
                class="aiwenda-history-card__more"
                :aria-label="t('aiwenda.moreActions')"
                @mouseenter="openMenuAt(item.id, $event)"
                @mouseleave="scheduleCloseMenu"
              >
                <span class="material-symbols-outlined">more_horiz</span>
              </span>
            </button>
          </div>
          <button type="button" class="aiwenda-new-chat" @click="handleNewChatFromHistory">
            <span class="material-symbols-outlined">add</span>
            <span>{{ t("aiwenda.newChat") }}</span>
          </button>
          </aside>
        </div>
      </main>
    </div>

    <Teleport to="body">
      <div
        v-show="hoverMenuId"
        class="aiwenda-history-menu-fixed"
        :style="menuFixedStyle"
        @mouseenter="cancelCloseMenu"
        @mouseleave="scheduleCloseMenu"
        @click.stop
      >
        <span class="aiwenda-history-menu__item" @click="handleHistoryRename(menuTargetCard!)">
          <span class="material-symbols-outlined">edit</span>
          <span>{{ t("aiwenda.rename") }}</span>
        </span>
        <span class="aiwenda-history-menu__item" @click="handleHistoryPin(menuTargetCard!)">
          <span class="material-symbols-outlined">push_pin</span>
          <span>{{ menuTargetCard?.pinned ? t('aiwenda.unpin') : t('aiwenda.pin') }}</span>
        </span>
        <span class="aiwenda-history-menu__item is-danger" @click="handleHistoryDelete(menuTargetCard!)">
          <span class="material-symbols-outlined">delete</span>
          <span>{{ t("aiwenda.delete") }}</span>
        </span>
      </div>
    </Teleport>

    <Teleport to="body">
      <div v-if="showRoleDialog" class="aiwenda-dialog-mask aiwenda-role-dialog-mask">
        <div class="aiwenda-dialog-backdrop" @click="closeRoleDialog"></div>
        <section class="aiwenda-dialog aiwenda-role-dialog" role="dialog" aria-modal="true" :aria-label="t('aiwenda.roleCenter')">
          <button type="button" class="aiwenda-dialog__close" :aria-label="t('aiwenda.close')" @click="closeRoleDialog">
            <span class="material-symbols-outlined">close</span>
          </button>
          <header class="aiwenda-dialog__header">
            <h2>{{ t("aiwenda.roleCenter") }}</h2>
            <p>{{ t("aiwenda.roleCenterDesc") }}</p>
          </header>

          <div class="aiwenda-role-dialog__grid">
            <button
              v-for="role in extendedRoleCards"
              :key="role.key"
              type="button"
              class="aiwenda-role-dialog-card"
              :class="{ 'is-active': pendingDialogRoleKey === role.key }"
              @click="selectDialogRole(role.key)"
            >
              <span
                v-if="role.roleId && !role.isBuiltin"
                class="aiwenda-role-delete-btn"
                @click.stop="handleDeleteRole(role)"
              >
                <span class="material-symbols-outlined">close</span>
              </span>
              <strong>{{ role.name }}</strong>
              <p :title="role.desc">{{ role.desc }}</p>
              <span
                v-if="role.roleId && !role.isBuiltin"
                class="aiwenda-role-config-entry"
                @click.stop="openRoleConfigDialog(role)"
              >
                <span class="material-symbols-outlined">tune</span>
                {{ t("aiwenda.editRoleConfig") }}
              </span>
            </button>
          </div>

          <footer class="aiwenda-role-dialog__footer">
            <button type="button" class="aiwenda-role-dialog__confirm" @click="confirmDialogRole">
              {{ t("aiwenda.confirmStartChat") }}
            </button>
            <button type="button" class="aiwenda-role-dialog__cancel" @click="closeRoleDialog">
              {{ t("aiwenda.cancel") }}
            </button>
          </footer>
        </section>
      </div>
    </Teleport>

    <Teleport to="body">
      <div v-if="showRoleConfigDialog" class="aiwenda-dialog-mask aiwenda-config-dialog-mask">
        <div class="aiwenda-dialog-backdrop" @click="closeRoleConfigDialog"></div>
        <section class="aiwenda-dialog aiwenda-config-dialog" role="dialog" aria-modal="true" :aria-label="roleConfigDialogTitle">
          <button type="button" class="aiwenda-dialog__close" :aria-label="t('aiwenda.close')" @click="closeRoleConfigDialog">
            <span class="material-symbols-outlined">close</span>
          </button>

          <header class="aiwenda-dialog__header">
            <h2>{{ roleConfigDialogTitle }}</h2>
            <p>{{ roleConfigDialogDesc }}</p>
          </header>

          <form class="aiwenda-config-form" @submit.prevent="handleCreateRoleSubmit">
            <label class="aiwenda-config-field">
              <span>{{ t("aiwenda.roleName") }}</span>
              <div class="aiwenda-config-input-wrap">
                <input
                  v-model.trim="roleConfigForm.roleName"
                  :placeholder="roleConfigNamePlaceholder"
                  :disabled="roleConfigSubmitting"
                  maxlength="30"
                />
                <span class="material-symbols-outlined">edit_note</span>
              </div>
            </label>

            <label class="aiwenda-config-field">
              <span>
                <span>{{ t("aiwenda.rolePrompt") }}</span>
              </span>
              <textarea
                v-model.trim="roleConfigForm.prompt"
                :placeholder="t('aiwenda.rolePromptPlaceholder')"
                :disabled="roleConfigSubmitting"
                maxlength="1000"
              ></textarea>
            </label>

            <p class="aiwenda-config-tip">
              <span class="material-symbols-outlined">info</span>
              {{ t("aiwenda.rolePromptTip") }}
            </p>

            <div class="aiwenda-config-actions">
              <button
                type="submit"
                class="aiwenda-config-save"
                :disabled="roleConfigSubmitting"
              >
                <span class="material-symbols-outlined">save</span>
                {{ roleConfigSubmitting ? t("aiwenda.saving") : roleConfigSaveText }}
              </button>
              <button
                type="button"
                class="aiwenda-config-reset"
                :disabled="roleConfigSubmitting"
                @click="resetRoleConfigForm"
              >
                {{ t("aiwenda.resetRoleConfig") }}
              </button>
            </div>
          </form>
        </section>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import TeacherSidebar from "~/components/layout/TeacherSidebar.vue";
import teacherAvatar from "~/assets/newimages/user.png";
import { aiAdmin } from "~/composables/api/ai";
import { useAiUpload, AI_UPLOAD_ACCEPT, AI_UPLOAD_TOOLTIP } from "~/composables/useAiUpload";
import type { AiUploadFile } from "~/composables/useAiUpload";
import { ElMessage, ElMessageBox } from "element-plus";
import { useI18n } from "vue-i18n";

const AIWENDA_MESSAGE_Z_INDEX = 2400;

const showSuccessMessage = (message: string) =>
  ElMessage({ message, type: "success", zIndex: AIWENDA_MESSAGE_Z_INDEX });

const showWarningMessage = (message: string) =>
  ElMessage({ message, type: "warning", zIndex: AIWENDA_MESSAGE_Z_INDEX });

const showErrorMessage = (message: string) =>
  ElMessage({ message, type: "error", zIndex: AIWENDA_MESSAGE_Z_INDEX });

const showConfirmDialog = (
  message: string,
  title: string,
  options: Record<string, unknown> = {},
) => ElMessageBox.confirm(message, title, { ...options, zIndex: AIWENDA_MESSAGE_Z_INDEX });

const showPromptDialog = (
  message: string,
  title: string,
  options: Record<string, unknown> = {},
) => ElMessageBox.prompt(message, title, { ...options, zIndex: AIWENDA_MESSAGE_Z_INDEX });

const escapeAiwendaMarkdownHtml = (value: string) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const renderAiwendaInlineMarkdown = (value: string) =>
  escapeAiwendaMarkdownHtml(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

const normalizeAiwendaHeadingContent = (value: string) =>
  String(value || "")
    .trim()
    .replace(/^(?:[#＃]\s*)+/, "")
    .trim();

const normalizeAiwendaMarkdownSource = (value: string) => {
  const lines = String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200d\u2060\ufeff]/g, "")
    .split("\n");
  const result: string[] = [];
  let inCodeFence = false;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmedLine = line.trim();
    if (trimmedLine.startsWith("```")) {
      inCodeFence = !inCodeFence;
      result.push(line);
      continue;
    }

    if (inCodeFence) {
      result.push(line);
      continue;
    }

    const headingOnlyMatch = line.match(/^(\s*)\\?([#＃]{1,6})\s*$/u);
    const nextLine = lines[index + 1] || "";
    const nextHeadingContent = normalizeAiwendaHeadingContent(nextLine);
    if (headingOnlyMatch?.[2] && nextHeadingContent && !nextLine.trim().startsWith("```")) {
      result.push(`${headingOnlyMatch[1]}${headingOnlyMatch[2].replace(/＃/g, "#")} ${nextHeadingContent}`);
      index += 1;
      continue;
    }

    const headingMatch = line.match(/^(\s*)\\?([#＃]{1,6})\s*(.+?)\s*$/u);
    const headingContent = normalizeAiwendaHeadingContent(headingMatch?.[3] || "");
    if (headingMatch?.[2] && headingContent) {
      result.push(`${headingMatch[1]}${headingMatch[2].replace(/＃/g, "#")} ${headingContent}`);
      continue;
    }

    result.push(line);
  }

  return result.join("\n");
};

const renderAiwendaTable = (rows: string[][]) => {
  if (!rows.length) return "";
  const [head, ...body] = rows;
  const headHtml = head
    .map((cell) => `<th>${renderAiwendaInlineMarkdown(cell.trim())}</th>`)
    .join("");
  const bodyHtml = body
    .map(
      (row) =>
        `<tr>${row
          .map((cell) => `<td>${renderAiwendaInlineMarkdown(cell.trim())}</td>`)
          .join("")}</tr>`,
    )
    .join("");
  return `<table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`;
};

const parseAiwendaTableRow = (line: string) => {
  const trimmed = line.trim();
  if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) return null;
  return trimmed
    .slice(1, -1)
    .split("|")
    .map((cell) => cell.trim());
};

const isAiwendaTableDivider = (line: string) =>
  /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());

const renderAiwendaMarkdown = (value: string) => {
  const source = normalizeAiwendaMarkdownSource(value);
  if (!source.trim()) return "";

  const htmlParts: string[] = [];
  const lines = source.split("\n");
  let listItems: string[] = [];
  let tableRows: string[][] = [];

  const flushList = () => {
    if (!listItems.length) return;
    htmlParts.push(`<ul>${listItems.map((item) => `<li>${renderAiwendaInlineMarkdown(item)}</li>`).join("")}</ul>`);
    listItems = [];
  };

  const flushTable = () => {
    if (!tableRows.length) return;
    htmlParts.push(renderAiwendaTable(tableRows));
    tableRows = [];
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      flushTable();
      return;
    }

    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushList();
      flushTable();
      htmlParts.push('<hr class="aiwenda-message__divider" />');
      return;
    }

    if (isAiwendaTableDivider(trimmed)) {
      return;
    }

    const tableRow = parseAiwendaTableRow(trimmed);
    if (tableRow) {
      flushList();
      tableRows.push(tableRow);
      return;
    }

    flushTable();

    const headingMatch = trimmed.match(/^\\?([#＃]{1,6})\s*(.+)$/u);
    if (headingMatch) {
      flushList();
      const level = Math.min(headingMatch[1].replace(/＃/g, "#").length, 6);
      const content = normalizeAiwendaHeadingContent(headingMatch[2]);
      if (content) {
        htmlParts.push(`<h${level}>${renderAiwendaInlineMarkdown(content)}</h${level}>`);
      }
      return;
    }

    const listMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (listMatch?.[1]) {
      listItems.push(listMatch[1]);
      return;
    }

    flushList();
    htmlParts.push(`<p>${renderAiwendaInlineMarkdown(trimmed)}</p>`);
  });

  flushList();
  flushTable();
  return htmlParts.join("");
};

const props = withDefaults(
  defineProps<{
    embedded?: boolean;
    studentView?: boolean;
  }>(),
  {
    embedded: false,
    studentView: false,
  }
);

const emit = defineEmits<{
  (event: "chat-session-ready", payload: { sessionId: string }): void;
}>();

const aiwendaPageRef = ref<HTMLElement | null>(null);
const route = useRoute();
const { t, locale } = useI18n();
const isStudentView = computed(() => props.studentView || route.query.studentView === "1");
const isCompactView = computed(() => props.embedded || isStudentView.value);
const backToAICenterPath = computed(() =>
  isStudentView.value ? "/student/ai-center" : "/system/opt"
);
let aiwendaPageResizeObserver: ResizeObserver | null = null;
const aiwendaLayoutWidth = ref(1360);

const getAiwendaLayoutWidth = () => {
  if (typeof window === "undefined") return 1360;
  const width = aiwendaPageRef.value?.clientWidth || document.documentElement.clientWidth || 1360;
  return Math.max(1280, Math.round(width));
};

const syncAiwendaLayoutWidth = () => {
  aiwendaLayoutWidth.value = getAiwendaLayoutWidth();
};

const aiwendaShellWidth = computed(() => {
  if (aiwendaLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(aiwendaLayoutWidth.value))}px`;
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(aiwendaLayoutWidth.value * 0.9)),
  )}px`;
});

const pageAdaptiveStyle = computed(() => ({
  "--aiwenda-shell-width": aiwendaShellWidth.value,
}));

const { getOptList, createOptQa, editOptQa, delOptQa, createOptAiChat, stopAiOptQa, getAiQuotaDetail, uploadAI, getFiles, deleteFiles, getOptQaSessions, getOptQaDeatil, titleOptQa, topOptQa, delAiOptQa } = aiAdmin();

type AiwendaRoleCard = {
  key: string;
  name: string;
  roleName?: string;
  roleDesc: string;
  desc: string;
  prompt?: string;
  icon: string;
  roleId?: string;
  isBuiltin?: boolean;
};

type AiwendaChatMessage = {
  id: string;
  role: "assistant" | "user";
  content: string;
  time: string;
  pending?: boolean;
  stopped?: boolean;
  fileName?: string;
  suggestions?: string[];
};

const roleIconList = ["chat", "school", "person_raised_hand", "groups"];

const optRoleCards = ref<AiwendaRoleCard[]>([]);
const optAllRoleCards = ref<AiwendaRoleCard[]>([]);

const getRoleField = (item: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value !== undefined && value !== null && String(value).trim()) {
      return String(value).trim();
    }
  }
  return "";
};


const normalizeOptRoleRows = (rows: unknown, mode: "recommend" | "all"): unknown[] => {
  if (Array.isArray(rows)) return rows;
  if (!rows || typeof rows !== "object") return [];
  const obj = rows as Record<string, unknown>;
  if (Array.isArray(obj.recommendRoles)) {
    const list = [...obj.recommendRoles];
    if (mode === "all" && Array.isArray(obj.customRoles)) list.push(...obj.customRoles);
    return list;
  }
  if (Array.isArray(obj.rows)) return obj.rows;
  if (Array.isArray(obj.data)) return obj.data;
  return [];
};

const normalizeOptRoleList = (rows: unknown, mode: "recommend" | "all" = "recommend"): AiwendaRoleCard[] => {
  const list = normalizeOptRoleRows(rows, mode);

  return list
    .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
    .map((item, index) => {
      const key =
        getRoleField(item, ["roleId", "id", "value", "key", "roleKey"]) || `role-${index}`;
      const name = getRoleField(item, ["roleName", "name", "label", "title"]) || t("aiwenda.unnamedRole");
      const roleDesc = getRoleField(item, ["roleDesc"]) || t("aiwenda.customRole");
      const desc = getRoleField(item, ["prompt", "desc", "description", "remark"]) || roleDesc;
      const icon = getRoleField(item, ["icon", "roleIcon"]) || roleIconList[index % roleIconList.length] || "chat";
      const prompt = getRoleField(item, ["prompt"]) || "";
      return {
        key,
        name,
        roleName: name,
        roleDesc,
        desc,
        prompt,
        icon,
        roleId: getRoleField(item, ["roleId", "id"]) || key,
        isBuiltin: Number(item.isBuiltin ?? 0) === 1,
      };
    });
};

const loadOptRoleList = async () => {
  try {
    const roleListResult = await getOptList();
    optRoleCards.value = normalizeOptRoleList(roleListResult, "recommend");
    optAllRoleCards.value = normalizeOptRoleList(roleListResult, "all");
    const firstRoleKey = roleCards.value.find((item) => item.key !== "config")?.key || "";
    if (firstRoleKey && !roleCards.value.some((item) => item.key === activeRoleKey.value)) {
      activeRoleKey.value = firstRoleKey;
    }
  } catch (error: unknown) {
    optRoleCards.value = [];
    optAllRoleCards.value = [];
  }
};

onMounted(() => {
  if (typeof window === "undefined") return;
  syncAiwendaLayoutWidth();
  window.addEventListener("resize", syncAiwendaLayoutWidth);
  window.visualViewport?.addEventListener("resize", syncAiwendaLayoutWidth);
  if (window.ResizeObserver && aiwendaPageRef.value) {
    aiwendaPageResizeObserver = new window.ResizeObserver(() => {
      syncAiwendaLayoutWidth();
    });
    aiwendaPageResizeObserver.observe(aiwendaPageRef.value);
  }
  void loadOptRoleList();
  void loadQuotaInfo();
  void loadHistorySessions();
  nextTick(() => {
    chatListRef.value?.addEventListener("scroll", updateScrollButtons, { passive: true });
  });
});

watch(locale, () => {
  void loadOptRoleList();
  void loadQuotaInfo();
  void loadHistorySessions();
});

onBeforeUnmount(() => {
  if (typeof window === "undefined") return;
  window.removeEventListener("resize", syncAiwendaLayoutWidth);
  window.visualViewport?.removeEventListener("resize", syncAiwendaLayoutWidth);
  aiwendaPageResizeObserver?.disconnect();
  aiwendaPageResizeObserver = null;
  chatListRef.value?.removeEventListener("scroll", updateScrollButtons);
});

const roleCards = computed<AiwendaRoleCard[]>(() => [
  ...optRoleCards.value,
  { key: "config", name: t("aiwenda.newRole"), roleDesc: t("aiwenda.customRole"), desc: t("aiwenda.customRole"), icon: "add" },
]);

const extendedRoleCards = computed<AiwendaRoleCard[]>(() => optAllRoleCards.value);

const activeRoleKey = ref("assistant");
const activeRole = computed(() => {
  return (
    roleCards.value.find((item) => item.key === activeRoleKey.value) ||
    extendedRoleCards.value.find((item) => item.key === activeRoleKey.value) ||
    roleCards.value.find((item) => item.key !== "config") ||
    null
  );
});
const pendingDialogRoleKey = ref("");
const showRoleDialog = ref(false);
const showRoleConfigDialog = ref(false);
const roleConfigEditingRoleId = ref("");
const roleConfigTargetName = ref("");
const roleConfigSubmitting = ref(false);
const roleConfigForm = reactive({
  roleName: "",
  prompt: "",

});
const isEditingRoleConfig = computed(() => Boolean(roleConfigEditingRoleId.value));
const roleConfigDialogTitle = computed(() => {
  return isEditingRoleConfig.value ? t("aiwenda.editRole") : t("aiwenda.newRole");
});
const roleConfigDialogDesc = computed(() => {
  return isEditingRoleConfig.value
    ? t("aiwenda.editRoleDesc")
    : t("aiwenda.newRoleDesc");
});
const roleConfigSaveText = computed(() => {
  return isEditingRoleConfig.value ? t("aiwenda.saveEdit") : t("aiwenda.saveRoleConfig");
});
const roleConfigNamePlaceholder = computed(() => {
  return roleConfigTargetName.value
    ? t("aiwenda.roleNamePlaceholderWithName", { name: roleConfigTargetName.value })
    : t("aiwenda.roleNamePlaceholder");
});

const resetRoleConfigForm = () => {
  roleConfigForm.roleName = "";
  roleConfigForm.prompt = "";
};

const resetChatSession = () => {
  activeChatSessionId.value = "";
  chatMessages.value = [];
  suggestedQuestions.value = [];
  composerText.value = "";
  activeChatAbortController.value?.abort();
  activeChatAbortController.value = null;
  chatRequesting.value = false;
  historyCards.value.forEach((c) => { c.active = false; });
};

const handleRoleClick = (key: string) => {
  if (key === "config") {
    openRoleConfigDialog();
    return;
  }
  if (key === activeRoleKey.value) return;
  activeRoleKey.value = key;
  resetChatSession();
};

const openRoleDialog = () => {
  pendingDialogRoleKey.value = extendedRoleCards.value[0]?.key || "";
  showRoleDialog.value = true;
};

const selectDialogRole = (key: string) => {
  pendingDialogRoleKey.value = key;
  confirmDialogRole();
  // 选中角色后用角色提示词自动发起对话
  nextTick(() => {
    const role = activeRole.value;
    composerText.value = role?.prompt || t("aiwenda.hello");
    void handleSendMessage();
  });
};

const closeRoleDialog = () => {
  showRoleDialog.value = false;
};

const confirmDialogRole = () => {
  if (pendingDialogRoleKey.value && pendingDialogRoleKey.value !== activeRoleKey.value) {
    activeRoleKey.value = pendingDialogRoleKey.value;
    resetChatSession();
  }
  closeRoleDialog();
};

const openRoleConfigDialog = (role?: AiwendaRoleCard) => {
  roleConfigEditingRoleId.value = role?.roleId || "";
  roleConfigTargetName.value = role?.name || "";
  resetRoleConfigForm();
  roleConfigForm.roleName = role?.name || "";
  roleConfigForm.prompt = role?.desc || "";
  showRoleConfigDialog.value = true;
};

const handleDeleteRole = async (role: AiwendaRoleCard) => {
  if (!role.roleId) return;
  try {
    await showConfirmDialog(
      t("aiwenda.deleteRoleMessage", { name: role.name }),
      t("aiwenda.deleteRoleTitle"),
      { confirmButtonText: t("aiwenda.confirmDelete"), cancelButtonText: t("aiwenda.cancel"), type: "warning" },
    );
  } catch {
    return;
  }
  try {
    await delOptQa(role.roleId);
    showSuccessMessage(t("aiwenda.roleDeleted"));
    void loadOptRoleList();
  } catch (error: unknown) {
    showErrorMessage(error instanceof Error && error.message ? error.message : t("aiwenda.deleteRoleFailed"));
  }
};

const closeRoleConfigDialog = () => {
  if (roleConfigSubmitting.value) return;
  showRoleConfigDialog.value = false;
  roleConfigEditingRoleId.value = "";
  roleConfigTargetName.value = "";
  resetRoleConfigForm();
};

const handleCreateRoleSubmit = async () => {
  const roleName = roleConfigForm.roleName.trim();
  const prompt = roleConfigForm.prompt.trim();

  if (!roleName) {
    showWarningMessage(t("aiwenda.inputRoleName"));
    return;
  }

  if (!prompt) {
    showWarningMessage(t("aiwenda.inputRolePrompt"));
    return;
  }

  roleConfigSubmitting.value = true;
  try {
    if (isEditingRoleConfig.value) {
      await editOptQa({
        roleId: roleConfigEditingRoleId.value,
        roleName,
        prompt,
      });
      showSuccessMessage(t("aiwenda.roleUpdated"));
    } else {
      await createOptQa({
        roleName,
        prompt,
      });
      showSuccessMessage(t("aiwenda.roleSaved"));
    }
    showRoleConfigDialog.value = false;
    roleConfigEditingRoleId.value = "";
    roleConfigTargetName.value = "";
    resetRoleConfigForm();
    void loadOptRoleList();
  } catch (error: unknown) {
    showErrorMessage(error instanceof Error && error.message ? error.message : t("aiwenda.saveRoleFailed"));
  } finally {
    roleConfigSubmitting.value = false;
  }
};

const chatListRef = ref<HTMLElement | null>(null);
const composerText = ref("");
const chatRequesting = ref(false);

// ---- 上传（composable） ----
const {
  uploadInputRef, aiUploadFile, aiUploading, aiUploadError,
  triggerUpload, clearUploadFile, handleRemoveFile, handleFileChange,
} = useAiUpload({ uploadAI, getFiles, deleteFiles });
// ---- 上传 end ----
const activeChatSessionId = ref("");
const activeChatAbortController = ref<AbortController | null>(null);

const createMessageId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const formatMessageTime = () => {
  const now = new Date();
  const period = now.getHours() < 12 ? t("aiwenda.morning") : t("aiwenda.afternoon");
  const hour = String(now.getHours()).padStart(2, "0");
  const minute = String(now.getMinutes()).padStart(2, "0");
  return `${period} ${hour}:${minute}`;
};

const scrollChatToBottom = async () => {
  await nextTick();
  const target = chatListRef.value;
  if (!target) return;
  target.scrollTo({ top: target.scrollHeight, behavior: "smooth" });
};

const scrollChatToTop = () => {
  const target = chatListRef.value;
  if (!target) return;
  target.scrollTo({ top: 0, behavior: "smooth" });
};

const showScrollUp = ref(false);
const showScrollDown = ref(false);

const updateScrollButtons = () => {
  const el = chatListRef.value;
  if (!el) {
    showScrollUp.value = false;
    showScrollDown.value = false;
    return;
  }
  const threshold = 50;
  const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;
  const canScroll = el.scrollHeight > el.clientHeight + threshold;
  // 不在底部 → 显示↓；在底部且有滚动空间 → 显示↑
  showScrollDown.value = !atBottom;
  showScrollUp.value = atBottom && canScroll;
};

const resolveOptQaSessionId = (payload: unknown): string => {
  if (!payload || typeof payload !== "object") return "";
  const record = payload as Record<string, unknown>;
  const directValue = record.sessionId || record.id;
  if (directValue) return String(directValue).trim();
  const data = record.data;
  if (data && typeof data === "object") {
    return resolveOptQaSessionId(data);
  }
  return "";
};

const enableThinking = ref(false);
const suggestedQuestions = ref<string[]>([]);

const normalizeSuggestedQuestionList = (value: unknown): string[] => {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return list
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }
      if (!item || typeof item !== "object") {
        return "";
      }
      const row = item as Record<string, unknown>;
      return String(
        row.question ||
          row.title ||
          row.content ||
          row.text ||
          row.name ||
          "",
      ).trim();
    })
    .filter(Boolean);
};

const extractOptQaSuggestions = (payload: unknown, depth = 0): string[] => {
  if (!payload || depth > 6) return [];
  if (Array.isArray(payload)) {
    for (let index = payload.length - 1; index >= 0; index -= 1) {
      const resolved = extractOptQaSuggestions(payload[index], depth + 1);
      if (resolved.length) {
        return resolved;
      }
    }
    return normalizeSuggestedQuestionList(payload);
  }
  if (typeof payload !== "object") return [];

  const row = payload as Record<string, unknown>;
  const directKeys = [
    "suggestions",
    "suggestedQuestions",
    "followUps",
    "followUpQuestions",
    "recommendQuestions",
    "questions",
  ];

  for (const key of directKeys) {
    const resolved = normalizeSuggestedQuestionList(row[key]);
    if (resolved.length) {
      return resolved;
    }
  }

  const nestedKeys = ["data", "result", "payload", "output", "message", "chunks"];
  for (const key of nestedKeys) {
    const resolved = extractOptQaSuggestions(row[key], depth + 1);
    if (resolved.length) {
      return resolved;
    }
  }

  return [];
};

const chatMessages = ref<AiwendaChatMessage[]>([]);

const canSendMessage = computed(
  () => (Boolean(composerText.value.trim()) || Boolean(aiUploadFile.value?.ossId)) && !chatRequesting.value
);

const lastAssistantMessage = computed(() => {
  for (let i = chatMessages.value.length - 1; i >= 0; i--) {
    if (chatMessages.value[i].role === "assistant") return chatMessages.value[i];
  }
  return null;
});

const handleSendMessage = async () => {
  const messageText = composerText.value.trim();
  const currentFile = aiUploadFile.value ? { ...aiUploadFile.value } : null;
  if (!messageText && !currentFile?.ossId) {
    showWarningMessage(t("aiwenda.inputMessageOrUpload"));
    return;
  }
  if (chatRequesting.value) return;

  const currentRole = activeRole.value;
  const abortController = new AbortController();
  const assistantMessage = reactive<AiwendaChatMessage>({
    id: createMessageId(),
    role: "assistant",
    content: t("aiwenda.thinking"),
    time: formatMessageTime(),
    pending: true,
  });

  chatMessages.value.push(
    {
      id: createMessageId(),
      role: "user",
      content: messageText || t("aiwenda.analyzeAttachment"),
      time: formatMessageTime(),
      ...(currentFile?.name ? { fileName: currentFile.name } : {}),
    },
    assistantMessage,
  );
  composerText.value = "";
  clearUploadFile();
  chatRequesting.value = true;
  suggestedQuestions.value = [];
  activeChatAbortController.value = abortController;
  await scrollChatToBottom();

  try {
    const response = await createOptAiChat(
      {
        sessionId: activeChatSessionId.value || undefined,
        roleId: currentRole?.roleId || undefined,
        message: messageText || t("aiwenda.analyzeAttachment"),
        enableThinking: enableThinking.value,
        ...(currentFile?.ossId ? { fileRefs: [{ fileId: currentFile.ossId, fileType: currentFile.fileType }] } : {}),
      } as any,
      {
        signal: abortController.signal,
        onChunk: (payload, fullText) => {
          if (!activeChatSessionId.value) {
            const sessionId = resolveOptQaSessionId(payload);
            if (sessionId) {
              activeChatSessionId.value = sessionId;
            }
          }
          if (!fullText) return;
          assistantMessage.content = fullText;
          void scrollChatToBottom();
        },
      },
    );

    const resolvedSessionId = resolveOptQaSessionId(response);
    if (resolvedSessionId) {
      activeChatSessionId.value = resolvedSessionId;
      emit("chat-session-ready", { sessionId: resolvedSessionId });
    }
    const resolvedText = String((response as any)?.text || "").trim();
    if (resolvedText) {
      assistantMessage.content = resolvedText;
    }
    const resolvedSuggestions = extractOptQaSuggestions(response);
    assistantMessage.suggestions = resolvedSuggestions;
    assistantMessage.pending = false;
    suggestedQuestions.value = resolvedSuggestions;
  } catch (error: unknown) {
    assistantMessage.pending = false;
    const isAbort = error instanceof DOMException && error.name === "AbortError";
    if (isAbort) {
      assistantMessage.stopped = true;
      if (!assistantMessage.content || assistantMessage.content === t("aiwenda.thinking")) {
        assistantMessage.content = t("aiwenda.answerStopped");
      }
    } else {
      assistantMessage.content =
        error instanceof Error && error.message
          ? t("aiwenda.replyFailedWithMessage", { message: error.message })
          : t("aiwenda.replyFailed");
    }
  } finally {
    chatRequesting.value = false;
    activeChatAbortController.value = null;
    void scrollChatToBottom();
    void loadHistorySessions();
  }
};

const handleComposerKeydown = (event: KeyboardEvent) => {
  if (event.key !== "Enter" || event.shiftKey) return;
  event.preventDefault();
  void handleSendMessage();
};

const handleStopChat = async () => {
  activeChatAbortController.value?.abort();
  activeChatAbortController.value = null;
  chatRequesting.value = false;
  if (activeChatSessionId.value) {
    try {
      await stopAiOptQa(activeChatSessionId.value);
    } catch {
      // 静默处理
    }
  }
};


const copyMessageContent = async (content: string) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(content);
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    showSuccessMessage(t("aiwenda.copied"));
  } catch {
    showErrorMessage(t("aiwenda.copyFailed"));
  }
};

const retryMessage = async (message: AiwendaChatMessage) => {
  const idx = chatMessages.value.findIndex((m) => m.id === message.id);
  if (idx < 1) return;
  const userMsg = chatMessages.value[idx - 1];
  if (!userMsg || userMsg.role !== "user") return;
  composerText.value = userMsg.content;
  suggestedQuestions.value = [];
  await nextTick();
  void handleSendMessage();
};

const showQuotaPopover = ref(false);
const quotaItems = ref<{ name: string; limit: string }[]>([]);

const loadQuotaInfo = async () => {
  try {
    const rows = await getAiQuotaDetail();
    const list = Array.isArray(rows) ? rows : [];
    quotaItems.value = list
      .filter((item): item is Record<string, unknown> => !!item && typeof item === "object")
      .map((item) => ({
        name: String(item.quotaName || item.name || t("aiwenda.unknown")),
        limit: String(
          isStudentView.value
            ? item.studentLimit ?? item.userLimit ?? item.limit ?? 0
            : item.teacherLimit ?? item.userLimit ?? item.limit ?? 0
        ),
      }));
  } catch {
    // 静默处理
  }
};

// ---- 历史记录 ----
type HistoryCard = {
  id: string;
  title: string;
  content: string;
  active?: boolean;
  pinned?: boolean;
};

const historyCards = ref<HistoryCard[]>([]);
const hoverMenuId = ref("");
const menuPosition = ref({ top: 0, left: 0 });
let closeMenuTimer: ReturnType<typeof setTimeout> | null = null;

const menuTargetCard = computed(() =>
  historyCards.value.find((c) => c.id === hoverMenuId.value) || null
);

const menuFixedStyle = computed(() => ({
  position: "fixed" as const,
  top: `${menuPosition.value.top}px`,
  left: `${menuPosition.value.left}px`,
  zIndex: 9999,
}));

const openMenuAt = (id: string, event: MouseEvent) => {
  cancelCloseMenu();
  hoverMenuId.value = id;
  const el = (event.currentTarget as HTMLElement);
  const rect = el.getBoundingClientRect();
  const menuHeight = 120;
  const spaceBelow = window.innerHeight - rect.bottom;
  if (spaceBelow < menuHeight) {
    menuPosition.value = { top: rect.top - menuHeight - 4, left: rect.right - 140 };
  } else {
    menuPosition.value = { top: rect.bottom + 4, left: rect.right - 140 };
  }
};

const scheduleCloseMenu = () => {
  closeMenuTimer = setTimeout(() => { hoverMenuId.value = ""; }, 120);
};
const cancelCloseMenu = () => {
  if (closeMenuTimer) { clearTimeout(closeMenuTimer); closeMenuTimer = null; }
};

const loadHistorySessions = async () => {
  try {
    const data = await getOptQaSessions();
    const list = Array.isArray(data) ? data : (data as any)?.rows || (data as any)?.data || [];
    historyCards.value = list
      .filter((item: any) => !!item && typeof item === "object" && (item.sessionId || item.id))
      .map((item: any) => ({
        id: String(item.sessionId || item.id || ""),
        title: String(item.title || item.sessionTitle || t("aiwenda.unnamedChat")),
        content: String(item.lastMessage || item.summary || item.content || ""),
        pinned: Boolean(item.pinned || item.isTop || item.top),
      }));
    // 标记当前活跃会话
    if (activeChatSessionId.value) {
      historyCards.value.forEach((c) => {
        c.active = c.id === activeChatSessionId.value;
      });
    }
  } catch {
    // 静默
  }
};

const handleHistoryClick = async (card: HistoryCard) => {
  if (card.id === activeChatSessionId.value) return;
  activeChatAbortController.value?.abort();
  activeChatAbortController.value = null;
  chatRequesting.value = false;

  try {
    const detail = await getOptQaDeatil(card.id);
    activeChatSessionId.value = card.id;
    emit("chat-session-ready", { sessionId: card.id });

    // 同步角色选中状态
    const detailObj = (detail && typeof detail === "object" ? detail : {}) as Record<string, unknown>;
    const sessionRoleId = String(detailObj.roleId || "").trim();
    if (sessionRoleId) {
      const matchedRole =
        roleCards.value.find((r) => r.roleId === sessionRoleId) ||
        extendedRoleCards.value.find((r) => r.roleId === sessionRoleId);
      if (matchedRole) {
        activeRoleKey.value = matchedRole.key;
      }
    }

    const messages: any[] = Array.isArray(detail)
      ? detail
      : (detailObj.messages || detailObj.data || []) as any[];
    chatMessages.value = messages
      .filter((m: any) => !!m && typeof m === "object")
      .map((m: any) => ({
        id: String(m.id || m.messageId || createMessageId()),
        role: String(m.role || "user") as "assistant" | "user",
        content: String(m.content || m.message || ""),
        time: String(m.time || m.createTime || ""),
        suggestions: extractOptQaSuggestions(m),
      }));
    const detailSuggestions = extractOptQaSuggestions(detail);
    const latestAssistantSuggestions = [...chatMessages.value]
      .reverse()
      .find((message) => message.role === "assistant" && message.suggestions?.length)
      ?.suggestions;
    suggestedQuestions.value = detailSuggestions.length
      ? detailSuggestions
      : latestAssistantSuggestions || [];
    historyCards.value.forEach((c) => { c.active = c.id === card.id; });
    await scrollChatToBottom();
  } catch (error: any) {
    showErrorMessage(error?.message || t("aiwenda.loadSessionFailed"));
  }
};

const handleHistoryRename = async (card: HistoryCard) => {
  hoverMenuId.value = "";
  let newTitle = "";
  try {
    const { value } = await showPromptDialog(t("aiwenda.renamePrompt"), t("aiwenda.renameTitle"), {
      confirmButtonText: t("aiwenda.confirm"),
      cancelButtonText: t("aiwenda.cancel"),
      inputValue: card.title,
      inputValidator: (v) => !!v?.trim() || t("aiwenda.nameRequired"),
    });
    newTitle = value.trim();
  } catch { return; }
  try {
    await titleOptQa(card.id, newTitle);
    await loadHistorySessions();
    showSuccessMessage(t("aiwenda.renameSuccess"));
  } catch (error: any) {
    showErrorMessage(error?.message || t("aiwenda.renameFailed"));
  }
};

const handleHistoryPin = async (card: HistoryCard) => {
  hoverMenuId.value = "";
  try {
    await topOptQa(card.id, card.pinned ? 0 : 1);
    await loadHistorySessions();
    showSuccessMessage(card.pinned ? t("aiwenda.unpinSuccess") : t("aiwenda.pinSuccess"));
  } catch (error: any) {
    showErrorMessage(error?.message || t("aiwenda.operationFailed"));
  }
};

const handleHistoryDelete = async (card: HistoryCard) => {
  hoverMenuId.value = "";
  try {
    await showConfirmDialog(t("aiwenda.deleteHistoryMessage"), t("aiwenda.tip"), {
      confirmButtonText: t("aiwenda.delete"),
      cancelButtonText: t("aiwenda.cancel"),
      type: "warning",
    });
  } catch { return; }
  try {
    await delAiOptQa(card.id);
    if (card.id === activeChatSessionId.value) {
      activeChatSessionId.value = "";
      chatMessages.value = [];
      suggestedQuestions.value = [];
    }
    await loadHistorySessions();
    showSuccessMessage(t("aiwenda.deleteSuccess"));
  } catch (error: any) {
    showErrorMessage(error?.message || t("aiwenda.deleteFailed"));
  }
};

const handleNewChatFromHistory = () => {
  resetChatSession();
  // 恢复默认角色
  const defaultKey = roleCards.value.find((r) => r.key !== "config")?.key || "assistant";
  activeRoleKey.value = defaultKey;
};
// ---- 历史记录 end ----
</script>

<style scoped src="../../pages/system/opt/aiwenda/aiwenda.scoped.css"></style>
<style src="../../pages/system/opt/aiwenda/aiwenda.global.css"></style>
<style scoped>
.aiwenda-page--embedded {
  min-width: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
}

.aiwenda-layout--embedded {
  display: block;
  width: 100%;
  min-width: 0;
  min-height: 0;
  height: 100%;
}

.aiwenda-page--embedded .aiwenda-main {
  min-height: 0;
  height: 100%;
  padding: 20px 20px 16px;
}

.aiwenda-page--embedded .aiwenda-content-grid {
  height: 100%;
  min-height: 0;
}

.aiwenda-page--embedded .aiwenda-workspace,
.aiwenda-page--embedded .aiwenda-history {
  min-height: 0;
}

.aiwenda-page--embedded .aiwenda-chat-list {
  min-height: 180px;
}

.aiwenda-page--embedded .aiwenda-composer {
  flex-shrink: 0;
}

.aiwenda-main--student {
  width: min(1920px, max(1280px, calc(100vw - 88px)));
  max-width: var(--aiwenda-shell-width);
  min-width: 1280px;
  margin: 0 auto;
  padding: 24px 0 28px;
  box-sizing: border-box;
}

.aiwenda-student-topbar {
  min-height: 32px;
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.aiwenda-student-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #667386;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  transition: color 0.2s ease;
}

.aiwenda-student-back:hover {
  color: #005bc2;
}

.aiwenda-student-back .material-symbols-outlined {
  font-size: 18px;
}

.aiwenda-main--student .aiwenda-content-grid {
  gap: 18px;
}

.aiwenda-agreement-inline {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}

@media (max-width: 1700px) {
  .aiwenda-main--student {
    width: min(1920px, max(1280px, calc(100vw - 72px)));
    padding-top: 20px;
  }
}

@media (max-width: 1500px) {
  .aiwenda-main--student {
    width: min(1920px, max(1280px, calc(100vw - 64px)));
    padding-top: 18px;
    padding-bottom: 24px;
  }

  .aiwenda-student-topbar {
    margin-bottom: 10px;
  }

  .aiwenda-main--student .aiwenda-content-grid {
    gap: 16px;
  }
}
</style>
