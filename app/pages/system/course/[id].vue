<template>
  <div
    ref="pageRef"
    class="course-detail-page"
    :style="{ '--course-shell-width': courseShellWidth }"
  >
    <div class="course-detail-header">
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
        <div class="header-breadcrumb">
          <button type="button" class="header-breadcrumb__link" @click="goBack">
            {{ $t("course.courseResource") }}
          </button>
          <span class="header-breadcrumb__separator">/</span>
          <span class="header-breadcrumb__current">{{ courseInfo.name || "--" }}</span>
        </div>
      </div>
    </div>

    <div class="course-detail-summary">
      <div class="course-summary-card">
        <div class="course-summary-cover">
          <img
            v-if="courseInfo.courseCoverUrl"
            :src="courseInfo.courseCoverUrl"
            :alt="$t('common.courseCover')"
            class="cover-img"
          />
          <div v-else class="course-summary-cover__empty">
            {{ courseInfo.name?.slice(0, 2) || "课程" }}
          </div>
        </div>

        <div class="course-summary-main">
          <div class="course-summary-title-row">
            <h1 class="course-summary-title">{{ courseInfo.name }}</h1>
            <div v-if="courseLabelList.length > 0" class="course-summary-tags">
              <span
                v-for="label in courseLabelList"
                :key="label"
                class="course-summary-tag"
              >
                {{ label }}
              </span>
            </div>
          </div>

          <div class="course-summary-desc">
            <div
              v-if="courseInfo.description"
              class="course-summary-desc__rich"
              v-html="courseInfo.description"
            ></div>
            <span v-else>{{ $t("common.noData") }}</span>
          </div>

          <div class="course-summary-actions">
            <button
              class="summary-action-btn summary-action-btn--primary"
              @click="showEvaluationModal = true"
            >
              {{ $t("course.courseEvaluation") }}
            </button>
            <button
              class="summary-action-btn summary-action-btn--ghost"
              @click="showClassModal = true"
            >
              {{ $t("course.setVisibleClass") }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 设置可见班级弹窗 -->
    <ClassVisibilityModal
      v-model:visible="showClassModal"
      :course-id="String(route.params.id)"
      @confirm="handleClassConfirm"
    />

    <!-- 课程测评弹窗 -->
    <CourseEvaluationModal
      v-model:visible="showEvaluationModal"
      :course-id="String(route.params.id)"
      @distribute="handleDistribute"
    />

    <!-- 开课设置弹窗 -->
    <StartClassModal
      v-model:visible="showStartClassModal"
      :class-list="startClassData.classList"
      :course-list="startClassData.courseList"
      :course-tree="startClassData.courseTree"
      :initial-course-id="startClassData.initialCourseId"
      :initial-chapter-id="startClassData.initialChapterId"
      theme="teacher2"
      ref="startClassModalRef"
      @class-change="handleClassChange"
      @course-change="handleCourseChange"
      @confirm="handleStartClassConfirm"
    />

    <div ref="courseMainRef" class="course-detail-body">
      <aside class="course-detail-sidebar">
        <div class="course-sidebar-card">
          <div class="course-sidebar-title">{{ $t("course.chapterDetails") }}</div>
          <div class="course-chapter-list">
            <div
              v-for="chapter in chapters"
              :key="chapter.id"
              class="course-chapter-item"
              :class="{ active: activeChapter === chapter.id }"
              @click="activeChapter = chapter.id"
            >
              <div class="course-chapter-main">
                <span class="course-chapter-name">{{ chapter.name }}</span>
                <span class="course-chapter-status">
                  {{
                    chapter.isPrepare === 1
                      ? $t("course.continuePrepare")
                      : $t("course.startPrepare")
                  }}
                </span>
              </div>
              <div class="course-chapter-actions">
                <button
                  class="chapter-action-btn chapter-action-btn--ghost"
                  @click.stop="handlePrepare(chapter)"
                >
                  {{
                    chapter.isPrepare === 1
                      ? $t("course.continuePrepare")
                      : $t("course.startPrepare")
                  }}
                </button>
                <button
                  class="chapter-action-btn chapter-action-btn--primary"
                  @click.stop="handleStartClass(chapter)"
                >
                  {{ $t("course.startClass") }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <section class="course-detail-workspace">
        <div class="course-tab-shell">
          <button
            v-for="tab in tabs"
            :key="tab.value"
            class="course-tab-btn"
            :class="{ active: activeTab === tab.value }"
            @click="activeTab = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="course-resource-panel">
          <div v-if="chapterLoading" class="course-empty-state">
            <span>{{ $t("common.loading") }}</span>
          </div>

          <template v-else-if="activeTab === 'resource'">
            <template v-if="teachingResources.length > 0">
              <div
                v-for="group in teachingResources"
                :key="group.resourceName"
                class="resource-section"
              >
                <div
                  class="section-header"
                  @click="toggleTeachingSection(group.resourceName)"
                >
                  <svg
                    class="arrow-icon"
                    :class="{ expanded: teachingExpandedSections[group.resourceName] }"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                  <span
                    >{{ group.resourceName }}({{ group.resourceList?.length || 0 }})</span
                  >
                </div>
                <div
                  v-if="teachingExpandedSections[group.resourceName]"
                  class="section-content"
                >
                  <div class="resource-grid">
                    <div
                      v-for="item in group.resourceList"
                      :key="item.resourceId"
                      class="resource-item"
                      @click="openTeachingResource(item)"
                    >
                      <img
                        class="resource-icon-img"
                        :src="getFileIconSrc(getFileType(item.fileName))"
                        :alt="getFileType(item.fileName)"
                      />
                      <span class="resource-name">{{ item.fileName }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <div v-else class="course-empty-state">{{ $t("common.noData") }}</div>
          </template>

          <template v-else-if="activeTab === 'task'">
            <template v-if="taskResources.length > 0">
              <div
                v-for="group in taskResources"
                :key="group.resourceName"
                class="resource-section"
              >
                <div
                  class="section-header"
                  @click="toggleTaskSection(group.resourceName)"
                >
                  <svg
                    class="arrow-icon"
                    :class="{ expanded: taskExpandedSections[group.resourceName] }"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                  <span
                    >{{ group.resourceName }}({{ group.resourceList?.length || 0 }})</span
                  >
                </div>
                <div
                  v-if="taskExpandedSections[group.resourceName]"
                  class="section-content"
                >
                  <div class="resource-grid">
                    <div
                      v-for="item in group.resourceList"
                      :key="item.resourceId"
                      class="resource-item"
                      @click="openTaskResource(item)"
                    >
                      <img
                        class="resource-icon-img"
                        :src="getFileIconSrc(getFileType(item.fileName))"
                        :alt="getFileType(item.fileName)"
                      />
                      <span class="resource-name">{{ item.fileName }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <div v-else class="course-empty-state">{{ $t("common.noData") }}</div>
          </template>

          <template v-else-if="activeTab === 'personal'">
            <template v-if="personalResources.length > 0">
              <div
                v-for="group in personalResources"
                :key="group.resourceName"
                class="resource-section"
              >
                <div
                  class="section-header"
                  @click="togglePersonalSection(group.resourceName)"
                >
                  <svg
                    class="arrow-icon"
                    :class="{ expanded: personalExpandedSections[group.resourceName] }"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                  <span
                    >{{ group.resourceName }}({{ group.resourceList?.length || 0 }})</span
                  >
                </div>
                <div
                  v-if="personalExpandedSections[group.resourceName]"
                  class="section-content"
                >
                  <div class="resource-grid">
                    <div
                      v-for="item in group.resourceList"
                      :key="item.resourceId"
                      class="resource-item"
                      @click="openPersonalResource(item)"
                    >
                      <img
                        class="resource-icon-img"
                        :src="getFileIconSrc(getFileType(item.fileName))"
                        :alt="getFileType(item.fileName)"
                      />
                      <span class="resource-name">{{ item.fileName }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </template>
            <div v-else class="course-empty-state">{{ $t("common.noData") }}</div>
          </template>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted, onBeforeUnmount, computed } from "vue";
import { useI18n } from "vue-i18n";
import { cursorAdmin } from "~/composables/api/curosr";
import { useTeacher } from "~/composables/api/useTeacher";
import { ElMessage } from "~/components/ui";

const { locale, t } = useI18n();
definePageMeta({ layout: "blank" });

const route = useRoute();
const router = useRouter();
const pageRef = ref<HTMLElement | null>(null);
const courseMainRef = ref<HTMLElement | null>(null);
const courseLayoutWidth = ref(1360);
const { getCursorDetail, startPrepare, getChapterResourceList } = cursorAdmin();
const {
  getTeachChapterList,
  getClassListNoPage,
  getCourseMenuTree,
  getTeacherStatus,
} = useTeacher();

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

// 加载课程详情函数
const loadCourseDetail = async () => {
  try {
    const data = await getCursorDetail(String(route.params.id));
    if (data) {
      courseInfo.value.name = data.courseName || courseInfo.value.name;
      courseInfo.value.description = data.courseDesc || courseInfo.value.description;
      courseInfo.value.courseCoverUrl = data.courseCoverUrl || "";
      courseInfo.value.courseLabels = data.courseLabels || "";

      // 更新章节列表
      if (data.chapterList && Array.isArray(data.chapterList)) {
        chapters.value = data.chapterList.map((c: any, idx: number) => ({
          id: c.chapterId || idx + 1,
          name: c.chapterName || `章节${idx + 1}`,
          isPrepare: c.isPrepare || 0,
        }));

        // 默认选中第一个章节并加载详情（仅在初次加载且没有选中章节时）
        if (!activeChapter.value && chapters.value.length > 0 && chapters.value[0]) {
          activeChapter.value = chapters.value[0].id;
        }
      }
    }
  } catch (error) {
    console.error("加载课程详情失败:", error);
  }
};

// 监听语言变化
watch(locale, () => {
  loadCourseDetail();
  if (activeChapter.value) {
    loadChapterDetail(activeChapter.value);
  }
});

// 页面加载时
onMounted(() => {
  loadCourseDetail();
  syncCourseLayoutWidth();
  window.addEventListener("resize", syncCourseLayoutWidth);
  window.visualViewport?.addEventListener("resize", syncCourseLayoutWidth);
});

const courseInfo = ref({
  id: route.params.id,
  name: "",
  description: "",
  courseCoverUrl: "",
  courseLabels: "",
});

const courseLabelList = computed(() => {
  if (!courseInfo.value.courseLabels) return [];
  return courseInfo.value.courseLabels
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s !== "");
});
const chapters = ref<{ id: number; name: string; isPrepare: number }[]>([]);
const activeChapter = ref<number | null>(null);
const chapterLoading = ref(false);
const tabs = computed(() => [
  { label: t("prepare.teachingResource"), value: "resource", resourceType: 1 },
  { label: t("prepare.learningTask"), value: "task", resourceType: 2 },
  { label: t("prepare.personalResource"), value: "personal", resourceType: 3 },
]);
const activeTab = ref("resource");

// 资源项接口定义
interface ResourceItem {
  resourceId: number;
  chapterId: string;
  resourceType: number;
  resourceCategory: number;
  resourceName: string;
  ossId: string;
  fileName: string;
  modifyNum: number;
}
interface ResourceGroup {
  resourceCategory: number | null;
  resourceName: string;
  resourceList: ResourceItem[];
}

// 教学资源数据
const teachingResources = ref<ResourceGroup[]>([]);
const teachingExpandedSections = reactive<Record<string, boolean>>({});

// 学习任务数据
const taskResources = ref<ResourceGroup[]>([]);
const taskExpandedSections = reactive<Record<string, boolean>>({});

// 个人资源数据
const personalResources = ref<ResourceGroup[]>([]);
const personalExpandedSections = reactive<Record<string, boolean>>({});

// 切换教学资源分组展开状态
const toggleTeachingSection = (name: string) => {
  teachingExpandedSections[name] = !teachingExpandedSections[name];
};

// 切换学习任务分组展开状态
const toggleTaskSection = (name: string) => {
  taskExpandedSections[name] = !taskExpandedSections[name];
};

// 切换个人资源分组展开状态
const togglePersonalSection = (name: string) => {
  personalExpandedSections[name] = !personalExpandedSections[name];
};

// 根据文件名获取文件类型
const getFileType = (fileName: string) => {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  const typeMap: Record<string, string> = {
    doc: "word",
    docx: "word",
    ppt: "ppt",
    pptx: "ppt",
    xls: "excel",
    xlsx: "excel",
    pdf: "pdf",
    ucd: "ucd",
  };
  return typeMap[ext] || "default";
};

// 打开教学资源
const openTeachingResource = (item: ResourceItem) => {
  const type = getFileType(item.fileName);
  navigateTo(
    `/system/course/prepare/${route.params.id}?chapterId=${
      activeChapter.value
    }&resourceId=${item.resourceId}&tab=resource&ossId=${
      item.ossId
    }&resourceName=${encodeURIComponent(item.fileName)}&resourceType=${type}`
  );
};

// 打开学习任务资源
const openTaskResource = (item: ResourceItem) => {
  const type = getFileType(item.fileName);
  navigateTo(
    `/system/course/prepare/${route.params.id}?chapterId=${
      activeChapter.value
    }&resourceId=${item.resourceId}&tab=task&ossId=${
      item.ossId
    }&resourceName=${encodeURIComponent(item.fileName)}&resourceType=${type}`
  );
};

// 打开个人资源
const openPersonalResource = (item: ResourceItem) => {
  const type = getFileType(item.fileName);
  navigateTo(
    `/system/course/prepare/${route.params.id}?chapterId=${
      activeChapter.value
    }&resourceId=${item.resourceId}&tab=personal&ossId=${
      item.ossId
    }&resourceName=${encodeURIComponent(item.fileName)}&resourceType=${type}`
  );
};

// 获取当前 tab 对应的 resourceType
const getCurrentResourceType = () => {
  const currentTab = tabs.value.find((t) => t.value === activeTab.value);
  return currentTab?.resourceType || 1;
};

// 加载章节资源
const loadChapterDetail = async (chapterId: number, resourceType?: number) => {
  chapterLoading.value = true;
  try {
    const type = resourceType ?? getCurrentResourceType();
    const data = await getChapterResourceList(String(chapterId), type);
    if (data) {
      if (type === 1) {
        // 教学资源
        teachingResources.value = data || [];
        teachingResources.value.forEach((group) => {
          if (teachingExpandedSections[group.resourceName] === undefined) {
            teachingExpandedSections[group.resourceName] = true;
          }
        });
      } else if (type === 2) {
        // 学习任务
        taskResources.value = data || [];
        taskResources.value.forEach((group) => {
          if (taskExpandedSections[group.resourceName] === undefined) {
            taskExpandedSections[group.resourceName] = true;
          }
        });
      } else if (type === 3) {
        // 个人资源
        personalResources.value = data || [];
        personalResources.value.forEach((group) => {
          if (personalExpandedSections[group.resourceName] === undefined) {
            personalExpandedSections[group.resourceName] = true;
          }
        });
      }
    }
  } catch (error) {
    console.error("加载章节资源失败:", error);
  } finally {
    chapterLoading.value = false;
  }
};

// 监听章节切换
watch(activeChapter, (newChapterId) => {
  if (newChapterId) {
    loadChapterDetail(newChapterId);
  }
});

// 监听 tab 切换
watch(activeTab, () => {
  if (activeChapter.value) {
    loadChapterDetail(activeChapter.value);
  }
});

// 引入图标图片
import pptIcon from "~/assets/images/ppt.png";
import docIcon from "~/assets/images/doc.png";
import xlsIcon from "~/assets/images/xls.png";
import pdfIcon from "~/assets/images/pdf.png";
import mp4Icon from "~/assets/images/mp4.png";
import pngIcon from "~/assets/images/png.png";
import sbIcon from "~/assets/images/sb.png";
import pyIcon from "~/assets/images/py.png";

// 根据文件类型获取图标图片路径
const getFileIconSrc = (type: string) => {
  const iconMap: Record<string, string> = {
    ppt: pptIcon,
    word: docIcon,
    excel: xlsIcon,
    pdf: pdfIcon,
    video: mp4Icon,
    image: pngIcon,
    scratch: sbIcon,
    python: pyIcon,
  };
  return iconMap[type] || docIcon;
};

// 设置可见班级弹窗
const showClassModal = ref(false);
const handleClassConfirm = (selectedIds: number[]) => {
  console.log("选中的班级:", selectedIds);
};

// 课程测评弹窗
const showEvaluationModal = ref(false);
const handleDistribute = (item: { id: number; name: string }) => {
  console.log("下发测评:", item);
};

// 开课设置弹窗
const showStartClassModal = ref(false);
const startClassModalRef = ref<any>(null);
const startClassData = reactive({
  classList: [] as { classId: string; className: string }[],
  courseList: [] as { courseId: string; courseName: string }[],
  courseTree: [] as {
    menuId: number | null;
    menuName: string;
    courseList: { courseId: string; courseName: string }[];
  }[],
  initialCourseId: "",
  initialChapterId: "",
});
const ongoingClassroomBlockedMessage = "需先结束当前课程才能开始新的课程";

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

// 班级切换时不再需要更新课程列表（班级和课程独立）
const handleClassChange = (classId: string) => {
  // 清空已选章节
  if (startClassModalRef.value) {
    startClassModalRef.value.setChapterList([]);
  }
};

// 课程切换时加载章节列表
const handleCourseChange = async (courseId: string, classId: string) => {
  try {
    const data = await getTeachChapterList(courseId, classId);
    if (data && startClassModalRef.value) {
      const chapters = (Array.isArray(data) ? data : []).map((c: any) => ({
        chapterId: String(c.chapterId),
        chapterName: c.chapterName,
        isLastClass: c.isLastClass || false,
      }));
      startClassModalRef.value.setChapterList(chapters);
    }
  } catch (error) {
    console.error("加载章节列表失败:", error);
    if (startClassModalRef.value) {
      startClassModalRef.value.setChapterList([]);
    }
  }
};

// 确认开课
const handleStartClassConfirm = async (data: {
  classId: string;
  courseId: string;
  chapterId: string;
}) => {
  console.log("开课数据:", data);

  const { beginClass } = useTeacher();
  const peerId = data.classId;
  const className =
    startClassData.classList.find((item) => item.classId === data.classId)?.className ||
    "";

  try {
    await beginClass({
      classId: data.classId,
      courseId: data.courseId,
      chapterId: data.chapterId,
      peerId,
    });
    console.log("开始上课成功");

    navigateTo(
      `/system/classroom/${data.chapterId}?classId=${
        data.classId
      }&className=${encodeURIComponent(className)}&courseId=${
        data.courseId
      }&from=course&autoQuickLogin=1`
    );
  } catch (error: any) {
    console.error("开始上课失败:", error);
  }
};

// 章节操作
const handlePrepare = async (chapter: {
  id: number;
  name: string;
  isPrepare: number;
}) => {
  // 如果是开始备课（isPrepare === 0），先调用接口
  if (chapter.isPrepare === 0) {
    try {
      await startPrepare(String(chapter.id), String(route.params.id));
      // 更新本地状态
      chapter.isPrepare = 1;
    } catch (error) {
      console.error("开始备课失败:", error);
      return;
    }
  }
  // 跳转到备课页面
  navigateTo(`/system/course/prepare/${route.params.id}?chapterId=${chapter.id}`);
};

const handleStartClass = async (chapter: { id: number; name: string }) => {
  console.log("开始上课:", chapter);

  if (!(await ensureNoOngoingClassroomBeforeStart())) {
    return;
  }

  // 设置初始数据
  startClassData.initialCourseId = String(route.params.id);
  startClassData.initialChapterId = String(chapter.id);

  // 并行调用两个独立的接口
  try {
    const [classListRes, courseTreeRes] = await Promise.all([
      getClassListNoPage(),
      getCourseMenuTree(),
    ]);

    // 设置班级列表
    if (classListRes && Array.isArray(classListRes)) {
      startClassData.classList = classListRes.map((item: any) => ({
        classId: String(item.classId || item.id),
        className: item.className,
      }));
    } else {
      startClassData.classList = [];
    }

    // 设置课程树形结构
    if (courseTreeRes && Array.isArray(courseTreeRes)) {
      // 递归提取所有课程（用于扁平列表兼容）
      const extractAllCourses = (
        nodes: any[]
      ): { courseId: string; courseName: string }[] => {
        let courses: { courseId: string; courseName: string }[] = [];
        nodes.forEach((node: any) => {
          // 提取当前节点的课程
          if (node.courseList && Array.isArray(node.courseList)) {
            node.courseList.forEach((course: any) => {
              courses.push({
                courseId: String(course.courseId),
                courseName: course.courseName,
              });
            });
          }
          // 递归提取子节点的课程
          if (node.children && Array.isArray(node.children)) {
            courses = courses.concat(extractAllCourses(node.children));
          }
        });
        return courses;
      };

      // 设置树形结构（保持原始结构）
      startClassData.courseTree = courseTreeRes;

      // 设置扁平列表（兼容）
      startClassData.courseList = extractAllCourses(courseTreeRes);
    } else {
      startClassData.courseTree = [];
      startClassData.courseList = [];
    }
  } catch (error) {
    console.error("获取开课设置失败:", error);
    startClassData.classList = [];
    startClassData.courseTree = [];
    startClassData.courseList = [
      { courseId: String(route.params.id), courseName: courseInfo.value.name },
    ];
  }

  // 打开弹窗
  showStartClassModal.value = true;
};

onBeforeUnmount(() => {
  if (typeof window === "undefined") return;

  window.removeEventListener("resize", syncCourseLayoutWidth);
  window.visualViewport?.removeEventListener("resize", syncCourseLayoutWidth);
});
</script>

<style scoped>
.course-detail-page {
  --course-shell-width: 1360px;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: radial-gradient(
      circle at top right,
      rgba(75, 142, 255, 0.1),
      transparent 24%
    ),
    linear-gradient(180deg, #f8f9fa 0%, #f5f7fa 100%);
  overflow: hidden;
}

.course-detail-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 clamp(20px, 1.8vw, 32px);
  height: 50px;
  background: #ffffff;
  color: #333;
  flex-shrink: 0;
  border-bottom: 1px solid #e8e8e8;
  position: relative;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-link {
  display: flex;
  align-items: center;
  color: #666;
  text-decoration: none;
}

.back-link:hover {
  color: #005bc2;
}

.back-icon {
  width: 22px;
  height: 22px;
}

.header-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.header-breadcrumb__link {
  border: none;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  transition: color 0.2s ease;
}

.header-breadcrumb__link:hover {
  color: #005bc2;
}

.header-breadcrumb__separator {
  color: #b5b5b5;
}

.header-breadcrumb__current {
  color: #333;
  font-weight: 500;
}

.course-detail-summary {
  width: min(100%, 1800px, var(--course-shell-width));
  margin: 0 auto;
  padding: 18px clamp(20px, 1.8vw, 32px) 0;
  flex-shrink: 0;
}

.course-summary-card {
  display: flex;
  gap: 24px;
  align-items: stretch;
  padding: 22px;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.course-summary-cover {
  width: 220px;
  aspect-ratio: 1 / 1;
  flex-shrink: 0;
  border-radius: 14px;
  overflow: hidden;
  background: linear-gradient(180deg, #1679d8 0%, #005bc2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.course-summary-cover__empty {
  color: #ffffff;
  font-size: 32px;
  font-weight: 800;
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.course-summary-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.course-summary-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.course-summary-title {
  margin: 0;
  color: #20262d;
  font-size: 24px;
  font-weight: 700;
}

.course-summary-desc__rich {
  font-size: 14px;
  line-height: 2;
  color: #5b6472;
  word-break: break-word;
}

.course-summary-desc__rich :deep(p) {
  margin-bottom: 1em;
}

.course-summary-desc__rich :deep(h1),
.course-summary-desc__rich :deep(h2),
.course-summary-desc__rich :deep(h3),
.course-summary-desc__rich :deep(h4) {
  margin-bottom: 0.5em;
  color: #20262d;
  font-weight: 600;
}

.course-summary-desc__rich :deep(ul),
.course-summary-desc__rich :deep(ol) {
  padding-left: 1.5em;
  margin-bottom: 1em;
}

.course-summary-desc__rich :deep(li) {
  margin-bottom: 0.4em;
}

.course-summary-desc__rich :deep(a) {
  color: #005bc2;
  text-decoration: underline;
}

.course-summary-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.course-summary-tag {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(0, 91, 194, 0.08);
  border: 1px solid rgba(0, 91, 194, 0.22);
  color: #005bc2;
  font-size: 12px;
  font-weight: 600;
}

.course-summary-desc {
  height: 180px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px 18px;
  border-radius: 12px;
  background: #f5f7fa;
  color: #596063;
  font-size: 14px;
  line-height: 1.85;
  white-space: pre-wrap;
  word-break: break-word;
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 91, 194, 0.28) transparent;
}

.course-summary-desc::-webkit-scrollbar {
  width: 8px;
}

.course-summary-desc::-webkit-scrollbar-thumb {
  background: rgba(0, 91, 194, 0.28);
  border-radius: 999px;
}

.course-summary-desc::-webkit-scrollbar-track {
  background: transparent;
}

.course-summary-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.summary-action-btn {
  min-height: 38px;
  padding: 0 20px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.summary-action-btn--primary {
  border: none;
  background: #005bc2;
  color: #ffffff;
}

.summary-action-btn--primary:hover {
  background: #004fa8;
}

.summary-action-btn--ghost {
  border: 1px solid #005bc2;
  background: #ffffff;
  color: #005bc2;
}

.summary-action-btn--ghost:hover {
  background: #f4f8ff;
}

.course-detail-body {
  width: min(100%, 1800px, var(--course-shell-width));
  margin: 0 auto;
  flex: 1;
  min-height: 0;
  display: flex;
  gap: 18px;
  padding: 18px clamp(20px, 1.8vw, 32px) 20px;
  overflow: hidden;
}

.course-detail-sidebar {
  width: 420px;
  flex-shrink: 0;
  display: flex;
  min-height: 0;
  height: 100%;
}

.course-sidebar-card {
  width: 100%;
  height: 100%;
  background: #ffffff;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.course-sidebar-title {
  text-align: center;
  padding: 18px 20px;
  font-size: 22px;
  font-weight: 500;
  color: #696969;
  border-bottom: 1px solid #f0f0f0;
  flex-shrink: 0;
}

.course-chapter-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 0;
}

.course-chapter-item {
  margin: 0 12px 10px;
  padding: 14px 16px;
  border-radius: 12px;
  border: 1px solid #edf1f5;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.2s;
}

.course-chapter-item:hover,
.course-chapter-item.active {
  background: #f4f8ff;
  border-color: rgba(0, 91, 194, 0.18);
}

.course-chapter-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.course-chapter-name {
  color: #2d3337;
  font-size: 14px;
  font-weight: 600;
}

.course-chapter-status {
  flex-shrink: 0;
  color: #005bc2;
  font-size: 12px;
  font-weight: 600;
}

.course-chapter-actions {
  display: flex;
  gap: 8px;
}

.chapter-action-btn {
  min-height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.chapter-action-btn--ghost {
  border: 1px solid #005bc2;
  background: #ffffff;
  color: #005bc2;
}

.chapter-action-btn--ghost:hover {
  background: #f4f8ff;
}

.chapter-action-btn--primary {
  border: none;
  background: #005bc2;
  color: #ffffff;
}

.chapter-action-btn--primary:hover {
  background: #004fa8;
}

.course-detail-workspace {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.course-tab-shell {
  display: flex;
  align-items: flex-end;
  gap: 14px;
  padding: 0 0 0 16px;
  flex-shrink: 0;
}

.course-tab-btn {
  min-width: 140px;
  padding: 12px 24px;
  border: 1px solid #d6dde6;
  border-bottom: none;
  border-radius: 12px 12px 0 0;
  font-size: 16px;
  color: #666;
  background: #ffffff;
  cursor: pointer;
  transition: all 0.2s;
}

.course-tab-btn:hover {
  color: #005bc2;
}

.course-tab-btn.active {
  background: #005bc2;
  border-color: #005bc2;
  color: #ffffff;
}

.course-resource-panel {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 22px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e8edf3;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.resource-section {
  margin-bottom: 18px;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  font-weight: 600;
}

.section-header:hover {
  color: #005bc2;
}

.arrow-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.2s;
}

.arrow-icon.expanded {
  transform: rotate(180deg);
}

.section-content {
  padding-left: 24px;
}

.resource-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.resource-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #f8f9fa;
  border-radius: 10px;
  min-width: 220px;
  max-width: 320px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
}

.resource-item:hover {
  background: #f4f8ff;
  border-color: rgba(0, 91, 194, 0.14);
}

.resource-icon-img {
  width: 30px;
  height: 30px;
  object-fit: contain;
  flex-shrink: 0;
}

.resource-name {
  font-size: 13px;
  color: #333;
  line-height: 1.45;
  word-break: break-all;
}

.course-empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 260px;
  color: #999;
  font-size: 14px;
}

@media (max-width: 1400px) {
  .course-detail-sidebar {
    width: 360px;
  }
}

@media (max-width: 1200px) {
  .course-detail-header,
  .course-detail-summary,
  .course-detail-body {
    width: 100%;
  }

  .course-detail-body {
    flex-direction: column;
    overflow: hidden;
  }

  .course-detail-sidebar {
    width: 100%;
    height: auto;
  }

  .course-summary-card {
    flex-direction: column;
  }

  .course-summary-cover {
    width: 180px;
  }

  .course-chapter-list {
    flex: none;
    height: 420px;
  }
}
</style>
