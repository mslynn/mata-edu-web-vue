import { ElSelect, ElOption, ElDatePicker, ElTimePicker, ElConfigProvider, ElSkeleton, ElSkeletonItem } from 'element-plus'
import en from 'element-plus/es/locale/lang/en'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.component('ElSelect', ElSelect)
  nuxtApp.vueApp.component('ElOption', ElOption)
  nuxtApp.vueApp.component('ElDatePicker', ElDatePicker)
  nuxtApp.vueApp.component('ElTimePicker', ElTimePicker)
  nuxtApp.vueApp.component('ElConfigProvider', ElConfigProvider)
  nuxtApp.vueApp.component('ElSkeleton', ElSkeleton)
  nuxtApp.vueApp.component('ElSkeletonItem', ElSkeletonItem)
  
  // 设置默认英文语言
  nuxtApp.vueApp.provide('locale', en)
})

