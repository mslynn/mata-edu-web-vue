<template>
  <div class="email-code-form">
    <div v-if="!codeSent" class="email-code-form__setup">
      <div class="login-page__teacher-field">
        <label>{{ isZhLocale ? '邮箱' : 'Email' }}</label>
        <div
          :class="[
            'login-page__teacher-input',
            errors.email && 'login-page__teacher-input--error'
          ]"
        >
          <input
            type="email"
            autocomplete="email"
            :value="modelValue.email"
            :placeholder="isZhLocale ? '请输入邮箱' : 'Enter your email'"
            @input="handleEmailInput"
          />
        </div>
        <p v-if="errors.email" class="login-page__teacher-error">{{ emailErrorMsg }}</p>
      </div>

      <button
        type="button"
        class="email-code-form__send-full"
        :disabled="isSending"
        @click="handleSendCode"
      >
        {{ isSending ? (isZhLocale ? '发送中...' : 'Sending...') : (isZhLocale ? '发送验证码' : 'Send Code') }}
      </button>
    </div>

    <div v-else class="email-code-form__verify">
      <button
        type="button"
        class="email-code-form__back"
        @click="emit('toggle-password-login')"
      >
        <svg
          class="email-code-form__back-icon"
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
        <span>{{ isZhLocale ? '返回' : 'Back' }}</span>
      </button>

      <div class="email-code-form__otp-group">
        <label class="email-code-form__label">{{ isZhLocale ? '验证码' : 'Verification Code' }}</label>
        <div class="email-code-form__otp-row">
          <input
            v-for="(_, index) in 6"
            :key="index"
            :ref="(el) => setOtpRef(el, index)"
            :value="codeChars[index]"
            type="text"
            inputmode="numeric"
            maxlength="1"
            class="email-code-form__otp-box"
            :class="{ 'email-code-form__otp-box--error': errors.code }"
            @input="handleOtpInput(index, $event)"
            @keydown.backspace="handleOtpBackspace(index, $event)"
            @paste="handleOtpPaste"
          />
        </div>
        <p v-if="errors.code" class="login-page__teacher-error email-code-form__code-error">
          {{ isZhLocale ? '请输入验证码' : 'Please enter the verification code' }}
        </p>
      </div>

      <p class="email-code-form__sent-tip">
        {{ isZhLocale ? '验证码已发送至' : 'Code sent to' }}
        <strong>{{ modelValue.email }}</strong>
      </p>

      <p class="email-code-form__resend-line">
        {{ isZhLocale ? '没收到？' : "Didn't receive?" }}
        <button
          type="button"
          class="email-code-form__resend-link"
          :disabled="countdown > 0 || isSending"
          @click="handleSendCode"
        >
          {{ countdown > 0
            ? (isZhLocale ? `重新发送（${countdown}s）` : `Resend (${countdown}s)`)
            : (isZhLocale ? '重新发送' : 'Resend') }}
        </button>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";

const { $i18n } = useNuxtApp();

interface Props {
  modelValue: {
    email: string;
    code: string;
  };
  errors: {
    email: boolean;
    code: boolean;
  };
  codeSent?: boolean;
  isSending?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  codeSent: false,
  isSending: false,
});

const emit = defineEmits<{
  "update:modelValue": [value: { email: string; code: string }];
  "update:errors": [value: { email: boolean; code: boolean }];
  "send-code": [email: string];
  "toggle-password-login": [];
  submit: [];
}>();

const isZhLocale = computed(() =>
  String($i18n.locale?.value || "").startsWith("zh")
);

const countdown = ref(0);
const emailErrorMsg = ref("");
const otpRefs = ref<Array<HTMLInputElement | null>>([]);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const codeChars = computed(() => {
  const value = (props.modelValue.code || "").replace(/\D/g, "").slice(0, 6);
  return Array.from({ length: 6 }, (_, index) => value[index] || "");
});

const updateCodeValue = (value: string) => {
  emit("update:modelValue", {
    ...props.modelValue,
    code: value.replace(/\D/g, "").slice(0, 6),
  });
};

const setOtpRef = (el: Element | ComponentPublicInstance | null, index: number) => {
  otpRefs.value[index] = el as HTMLInputElement | null;
};

const focusOtp = (index: number) => {
  nextTick(() => {
    otpRefs.value[index]?.focus();
    otpRefs.value[index]?.select();
  });
};

const handleEmailInput = (event: Event) => {
  emit("update:modelValue", {
    ...props.modelValue,
    email: (event.target as HTMLInputElement).value,
  });
  if (props.errors.email) {
    emit("update:errors", {
      ...props.errors,
      email: false,
    });
  }
};

const handleOtpInput = (index: number, event: Event) => {
  const input = (event.target as HTMLInputElement).value.replace(/\D/g, "").slice(-1);
  const chars = [...codeChars.value];
  chars[index] = input;
  updateCodeValue(chars.join(""));

  if (props.errors.code) {
    emit("update:errors", {
      ...props.errors,
      code: false,
    });
  }

  if (input && index < 5) {
    focusOtp(index + 1);
  }
};

