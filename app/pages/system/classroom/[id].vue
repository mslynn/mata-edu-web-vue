<template>
  <div ref="classroomPageRef" class="classroom-page" :style="classroomAdaptiveStyle">
    <!-- 顶部导航栏 -->
    <header class="classroom-header">
      <div class="header-left">
        <button class="back-btn" @click="handleBack">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <span class="class-time">
          <span class="time-label">{{ t("classroom.classTime") }}</span>
          <span class="time-value">{{ formatTime(classTime) }}</span>
        </span>
      </div>
      <div class="header-right">
        <button class="header-btn" @click="showStudentManageModal = true">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
          <span>{{ t("classroom.studentManage") }}</span>
        </button>
        <button
          class="header-btn"
          :class="{ active: isScreenSharing }"
          @click="toggleScreenShare"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
          <span>{{
            isScreenSharing ? t("classroom.stopShare") : t("classroom.screenShare")
          }}</span>
        </button>
        <button
          class="header-btn"
          :class="{ active: isFullscreenControl }"
          @click="toggleFullscreenControl"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
            />
          </svg>
          <span>{{ t("classroom.fullscreenControl") }}</span>
        </button>
        <span class="divider"></span>
        <button
          class="header-btn"
          :class="{ active: isBlackboardMode }"
          @click="toggleBlackboard"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
            <path d="M8 21h8" />
            <path d="M12 17v4" />
          </svg>
          <span>{{
            isBlackboardMode
              ? t("classroom.exitBlackboard")
              : t("classroom.switchToBlackboard")
          }}</span>
        </button>
        <span class="divider"></span>
        <button class="end-class-btn" @click="handleEndClass">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <span>{{ t("classroom.endClass") }}</span>
        </button>
      </div>
    </header>

    <!-- 主体内容 -->
    <div class="classroom-body" :class="{ 'blackboard-fullscreen': isBlackboardMode }">
      <!-- 学生快捷登录提示框 -->
      <div
        v-if="showLoginTip"
        class="login-tip-panel"
        :class="{ collapsed: loginTipCollapsed, 'over-modal': showStudentManageModal }"
      >
        <div class="tip-header">
          <div class="tip-header-left">
            <span class="tip-title">{{ t("classroom.studentQuickLogin") }}</span>
            <span class="tip-expire-inline"
              >{{ t("classroom.validFor2Hours") }}{{ expireTime
              }}{{ t("classroom.expire") }}</span
            >
          </div>
          <div class="tip-actions">
            <button
              class="tip-action-btn"
              @click="loginTipCollapsed = !loginTipCollapsed"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <path :d="loginTipCollapsed ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'" />
              </svg>
            </button>
            <button class="tip-action-btn" @click="showLoginTip = false">
              <svg
                width="16"
                height="16"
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
        </div>
        <div v-show="!loginTipCollapsed" class="tip-body">
          <div class="info-card code-card">
            <div class="code-row">
              <span class="code-label">{{ t("classroom.classCode") }}</span>
              <span class="code-value">{{ classCode }}</span>
            </div>
            <div class="code-row">
              <span class="code-label">{{ t("classroom.loginPassword") }}</span>
              <span class="code-value">{{ loginPassword }}</span>
            </div>
            <button class="copy-btn card-copy" @click="copyClassInfo">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <span>{{ t("classroom.copy") }}</span>
            </button>
          </div>
          <p class="tip-footer">{{ t("classroom.viewLoginStatusTip") }}</p>
        </div>
      </div>

      <!-- 中间预览区 -->
      <main class="preview-area">
        <div class="preview-content">
          <!-- 黑板模式（优先显示，即使在屏幕分享时也显示） -->
          <div v-if="isBlackboardMode" class="blackboard-wrapper">
            <FabricBoard />
            <!-- 屏幕分享状态小提示 -->
            <div v-if="isScreenSharing" class="share-indicator">
              <span class="indicator-dot"></span>
              <span>{{ t("classroom.sharing") }}</span>
            </div>
          </div>
          <!-- 文档预览区域 -->
          <div
            v-else-if="activeSidebarPanel === 'task'"
            class="w-full h-full bg-white flex flex-col"
          >
            <div v-if="selectedTask" class="h-full w-full flex flex-col">
              <div
                v-if="isFreeCoding && !isTaskIssued"
                class="h-full w-full bg-[#F3F3F3] flex flex-col items-center justify-center px-6 py-6 text-center"
              >
                <div class="text-[#444] leading-[1.35] mb-6">
                  <div class="text-[16px] font-medium">
                    {{ t("taskManagement.description1") }}
                  </div>
                  <div class="text-[16px] font-medium">
                    {{ t("taskManagement.description2") }}
                  </div>
                </div>

                <div
                  class="w-full max-w-[720px] flex flex-wrap justify-center gap-x-10 gap-y-6"
                >
                  <div
                    v-for="editor in editorsList"
                    :key="editor.id"
                    class="flex flex-col items-center"
                  >
                    <div
                      class="w-[190px] rounded-[14px] overflow-hidden cursor-pointer border transition-all duration-200 bg-white"
                      :class="
                        selectedEditor === editor.id
                          ? 'border-[#2EA9DF] shadow-[0_8px_20px_rgba(46,169,223,0.2)]'
                          : 'border-[#BDBDBD] hover:border-[#95CAE3]'
                      "
                      @click="selectedEditor = editor.id"
                    >
                      <div
                        class="h-[128px] bg-[#F5F5F5] flex items-center justify-center"
                      >
                        <img
                          :src="editor.cover"
                          :alt="editor.name"
                          class="w-[72px] h-[72px] object-contain"
                        />
                      </div>
                      <div
                        class="h-[56px] bg-[#EAEAEA] px-3 flex items-center justify-center"
                      >
                        <div
                          class="text-[16px] leading-[1.15] text-[#3B3B3B] whitespace-pre-line"
                        >
                          {{ editor.name }}
                        </div>
                      </div>
                    </div>

                    <label
                      class="mt-2.5 flex items-center gap-1.5 cursor-pointer select-none"
                      @click.stop="selectedEditor = editor.id"
                    >
                      <div
                        class="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors"
                        :class="
                          selectedEditor === editor.id
                            ? 'border-[#2EA9DF] bg-[#2EA9DF]'
                            : 'border-[#BDBDBD] bg-white'
                        "
                      >
                        <svg
                          v-if="selectedEditor === editor.id"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M5 12l4 4 10-10"
                            stroke="white"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                      </div>
                      <span class="text-[14px] text-[#666]">{{
                        t("taskManagement.pushToStudents")
                      }}</span>
                    </label>
                  </div>
                </div>

                <div class="mt-6">
                  <MButton
                    type="primary"
                    class="!bg-[#2EA9DF] !text-white hover:!bg-[#1e9bd3] !h-9 !px-6 !text-[14px] shadow-md active:scale-95 transition-all"
                    :class="{
                      '!bg-gray-200 !text-gray-400 !shadow-none !cursor-not-allowed hover:!bg-gray-200':
                        !selectedEditor || taskIssuing,
                    }"
                    :disabled="!selectedEditor || taskIssuing"
                    @click="handleFreeCodingIssue"
                  >
                    {{ t("taskManagement.issueTask") }}
                  </MButton>
                </div>
              </div>

              <div
                v-else-if="isTaskIssued"
                class="w-full flex-1 flex flex-col min-h-0 overflow-visible"
              >
                <div
                  class="px-6 py-4 flex items-center justify-between bg-white border-b border-gray-100 overflow-visible relative z-50"
                >
                  <div class="flex items-center text-sm text-gray-600">
                    <span
                      >{{
                        issueType === "group"
                          ? t("taskManagement.currentGroupSubmitted")
                          : t("taskManagement.currentStudentSubmitted")
                      }}:</span
                    >
                    <span class="text-[#1890FF] font-medium mx-1">{{
                      submittedCount
                    }}</span>
                    <span
                      >{{ t("taskManagement.itemUnit") }},
                      {{ t("taskManagement.unsubmitted") }}:</span
                    >
                    <span class="text-[#FF4D4F] font-medium mx-1">{{
                      unsubmittedCount
                    }}</span>
                    <span>{{ t("taskManagement.itemUnit") }}</span>
                  </div>

                  <div class="flex items-center gap-3">
                    <template v-if="isExerciseTask">
                      <template v-if="isBatchMode">
                        <MButton
                          class="!bg-white !text-[#FF4D4F] !border-[#FF4D4F] hover:!bg-red-50 px-4 py-1.5 h-9 shadow-sm"
                          @click="exitBatchMode"
                        >
                          {{ t("user.cancelBatchOperation") }}
                        </MButton>
                      </template>
                      <template v-else>
                        <div class="flex items-center gap-2 text-sm text-gray-600">
                          <span>{{ t("taskManagement.answerAnalysis") }}</span>
                          <button
                            class="relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none"
                            :class="
                              answerAnalysisEnabled ? 'bg-[#005BC2]' : 'bg-gray-300'
                            "
                            @click="toggleAnswerAnalysis"
                          >
                            <span
                              class="absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transition-all duration-200"
                              :class="answerAnalysisEnabled ? 'left-6' : 'left-1'"
                            ></span>
                          </button>
                        </div>

                        <MButton
                          class="!bg-white !text-[#FF4D4F] !border-gray-200 hover:!bg-red-50 hover:!border-red-200 px-4 py-1.5 h-9 shadow-sm"
                          @click="showTaskWithdrawModal = true"
                        >
                          {{ t("taskManagement.withdrawTask") }}
                        </MButton>

                        <MButton
                          class="!bg-white !text-gray-600 !border-gray-200 hover:!bg-gray-50 px-4 py-1.5 h-9 shadow-sm"
                          @click="enterBatchMode"
                        >
                          {{ t("taskManagement.batchOperation") }}
                        </MButton>

                        <MButton
                          class="!bg-white !text-[#005BC2] !border-gray-200 hover:!bg-blue-50 hover:!border-[#005BC2] px-4 py-1.5 h-9 shadow-sm"
                          @click="handleRefreshList"
                        >
                          {{ t("taskManagement.refreshList") }}
                        </MButton>
                      </template>
                    </template>

                    <template
                      v-else-if="isUploadTask || isFreeCodingLikeTask || isAiPracticeTask"
                    >
                      <MButton
                        class="!bg-white !text-[#FF4D4F] !border-gray-200 hover:!bg-red-50 hover:!border-red-200 px-4 py-1.5 h-9 shadow-sm"
                        @click="showTaskWithdrawModal = true"
                      >
                        {{ t("taskManagement.withdrawTask") }}
                      </MButton>

                      <MButton
                        class="!bg-white !text-[#005BC2] !border-gray-200 hover:!bg-blue-50 hover:!border-[#005BC2] px-4 py-1.5 h-9 shadow-sm"
                        @click="handleRefreshList"
                      >
                        {{ t("taskManagement.refreshList") }}
                      </MButton>
                    </template>

                    <template v-else>
                      <div
                        class="px-3 py-1.5 bg-gray-50 text-gray-400 text-sm rounded-md border border-gray-200 flex items-center gap-2 cursor-not-allowed select-none h-9"
                      >
                        <span
                          class="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] px-1.5 py-0.5 rounded font-medium"
                          >AI</span
                        >
                        {{ t("taskManagement.qaPushed") }}
                      </div>

                      <MButton
                        class="!bg-white !text-[#005BC2] !border-gray-200 hover:!bg-blue-50 hover:!border-[#005BC2] px-4 py-1.5 h-9 shadow-sm"
                        @click="handleRefreshList"
                      >
                        {{ t("taskManagement.refreshList") }}
                      </MButton>

                      <div class="w-[105px]">
                        <MSelect
                          v-model="moreActionValue"
                          :options="moreActionOptions"
                          :placeholder="t('taskManagement.moreActions')"
                          trigger="hover"
                          placement="bottom-center"
                          dropdown-class="w-[160px]"
                          @update:model-value="handleMoreAction"
                        />
                      </div>
                    </template>
                  </div>
                </div>

                <div class="flex-1 flex flex-col min-h-0 bg-white">
                  <div
                    v-if="(isUploadTask || isFreeCodingLikeTask) && isTaskIssued"
                    class="mx-6 mt-4 px-4 py-2.5 bg-[#E6F7FF] border border-[#91D5FF] rounded-md flex items-center gap-2"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      class="text-[#1890FF] shrink-0"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        stroke-width="2"
                      />
                      <path
                        d="M12 8v4M12 16h.01"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                      />
                    </svg>
                    <span class="text-sm text-[#1890FF]">{{
                      t("taskManagement.uploadTaskHint")
                    }}</span>
                  </div>

                  <div
                    class="flex-1 px-6 py-4 overflow-hidden flex flex-col min-h-0 relative"
                  >
                    <div
                      v-if="refreshingTaskList"
                      class="absolute inset-0 z-20 bg-white/70 flex items-center justify-center rounded-lg"
                    >
                      <svg
                        class="animate-spin h-8 w-8 text-[#005BC2]"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          class="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          stroke-width="4"
                        />
                        <path
                          class="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                    </div>

                    <MTable
                      :columns="currentColumns"
                      :data="filteredTaskData"
                      class="rounded-lg overflow-hidden border border-gray-100 task-student-table"
                      :show-index="true"
                      :selectable="isBatchMode && isExerciseTask"
                      :selected-keys="selectedRowKeys"
                      :selectable-filter="batchSelectableFilter"
                      @select="handleTableSelect"
                      @select-all="handleTableSelectAll"
                    >
                      <template #header-submissionStatus="{ column }">
                        <MFilterPopover
                          v-model="submissionFilter"
                          :options="submissionFilterOptions"
                        >
                          <template #trigger>
                            <div
                              class="flex items-center justify-center gap-1 cursor-pointer hover:text-[#005BC2] transition-colors"
                            >
                              {{ column.title }}
                              <svg
                                width="10"
                                height="6"
                                viewBox="0 0 10 6"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              >
                                <path d="M1 1l4 4 4-4" />
                              </svg>
                            </div>
                          </template>
                        </MFilterPopover>
                      </template>

                      <template #header-grade="{ column }">
                        <div
                          class="relative group flex items-center justify-center gap-1"
                        >
                          <span>{{ column.title }}</span>
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#999"
                            stroke-width="2"
                            class="cursor-help"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                          </svg>
                          <div
                            class="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 hidden group-hover:block"
                          >
                            <div
                              class="bg-black/90 text-white text-xs px-4 py-3 rounded-md shadow-lg relative text-center w-[280px]"
                            >
                              <div
                                class="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-black/90 rotate-45"
                              ></div>
                              <div class="mb-2 leading-relaxed">
                                {{ t("taskManagement.gradeTooltipTitle") }}
                              </div>
                              <div class="space-y-0.5 text-gray-300">
                                <div>[1%-10%] 0.5</div>
                                <div>[11%-20%] 1</div>
                                <div>[21%-30%] 1.5</div>
                                <div>[31%-40%] 2</div>
                                <div>[41%-50%] 2.5</div>
                                <div>[51%-60%] 3</div>
                                <div>[61%-70%] 3.5</div>
                                <div>[71%-80%] 4</div>
                                <div>[81%-90%] 4.5</div>
                                <div>[91%-100%] 5</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </template>

                      <template #cell-submissionStatus="{ row }">
                        <span
                          class="px-2 py-1 rounded text-xs"
                          :class="
                            isSubmittedStatus(row.submissionStatus)
                              ? 'bg-[#E6F7FF] text-[#1890FF]'
                              : 'bg-[#FFF1F0] text-[#FF4D4F]'
                          "
                        >
                          {{
                            row.submissionStatus === "resubmitted"
                              ? t("taskManagement.resubmitted")
                              : isSubmittedStatus(row.submissionStatus)
                              ? t("taskManagement.submitted")
                              : t("taskManagement.unsubmitted")
                          }}
                        </span>
                      </template>

                      <template #cell-scoreTotal="{ row }">
                        <span class="text-sm text-gray-600">{{
                          row.scoreTotal || "-"
                        }}</span>
                      </template>

                      <template #cell-grade="{ row }">
                        <StarRating
                          :model-value="row.grade || 0"
                          :size="16"
                          wrapper-class="justify-center"
                          readonly
                        />
                      </template>

                      <template #cell-teacherScore="{ row }">
                        <span class="text-sm text-gray-600">
                          {{ formatTeacherScoreDisplay(row.teacherScore) }}
                        </span>
                      </template>

                      <template #cell-action="{ row }">
                        <div class="flex items-center justify-center gap-2">
                          <template
                            v-if="
                              isExerciseTask && isSubmittedStatus(row.submissionStatus)
                            "
                          >
                            <button
                              class="px-3 py-1 text-xs text-[#005BC2] border border-[#005BC2] rounded hover:bg-[#F4F8FF] transition-colors"
                              @click="handleViewAndGrade(row)"
                            >
                              {{ t("taskManagement.view") }}
                            </button>
                            <button
                              class="px-3 py-1 text-xs text-[#005BC2] border border-[#005BC2] rounded hover:bg-[#F4F8FF] transition-colors"
                              @click="handleReturnToRedo(row)"
                            >
                              {{ t("taskManagement.returnToRedo") }}
                            </button>
                          </template>
                          <template
                            v-else-if="
                              isFreeCodingLikeTask &&
                              isSubmittedStatus(row.submissionStatus)
                            "
                          >
                            <button
                              class="px-4 py-1.5 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                              @click="handleViewAndScore(row)"
                            >
                              {{ t("taskManagement.viewAndScore") }}
                            </button>
                          </template>
                          <template v-else-if="isSubmittedStatus(row.submissionStatus)">
                            <button
                              class="px-3 py-1 text-xs text-[#005BC2] border border-[#005BC2] rounded hover:bg-[#F4F8FF] transition-colors"
                              @click="handleViewTaskDetail(row)"
                            >
                              {{ t("taskManagement.view") }}
                            </button>
                          </template>
                        </div>
                      </template>

                      <template #empty>
                        <div
                          class="flex flex-col items-center justify-center py-20 text-gray-400 text-sm"
                        >
                          {{ t("common.noData") }}
                        </div>
                      </template>
                    </MTable>
                  </div>

                  <div
                    v-if="isBatchMode && isExerciseTask"
                    class="shrink-0 border-t border-gray-200 bg-white px-6 py-3 flex items-center justify-between"
                  >
                    <div class="flex items-center gap-4">
                      <label
                        class="flex items-center gap-2 cursor-pointer text-sm text-gray-600"
                      >
                        <div
                          class="w-4 h-4 rounded border flex items-center justify-center cursor-pointer transition-colors"
                          :class="
                            isAllSelected
                              ? 'bg-[#005BC2] border-[#005BC2]'
                              : 'border-gray-300 bg-white'
                          "
                          @click="handleSelectAllCheckbox"
                        >
                          <svg
                            v-if="isAllSelected"
                            width="10"
                            height="8"
                            viewBox="0 0 10 8"
                            fill="none"
                          >
                            <path
                              d="M1 4L3.5 6.5L9 1"
                              stroke="white"
                              stroke-width="1.5"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            />
                          </svg>
                        </div>
                        {{ t("class.selectAll") }}
                      </label>
                      <span class="text-sm text-gray-500">
                        {{
                          t("taskManagement.selectedCount", {
                            count: selectedRowKeys.length,
                          })
                        }}
                      </span>
                    </div>
                    <div class="flex items-center gap-3">
                      <button
                        class="flex items-center gap-1.5 px-4 py-1.5 text-sm text-[#005BC2] hover:text-[#004a9f] transition-colors"
                        @click="handleBatchReturnToRedo"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                        >
                          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                          <path d="M3 3v5h5" />
                        </svg>
                        {{ t("taskManagement.batchReturnToRedo") }}
                      </button>
                      <button
                        class="px-4 py-1.5 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                        @click="exitBatchMode"
                      >
                        {{ t("user.cancelBatchOperation") }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div
                v-else
                class="flex-1 flex items-center justify-center w-full h-full bg-white"
              >
                <div
                  class="flex w-full max-w-[560px] flex-col items-center px-6 text-center"
                >
                  <Transition name="icon-fade" mode="out-in">
                    <svg
                      :key="selectedTaskKey"
                      width="100"
                      height="100"
                      viewBox="0 0 64 64"
                      fill="none"
                      class="mb-[34px] text-black"
                    >
                      <rect
                        x="16"
                        y="9"
                        width="24"
                        height="36"
                        rx="4.8"
                        stroke="currentColor"
                        stroke-width="3.6"
                      />
                      <path
                        d="M23 19h10M21 27.5h14M23 36h8"
                        stroke="currentColor"
                        stroke-width="3.6"
                        stroke-linecap="round"
                      />
                      <circle
                        cx="43"
                        cy="39"
                        r="11"
                        fill="white"
                        stroke="currentColor"
                        stroke-width="3.6"
                      />
                      <path
                        d="M38.7 39.2l2.9 3.1 6-7"
                        stroke="currentColor"
                        stroke-width="3.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </Transition>

                  <h2 class="mb-[22px] text-[24px] font-bold leading-none text-[#122B49]">
                    {{ t("taskManagement.taskNotIssued") }}
                  </h2>
                  <p
                    class="mb-[48px] max-w-[500px] text-[14px] leading-[2.3] text-[#364A63]"
                  >
                    {{ t("taskManagement.taskNotIssuedDesc") }}
                  </p>

                  <div class="flex items-center gap-[22px]">
                    <MButton
                      type="primary"
                      class="!h-[40px] !w-[122px] !rounded-[4px] !border-0 !bg-[#005BC2] !px-0 !text-[16px] !font-medium !text-white hover:!bg-[#004a9f]"
                      @click="openIssueModal"
                    >
                      {{ t("taskManagement.issueTask") }}
                    </MButton>
                    <MButton
                      class="!h-[40px] !w-[122px] !rounded-[4px] !border !border-[#D9DEE7] !bg-white !px-0 !text-[16px] !font-medium !text-[#2F3D52] hover:!border-[#c7ced8] hover:!bg-[#f8fafc]"
                      @click="handleViewTaskDetail"
                    >
                      {{ t("taskManagement.viewDetails") }}
                    </MButton>
                  </div>
                </div>
              </div>
            </div>

            <div
              v-else
              class="flex-1 flex items-center justify-center text-sm text-gray-400"
            >
              {{ t("common.noData") }}
            </div>
          </div>
          <div v-else class="classroom-richtext-view">
            <div class="classroom-richtext-header">
              <div class="classroom-richtext-meta">
                <span class="classroom-richtext-course">{{
                  currentCourseName || t("course.courseResource")
                }}</span>
                <span class="classroom-richtext-divider">/</span>
                <span class="classroom-richtext-chapter">{{
                  currentChapterName || t("common.noData")
                }}</span>
              </div>
            </div>
            <div v-if="lessonPlanLoading" class="preview-loading">
              <div class="spinner"></div>
              <span>{{ t("classroom.loading") }}</span>
            </div>
            <div
              v-else-if="lessonPlanHtml"
              class="lesson-plan-surface classroom-lesson-plan-surface"
            >
              <ShadowRichTextRenderer
                class="lesson-plan-content classroom-lesson-plan-content"
                :html="lessonPlanHtml"
              />
            </div>
            <div v-else class="empty-preview">
              <p>{{ t("common.noData") }}</p>
            </div>
          </div>
        </div>
      </main>
    </div>

    <Transition name="drawer">
      <aside v-if="!isBlackboardMode && resourceDrawerVisible" class="resource-sidebar">
        <div class="resource-sidebar__inner">
          <div class="resource-sidebar__nav">
            <button
              class="resource-nav-item"
              :class="{ active: activeResourceTab === 'resource' }"
              @click="activeResourceTab = 'resource'"
            >
              <span class="resource-nav-item__icon">
                <svg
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
              </span>
              <span class="resource-nav-item__label">{{
                t("classroom.courseware")
              }}</span>
            </button>

            <button
              class="resource-nav-item"
              :class="{ active: activeResourceTab === 'task' }"
              @click="activeResourceTab = 'task'"
            >
              <span class="resource-nav-item__icon">
                <svg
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
              </span>
              <span class="resource-nav-item__label">{{ t("classroom.task") }}</span>
            </button>
          </div>

          <div class="resource-sidebar__panel">
            <div class="resource-sidebar__body">
              <template v-if="activeResourceTab === 'resource'">
                <div class="resource-sidebar__resource-card">
                  <div class="resource-sidebar__resource-title">
                    {{ currentChapterName || t("classroom.courseware") }}
                  </div>
                  <div class="resource-sidebar__resource-desc">
                    {{ currentCourseName || t("course.courseResource") }}
                  </div>
                </div>
              </template>

              <template v-else>
                <div v-if="taskLoading" class="resource-sidebar__empty">
                  {{ t("classroom.loading") }}
                </div>
                <div
                  v-else-if="visibleTaskGroups.length === 0"
                  class="resource-sidebar__empty"
                >
                  {{ t("common.noData") }}
                </div>
                <div
                  v-else
                  v-for="group in visibleTaskGroups"
                  :key="getTaskGroupKey(group)"
                  class="resource-section"
                >
                  <button
                    class="section-header"
                    @click="toggleTaskGroup(getTaskGroupKey(group))"
                  >
                    <svg
                      class="section-arrow"
                      :class="{ expanded: expandedGroups[getTaskGroupKey(group)] }"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                    <span>{{ getTaskGroupLabel(group) }}</span>
                  </button>

                  <div
                    v-if="expandedGroups[getTaskGroupKey(group)]"
                    class="section-content"
                  >
                    <template v-if="(group.resourceList || []).length > 0">
                      <div
                        v-for="(task, taskIndex) in group.resourceList || []"
                        :key="getTaskItemSelectKey(task, group, taskIndex)"
                        class="resource-item"
                        :class="{
                          active:
                            selectedTaskKey ===
                            getTaskItemSelectKey(task, group, taskIndex),
                        }"
                        @click="selectTask(task, group, taskIndex)"
                      >
                        <div class="item-info">
                          <span class="item-name">{{ getTaskDisplayName(task) }}</span>
                        </div>
                      </div>
                    </template>
                    <div
                      v-else
                      class="resource-sidebar__empty resource-sidebar__empty--inline"
                    >
                      {{ getTaskGroupEmptyText(group) }}
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </aside>
    </Transition>

    <button
      v-if="!isBlackboardMode"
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

    <!-- 发送课件弹窗 -->
    <SendCoursewareModal
      :visible="showSendCoursewareModal"
      :class-id="route.query.classId as string"
      :peer-id="teacherPeerId"
      :unsent-list="unsentCoursewareList"
      :sent-list="sentCoursewareList"
      @close="showSendCoursewareModal = false"
      @send="(ids) => updateCoursewareSentStatus(ids, true)"
      @recall="(ids) => updateCoursewareSentStatus(ids, false)"
    />

    <!-- 学生管理弹窗 -->
    <StudentManageModal
      :visible="showStudentManageModal"
      :class-id="route.query.classId as string"
      :initial-quick-login-data="quickLoginDataForModal"
      @close="showStudentManageModal = false"
      @quick-login-change="handleQuickLoginChange"
    />

    <TaskIssueModal
      v-model="showTaskIssueModal"
      :class-name="currentClassName"
      :task-name="currentTaskLabel"
      :has-ai-settings="!isUploadTask && !isExerciseTask"
      :is-free-coding="isFreeCoding"
      :editor-name="selectedEditor"
      @confirm-group="handleIssueGroup"
      @confirm-student="handleIssueStudent"
    />

    <TaskWithdrawModal v-model="showTaskWithdrawModal" @confirm="handleWithdrawConfirm" />

    <ExerciseDetailModal
      v-model="showTaskExerciseDetailModal"
      :exercise-id="currentTaskExerciseId"
      :task-id="taskViewTaskId"
    />
    <ViewAndScoreModal
      :visible="showTaskViewScoreModal"
      :row-data="currentTaskScoreRow"
      :has-next-submission="hasNextSubmission"
      @close="showTaskViewScoreModal = false"
      @save="handleScoreSave"
      @next="handleScoreNext"
    />

    <MModal
      v-model="showTaskReturnToRedoModal"
      custom-width="420px"
      :show-footer="false"
      :show-close="false"
      content-class="!p-0"
    >
      <div class="p-6 relative">
        <button
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          @click="showTaskReturnToRedoModal = false"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <h3 class="text-center text-lg font-medium text-[#4D4D4D] mb-6">
          {{ t("taskManagement.returnToRedoConfirmTitle") }}
        </h3>
        <p class="text-[#4D4D4D] text-center mb-8 px-4 whitespace-pre-line">
          {{ t("taskManagement.returnToRedoConfirmContent") }}
        </p>
        <div class="flex items-center justify-center gap-4">
          <button
            class="w-[136px] h-[44px] border border-[#005BC2] rounded-lg text-[#005BC2] hover:bg-[#F4F8FF]"
            @click="showTaskReturnToRedoModal = false"
          >
            {{ t("common.cancel") }}
          </button>
          <button
            class="w-[136px] h-[44px] bg-[#005BC2] text-white rounded-lg hover:bg-[#004a9f]"
            @click="confirmTaskReturnToRedo"
          >
            {{ t("common.confirm") }}
          </button>
        </div>
      </div>
    </MModal>

    <!-- 下课确认弹窗 -->
    <MModal
      v-model="showEndClassModal"
      custom-width="420px"
      :show-footer="false"
      :show-close="false"
      content-class="!p-0"
    >
      <div class="p-6 relative">
        <button
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          @click="showEndClassModal = false"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <h3 class="text-center text-lg font-medium text-[#4D4D4D] mb-6">
          {{ t("classroom.endClassConfirmTitle") }}
        </h3>
        <p class="text-[#4D4D4D] mb-8 px-4">
          {{ t("classroom.endClassConfirmContent") }}
        </p>
        <div class="flex items-center justify-center gap-4">
          <button
            class="w-[136px] h-[44px] border border-gray-300 rounded-lg text-[#4D4D4D] hover:bg-gray-50"
            @click="showEndClassModal = false"
          >
            {{ t("common.cancel") }}
          </button>
          <button
            class="w-[136px] h-[44px] bg-[#005BC2] text-white rounded-lg hover:bg-[#004a9f]"
            @click="confirmEndClass"
          >
            {{ t("common.confirm") }}
          </button>
        </div>
      </div>
    </MModal>

    <!-- 返回确认弹窗（从教师首页进入时显示） -->
    <MModal
      v-model="showBackConfirmModal"
      custom-width="420px"
      :show-footer="false"
      :show-close="false"
      content-class="!p-0"
    >
      <div class="p-6 relative">
        <button
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          @click="showBackConfirmModal = false"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <h3 class="text-center text-lg font-medium text-[#4D4D4D] mb-6">
          {{ t("common.tips") }}
        </h3>
        <p class="text-[#4D4D4D] text-center mb-8 px-4">
          {{ t("classroom.backConfirmContent") }}
        </p>
        <div class="flex items-center justify-center gap-4">
          <button
            class="w-[136px] h-[44px] border border-[#3EAEFF] rounded-lg text-[#3EAEFF] hover:bg-blue-50"
            @click="showBackConfirmModal = false"
          >
            {{ t("common.cancel") }}
          </button>
          <button
            class="w-[136px] h-[44px] bg-[#3EAEFF] text-white rounded-lg hover:bg-[#2E9EEF]"
            @click="confirmBack"
          >
            {{ t("classroom.leaveClassroom") }}
          </button>
        </div>
      </div>
    </MModal>

    <MModal
      v-model="showClassDurationLimitModal"
      custom-width="420px"
      :show-footer="false"
      :show-close="false"
      content-class="!p-0"
    >
      <div class="p-6 relative">
        <button
          class="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          @click="handleClassDurationLimitConfirm"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <h3 class="text-center text-lg font-medium text-[#4D4D4D] mb-6">
          {{ t("common.tips") }}
        </h3>
        <p class="text-[#4D4D4D] text-center mb-8 px-4">
          {{ t("classroom.classDurationLimitReached") }}
        </p>
        <div class="flex items-center justify-center">
          <button
            class="w-[136px] h-[44px] bg-[#3EAEFF] text-white rounded-lg hover:bg-[#2E9EEF]"
            @click="handleClassDurationLimitConfirm"
          >
            {{ t("common.confirm") }}
          </button>
        </div>
      </div>
    </MModal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch } from "vue";
