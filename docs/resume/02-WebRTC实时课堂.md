# 02 · WebRTC 实时课堂

## 模块定位
教师端「屏幕共享 + 屏幕讲解」，学生端「实时观看 + 互动」。提供 **原生 WebRTC + STOMP 信令** 主链路以及 **PeerJS** 备选链路，保障弱网/复杂网络下也可建立 P2P 连接。

涉及文件：
- [app/composables/useWebRTC.ts](../../app/composables/useWebRTC.ts)
- [app/composables/useStompSignaling.ts](../../app/composables/useStompSignaling.ts)
- [app/composables/useSignaling.ts](../../app/composables/useSignaling.ts)
- [app/composables/usePeerJS.ts](../../app/composables/usePeerJS.ts)
- [app/composables/usePeerScreenShare.ts](../../app/composables/usePeerScreenShare.ts)
- [app/components/ScreenShareViewer.vue](../../app/components/ScreenShareViewer.vue)
- [app/pages/system/classroom/[id].vue](../../app/pages/system/classroom/[id].vue)

## 核心技术点

### 1. 信令链路（STOMP over WebSocket）
- 使用 `@stomp/stompjs` 作为消息总线，订阅 `/topic/room/{roomId}`，发布到 `/app/room/{roomId}`。
- 鉴权：建链时 `connectHeaders: { Authorization: 'Bearer <token>' }`，与 HTTP 复用同一 JWT。
- 自动重连 / 心跳保活；连接状态、错误均通过 `[STOMP]` 前缀日志输出，便于线上排查。
- 同步保留了原生 WebSocket 信令实现（`useSignaling.ts`），通过 URL 参数携带 Token，方便不同后端实现适配。

### 2. WebRTC 端到端协商
- `RTCPeerConnection` + Google 公共 STUN 服务器（`stun.l.google.com:19302` 等多节点回落）。
- 教师 `getDisplayMedia` 推流 → 广播 `screen-share-start` → 学生发起 `offer-request` → 教师 `createOffer / setLocalDescription` → 学生 `setRemoteDescription / createAnswer`。
- **ICE Candidate 缓存**：在 `setRemoteDescription` 完成前到达的 candidate 暂存到 `pendingCandidates`，避免顺序竞态。
- 多学生场景：以 `peerId` 为 key 在 `Map<string, RTCPeerConnection>` 中并行维护多路连接。
- 提供 `onPeerConnected / onPeerDisconnected / onRemoteStream / onError` 回调，业务层零状态机负担。

### 3. PeerJS 备选通道
- 利用 PeerJS 自带信令服务，简化 NAT 穿透流程，作为弱网或自建信令故障时的兜底。
- 与主链路同形态 API，业务层可一键切换。

### 4. 教师/学生角色化流程
- 同一份 composable 通过 `role: 'teacher' | 'student'` 区分语义，避免教/学端各写一套。
- 教师端额外暴露 `startScreenShare / stopScreenShare`，学生端聚焦 `remoteStreams` 渲染到 `<video>`。

## 简历可写
- 自研 **WebRTC 屏幕共享框架**：基于 STOMP 信令 + 原生 RTCPeerConnection，支持 1 对 N 教师 → 学生推流，覆盖课堂屏幕共享与讲解场景。
- 处理 ICE candidate 乱序、连接断线重连、Token 鉴权穿透等细节问题，并提供 **PeerJS 兜底链路**，提升弱网环境连接成功率。
