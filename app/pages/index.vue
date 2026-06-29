<template>
  <!-- 如果已登录，显示首页 -->
  <div v-if="isAuthenticated" class="p-8">
    <!-- <h1 class="text-2xl font-bold mb-4">欢迎回来！</h1>
    <p class="text-gray-600 mb-6">这是智慧教育平台的首页</p>
    <button 
      @click="handleLogout"
      class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
    >
      退出登录
    </button> -->
  </div>
  <!-- 如果未登录，显示登录表单 -->
  <div v-else ref="loginPageRef" class="login-page" :style="pageAdaptiveStyle">
    <div
      class="login-page__shell"
      :class="{ 'login-page__shell--teacher': selectedRole === 'teacher' }"
    >
      <section class="login-page__visual">
        <div class="login-page__visual-card">
          <div class="login-page__visual-glow login-page__visual-glow--top"></div>
          <div class="login-page__visual-glow login-page__visual-glow--bottom"></div>

          <div class="login-page__visual-content">
            <div class="login-page__visual-badge">
              <span aria-hidden="true">🚀</span>
            </div>

            <div class="login-page__visual-copy-block">
              <img
                src="~/assets/newimages/logo.svg"
                alt="Matata AI Space"
                class="login-page__visual-logo"
              />
              <p>
                {{
                  isZhLocale
                    ? '今天就开启你的 AI 学习之旅'
                    : 'Start your AI-powered learning journey today'
                }}
              </p>
            </div>

            <ul class="login-page__visual-perks">
              <li>
                <span class="login-page__visual-perk-icon">✓</span>
                <span>{{ isZhLocale ? '免费开始使用' : 'Free to get started' }}</span>
              </li>
              <li>
                <span class="login-page__visual-perk-icon">✓</span>
                <span>{{ isZhLocale ? '无需信用卡' : 'No credit card required' }}</span>
              </li>
              <li>
                <span class="login-page__visual-perk-icon">✓</span>
                <span>{{ isZhLocale ? '随时可取消' : 'Cancel anytime' }}</span>
              </li>
            </ul>
          </div>

        </div>
      </section>

      <section class="login-page__panel">
        <div
          class="login-page__panel-card"
          :class="{ 'login-page__panel-card--teacher': !!selectedRole }"
        >
          <div v-if="selectedRole" class="login-page__teacher-shell">
            <div class="login-page__teacher-topbar">
              <button
                type="button"
                class="login-page__teacher-change"
                @click="handleBackToRoleSelect"
              >
                <span class="material-symbols-outlined">chevron_left</span>
                <span>Change role</span>
              </button>
              <LanguageSwitcher class="login-page__language login-page__language--teacher" />
            </div>

            <div class="login-page__teacher-head">
              <h2>Welcome Back</h2>
              <p>{{ teacherSubtitle }}</p>
              <span
                class="login-page__teacher-badge"
                :class="`login-page__teacher-badge--${selectedRole}`"
              >
                <span aria-hidden="true">{{ selectedRole === 'student' ? '🎒' : '🍎' }}</span>
                <span>{{ selectedRole === 'student' ? 'Student' : 'Teacher' }}</span>
              </span>
            </div>

            <div class="login-page__teacher-tabs">
              <button
                type="button"
                :class="{ 'is-active': loginType === 'campus' }"
                @click="loginType = 'campus'"
              >
                <span class="material-symbols-outlined">lock</span>
                <span>Password</span>
              </button>
              <button
                type="button"
                :class="{ 'is-active': loginType === 'emailcode' }"
                @click="loginType = 'emailcode'"
              >
                <span class="material-symbols-outlined">notifications</span>
                <span>Verification Code</span>
              </button>
            </div>

            <div class="login-page__teacher-form">
              <CampusLoginForm
                v-if="loginType === 'campus'"
                v-model:model-value="campusForm"
                v-model:errors="campusErrors"
                identity-label="Email / Account ID"
                identity-tooltip="You can sign in with your email address or the account ID issued by your school."
                identity-placeholder="Enter email or account ID"
                identity-type="text"
                identity-minlength="0"
                identity-maxlength="120"
                identity-error-message="Please enter your email or account ID"
                identity-name="teacher-email"
                identity-autocomplete="email"
                password-name="teacher-password"
                password-autocomplete="current-password"
                @forgot-password="openForgotPasswordModal"
              />

              <EmailCodeLoginForm
                v-else
                ref="emailCodeFormRef"
                v-model:model-value="emailForm"
                v-model:errors="emailErrors"
                :code-sent="emailCodeSent"
                :is-sending="isSendingEmailCode"
                @send-code="handleEmailSendCode"
                @submit="handleLogin"
                @toggle-password-login="togglePasswordLogin"
              />
            </div>

            <div
              v-if="loginType === 'campus'"
              class="login-page__teacher-actions-row"
            >
              <label class="login-page__teacher-remember">
                <input
                  v-model="agreed"
                  type="checkbox"
                />
                <span>{{ t("auth.rememberMe") }}</span>
              </label>
              <button
                type="button"
                class="login-page__teacher-forgot"
                @click="openForgotPasswordModal"
              >
                {{ t("auth.forgotPassword") }}
              </button>
            </div>

            <client-only>
              <button
                v-if="loginType !== 'emailcode' || emailCodeSent"
                type="button"
                class="login-page__teacher-submit"
                @click="handleLogin"
              >
                {{ loginType === 'emailcode' ? 'Verify' : 'Sign In' }}
              </button>
            </client-only>

            <div class="login-page__teacher-divider" :class="{ 'login-page__teacher-divider--compact': loginType === 'emailcode' && emailCodeSent }">
              <span>Or continue with</span>
            </div>

            <div class="login-page__social-grid" :class="{ 'login-page__social-grid--compact': loginType === 'emailcode' && emailCodeSent }">
              <button type="button" class="login-page__social-btn" @click="handleThirdPartyBinding('google')">
                <span class="login-page__social-mark login-page__social-mark--google" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.52 5.52 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.58-5.14 3.58-8.65Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.86-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.79-2.11-6.74-4.95H1.27v3.09A11.98 11.98 0 0 0 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.26 14.29A7.2 7.2 0 0 1 4.88 12c0-.79.14-1.55.38-2.29V6.62H1.27A11.99 11.99 0 0 0 0 12c0 1.93.46 3.76 1.27 5.38l3.99-3.09Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.77c1.76 0 3.34.61 4.58 1.81l3.43-3.43C17.94 1.16 15.24 0 12 0A11.98 11.98 0 0 0 1.27 6.62l3.99 3.09C6.21 6.88 8.87 4.77 12 4.77Z"
                    />
                  </svg>
                </span>
                <span>Google</span>
              </button>
              <button type="button" class="login-page__social-btn" @click="handleThirdPartyBinding('microsoft')">
                <span class="login-page__social-mark login-page__social-mark--microsoft"></span>
                <span>Microsoft</span>
              </button>
            </div>

            <div class="login-page__teacher-footer" :class="{ 'login-page__teacher-footer--compact': loginType === 'emailcode' && emailCodeSent }">
              <p v-if="selectedRole !== 'student'">
                Don't have an account?
                <button type="button" @click="handleApplyAccount">Sign up</button>
              </p>
              <div class="login-page__teacher-policy">
                <NuxtLink to="/agreement/privacy-policy" target="_blank">Privacy</NuxtLink>
                <NuxtLink to="/agreement/user-agreement" target="_blank">Terms</NuxtLink>
                <NuxtLink to="/agreement/children-privacy" target="_blank">Children's Privacy</NuxtLink>
              </div>
            </div>
          </div>

          <template v-else>
          <div class="login-page__toolbar">
            <LanguageSwitcher class="login-page__language" />
          </div>

          <div class="login-page__panel-head">
            <button
              type="button"
              class="login-page__back"
              :class="{ 'login-page__back--hidden': !selectedRole }"
              @click="handleBackToRoleSelect"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M19 12H5" />
                <path d="M12 19l-7-7 7-7" />
              </svg>
              <span>{{ t("common.back") }}</span>
            </button>

            <div v-if="selectedRole" class="login-page__brandline">
              <img
                src="~/assets/newimages/logo.svg"
                alt="Matata AI Space"
                class="login-page__brand-logo"
              />
            </div>

            <div class="login-page__title-block">
              <h2 v-if="panelTitle" class="login-page__panel-title">
                {{ panelTitle }}
              </h2>
            </div>
          </div>

          <div v-if="!selectedRole" class="login-page__role-select">
            <div class="login-page__welcome">
              <h2>Welcome! <span aria-hidden="true">👋</span></h2>
              <p>Select your role to get started</p>
            </div>

            <div class="login-page__role-cards">
              <button
                type="button"
                class="login-page__role-card"
                @click="selectLoginRole('teacher')"
              >
                <span class="login-page__role-icon login-page__role-icon--teacher material-symbols-outlined">
                  assignment_ind
                </span>
                <span class="login-page__role-copy">
                  <strong>I'm a Teacher</strong>
                  <small>Create classes, assign work, monitor students</small>
                </span>
                <span class="login-page__role-arrow material-symbols-outlined">chevron_right</span>
              </button>

              <button
                type="button"
                class="login-page__role-card"
                @click="selectLoginRole('student')"
              >
                <span class="login-page__role-icon login-page__role-icon--student material-symbols-outlined">
                  school
                </span>
                <span class="login-page__role-copy">
                  <strong>I'm a Student</strong>
                  <small>Access courses, complete assignments, track progress</small>
                </span>
                <span class="login-page__role-arrow material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>

          <LoginTabs
            v-if="
              selectedRole === 'teacher' &&
              loginType !== 'classcode' &&
              loginType !== 'trial'
            "
            v-model="loginType"
          />

          <div v-if="selectedRole" class="login-page__form-wrap">
            <div
              v-if="loginType !== 'trial'"
              class="login-page__base-form"
            >
              <CampusLoginForm
                v-if="loginType === 'campus'"
                v-model:model-value="campusForm"
                v-model:errors="campusErrors"
                @forgot-password="openForgotPasswordModal"
              />

              <PhoneLoginForm
                v-else-if="loginType === 'phonenumber'"
                v-model:model-value="phoneForm"
                v-model:errors="phoneErrors"
                @send-smsCode="sendCode"
                @toggle-password-login="togglePasswordLogin"
              />

              <ClassCodeLoginForm
                v-else-if="loginType === 'classcode'"
                v-model:model-value="classCodeForm"
                v-model:errors="classCodeErrors"
                @back="handleClassCodeBack"
              />
            </div>

            <div
              v-else-if="loginType === 'trial'"
              class="login-page__scroll-form"
            >
              <TrialAccountForm
                ref="trialFormRef"
                @submit="handleTrialSubmit"
              />
            </div>

          </div>

          <client-only v-if="selectedRole">
            <button
              class="login-page__submit"
              :class="{ 'login-page__submit--trial': isTrialMode }"
              @click="handleLogin"
            >
              {{ isTrialMode ? t("auth.submit") : t("auth.login") }}
            </button>
          </client-only>

          <AgreementCheckbox
            v-if="selectedRole && loginType !== 'trial'"
            v-model="agreed"
            class="login-page__agreement"
            @show-agreement="showAgreementModal = true"
            @show-privacy="showPrivacyModal = true"
          />

          <OtherLoginOptions
            v-if="
              selectedRole === 'teacher' &&
              loginType !== 'classcode' &&
              loginType !== 'trial'
            "
            class="login-page__other-options"
            @classcode-login="loginType = 'classcode'"
            @apply-account="handleApplyAccount"
          />
          </template>
        </div>
      </section>

      <Modal
        v-model="showAgreementRequiredModal"
        :title="t('auth.tips')"
        custom-width="420px"
        content-class="login-page__agreement-modal-content"
        @confirm="handleAgreementConfirm"
        @cancel="showAgreementRequiredModal = false"
      >
        <div class="login-page__agreement-modal">
          <p class="login-page__agreement-modal-text">
            Please read and agree to the following policies before signing in
          </p>
          <div class="login-page__agreement-modal-links">
            <NuxtLink
              to="/agreement/user-agreement"
              target="_blank"
              class="login-page__agreement-link"
            >
              {{ t("auth.userAgreement") }}
            </NuxtLink>
            <NuxtLink
              to="/agreement/privacy-policy"
              target="_blank"
              class="login-page__agreement-link"
            >
              {{ t("auth.privacyPolicy") }}
            </NuxtLink>
            <NuxtLink
              to="/agreement/children-privacy"
              target="_blank"
              class="login-page__agreement-link"
            >
              {{ t("auth.childrenPrivacyPolicy") }}
            </NuxtLink>
          </div>
        </div>
      </Modal>

      <Teleport to="body">
        <Transition name="forgot-password-modal">
          <div
            v-if="showForgotPasswordModal"
            class="forgot-password-modal"
            @click.self="closeForgotPasswordModal"
          >
            <div class="forgot-password-modal__card">
              <button
                v-if="forgotPasswordStep !== 1"
                type="button"
                class="forgot-password-modal__back"
                @click="handleForgotPasswordBack"
              >
                <svg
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
              </button>

              <div class="forgot-password-modal__icon-wrap">
                <div
                  class="forgot-password-modal__icon"
                  :class="{
                    'forgot-password-modal__icon--verify': forgotPasswordStep === 2,
                    'forgot-password-modal__icon--reset': forgotPasswordStep === 3,
                  }"
                >
                  <span class="material-symbols-outlined">
                    {{ forgotPasswordStep === 3 ? "check_box" : "mark_email_unread" }}
                  </span>
                </div>
              </div>

              <div class="forgot-password-modal__head">
                <h3>{{ forgotPasswordTitle }}</h3>
                <p>{{ forgotPasswordDescription }}</p>
              </div>

              <div class="forgot-password-modal__body">
                <template v-if="forgotPasswordStep === 1">
                  <label class="forgot-password-modal__field-label">
                    {{ isZhLocale ? "邮箱" : "Email" }}
                  </label>
                  <div
                    :class="[
                      'forgot-password-modal__input',
                      forgotPasswordError && 'forgot-password-modal__input--error'
                    ]"
                  >
                    <input
                      v-model="forgotPasswordEmail"
                      type="email"
                      autocomplete="off"
                      placeholder="name@school.edu"
                      @input="forgotPasswordError = ''"
                    />
                  </div>
                  <p v-if="forgotPasswordError" class="forgot-password-modal__error">
                    {{ forgotPasswordError }}
                  </p>

                  <button
                    type="button"
                    class="forgot-password-modal__primary"
                    :disabled="isSendingForgotPasswordCode"
                    @click="handleForgotPasswordSubmit"
                  >
                    {{ isSendingForgotPasswordCode
                      ? (isZhLocale ? "发送中..." : "Sending...")
                      : forgotPasswordSendLabel }}
                  </button>
                </template>

                <template v-else-if="forgotPasswordStep === 2">
                  <div class="forgot-password-modal__otp-row">
                    <input
                      v-for="(_, index) in 6"
                      :key="index"
                      :ref="(el) => setForgotPasswordOtpRef(el, index)"
                      :value="forgotPasswordCodeChars[index]"
                      type="text"
                      inputmode="numeric"
                      maxlength="1"
                      class="forgot-password-modal__otp-box"
                      :class="{ 'forgot-password-modal__otp-box--error': !!forgotPasswordError }"
                      @input="handleForgotPasswordOtpInput(index, $event)"
                      @keydown.backspace="handleForgotPasswordOtpBackspace(index, $event)"
                      @paste="handleForgotPasswordOtpPaste"
                    />
                  </div>
                  <p v-if="forgotPasswordError" class="forgot-password-modal__error forgot-password-modal__error--center">
                    {{ forgotPasswordError }}
                  </p>
                  <p class="forgot-password-modal__helper">
                    {{ isZhLocale ? "没收到？" : "Didn't receive?" }}
                    <button
                      type="button"
                      class="forgot-password-modal__link"
                      :disabled="forgotPasswordCountdown > 0 || isSendingForgotPasswordCode"
                      @click="handleForgotPasswordResend"
                    >
                      {{ forgotPasswordCountdown > 0
                        ? (isZhLocale ? `重新发送（${forgotPasswordCountdown}s）` : `Resend (${forgotPasswordCountdown}s)`)
                        : (isZhLocale ? "重新发送" : "Resend") }}
                    </button>
                  </p>

                  <button
                    type="button"
                    class="forgot-password-modal__primary"
                    @click="handleForgotPasswordVerifyCode"
                  >
                    {{ isZhLocale ? "验证" : "Verify" }}
                  </button>
                </template>

                <template v-else>
                  <label class="forgot-password-modal__field-label">
                    {{ isZhLocale ? "新密码" : "New Password" }}
                  </label>
                  <div
                    :class="[
                      'forgot-password-modal__input',
                      forgotPasswordPasswordError && 'forgot-password-modal__input--error'
                    ]"
                  >
                    <input
                      v-model="forgotPasswordPassword"
                      :type="showForgotPasswordValue ? 'text' : 'password'"
                      autocomplete="new-password"
                      :placeholder="isZhLocale ? '请输入新密码' : 'Enter new password'"
                      @input="forgotPasswordPasswordError = ''"
                    />
                    <button
                      type="button"
                      class="forgot-password-modal__eye"
                      @click="showForgotPasswordValue = !showForgotPasswordValue"
                    >
                      <span class="material-symbols-outlined">
                        {{ showForgotPasswordValue ? "visibility" : "visibility_off" }}
                      </span>
                    </button>
                  </div>

                  <div class="forgot-password-modal__rules">
                    <p>{{ isZhLocale ? "密码必须包含：" : "Password must contain:" }}</p>
                    <div class="forgot-password-modal__rules-grid">
                      <span :class="{ 'is-valid': forgotPasswordRules.length }">
                        {{ isZhLocale ? "至少 8 个字符" : "At least 8 characters" }}
                      </span>
                      <span :class="{ 'is-valid': forgotPasswordRules.upper }">
                        {{ isZhLocale ? "一个大写字母" : "One uppercase letter" }}
                      </span>
                      <span :class="{ 'is-valid': forgotPasswordRules.lower }">
                        {{ isZhLocale ? "一个小写字母" : "One lowercase letter" }}
                      </span>
                      <span :class="{ 'is-valid': forgotPasswordRules.number }">
                        {{ isZhLocale ? "一个数字" : "One number" }}
                      </span>
                    </div>
                  </div>

                  <label class="forgot-password-modal__field-label">
                    {{ isZhLocale ? "确认密码" : "Confirm Password" }}
                  </label>
                  <div
                    :class="[
                      'forgot-password-modal__input',
                      forgotPasswordConfirmError && 'forgot-password-modal__input--error'
                    ]"
                  >
                    <input
                      v-model="forgotPasswordConfirmPassword"
                      :type="showForgotPasswordConfirmValue ? 'text' : 'password'"
                      autocomplete="new-password"
                      :placeholder="isZhLocale ? '请再次输入新密码' : 'Confirm new password'"
                      @input="forgotPasswordConfirmError = ''"
                    />
                    <button
                      type="button"
                      class="forgot-password-modal__eye"
                      @click="showForgotPasswordConfirmValue = !showForgotPasswordConfirmValue"
                    >
                      <span class="material-symbols-outlined">
                        {{ showForgotPasswordConfirmValue ? "visibility" : "visibility_off" }}
                      </span>
                    </button>
                  </div>

                  <p
                    v-if="forgotPasswordPasswordError || forgotPasswordConfirmError"
                    class="forgot-password-modal__error"
                  >
                    {{ forgotPasswordPasswordError || forgotPasswordConfirmError }}
                  </p>

                  <button
                    type="button"
                    class="forgot-password-modal__primary"
                    :disabled="isResettingForgotPassword"
                    @click="handleForgotPasswordResetPassword"
                  >
                    {{ isResettingForgotPassword
                      ? (isZhLocale ? "重置中..." : "Resetting...")
                      : (isZhLocale ? "重置密码" : "Reset Password") }}
                  </button>
                </template>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>

      <Teleport to="body">
        <Transition name="account-not-found-modal">
          <div
            v-if="showAccountNotFoundModal"
            class="account-not-found-modal"
            @click.self="closeAccountNotFoundModal"
          >
            <div class="account-not-found-modal__card">
              <div class="account-not-found-modal__icon-wrap">
                <div class="account-not-found-modal__icon" aria-hidden="true">
                  <span>👋</span>
                </div>
              </div>

              <div class="account-not-found-modal__head">
                <h3>{{ accountNotFoundTitle }}</h3>
                <p v-if="isZhLocale">
                  我们未找到与 <strong>{{ accountNotFoundEmail }}</strong> 关联的账号。
                </p>
                <p v-else>
                  We couldn't find an account with
                  <strong>{{ accountNotFoundEmail }}</strong>.
                </p>
              </div>

              <div class="account-not-found-modal__actions">
                <button
                  type="button"
                  class="account-not-found-modal__primary"
                  @click="handleCreateAccountFromNotFound"
                >
                  {{ accountNotFoundPrimaryLabel }}
                </button>
                <button
                  type="button"
                  class="account-not-found-modal__secondary"
                  @click="handleTryAnotherEmail"
                >
                  {{ accountNotFoundSecondaryLabel }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </Teleport>
    </div>
  </div>
  
  <!-- 班级码登录学生选择弹窗 -->
  <ClassCodeStudentModal
    v-model:visible="showStudentModal"
    :student-list="studentList"
    @select="handleSelectStudent"
  />
</template>
<script setup lang="ts">
import { ref, watch, nextTick, computed, onMounted, onBeforeUnmount } from "vue";
import { ElMessage } from "element-plus";
import { useAuth } from '~/composables/api/useAuth'
import { useTeacherNav } from '~/composables/api/useTeacherNav'

const { $i18n } = useNuxtApp()
const t = (key: string) => $i18n.t(key)
const route = useRoute()

const { login, isLoggedIn: isAuthenticated, token, logout, applyTrialAccount, resetPassword, user, getRedirectPathByRole, classCodeLogin, getClassCodeLoginList, getUser, getEmailCode, HaiWaiResetPassword, getBinding } = useAuth();
// 登录页也阻止返回
const { allowNavigation } = usePreventBack();
// 是否正在跳转（防止布局闪烁）
const isNavigating = ref(false);
const getLayoutByRole = (roleKey?: string) => {
  switch (roleKey) {
    case "teacher":
      return "sidebar";
    case "student":
      return "blank";
    case "city_admin":
    case "district_admin":
    case "school_admin":
      return "default";
    default:
      return "auth";
  }
};
// 根据登录状态动态切换布局（跳转时不切换）
// 只在客户端执行，避免 hydration 错误
if (import.meta.client) {
  watch(
    [isAuthenticated, () => user.value?.role_key || user.value?.roleKey || ""],
    ([authenticated, roleKey]) => {
      if (!isNavigating.value) {
        setPageLayout(
          authenticated ? getLayoutByRole(String(roleKey || "")) : "auth"
        );
      }
      // 如果已登录，自动跳转到对应页面
      if (authenticated && user.value) {
        const redirectPath = getRedirectPathByRole(user.value.role_key)
        if (redirectPath && redirectPath !== '/') {
          allowNavigation()
          navigateTo(redirectPath, { replace: true })
        }
      }
    },
    { immediate: true }
  );
}
// 默认使用 auth 布局
definePageMeta({
  layout: "auth",
});
const loginPageRef = ref<HTMLElement | null>(null);
const loginLayoutWidth = ref(1360);
const loginLayoutHeight = ref(900);
let loginResizeObserver: ResizeObserver | null = null;
const LOGIN_DESIGN_WIDTH = 1200;
const LOGIN_DESIGN_HEIGHT = 720;
const LOGIN_MIN_GUTTER = 160;
const LOGIN_VERTICAL_GUTTER = 80;

const getLoginLayoutWidth = () => {
  if (typeof window === "undefined") {
    return 1360;
  }

  const clientWidth = document.documentElement?.clientWidth || 0;
  const pageClientWidth = loginPageRef.value?.clientWidth || 0;
  const outerWidth = window.outerWidth || 0;
  const innerWidth = window.innerWidth || 0;
  const referenceWidth = Math.max(outerWidth, innerWidth, clientWidth, 1360);
  const visibleWidthCandidates = [clientWidth, pageClientWidth].filter(width => width > 0);
  const visibleWidth = visibleWidthCandidates.length
    ? Math.min(...visibleWidthCandidates)
    : referenceWidth;
  const boundedWidth = Math.min(referenceWidth, visibleWidth);
  return Math.max(1280, Math.round(boundedWidth));
};

const getLoginLayoutHeight = () => {
  if (typeof window === "undefined") {
    return 900;
  }

  const clientHeight = document.documentElement?.clientHeight || 0;
  const innerHeight = window.innerHeight || 0;
  return Math.max(600, Math.round(innerHeight || clientHeight || 900));
};

const syncLoginLayoutWidth = () => {
  loginLayoutWidth.value = getLoginLayoutWidth();
  loginLayoutHeight.value = getLoginLayoutHeight();
};

const loginShellWidth = computed(() => {
  const availableWidth =
    loginLayoutWidth.value <= 1700
      ? loginLayoutWidth.value
      : Math.min(1920, Math.round(loginLayoutWidth.value * 0.9));
  const widthLimit = Math.max(320, Math.round(availableWidth - LOGIN_MIN_GUTTER));
  const heightLimit = Math.max(
    320,
    Math.round(
      (loginLayoutHeight.value - LOGIN_VERTICAL_GUTTER) *
        (LOGIN_DESIGN_WIDTH / LOGIN_DESIGN_HEIGHT)
    )
  );

  return `${Math.min(
    LOGIN_DESIGN_WIDTH,
    widthLimit,
    heightLimit
  )}px`;
});

const loginShellMaxWidth = computed(() => {
  if (loginLayoutWidth.value <= 1700) {
    return `${Math.max(1280, Math.round(loginLayoutWidth.value))}px`;
  }

  return `${Math.min(
    1920,
    Math.max(1280, Math.round(loginLayoutWidth.value * 0.9))
  )}px`;
});

const pageAdaptiveStyle = computed(() => ({
  "--login-shell-width": loginShellWidth.value,
  "--login-shell-max-width": loginShellMaxWidth.value,
}));

const loginType = ref<"campus" | "phonenumber" | "emailcode" | "classcode" | "trial">("campus");
const selectedRole = ref<"teacher" | "student" | null>(null);
const isTrialMode = computed(() => loginType.value === "trial");
const panelTitle = computed(() => {
  if (!selectedRole.value) return "";
  if (loginType.value === "trial") return t("auth.applyTrialAccount");
  if (loginType.value === "classcode") return t("auth.classCodeLogin");
  return "";
});
const teacherSubtitle = computed(() => {
  if (selectedRole.value === "student") return "Sign in to continue learning";
  return loginType.value === "campus"
    ? "Sign in to your account"
    : "Sign in to manage your classes";
});
const selectLoginRole = (role: "teacher" | "student") => {
  resetForm();
  selectedRole.value = role;
  loginType.value = "campus";
};
const handleBackToRoleSelect = () => {
  selectedRole.value = null;
  loginType.value = "campus";
};
const handleClassCodeBack = () => {
  if (selectedRole.value === "student") {
    handleBackToRoleSelect();
    return;
  }
  loginType.value = "campus";
};
const normalizeSocialBindingUrl = (bindingUrl: string) => {
  try {
    const url = new URL(bindingUrl);
    const scope = url.searchParams.get("scope");

    if (scope) {
      const normalizedScope = scope.replace(/"/g, "").replace(/\s+/g, " ").trim();
      if (normalizedScope && normalizedScope !== scope) {
        url.searchParams.set("scope", normalizedScope);
      }
    }

    return url.toString();
  } catch (error) {
    return bindingUrl;
  }
};
const handleThirdPartyBinding = async (source: "google" | "microsoft") => {
  try {
    const role = selectedRole.value || "teacher";
    if (import.meta.client) {
      localStorage.setItem("social_login_role", role);
      localStorage.setItem("social_login_source", source);
    }
    const domain = import.meta.client ? window.location.origin : "";
    const bindingUrl = normalizeSocialBindingUrl(await getBinding(source, domain));

    if (!bindingUrl) {
      throw new Error("未获取到第三方登录地址");
    }

    allowNavigation();
    window.location.href = String(bindingUrl);
  } catch (error) {
    console.error(`[binding] ${source} login failed`, error);
  }
};
const ACCOUNT_PASSWORD_MIN_LENGTH = 6;
const ACCOUNT_PASSWORD_MAX_LENGTH = 30;
const trialFormRef = ref<{
  handleSubmit: () => void;
  setFieldError: (field: "smsCode", message: string) => void;
} | null>(null);
const agreed = ref(false);
const countdown = ref(0);
const showAgreementRequiredModal = ref(false);
const showAgreementModal = ref(false);
const showPrivacyModal = ref(false);
const showForgotPasswordModal = ref(false);
const showAccountNotFoundModal = ref(false);
const forgotPasswordEmail = ref("");
const forgotPasswordError = ref("");
const forgotPasswordStep = ref<1 | 2 | 3>(1);
const isSendingForgotPasswordCode = ref(false);
const forgotPasswordCode = ref("");
const forgotPasswordCountdown = ref(0);
const forgotPasswordPassword = ref("");
const forgotPasswordConfirmPassword = ref("");
const forgotPasswordPasswordError = ref("");
const forgotPasswordConfirmError = ref("");
const showForgotPasswordValue = ref(false);
const showForgotPasswordConfirmValue = ref(false);
const isResettingForgotPassword = ref(false);
const forgotPasswordOtpRefs = ref<Array<HTMLInputElement | null>>([]);
const accountNotFoundEmail = ref("");
const isZhLocale = computed(() =>
  String($i18n.locale?.value || "").startsWith("zh")
);
const forgotPasswordDescription = computed(() => {
  if (forgotPasswordStep.value === 1) {
    return isZhLocale.value
      ? "请输入邮箱以接收验证码。"
      : "Enter your email to receive a verification code.";
  }
  if (forgotPasswordStep.value === 2) {
    return isZhLocale.value
      ? `请输入发送至 ${forgotPasswordEmail.value} 的 6 位验证码。`
      : `Enter the 6-digit code sent to ${forgotPasswordEmail.value}.`;
  }
  return isZhLocale.value
    ? "请为你的账号设置一个新密码。"
    : "Create a new password for your account.";
});
const forgotPasswordSendLabel = computed(() =>
  isZhLocale.value ? "发送验证码" : "Send Code"
);
const forgotPasswordTitle = computed(() => {
  if (forgotPasswordStep.value === 2) {
    return isZhLocale.value ? "验证验证码" : "Verify Code";
  }
  if (forgotPasswordStep.value === 3) {
    return isZhLocale.value ? "设置新密码" : "Set New Password";
  }
  return isZhLocale.value ? "找回密码" : "Reset Password";
});
const forgotPasswordRules = computed(() => ({
  length: forgotPasswordPassword.value.length >= 8,
  upper: /[A-Z]/.test(forgotPasswordPassword.value),
  lower: /[a-z]/.test(forgotPasswordPassword.value),
  number: /\d/.test(forgotPasswordPassword.value),
}));
const forgotPasswordCodeChars = computed(() => {
  const value = forgotPasswordCode.value.replace(/\D/g, "").slice(0, 6);
  return Array.from({ length: 6 }, (_, index) => value[index] || "");
});
const accountNotFoundTitle = computed(() =>
  isZhLocale.value ? "账号不存在" : "Account Not Found"
);
const accountNotFoundPrimaryLabel = computed(() =>
  isZhLocale.value ? "创建账号" : "Create Account"
);
const accountNotFoundSecondaryLabel = computed(() =>
  isZhLocale.value ? "更换邮箱重试" : "Try Another Email"
);
// 班级码登录相关
const showStudentModal = ref(false);
const studentList = ref<any[]>([]);
const classCodeLoginData = ref<any>(null);
// 校园账号表单数据
const campusForm = ref({
  username: "",
  password: "",
});
const campusErrors = ref({
  username: false,
  password: false,
});
// 手机号表单数据
const phoneForm = ref({
  phone: "",
  code: "",
});
const phoneErrors = ref({
  phone: false,
  code: false,
});
// 邮箱验证码表单数据
const emailCodeFormRef = ref<{ markCodeSent: () => void } | null>(null);
const emailForm = ref({
  email: "",
  code: "",
});
const emailErrors = ref({
  email: false,
  code: false,
});
const emailCodeSent = ref(false);
const isSendingEmailCode = ref(false);
// 记录"账号不存在"弹窗来源：邮箱验证码登录 or 忘记密码
const accountNotFoundOrigin = ref<"emailcode" | "forgot">("forgot");
// 班级码表单数据
const classCodeForm = ref({
  classCode: "",
  classPassword: "",
});
const classCodeErrors = ref({
  classCode: false,
  classPassword: false,
});
// 重置表单函数
const resetForm = () => {
  campusForm.value = { username: "", password: "" };
  campusErrors.value = { username: false, password: false };
  phoneForm.value = { phone: "", code: "" };
  phoneErrors.value = { phone: false, code: false };
  emailForm.value = { email: "", code: "" };
  emailErrors.value = { email: false, code: false };
  emailCodeSent.value = false;
  classCodeForm.value = { classCode: "", classPassword: "" };
  classCodeErrors.value = { classCode: false, classPassword: false };
};
// 监听登录方式切换，重置表单和消息
watch(loginType, () => {
  resetForm();
});
watch(
  () => route.query.email,
  (email) => {
    if (typeof email !== "string" || !email.trim()) return;
    selectedRole.value = "teacher";
    loginType.value = "emailcode";
    nextTick(() => {
      emailForm.value.email = email.trim();
      emailErrors.value.email = false;
    });
  },
  { immediate: true }
);
watch(
  () => forgotPasswordCode.value,
  (value, oldValue) => {
    const code = String(value || "").replace(/\D/g, "").slice(0, 6);
    const previousCode = String(oldValue || "").replace(/\D/g, "").slice(0, 6);
    if (
      forgotPasswordStep.value === 2 &&
      code.length === 6 &&
      previousCode.length !== 6
    ) {
      handleForgotPasswordVerifyCode();
    }
  }
);
const openForgotPasswordModal = () => {
  forgotPasswordEmail.value = "";
  forgotPasswordError.value = "";
  forgotPasswordStep.value = 1;
  forgotPasswordCode.value = "";
  forgotPasswordCountdown.value = 0;
  forgotPasswordPassword.value = "";
  forgotPasswordConfirmPassword.value = "";
  forgotPasswordPasswordError.value = "";
  forgotPasswordConfirmError.value = "";
  showForgotPasswordValue.value = false;
  showForgotPasswordConfirmValue.value = false;
  showAccountNotFoundModal.value = false;
  showForgotPasswordModal.value = true;
};
const closeForgotPasswordModal = () => {
  forgotPasswordError.value = "";
  forgotPasswordPasswordError.value = "";
  forgotPasswordConfirmError.value = "";
  showForgotPasswordModal.value = false;
};
const closeAccountNotFoundModal = () => {
  showAccountNotFoundModal.value = false;
};
// 弹窗第二个按钮「Try Another Email / 更换邮箱重试」：回到来源处重新填写邮箱
const handleTryAnotherEmail = () => {
  showAccountNotFoundModal.value = false;
  if (accountNotFoundOrigin.value === "emailcode") {
    // 邮箱验证码登录：留在当前标签页，清空邮箱让用户重填
    emailForm.value.email = "";
    emailForm.value.code = "";
    emailErrors.value = { email: false, code: false };
    emailCodeSent.value = false;
    return;
  }
  // 忘记密码来源：重新打开忘记密码弹窗
  forgotPasswordError.value = "";
  showForgotPasswordModal.value = true;
};
// 弹窗第一个按钮「Create Account / 创建账号」：进入注册页
const handleCreateAccountFromNotFound = () => {
  showAccountNotFoundModal.value = false;
  const email = accountNotFoundEmail.value.trim();
  navigateTo(email ? `/register?email=${encodeURIComponent(email)}` : "/register");
};
// 邮箱验证码登录：点击 Send Code，调用真实邮箱验证码接口
const handleEmailSendCode = async (email: string) => {
  if (isSendingEmailCode.value) return;
  try {
    isSendingEmailCode.value = true;
    const result = await getEmailCode(email.trim());
    if (result?.code === 200) {
      emailCodeSent.value = true;
      ElMessage.success(
        isZhLocale.value ? "验证码已发送至邮箱" : "Verification code sent to your email"
      );
      nextTick(() => {
        emailCodeFormRef.value?.markCodeSent();
      });
    }
  } catch (error: any) {
    console.error("邮箱验证码发送失败", error);
    emailCodeSent.value = false;
  } finally {
    isSendingEmailCode.value = false;
  }
};
const sendCode = async () => {
  // 验证码发送已在 PhoneLoginForm 组件内部处理
  console.log('📤 发送验证码事件触发');
};
const togglePasswordLogin = () => {
  loginType.value = "campus";
};
const handleApplyAccount = () => {
  allowNavigation();
  navigateTo("/register");
};
const handleLogin = async () => {
  console.log("🚀 handleLogin called!", {
    agreed: agreed.value,
    loginType: loginType.value,
    campusForm: campusForm.value,
  });
  // 体验账号申请（不需要勾选协议）
  if (loginType.value === "trial") {
    trialFormRef.value?.handleSubmit();
    return;
  }

  // 邮箱验证码登录不需要这里再弹协议确认
  if (loginType.value !== "emailcode" && !agreed.value) {
    showAgreementRequiredModal.value = true;
    return;
  }
  console.log("loginType", loginType.value);
  
  if (loginType.value === "campus") {
    // 校园账号登录
    campusErrors.value.username = false;
    campusErrors.value.password = false;
    const username = (campusForm.value.username || "").trim();
    const password = campusForm.value.password || "";
    
    if (!username || !password) {
      if (!username) campusErrors.value.username = true;
      if (!password) campusErrors.value.password = true;
      return;
    }

    if (
      username.length < ACCOUNT_PASSWORD_MIN_LENGTH ||
      username.length > ACCOUNT_PASSWORD_MAX_LENGTH
    ) {
      ElMessage.warning(t("auth.accountLengthRule"));
      return;
    }

    if (
      password.length < ACCOUNT_PASSWORD_MIN_LENGTH ||
      password.length > ACCOUNT_PASSWORD_MAX_LENGTH
    ) {
      ElMessage.warning(t("auth.passwordRule"));
      return;
    }
    try {
      isNavigating.value = true;
      const result = await login(
        username,
        password,
        'password'
      );
      console.log("登录结果:", result);

      // 登录成功，预加载菜单数据（如果是教师角色）
      if (result?.redirectPath?.startsWith('/system')) {
        const { loadMenus } = useTeacherNav();
        await loadMenus(true); // 强制刷新菜单
      }

      // 登录成功，跳转到对应页面
      if (result?.redirectPath) {
        allowNavigation();
        // 使用硬刷新跳转，确保布局和状态正确加载
        window.location.href = result.redirectPath;
      } else {
        console.error("未获取到跳转路径");
        isNavigating.value = false;
      }
    } catch (error: any) {
      console.error("登录失败:", error);
      isNavigating.value = false;
      // ElMessage.error(error?.data?.msg || error?.message || "登录失败，请重试");
    }
  } else if (loginType.value === "phonenumber") {
    // 手机号登录
    phoneErrors.value.phone = false;
    phoneErrors.value.code = false;
    
    if (!phoneForm.value.phone || !phoneForm.value.code) {
      if (!phoneForm.value.phone) phoneErrors.value.phone = true;
      if (!phoneForm.value.code) phoneErrors.value.code = true;
      return;
    }
    try {
      // 设置跳转标志，防止布局闪烁
      isNavigating.value = true;
      const result = await login(
        phoneForm.value.phone,
        phoneForm.value.code,
        'sms'
      );
      
      console.log('手机号登录结果', result);
      
      if (result?.redirectPath) {
        // 登录成功，跳转到对应页面
        allowNavigation();
        // 使用硬刷新跳转，确保布局和状态正确加载
        window.location.href = result.redirectPath;
      } else {
        isNavigating.value = false;
       // ElMessage.error(result?.msg || "登录失败，请重试");
      }
    } catch (error: any) {
      console.error("手机号登录失败", error);
      isNavigating.value = false;
     // ElMessage.error(error?.data?.msg || error?.message || "登录失败，请重试");
    }
  } else if (loginType.value === "emailcode") {
    // 邮箱验证码登录
    emailErrors.value.email = false;
    emailErrors.value.code = false;
    const email = (emailForm.value.email || "").trim();
    const code = (emailForm.value.code || "").trim();

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailPattern.test(email)) {
      emailErrors.value.email = true;
      ElMessage.warning(
        isZhLocale.value ? "请输入正确的邮箱地址" : "Please enter a valid email address"
      );
      return;
    }
    if (!emailCodeSent.value) {
      ElMessage.warning(
        isZhLocale.value ? "请先获取验证码" : "Please request a verification code first"
      );
      return;
    }
    if (!code) {
      emailErrors.value.code = true;
      return;
    }
    try {
      isNavigating.value = true;
      const result = await login(email, code, "email");
      console.log("邮箱验证码登录结果", result);
      try {
        console.log(
          "📧 邮箱登录回包详情:",
          JSON.stringify(
            {
              redirectPath: result?.redirectPath,
              profileCompleted: result?.profileCompleted,
              userInfo: result?.userInfo,
              rawData: result?.data,
            },
            null,
            2,
          ),
        );
      } catch (error) {
        console.log("📧 邮箱登录回包详情:", result);
      }

      if (result?.redirectPath) {
        allowNavigation();
        window.location.href = result.redirectPath;
      } else {
        isNavigating.value = false;
      }
    } catch (error: any) {
      console.error("邮箱验证码登录失败", error);
      isNavigating.value = false;
    }
  } else if (loginType.value === "classcode") {
    // 班级码登录
    classCodeErrors.value.classCode = false;
    classCodeErrors.value.classPassword = false;
    const classCode = (classCodeForm.value.classCode || "").trim();
    const classPassword = classCodeForm.value.classPassword || "";
    
    if (!classCode || !classPassword) {
      if (!classCode)
        classCodeErrors.value.classCode = true;
      if (!classPassword)
        classCodeErrors.value.classPassword = true;
      return;
    }

    if (
      classPassword.length < ACCOUNT_PASSWORD_MIN_LENGTH ||
      classPassword.length > ACCOUNT_PASSWORD_MAX_LENGTH
    ) {
      ElMessage.warning(t("auth.passwordRule"));
      return;
    }
    try {
      isNavigating.value = true;
      const result = await classCodeLogin(
        classCode,
        classPassword
      );
      console.log('班级码登录结果', result);
      
      // 保存登录数据，获取学生列表（data 直接是 classId 字符）
      if (result?.data) {
        classCodeLoginData.value = result.data;
        const listResult = await getClassCodeLoginList(result.data);
        console.log('学生列表:', listResult);
        
        if (listResult?.data) {
          studentList.value = listResult.data;
          showStudentModal.value = true;
        }
      }
      isNavigating.value = false;
    } catch (error: any) {
      console.error("班级码登录失败", error);
      isNavigating.value = false;
    }
  }
};
const handleLogout = () => {
  logout();
};
// 体验账号提交
const handleTrialSubmit = async (data: any) => {
  console.log("体验账号申请数据:", data);
  try {
    const res = await applyTrialAccount(
      data.name,
      data.phonenumber,
      data.smsCode,
      data.organizationName,
      data.purposes.join(','),   // purpose: 多选转为逗号分隔字符串
      data.products.join(',')    // product: 多选转为逗号分隔字符串
    );

    if (res?.code === 200) {
      console.log('申请提交成功');
      ElMessage.success(res?.msg || "Application submitted. We will contact you soon.");
      loginType.value = "campus";
      return;
    }

    const errorMsg = res?.msg || "Application failed. Please try again.";
    if (errorMsg.toLowerCase().includes("code")) {
      trialFormRef.value?.setFieldError("smsCode", errorMsg);
    } else {
      ElMessage.error(errorMsg);
    }
  } catch (error: any) {
    console.error('申请提交失败:', error);
    const errorMsg = error?.data?.msg || error?.message || "Application failed. Please try again.";
    if (errorMsg.toLowerCase().includes("code")) {
      trialFormRef.value?.setFieldError("smsCode", errorMsg);
      return;
    }
    ElMessage.error(errorMsg);
  }
};

const focusForgotPasswordOtp = (index: number) => {
  nextTick(() => {
    forgotPasswordOtpRefs.value[index]?.focus();
    forgotPasswordOtpRefs.value[index]?.select();
  });
};

const setForgotPasswordOtpRef = (
  el: Element | ComponentPublicInstance | null,
  index: number,
) => {
  forgotPasswordOtpRefs.value[index] = el as HTMLInputElement | null;
};

const startForgotPasswordCountdown = () => {
  forgotPasswordCountdown.value = 60;
  const timer = setInterval(() => {
    forgotPasswordCountdown.value--;
    if (forgotPasswordCountdown.value <= 0) {
      clearInterval(timer);
    }
  }, 1000);
};

const handleForgotPasswordOtpInput = (index: number, event: Event) => {
  forgotPasswordError.value = "";
  const input = (event.target as HTMLInputElement).value.replace(/\D/g, "").slice(-1);
  const chars = [...forgotPasswordCodeChars.value];
  chars[index] = input;
  forgotPasswordCode.value = chars.join("");
  if (input && index < 5) {
    focusForgotPasswordOtp(index + 1);
  }
};

const handleForgotPasswordOtpBackspace = (index: number, event: KeyboardEvent) => {
  if (forgotPasswordCodeChars.value[index]) {
    const chars = [...forgotPasswordCodeChars.value];
    chars[index] = "";
    forgotPasswordCode.value = chars.join("");
    return;
  }

  if (index > 0) {
    event.preventDefault();
    const chars = [...forgotPasswordCodeChars.value];
    chars[index - 1] = "";
    forgotPasswordCode.value = chars.join("");
    focusForgotPasswordOtp(index - 1);
  }
};

const handleForgotPasswordOtpPaste = (event: ClipboardEvent) => {
  event.preventDefault();
  const pasted = (event.clipboardData?.getData("text") || "")
    .replace(/\D/g, "")
    .slice(0, 6);
  forgotPasswordCode.value = pasted;
  forgotPasswordError.value = "";
  focusForgotPasswordOtp(Math.min(Math.max(pasted.length - 1, 0), 5));
};

const handleForgotPasswordBack = () => {
  if (forgotPasswordStep.value === 3) {
    forgotPasswordStep.value = 2;
    forgotPasswordPasswordError.value = "";
    forgotPasswordConfirmError.value = "";
    nextTick(() => focusForgotPasswordOtp(0));
    return;
  }
  forgotPasswordStep.value = 1;
  forgotPasswordCode.value = "";
  forgotPasswordError.value = "";
};

// 忘记密码提交
const handleForgotPasswordSubmit = async () => {
  const email = forgotPasswordEmail.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    forgotPasswordError.value = String($i18n.locale?.value || "").startsWith("zh")
      ? "请输入邮箱"
      : "Please enter email";
    return;
  }

  if (!emailPattern.test(email)) {
    forgotPasswordError.value = String($i18n.locale?.value || "").startsWith("zh")
      ? "请输入正确的邮箱地址"
      : "Please enter a valid email address";
    return;
  }

  forgotPasswordError.value = "";
  if (isSendingForgotPasswordCode.value) {
    return;
  }

  try {
    isSendingForgotPasswordCode.value = true;
    const result = await getEmailCode(email);
    if (result?.code === 200) {
      forgotPasswordStep.value = 2;
      forgotPasswordCode.value = "";
      startForgotPasswordCountdown();
      nextTick(() => focusForgotPasswordOtp(0));
    }
  } catch (error: any) {
    forgotPasswordError.value = error?.message || (
      isZhLocale.value ? "验证码发送失败，请稍后重试" : "Failed to send code, please try again"
    );
  } finally {
    isSendingForgotPasswordCode.value = false;
  }
};