const handleOtpBackspace = (index: number, event: KeyboardEvent) => {
  if (codeChars.value[index]) {
    const chars = [...codeChars.value];
    chars[index] = "";
    updateCodeValue(chars.join(""));
    return;
  }

  if (index > 0) {
    event.preventDefault();
    const chars = [...codeChars.value];
    chars[index - 1] = "";
    updateCodeValue(chars.join(""));
    focusOtp(index - 1);
  }
};

const handleOtpPaste = (event: ClipboardEvent) => {
  event.preventDefault();
  const pasted = (event.clipboardData?.getData("text") || "")
    .replace(/\D/g, "")
    .slice(0, 6);
  updateCodeValue(pasted);
  if (props.errors.code) {
    emit("update:errors", {
      ...props.errors,
      code: false,
    });
  }
  focusOtp(Math.min(Math.max(pasted.length - 1, 0), 5));
};

const startCountdown = () => {
  countdown.value = 60;
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
};

const handleSendCode = () => {
  if (countdown.value > 0 || props.isSending) return;

  const email = (props.modelValue.email || "").trim();
  if (!email) {
    emailErrorMsg.value = isZhLocale.value ? "请输入邮箱" : "Please enter your email";
    emit("update:errors", { ...props.errors, email: true });
    return;
  }

  if (!emailPattern.test(email)) {
    emailErrorMsg.value = isZhLocale.value
      ? "请输入正确的邮箱地址"
      : "Please enter a valid email address";
    emit("update:errors", { ...props.errors, email: true });
    return;
  }

  emit("update:errors", {
    ...props.errors,
    email: false,
    code: false,
  });
  emit("send-code", email);
};

const markCodeSent = () => {
  updateCodeValue("");
  startCountdown();
  focusOtp(0);
};

watch(
  () => props.codeSent,
  (sent) => {
    if (sent) {
      focusOtp(0);
    }
  }
);

watch(
  () => props.modelValue.code,
  (value, oldValue) => {
    const code = String(value || "").replace(/\D/g, "").slice(0, 6);
    const oldCode = String(oldValue || "").replace(/\D/g, "").slice(0, 6);
    if (code.length === 6 && oldCode.length !== 6) {
      emit("submit");
    }
  }
);

defineExpose({ markCodeSent });
</script>

<style scoped>
.email-code-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.email-code-form__setup,
.email-code-form__verify {
  display: flex;
  flex-direction: column;
}

.email-code-form__setup {
  gap: 14px;
}

.email-code-form__verify {
  gap: 16px;
}

.email-code-form__send-full {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(90deg, #4b8eff 0%, #7a5af8 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 12px 24px rgba(90, 108, 255, 0.24);
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.email-code-form__send-full:hover:not(:disabled) {
  transform: translateY(-1px);
}

.email-code-form__send-full:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.email-code-form__back {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.email-code-form__back-icon {
  flex: 0 0 auto;
}

.email-code-form__otp-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.email-code-form__label {
  color: #374151;
  font-size: 13px;
  line-height: 1.3;
  font-weight: 600;
}

.email-code-form__otp-row {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: center;
  width: 100%;
}

.email-code-form__otp-box {
  width: 42px;
  min-width: 42px;
  height: 50px;
  border: 1px solid #d8dfeb;
  border-radius: 12px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcff 100%);
  color: #111827;
  font-size: 22px;
  font-weight: 700;
  text-align: center;
  outline: none;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease,
    background 0.18s ease;
}

.email-code-form__otp-box:focus {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow:
    0 0 0 3px rgba(59, 130, 246, 0.12),
    0 8px 18px rgba(59, 130, 246, 0.12);
  transform: translateY(-1px);
}

.email-code-form__otp-box--error {
  border-color: rgba(239, 68, 68, 0.42);
}

.email-code-form__code-error {
  margin-top: -4px;
}

.email-code-form__sent-tip {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
}

.email-code-form__sent-tip strong {
  color: #111827;
  font-weight: 700;
}

.email-code-form__resend-line {
  margin: -8px 0 0;
  color: #9ca3af;
  font-size: 13px;
  line-height: 1.5;
  text-align: center;
}

.email-code-form__resend-link {
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.email-code-form__resend-link:disabled {
  color: #9ca3af;
  cursor: not-allowed;
}

.login-page__teacher-field {
  width: 100%;
}

.login-page__teacher-field label {
  display: block;
  margin-bottom: 8px;
  color: #374151;
  font-size: 13px;
  line-height: 1.3;
  font-weight: 600;
}

.login-page__teacher-input {
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.login-page__teacher-input:focus-within {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.login-page__teacher-input--error {
  border-color: rgba(239, 68, 68, 0.42);
}

.login-page__teacher-input input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #111827;
  font-size: 13px;
  line-height: 1.4;
  font-weight: 400;
}

.login-page__teacher-input input::placeholder {
  color: #9ca3af;
}

.login-page__teacher-error {
  margin: 6px 0 0;
  color: #ef4444;
  font-size: 12px;
  line-height: 1.4;
}

@media (max-width: 520px) {
  .email-code-form__otp-row {
    gap: 8px;
  }

  .email-code-form__otp-box {
    width: 40px;
    min-width: 40px;
  }
}
</style>