import { usePeerJS } from "~/composables/usePeerJS";
import { useTeacher } from "~/composables/api/useTeacher";
import { cursorAdmin } from "~/composables/api/curosr";
import { taskmanagementcenterApi } from "~/composables/api/taskmanagement";
import { ElMessage } from "~/components/ui";
import { useI18n } from "vue-i18n";
import { scoreToStars } from "~/utils/star-rating";
import ShadowRichTextRenderer from "~/components/ShadowRichTextRenderer.vue";
import StudentManageModal from "../../../../StudentManageModal.vue";

import docIcon from "~/assets/images/doc.png";
import pptIcon from "~/assets/images/ppt.png";
import pdfIcon from "~/assets/images/pdf.png";
import xlsIcon from "~/assets/images/xls.png";
import mp4Icon from "~/assets/images/mp4.png";
import pngIcon from "~/assets/images/png.png";
import mcIcon from "~/assets/images/mc.png";
import morenIcon from "~/assets/images/moren.png";
import tool1Cover from "~/assets/images/tool1.png";
import tool2Cover from "~/assets/images/tool2.svg";

definePageMeta({ layout: "blank" });

const { t } = useI18n();
const route = useRoute();
const config = useRuntimeConfig();
const taskApi = taskmanagementcenterApi();
const { getCursorDetail } = cursorAdmin();
const { endClass, stopQuickLogin, createQuickLogin } = useTeacher();
const { getQuickLoginInfo } = useTeacher();

