<template>
  <div class="social-callback-page">
    <div
      v-if="status !== 'profile'"
      class="social-callback-page__card"
    >
      <div
        class="social-callback-page__spinner"
        :class="{ 'social-callback-page__spinner--error': status === 'error' }"
        aria-hidden="true"
      ></div>

      <h1 class="social-callback-page__title">
        {{ status === "error" ? pageCopy.errorTitle : pageCopy.loadingTitle }}
      </h1>

      <p class="social-callback-page__desc">
        {{ status === "error" ? errorMessage : pageCopy.loadingDesc }}
      </p>

      <button
        v-if="status === 'error'"
        type="button"
        class="social-callback-page__action"
        @click="handleBackToLogin"
      >
        {{ pageCopy.backToLogin }}
      </button>
    </div>

    <div v-else class="profile-complete-card">
      <div class="profile-complete-card__avatar">
        <span class="material-symbols-outlined">person</span>
      </div>

      <h1 class="profile-complete-card__title">
        {{ pageCopy.profileTitle }}
      </h1>
      <p class="profile-complete-card__desc">
        {{ pageCopy.profileDesc }}
      </p>

      <span class="profile-complete-card__badge">
        {{ roleBadgeLabel }}
      </span>

      <div class="profile-complete-form">
        <div class="profile-complete-form__row">
          <label class="profile-complete-form__field">
            <span>{{ pageCopy.firstName }} <i>*</i></span>
            <div :class="['profile-complete-form__input', profileErrors.firstName && 'is-error']">
              <input
                v-model="profileForm.firstName"
                type="text"
                placeholder="John"
                @input="profileErrors.firstName = false"
              />
            </div>
          </label>

          <label class="profile-complete-form__field">
            <span>{{ pageCopy.lastName }} <i>*</i></span>
            <div :class="['profile-complete-form__input', profileErrors.lastName && 'is-error']">
              <input
                v-model="profileForm.lastName"
                type="text"
                placeholder="Doe"
                @input="profileErrors.lastName = false"
              />
            </div>
          </label>
        </div>

        <label class="profile-complete-form__field">
          <span>{{ pageCopy.email }} <i>*</i></span>
          <div :class="['profile-complete-form__input', profileErrors.email && 'is-error']">
            <span class="material-symbols-outlined profile-complete-form__icon">mail</span>
            <input
              v-model="profileForm.email"
              type="email"
              :placeholder="pageCopy.emailPlaceholder"
              @input="profileErrors.email = false"
            />
          </div>
        </label>

        <div class="profile-complete-form__row">
          <label class="profile-complete-form__field">
            <span>{{ pageCopy.password }} <i>*</i></span>
            <div :class="['profile-complete-form__input', profileErrors.password && 'is-error']">
              <input
                v-model="profileForm.password"
                :type="showPassword ? 'text' : 'password'"
                :placeholder="pageCopy.passwordPlaceholder"
                @input="profileErrors.password = false"
              />
              <button
                type="button"
                class="profile-complete-form__toggle"
                @click="showPassword = !showPassword"
              >
                <span class="material-symbols-outlined">
                  {{ showPassword ? "visibility" : "visibility_off" }}
                </span>
              </button>
            </div>
          </label>

          <label class="profile-complete-form__field">
            <span>{{ pageCopy.confirmPassword }} <i>*</i></span>
            <div :class="['profile-complete-form__input', profileErrors.confirmPassword && 'is-error']">
              <input
                v-model="profileForm.confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                :placeholder="pageCopy.confirmPasswordPlaceholder"
                @input="profileErrors.confirmPassword = false"
              />
              <button
                type="button"
                class="profile-complete-form__toggle"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                <span class="material-symbols-outlined">
                  {{ showConfirmPassword ? "visibility" : "visibility_off" }}
                </span>
              </button>
            </div>
          </label>
        </div>

        <label class="profile-complete-form__field">
          <span>{{ pageCopy.region }} <i>*</i></span>
          <div class="profile-complete-form__search-wrap">
            <div :class="['profile-complete-form__input', profileErrors.region && 'is-error']">
              <input
                v-model="areaKeyword"
                type="text"
                :placeholder="pageCopy.regionPlaceholder"
                @focus="handleAreaFocus"
                @blur="handleAreaBlur"
                @input="handleAreaKeywordInput"
              />
            </div>

            <div
              v-if="showAreaDropdown"
              class="profile-complete-form__dropdown"
            >
              <div
                v-if="areaLoading"
                class="profile-complete-form__dropdown-empty"
              >
                {{ pageCopy.loadingArea }}
              </div>
              <button
                v-else-if="areaOptions.length > 0"
                v-for="item in areaOptions"
                :key="getAreaOptionKey(item)"
                type="button"
                class="profile-complete-form__dropdown-item"
                :class="{ 'is-active': selectedArea?.code === getAreaOptionCode(item) }"
                @mousedown.prevent="selectAreaOption(item)"
              >
                <span>{{ getAreaOptionDisplayName(item) }}</span>
                <small v-if="getAreaOptionSubName(item)">
                  {{ getAreaOptionSubName(item) }}
                </small>
              </button>
              <div
                v-else
                class="profile-complete-form__dropdown-empty"
              >
                {{ pageCopy.emptyArea }}
              </div>
            </div>
          </div>
          <p v-if="areaErrorMessage" class="profile-complete-form__error">
            {{ areaErrorMessage }}
          </p>
        </label>

        <label class="profile-complete-form__field">
          <span>{{ pageCopy.school }}</span>
          <div class="profile-complete-form__input">
            <input
              v-model="profileForm.schoolName"
              type="text"
              :placeholder="pageCopy.schoolPlaceholder"
            />
          </div>
        </label>

        <label class="profile-complete-form__agree">
          <input v-model="profileForm.agreed" type="checkbox" />
          <span>
            {{ pageCopy.agreePrefix }}
            <NuxtLink to="/agreement/user-agreement" target="_blank">
              {{ pageCopy.terms }}
            </NuxtLink>
            {{ pageCopy.and }}
            <NuxtLink to="/agreement/privacy-policy" target="_blank">
              {{ pageCopy.privacy }}
            </NuxtLink>
          </span>
        </label>

        <p
          v-if="profileSubmitError"
          class="profile-complete-form__error profile-complete-form__error--center"
        >
          {{ profileSubmitError }}
        </p>

        <button
          type="button"
          class="profile-complete-form__submit"
          :disabled="submittingProfile"
          @click="handleCompleteProfile"
        >
          {{ submittingProfile ? pageCopy.submitting : pageCopy.completeSetup }}
          <span class="material-symbols-outlined">arrow_forward</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { useAuth } from "~/composables/api/useAuth";

