/**
 * 登录认证
 * 使用 useHttp 封装
 */
import { useHttp } from "./useHttp";
import { ElMessage } from "element-plus";
import { useI18n } from "vue-i18n";

// 登录请求参数
interface LoginParams {
  username: string;
  password: string;
  grantType: string;
}

// 登录响应（根据实际接口调整）
interface LoginResponse {
  code: number;
  msg?: string;
  data: {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user_info?: any;
  };
  [key: string]: any;
}

export const useAuth = () => {
  const http = useHttp();
  const { t } = useI18n();

  const logEmailLoginDetail = (label: string, payload: unknown) => {
    try {
      console.log(label, JSON.stringify(payload, null, 2));
    } catch (error) {
      console.log(label, payload);
    }
  };

  const getSmsErrorMessage = (message?: string) => {
    const rawMessage = String(message || "").trim();

    if (!rawMessage) {
      return t("auth.codeSendFailedAfterVerify");
    }

    if (
      rawMessage.includes("InvalidAccessKeyId") ||
      rawMessage.includes("Specified access key is not found or invalid")
    ) {
      return t("auth.smsServiceConfigInvalid");
    }

    if (rawMessage.startsWith("{") || rawMessage.length > 160) {
      return t("auth.codeSendFailedAfterVerify");
    }

    return rawMessage;
  };

  const normalizeUserInfo = (rawUser: any) => {
    if (!rawUser || typeof rawUser !== "object") return null;

    return {
      ...rawUser,
      user_id: rawUser.user_id || rawUser.userId || rawUser.id || "",
      user_name:
        rawUser.user_name || rawUser.userName || rawUser.username || "",
      nick_name:
        rawUser.nick_name || rawUser.nickName || rawUser.nickname || "",
      nickName: rawUser.nickName || rawUser.nick_name || rawUser.nickname || "",
      userName: rawUser.userName || rawUser.user_name || rawUser.username || "",
      nickname: rawUser.nickname || rawUser.nickName || rawUser.nick_name || "",
      avatar: String(
        rawUser.avatar ||
          rawUser.avatarUrl ||
          rawUser.headImg ||
          rawUser.headimg ||
          "",
      ).trim(),
      role_key: rawUser.role_key || rawUser.roleKey || "",
      role_name: rawUser.role_name || rawUser.roleName || "",
      roleKey: rawUser.roleKey || rawUser.role_key || "",
      roleName: rawUser.roleName || rawUser.role_name || "",
      email: String(
        rawUser.email || rawUser.userEmail || rawUser.mail || "",
      ).trim(),
      firstName: String(
        rawUser.firstName || rawUser.first_name || "",
      ).trim(),
      lastName: String(
        rawUser.lastName || rawUser.last_name || "",
      ).trim(),
      countryCode: String(
        rawUser.countryCode || rawUser.country_code || "",
      ).trim(),
      countryName: String(
        rawUser.countryName || rawUser.country_name || "",
      ).trim(),
      cityCode: String(rawUser.cityCode || rawUser.city_code || "").trim(),
      cityName: String(rawUser.cityName || rawUser.city_name || "").trim(),
      schoolName: String(
        rawUser.schoolName || rawUser.orgName || rawUser.school_name || "",
      ).trim(),
      profile_completed:
        rawUser.profile_completed ?? rawUser.profileCompleted ?? true,
    };
  };

  const resolveProfileCompleted = (payload: any) => {
    const candidates = [
      payload?.profile_completed,
      payload?.profileCompleted,
      payload?.user_info?.profile_completed,
      payload?.user_info?.profileCompleted,
      payload?.user?.profile_completed,
      payload?.user?.profileCompleted,
    ];

    for (const candidate of candidates) {
      if (typeof candidate === "boolean") return candidate;
      if (typeof candidate === "number") return candidate === 1;
      if (typeof candidate === "string") {
        const normalized = candidate.trim().toLowerCase();
        if (["true", "1", "yes", "y"].includes(normalized)) return true;
        if (["false", "0", "no", "n"].includes(normalized)) return false;
      }
    }

    return true;
  };

  const getSocialProfileDraft = (payload: any) => {
    const rawUser = payload?.user_info || payload?.user || {};
    const normalizedUser = normalizeUserInfo(rawUser) || {};

    return {
      firstName: String(normalizedUser.firstName || "").trim(),
      lastName: String(normalizedUser.lastName || "").trim(),
      email: String(
        normalizedUser.email ||
          normalizedUser.user_name ||
          normalizedUser.userName ||
          "",
      ).trim(),
      countryCode: String(normalizedUser.countryCode || "").trim(),
      countryName: String(normalizedUser.countryName || "").trim(),
      cityCode: String(normalizedUser.cityCode || "").trim(),
      cityName: String(normalizedUser.cityName || "").trim(),
      schoolName: String(normalizedUser.schoolName || "").trim(),
    };
  };

  // 从 localStorage 初始化用户信息
  const getUserFromStorage = () => {
    if (process.client) {
      const stored = localStorage.getItem("user_info");
      return stored ? normalizeUserInfo(JSON.parse(stored)) : null;
    }
    return null;
  };

  const user = useState<any>("auth-user", () => getUserFromStorage());

  const syncUserInfo = (rawUser: any) => {
    const normalizedUser = normalizeUserInfo(rawUser);
    user.value = normalizedUser;

    if (import.meta.client) {
      if (normalizedUser) {
        localStorage.setItem("user_info", JSON.stringify(normalizedUser));
      } else {
        localStorage.removeItem("user_info");
      }
    }

    return normalizedUser;
  };

  const clearClassroomSessionCache = () => {
    if (!import.meta.client) return;

    localStorage.removeItem("ongoing_classroom");
    localStorage.removeItem("student_ongoing_classroom");
    localStorage.removeItem("teacher_quick_login_info");

    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("class_start_")) {
        localStorage.removeItem(key);
      }
    });
  };

  // token 状态（从 localStorage 同步）
  const token = computed(() => http.getToken());
  const isLoggedIn = computed(() => !!http.getToken());

  // 根据角色获取跳转路径
  const getRedirectPathByRole = (roleKey?: string) => {
    console.log("roleKey", roleKey);
    switch (roleKey) {
      case "teacher":
        return "/teacher";
      case "school_admin":
        return "/district";
      case "student":
        return "/student";

      case "city_admin":
        return "/district";
      case "district_admin":
        return "/district";
      default:
        return "/";
    }
  };

  // 获取用户信息
  const getUser = async () => {
    try {
      const response = await http.get<{
        code: number;
        msg: string;
        data: {
          user: {
            userId: string;
            username: string;
            nickname: string;
            avatar: string;
            roleKey: string;
            roleName: string;
          };
        };
      }>("/system/user/get");

      if (response.code === 200 && response.data?.user) {
        const userInfo = response.data.user;
        const formattedUser = normalizeUserInfo({
          user_id: userInfo.userId,
          user_name: userInfo.username,
          nick_name: userInfo.nickname,
          nickname: userInfo.nickname, // 同时保留 nickname 字段
          avatar: userInfo.avatar,
          role_key: userInfo.roleKey,
          role_name: userInfo.roleName,
        });

        syncUserInfo(formattedUser);

        return formattedUser;
      }

      return null;
    } catch (error: any) {
      throw error;
    }
  };

  // 登录
  const login = async (
    username: string,
    password: string,
    grantType: string = "password",
    studentNumber?: string,
    clientId: string = "3ad3f52781fd471b86779ca0cf192508",
  ) => {
    try {
      // 根据 grantType 构建请求参数
      let requestBody: any = { grantType, clientId };

      if (grantType === "sms") {
        // 验证码登录：phonenumber + smsCode
        requestBody.phonenumber = username;
        requestBody.smsCode = password;
      } else if (grantType === "email") {
        // 邮箱验证码登录：email + emailCode
        requestBody.email = username;
        requestBody.emailCode = password;
      } else if (grantType === "classcode") {
        // 班级码登录：classCode + classCodePwd + studentNumber
        requestBody.classCode = username;
        requestBody.classCodePwd = password;
        requestBody.studentNumber = studentNumber;
      } else {
        // 密码登录：username + password
        requestBody.username = username;
        requestBody.password = password;
      }

      console.log("🔐 登录请求参数:", requestBody);

      const response = await http.post<LoginResponse>(
        "/auth/login",
        requestBody,
        {
          isEncrypt: "true",
        },
      );

      console.log("📥 登录响应:", response);

      console.log("登录信息:", response);

      if (grantType === "email") {
        logEmailLoginDetail("📧 邮箱验证码登录返回信息:", {
          responseData: response.data,
          userInfo: response.data?.user_info,
        });
      }

      // 保存 accessToken
      const accessToken = response.data.access_token;
      if (accessToken) {
        http.setToken(accessToken);
      }

      // 登录成功后调用 getUser 获取用户信息
      let userInfo = null;
      try {
        userInfo = await getUser();
        console.log("👤 获取用户信息成功:", userInfo);
      } catch (e) {
        console.warn("获取用户信息失败，使用登录返回的用户信息");
        // 如果 getUser 失败，使用登录接口返回的用户信息
        userInfo = syncUserInfo(response.data.user_info);
      }

      if (grantType === "email") {
        logEmailLoginDetail("📧 邮箱验证码登录最终信息:", {
          userInfo,
          redirectPath: getRedirectPathByRole(userInfo?.role_key),
        });
      }

      // 登录成功提示
      ElMessage.success(t("auth.loginSuccess"));

      // 等待 1 秒让用户看到成功提示
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // 根据角色跳转到对应页面
      const redirectPath = getRedirectPathByRole(userInfo?.role_key);

      return { ...response, redirectPath };
    } catch (error: any) {
      throw error;
    }
  };

  // 社交登录
  const socialLogin = async (
    source: string,
    socialCode: string,
    socialState: string,
    role: string,
  ) => {
    try {
      const fallbackClientId = "3ad3f52781fd471b86779ca0cf192508";

      const requestBody = {
        clientId: fallbackClientId,
        grantType: "social",
        source,
        socialCode,
        socialState,
        role,
      };

      console.log("🔐 社交登录请求参数:", requestBody);

      const response = await http.post<LoginResponse>(
        "/auth/login",
        requestBody,
        {
          isEncrypt: "true",
        },
      );

      console.log("📥 社交登录响应:", response);

      const accessToken = response.data.access_token;
      if (accessToken) {
        http.setToken(accessToken);
      }

      let userInfo = null;
      try {
        userInfo = await getUser();
        console.log("👤 获取用户信息成功:", userInfo);
      } catch (e) {
        console.warn("获取用户信息失败，使用登录返回的用户信息");
        userInfo = syncUserInfo(response.data.user_info);
      }

      const profileCompleted = resolveProfileCompleted(response.data);
      const profileDraft = getSocialProfileDraft(response.data);

      if (profileCompleted) {
        ElMessage.success(t("auth.loginSuccess"));
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      const redirectPath = getRedirectPathByRole(userInfo?.role_key);

      return {
        ...response,
        redirectPath,
        profileCompleted,
        profileDraft,
        userInfo,
      };
    } catch (error: any) {
      throw error;
    }
  };

  // 登出
  const logout = async () => {
    try {
      // 调用登出接口
      const res = await http.post("/auth/logout");
      console.log("✅ 登出成功", res);

      // 接口成功后，清除本地数据并跳转
      http.removeToken();
      syncUserInfo(null);
      if (process.client) {
        clearClassroomSessionCache();
        localStorage.removeItem("teacher-nav-menus"); // 清除侧边栏菜单缓存
        // 跳转到登录页 - 使用 window.location.href 硬刷新
        window.location.href = "/";
      }
    } catch (error: any) {
      // 静默处理
    }
  };

  //获取手机验证码
  const getSmsCode = async (phonenumber: string, turnstileToken?: string) => {
    try {
      const query = new URLSearchParams({
        phonenumber,
      });
      const headers: Record<string, string> = {
        ignoreAuthError: "true",
        showErrorMsg: "false",
      };

      if (turnstileToken) {
        query.set("turnstileToken", turnstileToken);
      }

      console.groupCollapsed("[sms] send code request");
      console.log("apiBaseUrl:", useRuntimeConfig().public.apiBaseUrl);
      console.log("path:", "/resource/sms/code");
      console.log("phonenumber:", phonenumber);
      console.log("hasTurnstileToken:", Boolean(turnstileToken));
      console.log(
        "turnstileTokenPreview:",
        turnstileToken
          ? `${turnstileToken.slice(0, 12)}...(${turnstileToken.length})`
          : "",
      );
      console.log("query:", query.toString());
      console.groupEnd();

      const response = await http.request(
        `/resource/sms/code?${query.toString()}`,
        {
          method: "GET",
          headers,
        },
      );

      console.groupCollapsed("[sms] send code response");
      console.log("phonenumber:", phonenumber);
      console.log("response:", response);
      console.groupEnd();

      if (response && typeof response === "object") {
        return {
          ...response,
          msg: getSmsErrorMessage((response as any).msg),
        };
      }
      return response;
    } catch (error: any) {
      console.groupCollapsed("[sms] send code error");
      console.log("phonenumber:", phonenumber);
      console.log("error:", error);
      console.log("error.data:", error?.data);
      console.groupEnd();

      if (error?.data) {
        error.data.msg = getSmsErrorMessage(error.data.msg || error.message);
      }
      throw error;
    }
  };

  //申请体验账号
  const applyTrialAccount = async (
    name: string,
    phonenumber: string,
    smsCode: string,
    organizationName: string,
    purpose: string,
    product: string,
  ) => {
    try {
      const response = await http.post(
        `/auth/trial/apply`,
        {
          name,
          phonenumber,
          smsCode,
          organizationName,
          purpose,
          product,
        },
        {
          ignoreAuthError: "true",
        },
      );
      return response;
    } catch (error: any) {
      throw error;
    }
  };

  //重置密码
  const resetPassword = async (
    phonenumber: string,
    smsCode: string,
    passwordNew: string,
  ) => {
    try {
      const response = await http.post(
        `/auth/reset`,
        {
          phonenumber,
          smsCode,
          passwordNew,
        },
        {
          isEncrypt: "true",
        },
      );
      return response;
    } catch (error: any) {
      throw error;
    }
  };
  //b班级码登录
  const classCodeLogin = async (classCode: string, classCodePwd: string) => {
    try {
      const response = await http.post("/auth/classCodeLogin", {
        classCode,
        classCodePwd,
      });
      return response;
    } catch (error: any) {
      throw error;
    }
  };
  //获取班级码登录列表
  const getClassCodeLoginList = async (classId: string) => {
    try {
      const response = await http.get(`/auth/student/list/${classId}`);
      return response;
    } catch (error: any) {
      throw error;
    }
  };

  //peerjs token
  const getPeerjsToken = async () => {
    try {
      const response = await http.get(`/auth/peer/token`);
      return response;
    } catch (error: any) {
      throw error;
    }
  };

  //海外用户注册 /register
  const HaiWaiRegister = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string,
    emailCode: string,
    countryCode?: string,
    countryName?: string,
    cityCode?: string,
    cityName?: string,
    schoolName?: string,
  ) => {
    try {
      const response = await http.post(
        "/auth/register",
        {
          firstName,
          lastName,
          email,
          password,
          confirmPassword,
          emailCode,
          countryCode,
          countryName,
          cityCode,
          cityName,
          schoolName,
        },
        {
          isEncrypt: "true",
        },
      );
      return response;
    } catch (error: any) {
      throw new Error(error.msg || "海外用户注册失败");
    }
  };
  //邮箱验证码
  const getEmailCode = async (email: string) => {
    try {
      const response = await http.get(`/resource/email/code`, { email });
      return response;
    } catch (error: any) {
      throw new Error(error.msg || "获取邮箱验证码失败");
    }
  };
  //邮箱找回密码
  const HaiWaiResetPassword = async (
    email: string,
    passwordNew: string,
    emailCode: string,
  ) => {
    try {
      const response = await http.post(
        "/auth/reset/email",
        {
          email,
          passwordNew,
          emailCode,
        },
        {
          isEncrypt: "true",
        },
      );
      return response;
    } catch (error: any) {
      throw new Error(error.msg || "邮箱找回密码失败");
    }
  };
  //第三方登录
  const getBinding = async (source: string, domain: string) => {
    try {
      const response = await http.get(`/auth/binding/${source}`, { domain });
      if (response.code !== 200) {
        throw new Error(response.msg || "获取第三方登录地址失败");
      }
      return response.data;
    } catch (error: any) {
      throw new Error(error.msg || "获取第三方登录列表失败");
    }
  };
  //地区数据
  const getareaList = async (data: { keyword: string; limit: string }) => {
    try {
      const response = await http.get("/auth/area/list", data);
      if (response.code !== 200) {
        throw new Error(response.msg || "获取地区数据失败");
      }
      return response.data;
    } catch (error: any) {
      throw error;
    }
  };
  //查询可关联到当前学校的教师账号
  const getLinkTeacherList = async (data: { keyword?: string }) => {
    try {
      const response = await http.get("/system/user/link-teacher/page", data);
      if (response.code !== 200) {
        throw new Error(response.msg || "查询可关联到当前学校的教师账号失败");
      }
      return response.data;
    } catch (error: any) {
      throw error;
    }
  };
  //发送关联教师账号验证码
  const startTeacherLinkCode = async (userId: string) => {
    try {
      const response = await http.post(
        `/system/user/link-teacher/code/${userId}`,
      );
      if (response.code !== 200) {
        throw new Error(response.msg || "发送关联教师账号验证码失败");
      }
      return response.data;
    } catch (error: any) {
      throw error;
    }
  };
  //关联教师账号到当前学校
  const startTeacherLink = async (userId: string, emailCode: string) => {
    try {
      const response = await http.post(`/system/user/link-teacher`, {
        userId,
        emailCode,
      });
      if (response.code !== 200) {
        throw new Error(response.msg || "关联教师账号到当前学校失败");
      }
      return response.data;
    } catch (error: any) {
      throw error;
    }
  };
  //第三方登录补全资料
  const completeTeacherProfile = async (
    firstName: string,
    lastName: string,
    password: string,
    confirmPassword: string,
    countryCode: string,
    countryName: string,
    cityCode: string,
    cityName: string,
    schoolName: string,
  ) => {
    try {
      const response = await http.post(`/auth/profile/complete`, {
        firstName,
        lastName,
        password,
        confirmPassword,
        countryCode,
        countryName,
        cityCode,
        cityName,
        schoolName,
      });
      if (response.code !== 200) {
        throw new Error(response.msg || "补全教师资料失败");
      }
      return response.data;
    } catch (error: any) {
      throw error;
    }
  };
  return {
    token,
    user,
    isLoggedIn,
    login,
    socialLogin,
    logout,
    classCodeLogin,
    getRedirectPathByRole,
    getSmsCode,
    getSmsErrorMessage,
    applyTrialAccount,
    resetPassword,
    getClassCodeLoginList,
    getPeerjsToken,
    getUser,
    syncUserInfo,
    HaiWaiRegister,
    getEmailCode,
    HaiWaiResetPassword,
    getBinding,
    getareaList,
    getLinkTeacherList,
    startTeacherLinkCode,
    startTeacherLink,
    completeTeacherProfile,
  };
};