const signalingUrl =
  (config.public.signalingUrl as string) || "ws://192.168.0.55:8001/resource/websocket";
const peerJS = usePeerJS();

let notifyWs: WebSocket | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let classBeginBroadcastTimer: ReturnType<typeof setInterval> | null = null;
let notifyReconnectTimer: ReturnType<typeof setTimeout> | null = null;
let classroomPageResizeObserver: ResizeObserver | null = null;
let isTeacherClassroomUnmounted = false;
const teacherPeerId = ref("");
const classroomPageRef = ref<HTMLElement | null>(null);
const CLASS_DURATION_LIMIT_SECONDS = 2 * 60 * 60;
const CLASS_BEGIN_BROADCAST_INTERVAL = 3000;
let hasClassDurationLimitTriggered = false;

const classroomLayoutWidth = ref(1360);

const getClassroomLayoutWidth = () => {
  if (typeof window === "undefined") {
    return 1360;
  }

  const clientWidth = document.documentElement?.clientWidth || 0;
  const pageClientWidth = classroomPageRef.value?.clientWidth || 0;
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

const syncClassroomLayoutWidth = () => {
  classroomLayoutWidth.value = getClassroomLayoutWidth();
};

const classroomShellWidth = computed(() => {
  if (classroomLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(classroomLayoutWidth.value))}px`;
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(classroomLayoutWidth.value * 0.9))
  )}px`;
});

const classroomAdaptiveStyle = computed(() => ({
  "--classroom-shell-width": classroomShellWidth.value,
}));

// 课堂计时（秒）
const classTime = ref(0);

const formatTime = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h.toString().padStart(2, "0")}:${m
    .toString()
    .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
};

const resourceDrawerVisible = ref(false);
const activeResourceTab = ref<"resource" | "task">("resource");
const lessonPlanLoading = ref(false);
const lessonPlanHtml = ref("");
const currentCourseName = ref("");
const currentChapterName = ref("");

// 屏幕分享状态（使用 PeerJS composable 的状态）
const isScreenSharing = computed(() => peerJS.isScreenSharing.value);

// 黑板模式
const isBlackboardMode = ref(false);

// 全屏管控
const isFullscreenControl = ref(false);

// 发送课件弹窗
const showSendCoursewareModal = ref(false);

// 学生管理弹窗
const showStudentManageModal = ref(false);

// 下课确认弹窗
const showEndClassModal = ref(false);
const showClassDurationLimitModal = ref(false);

// 传给学生管理弹窗的快捷登录数据
const quickLoginDataForModal = ref<
  { classCode: string; classCodePwd: string; expirationDate: string } | undefined
>();

type QuickLoginInfo = {
  classCode: string;
  classCodePwd?: string;
  expirationDate?: string;
};

const TEACHER_QUICK_LOGIN_STORAGE_KEY = "teacher_quick_login_info";

const getStoredQuickLoginInfo = (): QuickLoginInfo | null => {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem(TEACHER_QUICK_LOGIN_STORAGE_KEY);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored);
    const expireAt = Number(parsed?.expireAt || 0);
    if (expireAt && Date.now() > expireAt) {
      localStorage.removeItem(TEACHER_QUICK_LOGIN_STORAGE_KEY);
      return null;
    }

    const storedInfo: QuickLoginInfo = {
      classCode: String(parsed?.classCode || ""),
      classCodePwd: String(parsed?.classCodePwd || ""),
      expirationDate: String(parsed?.expirationDate || ""),
    };

    return storedInfo.classCode ? storedInfo : null;
  } catch {
    localStorage.removeItem(TEACHER_QUICK_LOGIN_STORAGE_KEY);
    return null;
  }
};

const syncStoredQuickLoginInfo = (data?: QuickLoginInfo | null) => {
  if (typeof window === "undefined") return;

  if (!data?.classCode) {
    localStorage.removeItem(TEACHER_QUICK_LOGIN_STORAGE_KEY);
    return;
  }

  localStorage.setItem(
    TEACHER_QUICK_LOGIN_STORAGE_KEY,
    JSON.stringify({
      classCode: data.classCode || "",
      classCodePwd: data.classCodePwd || "",
      expirationDate: data.expirationDate || "",
      expireAt: Date.now() + 2 * 60 * 60 * 1000,
    })
  );
};