const handleForgotPasswordResend = async () => {
  if (forgotPasswordCountdown.value > 0 || isSendingForgotPasswordCode.value) return;
  await handleForgotPasswordSubmit();
};

const handleForgotPasswordVerifyCode = () => {
  if (forgotPasswordCode.value.length !== 6) {
    forgotPasswordError.value = isZhLocale.value
      ? "请输入 6 位验证码"
      : "Please enter the 6-digit verification code";
    return;
  }
  forgotPasswordError.value = "";
  forgotPasswordStep.value = 3;
};

const handleForgotPasswordResetPassword = async () => {
  forgotPasswordPasswordError.value = "";
  forgotPasswordConfirmError.value = "";

  if (!Object.values(forgotPasswordRules.value).every(Boolean)) {
    forgotPasswordPasswordError.value = isZhLocale.value
      ? "密码不符合要求"
      : "Password does not meet the requirements";
    return;
  }

  if (forgotPasswordPassword.value !== forgotPasswordConfirmPassword.value) {
    forgotPasswordConfirmError.value = isZhLocale.value
      ? "两次输入的密码不一致"
      : "Passwords do not match";
    return;
  }

  try {
    isResettingForgotPassword.value = true;
    const result = await HaiWaiResetPassword(
      forgotPasswordEmail.value.trim(),
      forgotPasswordPassword.value,
      forgotPasswordCode.value,
    );

    if (result?.code === 200) {
      ElMessage.success(
        isZhLocale.value ? "密码重置成功，请重新登录" : "Password reset successfully. Please sign in again."
      );
      closeForgotPasswordModal();
      loginType.value = "campus";
      campusForm.value.username = forgotPasswordEmail.value.trim();
    }
  } catch (error: any) {
    forgotPasswordConfirmError.value = error?.message || (
      isZhLocale.value ? "密码重置失败，请重试" : "Failed to reset password, please try again"
    );
  } finally {
    isResettingForgotPassword.value = false;
  }
};
const handleAgreementConfirm = () => {
  agreed.value = true;
  showAgreementRequiredModal.value = false;
  // 确认协议后直接触发登录
  handleLogin();
};

