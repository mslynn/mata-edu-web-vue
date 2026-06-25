<template>
  <div class="h-full flex flex-col login-form">
    <!-- 账号输入 -->
    <div class="form-field">
      <label class="form-field-label">
        {{ identityLabelText }}
        <span
          v-if="identityTooltip"
          class="identity-tooltip"
          tabindex="0"
          role="img"
          aria-label="help"
          :data-tooltip="identityTooltip"
        >?</span>
      </label>
      <div :class="[
        'flex items-center input-line px-4 py-3 bg-white',
        errors.username && 'has-error'
      ]">
        <img src="~/assets/images/account.png" :alt="identityLabelText" class="mr-3  w-5 h-5" />
        <input 
          :type="identityType" 
          :value="modelValue.username"
          :minlength="identityMinlength"
          :maxlength="identityMaxlength"
          :name="identityName"
          :autocomplete="identityAutocomplete"
          @input="handleInput('username', $event)"
          :placeholder="identityPlaceholderText"
          class="flex-1 border-none outline-none text-sm text-[#808080] placeholder-[#CCCCCC] bg-transparent"
        />
      </div>
      <p v-if="errors.username" class="field-error">{{ identityErrorText }}</p>
    </div>

    <!-- 密码输入 -->
    <div class="form-field">
      <label class="form-field-label">{{ t('auth.password') }}</label>
      <div :class="[
        'flex items-center input-line px-4 py-3 bg-white relative',
        errors.password && 'has-error'
      ]">
        <img src="~/assets/images/mima.png" :alt="t('auth.password')" class="mr-3  w-5 h-5" />
        <input 
          :type="showPassword ? 'text' : 'password'"
          :value="modelValue.password"
          minlength="6"
          maxlength="30"
          :name="passwordName"
          :autocomplete="passwordAutocomplete"
          @input="handleInput('password', $event)"
          :placeholder="t('auth.pleaseInputPassword')"
          class="flex-1 border-none outline-none text-sm text-[#808080] placeholder-[#CCCCCC] bg-transparent"
        />
        <button 
          type="button"
          @click="showPassword = !showPassword"
          class="ml-2 hover:opacity-100 transition-opacity"
        >
          <img 
            v-if="showPassword" 
            src="~/assets/images/eye-open.png" 
            alt="show password" 
            class="w-4 h-4"
          />
          <img 
            v-else 
            src="~/assets/images/eye-close.png" 
            alt="hide password" 
            class="w-4 h-4"
          />
        </button>
      </div>
      <p v-if="errors.password" class="field-error">{{ t('auth.pleaseInputPassword') }}</p>
    </div>

    <!-- 忘记密码链接 -->
    <div class="text-right mb-6">
      <a href="#" class="text-gray-400 text-xs hover:text-[#0f67ff] no-underline" @click.prevent="emit('forgot-password')">{{ t('auth.forgotPassword') }}</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const { $i18n } = useNuxtApp()
const t = (key: string) => $i18n.t(key)

interface Props {
  modelValue: {
    username: string
    password: string
  }
  errors: {
    username: boolean
    password: boolean
  }
  identityLabel?: string
  identityTooltip?: string
  identityPlaceholder?: string
  identityType?: 'text' | 'email'
  identityMinlength?: number
  identityMaxlength?: number
  identityErrorMessage?: string
  identityName?: string
  identityAutocomplete?: string
  passwordName?: string
  passwordAutocomplete?: string
}

const props = withDefaults(defineProps<Props>(), {
  identityType: 'text',
  identityMinlength: 6,
  identityMaxlength: 30,
  identityName: 'username',
  identityAutocomplete: 'username',
  passwordName: 'password',
  passwordAutocomplete: 'current-password',
})

const emit = defineEmits<{
  'update:modelValue': [value: { username: string; password: string }]
  'update:errors': [value: { username: boolean; password: boolean }]
  'forgot-password': []
}>()

const showPassword = ref(false)

const identityLabelText = computed(() => props.identityLabel || t('auth.username'))
const identityPlaceholderText = computed(() => props.identityPlaceholder || t('auth.pleaseInputAccount'))
const identityErrorText = computed(() => props.identityErrorMessage || identityPlaceholderText.value)

const handleInput = (field: 'username' | 'password', event: Event) => {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', {
    ...props.modelValue,
    [field]: value
  })
  // 清除错误状态
  if (props.errors[field]) {
    emit('update:errors', {
      ...props.errors,
      [field]: false
    })
  }
}
</script>

<style scoped>
.form-field-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.identity-tooltip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  border-radius: 999px;
  background: #e5e7eb;
  color: #6b7280;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  cursor: help;
  position: relative;
  outline: none;
}

.identity-tooltip:hover,
.identity-tooltip:focus-visible {
  background: #d1d5db;
  color: #374151;
}

.identity-tooltip::after {
  content: attr(data-tooltip);
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: 220px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #1f2937;
  color: #ffffff;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.4;
  text-align: left;
  white-space: normal;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.15s ease;
  z-index: 30;
  pointer-events: none;
}

.identity-tooltip:hover::after,
.identity-tooltip:focus-visible::after {
  opacity: 1;
  visibility: visible;
}
</style>