definePageMeta({
  layout: "auth",
});

interface AreaOption {
  [key: string]: any;
}

const route = useRoute();
const { $i18n } = useNuxtApp();
const isZhLocale = computed(() =>
  String($i18n.locale?.value || "").startsWith("zh"),
);
const { allowNavigation } = usePreventBack();
const {
  socialLogin,
  getUser,
  getRedirectPathByRole,
  getareaList,
  completeTeacherProfile,
} = useAuth();

const status = ref<"loading" | "error" | "profile">("loading");
const errorMessage = ref("Unable to complete social sign-in. Please try again.");
const submittingProfile = ref(false);
const profileSubmitError = ref("");
const currentRole = ref<"teacher" | "student">("teacher");

const profileForm = reactive({
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  schoolName: "",
  agreed: false,
});

const profileErrors = reactive({
  firstName: false,
  lastName: false,
  email: false,
  password: false,
  confirmPassword: false,
  region: false,
});

const areaKeyword = ref("");
const areaLoading = ref(false);
const areaOptions = ref<AreaOption[]>([]);
const showAreaDropdown = ref(false);
const areaErrorMessage = ref("");
const selectedArea = ref<{
  code: string;
  name: string;
  displayName: string;
  raw: AreaOption;
} | null>(null);
const showPassword = ref(false);
const showConfirmPassword = ref(false);

