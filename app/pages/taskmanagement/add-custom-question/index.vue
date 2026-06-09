<template>
  <div ref="customQuestionPageRef" class="custom-question-page" :style="pageAdaptiveStyle">
    <!-- Row 1: Breadcrumb & Save Button -->
    <div class="custom-question-breadcrumb">
      <div class="custom-question-breadcrumb__inner">
        <button class="custom-question-back" @click="goBack">
          <svg class="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        <div class="custom-question-breadcrumb__main">
          <span class="custom-question-breadcrumb__link" @click="goHome">{{ $t('nav.home') }}</span>
          <span class="custom-question-breadcrumb__separator">&gt;</span>
          <span class="custom-question-breadcrumb__link" @click="goTaskManagement">{{ $t('taskManagement.title') }}</span>
          <span class="custom-question-breadcrumb__separator">&gt;</span>
          <span class="custom-question-breadcrumb__link" @click="goCustomExercise">{{ $t('taskManagement.customExercise') }}</span>
          <span class="custom-question-breadcrumb__separator">&gt;</span>
          <span class="custom-question-breadcrumb__current">{{ isEditMode ? $t('customExercise.editExercise') : $t('customExercise.newExercise') }}</span>
        </div>
        <MButton type="primary" class="custom-question-save" @click="handleSave">
          {{ $t('customExercise.saveExercise') }}
        </MButton>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="custom-question-shell">
      <div class="custom-question-layout">
        <!-- Left Sidebar - Question Types -->
        <div class="custom-question-sidebar">
          <div class="custom-question-sidebar__title">{{ $t('customExercise.questionType') }}</div>
          <div class="space-y-2 flex flex-col items-center">
            <button 
              v-for="type in questionTypes" 
              :key="type.value"
              class="custom-question-type-btn"
              :class="selectedType === type.value
                ? 'is-active'
                : ''"
              @click="handleAddQuestion(type.value)"
            >
              {{ type.label }}
            </button>
          </div>
        </div>

        <!-- Right Content Area -->
        <div class="custom-question-main">
          <!-- Form Area -->
          <div class="custom-question-form-card">
            <div class="flex">
              <div class="flex-1 mr-4">
                <div class="mb-3">
                  <div class="flex items-center">
                    <label class="text-sm text-gray-600 shrink-0 whitespace-nowrap min-w-[90px]">
                      <span class="text-red-500">*</span>{{ $t('customExercise.exerciseNameLabel') }}：
                    </label>
                    <input 
                      v-model="exerciseName"
                      type="text"
                      :placeholder="$t('customExercise.exerciseNamePlaceholder')"
                      class="custom-question-input flex-1"
                      :class="exerciseNameError
                        ? 'is-error'
                        : ''"
                    />
                  </div>
                  <div v-if="exerciseNameError" class="ml-[90px] mt-1 text-xs text-red-500">
                    {{ $t('customExercise.exerciseNameRequired') }}
                  </div>
                </div>
                <div class="flex items-center">
                  <label class="text-sm text-gray-600 shrink-0 whitespace-nowrap min-w-[90px]">
                    {{ $t('customExercise.exerciseDesc') }}：
                  </label>
                  <div class="flex-1 relative">
                    <input 
                      v-model="exerciseDesc"
                      type="text"
                      maxlength="30"
                      :placeholder="$t('customExercise.exerciseDescPlaceholder')"
                      class="custom-question-input w-full pr-14"
                    />
                    <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">{{ exerciseDesc.length }}/30</span>
                  </div>
                </div>
              </div>
              <div class="shrink-0 text-sm text-gray-500 text-right flex flex-col justify-center">
                <div>{{ $t('customExercise.questionCount') }}：<span class="text-gray-800">{{ questions.length }}</span></div>
                <div class="mt-1">{{ $t('customExercise.totalScore') }}：<span class="text-gray-800">{{ totalScore }}</span></div>
              </div>
            </div>
          </div>

          <!-- Questions Area -->
          <div ref="questionsAreaRef" class="custom-question-editor-area" @scroll="handleScroll">
            <!-- Empty State -->
            <div v-if="questions.length === 0" class="h-full flex flex-col items-center justify-center">
              <div class="w-24 h-24 mb-4">
                <svg viewBox="0 0 96 96" fill="none" class="w-full h-full">
                  <rect x="24" y="14" width="40" height="54" rx="4" fill="#C5E4F3" stroke="#8DCAE8" stroke-width="2"/>
                  <rect x="32" y="28" width="20" height="3" rx="1.5" fill="#8DCAE8"/>
                  <rect x="32" y="38" width="16" height="3" rx="1.5" fill="#8DCAE8"/>
                  <rect x="32" y="48" width="12" height="3" rx="1.5" fill="#8DCAE8"/>
                  <circle cx="60" cy="60" r="16" fill="#E8F4FC" stroke="#5BB5D5" stroke-width="2"/>
                  <path d="M52 60l5 5 9-9" stroke="#5BB5D5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div class="text-gray-400 text-sm">{{ $t('customExercise.emptyQuestionTip') }}</div>
            </div>

            <!-- Questions List -->
            <div v-else class="space-y-0">
              <template v-for="(question, index) in questions" :key="index">
                <!-- 判断题使用独立组件 -->
                <TrueFalseEditor
                  v-if="question.type === 'trueFalse'"
                  :question="question"
                  :question-index="index"
                  :show-error="question.showError"
                  @update:question="updateQuestion(index, $event)"
                  @delete="showDeleteConfirm(index)"
                />
                <!-- 填空题使用独立组件 -->
                <FillBlankEditor
                  v-else-if="question.type === 'fillBlank'"
                  :question="question"
                  :question-index="index"
                  :show-error="question.showError"
                  @update:question="updateQuestion(index, $event)"
                  @delete="showDeleteConfirm(index)"
                />
                <!-- 连线题使用独立组件 -->
                <MatchingEditor
                  v-else-if="question.type === 'matching'"
                  :question="question"
                  :question-index="index"
                  :show-error="question.showError"
                  @update:question="updateQuestion(index, $event)"
                  @delete="showDeleteConfirm(index)"
                />
                <!-- 单选/多选题 -->
                <QuestionEditor
                  v-else
                  :question="question"
                  :question-index="index"
                  :show-error="question.showError"
                  @update:question="updateQuestion(index, $event)"
                  @delete="showDeleteConfirm(index)"
                />
                <!-- Divider between questions -->
                <div v-if="index < questions.length - 1" class="custom-question-divider"></div>
              </template>
            </div>

            <!-- Back to Top Button -->
            <Transition name="fade">
              <button 
                v-if="showBackToTop"
                class="custom-question-backtop"
                @click="scrollToTop"
              >
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M18 15l-6-6-6 6"/>
                </svg>
              </button>
            </Transition>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="deleteModalVisible" class="fixed inset-0 z-50 flex items-center justify-center">
          <div class="absolute inset-0 bg-black/50" @click="deleteModalVisible = false"></div>
          <div class="relative bg-white rounded-lg w-[400px] p-6">
            <!-- Close Button -->
            <button 
              class="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              @click="deleteModalVisible = false"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
            
            <!-- Title -->
            <h3 class="text-lg font-medium text-center mb-6">{{ $t('customExercise.deleteReminder') }}</h3>
            
            <!-- Content -->
            <p class="text-center text-gray-600 mb-8">{{ $t('customExercise.deleteConfirmText') }}</p>
            
            <!-- Buttons -->
            <div class="flex justify-center gap-4">
              <button 
                class="px-8 py-2 border border-gray-300 rounded-full text-gray-600 hover:bg-gray-50"
                @click="deleteModalVisible = false"
              >
                {{ $t('common.cancel') }}
              </button>
              <button 
                class="custom-question-modal-btn custom-question-modal-btn--danger"
                @click="confirmDelete"
              >
                {{ $t('common.delete') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Leave Confirmation Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="leaveModalVisible" class="fixed inset-0 z-50 flex items-center justify-center">
          <div class="absolute inset-0 bg-black/50" @click="leaveModalVisible = false"></div>
          <div class="relative bg-white rounded-lg w-[400px] p-6">
            <!-- Close Button -->
            <button 
              class="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              @click="leaveModalVisible = false"
            >
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"/>
              </svg>
            </button>
            
            <!-- Title -->
            <h3 class="text-lg font-medium text-center mb-6">{{ $t('common.tips') }}</h3>
            
            <!-- Content -->
            <p class="text-center text-gray-600 mb-8">{{ $t('customExercise.leaveConfirmText') }}</p>
            
            <!-- Buttons -->
            <div class="flex justify-center gap-4">
              <button 
                class="custom-question-modal-btn custom-question-modal-btn--ghost"
                @click="leaveModalVisible = false"
              >
                {{ $t('common.cancel') }}
              </button>
              <button 
                class="custom-question-modal-btn custom-question-modal-btn--primary"
                @click="confirmLeave"
              >
                {{ $t('common.confirm') }}
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import QuestionEditor from '../../../components/taskmanagement/QuestionEditor.vue'
import TrueFalseEditor from '../../../components/taskmanagement/TrueFalseEditor.vue'
import FillBlankEditor from '../../../components/taskmanagement/FillBlankEditor.vue'
import MatchingEditor from '../../../components/taskmanagement/MatchingEditor.vue'
import { taskmanagementcenterApi } from '~/composables/api/taskmanagement'

definePageMeta({
  layout: 'blank'
})

useHead({
  title: '智慧教育云平台 - 新建练习题',
  link: [
    {
      rel: 'preconnect',
      href: 'https://fonts.googleapis.com'
    },
    {
      rel: 'preconnect',
      href: 'https://fonts.gstatic.com',
      crossorigin: ''
    },
    {
      rel: 'stylesheet',
      href:
        'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Manrope:wght@400;500;600&display=swap'
    }
  ]
})

interface QuestionOption {
  text: string
  type: 'text' | 'image'
  image?: string
  imageUrl?: string
}

interface BlankItem {
  answer: string
}

interface MatchItem {
  type: 'text' | 'image'
  content: string
  image?: string
  imageUrl?: string
}

interface Question {
  questionId?: string | number
  type: string
  content: string
  contentImage?: string // 题目图片ossId
  contentImageUrl?: string // 题目图片预览URL
  score: number
  options?: QuestionOption[]
  correctAnswer?: number | number[] | boolean
  blanks?: BlankItem[]
  leftItems?: MatchItem[]
  rightItems?: MatchItem[]
  matchAnswers?: (number | undefined)[]
  analysis?: string
  showError?: boolean
}

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const { addExercise, getDetailExercise, updateExercise } = taskmanagementcenterApi()

// 判断是否为编辑模式
const isEditMode = computed(() => !!route.query.id)
const saving = ref(false)
const loading = ref(false)

const exerciseName = ref('')
const exerciseDesc = ref('')
const exerciseNameError = ref(false)

// 输入时自动取消错误状态
watch(exerciseName, (val) => {
  if (val.trim()) {
    exerciseNameError.value = false
  }
})
const selectedType = ref('')
const deleteModalVisible = ref(false)
const deleteIndex = ref(-1)
const questionsAreaRef = ref<HTMLElement | null>(null)
const customQuestionPageRef = ref<HTMLElement | null>(null)
const showBackToTop = ref(false)
const customQuestionLayoutWidth = ref(1360)
let customQuestionResizeObserver: ResizeObserver | null = null

const getCustomQuestionLayoutWidth = () => {
  if (typeof window === 'undefined') {
    return 1360
  }

  const clientWidth = document.documentElement?.clientWidth || 0
  const pageClientWidth = customQuestionPageRef.value?.clientWidth || 0
  const outerWidth = window.outerWidth || 0
  const innerWidth = window.innerWidth || 0
  const referenceWidth = outerWidth || innerWidth || clientWidth || 1360
  const visibleWidthCandidates = [clientWidth, pageClientWidth].filter(width => width > 0)
  const visibleWidth = visibleWidthCandidates.length
    ? Math.min(...visibleWidthCandidates)
    : referenceWidth
  const boundedWidth = Math.min(referenceWidth, visibleWidth)

  return Math.max(1280, Math.round(boundedWidth))
}

const syncCustomQuestionLayoutWidth = () => {
  customQuestionLayoutWidth.value = getCustomQuestionLayoutWidth()
}

const customQuestionShellWidth = computed(() => {
  if (customQuestionLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(customQuestionLayoutWidth.value))}px`
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(customQuestionLayoutWidth.value * 0.9))
  )}px`
})

const pageAdaptiveStyle = computed(() => ({
  '--custom-question-shell-width': customQuestionShellWidth.value
}))

// 加载练习题详情（编辑模式）
const loadExerciseDetail = async () => {
  const exerciseId = route.query.id as string
  if (!exerciseId) return
  
  loading.value = true
  try {
    const data = await getDetailExercise(exerciseId)
    exerciseName.value = data.exerciseName || ''
    exerciseDesc.value = data.exerciseDesc || ''
    
    // 转换题目数据
    if (data.questions && data.questions.length > 0) {
      questions.value = data.questions.map((q: any) => transformApiToQuestion(q))
    }
  } catch (error) {
    console.error('加载练习题详情失败:', error)
    ElMessage.error(t('customExercise.loadDetailFailed'))
  } finally {
    loading.value = false
  }
}

// 将API返回的题目数据转换为页面格式
const transformApiToQuestion = (apiQuestion: any): Question => {
  const questionTypeMap: Record<string, string> = {
    'single': 'single',
    'multiple': 'multiple',
    'judge': 'trueFalse',
    'blank': 'fillBlank',
    'connect': 'matching'
  }
  
  const type = questionTypeMap[apiQuestion.questionType] || apiQuestion.questionType
  const question: Question = {
    questionId: apiQuestion.questionId,
    type,
    content: apiQuestion.questionName || '',
    contentImage: apiQuestion.imageOssId || undefined,
    contentImageUrl: apiQuestion.imageUrl || undefined,
    score: 0,
    analysis: apiQuestion.analysis || ''
  }
  
  // 单选/多选题
  if (type === 'single' || type === 'multiple') {
    question.options = (apiQuestion.options || []).map((opt: any) => ({
      text: opt.optionText || '',
      type: opt.imageOssId ? 'image' : 'text',
      image: opt.imageOssId || undefined,
      imageUrl: opt.imageUrl || undefined
    }))
    
    const answerTempIds = (apiQuestion.answers || []).map((a: any) => a.optionTempId)
    if (type === 'single') {
      const correctOpt = apiQuestion.options?.findIndex((opt: any) => answerTempIds.includes(opt.tempId))
      question.correctAnswer = correctOpt >= 0 ? correctOpt : undefined
    } else {
      question.correctAnswer = apiQuestion.options
        ?.map((opt: any, idx: number) => answerTempIds.includes(opt.tempId) ? idx : -1)
        .filter((idx: number) => idx >= 0) || []
    }
  }
  
  // 判断题
  if (type === 'trueFalse') {
    const answerTempId = apiQuestion.answers?.[0]?.optionTempId
    const correctOpt = apiQuestion.options?.find((opt: any) => opt.tempId === answerTempId)
    if (correctOpt) {
      question.correctAnswer = correctOpt.optionLabel === 'A'
    }
  }
  
  // 填空题
  if (type === 'fillBlank') {
    question.blanks = (apiQuestion.answers || []).map((a: any) => ({
      answer: a.blankText || ''
    }))
  }
  
  // 连线题
  if (type === 'matching') {
    const sourceItems = (apiQuestion.options || []).filter((opt: any) => opt.groupType === 'source')
    const targetItems = (apiQuestion.options || []).filter((opt: any) => opt.groupType === 'target')
    
    question.leftItems = sourceItems.map((opt: any) => ({
      type: opt.imageOssId ? 'image' as const : 'text' as const,
      content: opt.optionText || '',
      image: opt.imageOssId || undefined,
      imageUrl: opt.imageUrl || undefined
    }))
    question.rightItems = targetItems.map((opt: any) => ({
      type: opt.imageOssId ? 'image' as const : 'text' as const,
      content: opt.optionText || '',
      image: opt.imageOssId || undefined,
      imageUrl: opt.imageUrl || undefined
    }))
    
    // 解析答案匹配关系
    question.matchAnswers = sourceItems.map((sourceOpt: any) => {
      const answer = apiQuestion.answers?.find((a: any) => a.optionTempId === sourceOpt.tempId)
      if (answer) {
        const targetIndex = targetItems.findIndex((t: any) => t.tempId === answer.matchOptionTempId)
        return targetIndex >= 0 ? targetIndex : undefined
      }
      return undefined
    })
  }
  
  return syncQuestionScore(question)
}

// 初始化
onMounted(() => {
  syncCustomQuestionLayoutWidth()
  window.addEventListener('resize', syncCustomQuestionLayoutWidth)
  window.visualViewport?.addEventListener('resize', syncCustomQuestionLayoutWidth)
  if (window.ResizeObserver && customQuestionPageRef.value) {
    customQuestionResizeObserver = new window.ResizeObserver(() => {
      syncCustomQuestionLayoutWidth()
    })
    customQuestionResizeObserver.observe(customQuestionPageRef.value)
  }

  if (isEditMode.value) {
    loadExerciseDetail()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', syncCustomQuestionLayoutWidth)
  window.visualViewport?.removeEventListener('resize', syncCustomQuestionLayoutWidth)
  customQuestionResizeObserver?.disconnect()
  customQuestionResizeObserver = null
})

const handleScroll = () => {
  if (questionsAreaRef.value) {
    showBackToTop.value = questionsAreaRef.value.scrollTop > 200
  }
}

const scrollToTop = () => {
  if (questionsAreaRef.value) {
    questionsAreaRef.value.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

const questionTypes = computed(() => [
  { label: t('customExercise.singleChoice'), value: 'single' },
  { label: t('customExercise.multipleChoice'), value: 'multiple' },
  { label: t('customExercise.trueFalse'), value: 'trueFalse' },
  { label: t('customExercise.fillBlank'), value: 'fillBlank' },
  { label: t('customExercise.matching'), value: 'matching' }
])

const questions = ref<Question[]>([])
const getQuestionScore = (question: Question) => {
  if (question.type === 'single') return 10
  if (question.type === 'multiple') return 20
  if (question.type === 'trueFalse') return 10
  if (question.type === 'fillBlank') {
    const blankCount = Math.min(Math.max((question.blanks || []).length, 1), 10)
    return blankCount * 5
  }
  if (question.type === 'matching') {
    const pairCount = Math.min(Math.max((question.leftItems || []).length, 2), 10)
    return pairCount * 5
  }
  return 0
}

const syncQuestionScore = (question: Question): Question => ({
  ...question,
  score: getQuestionScore(question)
})

const totalScore = computed(() => questions.value.reduce((sum, q) => sum + getQuestionScore(q), 0))

const handleAddQuestion = (type: string) => {
  selectedType.value = type
  const newQuestion: Question = {
    type,
    content: '',
    score: type === 'multiple' ? 20 : 10,
    analysis: ''
  }
  
  if (type === 'single' || type === 'multiple') {
    newQuestion.options = [
      { text: '', type: 'text' },
      { text: '', type: 'text' },
      { text: '', type: 'text' },
      { text: '', type: 'text' }
    ]
    newQuestion.correctAnswer = type === 'single' ? undefined : []
  }
  
  if (type === 'trueFalse') {
    newQuestion.correctAnswer = undefined
  }
  
  if (type === 'fillBlank') {
    newQuestion.content = '这是题目内容「填空1」'
    newQuestion.blanks = [{ answer: '' }]
  }
  
  if (type === 'matching') {
    newQuestion.leftItems = [
      { type: 'text', content: '' },
      { type: 'text', content: '' }
    ]
    newQuestion.rightItems = [
      { type: 'text', content: '' },
      { type: 'text', content: '' }
    ]
    newQuestion.matchAnswers = [undefined, undefined]
  }
  
  questions.value.push(syncQuestionScore(newQuestion))
}

const updateQuestion = (index: number, question: Question) => {
  questions.value[index] = syncQuestionScore(question)
}

const showDeleteConfirm = (index: number) => {
  deleteIndex.value = index
  deleteModalVisible.value = true
}

const confirmDelete = () => {
  if (deleteIndex.value >= 0) {
    questions.value.splice(deleteIndex.value, 1)
    deleteIndex.value = -1
  }
  deleteModalVisible.value = false
}

const validateQuestion = (question: Question) => {
  let isValid = true
  
  // 题目内容必填
  if (!question.content?.trim()) {
    isValid = false
  }
  
  if (question.options) {
    const hasEmpty = question.options.some(opt => opt.type === 'text' && !opt.text?.trim())
    if (hasEmpty) isValid = false
  }
  
  // 连线题验证：左右列表数量必须相等
  if (question.type === 'matching') {
    const leftCount = (question.leftItems || []).length
    const rightCount = (question.rightItems || []).length
    if (leftCount !== rightCount) {
      isValid = false
    }
    if (leftCount < 2 || leftCount > 10) {
      isValid = false
    }
    // 检查左右列表是否有空内容
    const hasEmptyLeft = (question.leftItems || []).some(item => item.type === 'image' ? !item.image : !item.content?.trim())
    const hasEmptyRight = (question.rightItems || []).some(item => item.type === 'image' ? !item.image : !item.content?.trim())
    if (hasEmptyLeft || hasEmptyRight) {
      isValid = false
    }
    // 检查答案是否都已选择
    const answers = question.matchAnswers || []
    for (let i = 0; i < leftCount; i++) {
      if (answers[i] === undefined || answers[i] === null) {
        isValid = false
        break
      }
    }
    // 检查答案是否有重复
    const validAnswers = answers.filter(a => a !== undefined && a !== null) as number[]
    const uniqueAnswers = new Set(validAnswers)
    if (validAnswers.length !== uniqueAnswers.size) {
      isValid = false
    }
    // 检查列表2是否有未被配对的选项
    for (let i = 0; i < rightCount; i++) {
      if (!validAnswers.includes(i)) {
        isValid = false
        break
      }
    }
  }

  if (question.type === 'fillBlank') {
    const blankCount = (question.blanks || []).length
    if (blankCount < 1 || blankCount > 10) {
      isValid = false
    }
  }
  
  return isValid
}

const goBack = () => handleLeave(() => router.back())
const goHome = () => handleLeave(() => router.push('/teacher'))
const goTaskManagement = () => handleLeave(() => router.push('/taskmanagement'))
const goCustomExercise = () => handleLeave(() => router.push('/taskmanagement/custom-exercise'))

// 离开确认弹窗
const leaveModalVisible = ref(false)
const pendingNavigation = ref<(() => void) | null>(null)

// 检查是否有未保存的内容
const hasUnsavedContent = computed(() => {
  return exerciseName.value.trim() !== '' || 
         exerciseDesc.value.trim() !== '' || 
         questions.value.length > 0
})

// 处理离开
const handleLeave = (navigateFn: () => void) => {
  if (hasUnsavedContent.value) {
    pendingNavigation.value = navigateFn
    leaveModalVisible.value = true
  } else {
    navigateFn()
  }
}

// 确认离开
const confirmLeave = () => {
  leaveModalVisible.value = false
  if (pendingNavigation.value) {
    pendingNavigation.value()
    pendingNavigation.value = null
  }
}

// 转换题目数据为 API 格式
const transformQuestionToApi = (question: Question, index: number) => {
  const typeMap: Record<string, string> = {
    'single': 'single',
    'multiple': 'multiple',
    'trueFalse': 'judge',
    'fillBlank': 'blank',
    'matching': 'connect'
  }
  
  const result: any = {
    questionType: typeMap[question.type] || question.type,
    questionName: question.content, // 始终用文字内容
    score: getQuestionScore(question),
    analysis: question.analysis || '',
    sequence: index + 1, // 排序字段，按下标排序
    options: [],
    answers: []
  }

  // 编辑模式下保留 questionId，让后端识别为更新而非新增
  if (question.questionId !== undefined && question.questionId !== null && question.questionId !== '') {
    result.questionId = question.questionId
  }
  
  // 如果题目有图片，新增imageOssId字段
  if (question.contentImage) {
    result.imageOssId = question.contentImage
  }
  
  // 单选/多选题
  if (question.type === 'single' || question.type === 'multiple') {
    result.options = (question.options || []).map((opt, i) => {
      const option: any = {
        tempId: `opt_${index}_${i}`,
        optionLabel: String.fromCharCode(65 + i), // A, B, C, D...
        optionText: opt.text,
        sequence: i + 1
      }
      // 如果选项是图片类型且有图片，添加imageOssId字段
      if (opt.type === 'image' && opt.image) {
        option.imageOssId = opt.image
      }
      return option
    })
    
    if (question.type === 'single' && question.correctAnswer !== undefined) {
      result.answers = [{ optionTempId: `opt_${index}_${question.correctAnswer}` }]
    } else if (question.type === 'multiple' && Array.isArray(question.correctAnswer)) {
      result.answers = question.correctAnswer.map(idx => ({ optionTempId: `opt_${index}_${idx}` }))
    }
  }
  
  // 判断题
  if (question.type === 'trueFalse') {
    result.options = [
      { tempId: `opt_${index}_true`, optionLabel: 'A', optionText: '正确', sequence: 1 },
      { tempId: `opt_${index}_false`, optionLabel: 'B', optionText: '错误', sequence: 2 }
    ]
    if (question.correctAnswer === true) {
      result.answers = [{ optionTempId: `opt_${index}_true` }]
    } else if (question.correctAnswer === false) {
      result.answers = [{ optionTempId: `opt_${index}_false` }]
    }
  }
  
  // 填空题
  if (question.type === 'fillBlank') {
    result.options = []
    result.answers = (question.blanks || []).map((blank, i) => ({
      blankIndex: i + 1,
      blankText: blank.answer
    }))
  }
  
  // 连线题
  if (question.type === 'matching') {
    const leftItems = question.leftItems || []
    const rightItems = question.rightItems || []
    
    result.options = [
      ...leftItems.map((item, i) => {
        const option: any = {
          tempId: `opt_${index}_L${i}`,
          optionLabel: `L${i + 1}`,
          optionText: item.content || '',
          groupType: 'source',
          sequence: i + 1
        }
        if (item.type === 'image' && item.image) {
          option.imageOssId = item.image
        }
        return option
      }),
      ...rightItems.map((item, i) => {
        const option: any = {
          tempId: `opt_${index}_R${i}`,
          optionLabel: `R${i + 1}`,
          optionText: item.content || '',
          groupType: 'target',
          sequence: i + 1
        }
        if (item.type === 'image' && item.image) {
          option.imageOssId = item.image
        }
        return option
      })
    ]
    
    result.answers = (question.matchAnswers || [])
      .map((rightIdx, leftIdx) => {
        if (rightIdx !== undefined) {
          return {
            optionTempId: `opt_${index}_L${leftIdx}`,
            matchOptionTempId: `opt_${index}_R${rightIdx}`
          }
        }
        return null
      })
      .filter(Boolean)
  }
  
  return result
}

const handleSave = async () => {
  // 先检查是否有题目
  if (questions.value.length === 0) {
    ElMessage.warning(t('customExercise.pleaseAddQuestion'))
    return
  }
  
  // 再检查练习题名称
  if (!exerciseName.value.trim()) {
    exerciseNameError.value = true
    return
  }
  exerciseNameError.value = false
  
  let allValid = true
  questions.value.forEach(q => {
    q.showError = true
    if (!validateQuestion(q)) {
      allValid = false
    }
  })
  
  if (!allValid) {
    return
  }
  
  try {
    saving.value = true
    const apiQuestions = questions.value.map((q, i) => transformQuestionToApi(q, i))
    console.log(apiQuestions,'题目格式*******参数')
    
    if (isEditMode.value) {
      // 编辑模式 - 调用修改接口
      await updateExercise({
        exerciseId: route.query.id as string,
        exerciseName: exerciseName.value,
        exerciseDesc: exerciseDesc.value || undefined,
        questionCount: String(questions.value.length),
        totalScore: String(totalScore.value),
        questions: apiQuestions as any
      })
    } else {
      // 新增模式
      await addExercise({
        exerciseName: exerciseName.value,
        exerciseDesc: exerciseDesc.value || undefined,
        questionCount: String(questions.value.length),
        totalScore: String(totalScore.value),
        questions: apiQuestions as any
      })
    }
    
    ElMessage.success(t('common.editSuccess'))
    router.push('/taskmanagement/custom-exercise')
  } catch (error: any) {
   // ElMessage.error(error.message || t('customExercise.saveFailed'))
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.custom-question-page {
  --custom-question-min-width: 1280px;
  --custom-question-max-width: 1920px;
  --custom-question-shell-width: var(--custom-question-min-width);
  --custom-question-card-height: calc(100vh - 132px);
  --custom-question-primary: #005bc2;
  --custom-question-primary-dim: #0050ab;
  height: 100vh;
  min-width: var(--custom-question-min-width);
  overflow-x: auto;
  overflow-y: auto;
  background:
    radial-gradient(circle at top left, rgba(164, 193, 255, 0.16), transparent 32%),
    linear-gradient(180deg, #f8f9fa 0%, #f4f8ff 100%);
  color: #2e3335;
  font-family: "Manrope", "PingFang SC", sans-serif;
  -webkit-font-smoothing: antialiased;
}

.custom-question-page::-webkit-scrollbar,
.custom-question-editor-area::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-question-page::-webkit-scrollbar-track,
.custom-question-editor-area::-webkit-scrollbar-track {
  background: transparent;
}

.custom-question-page::-webkit-scrollbar-thumb,
.custom-question-editor-area::-webkit-scrollbar-thumb {
  background-color: rgba(174, 179, 181, 0.3);
  border-radius: 999px;
}

.custom-question-breadcrumb {
  width: 100vw;
  min-width: 100vw;
  margin-left: calc(50% - 50vw);
  margin-bottom: 20px;
  border-bottom: 1px solid rgba(174, 179, 181, 0.18);
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 10px 28px rgba(46, 51, 53, 0.04);
}

.custom-question-breadcrumb__inner {
  display: flex;
  align-items: center;
  gap: 12px;
  width: min(
    var(--custom-question-max-width),
    max(var(--custom-question-min-width), var(--custom-question-shell-width))
  );
  min-width: var(--custom-question-min-width);
  min-height: 64px;
  padding: 0 clamp(18px, 1.5vw, 24px);
  box-sizing: border-box;
  margin: 0 auto;
}

.custom-question-back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: #5a6062;
  transition: background-color 0.2s ease, color 0.2s ease;
  cursor: pointer;
}

.custom-question-back:hover {
  background: rgba(0, 91, 194, 0.06);
  color: var(--custom-question-primary);
}

.custom-question-breadcrumb__main {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
  color: #5a6062;
  font-size: 14px;
  font-weight: 600;
}

.custom-question-breadcrumb__link {
  cursor: pointer;
  transition: color 0.2s ease;
}

.custom-question-breadcrumb__link:hover {
  color: var(--custom-question-primary);
}

.custom-question-breadcrumb__separator {
  color: #aeb3b5;
  font-size: 13px;
}

.custom-question-breadcrumb__current {
  color: #2e3335;
  font-weight: 800;
}

.custom-question-save {
  min-width: 112px;
  height: 40px;
  border: 0 !important;
  border-radius: 14px !important;
  background: linear-gradient(135deg, #005bc2 0%, #0050ab 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 14px 28px rgba(0, 91, 194, 0.2);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.custom-question-save:hover {
  transform: translateY(-1px);
  box-shadow: 0 18px 34px rgba(0, 91, 194, 0.24);
}

.custom-question-shell {
  width: min(
    var(--custom-question-max-width),
    max(var(--custom-question-min-width), var(--custom-question-shell-width))
  );
  min-width: var(--custom-question-min-width);
  margin: 0 auto;
  padding: 0 clamp(18px, 1.5vw, 24px) 28px;
  box-sizing: border-box;
}

.custom-question-layout {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  gap: clamp(16px, 1.2vw, 22px);
  min-height: var(--custom-question-card-height);
  padding: 16px;
  border: 1px solid rgba(174, 179, 181, 0.18);
  border-radius: 28px;
  background: rgba(244, 248, 255, 0.86);
  box-shadow: 0 16px 36px rgba(46, 51, 53, 0.06);
}

.custom-question-sidebar {
  display: flex;
  flex-direction: column;
  padding: 18px 14px;
  border: 1px solid rgba(174, 179, 181, 0.2);
  border-radius: 22px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
  box-shadow: 0 12px 26px rgba(46, 51, 53, 0.04);
}

.custom-question-sidebar__title {
  margin-bottom: 16px;
  color: #2e3335;
  font-size: 14px;
  font-weight: 800;
  text-align: center;
}

.custom-question-type-btn {
  width: 108px;
  min-height: 42px;
  border: 1px solid rgba(0, 91, 194, 0.24);
  border-radius: 14px;
  background: #ffffff;
  color: var(--custom-question-primary);
  font-size: 14px;
  font-weight: 700;
  text-align: center;
  transition: all 0.2s ease;
  cursor: pointer;
}

.custom-question-type-btn:hover,
.custom-question-type-btn.is-active {
  background: var(--custom-question-primary);
  color: #ffffff;
  border-color: var(--custom-question-primary);
  box-shadow: 0 12px 24px rgba(0, 91, 194, 0.18);
  transform: translateY(-1px);
}

.custom-question-main {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  min-height: 0;
}

.custom-question-form-card,
.custom-question-editor-area {
  border: 1px solid rgba(174, 179, 181, 0.18);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 12px 26px rgba(46, 51, 53, 0.04);
}

.custom-question-form-card {
  padding: 18px 20px;
}

.custom-question-input {
  height: 38px;
  padding: 0 12px;
  border: 1px solid rgba(174, 179, 181, 0.3);
  border-radius: 12px;
  background: #ffffff;
  color: #2e3335;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.custom-question-input:focus {
  border-color: rgba(0, 91, 194, 0.42);
  box-shadow: 0 0 0 4px rgba(0, 91, 194, 0.08);
}

.custom-question-input.is-error {
  border-color: #f87171;
  background: rgba(254, 242, 242, 0.64);
}

.custom-question-editor-area {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 18px;
  overflow: auto;
}

.custom-question-divider {
  height: 14px;
  margin: 0;
  background: transparent;
}

.custom-question-backtop {
  position: fixed;
  right: max(32px, calc((100vw - var(--custom-question-shell-width)) / 2 + 34px));
  bottom: 32px;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 999px;
  background: var(--custom-question-primary);
  color: #ffffff;
  box-shadow: 0 16px 30px rgba(0, 91, 194, 0.22);
  transition: background-color 0.2s ease, transform 0.2s ease;
  cursor: pointer;
}

.custom-question-backtop:hover {
  background: var(--custom-question-primary-dim);
  transform: translateY(-1px);
}

.custom-question-modal-btn {
  min-width: 96px;
  min-height: 38px;
  padding: 0 26px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 700;
  transition: all 0.2s ease;
}

.custom-question-modal-btn--primary {
  border: 1px solid var(--custom-question-primary, #005bc2);
  background: var(--custom-question-primary, #005bc2);
  color: #ffffff;
}

.custom-question-modal-btn--primary:hover {
  background: var(--custom-question-primary-dim, #0050ab);
  border-color: var(--custom-question-primary-dim, #0050ab);
}

.custom-question-modal-btn--ghost {
  border: 1px solid rgba(0, 91, 194, 0.24);
  background: #ffffff;
  color: var(--custom-question-primary, #005bc2);
}

.custom-question-modal-btn--ghost:hover {
  background: rgba(0, 91, 194, 0.06);
}

.custom-question-modal-btn--danger {
  border: 1px solid #ef4444;
  background: #ef4444;
  color: #ffffff;
}

.custom-question-modal-btn--danger:hover {
  background: #dc2626;
  border-color: #dc2626;
}

.custom-question-page :deep([class*="bg-[#FF9900]"]) {
  background-color: var(--custom-question-primary) !important;
}

.custom-question-page :deep([class*="text-[#FF9900]"]) {
  color: var(--custom-question-primary) !important;
}

.custom-question-page :deep([class*="border-[#FF9900]"]) {
  border-color: var(--custom-question-primary) !important;
}

.custom-question-page :deep([class*="focus:border-[#FF9900]"]:focus) {
  border-color: var(--custom-question-primary) !important;
}

.custom-question-page :deep(.ring-\[\#FF9900\]\/20) {
  --tw-ring-color: rgba(0, 91, 194, 0.2) !important;
}

.custom-question-page :deep([class*="hover:text-[#e68a00]"]:hover) {
  color: var(--custom-question-primary-dim) !important;
}

.custom-question-page :deep([class*="hover:bg-[#FFF7E6]"]:hover),
.custom-question-page :deep([class*="bg-[#FFF7E6]"]) {
  background-color: rgba(0, 91, 194, 0.08) !important;
}

.custom-question-page :deep(.peer:checked + .radio-circle) {
  border-color: var(--custom-question-primary) !important;
}

.custom-question-page :deep(.peer:checked + .radio-circle::after),
.custom-question-page :deep(.peer:checked + .checkbox-box) {
  background: var(--custom-question-primary) !important;
}

.custom-question-page :deep(.peer:checked + .checkbox-box) {
  border-color: var(--custom-question-primary) !important;
}

:global(.custom-question-select-dropdown) {
  border-color: rgba(0, 91, 194, 0.18) !important;
}

:global(.custom-question-select-dropdown [class~="text-[#FF9900]"]) {
  color: #005bc2 !important;
}

:global(.custom-question-select-dropdown [class~="bg-[#FF9900]/10"]) {
  background-color: #f4f8ff !important;
}

:global(.custom-question-select-dropdown [class~="hover:bg-[#FF9900]/10"]:hover) {
  background-color: #f4f8ff !important;
}

:global(.custom-question-select-dropdown [class~="hover:text-[#FF9900]"]:hover) {
  color: #005bc2 !important;
}

:global(.custom-question-select-dropdown input[class~="focus:border-[#FF9900]"]:focus) {
  border-color: #005bc2 !important;
}

.custom-question-page :deep(.border-gray-200.rounded-lg.overflow-hidden.relative) {
  border-color: rgba(174, 179, 181, 0.16);
  border-radius: 20px;
  box-shadow: 0 10px 24px rgba(46, 51, 53, 0.04);
}

.custom-question-page :deep(.border-gray-200.rounded-lg.overflow-hidden.relative + .border-gray-200.rounded-lg.overflow-hidden.relative) {
  margin-top: 14px;
}

@media (max-width: 1500px) {
  .custom-question-breadcrumb__inner,
  .custom-question-shell {
    padding-left: 18px;
    padding-right: 18px;
  }

  .custom-question-layout {
    grid-template-columns: 138px minmax(0, 1fr);
    gap: 14px;
    padding: 14px;
  }

  .custom-question-sidebar {
    padding: 16px 12px;
  }

  .custom-question-type-btn {
    width: 100px;
  }

  .custom-question-form-card {
    padding: 16px 18px;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
