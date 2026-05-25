# 01 · 加密 HTTP 与鉴权层

## 模块定位
统一封装项目所有 API 请求，提供 **Token 自动注入、RSA + AES 混合加密、统一错误/鉴权拦截、国际化 Header** 等基础能力。所有业务接口（约 15+ 业务域）都通过它收口。

涉及文件：
- [app/composables/api/useHttp.ts](../../app/composables/api/useHttp.ts)
- [app/utils/crypto.ts](../../app/utils/crypto.ts)
- [app/utils/jsencrypt.ts](../../app/utils/jsencrypt.ts)
- [app/plugins/fetch-interceptor.ts](../../app/plugins/fetch-interceptor.ts)
- [app/api/auth.ts](../../app/api/auth.ts)

## 核心技术点

### 1. RSA + AES 混合加密协议
- **流程**：客户端随机生成 32 位 AES Key → 用后端配置的 **RSA 公钥** 加密 AES Key 后写入 `encrypt-key` 请求头 → 用该 AES Key（`AES-ECB/PKCS7`）加密 JSON Body → 后端用私钥解出对称密钥再解请求体。
- **触发方式**：调用方在 `headers` 里传 `isEncrypt: 'true'` 即可声明加密，对业务代码无侵入。
- **关键依赖**：`crypto-js`（AES）+ `jsencrypt`（RSA），公钥通过 `vite.define` 注入环境变量，避免硬编码。
- **应用场景**：登录、修改密码、敏感配置接口。

### 2. 基于 `$fetch` 的拦截器封装
- 基于 Nuxt 原生 `$fetch` 的 `onResponse / onResponseError` 钩子，避免引入额外 axios。
- 统一注入 `Authorization: Bearer <token>` 与 `Content-Language: zh_CN / en_US`。
- 通过 Header 开关位（`showSuccessMsg / showErrorMsg / ignoreAuthError`）按需控制 ElMessage 全局提示，调用方可以「静默调用」或「禁用全局错误弹」。
- 暴露 `get / post / put / del / patch / request` 六个语义化方法 + `getToken / setToken / removeToken`。

### 3. 统一鉴权失效处理
- `401 / 403` 自动清空 localStorage + sessionStorage，2 秒后强制跳转登录页，避免出现「半登录」态。
- 公共接口（验证码、登录前置）通过 `ignoreAuthError` 跳过全局重定向。

### 4. Token 生命周期
- 登录后 JWT 持久化到 `localStorage`，刷新页面后续航；登出 / 401 时同步清理多端存储。
- 配合 WebSocket / WebRTC 信令时复用同一 Token，通过 `Authorization` 加入 STOMP `connectHeaders`。

## 简历可写
- 基于 Nuxt `$fetch` 二次封装企业级 HTTP 层，实现 **RSA + AES 混合加密**、Token 自动注入、统一鉴权拦截与国际化 Header，覆盖项目 100% 业务请求。
- 设计可声明式开关的拦截器（`isEncrypt / showErrorMsg / ignoreAuthError`），在不侵入业务代码的前提下满足登录、验证码等差异化诉求。