let areaSearchTimer: ReturnType<typeof setTimeout> | null = null;

const pageCopy = computed(() => {
  if (isZhLocale.value) {
    return {
      loadingTitle: "正在完成登录",
      loadingDesc: "请稍候，我们正在完成第三方登录。",
      errorTitle: "登录失败",
      backToLogin: "返回登录",
      profileTitle: "完善你的资料",
      profileDesc: "请补充必要信息后继续进入平台。",
      firstName: "名",
      lastName: "姓",
      email: "邮箱",
      emailPlaceholder: "请输入邮箱",
      password: "设置密码",
      passwordPlaceholder: "请输入密码",
      confirmPassword: "确认密码",
      confirmPasswordPlaceholder: "请再次输入密码",
      region: "国家 / 地区",
      regionPlaceholder: "请输入国家或地区名称搜索",
      school: "学校",
      schoolPlaceholder: "请输入学校名称",
      agreePrefix: "我同意",
      terms: "服务条款",
      and: "和",
      privacy: "隐私政策",
      loadingArea: "加载中...",
      emptyArea: "暂无匹配地区",
      completeSetup: "完成设置",
      submitting: "提交中...",
      profileIncomplete: "请先完整填写资料。",
      invalidEmail: "请输入正确的邮箱地址",
      invalidPassword: "密码需至少 8 位，且包含大写字母、小写字母和数字",
      invalidConfirmPassword: "两次输入的密码不一致",
      invalidRegion: "请选择国家或地区",
      needAgree: "请先同意服务条款和隐私政策",
      loadAreaFailed: "地区加载失败，请稍后重试",
      profileCompleteSuccess: "资料补全成功",
    };
  }

  return {
    loadingTitle: "Signing you in...",
    loadingDesc: "Please wait while we complete your social sign-in.",
    errorTitle: "Login failed",
    backToLogin: "Back to Login",
    profileTitle: "Complete Your Profile",
    profileDesc: "Please provide your information to finish setting up your account and start your journey.",
    firstName: "First Name",
    lastName: "Last Name",
    email: "Email",
    emailPlaceholder: "Enter your email",
    password: "Create Password",
    passwordPlaceholder: "Create a strong password",
    confirmPassword: "Confirm Password",
    confirmPasswordPlaceholder: "Confirm your password",
    region: "Country / Region",
    regionPlaceholder: "Search country or region",
    school: "School",
    schoolPlaceholder: "Enter your school name",
    agreePrefix: "I agree to the",
    terms: "Terms of Service",
    and: "and",
    privacy: "Privacy Policy",
    loadingArea: "Loading...",
    emptyArea: "No matching regions",
    completeSetup: "Complete Setup",
    submitting: "Submitting...",
    profileIncomplete: "Please complete all required fields.",
    invalidEmail: "Please enter a valid email address",
    invalidPassword: "Password must be at least 8 characters and include uppercase, lowercase, and a number",
    invalidConfirmPassword: "Passwords do not match",
    invalidRegion: "Please select a country or region",
    needAgree: "Please agree to the Terms of Service and Privacy Policy",
    loadAreaFailed: "Failed to load regions, please try again",
    profileCompleteSuccess: "Profile completed successfully",
  };
});

const roleBadgeLabel = computed(() =>
  currentRole.value === "student"
    ? isZhLocale.value
      ? "学生"
      : "Student"
    : isZhLocale.value
      ? "教师"
      : "Teacher",
);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordValid = computed(() => {
  const password = profileForm.password;
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password)
  );
});

const getQueryValue = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return String(value[0] || "").trim();
  }
  return String(value || "").trim();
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

const getAreaOptionKey = (item: AreaOption) =>
  `${getAreaOptionCode(item)}-${getAreaOptionName(item)}`;

const clearSocialStorage = () => {
  if (!import.meta.client) return;
  localStorage.removeItem("social_login_role");
  localStorage.removeItem("social_login_source");
  localStorage.removeItem("social_login_client_id");
};

