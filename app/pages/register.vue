<template>
  <div class="reg">
    <div class="reg__card">
      <!-- 左侧营销面板 -->
      <section class="reg__aside">
        <div class="reg__rocket"><span>🚀</span></div>
        <img
          src="~/assets/newimages/logo.svg"
          alt="Matata AI Space"
          class="reg__aside-logo"
        />
        <p>{{ isZhLocale ? '今天就开启你的 AI 学习之旅' : 'Start your AI-powered learning journey today' }}</p>
        <ul class="reg__perks">
          <li><span class="reg__perk-tick">✓</span>{{ isZhLocale ? '免费开始使用' : 'Free to get started' }}</li>
          <li><span class="reg__perk-tick">✓</span>{{ isZhLocale ? '无需信用卡' : 'No credit card required' }}</li>
          <li><span class="reg__perk-tick">✓</span>{{ isZhLocale ? '随时可取消' : 'Cancel anytime' }}</li>
        </ul>
      </section>

      <!-- 右侧表单面板 -->
      <section class="reg__main">
        <div class="reg__top">
          <button type="button" class="reg__change" @click="goBack">
            <span class="material-symbols-outlined">chevron_left</span>
            <span>{{ isZhLocale ? '切换角色' : 'Change role' }}</span>
          </button>
          <LanguageSwitcher />
        </div>

        <div class="reg__brand">
          <span class="reg__logo">M</span>
          <h2>AI Space</h2>
        </div>
        <p class="reg__sub">
          {{ isZhLocale ? '创建教师账号以管理班级。' : 'Create your teacher account to manage classes.' }}
        </p>

        <!-- 步骤条 -->
        <ol class="reg__steps">
          <li
            v-for="(s, i) in steps"
            :key="s.key"
            class="reg__step"
          >
            <span
              class="reg__step-dot"
              :class="{
                'is-active': step === i + 1,
                'is-done': step > i + 1,
              }"
            >
              <span v-if="step > i + 1" class="material-symbols-outlined">check</span>
              <template v-else>{{ i + 1 }}</template>
            </span>
            <span
              class="reg__step-label"
              :class="{ 'is-current': step === i + 1, 'is-done': step > i + 1 }"
            >{{ isZhLocale ? s.zh : s.en }}</span>
            <span v-if="i < steps.length - 1" class="reg__step-sep">-</span>
          </li>
        </ol>

        <button
          v-if="step > 1 && step < 5"
          type="button"
          class="reg__back"
          @click="prevStep"
        >
          <span class="material-symbols-outlined">arrow_back</span>
          <span>{{ isZhLocale ? '返回' : 'Back' }}</span>
        </button>

        <!-- 步骤 1：基本信息 -->
        <div v-if="step === 1" class="reg__form">
          <div class="reg__row">
            <div class="reg__field">
              <label>{{ isZhLocale ? '名' : 'First Name' }} <i>*</i></label>
              <div :class="['reg__input', errors.firstName && 'reg__input--error']">
                <input v-model="form.firstName" type="text" placeholder="John" @input="errors.firstName = false" />
              </div>
            </div>
            <div class="reg__field">
              <label>{{ isZhLocale ? '姓' : 'Last Name' }} <i>*</i></label>
              <div :class="['reg__input', errors.lastName && 'reg__input--error']">
                <input v-model="form.lastName" type="text" placeholder="Doe" @input="errors.lastName = false" />
              </div>
            </div>
          </div>

          <div class="reg__field">
            <label>{{ isZhLocale ? '邮箱' : 'Email' }} <i>*</i></label>
            <div :class="['reg__input', errors.email && 'reg__input--error']">
              <input
                v-model="form.email"
                type="email"
                :placeholder="isZhLocale ? '请输入邮箱' : 'Enter your email'"
                @input="errors.email = false"
              />
            </div>
            <p v-if="errors.email" class="reg__err">{{ emailErrorMsg }}</p>
          </div>

          <label class="reg__agree">
            <input v-model="form.agreed" type="checkbox" />
            <span>
              {{ isZhLocale ? '我同意' : 'I agree to the' }}
              <NuxtLink to="/agreement/user-agreement" target="_blank">{{ isZhLocale ? '服务条款' : 'Terms of Service' }}</NuxtLink>
              {{ isZhLocale ? '和' : 'and' }}
              <NuxtLink to="/agreement/privacy-policy" target="_blank">{{ isZhLocale ? '隐私政策' : 'Privacy Policy' }}</NuxtLink>。
              {{ isZhLocale ? '我也同意接收产品更新和营销邮件。' : 'I also agree to receive product updates and marketing emails.' }}
            </span>
          </label>

          <button type="button" class="reg__primary" @click="submitStep1">
            {{ isZhLocale ? '继续' : 'Continue' }}
          </button>

          <p class="reg__signin">
            {{ isZhLocale ? '已有账号？' : 'Already have an account?' }}
            <button type="button" @click="goBack">{{ isZhLocale ? '去登录' : 'Sign in' }}</button>
          </p>
        </div>

        <!-- 步骤 2：地区与学校 -->
        <div v-else-if="step === 2" class="reg__form">
          <div class="reg__field">
            <label>{{ isZhLocale ? '国家 / 地区' : 'Country / Region' }} <i>*</i></label>
            <div class="reg__search-wrap">
              <div class="reg__input">
                <input
                  v-model="areaKeyword"
                  type="text"
                  :placeholder="isZhLocale ? '请输入国家或地区名称搜索' : 'Search country or region'"
                  @focus="handleAreaFocus"
                  @blur="handleAreaBlur"
                  @input="handleAreaKeywordInput"
                />
              </div>
              <div
                v-if="showAreaDropdown"
                class="reg__area-dropdown"
              >
                <div v-if="areaLoading" class="reg__area-empty reg__area-empty--dropdown">
                  {{ isZhLocale ? '加载中...' : 'Loading...' }}
                </div>
                <button
                  v-else-if="areaOptions.length > 0"
                  v-for="item in areaOptions"
                  :key="getAreaOptionKey(item)"
                  type="button"
                  class="reg__area-option"
                  :class="{ 'is-active': selectedArea?.code === getAreaOptionCode(item) }"
                  @mousedown.prevent="selectAreaOption(item)"
                >
                  <span class="reg__area-option-name">{{ getAreaOptionDisplayName(item) }}</span>
                  <span v-if="getAreaOptionSubName(item)" class="reg__area-option-meta">
                    {{ getAreaOptionSubName(item) }}
                  </span>
                </button>
                <div v-else class="reg__area-empty reg__area-empty--dropdown">
                  {{ isZhLocale ? '暂无匹配地区' : 'No matching regions' }}
                </div>
              </div>
            </div>
            <p v-if="areaErrorMsg" class="reg__err">{{ areaErrorMsg }}</p>
          </div>

          <div class="reg__field">
            <label>{{ isZhLocale ? '学校' : 'School' }}</label>
            <div class="reg__input">
              <input
                v-model="form.schoolName"
                type="text"
                :placeholder="isZhLocale ? '请输入学校名称' : 'Enter your school name'"
              />
            </div>
          </div>

          <button type="button" class="reg__primary" @click="submitStep2">
            {{ isZhLocale ? '继续' : 'Continue' }}
          </button>
        </div>

        <!-- 步骤 3：设置密码 -->
        <div v-else-if="step === 3" class="reg__form">
          <div class="reg__field">
            <label>{{ isZhLocale ? '设置密码' : 'Create Password' }} <i>*</i></label>
            <div :class="['reg__input', errors.password && 'reg__input--error']">
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                :placeholder="isZhLocale ? '设置一个强密码' : 'Create a strong password'"
                @input="errors.password = false; passwordErrorMsg = ''"
              />
              <button type="button" class="reg__eye" @click="showPassword = !showPassword">
                <span class="material-symbols-outlined">{{ showPassword ? 'visibility' : 'visibility_off' }}</span>
              </button>
            </div>
            <p v-if="errors.password" class="reg__err">{{ passwordErrorMsg }}</p>
          </div>

          <div class="reg__field">
            <label>{{ isZhLocale ? '确认密码' : 'Confirm Password' }} <i>*</i></label>
            <div :class="['reg__input', errors.confirm && 'reg__input--error']">
              <input
                v-model="form.confirm"
                :type="showConfirm ? 'text' : 'password'"
                :placeholder="isZhLocale ? '再次输入密码' : 'Confirm your password'"
                @input="errors.confirm = false"
              />
              <button type="button" class="reg__eye" @click="showConfirm = !showConfirm">
                <span class="material-symbols-outlined">{{ showConfirm ? 'visibility' : 'visibility_off' }}</span>
              </button>
            </div>
            <p v-if="errors.confirm" class="reg__err">{{ isZhLocale ? '两次输入的密码不一致' : 'Passwords do not match' }}</p>
          </div>

          <button type="button" class="reg__primary" @click="submitStep3">
            {{ isZhLocale ? '继续' : 'Continue' }}
          </button>
        </div>

        <!-- 步骤 4：邮箱验证码 -->
        <div v-else-if="step === 4" class="reg__form">
          <div class="reg__field">
            <label>{{ isZhLocale ? '请输入验证码' : 'Enter verification code' }}</label>
            <div class="reg__otp">
              <input
                v-for="(_, i) in 6"
                :key="i"
                ref="otpRefs"
                v-model="otp[i]"
                type="text"
                inputmode="numeric"
                maxlength="1"
                :class="{ 'reg__otp-box--filled': otp[i] }"
                class="reg__otp-box"
                @input="onOtpInput(i, $event)"
                @keydown.delete="onOtpDelete(i, $event)"
                @paste="onOtpPaste"
              />
            </div>
            <p class="reg__otp-tip">
              {{ isZhLocale ? '我们已发送验证码至' : 'We sent a code to' }}
              <strong>{{ form.email }}</strong>
            </p>
            <p v-if="otpError" class="reg__err reg__err--center">
              {{ isZhLocale ? '验证码不正确，请重试' : 'Incorrect code, please try again' }}
            </p>
            <p class="reg__resend">
              {{ isZhLocale ? '没收到？' : "Didn't receive it?" }}
              <button type="button" :disabled="countdown > 0" @click="resendCode">
                {{ countdown > 0
                  ? (isZhLocale ? `${countdown}秒后重发` : `Resend in ${countdown}s`)
                  : (isZhLocale ? '重新发送' : 'Resend code') }}
              </button>
            </p>
          </div>

          <button type="button" class="reg__primary" :disabled="verifying" @click="verifyCode">
            {{ verifying
              ? (isZhLocale ? '验证中...' : 'Verifying...')
              : (isZhLocale ? '验证并创建账号' : 'Verify & Create Account') }}
          </button>
        </div>

        <!-- 步骤 5：完成 -->
        <div v-else class="reg__done">
          <div class="reg__done-tick"><span class="material-symbols-outlined">check</span></div>
          <h3>{{ isZhLocale ? '欢迎来到 Matata AI Space！' : 'Welcome to Matata AI Space!' }}</h3>
          <p>
            {{ isZhLocale ? '你的账号已创建成功。' : 'Your account has been created successfully.' }}<br />
            {{ isZhLocale ? '现在可以开启你的 AI 学习之旅了。' : 'You can now start your AI learning journey.' }}
          </p>
          <button type="button" class="reg__primary" @click="goToDashboard">
            {{ isZhLocale ? '开始使用' : 'Get Started' }}
          </button>
        </div>
      </section>
    </div>

  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { useAuth } from "~/composables/api/useAuth";