// 选择学生完成登录
const handleSelectStudent = async (student: any) => {
  console.log('选择学生:', student);
  try {
    isNavigating.value = true;
    const result = await login(
      classCodeForm.value.classCode,
      classCodeForm.value.classPassword,
      'classcode',
      student.studentNumber
    );
    console.log('班级码学生登录结果', result);
    
    showStudentModal.value = false;
    
    if (result?.redirectPath) {
      allowNavigation();
      window.location.href = result.redirectPath;
    } else {
      isNavigating.value = false;
    }
  } catch (error: any) {
    console.error('班级码学生登录失败', error);
    isNavigating.value = false;
  }
};
// 是否允许离开页面（只有退出登录时才允许）
// const allowLeave = ref(false)
// // 使用路由守卫阻止返回
// onBeforeRouteLeave(() => {
//   if (!allowLeave.value) {
//     return false // 阻止离开
//   }
// })

onMounted(() => {
  syncLoginLayoutWidth();
  window.addEventListener("resize", syncLoginLayoutWidth);
  if (typeof ResizeObserver !== "undefined") {
    loginResizeObserver = new ResizeObserver(() => {
      syncLoginLayoutWidth();
    });
    if (loginPageRef.value) {
      loginResizeObserver.observe(loginPageRef.value);
    }
  }
});