const handleBackToLogin = () => {
  clearSocialStorage();
  allowNavigation();
  navigateTo("/");
};

const fillProfileForm = (profileDraft: Record<string, any> | undefined) => {
  profileForm.firstName = String(profileDraft?.firstName || "").trim();
  profileForm.lastName = String(profileDraft?.lastName || "").trim();
  profileForm.email = String(profileDraft?.email || "").trim();
  profileForm.schoolName = String(profileDraft?.schoolName || "").trim();

  const countryCode = String(profileDraft?.countryCode || "").trim();
  const countryName = String(profileDraft?.countryName || "").trim();
  const cityCode = String(profileDraft?.cityCode || "").trim();
  const cityName = String(profileDraft?.cityName || "").trim();
  const displayName =
    cityName && cityName !== countryName
      ? `${countryName} ${cityName}`
      : countryName;

  if (countryCode && countryName) {
    selectedArea.value = {
      code: countryCode,
      name: countryName,
      displayName,
      raw: {
        code: countryCode,
        name: countryName,
        cityCode,
        cityName,
      },
    };
    areaKeyword.value = displayName;
  }
};

const redirectToHome = async (roleKey?: string) => {
  const redirectPath = getRedirectPathByRole(roleKey || currentRole.value);
  allowNavigation();
  window.location.href = redirectPath || "/";
};

const fetchAreaOptions = async (keyword: string) => {
  areaLoading.value = true;
  areaErrorMessage.value = "";
  try {
    const data = await getareaList({ keyword, limit: "20" });
    areaOptions.value = Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("获取地区列表失败:", error);
    areaOptions.value = [];
    areaErrorMessage.value = pageCopy.value.loadAreaFailed;
  } finally {
    areaLoading.value = false;
  }
};

const handleAreaKeywordInput = () => {
  areaErrorMessage.value = "";
  profileErrors.region = false;
  showAreaDropdown.value = true;

  if (areaSearchTimer) {
    clearTimeout(areaSearchTimer);
  }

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
  areaErrorMessage.value = "";
  profileErrors.region = false;
  showAreaDropdown.value = false;
};

const validateProfileForm = () => {
  profileErrors.firstName = !profileForm.firstName.trim();
  profileErrors.lastName = !profileForm.lastName.trim();
  profileErrors.email = !emailPattern.test(profileForm.email.trim());
  profileErrors.password = !passwordValid.value;
  profileErrors.confirmPassword =
    !profileForm.confirmPassword ||
    profileForm.password !== profileForm.confirmPassword;
  profileErrors.region = !selectedArea.value;
  profileSubmitError.value = "";

  if (profileErrors.email) {
    profileSubmitError.value = pageCopy.value.invalidEmail;
    return false;
  }

  if (profileErrors.password) {
    profileSubmitError.value = pageCopy.value.invalidPassword;
    return false;
  }

  if (profileErrors.confirmPassword) {
    profileSubmitError.value = pageCopy.value.invalidConfirmPassword;
    return false;
  }

  if (profileErrors.region) {
    areaErrorMessage.value = pageCopy.value.invalidRegion;
    profileSubmitError.value = pageCopy.value.invalidRegion;
    return false;
  }

  if (
    profileErrors.firstName ||
    profileErrors.lastName
  ) {
    profileSubmitError.value = pageCopy.value.profileIncomplete;
    return false;
  }

  if (!profileForm.agreed) {
    profileSubmitError.value = pageCopy.value.needAgree;
    return false;
  }

  return true;
};