definePageMeta({
  layout: "auth",
});

const { $i18n } = useNuxtApp();
const route = useRoute();
const { HaiWaiRegister, getEmailCode, getareaList } = useAuth();

const isZhLocale = computed(() =>
  String($i18n.locale?.value || "").startsWith("zh")
);

const steps = [
  { key: "info", en: "Info", zh: "信息" },
  { key: "region", en: "Region", zh: "地区" },
  { key: "password", en: "Password", zh: "密码" },
  { key: "verify", en: "Verify", zh: "验证" },
  { key: "done", en: "Done", zh: "完成" },
];

const step = ref(1);

const form = reactive({
  firstName: "",
  lastName: "",
  email: typeof route.query.email === "string" ? route.query.email : "",
  agreed: false,
  schoolName: "",
  password: "",
  confirm: "",
});

interface AreaOption {
  [key: string]: any;
}

const errors = reactive({
  firstName: false,
  lastName: false,
  email: false,
  area: false,
  password: false,
  confirm: false,
});

const showPassword = ref(false);
const showConfirm = ref(false);
const emailErrorMsg = ref("");
const passwordErrorMsg = ref("");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 密码强度规则
const rules = computed(() => ({
  length: form.password.length >= 8,
  upper: /[A-Z]/.test(form.password),
  lower: /[a-z]/.test(form.password),
  number: /\d/.test(form.password),
}));
const passwordValid = computed(() =>
  Object.values(rules.value).every(Boolean)
);

