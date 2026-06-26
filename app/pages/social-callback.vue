<template>
  <div class="social-callback-page">
    <div class="social-callback-page__card">
      <div
        class="social-callback-page__spinner"
        :class="{ 'social-callback-page__spinner--error': status === 'error' }"
        aria-hidden="true"
      ></div>

      <h1 class="social-callback-page__title">
        {{ status === "error" ? "Login failed" : "Signing you in..." }}
      </h1>

      <p class="social-callback-page__desc">
        {{
          status === "error"
            ? errorMessage
            : "Please wait while we complete your social sign-in."
        }}
      </p>

      <button
        v-if="status === 'error'"
        type="button"
        class="social-callback-page__action"
        @click="handleBackToLogin"
      >
        Back to Login
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuth } from "~/composables/api/useAuth";

definePageMeta({
  layout: "auth",
});

const route = useRoute();
const { allowNavigation } = usePreventBack();
const { socialLogin } = useAuth();

const status = ref<"loading" | "error">("loading");
const errorMessage = ref("Unable to complete social sign-in. Please try again.");

const getQueryValue = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return String(value[0] || "").trim();
  }
  return String(value || "").trim();
};

const handleBackToLogin = () => {
  allowNavigation();
  navigateTo("/");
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
  const role =
    getQueryValue(route.query.role) ||
    (import.meta.client
      ? localStorage.getItem("social_login_role") || "teacher"
      : "teacher");
  const clientId = import.meta.client
    ? localStorage.getItem("social_login_client_id") || ""
    : "";
  const oauthError = getQueryValue(route.query.error);
  const oauthErrorDescription = getQueryValue(route.query.error_description);

  if (oauthError) {
    status.value = "error";
    errorMessage.value =
      oauthErrorDescription ||
      oauthError ||
      "The social login request was rejected by the provider.";
    if (import.meta.client) {
      localStorage.removeItem("social_login_role");
      localStorage.removeItem("social_login_source");
      localStorage.removeItem("social_login_client_id");
    }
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
      role,
      clientId || undefined,
    );

    if (import.meta.client) {
      localStorage.removeItem("social_login_role");
      localStorage.removeItem("social_login_source");
      localStorage.removeItem("social_login_client_id");
    }

    if (result?.redirectPath) {
      allowNavigation();
      window.location.href = result.redirectPath;
      return;
    }

    status.value = "error";
    errorMessage.value = "Login succeeded but no redirect path was returned.";
  } catch (error: any) {
    if (import.meta.client) {
      localStorage.removeItem("social_login_role");
      localStorage.removeItem("social_login_source");
      localStorage.removeItem("social_login_client_id");
    }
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
.social-callback-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(75, 142, 255, 0.16), transparent 28%),
    linear-gradient(135deg, #f8fbff 0%, #eef4ff 100%);
}

.social-callback-page__card {
  width: min(100%, 440px);
  padding: 40px 32px 32px;
  border: 1px solid rgba(215, 226, 244, 0.92);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 28px 60px rgba(31, 41, 55, 0.12);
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

.social-callback-page__title {
  margin: 0;
  color: #132238;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 700;
}

.social-callback-page__desc {
  margin: 14px 0 0;
  color: #667085;
  font-size: 15px;
  line-height: 1.7;
}

.social-callback-page__action {
  min-width: 160px;
  height: 44px;
  margin-top: 28px;
  padding: 0 20px;
  border: none;
  border-radius: 999px;
  background: linear-gradient(90deg, #4b8eff 0%, #7a5af8 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 16px 32px rgba(90, 108, 255, 0.22);
}

@keyframes social-callback-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