onBeforeUnmount(() => {
  if (typeof window !== "undefined") {
    window.removeEventListener("resize", syncLoginLayoutWidth);
  }
  loginResizeObserver?.disconnect();
  loginResizeObserver = null;
});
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

.login-page {
  --login-shell-width: 1200px;
  --login-shell-max-width: 1280px;
  width: 100%;
  max-width: var(--login-shell-max-width);
  min-height: min(760px, calc(100vh - 80px));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font-family: "Plus Jakarta Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
}

.login-page__shell {
  width: min(100%, var(--login-shell-width));
  aspect-ratio: 1200 / 720;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 0;
  align-items: stretch;
  background: #f8f9ff;
  border-radius: 28px;
  overflow: hidden;
  border: none;
  box-shadow: 0 24px 64px rgba(34, 37, 90, 0.28);
}

.login-page__shell--teacher {
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1fr);
  border-radius: 40px;
}

.login-page__visual {
  min-width: 0;
}

.login-page__visual-card {
  position: relative;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: 0;
  background: linear-gradient(180deg, #3b82f6 0%, #4b8eff 56%, #60a5fa 100%);
  padding: 86px 80px 84px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #ffffff;
}

.login-page__visual-bg {
  display: none;
}

.login-page__visual-hero,
.login-page__visual-copy {
  display: none;
}

.login-page__visual-glow {
  position: absolute;
  border-radius: 999px;
  pointer-events: none;
  opacity: 0.24;
  filter: blur(70px);
}

.login-page__visual-glow--top {
  top: -12%;
  left: -12%;
  width: 42%;
  height: 42%;
  background: #ffffff;
}

.login-page__visual-glow--bottom {
  right: -10%;
  bottom: -10%;
  width: 34%;
  height: 34%;
  background: #2170e4;
}

.login-page__visual-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
}