const prevStep = () => {
  if (step.value > 1) step.value -= 1;
};

// 步骤 1：基本信息
const submitStep1 = async () => {
  errors.firstName = !form.firstName.trim();
  errors.lastName = !form.lastName.trim();
  errors.email = !emailPattern.test(form.email.trim());
  if (errors.email) {
    emailErrorMsg.value = isZhLocale.value
      ? "请输入正确的邮箱地址"
      : "Please enter a valid email address";
  }
  if (errors.firstName || errors.lastName || errors.email) return;
  if (!form.agreed) {
    ElMessage.warning(
      isZhLocale.value
        ? "请先同意服务条款和隐私政策"
        : "Please agree to the Terms of Service and Privacy Policy"
    );
    return;
  }
  const sent = await sendCode();
  if (!sent) return;
  step.value = 2;
};

// 步骤 2：地区与学校
const submitStep2 = () => {
  errors.area = !selectedArea.value;
  if (errors.area) {
    areaErrorMsg.value = isZhLocale.value
      ? "请选择国家或地区"
      : "Please select a country or region";
    return;
  }
  step.value = 3;
};

// 步骤 3：密码
const submitStep3 = () => {
  if (!passwordValid.value) {
    errors.password = true;
    passwordErrorMsg.value = isZhLocale.value
      ? "密码需至少 8 位，且包含大写字母、小写字母和数字"
      : "Password must be at least 8 characters and include uppercase, lowercase, and a number";
    return;
  }
  if (form.password !== form.confirm) {
    errors.confirm = true;
    return;
  }
  step.value = 4;
};