// 学生快捷登录提示
const showLoginTip = ref(true);
const loginTipCollapsed = ref(false);
const classCode = ref("");
const loginPassword = ref("");
const expireTime = ref("");

const applyQuickLoginInfo = (data?: QuickLoginInfo | null) => {
  if (data && data.classCode) {
    classCode.value = data.classCode || "";
    loginPassword.value = data.classCodePwd || "";
    expireTime.value = data.expirationDate || "";
    quickLoginDataForModal.value = {
      classCode: data.classCode || "",
      classCodePwd: data.classCodePwd || "",
      expirationDate: data.expirationDate || "",
    };
    syncStoredQuickLoginInfo(data);
    showLoginTip.value = true;
    return;
  }

  classCode.value = "";
  loginPassword.value = "";
  expireTime.value = "";
  quickLoginDataForModal.value = undefined;
  syncStoredQuickLoginInfo(null);
  showLoginTip.value = false;
};

// 加载快捷登录信息
const loadQuickLoginInfo = async () => {
  const stored = getStoredQuickLoginInfo();
  if (stored?.classCode) {
    applyQuickLoginInfo(stored);
    return;
  }

  try {
    const data = await getQuickLoginInfo();
    applyQuickLoginInfo(data);
  } catch (error) {
    console.error("加载快捷登录信息失败:", error);
    showLoginTip.value = false;
  }
};

const handleQuickLoginChange = (data?: QuickLoginInfo | null) => {
  if (data === null) {
    applyQuickLoginInfo(null);
    return;
  }

  if (data?.classCode) {
    applyQuickLoginInfo(data);
    loginTipCollapsed.value = false;
    return;
  }

  const stored = getStoredQuickLoginInfo();
  if (stored?.classCode) {
    applyQuickLoginInfo(stored);
    loginTipCollapsed.value = false;
    return;
  }

  loadQuickLoginInfo();
};

// 自动开启快捷登录（从开课流程进入时）
const autoEnableQuickLogin = async () => {
  const classId = route.query.classId as string;
  if (!classId) return;

  const stored = getStoredQuickLoginInfo();
  if (stored?.classCode) {
    applyQuickLoginInfo(stored);
    loginTipCollapsed.value = false;
    return;
  }

  try {
    const currentQuickLogin = await getQuickLoginInfo();
    if (currentQuickLogin?.classCode) {
      applyQuickLoginInfo(currentQuickLogin);
      loginTipCollapsed.value = false;
      return;
    }
  } catch (error) {
    console.error("获取快捷登录状态失败:", error);
  }

  try {
    const data = await createQuickLogin(classId);
    if (data && data.classCode) {
      applyQuickLoginInfo(data);
      loginTipCollapsed.value = false;
    }
  } catch (error) {
    console.error("自动开启快捷登录失败:", error);
  }
};

const copyClassInfo = () => {
  const text = `${t("classroom.classCode")}${classCode.value}\n${t(
    "classroom.loginPassword"
  )}${loginPassword.value}`;
  navigator.clipboard.writeText(text);
  alert(t("classroom.classInfoCopied"));
};

const toggleBlackboard = () => {
  isBlackboardMode.value = !isBlackboardMode.value;
};

// 全屏管控 - 向学生端发送全屏指令
const toggleFullscreenControl = () => {
  isFullscreenControl.value = !isFullscreenControl.value;
  const classId = route.query.classId as string;

  if (notifyWs && notifyWs.readyState === WebSocket.OPEN) {
    const msg = JSON.stringify({
      type: "CLASS_INTERACTION",
      peerId: classId,
      action: isFullscreenControl.value ? "fullscreen_enter" : "fullscreen_exit",
    });
    notifyWs.send(msg);
    // 璋冭瘯鏃ュ織
  }

  if (isFullscreenControl.value) {
    // 璋冭瘯鏃ュ織
  } else {
    // 璋冭瘯鏃ュ織
  }
};

const toggleScreenShare = async () => {
  if (isScreenSharing.value) {
    stopScreenShare();
  } else {
    await startScreenShare();
  }
};

const startScreenShare = async () => {
  // 使用 PeerJS 开始屏幕分享
  const success = await peerJS.startScreenShare();
  if (success) {
    const classId = route.query.classId as string;
    // 璋冭瘯鏃ュ織
    // 璋冭瘯鏃ュ織

    // 屏幕分享开始后，通过 WebSocket 通知所有学生
    if (notifyWs && notifyWs.readyState === WebSocket.OPEN) {
      const msg = JSON.stringify({
        type: "SCREEN_SHARE_START",
        peerId: classId,
        teacherPeerId: teacherPeerId.value,
      });
      notifyWs.send(msg);
      // 璋冭瘯鏃ュ織
    }

    // 学生收到通知后会主动连接老师请求屏幕分享
    // 老师在 usePeerJS 的 connection 事件中处理学生请求并呼叫学生
    // 璋冭瘯鏃ュ織
  }
};

const stopScreenShare = () => {
  // 使用 PeerJS 停止屏幕分享
  peerJS.stopScreenShare();
  // 璋冭瘯鏃ュ織

  // 通知学生端屏幕分享已停止
  const classId = route.query.classId as string;
  if (notifyWs && notifyWs.readyState === WebSocket.OPEN) {
    const msg = JSON.stringify({
      type: "SCREEN_SHARE_STOP",
      peerId: classId,
    });
    notifyWs.send(msg);
    // 璋冭瘯鏃ュ織
  }
};

// 资源列表（从接口获取）
interface ResourceItem {
  id: string;
  name: string;
  type: string;
  resourceUrl?: string;
  isSent?: boolean;
}
const resourceList = ref<ResourceItem[]>([]);
const resourceLoading = ref(false);

interface ClassroomChapterItem {
  id: string;
  name: string;
  lessonPlan: string;
}

const classroomChapterList = ref<ClassroomChapterItem[]>([]);

// 未发送和已发送的课件列表（供弹窗使用）
const unsentCoursewareList = computed(() =>
  resourceList.value.filter((item) => !item.isSent)
);
const sentCoursewareList = computed(() =>
  resourceList.value.filter((item) => item.isSent)
);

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
    console.error("解析课堂 lessonPlan 失败:", error);
    return decoded.replace(/<!--\s*MATA_LESSON_BLOCK:[\s\S]+?-->/g, "").trim();
  }
};

const renderLessonPlan = async () => {
  lessonPlanLoading.value = true;
  try {
    const currentChapterId = String(route.params.id || "");
    const currentChapter = classroomChapterList.value.find(
      (chapter) => chapter.id === currentChapterId
    );
    lessonPlanHtml.value = normalizeLessonPlanHtml(currentChapter?.lessonPlan || "");
  } finally {
    lessonPlanLoading.value = false;
  }
};

const loadClassroomCourseDetail = async () => {
  try {
    const courseId = String(route.query.courseId || "").trim();
    if (!courseId) return;

    const data = await getCursorDetail(courseId);
    if (!data) return;

    currentCourseName.value = data.courseName || "";
    classroomChapterList.value = (data.chapterList || []).map(
      (chapter: any, idx: number) => ({
        id: String(chapter.chapterId || idx + 1),
        name: chapter.chapterName || `章节${idx + 1}`,
        lessonPlan: String(chapter.lessonPlan || ""),
      })
    );

    const currentChapterId = String(route.params.id || "");
    currentChapterName.value =
      classroomChapterList.value.find((chapter) => chapter.id === currentChapterId)
        ?.name || "";
  } catch (error) {
    console.error("加载课堂课程详情失败:", error);
  }
};

// 课件接口
const { getCoursewareList } = useTeacher();
const loadResourceList = async () => {
  const chapterId = route.params.id as string;
  const classId = route.query.classId as string;
  if (!chapterId) return;

  resourceLoading.value = true;
  try {
    const data = await getCoursewareList({ chapterId });
    if (data && Array.isArray(data)) {
      resourceList.value = data.map((item: any) => ({
        id: String(item.resourceId),
        name: item.fileName || item.resourceName || t("classroom.unnamedFile"),
        type: getFileExtension(item.fileName || ""),
        resourceUrl: item.resourceUrl || "",
        isSent: item.isSent || false,
      }));

      // 自动选中课件：优先选中上次选中的，否则选中第一个
      if (resourceList.value.length > 0) {
        const storageKey = `classroom_selected_resource_${classId}_${chapterId}`;
        const lastSelectedId = localStorage.getItem(storageKey);

        let targetResource = null;
        if (lastSelectedId) {
          // 尝试找到上次选中的课件
          targetResource = resourceList.value.find((item) => item.id === lastSelectedId);
        }

        // 如果没有上次选中的，或者上次选中的已不存在，选中第一个
        if (!targetResource) {
          targetResource = resourceList.value[0];
        }

        if (targetResource) {
          await selectResource(targetResource);
        }
      }
    }
  } catch (error) {
    console.error("加载课件列表失败:", error);
  } finally {
    resourceLoading.value = false;
  }
};

// 更新课件发送状态
const updateCoursewareSentStatus = (ids: string[], isSent: boolean) => {
  resourceList.value.forEach((item) => {
    if (ids.includes(item.id)) {
      item.isSent = isSent;
    }
  });
};

// 获取文件扩展名
const getFileExtension = (fileName: string) => {
  return fileName.split(".").pop()?.toLowerCase() || "";
};

const activeResource = ref("");

// 根据文件名获取文件类型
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
    ucd: "ucd",
    mc: "mc",
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    bmp: "image",
    webp: "image",
    svg: "image",
    mp4: "video",
    mov: "video",
    webm: "video",
  };
  return typeMap[ext] || "default";
};

// 左侧面板：课件 / 任务
const activeSidebarPanel = ref<"courseware" | "task">("courseware");

// 任务列表（与 taskmanagement 保持同一接口）
interface TaskResourceItem {
  resourceId?: string | number | null;
  id?: string | number | null;
  taskId?: string | number | null;
  fileName?: string;
  resourceName?: string;
  distributeType?: number | null;
  [key: string]: any;
}
interface TaskCategoryGroup {
  resourceCategory: number;
  resourceName?: string;
  resourceList?: TaskResourceItem[];
}

const taskListData = ref<TaskCategoryGroup[]>([]);
const taskLoading = ref(false);
const taskIssuing = ref(false);
const selectedTaskKey = ref("");
const selectedTaskMeta = ref<{ task: TaskResourceItem; category: number } | null>(null);
const distributeTypeOverrides = ref<Record<string, number>>({});

const getTaskIdentity = (task: TaskResourceItem | null | undefined): string | null => {
  const candidates = [task?.resourceId, task?.id, task?.taskId];
  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined) continue;
    const value = String(candidate).trim();
    if (value) return value;
  }
  return null;
};

const setDistributeTypeOverride = (
  task: TaskResourceItem | null | undefined,
  distributeType: number
) => {
  const key = getTaskIdentity(task);
  if (!key) return;
  distributeTypeOverrides.value[key] = distributeType;
};

const clearDistributeTypeOverride = (task: TaskResourceItem | null) => {
  if (!task) return;
  const key = getTaskIdentity(task);
  if (!key) return;
  delete distributeTypeOverrides.value[key];
};

const selectedEditor = ref("vincibot");
const showTaskIssueModal = ref(false);
const showTaskWithdrawModal = ref(false);
const editorsList = computed(() => [
  { id: "vincibot", name: "Matatacode\n(VinciBot)", cover: tool1Cover },
  { id: "nous", name: "Matatacode\n(Nous)", cover: tool2Cover },
]);
const resolveFreeCodingFileType = (): "vinci" | "nous" =>
  selectedEditor.value === "nous" ? "nous" : "vinci";

const visibleTaskGroups = computed(() => {
  return taskListData.value.filter(
    (group) =>
      group && group.resourceCategory !== null && group.resourceCategory !== undefined
  );
});

const taskCategoryLabelMap: Record<number, string> = {
  10: "classroom.aiPracticeTask",
  11: "classroom.customExercise",
  6: "classroom.classExercise",
  12: "classroom.freeCoding",
  7: "classroom.studentCodingTask",
  9: "classroom.personalUploadTask",
};

const taskCategoryEmptyTextMap: Record<number, string> = {
  6: "classroom.noClassExercise",
  7: "classroom.noStudentCodingTask",
  9: "classroom.noPersonalUploadTask",
};

const getTaskGroupKey = (group: TaskCategoryGroup) => {
  return `task_group_${String(group.resourceCategory)}`;
};