.login-page__visual-badge {
  width: 150px;
  height: 150px;
  margin-bottom: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 64px;
}

.login-page__visual-copy-block {
  width: 100%;
}

.login-page__visual-logo {
  display: block;
  width: 280px;
  max-width: 100%;
  height: auto;
  margin: 0 0 12px;
  object-fit: contain;
}

.login-page__visual-copy-block p {
  margin: 0 0 36px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 15px;
  line-height: 1.5;
  font-weight: 500;
}

.login-page__visual-perks {
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;
  color: #ffffff;
  font-size: 15px;
  line-height: 1.5;
  font-weight: 500;
}

.login-page__visual-perks li {
  display: flex;
  align-items: center;
  gap: 12px;
}

.login-page__visual-perk-icon {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
}

.login-page__panel {
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: #ffffff;
}

.login-page__panel-card {
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  background: transparent;
  padding: 56px 72px;
  display: flex;
  flex-direction: column;
}

.login-page__panel-card--teacher {
  padding: 40px 60px;
}

.login-page__teacher-shell {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  color: #1f2937;
}

.login-page__teacher-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 40px;
}

.login-page__teacher-change {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: transparent;
  color: #6b7280;
  font-size: 14px;
  line-height: 1;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
}

.login-page__teacher-change .material-symbols-outlined {
  color: currentColor;
  font-size: 18px;
}