// 步骤 4：邮箱验证码（6 位 OTP）
const otp = reactive<string[]>(["", "", "", "", "", ""]);
const otpRefs = ref<HTMLInputElement[]>([]);
const otpError = ref(false);
const verifying = ref(false);
const countdown = ref(0);
const otpValue = computed(() => otp.join(""));
const areaKeyword = ref("");
const areaLoading = ref(false);
const areaOptions = ref<AreaOption[]>([]);
const selectedArea = ref<{ code: string; name: string; displayName: string; raw: AreaOption } | null>(null);
const areaErrorMsg = ref("");
const showAreaDropdown = ref(false);
let areaSearchTimer: ReturnType<typeof setTimeout> | null = null;

const focusOtp = (i: number) => {
  nextTick(() => otpRefs.value[i]?.focus());
};

const onOtpInput = (i: number, e: Event) => {
  otpError.value = false;
  const v = (e.target as HTMLInputElement).value.replace(/\D/g, "");
  otp[i] = v.slice(-1) || "";
  if (otp[i] && i < 5) focusOtp(i + 1);
};

const onOtpDelete = (i: number, e: KeyboardEvent) => {
  if (!otp[i] && i > 0) {
    e.preventDefault();
    otp[i - 1] = "";
    focusOtp(i - 1);
  }
};

const onOtpPaste = (e: ClipboardEvent) => {
  e.preventDefault();
  const text = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, 6);
  for (let i = 0; i < 6; i++) otp[i] = text[i] || "";
  focusOtp(Math.min(text.length, 5));
};

// 填满 6 位自动校验
watch(otpValue, (val) => {
  if (step.value === 4 && val.length === 6 && !verifying.value) {
    verifyCode();
  }
});

const startCountdown = () => {
  countdown.value = 60;
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) clearInterval(timer);
  }, 1000);
};