const handleCompleteProfile = async () => {
  if (!validateProfileForm() || !selectedArea.value || submittingProfile.value) {
    return;
  }

  submittingProfile.value = true;
  try {
    const countryCode = selectedArea.value.code;
    const countryName = selectedArea.value.name;
    const cityCode = String(
      selectedArea.value.raw?.cityCode ||
        selectedArea.value.raw?.childCode ||
        "",
    );
    const cityName = String(
      selectedArea.value.raw?.cityName ||
        selectedArea.value.raw?.childName ||
        "",
    );

    await completeTeacherProfile(
      profileForm.firstName.trim(),
      profileForm.lastName.trim(),
      profileForm.password,
      profileForm.confirmPassword,
      countryCode,
      countryName,
      cityCode,
      cityName,
      profileForm.schoolName.trim(),
    );

    const userInfo = await getUser();
    ElMessage.success(pageCopy.value.profileCompleteSuccess);
    clearSocialStorage();
    await redirectToHome(userInfo?.role_key || userInfo?.roleKey || currentRole.value);
  } catch (error: any) {
    console.error("补全社交登录资料失败:", error);
    profileSubmitError.value =
      error?.data?.msg ||
      error?.message ||
      "Failed to complete your profile.";
  } finally {
    submittingProfile.value = false;
  }
};

const handleSocialCallback = async () => {
  const cachedSource = import.meta.client
    ? localStorage.getItem("social_login_source") || ""
    : "";
  const source = (
    getQueryValue(route.query.source) ||
    cachedSource
  ).toLowerCase();
  const socialCode =
    getQueryValue(route.query.code) ||
    getQueryValue(route.query.socialCode);
  const socialState =
    getQueryValue(route.query.state) ||
    getQueryValue(route.query.socialState);
  const role = (
    getQueryValue(route.query.role) ||
    (import.meta.client
      ? localStorage.getItem("social_login_role") || "teacher"
      : "teacher")
  ).toLowerCase() as "teacher" | "student";
  const clientId = import.meta.client
    ? localStorage.getItem("social_login_client_id") || ""
    : "";
  const oauthError = getQueryValue(route.query.error);
  const oauthErrorDescription = getQueryValue(route.query.error_description);

  currentRole.value = role === "student" ? "student" : "teacher";

  if (oauthError) {
    status.value = "error";
    errorMessage.value =
      oauthErrorDescription ||
      oauthError ||
      "The social login request was rejected by the provider.";
    clearSocialStorage();
    return;
  }

  if (!source || !socialCode || !socialState) {
    status.value = "error";
    errorMessage.value = "Missing social login parameters. Please try again.";
    return;
  }

  try {
    const result = await socialLogin(
      source,
      socialCode,
      socialState,
      currentRole.value,
      clientId || undefined,
    );

    clearSocialStorage();

    if (result?.profileCompleted === false) {
      fillProfileForm(result?.profileDraft);
      status.value = "profile";
      await nextTick();
      if (!areaOptions.value.length && !areaLoading.value) {
        fetchAreaOptions("");
      }
      return;
    }

    if (result?.redirectPath) {
      await redirectToHome(result?.userInfo?.role_key || result?.userInfo?.roleKey || currentRole.value);
      return;
    }

    status.value = "error";
    errorMessage.value = "Login succeeded but no redirect path was returned.";
  } catch (error: any) {
    clearSocialStorage();
    status.value = "error";
    errorMessage.value =
      error?.data?.msg ||
      error?.message ||
      "Unable to complete social sign-in. Please try again.";
  }
};

await handleSocialCallback();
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

.social-callback-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(75, 142, 255, 0.16), transparent 28%),
    linear-gradient(135deg, #4b7ff0 0%, #7b62f6 100%);
}

.social-callback-page__card,
.profile-complete-card {
  width: min(100%, 720px);
  padding: 40px 32px 32px;
  border: 1px solid rgba(215, 226, 244, 0.92);
  border-radius: 32px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 28px 60px rgba(31, 41, 55, 0.12);
}

.social-callback-page__card {
  max-width: 440px;
  text-align: center;
}

.social-callback-page__spinner {
  width: 56px;
  height: 56px;
  margin: 0 auto 20px;
  border: 4px solid rgba(75, 142, 255, 0.16);
  border-top-color: #4b8eff;
  border-radius: 999px;
  animation: social-callback-rotate 0.8s linear infinite;
}

.social-callback-page__spinner--error {
  border-color: rgba(239, 68, 68, 0.14);
  border-top-color: #ef4444;
  animation: none;
}