.login-page__teacher-head {
  margin-bottom: 28px;
  text-align: center;
}

.login-page__teacher-head h2 {
  margin: 0;
  color: #111827;
  font-size: 24px;
  line-height: 1.25;
  font-weight: 700;
}

.login-page__teacher-head p {
  margin: 4px 0 0;
  color: #9ca3af;
  font-size: 14px;
  line-height: 1.5;
}

.login-page__teacher-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  padding: 5px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
}

.login-page__teacher-badge--teacher {
  background: #eaf1ff;
  color: #2563eb;
}

.login-page__teacher-badge--student {
  background: #e8f7ee;
  color: #15803d;
}

.login-page__teacher-form {
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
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

.login-page__teacher-tabs {
  width: 100%;
  margin: 0 0 28px;
  padding: 4px;
  display: flex;
  gap: 0;
  border-radius: 12px;
  background: #f3f4f6;
}

.login-page__teacher-tabs button {
  flex: 1;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #6b7280;
  font-size: 13px;
  line-height: 1;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.login-page__teacher-tabs button.is-active {
  background: #ffffff;
  color: #2563eb;
  box-shadow: 0 3px 10px rgba(31, 41, 55, 0.08);
}

.login-page__teacher-tabs .material-symbols-outlined {
  color: currentColor;
  font-size: 17px;
}

.login-page__teacher-actions-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 0;
}

.login-page__teacher-remember {
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #4b5563;
  font-size: 13px;
  line-height: 1;
  font-weight: 400;
  cursor: pointer;
  user-select: none;
}

.login-page__teacher-remember input {
  width: 14px;
  height: 14px;
  margin: 0;
  flex: 0 0 auto;
  accent-color: #2563eb;
  cursor: pointer;
}

.login-page__teacher-forgot {
  flex: 0 0 auto;
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 13px;
  line-height: 1;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
}

.login-page__teacher-forgot:hover {
  color: #1d4ed8;
}

.login-page__teacher-submit {
  width: 100%;
  height: 40px;
  margin-top: 18px;
  border: none;
  border-radius: 12px;
  background: #2563eb;
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 12px 22px rgba(37, 99, 235, 0.28);
  transition: background 0.18s ease, transform 0.18s ease;
}

.login-page__teacher-submit:hover {
  background: #1d4ed8;
  transform: translateY(-1px);
}

.login-page__teacher-divider {
  position: relative;
  display: flex;
  justify-content: center;
  margin: 28px 0;
  color: #9ca3af;
  font-size: 12px;
  line-height: 1;
}

.login-page__teacher-divider::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  border-top: 1px solid #f3f4f6;
}

.login-page__teacher-divider span {
  position: relative;
  z-index: 1;
  padding: 0 12px;
  background: #ffffff;
}

.login-page__teacher-divider--compact {
  margin: 20px 0 16px;
}

.login-page__social-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.login-page__social-grid--compact {
  margin-bottom: 16px;
}

.login-page__social-btn {
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #ffffff;
  color: #374151;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.login-page__social-btn:hover {
  background: #f9fafb;
  border-color: #d1d5db;
}

.login-page__social-mark {
  width: 20px;
  height: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  font-size: 14px;
  font-weight: 700;
}

.login-page__social-mark--google {
  width: 18px;
  height: 18px;
}

.login-page__social-mark--google svg {
  width: 100%;
  height: 100%;
  display: block;
}

.login-page__social-mark--microsoft {
  display: grid;
  grid-template-columns: repeat(2, 8px);
  grid-template-rows: repeat(2, 8px);
  gap: 2px;
}