async function sendCode() {
  try {
    const res = await getEmailCode(form.email.trim());
    if (res?.code === 200) {
      if (countdown.value <= 0) {
        startCountdown();
      }
      ElMessage.success(
        isZhLocale.value ? "验证码已发送至您的邮箱" : "Verification code sent to your email"
      );
      return true;
    }
  } catch {
    ElMessage.error(
      isZhLocale.value ? "验证码发送失败，请稍后重试" : "Failed to send code, please try again"
    );
    return false;
  }
  return false;
}

const resendCode = () => {
  if (countdown.value > 0) return;
  otp.fill("");
  otpError.value = false;
  focusOtp(0);
  sendCode();
};

const getAreaOptionCode = (item: AreaOption) =>
  String(item?.code || item?.areaCode || item?.countryCode || item?.id || item?.value || "");

const getAreaOptionName = (item: AreaOption) =>
  String(item?.name || item?.areaName || item?.countryName || item?.label || "").trim();

const getAreaOptionSubName = (item: AreaOption) =>
  String(item?.parentName || item?.continentName || item?.enName || item?.englishName || "").trim();

const getAreaOptionCityName = (item: AreaOption) =>
  String(item?.cityName || item?.childName || item?.regionName || item?.subName || "").trim();

const getAreaOptionDisplayName = (item: AreaOption) => {
  const countryName = getAreaOptionName(item);
  const cityName = getAreaOptionCityName(item);
  return cityName && cityName !== countryName ? `${countryName} ${cityName}` : countryName;
};

const getAreaOptionKey = (item: AreaOption) => `${getAreaOptionCode(item)}-${getAreaOptionName(item)}`;

const fetchAreaOptions = async (keyword: string) => {
  areaLoading.value = true;
  areaErrorMsg.value = "";
  try {
    const data = await getareaList({ keyword, limit: "20" });
    areaOptions.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("获取地区列表失败", error);
    areaOptions.value = [];
    areaErrorMsg.value = isZhLocale.value ? "地区加载失败，请稍后重试" : "Failed to load regions, please try again";
  } finally {
    areaLoading.value = false;
  }
};

const handleAreaKeywordInput = () => {
  areaErrorMsg.value = "";
  errors.area = false;
  showAreaDropdown.value = true;
  if (areaSearchTimer) clearTimeout(areaSearchTimer);
  areaSearchTimer = setTimeout(() => {
    fetchAreaOptions(areaKeyword.value.trim());
  }, 300);
};

const handleAreaFocus = () => {
  showAreaDropdown.value = true;
  if (!areaOptions.value.length && !areaLoading.value) {
    fetchAreaOptions(areaKeyword.value.trim());
  }
};

const handleAreaBlur = () => {
  setTimeout(() => {
    showAreaDropdown.value = false;
  }, 120);
};

const selectAreaOption = (item: AreaOption) => {
  const code = getAreaOptionCode(item);
  const name = getAreaOptionName(item);
  const displayName = getAreaOptionDisplayName(item);
  selectedArea.value = code && name ? { code, name, displayName, raw: item } : null;
  areaKeyword.value = displayName;
  areaErrorMsg.value = "";
  errors.area = false;
  showAreaDropdown.value = false;
};

const doRegister = async () => {
  const countryCode = selectedArea.value?.code || "";
  const countryName = selectedArea.value?.name || "";
  const cityCode = String(selectedArea.value?.raw?.cityCode || selectedArea.value?.raw?.childCode || "");
  const cityName = String(selectedArea.value?.raw?.cityName || selectedArea.value?.raw?.childName || "");

  const res = await HaiWaiRegister(
    form.firstName.trim(),
    form.lastName.trim(),
    form.email.trim(),
    form.password,
    form.confirm,
    otpValue.value,
    countryCode || undefined,
    countryName || undefined,
    cityCode || undefined,
    cityName || undefined,
    form.schoolName.trim() || undefined,
  );

  if (res?.code === 200) {
    step.value = 5;
    return;
  }

  throw new Error(res?.msg || "register failed");
};