.social-callback-page__title,
.profile-complete-card__title {
  margin: 0;
  color: #132238;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 800;
  text-align: center;
}

.social-callback-page__desc,
.profile-complete-card__desc {
  margin: 14px 0 0;
  color: #667085;
  font-size: 15px;
  line-height: 1.7;
  text-align: center;
}

.social-callback-page__action,
.profile-complete-form__submit {
  min-width: 160px;
  height: 48px;
  margin-top: 28px;
  padding: 0 20px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(90deg, #1665d8 0%, #0f5ac7 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 16px 32px rgba(22, 101, 216, 0.22);
}

.profile-complete-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.profile-complete-card__avatar {
  width: 78px;
  height: 78px;
  border-radius: 999px;
  margin: 0 auto 20px;
  background: linear-gradient(135deg, #7a5af8 0%, #4b8eff 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12px 24px rgba(122, 90, 248, 0.2);
}

.profile-complete-card__avatar .material-symbols-outlined {
  font-size: 36px;
}

.profile-complete-card__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 22px;
  padding: 8px 18px;
  border-radius: 999px;
  background: #e7faf1;
  color: #15803d;
  font-size: 14px;
  font-weight: 700;
}

.profile-complete-form {
  width: 100%;
  margin-top: 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.profile-complete-form__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.profile-complete-form__field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.profile-complete-form__field > span {
  color: #344054;
  font-size: 14px;
  font-weight: 600;
}

.profile-complete-form__field i {
  color: #ef4444;
  font-style: normal;
}

.profile-complete-form__input {
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border: 1px solid #cfdaef;
  border-radius: 16px;
  background: #f5f8ff;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.profile-complete-form__input:focus-within {
  border-color: #4b8eff;
  box-shadow: 0 0 0 3px rgba(75, 142, 255, 0.12);
  background: #ffffff;
}

.profile-complete-form__input.is-error {
  border-color: rgba(239, 68, 68, 0.55);
}

.profile-complete-form__input input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #101828;
  font-size: 14px;
}

.profile-complete-form__icon {
  font-size: 18px;
  color: #98a2b3;
}

.profile-complete-form__toggle {
  border: none;
  background: transparent;
  color: #98a2b3;
  cursor: pointer;
  display: inline-flex;
}

.profile-complete-form__search-wrap {
  position: relative;
}

.profile-complete-form__dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 30;
  max-height: 280px;
  padding: 10px;
  border: 1px solid #dbe3f0;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.12);
  overflow: auto;
}

.profile-complete-form__dropdown-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  background: #ffffff;
  cursor: pointer;
  text-align: left;
}

.profile-complete-form__dropdown-item + .profile-complete-form__dropdown-item {
  margin-top: 8px;
}

.profile-complete-form__dropdown-item:hover,
.profile-complete-form__dropdown-item.is-active {
  border-color: #4b8eff;
  background: #eff6ff;
}

.profile-complete-form__dropdown-item span {
  color: #1f2937;
  font-size: 14px;
  font-weight: 700;
}

.profile-complete-form__dropdown-item small {
  color: #667085;
  font-size: 12px;
}

.profile-complete-form__dropdown-empty {
  min-height: 96px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #98a2b3;
  font-size: 14px;
}

.profile-complete-form__agree {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #667085;
  font-size: 13px;
  line-height: 1.6;
}

.profile-complete-form__agree input {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  accent-color: #1665d8;
}

.profile-complete-form__agree a {
  color: #1665d8;
  text-decoration: none;
  font-weight: 600;
}

.profile-complete-form__error {
  margin: 0;
  color: #ef4444;
  font-size: 12px;
}

.profile-complete-form__error--center {
  text-align: center;
}

.profile-complete-form__submit {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.profile-complete-form__submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

@keyframes social-callback-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .social-callback-page {
    padding: 16px;
  }

  .social-callback-page__card,
  .profile-complete-card {
    width: 100%;
    padding: 28px 20px 24px;
    border-radius: 24px;
  }

  .profile-complete-form__row {
    grid-template-columns: 1fr;
  }
}
</style>
