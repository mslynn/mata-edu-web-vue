<template>
  <div class="library-detail-page flex-1 flex flex-col">
    <!-- 顶部导航 -->
    <div class="detail-header flex items-center gap-3 px-6 py-4 bg-white border-b border-gray-100">
      <button class="back-btn w-8 h-8 flex items-center justify-center rounded-full hover:bg-[#F4F8FF]" @click="goBack">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="breadcrumb flex items-center text-sm text-gray-500">
        <span class="cursor-pointer transition-colors hover:text-[#005BC2]" @click="goBack">{{ $t('growth.library') }}</span>
        <span class="mx-2 text-gray-300">/</span>
        <span class="text-gray-800">{{ libraryDetail.title }}</span>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="flex-1 bg-white overflow-hidden">
      <!-- 加载中 -->
      <div v-if="loading" class="flex items-center justify-center h-full">
        <div class="text-gray-400">{{ $t('common.loading') }}...</div>
      </div>
      
      <div v-else class="content-wrapper">
        <!-- 标题 -->
        <h1 class="text-xl font-medium text-gray-800 text-center py-6">{{ libraryDetail.title }}</h1>
        
        <!-- 文章内容区 -->
        <div class="article-area">
          <div class="article-content">{{ plainContent }}</div>
          
          <!-- 附件资料 -->
          <div v-if="resourceList.length" class="resource-area">
            <div 
              v-for="file in resourceList" 
              :key="file.id"
              class="resource-item group"
              @click="downloadFile(file)"
            >
              <div class="flex items-center gap-3">
                <img :src="getFileIcon(file.fileType)" class="w-6 h-6" />
                <span class="resource-name">{{ file.name }}</span>
              </div>
              
              <!-- 下载图标 -->
              <div class="download-icon opacity-0 group-hover:opacity-100 transition-opacity">
                 <svg class="w-5 h-5 text-gray-400 transition-colors group-hover:text-[#005BC2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { growthAdmin } from '~/composables/api/growth'
import { cursorAdmin } from '~/composables/api/curosr'

import pdfIcon from '~/assets/images/pdf.png'
import docIcon from '~/assets/images/doc.png'
import xlsIcon from '~/assets/images/xls.png'
import mp4Icon from '~/assets/images/mp4.png'
import pngIcon from '~/assets/images/png.png'

definePageMeta({
  layout: 'sidebar'
})

const route = useRoute()
const router = useRouter()
const { getBookdetail, getBookresourceList } = growthAdmin()
const { downloadOSS } = cursorAdmin()

interface LibraryDetail {
  id: string
  title: string
  content: string
}

interface ResourceItem {
  id: number
  name: string
  ossId: string
  fileType: string
}

const libraryDetail = ref<LibraryDetail>({
  id: '',
  title: '',
  content: ''
})

const resourceList = ref<ResourceItem[]>([])
const loading = ref(false)

const plainContent = computed(() => formatRichTextToPlainText(libraryDetail.value.content))

const decodeHtmlEntities = (content: string) => {
  if (!content) return ''
  if (import.meta.client) {
    const textarea = document.createElement('textarea')
    textarea.innerHTML = content
    return textarea.value
  }
  return content
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

const formatRichTextToPlainText = (content: string) => {
  if (!content) return ''

  const normalizedContent = content
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|blockquote)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')

  return decodeHtmlEntities(normalizedContent)
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// 获取文件图标
const getFileIcon = (fileType: string) => {
  const type = fileType?.toLowerCase() || ''
  if (type.includes('pdf')) return pdfIcon
  if (type.includes('doc') || type.includes('word')) return docIcon
  if (type.includes('xls') || type.includes('excel')) return xlsIcon
  if (type.includes('mp4') || type.includes('video')) return mp4Icon
  if (type.includes('png') || type.includes('jpg') || type.includes('jpeg') || type.includes('gif')) return pngIcon
  return pdfIcon
}

// 返回
const goBack = () => {
  router.back()
}

// 下载附件
const downloadFile = async (file: ResourceItem) => {
  if (file.ossId) {
    try {
      const blobUrl = await downloadOSS(file.ossId)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = file.name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(blobUrl)
    } catch (error) {
      console.error('下载失败:', error)
    }
  }
}

// 加载详情
const loadLibraryDetail = async () => {
  const bookId = route.params.id as string
  loading.value = true
  try {
    const data = await getBookdetail(bookId)
    if (data) {
      libraryDetail.value = {
        id: data.bookId || data.id || bookId,
        title: data.title || data.bookName || '',
        content: data.content || data.bookContent || ''
      }
    }
    // 加载资源列表
    await loadResourceList(bookId)
  } catch (error) {
    console.error('加载图书详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载资源列表
const loadResourceList = async (bookId: string) => {
  try {
    const data = await getBookresourceList(bookId)
    resourceList.value = (data || []).map((item: any) => ({
      id: item.resourceId || item.id,
      name: item.fileName || item.resourceName || item.name || '',
      ossId: item.ossId || '',
      fileType: item.fileSuffix || item.resourceType || item.fileType || 'PDF'
    }))
  } catch (error) {
    console.error('加载资源列表失败:', error)
    resourceList.value = []
  }
}

onMounted(() => {
  loadLibraryDetail()
})
</script>

<style scoped>
.library-detail-page {
  --library-primary: #005bc2;
  --library-primary-hover: #004a9f;
  --library-primary-soft: #f4f8ff;

  height: calc(100vh - 70px);
  overflow: hidden;
}

.back-btn {
  color: #4b5563;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.back-btn:hover {
  color: var(--library-primary);
}

.content-wrapper {
  width: 77.6%;
  max-width: 1490px;
  height: 100%;
  margin: 0 auto;
  padding: 0 0 40px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.article-area {
  background: #FFFFFF;
  border-radius: 10px;
  padding: 30px 40px;
  margin-bottom: 30px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
}

.article-area::-webkit-scrollbar {
  width: 8px;
}

.article-area::-webkit-scrollbar-thumb {
  background: rgba(0, 91, 194, 0.24);
  border-radius: 999px;
}

.article-area::-webkit-scrollbar-track {
  background: transparent;
}

.article-content {
  font-size: 14px;
  line-height: 2;
  color: #333;
  white-space: pre-wrap;
  word-break: break-word;
}

.resource-area {
  padding: 20px 0;
}

.resource-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.resource-item:hover {
  background-color: #f5f7fa;
}

.resource-item:hover .resource-name {
  color: var(--library-primary);
}

.resource-name {
  font-size: 14px;
  color: #666;
  transition: color 0.2s;
}
</style>