const verifyCode = async () => {
  if (otpValue.value.length !== 6 || verifying.value) return;
  verifying.value = true;
  otpError.value = false;
  try {
    await doRegister();
  } catch (error) {
    console.error("海外注册失败", error);
    otpError.value = true;
    otp.fill("");
    focusOtp(0);
  } finally {
    verifying.value = false;
  }
};

watch(
  () => step.value,
  async (value) => {
    if (value === 2 && areaOptions.value.length === 0 && !areaLoading.value) {
      await fetchAreaOptions("");
    }
  },
  { immediate: true }
);

const goBack = () => {
  navigateTo("/");
};

const goToDashboard = () => {
  navigateTo(`/?email=${encodeURIComponent(form.email.trim())}`);
};
</script>

<style scoped>
@font-face {
  font-family: "Material Symbols Outlined";
  font-style: normal;
  font-weight: 100 700;
  src: url("/fonts/material-symbols-outlined-full.ttf") format("truetype");
}

.material-symbols-outlined {
  font-family: "Material Symbols Outlined";
  font-weight: normal;
  font-style: normal;
  font-size: 24px;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  -webkit-font-feature-settings: "liga";
  -webkit-font-smoothing: antialiased;
  font-feature-settings: "liga";
}

.reg {
  width: 100%;
  display: flex;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
}

.reg__card {
  width: min(100%, 1000px);
  display: flex;
  border-radius: 32px;
  overflow: hidden;
  background: #ffffff;
  box-shadow: 0 28px 60px rgba(15, 23, 42, 0.22);
}