const getTaskGroupLabel = (group: TaskCategoryGroup) => {
  if (group.resourceName) return group.resourceName;
  const i18nKey = taskCategoryLabelMap[Number(group.resourceCategory)];
  return i18nKey ? t(i18nKey) : t("classroom.task");
};

const getTaskGroupEmptyText = (group: TaskCategoryGroup) => {
  const i18nKey = taskCategoryEmptyTextMap[Number(group.resourceCategory)];
  return i18nKey ? t(i18nKey) : t("common.noData");
};

const getTaskDisplayName = (task: TaskResourceItem) => {
  return task.fileName || task.resourceName || "-";
};

const getTaskItemSelectKey = (
  task: TaskResourceItem,
  group: TaskCategoryGroup,
  index: number
) => {
  const id = task.resourceId ?? task.id ?? task.taskId ?? index;
  return `${group.resourceCategory}_${String(id)}`;
};

const selectedTask = computed(() => {
  if (!selectedTaskMeta.value) return null;
  const task = selectedTaskMeta.value.task;
  const key = getTaskIdentity(task);
  const overrideDistributeType = key ? distributeTypeOverrides.value[key] : undefined;
  return {
    ...task,
    distributeType:
      overrideDistributeType === 1 || overrideDistributeType === 2
        ? overrideDistributeType
        : task.distributeType,
    resourceCategory: selectedTaskMeta.value.category,
  };
});

const currentTaskLabel = computed(() => {
  if (!selectedTaskMeta.value) return "";
  return getTaskDisplayName(selectedTaskMeta.value.task);
});

const currentClassName = computed(() => {
  const queryClassName = String(route.query.className || "").trim();
  if (queryClassName) {
    return decodeURIComponent(queryClassName);
  }
  return String(route.query.classId || "");
});

const isIssuedDistributeType = (distributeType: any) => {
  const dt = Number(distributeType);
  return dt === 1 || dt === 2;
};

const isTaskIssued = computed(() =>
  isIssuedDistributeType(selectedTask.value?.distributeType)
);
const issueTypeFromApi = computed(() => {
  const dt = Number(selectedTask.value?.distributeType);
  if (dt === 2) return "group";
  if (dt === 1) return "student";
  return "group";
});
const issueType = computed({
  get: () => issueTypeFromApi.value,
  set: () => {},
});

const isCustomExercise = computed(
  () => Number(selectedTask.value?.resourceCategory) === 11
);
const isClassExercise = computed(
  () => Number(selectedTask.value?.resourceCategory) === 6
);
const isExerciseTask = computed(() => isCustomExercise.value || isClassExercise.value);
const isAiPracticeTask = computed(
  () => Number(selectedTask.value?.resourceCategory) === 10
);
const isUploadTask = computed(() => false);
const isFreeCoding = computed(() => Number(selectedTask.value?.resourceCategory) === 12);
const isStudentCodingTask = computed(
  () => Number(selectedTask.value?.resourceCategory) === 7
);
const isFreeCodingLikeTask = computed(
  () => isFreeCoding.value || isStudentCodingTask.value
);

const isSubmittedStatus = (status: string) => {
  return status === "submitted" || status === "resubmitted";
};

const resolveSelectedResourceId = (): string | null => {
  const task = selectedTask.value as any;
  const candidates = [task?.resourceId, task?.id, task?.taskId];
  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined) continue;
    const value = String(candidate).trim();
    if (!value) continue;
    return value;
  }
  return null;
};

const resolveIssuedTaskName = (): string => {
  const task = selectedTask.value as any;
  return String(task?.fileName || "").trim();
};

const resolveSelectedExerciseId = (): string | null => {
  const task = selectedTask.value as any;
  const candidates = [task?.exerciseId, task?.resourceId, task?.id, task?.taskId];
  for (const candidate of candidates) {
    if (candidate === null || candidate === undefined) continue;
    const value = String(candidate).trim();
    if (!value) continue;
    return value;
  }
  return null;
};

const currentTaskExerciseId = computed(() => resolveSelectedExerciseId());
const showTaskExerciseDetailModal = ref(false);
const taskViewTaskId = ref<string | null>(null);
const showTaskViewScoreModal = ref(false);
const currentTaskScoreRow = ref<any>(null);
const showTaskReturnToRedoModal = ref(false);
const returnToRedoRow = ref<any>(null);

const groupTaskData = ref<any[]>([]);
const submissionFilter = ref("all");
const filteredTaskData = computed(() => {
  if (submissionFilter.value === "all") return groupTaskData.value;
  return groupTaskData.value.filter(
    (item) => item.submissionStatus === submissionFilter.value
  );
});

const submittedCount = computed(
  () =>
    groupTaskData.value.filter((item) => isSubmittedStatus(item.submissionStatus)).length
);
const unsubmittedCount = computed(
  () =>
    groupTaskData.value.filter((item) => !isSubmittedStatus(item.submissionStatus)).length
);