.login-page__social-mark--microsoft {
  background:
    linear-gradient(#f25022 0 0) 0 0 / 8px 8px no-repeat,
    linear-gradient(#7fba00 0 0) 10px 0 / 8px 8px no-repeat,
    linear-gradient(#00a4ef 0 0) 0 10px / 8px 8px no-repeat,
    linear-gradient(#ffb900 0 0) 10px 10px / 8px 8px no-repeat;
}

.login-page__teacher-footer {
  margin-top: 18px;
  text-align: center;
}

.login-page__teacher-footer--compact {
  margin-top: 0;
}

.login-page__teacher-footer p {
  margin: 0;
  color: #6b7280;
  font-size: 13px;
  line-height: 1.5;
}

.login-page__teacher-footer button {
  border: none;
  background: transparent;
  color: #2563eb;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}

.login-page__teacher-policy {
  margin-top: 12px;
  display: flex;
  justify-content: center;
  gap: 16px;
  color: #9ca3af;
  font-size: 11px;
  line-height: 1;
}

.login-page__teacher-policy a {
  color: inherit;
  text-decoration: none;
}

.login-page__teacher-shell :deep(.login-form) {
  height: auto;
}

.login-page__teacher-shell :deep(.login-form .form-field) {
  margin-bottom: 18px;
  padding-bottom: 0;
}

.login-page__teacher-shell :deep(.login-form .form-field-label) {
  margin: 0 0 8px;
  color: #111827;
  font-size: 13px;
  line-height: 1.2;
  font-weight: 600;
}

.login-page__teacher-shell :deep(.login-form .input-line) {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #ffffff !important;
  box-shadow: none;
}

.login-page__teacher-shell :deep(.login-form .input-line > img:first-child) {
  display: none;
}

.login-page__teacher-shell :deep(.login-form .input-line:focus-within) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.login-page__teacher-shell :deep(.login-form input) {
  color: #111827 !important;
  font-size: 13px !important;
  font-weight: 400;
  line-height: 1.4;
  background: transparent !important;
}

.login-page__teacher-shell :deep(.login-form input::placeholder) {
  color: #6b7280 !important;
  opacity: 1;
}

.login-page__teacher-shell :deep(.login-form input:-webkit-autofill),
.login-page__teacher-shell :deep(.login-form input:-webkit-autofill:hover),
.login-page__teacher-shell :deep(.login-form input:-webkit-autofill:focus) {
  -webkit-text-fill-color: #111827 !important;
  box-shadow: 0 0 0 1000px #ffffff inset !important;
  transition: background-color 9999s ease-in-out 0s;
}

.login-page__teacher-shell :deep(.login-form .field-error) {
  position: static;
  margin: 6px 0 0;
  font-size: 12px;
}

.login-page__teacher-shell :deep(.login-form > .text-right) {
  display: none;
}

.login-page__teacher-shell :deep(.send-code-btn) {
  min-width: 112px;
  height: 34px;
  border-radius: 10px;
  background: #2563eb !important;
  color: #ffffff !important;
  box-shadow: none;
}

.login-page__panel-head {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-bottom: 12px;
}

.login-page__back {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: none;
  background: transparent;
  color: #4c5f81;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  padding: 0 0 12px;
}

.login-page__back--hidden {
  visibility: hidden;
  pointer-events: none;
}

.login-page__panel-title {
  margin: 0;
  color: #1b2b46;
  font-size: 20px;
  line-height: 1.2;
  font-weight: 600;
}

.login-page__form-wrap {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-page__base-form,
.login-page__scroll-form {
  flex: 1;
  min-height: 0;
}

.login-page__base-form {
  padding-top: 0;
}

.login-page__scroll-form {
  overflow-y: auto;
  padding-right: 4px;
}

.login-page__submit {
  width: 100%;
  height: 52px;
  margin-top: 12px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(90deg, #0b5fd8 0%, #2673ef 100%);
  color: #ffffff;
  font-size: 15px;
  line-height: 1;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(13, 97, 221, 0.24);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.login-page__submit:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(13, 97, 221, 0.24);
}

.login-page__submit--trial {
  margin-top: 12px;
}

.login-page__agreement {
  margin-top: 10px;
}

.login-page__other-options {
  margin-top: auto;
}

.login-page :deep(.language-switcher) {
  gap: 6px;
  padding: 0;
  border: none;
  background: transparent;
  box-shadow: none;
}

.login-page :deep(.language-switcher:hover) {
  box-shadow: none;
}

.login-page :deep(.globe-icon) {
  color: #7c8ba6;
}

.login-page :deep(.lang-text) {
  color: #7c8ba6;
  font-size: 13px;
  font-weight: 500;
}

.login-page :deep(.dropdown-menu) {
  border-radius: 16px;
  border-color: rgba(223, 231, 245, 0.9);
}

.login-page :deep(.dropdown-item:hover) {
  background: #f4f8ff;
}

.login-page :deep(.dropdown-item.active) {
  background: linear-gradient(135deg, #edf4ff 0%, #dceaff 100%);
  color: #0f67ff;
}

.login-page :deep(.check-icon) {
  color: #0f67ff;
}

.login-page :deep(.login-form) {
  height: 100%;
}

.login-page :deep(.login-form .form-field) {
  margin-bottom: 8px;
  padding-bottom: 14px;
}

.login-page :deep(.login-form .form-field-label) {
  margin: 0 0 8px 2px;
  color: #1b2b46;
  font-size: 12px;
  line-height: 1;
  font-weight: 700;
}

.login-page :deep(.login-form .input-line) {
  min-height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  background: #edf1fb !important;
  border: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.login-page :deep(.login-form .input-line:hover) {
  background: #e8eefb !important;
}

.login-page :deep(.login-form .input-line:focus-within) {
  background: #ffffff !important;
  box-shadow: 0 0 0 2px rgba(9, 110, 243, 0.14);
}

.login-page :deep(.login-form .input-line::after) {
  display: none;
}

.login-page :deep(.login-form .input-line.has-error) {
  background: #fff2f2 !important;
  outline: 1px solid rgba(245, 108, 108, 0.36);
}

.login-page :deep(.login-form input) {
  color: #2a3750 !important;
  font-size: 13px !important;
  font-weight: 500;
}

.login-page :deep(.login-form input::placeholder) {
  color: #9aa7bd !important;
}

.login-page :deep(.login-form .field-error) {
  left: 14px;
  font-size: 11px;
}

.login-page :deep(.send-code-btn) {
  min-width: 104px;
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  background: linear-gradient(90deg, #0b5fd8 0%, #2673ef 100%) !important;
  color: #ffffff !important;
  font-size: 12px;
  font-weight: 500;
  box-shadow: 0 8px 18px rgba(13, 97, 221, 0.18);
}

.login-page :deep(.country-code-selector) {
  height: 30px;
  border-radius: 12px;
  border-color: rgba(210, 220, 235, 0.72);
  background: #ffffff;
}

.login-page :deep(.country-code-selector:hover) {
  border-color: #4b8eff;
}

.login-page :deep(.country-option:hover) {
  background-color: #f4f8ff;
  color: #0f67ff;
}

.login-page :deep(.country-option.active) {
  background-color: #0f67ff;
}

.login-page :deep(.trial-account-form) {
  max-width: none;
}

.login-page :deep(.trial-account-form .form-input-wrap),
.login-page :deep(.trial-account-form .form-select-wrap) {
  min-height: 40px;
  border-radius: 18px;
  border: none;
  background: #edf1fb;
  padding: 0 14px;
}

.login-page :deep(.trial-account-form .form-input-wrap) {
  border-bottom-width: 0;
}

.login-page :deep(.trial-account-form .form-item) {
  margin-bottom: 8px;
  padding-bottom: 18px;
}

.login-page :deep(.trial-account-form .trial-send-code-btn) {
  min-width: 104px;
  height: 32px;
  border-radius: 999px;
  background: linear-gradient(90deg, #0b5fd8 0%, #2673ef 100%) !important;
  color: #ffffff !important;
}

.login-page :deep(.trial-account-form .form-input),
.login-page :deep(.trial-account-form .select-label),
.login-page :deep(.trial-account-form .el-select-custom) {
  font-weight: 500;
  font-size: 12px;
}

.login-page :deep(.trial-account-form .error-msg) {
  left: 14px;
}

.login-page :deep(.el-select__wrapper) {
  box-shadow: none !important;
  background: transparent !important;
}

.login-page :deep(.el-select__placeholder),
.login-page :deep(.el-select__selected-item) {
  color: #1d2b43;
  font-weight: 500;
}

.login-page :deep(.el-select__placeholder.is-transparent) {
  color: #a5b3ca;
}

.login-page :deep(.agreement-checkbox) {
  color: #7a86a0;
  font-size: 12px;
}

.login-page :deep(.agreement-checkbox a) {
  color: #0f67ff;
  font-weight: 500;
}

.login-page :deep(.agreement-checkbox input[type='checkbox']) {
  accent-color: #0f67ff;
}

.login-page :deep(.other-login-options button),
.login-page :deep(.flex.justify-start.gap-20.mt-8.pt-9.text-lg button) {
  color: #7a89a4 !important;
}

.login-page :deep(.other-login-options button:hover),
.login-page :deep(.flex.justify-start.gap-20.mt-8.pt-9.text-lg button:hover) {
  color: #0f67ff !important;
}

.login-page :deep(.flex.justify-start.gap-20.mt-8.pt-9.text-lg) {
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 18px;
  padding-top: 18px;
  border-top: 1px solid rgba(224, 232, 245, 0.92);
}

.login-page :deep(.flex.justify-start.gap-20.mt-8.pt-9.text-lg button) {
  flex: none;
  justify-content: center;
  font-size: 12px;
}

.login-page :deep(.flex.gap-12.mb-8.justify-center) {
  justify-content: flex-start;
  gap: 34px;
  margin-bottom: 18px;
  padding-bottom: 2px;
  border-bottom: 1px solid rgba(223, 229, 243, 0.96);
}

.login-page :deep(.flex.gap-12.mb-8.justify-center button) {
  padding-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
}

.login-page__visual-hero {
  width: 100%;
  max-width: 406px;
  position: relative;
  z-index: 1;
}

.login-page__visual-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 34px;
  background: transparent;
  box-shadow:
    inset 0 0 0 1px rgba(67, 125, 216, 0.14),
    0 30px 56px rgba(2, 20, 47, 0.28);
  overflow: hidden;
}

.login-page__visual-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  display: block;
}

.login-page__visual-copy {
  margin-top: 30px;
  position: relative;
  z-index: 2;
}

.login-page__title {
  margin: 0;
  color: #ffffff;
  font-size: 24px;
  line-height: 1.25;
  font-weight: 700;
}

.login-page__desc {
  margin: 12px 0 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  line-height: 1.7;
  font-weight: 500;
}

.login-page__toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 56px;
 }

.login-page__brandline {
  display: inline-flex;
  align-items: center;
  margin-bottom: 18px;
}

.login-page__brand-logo {
  display: block;
  width: 204px;
  height: auto;
  object-fit: contain;
}

.login-page__role-select {
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 430px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  padding-top: 4px;
}

.login-page__welcome {
  margin-bottom: 40px;
  text-align: center;
}

.login-page__welcome h2 {
  margin: 0 0 8px;
  color: #121c2a;
  font-size: 42px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: 0;
}

.login-page__welcome p {
  margin: 0;
  color: #424754;
  font-size: 14px;
  line-height: 1.5;
  font-weight: 400;
}

.login-page__role-cards {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.login-page__role-card {
  width: 100%;
  min-height: 118px;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  border: 1px solid #c2c6d6;
  border-radius: 20px;
  background: #ffffff;
  color: #121c2a;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.login-page__role-card:hover {
  transform: translateY(-2px);
  border-color: rgba(0, 88, 190, 0.5);
  box-shadow: 0 14px 28px rgba(18, 28, 42, 0.12);
}

.login-page__role-icon {
  width: 80px;
  height: 80px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 16px;
  background: #dbeafe;
  font-size: 32px !important;
  line-height: 1;
  font-variation-settings: "FILL" 1, "wght" 400, "GRAD" 0, "opsz" 24;
}

.login-page__role-icon--teacher {
  color: #15803d;
}

.login-page__role-icon--student {
  color: #0058be;
}

.login-page__role-copy {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.login-page__role-copy strong {
  color: #121c2a;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 600;
}

.login-page__role-copy small {
  color: #424754;
  font-size: 14px;
  line-height: 1.25;
  font-weight: 400;
}

.login-page__role-arrow {
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  border-radius: 999px;
  background: #e6eeff;
  color: #424754;
  font-size: 20px !important;
  transition: background 0.18s ease, color 0.18s ease;
}

.login-page__role-card:hover .login-page__role-arrow {
  background: #0058be;
  color: #ffffff;
}

.login-page__agreement-modal-content {
  padding-top: 10px;
  padding-bottom: 8px;
}

.login-page__agreement-modal {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 16px;
}

.login-page__agreement-modal-text {
  margin: 0;
  max-width: 300px;
  color: #4f5d75;
  font-size: 15px;
  line-height: 1.65;
  font-weight: 500;
}

.login-page__agreement-modal-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 12px;
  max-width: 300px;
  padding-bottom: 4px;
}

.login-page__agreement-link {
  display: inline;
  color: #0f67ff;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
  text-decoration: none;
  border-bottom: 1px solid rgba(15, 103, 255, 0.22);
  transition: color 0.2s ease, border-color 0.2s ease;
}

.login-page__agreement-link:hover {
  color: #0056d6;
  border-color: rgba(0, 86, 214, 0.4);
}

.login-page__title-block {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.login-page__language {
  flex-shrink: 0;
}

.forgot-password-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 23, 42, 0.28);
  backdrop-filter: blur(10px);
}

.forgot-password-modal__card {
  width: min(100%, 420px);
  padding: 28px 28px 26px;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 30px 60px rgba(15, 23, 42, 0.22);
  position: relative;
}

.forgot-password-modal__back {
  position: absolute;
  top: 20px;
  left: 20px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  color: #667085;
  cursor: pointer;
}

.forgot-password-modal__icon-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}

.forgot-password-modal__icon {
  width: 56px;
  height: 56px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffe89a 0%, #ffd36b 100%);
  box-shadow: 0 12px 24px rgba(255, 211, 107, 0.3);
}

.forgot-password-modal__icon--verify {
  background: linear-gradient(180deg, #ffe89a 0%, #ffd970 100%);
}

.forgot-password-modal__icon--reset {
  background: linear-gradient(180deg, #ffe89a 0%, #ffd970 100%);
}

.forgot-password-modal__icon .material-symbols-outlined {
  color: #7c4d00;
  font-size: 28px;
  font-variation-settings: "FILL" 1, "wght" 500, "GRAD" 0, "opsz" 24;
}

.forgot-password-modal__head {
  text-align: center;
  margin-bottom: 22px;
}

.forgot-password-modal__head h3 {
  margin: 0;
  color: #243247;
  font-size: 18px;
  line-height: 1.35;
  font-weight: 700;
}

.forgot-password-modal__head p {
  margin: 10px 0 0;
  color: #7d8ca3;
  font-size: 14px;
  line-height: 1.6;
}

.forgot-password-modal__body {
  margin-bottom: 14px;
}

.forgot-password-modal__field-label {
  display: block;
  margin: 0 0 8px;
  color: #344054;
  font-size: 14px;
  font-weight: 600;
}

.forgot-password-modal__input {
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border: 1.5px solid #d6e0f2;
  border-radius: 14px;
  background: #ffffff;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.forgot-password-modal__input:focus-within {
  border-color: #4b8eff;
  box-shadow: 0 0 0 3px rgba(75, 142, 255, 0.12);
}

.forgot-password-modal__input--error {
  border-color: rgba(239, 68, 68, 0.5);
  box-shadow: none;
}

.forgot-password-modal__input input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #2b3b52;
  font-size: 14px;
  font-weight: 500;
  text-align: center;
}

.forgot-password-modal__input input::placeholder {
  color: #99a5b8;
}

.forgot-password-modal__eye {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  background: transparent;
  color: #98a2b3;
  cursor: pointer;
}

.forgot-password-modal__otp-row {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.forgot-password-modal__otp-box {
  width: 42px;
  min-width: 42px;
  height: 46px;
  border: 1px solid #d8dfeb;
  border-radius: 12px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfcff 100%);
  color: #111827;
  font-size: 22px;
  font-weight: 700;
  text-align: center;
  outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.forgot-password-modal__otp-box:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.forgot-password-modal__otp-box--error {
  border-color: rgba(239, 68, 68, 0.42);
}

.forgot-password-modal__error {
  margin: 6px 0 0;
  color: #ef4444;
  font-size: 12px;
  line-height: 1.4;
  text-align: left;
}

.forgot-password-modal__error--center {
  text-align: center;
}

.forgot-password-modal__helper {
  margin: 16px 0 0;
  color: #98a2b3;
  font-size: 14px;
  line-height: 1.5;
  text-align: center;
}

.forgot-password-modal__link {
  border: none;
  background: transparent;
  color: #667085;
  font-weight: 700;
  cursor: pointer;
}

.forgot-password-modal__link:disabled {
  color: #98a2b3;
  cursor: not-allowed;
}

.forgot-password-modal__rules {
  margin: 12px 0 16px;
  padding: 12px 14px;
  border-radius: 12px;
  background: #f8fafc;
}

.forgot-password-modal__rules p {
  margin: 0 0 8px;
  color: #667085;
  font-size: 12px;
  font-weight: 600;
}

.forgot-password-modal__rules-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
}

.forgot-password-modal__rules-grid span {
  color: #98a2b3;
  font-size: 12px;
  line-height: 1.4;
}

.forgot-password-modal__rules-grid span.is-valid {
  color: #16a34a;
}

.forgot-password-modal__primary,
.forgot-password-modal__cancel {
  width: 100%;
  height: 42px;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}

.forgot-password-modal__primary {
  margin-top: 22px;
  background: linear-gradient(90deg, #4b8eff 0%, #7a5af8 100%);
  color: #ffffff;
  box-shadow: 0 12px 24px rgba(90, 108, 255, 0.24);
}

.forgot-password-modal__primary:hover {
  transform: translateY(-1px);
}

.forgot-password-modal__cancel {
  margin-top: 12px;
  background: #f3f4f6;
  color: #374151;
}

.forgot-password-modal__cancel:hover {
  background: #e5e7eb;
}

.forgot-password-modal-enter-active,
.forgot-password-modal-leave-active {
  transition: opacity 0.2s ease;
}

.forgot-password-modal-enter-active .forgot-password-modal__card,
.forgot-password-modal-leave-active .forgot-password-modal__card {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.forgot-password-modal-enter-from,
.forgot-password-modal-leave-to {
  opacity: 0;
}

.forgot-password-modal-enter-from .forgot-password-modal__card,
.forgot-password-modal-leave-to .forgot-password-modal__card {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

.account-not-found-modal {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 23, 42, 0.28);
  backdrop-filter: blur(10px);
}

.account-not-found-modal__card {
  width: min(100%, 380px);
  padding: 26px 26px 28px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 28px 60px rgba(15, 23, 42, 0.22);
}

.account-not-found-modal__icon-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 14px;
}

.account-not-found-modal__icon {
  width: 58px;
  height: 58px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffe89a 0%, #ffd970 100%);
}

.account-not-found-modal__icon span {
  font-size: 28px;
  line-height: 1;
}

.account-not-found-modal__head {
  text-align: center;
}

.account-not-found-modal__head h3 {
  margin: 0;
  color: #243247;
  font-size: 18px;
  line-height: 1.4;
  font-weight: 800;
}

.account-not-found-modal__head p {
  margin: 12px 0 0;
  color: #6b7280;
  font-size: 15px;
  line-height: 1.65;
}

.account-not-found-modal__head strong {
  color: #243247;
  font-weight: 700;
  word-break: break-all;
}

.account-not-found-modal__actions {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.account-not-found-modal__primary,
.account-not-found-modal__secondary {
  width: 100%;
  min-height: 42px;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease, background 0.2s ease;
}

.account-not-found-modal__primary {
  color: #ffffff;
  background: linear-gradient(90deg, #4b8eff 0%, #7a5af8 100%);
  box-shadow: 0 12px 24px rgba(90, 108, 255, 0.24);
}

.account-not-found-modal__primary:hover,
.account-not-found-modal__secondary:hover {
  transform: translateY(-1px);
}

.account-not-found-modal__secondary {
  color: #374151;
  background: #f3f4f6;
}

.account-not-found-modal-enter-active,
.account-not-found-modal-leave-active {
  transition: opacity 0.2s ease;
}

.account-not-found-modal-enter-active .account-not-found-modal__card,
.account-not-found-modal-leave-active .account-not-found-modal__card {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.account-not-found-modal-enter-from,
.account-not-found-modal-leave-to {
  opacity: 0;
}

.account-not-found-modal-enter-from .account-not-found-modal__card,
.account-not-found-modal-leave-to .account-not-found-modal__card {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}


@media (max-width: 1500px) {
  .login-page__shell {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.96fr);
  }

  .login-page__brand-logo {
    width: 188px;
  }
}

@media (max-width: 1280px) {
  .login-page {
    min-height: calc(100vh - 32px);
  }

  .login-page__shell {
    min-width: 0;
  }

  .forgot-password-modal__card {
    padding: 24px 20px 20px;
    border-radius: 20px;
  }

  .account-not-found-modal__card {
    padding: 24px 20px;
    border-radius: 18px;
  }
}
</style>