/* 左侧营销面板 */
.reg__aside {
  width: 46%;
  flex-shrink: 0;
  padding: 56px 48px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: linear-gradient(160deg, #3b82f6 0%, #60a5fa 100%);
  color: #ffffff;
}

.reg__rocket {
  width: 150px;
  height: 150px;
  margin-bottom: 36px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64px;
}

.reg__aside-logo {
  display: block;
  width: 280px;
  max-width: 100%;
  height: auto;
  margin: 0 0 12px;
  object-fit: contain;
}

.reg__aside > p {
  margin: 0 0 36px;
  font-size: 15px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.5;
}

.reg__perks {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.reg__perks li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  font-weight: 500;
}

.reg__perk-tick {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}

/* 右侧表单面板 */
.reg__main {
  flex: 1;
  min-width: 0;
  padding: 32px 48px 40px;
  display: flex;
  flex-direction: column;
}

.reg__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.reg__change {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 14px;
  cursor: pointer;
}

.reg__change:hover { color: #374151; }

.reg__brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.reg__logo {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  font-size: 20px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.reg__brand h2 {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  color: #1f2937;
}

.reg__sub {
  margin: 12px 0 0;
  font-size: 14px;
  color: #6b7280;
}

.reg__badge {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 6px 14px;
  border-radius: 999px;
  background: #e8f7ee;
  color: #15803d;
  font-size: 13px;
  font-weight: 700;
}

/* 步骤条 */
.reg__steps {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin: 24px 0 28px;
  padding: 0;
  list-style: none;
  white-space: nowrap;
}

.reg__step {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.reg__step-dot {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border-radius: 999px;
  background: #e5e7eb;
  color: #9ca3af;
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.reg__step-dot.is-active {
  background: #2563eb;
  color: #ffffff;
}

.reg__step-dot.is-done {
  background: #16a34a;
  color: #ffffff;
}

.reg__step-dot .material-symbols-outlined { font-size: 16px; }

.reg__step-label {
  min-width: 0;
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  white-space: nowrap;
  line-height: 1;
}

.reg__step-label.is-current { color: #2563eb; }
.reg__step-label.is-done { color: #16a34a; }

.reg__step-sep {
  display: none;
}

/* 返回按钮 */
.reg__back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 20px;
  border: none;
  background: transparent;
  color: #4b5563;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.reg__back .material-symbols-outlined { font-size: 18px; }

/* 表单 */
.reg__form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.reg__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.reg__field label {
  display: block;
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #374151;
}
.reg__field label i {
  color: #ef4444;
  font-style: normal;
}

.reg__input {
  min-height: 46px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.reg__input:focus-within {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}
.reg__input--error { border-color: rgba(239, 68, 68, 0.55); }

.reg__input input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #111827;
}
.reg__input input::placeholder { color: #9ca3af; }

.reg__eye {
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  display: inline-flex;
}
.reg__eye .material-symbols-outlined { font-size: 20px; }

.reg__err {
  margin: 6px 0 0;
  font-size: 12px;
  color: #ef4444;
}
.reg__err--center { text-align: center; }

.reg__search-wrap {
  position: relative;
}

.reg__area-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: 320px;
  overflow: auto;
}

.reg__area-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 20;
  max-height: 280px;
  padding: 10px;
  border: 1px solid #dbe3f0;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
  overflow: auto;
}

.reg__area-option {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
}

.reg__area-option:hover {
  border-color: #bfdbfe;
  background: #f8fbff;
  transform: translateY(-1px);
}

.reg__area-option.is-active {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: inset 0 0 0 1px rgba(59, 130, 246, 0.16);
}

.reg__area-option-name {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
}

.reg__area-option-meta {
  font-size: 12px;
  color: #6b7280;
}

.reg__area-empty {
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #d1d5db;
  border-radius: 16px;
  color: #9ca3af;
  font-size: 14px;
}

.reg__area-empty--dropdown {
  min-height: 96px;
}

/* 同意条款 */
.reg__agree {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  line-height: 1.5;
  color: #6b7280;
  cursor: pointer;
}
.reg__agree input {
  margin-top: 2px;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  accent-color: #2563eb;
}
.reg__agree a {
  color: #2563eb;
  text-decoration: none;
}
.reg__agree a:hover { text-decoration: underline; }

/* 主按钮 */
.reg__primary {
  width: 100%;
  height: 48px;
  margin-top: 4px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(90deg, #4b8eff 0%, #7a5af8 100%);
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 12px 24px rgba(90, 108, 255, 0.28);
  transition: transform 0.18s ease, opacity 0.18s ease;
}
.reg__primary:hover:not(:disabled) { transform: translateY(-1px); }
.reg__primary:disabled { opacity: 0.65; cursor: not-allowed; }

.reg__signin {
  margin: 4px 0 0;
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}
.reg__signin button {
  border: none;
  background: transparent;
  color: #2563eb;
  font-weight: 700;
  cursor: pointer;
}

/* 验证码 OTP */
.reg__otp {
  display: flex;
  gap: 12px;
  justify-content: space-between;
}
.reg__otp-box {
  width: 100%;
  height: 60px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
  text-align: center;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
  outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}
.reg__otp-box:focus {
  border-color: #3b82f6;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}
.reg__otp-box--filled {
  border-color: #3b82f6;
  background: #ffffff;
}
.reg__otp-tip {
  margin: 16px 0 0;
  text-align: center;
  font-size: 14px;
  color: #6b7280;
}
.reg__otp-tip strong { color: #1f2937; }
.reg__resend {
  margin: 12px 0 0;
  text-align: center;
  font-size: 13px;
  color: #9ca3af;
}
.reg__resend button {
  border: none;
  background: transparent;
  color: #2563eb;
  font-weight: 700;
  cursor: pointer;
}
.reg__resend button:disabled {
  color: #9ca3af;
  cursor: not-allowed;
}

/* 完成步骤 */
.reg__done {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 24px 0 8px;
}
.reg__done-tick {
  width: 88px;
  height: 88px;
  margin-bottom: 28px;
  border-radius: 999px;
  background: #16a34a;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.reg__done-tick .material-symbols-outlined {
  font-size: 48px;
  font-weight: 700;
}
.reg__done h3 {
  margin: 0 0 14px;
  font-size: 26px;
  font-weight: 800;
  color: #1f2937;
}
.reg__done p {
  margin: 0 0 28px;
  font-size: 15px;
  line-height: 1.6;
  color: #6b7280;
}
.reg__done .reg__primary { max-width: 320px; }

@media (max-width: 860px) {
  .reg__aside { display: none; }
  .reg__main { padding: 28px 28px 32px; }
  .reg__steps {
    gap: 4px;
  }
  .reg__step-label {
    font-size: 11px;
  }
}
</style>