const groupTaskColumns = computed(() => [
  {
    key: "groupName",
    title: t("taskManagement.groupName"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "leader",
    title: t("taskManagement.leader"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "members",
    title: t("taskManagement.members"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "submissionStatus",
    title: t("taskManagement.submissionStatus"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "duration",
    title: t("taskManagement.durationMinutes"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "submissionTime",
    title: t("taskManagement.submissionTime"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "qaStatus",
    title: t("taskManagement.qaPushStatus"),
    align: "center" as const,
    width: "130px",
  },
  {
    key: "action",
    title: t("common.operation"),
    align: "center" as const,
    width: "140px",
  },
]);

const studentTaskColumns = computed(() => [
  {
    key: "studentName",
    title: t("taskManagement.studentName"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "studentAccount",
    title: t("taskManagement.studentAccount"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "submissionStatus",
    title: t("taskManagement.submissionStatus"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "duration",
    title: t("taskManagement.durationMinutes"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "submissionTime",
    title: t("taskManagement.submissionTime"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "qaStatus",
    title: t("taskManagement.qaPushStatus"),
    align: "center" as const,
    width: "130px",
  },
  {
    key: "action",
    title: t("common.operation"),
    align: "center" as const,
    width: "140px",
  },
]);

const aiPracticeStudentColumns = computed(() =>
  studentTaskColumns.value.filter((col: any) => col.key !== "qaStatus")
);
const aiPracticeGroupColumns = computed(() =>
  groupTaskColumns.value.filter((col: any) => col.key !== "qaStatus")
);

const customExerciseColumns = computed(() => [
  {
    key: "studentName",
    title: t("taskManagement.studentName"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "studentAccount",
    title: t("taskManagement.studentAccount"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "submissionStatus",
    title: t("taskManagement.submissionStatus"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "scoreTotal",
    title: t("taskManagement.scoreTotal"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "duration",
    title: t("taskManagement.durationMinutes"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "submissionTime",
    title: t("taskManagement.submissionTime"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "grade",
    title: t("taskManagement.grade"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "action",
    title: t("common.operation"),
    align: "center" as const,
    width: "180px",
  },
]);

const uploadTaskStudentColumns = computed(() => [
  {
    key: "studentName",
    title: t("taskManagement.studentName"),
    align: "center" as const,
    width: "120px",
  },
  {
    key: "studentAccount",
    title: t("taskManagement.studentAccount"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "submissionStatus",
    title: t("taskManagement.submissionStatus"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "duration",
    title: t("taskManagement.durationMinutes"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "submissionTime",
    title: t("taskManagement.submissionTime"),
    align: "center" as const,
    width: "160px",
  },
  {
    key: "teacherScore",
    title: t("taskManagement.teacherScore"),
    align: "center" as const,
    width: "160px",
  },
  {
    key: "action",
    title: t("common.operation"),
    align: "center" as const,
    width: "120px",
  },
]);

const uploadTaskGroupColumns = computed(() => [
  {
    key: "groupName",
    title: t("taskManagement.groupName"),
    align: "center" as const,
    width: "150px",
  },
  {
    key: "submissionStatus",
    title: t("taskManagement.submissionStatus"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "duration",
    title: t("taskManagement.durationMinutes"),
    align: "center" as const,
    width: "100px",
  },
  {
    key: "submissionTime",
    title: t("taskManagement.submissionTime"),
    align: "center" as const,
    width: "160px",
  },
  {
    key: "teacherScore",
    title: t("taskManagement.teacherScore"),
    align: "center" as const,
    width: "160px",
  },
  {
    key: "action",
    title: t("common.operation"),
    align: "center" as const,
    width: "120px",
  },
]);

const currentColumns = computed(() => {
  if (isExerciseTask.value) {
    return customExerciseColumns.value;
  }
  if (isUploadTask.value || isFreeCodingLikeTask.value) {
    return issueType.value === "group"
      ? uploadTaskGroupColumns.value
      : uploadTaskStudentColumns.value;
  }
  if (isAiPracticeTask.value) {
    return issueType.value === "group"
      ? aiPracticeGroupColumns.value
      : aiPracticeStudentColumns.value;
  }
  return issueType.value === "group" ? groupTaskColumns.value : studentTaskColumns.value;
});

const normalizeTeacherScore = (value: unknown): number | null => {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "string" && !value.trim()) {
    return null;
  }
  const score = Number(value);
  if (!Number.isFinite(score) || score < 0) {
    return null;
  }
  return score;
};

const formatTeacherScoreDisplay = (value: unknown) => {
  const score = normalizeTeacherScore(value);
  if (score === null) return "-";
  return `${Number(score.toFixed(1))}${t("viewScore.point")}`;
};

const submissionFilterOptions = computed(() => {
  const options: Array<{ label: string; value: string }> = [
    { label: t("common.all"), value: "all" },
    { label: t("taskManagement.submitted"), value: "submitted" },
    { label: t("taskManagement.unsubmitted"), value: "unsubmitted" },
  ];
  if (isUploadTask.value || isFreeCodingLikeTask.value) {
    options.push({ label: t("taskManagement.resubmitted"), value: "resubmitted" });
  }
  return options;
});

const moreActionValue = ref("");
const moreActionOptions = computed(() => [
  { label: t("taskManagement.viewTaskFileDetails"), value: "view" },
  { label: t("taskManagement.withdrawTask"), value: "withdraw" },
]);
const handleMoreAction = (val: string | number | null) => {
  if (val === "view") {
    handleViewTaskDetail();
  } else if (val === "withdraw") {
    showTaskWithdrawModal.value = true;
  }
  moreActionValue.value = "";
};

const hasNextSubmission = computed(() => {
  if (!currentTaskScoreRow.value) return false;
  const currentIndex = groupTaskData.value.findIndex(
    (row) => row.id === currentTaskScoreRow.value?.id
  );
  return groupTaskData.value
    .slice(currentIndex + 1)
    .some((row) => isSubmittedStatus(row.submissionStatus));
});

const answerAnalysisEnabled = ref(false);
const refreshingTaskList = ref(false);

const isBatchMode = ref(false);
const selectedRowKeys = ref<(string | number)[]>([]);
const batchSelectableFilter = (row: any) => isSubmittedStatus(row.submissionStatus);
const selectableRows = computed(() =>
  groupTaskData.value.filter((row) => isSubmittedStatus(row.submissionStatus))
);

const enterBatchMode = () => {
  isBatchMode.value = true;
  selectedRowKeys.value = [];
};
const exitBatchMode = () => {
  isBatchMode.value = false;
  selectedRowKeys.value = [];
};
const isAllSelected = computed(() => {
  if (!selectableRows.value.length) return false;
  return selectableRows.value.every((row) => selectedRowKeys.value.includes(row.id));
});
const handleTableSelect = (keys: Array<string | number>) => {
  selectedRowKeys.value = keys;
};
const handleTableSelectAll = (selected: boolean) => {
  selectedRowKeys.value = selected ? selectableRows.value.map((row) => row.id) : [];
};
const handleSelectAllCheckbox = () => {
  selectedRowKeys.value = isAllSelected.value
    ? []
    : selectableRows.value.map((row) => row.id);
};

const fetchStudentTaskList = async () => {
  const resourceId = resolveSelectedResourceId();
  const classId = String(route.query.classId || "");
  if (!resourceId || !classId) return;
  try {
    const data = await taskApi.getStudentTaskList({ resourceId, classId });
    groupTaskData.value = (data || []).map((item: any, index: number) => {
      const status = Number(item.status);
      const submissionStatus =
        status === 1 ? "submitted" : status === 2 ? "resubmitted" : "unsubmitted";
      return {
        id: item.taskId || item.id || `${item.studentNumber || item.studentId || index}`,
        studentName: item.studentName || "-",
        studentAccount: item.studentNumber || "-",
        groupName: item.groupName || "-",
        leader: item.groupLeader || item.leader || "-",
        members: item.groupMembers || item.members || "-",
        submissionStatus,
        scoreTotal:
          item.score !== null && item.score !== undefined
            ? `${item.score}/${item.totalScore ?? "-"}`
            : "-",
        duration: item.taskDuration || "-",
        submissionTime: item.taskEndTime || "-",
        qaStatus: item.qaStatusText || item.qaStatus || "-",
        grade: scoreToStars(item.score, item.totalScore),
        teacherScore: normalizeTeacherScore(item.score ?? item.teacherScore),
        graded: Boolean(item.graded),
        _raw: item,
      };
    });
  } catch (error) {
    console.error("加载任务学生列表失败:", error);
    groupTaskData.value = [];
  }
};

const handleRefreshList = async () => {
  refreshingTaskList.value = true;
  try {
    await fetchStudentTaskList();
  } finally {
    refreshingTaskList.value = false;
  }
};

const toggleAnswerAnalysis = () => {
  answerAnalysisEnabled.value = !answerAnalysisEnabled.value;
  if (answerAnalysisEnabled.value) {
    ElMessage.success(t("taskManagement.answerAnalysisEnabled"));
  } else {
    ElMessage.success(t("taskManagement.answerAnalysisDisabled"));
  }
};

const openIssueModal = () => {
  showTaskIssueModal.value = true;
};

const TASK_ISSUE_ACTION = "question";
const TASK_REVOKE_ACTION = "question_revoke";
const TASK_REDO_ACTION = "question_redo";

const broadcastTaskNotice = (
  action: string,
  distributeType?: number,
  taskName?: string
) => {
  const classId = String(route.query.classId || "");
  const courseId = String(route.query.courseId || "");
  const chapterId = String(route.params.id || "");
  const task = selectedTask.value;

  if (!classId || !chapterId) return;
  if (!notifyWs || notifyWs.readyState !== WebSocket.OPEN) return;

  const msg = JSON.stringify({
    type: "CLASS_INTERACTION",
    peerId: classId,
    action,
    classId,
    courseId,
    chapterId,
    taskId: task?.taskId ?? null,
    resourceId: task?.resourceId ?? task?.id ?? task?.taskId ?? null,
    taskName:
      taskName ?? (currentTaskLabel.value || task?.resourceName || task?.fileName || ""),
    resourceCategory: task?.resourceCategory ?? null,
    distributeType: distributeType ?? task?.distributeType ?? null,
  });

  notifyWs.send(msg);
};

const handleIssueGroup = async (taskName?: string) => {
  const resourceId = resolveSelectedResourceId();
  const classId = String(route.query.classId || "");
  if (!resourceId || !classId) {
    ElMessage.warning(t("taskManagement.noDataSelectedTip"));
    return;
  }
  taskIssuing.value = true;
  try {
    if (isFreeCoding.value) {
      const normalizedTaskName = String(taskName || "").trim();
      await taskApi.bindFreeDistribute({
        classId,
        resourceId,
        taskName: normalizedTaskName,
        fileType: resolveFreeCodingFileType(),
        distributeType: 2,
      });
      setDistributeTypeOverride(selectedTaskMeta.value?.task, 2);
      showTaskIssueModal.value = false;
      ElMessage.success(t("taskManagement.issueTaskSuccess"));
      broadcastTaskNotice(TASK_ISSUE_ACTION, 2, normalizedTaskName);
      await loadTaskList();
      await fetchStudentTaskList();
      return;
    }
    await taskApi.bindDistributer({
      classId,
      resourceId: String(resourceId),
      taskName: resolveIssuedTaskName(),
      distributeType: 2,
    });
    setDistributeTypeOverride(selectedTaskMeta.value?.task, 2);
    showTaskIssueModal.value = false;
    ElMessage.success(t("taskManagement.issueTaskSuccess"));
    broadcastTaskNotice(TASK_ISSUE_ACTION, 2);
    await loadTaskList();
    await fetchStudentTaskList();
  } catch (error: any) {
    console.error("小组任务下发失败:", error);
  } finally {
    taskIssuing.value = false;
  }
};

const handleIssueStudent = async (taskName?: string) => {
  const resourceId = resolveSelectedResourceId();
  const classId = String(route.query.classId || "");
  if (!resourceId || !classId) {
    ElMessage.warning(t("taskManagement.noDataSelectedTip"));
    return;
  }
  taskIssuing.value = true;
  try {
    if (isFreeCoding.value) {
      const normalizedTaskName = String(taskName || "").trim();
      await taskApi.bindFreeDistribute({
        classId,
        resourceId,
        taskName: normalizedTaskName,
        fileType: resolveFreeCodingFileType(),
        distributeType: 1,
      });
      setDistributeTypeOverride(selectedTaskMeta.value?.task, 1);
      showTaskIssueModal.value = false;
      ElMessage.success(t("taskManagement.issueTaskSuccess"));
      broadcastTaskNotice(TASK_ISSUE_ACTION, 1, normalizedTaskName);
      await loadTaskList();
      await fetchStudentTaskList();
      return;
    }
    await taskApi.bindDistributer({
      classId,
      resourceId: String(resourceId),
      taskName: resolveIssuedTaskName(),
      distributeType: 1,
    });
    setDistributeTypeOverride(selectedTaskMeta.value?.task, 1);
    showTaskIssueModal.value = false;
    ElMessage.success(t("taskManagement.issueTaskSuccess"));
    broadcastTaskNotice(TASK_ISSUE_ACTION, 1);
    await loadTaskList();
    await fetchStudentTaskList();
  } catch (error: any) {
    console.error("学生任务下发失败:", error);
  } finally {
    taskIssuing.value = false;
  }
};

const handleFreeCodingIssue = async () => {
  const resourceId = resolveSelectedResourceId();
  const classId = String(route.query.classId || "");
  if (!resourceId || !classId) {
    ElMessage.warning(t("taskManagement.noDataSelectedTip"));
    return;
  }
  showTaskIssueModal.value = true;
  return;
  taskIssuing.value = true;
  try {
    await taskApi.bindDistributer({
      classId,
      resourceId: String(resourceId),
      taskName: resolveIssuedTaskName(),
      distributeType: 1,
    });
    setDistributeTypeOverride(selectedTaskMeta.value?.task, 1);
    ElMessage.success(t("taskManagement.issueTaskSuccess"));
    broadcastTaskNotice(TASK_ISSUE_ACTION, 1);
    await loadTaskList();
    await fetchStudentTaskList();
  } catch (error: any) {
    console.error("自由编程任务下发失败:", error);
  } finally {
    taskIssuing.value = false;
  }
};

const handleWithdrawConfirm = async () => {
  const resourceId = resolveSelectedResourceId();
  const classId = String(route.query.classId || "");
  if (!resourceId || !classId) {
    ElMessage.warning(t("taskManagement.noDataSelectedTip"));
    return;
  }
  try {
    await taskApi.bindWithdrawr({
      classId,
      resourceId,
      distributeType: issueTypeFromApi.value === "group" ? 2 : 1,
    });
    broadcastTaskNotice(TASK_REVOKE_ACTION, issueTypeFromApi.value === "group" ? 2 : 1);
    clearDistributeTypeOverride(selectedTaskMeta.value?.task || null);
    showTaskWithdrawModal.value = false;
    ElMessage.success(t("taskManagement.withdrawSuccess"));
    await loadTaskList();
    groupTaskData.value = [];
    exitBatchMode();
  } catch (error: any) {
    console.error("撤回任务失败:", error);
  }
};

const handleViewAndGrade = (row: any) => {
  taskViewTaskId.value = row?._raw?.taskId ? String(row._raw.taskId) : null;
  showTaskExerciseDetailModal.value = true;
};

const handleViewTaskDetail = (row?: any) => {
  taskViewTaskId.value = row?._raw?.taskId ? String(row._raw.taskId) : null;
  showTaskExerciseDetailModal.value = true;
};

const handleViewAndScore = (row: any) => {
  currentTaskScoreRow.value = row;
  showTaskViewScoreModal.value = true;
};

const handleScoreSave = () => {
  showTaskViewScoreModal.value = false;
};

const handleScoreNext = () => {
  const currentIndex = groupTaskData.value.findIndex(
    (row) => row.id === currentTaskScoreRow.value?.id
  );
  const nextRow = groupTaskData.value
    .slice(currentIndex + 1)
    .find((row) => isSubmittedStatus(row.submissionStatus));
  if (nextRow) {
    currentTaskScoreRow.value = nextRow;
  } else {
    ElMessage.info(t("taskManagement.noMoreSubmissions"));
    showTaskViewScoreModal.value = false;
  }
};

const handleReturnToRedo = (row: any) => {
  returnToRedoRow.value = row;
  showTaskReturnToRedoModal.value = true;
};

const confirmTaskReturnToRedo = async () => {
  if (!returnToRedoRow.value) return;
  try {
    const taskId = returnToRedoRow.value?._raw?.taskId || returnToRedoRow.value?.id;
    await taskApi.bindReject([String(taskId)]);
    broadcastTaskNotice(TASK_REDO_ACTION, issueTypeFromApi.value === "group" ? 2 : 1);
    showTaskReturnToRedoModal.value = false;
    ElMessage.success(t("taskManagement.returnToRedoSuccess"));
    await fetchStudentTaskList();
  } catch (error: any) {
    console.error("打回重做失败:", error);
  }
};

const handleBatchReturnToRedo = async () => {
  if (selectedRowKeys.value.length === 0) {
    ElMessage.warning(t("taskManagement.noDataSelectedTip"));
    return;
  }
  const taskIds = selectedRowKeys.value.map((key) => {
    const row = groupTaskData.value.find((item) => item.id === key);
    return String(row?._raw?.taskId || key);
  });
  try {
    await taskApi.bindReject(taskIds);
    broadcastTaskNotice(TASK_REDO_ACTION, issueTypeFromApi.value === "group" ? 2 : 1);
    ElMessage.success(t("taskManagement.batchReturnSuccess"));
    exitBatchMode();
    await fetchStudentTaskList();
  } catch (error: any) {
    console.error("批量打回重做失败:", error);
  }
};

const resetTaskPanelState = () => {
  submissionFilter.value = "all";
  moreActionValue.value = "";
  answerAnalysisEnabled.value = false;
  showTaskViewScoreModal.value = false;
  showTaskReturnToRedoModal.value = false;
  currentTaskScoreRow.value = null;
  returnToRedoRow.value = null;
  exitBatchMode();
};

const loadTaskList = async () => {
  const chapterId = String(route.params.id || "").trim();
  const classId = String(route.query.classId || "");
  if (!chapterId || !classId) {
    taskListData.value = [];
    selectedTaskKey.value = "";
    selectedTaskMeta.value = null;
    groupTaskData.value = [];
    resetTaskPanelState();
    return;
  }

  taskLoading.value = true;
  try {
    const data = await taskApi.getTaskList({ chapterId, classId });
    taskListData.value = Array.isArray(data) ? data : [];
    for (const group of taskListData.value) {
      const groupKey = getTaskGroupKey(group);
      if (expandedGroups[groupKey] === undefined) {
        expandedGroups[groupKey] = true;
      }
    }

    const entries: Array<{ key: string; task: TaskResourceItem; category: number }> = [];
    taskListData.value.forEach((group) => {
      (group.resourceList || []).forEach((task, index) => {
        entries.push({
          key: getTaskItemSelectKey(task, group, index),
          task,
          category: Number(group.resourceCategory),
        });
      });
    });

    const currentKey = String(selectedTaskKey.value || "");
    const matched = entries.find((item) => item.key === currentKey);
    const fallback = entries[0];
    const target = matched || fallback || null;

    if (target) {
      const taskChanged = target.key !== currentKey;
      selectedTaskKey.value = target.key;
      selectedTaskMeta.value = { task: target.task, category: target.category };
      if (taskChanged) {
        resetTaskPanelState();
      }
      if (
        activeSidebarPanel.value === "task" &&
        isIssuedDistributeType(target.task.distributeType)
      ) {
        await fetchStudentTaskList();
      } else {
        groupTaskData.value = [];
      }
    } else {
      selectedTaskKey.value = "";
      selectedTaskMeta.value = null;
      groupTaskData.value = [];
      resetTaskPanelState();
    }
  } catch (error) {
    console.error("加载任务列表失败:", error);
    taskListData.value = [];
    selectedTaskKey.value = "";
    selectedTaskMeta.value = null;
    groupTaskData.value = [];
    resetTaskPanelState();
  } finally {
    taskLoading.value = false;
  }
};

// 左侧任务分组展开状态
const expandedGroups = reactive<Record<string, boolean>>({});

const toggleTaskGroup = (groupKey: string) => {
  expandedGroups[groupKey] = !expandedGroups[groupKey];
};

const selectTask = async (
  task: TaskResourceItem,
  group: TaskCategoryGroup,
  taskIndex: number
) => {
  selectedTaskKey.value = getTaskItemSelectKey(task, group, taskIndex);
  selectedTaskMeta.value = { task, category: Number(group.resourceCategory) };
  resetTaskPanelState();
  activeSidebarPanel.value = "task";
  activeResourceTab.value = "task";
  if (isTaskIssued.value) {
    await fetchStudentTaskList();
  } else {
    groupTaskData.value = [];
  }
};

const selectResource = async (item: ResourceItem) => {
  activeSidebarPanel.value = "courseware";
  activeResourceTab.value = "resource";
  activeResource.value = item.id;

  const chapterId = route.params.id as string;
  const classId = route.query.classId as string;
  const storageKey = `classroom_selected_resource_${classId}_${chapterId}`;
  localStorage.setItem(storageKey, item.id);
};

const getResourceIcon = (type: string) => {
  const typeMap: Record<string, string> = {
    doc: "word",
    docx: "word",
    ppt: "ppt",
    pptx: "ppt",
    xls: "excel",
    xlsx: "excel",
    pdf: "pdf",
    ucd: "ucd",
    mc: "mc",
    jpg: "image",
    jpeg: "image",
    png: "image",
    gif: "image",
    bmp: "image",
    webp: "image",
    svg: "image",
    mp4: "video",
    mov: "video",
    webm: "video",
  };
  const fileType = typeMap[type] || "default";

  const iconMap: Record<string, string> = {
    word: docIcon,
    ppt: pptIcon,
    excel: xlsIcon,
    pdf: pdfIcon,
    image: pngIcon,
    video: mp4Icon,
    mc: mcIcon,
    ucd: morenIcon,
    default: morenIcon,
  };
  return iconMap[fileType] || iconMap.default;
};

const handleEndClass = () => {
  showEndClassModal.value = true;
};

const stopClassroomTimer = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const clearStoredClassroomState = (classId: string, chapterId: string) => {
  const classKey = `class_start_${classId}_${chapterId}`;
  localStorage.removeItem(classKey);
  localStorage.removeItem("ongoing_classroom");
};

const stopClassBeginBroadcast = () => {
  if (classBeginBroadcastTimer) {
    clearInterval(classBeginBroadcastTimer);
    classBeginBroadcastTimer = null;
  }
};

const clearNotifyReconnectTimer = () => {
  if (notifyReconnectTimer) {
    clearTimeout(notifyReconnectTimer);
    notifyReconnectTimer = null;
  }
};

const navigateAfterClassEnd = (from: string, courseId: string) => {
  if (from === "teacher") {
    navigateTo("/teacher");
    return;
  }
  navigateTo(`/system/course/${courseId}`);
};

const confirmEndClass = async () => {
  const chapterId = route.params.id as string;
  const classId = route.query.classId as string;
  const courseId = route.query.courseId as string;
  const from = String(route.query.from || "").trim();
  const className = String(route.query.className || "").trim();

  try {
    await endClass({
      classId,
      courseId,
      chapterId,
      peerId: teacherPeerId.value,
    });
    sendClassEndNotification({
      classId,
      courseId,
      chapterId,
      className,
    });
    if (classId) {
      try {
        await stopQuickLogin(classId);
      } catch (error) {
        console.error("停用快捷登录失败:", error);
      }
    }
    applyQuickLoginInfo(null);
    showEndClassModal.value = false;
    showClassDurationLimitModal.value = false;
    stopClassBeginBroadcast();
    stopClassroomTimer();
    clearStoredClassroomState(classId, chapterId);
    hasClassDurationLimitTriggered = true;
    navigateAfterClassEnd(from, courseId);
  } catch (error: any) {
    console.error("下课失败:", error);
  }
};

const handleClassDurationLimitReached = () => {
  if (hasClassDurationLimitTriggered) {
    return;
  }
  hasClassDurationLimitTriggered = true;
  classTime.value = CLASS_DURATION_LIMIT_SECONDS;
  showEndClassModal.value = false;
  stopClassroomTimer();
  showClassDurationLimitModal.value = true;
};

const syncClassTime = (startAt: number) => {
  const elapsed = Math.max(0, Math.floor((Date.now() - startAt) / 1000));
  if (elapsed >= CLASS_DURATION_LIMIT_SECONDS) {
    handleClassDurationLimitReached();
    return;
  }
  classTime.value = elapsed;
};

const handleClassDurationLimitConfirm = async () => {
  await confirmEndClass();
};

const handleBack = () => {
  const from = route.query.from as string;
  // 如果是从教师首页进入，显示确认弹窗
  if (from === "teacher") {
    showBackConfirmModal.value = true;
  } else {
    const courseId = route.query.courseId as string;
    navigateTo(`/system/course/${courseId}`);
  }
};

// 返回确认弹窗
const showBackConfirmModal = ref(false);

const confirmBack = () => {
  showBackConfirmModal.value = false;
  navigateTo("/teacher");
};

const sendClassBeginNotification = () => {
  const classId = String(route.query.classId || "").trim();
  const courseId = String(route.query.courseId || "").trim();
  const chapterId = String(route.params.id || "").trim();
  const className = String(route.query.className || "").trim();
  const peerId = String(teacherPeerId.value || classId || "").trim();

  if (!classId || !peerId || !notifyWs || notifyWs.readyState !== WebSocket.OPEN) {
    return;
  }

  const msg = JSON.stringify({
    type: "CLASS_BEGIN",
    peerId,
    teacherPeerId: peerId,
    classId,
    courseId,
    chapterId,
    className,
  });

  notifyWs.send(msg);
  console.log("[教师课堂] 已发送开课通知:", msg);
};

const sendClassEndNotification = ({
  classId,
  courseId,
  chapterId,
  className,
}: {
  classId: string;
  courseId: string;
  chapterId: string;
  className?: string;
}) => {
  const peerId = String(teacherPeerId.value || classId || "").trim();

  if (!classId || !peerId || !notifyWs || notifyWs.readyState !== WebSocket.OPEN) {
    console.warn("[教师课堂] 下课时通知 WebSocket 未连接，未显式发送 CLASS_END");
    return;
  }

  const msg = JSON.stringify({
    type: "CLASS_END",
    peerId,
    teacherPeerId: peerId,
    classId,
    courseId,
    chapterId,
    className: String(className || "").trim(),
  });

  notifyWs.send(msg);
  console.log("[教师课堂] 已发送下课通知:", msg);
};

const startClassBeginBroadcast = () => {
  stopClassBeginBroadcast();
  classBeginBroadcastTimer = setInterval(() => {
    if (!notifyWs || notifyWs.readyState !== WebSocket.OPEN) {
      return;
    }
    sendClassBeginNotification();
  }, CLASS_BEGIN_BROADCAST_INTERVAL);
};

onMounted(async () => {
  syncClassroomLayoutWidth();
  window.addEventListener("resize", syncClassroomLayoutWidth);
  window.visualViewport?.addEventListener("resize", syncClassroomLayoutWidth);
  if (window.ResizeObserver && classroomPageRef.value) {
    classroomPageResizeObserver = new window.ResizeObserver(() => {
      syncClassroomLayoutWidth();
    });
    classroomPageResizeObserver.observe(classroomPageRef.value);
  }

  // 获取路由参数
  const chapterId = route.params.id as string;
  const classId = route.query.classId as string;
  const courseId = route.query.courseId as string;
  // 初始化 PeerJS（教师端）
  // 使用 classId 作为 PeerId 的一部分，方便学生连接
  const peerId = classId;

  // 课堂计时 - 使用 localStorage 存储开课时间，支持续上
  const classKey = `class_start_${classId}_${chapterId}`;
  let startTime = localStorage.getItem(classKey);
  if (!startTime) {
    // 首次开课，记录开始时间
    startTime = Date.now().toString();
    localStorage.setItem(classKey, startTime);
  }
  // 计算已上课时间
  let startAt = Number.parseInt(startTime, 10);
  if (!Number.isFinite(startAt) || startAt <= 0) {
    startAt = Date.now();
    localStorage.setItem(classKey, String(startAt));
  }
  syncClassTime(startAt);

  // 存储正在进行的课堂信息（供全局"回到课堂"按钮使用）
  // 有效时间为2小时
  const expireAt = startAt + CLASS_DURATION_LIMIT_SECONDS * 1000;
  localStorage.setItem(
    "ongoing_classroom",
    JSON.stringify({
      classId,
      courseId,
      chapterId,
      expireAt,
    })
  );

  // 启动课堂计时器
  if (!showClassDurationLimitModal.value) {
    timer = setInterval(() => {
      syncClassTime(startAt);
    }, 1000);
  }

  // 加载快捷登录信息（autoQuickLogin=1 时自动开启）
  const hasStoredQuickLogin = !!getStoredQuickLoginInfo()?.classCode;
  if (hasStoredQuickLogin) {
    applyQuickLoginInfo(getStoredQuickLoginInfo());
  } else if (route.query.autoQuickLogin === "1") {
    showLoginTip.value = false;
    await autoEnableQuickLogin();
  } else {
    await loadQuickLoginInfo();
  }

  // 加载课件列表
  loadResourceList();

  await loadClassroomCourseDetail();
  await renderLessonPlan();

  // 加载任务列表
  loadTaskList();

  try {
    await peerJS.initialize(peerId);
    teacherPeerId.value = peerJS.myPeerId.value;
    // 璋冭瘯鏃ュ織
  } catch (error) {
    console.error("[教师课堂] PeerJS 初始化失败:", error);
  }

  // 连接 WebSocket 监听学生加入
  connectNotifyWebSocket(classId);
});

watch(
  () => route.params.id,
  async () => {
    await loadClassroomCourseDetail();
    await renderLessonPlan();
  }
);

watch(activeResourceTab, (tab) => {
  if (tab === "resource") {
    activeSidebarPanel.value = "courseware";
    void renderLessonPlan();
    return;
  }

  activeSidebarPanel.value = "task";
});

// 连接通知 WebSocket（监听 STUDENT_JOIN）
const connectNotifyWebSocket = (classId: string) => {
  clearNotifyReconnectTimer();
  if (notifyWs) {
    notifyWs.onclose = null;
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

  // 璋冭瘯鏃ュ織
  const ws = new WebSocket(wsUrl);
  notifyWs = ws;

  ws.onopen = () => {
    clearNotifyReconnectTimer();
    console.log("[教师课堂] 通知 WebSocket 已连接");
    sendClassBeginNotification();
    startClassBeginBroadcast();
  };

  ws.onmessage = async (event) => {
    console.log("[教师课堂] 收到消息:", event.data);
    try {
      const message = JSON.parse(event.data);

      if (message.type === "STUDENT_STATUS" && message.status === "online") {
        sendClassBeginNotification();
      }

      // 学生加入课堂
      if (message.type === "STUDENT_JOIN") {
        // 璋冭瘯鏃ュ織
        // 如果正在分享屏幕，呼叫学生
        if (peerJS.isScreenSharing.value) {
          const studentPeerId = `student_${message.classId || classId}`; // 加 student_ 前缀
          // 璋冭瘯鏃ュ織
          try {
            await peerJS.callPeer(studentPeerId);
            // 璋冭瘯鏃ュ織
          } catch (err) {
            console.error("[教师课堂] 呼叫学生失败:", err);
          }
        } else {
          // 璋冭瘯鏃ュ織
        }
      }

      // 学生准备好接收屏幕分享
      if (message.type === "STUDENT_READY") {
        // 璋冭瘯鏃ュ織
        if (peerJS.isScreenSharing.value && message.studentPeerId) {
          // 璋冭瘯鏃ュ織
          try {
            await peerJS.callPeer(message.studentPeerId);
            // 璋冭瘯鏃ュ織
          } catch (err) {
            console.error("[教师课堂] 呼叫学生失败:", err);
          }
        }
      }
    } catch (e) {
      // 璋冭瘯鏃ュ織
    }
  };

  ws.onclose = () => {
    if (notifyWs === ws) {
      notifyWs = null;
    }
    stopClassBeginBroadcast();
    if (isTeacherClassroomUnmounted) {
      return;
    }
    clearNotifyReconnectTimer();
    notifyReconnectTimer = setTimeout(() => {
      if (isTeacherClassroomUnmounted) {
        return;
      }
      connectNotifyWebSocket(classId);
    }, 3000);
  };

  ws.onerror = (error) => {
    console.error("[教师课堂] 通知 WebSocket 错误:", error);
  };
};

onUnmounted(() => {
  isTeacherClassroomUnmounted = true;
  window.removeEventListener("resize", syncClassroomLayoutWidth);
  window.visualViewport?.removeEventListener("resize", syncClassroomLayoutWidth);
  classroomPageResizeObserver?.disconnect();
  classroomPageResizeObserver = null;
  clearNotifyReconnectTimer();
  stopClassBeginBroadcast();
  stopClassroomTimer();
  if (notifyWs) {
    notifyWs.onclose = null;
    notifyWs.close();
    notifyWs = null;
  }
  // 销毁 PeerJS 连接
  peerJS.destroy();
});
</script>

<style scoped>
.classroom-page {
  --classroom-min-width: 1280px;
  --classroom-primary: #005bc2;
  --classroom-primary-hover: #004a9f;
  --classroom-primary-soft: #f4f8ff;
  --classroom-primary-light: #e6f0ff;
  --classroom-border: rgba(174, 179, 181, 0.28);
  --classroom-shell-width: var(--classroom-min-width);
  height: 100vh;
  min-width: var(--classroom-min-width);
  display: flex;
  flex-direction: column;
  overflow-x: auto;
  overflow-y: auto;
  background: #ffffff;
  color: #2e3335;
  font-family: "Manrope", "PingFang SC", sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* 顶部导航栏 */
.classroom-header {
  height: 50px;
  width: 100%;
  min-width: var(--classroom-min-width);
  background: linear-gradient(
    135deg,
    var(--classroom-primary) 0%,
    var(--classroom-primary-hover) 100%
  );
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  flex-shrink: 0;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.class-time {
  display: flex;
  align-items: center;
  gap: 6px;
  color: white;
  font-size: 14px;
  margin-right: 8px;
}

.time-label {
  opacity: 0.9;
}

.time-value {
  font-family: monospace;
  font-weight: 500;
}

.header-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.header-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

.header-btn.active {
  background: rgba(255, 255, 255, 0.28);
}

.header-btn.ai-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  padding: 6px 16px;
}

.header-btn.ai-btn .btn-tag {
  background: #52c41a;
  border-radius: 3px;
}

.header-btn.more-btn {
  padding: 6px 10px;
}

.header-btn.more-btn .dots {
  font-size: 16px;
  letter-spacing: 2px;
}

.header-btn svg {
  flex-shrink: 0;
}

.btn-icon {
  width: 16px;
  height: 16px;
  filter: brightness(0) invert(1);
}

.btn-tag {
  padding: 2px 6px;
  background: var(--classroom-primary);
  border-radius: 3px;
  font-size: 11px;
}

.divider {
  width: 1px;
  height: 20px;
  background: rgba(255, 255, 255, 0.3);
}

.back-btn {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 8px;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

.end-class-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  background: white;
  border: none;
  border-radius: 20px;
  color: var(--classroom-primary);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.end-class-btn svg {
  stroke: var(--classroom-primary);
}

.end-class-btn:hover {
  background: var(--classroom-primary-soft);
}

/* 主体内容 */
.classroom-body {
  flex: 1;
  width: min(1920px, max(var(--classroom-min-width), var(--classroom-shell-width)));
  min-width: var(--classroom-min-width);
  margin: 0 auto;
  display: flex;
  overflow-x: hidden;
  overflow-y: auto;
  background: #ffffff;
}

/* 黑板全屏模式 */
.classroom-body.blackboard-fullscreen .preview-area {
  flex: 1;
}

.classroom-body.blackboard-fullscreen .blackboard-wrapper {
  position: absolute;
  inset: 0;
  border-radius: 0;
}

.classroom-body.blackboard-fullscreen .preview-content {
  padding: 0;
}

/* 中间预览区 */
.preview-area {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  background: #ffffff;
  position: relative;
}

.preview-toolbar {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 5;
}

.toolbar-btn {
  width: 32px;
  height: 32px;
  background: white;
  border: 1px solid var(--classroom-border);
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar-btn:hover {
  background: var(--classroom-primary-soft);
  color: var(--classroom-primary);
}

.preview-content {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  min-height: 0;
  overflow-y: auto;
}

.empty-preview {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  gap: 16px;
}

.empty-preview p {
  margin: 0;
}

/* 预览加载中 */
.preview-loading {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #666;
}

.preview-loading .spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #e5e5e5;
  border-top-color: var(--classroom-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.classroom-richtext-view {
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  padding: 24px 28px 32px;
  box-sizing: border-box;
  overflow-y: auto;
  background: #ffffff;
}

.classroom-richtext-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.classroom-richtext-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #8b97aa;
  font-size: 13px;
}

.classroom-richtext-course,
.classroom-richtext-chapter {
  color: #4d5b73;
  font-weight: 600;
}

.classroom-richtext-divider {
  color: #b3bfd1;
}

.classroom-lesson-plan-surface {
  width: 100%;
  min-height: 0;

  box-shadow: none;
  overflow: hidden;
}

.classroom-lesson-plan-content {
  display: block;
  width: 100%;
  height: 100%;
}

.resource-sidebar {
  position: fixed;
  top: 74px;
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

.resource-nav-item__icon {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: rgba(45, 102, 237, 0.08);
  transition: background 0.22s ease;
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
}

.resource-sidebar__panel {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.resource-sidebar__body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}

.resource-sidebar__resource-card {
  padding: 18px 18px 16px;
  border-radius: 20px;
  background: linear-gradient(180deg, #ffffff 0%, #f7faff 100%);
  border: 1px solid #e7edf7;
}

.resource-sidebar__resource-title {
  color: #243444;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.5;
}

.resource-sidebar__resource-desc {
  margin-top: 6px;
  color: #94a3b8;
  font-size: 13px;
  line-height: 1.5;
}

.resource-sidebar__empty {
  min-height: 220px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #97a3b5;
  font-size: 14px;
  text-align: center;
}

.resource-sidebar__empty--inline {
  min-height: 80px;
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

/* 屏幕分享状态 */
.screen-share-status {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  background: white;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.share-icon {
  position: relative;
  margin-bottom: 16px;
}

.share-icon .status-dot {
  position: absolute;
  top: -4px;
  right: -4px;
  width: 12px;
  height: 12px;
  background: var(--classroom-primary);
  border-radius: 50%;
  border: 2px solid white;
  animation: pulse 1.5s infinite;
}

.share-text {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.share-tip {
  font-size: 14px;
  color: #999;
  margin-bottom: 16px;
}

.connected-count {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #e8f5e9;
  border-radius: 20px;
  color: #4caf50;
  font-size: 14px;
  margin-bottom: 24px;
}

.connected-count svg {
  color: #4caf50;
}

.stop-share-btn {
  padding: 10px 32px;
  background: var(--classroom-primary);
  border: none;
  border-radius: 6px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
}

.stop-share-btn:hover {
  background: var(--classroom-primary-hover);
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* 黑板模式 */
.blackboard-wrapper {
  width: 100%;
  height: 100%;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

/* 屏幕分享时黑板上的小提示 */
.share-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(62, 174, 255, 0.9);
  border-radius: 20px;
  color: white;
  font-size: 13px;
  z-index: 100;
}

/* 屏幕分享状态提示条 */
.share-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
  border-bottom: 1px solid #a5d6a7;
}

.share-status-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #2e7d32;
}

.stop-share-btn-small {
  padding: 6px 16px;
  background: var(--classroom-primary);
  border: none;
  border-radius: 16px;
  color: white;
  font-size: 12px;
  cursor: pointer;
  transition: background 0.2s;
}

.stop-share-btn-small:hover {
  background: var(--classroom-primary-hover);
}

/* 连接学生数量徽章 */
.connected-badge {
  min-width: 18px;
  height: 18px;
  padding: 0 6px;
  background: var(--classroom-primary);
  border-radius: 9px;
  font-size: 11px;
  font-weight: 500;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 4px;
}

.indicator-dot {
  width: 8px;
  height: 8px;
  background: var(--classroom-primary);
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

/* PDF 工具栏 */
.pdf-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background: white;
  border-top: 1px solid #e5e5e5;
}

.pdf-toolbar .toolbar-left,
.pdf-toolbar .toolbar-center,
.pdf-toolbar .toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pdf-toolbar .divider {
  width: 1px;
  height: 20px;
  background: #e5e5e5;
  margin: 0 4px;
}

.pdf-toolbar .tool-label {
  font-size: 13px;
  color: #666;
}

.pdf-toolbar .page-info {
  font-size: 13px;
  color: #666;
  min-width: 60px;
  text-align: center;
}

.pdf-toolbar .page-input {
  width: 50px;
  height: 28px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  text-align: center;
  font-size: 13px;
  outline: none;
}

.pdf-toolbar .page-input:focus {
  border-color: var(--classroom-primary);
}

.pdf-toolbar .tool-btn {
  min-width: 28px;
  height: 28px;
  padding: 0 8px;
  background: #f5f5f5;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  font-size: 13px;
  color: #333;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pdf-toolbar .tool-btn:hover:not(:disabled) {
  background: #e5e5e5;
}

.pdf-toolbar .tool-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pdf-toolbar .tool-btn.icon {
  font-size: 16px;
  padding: 0;
  width: 32px;
}

.pdf-toolbar .tool-btn.icon.active {
  background: var(--classroom-primary);
  border-color: var(--classroom-primary);
  color: #ffffff;
}

.pdf-toolbar .tool-btn.small {
  padding: 0 10px;
}

.pdf-toolbar .color-picker {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  cursor: pointer;
}

.pdf-toolbar .width-select {
  height: 28px;
  padding: 0 8px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  font-size: 13px;
  outline: none;
  cursor: pointer;
}

.pdf-toolbar .zoom-value {
  font-size: 13px;
  color: #666;
  min-width: 45px;
  text-align: center;
}

.preview-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: white;
  border-top: 1px solid #e5e5e5;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.toolbar-divider {
  width: 1px;
  height: 20px;
  background: #e5e5e5;
  margin: 0 8px;
}

.tool-label {
  font-size: 13px;
  color: #666;
}

.page-input {
  width: 50px;
  height: 28px;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  text-align: center;
  font-size: 13px;
  outline: none;
}

.page-input:focus {
  border-color: var(--classroom-primary);
}

.jump-btn {
  padding: 4px 12px;
  background: #f5f5f5;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  font-size: 13px;
  color: #333;
  cursor: pointer;
}

.jump-btn:hover {
  background: #e5e5e5;
}

.zoom-value {
  font-size: 13px;
  color: #666;
  min-width: 45px;
  text-align: center;
}

.page-btn {
  width: 32px;
  height: 32px;
  background: #f5f5f5;
  border: 1px solid #e5e5e5;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-btn:hover:not(:disabled) {
  background: #e5e5e5;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 14px;
  color: #666;
}

/* 学生快捷登录提示框 */
.login-tip-panel {
  position: absolute;
  top: 60px;
  right: 16px;
  width: 340px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  z-index: 100;
  overflow: hidden;
}

.login-tip-panel.over-modal {
  z-index: 1101;
}

.tip-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background: linear-gradient(135deg, #f8fcff 0%, #ffffff 100%);
}

.tip-header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.tip-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.tip-expire-inline {
  font-size: 13px;
  color: #999;
}

.tip-actions {
  display: flex;
  gap: 4px;
}

.tip-action-btn {
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: all 0.2s;
}

.tip-action-btn:hover {
  background: #f0f0f0;
  color: #666;
}

.tip-body {
  padding: 16px 20px;
}

.info-card {
  background: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 14px 16px;
  margin-bottom: 12px;
  position: relative;
}

.info-card.link-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.info-card.code-card {
  padding-right: 80px;
}

.code-row {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.code-row:last-child {
  margin-bottom: 0;
}

.code-label {
  font-size: 14px;
  color: #666;
  min-width: 80px;
}

.code-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  font-family: "SF Mono", Monaco, monospace;
  letter-spacing: 1px;
}

.info-label {
  font-size: 14px;
  color: #666;
}

.copy-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: #3eaeff;
  font-size: 13px;
  border-radius: 6px;
  transition: all 0.2s;
}

.copy-btn:hover {
  background: #e6f4ff;
}

.copy-btn svg {
  stroke: #3eaeff;
}

.card-copy {
  position: absolute;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
}

.tip-footer {
  font-size: 13px;
  color: #999;
  margin: 4px 0 0;
  text-align: center;
}

.login-tip-panel.collapsed {
  width: auto;
}

.login-tip-panel.collapsed .tip-header {
  border-bottom: none;
  padding: 12px 16px;
}

.task-student-table {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.task-student-table :deep(.overflow-x-auto) {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.task-student-table :deep(thead) {
  position: sticky;
  top: 0;
  z-index: 10;
}

.icon-fade-enter-active,
.icon-fade-leave-active {
  transition: all 0.3s ease;
}

.icon-fade-enter-from,
.icon-fade-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
