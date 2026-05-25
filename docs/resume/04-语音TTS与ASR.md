# 04 · 语音合成 TTS 与语音识别 ASR

## 模块定位
为 AI 故事、AI 问答、跟读、口语训练等场景提供 **文字转语音（TTS）** 与 **语音转文字（ASR）** 能力。同时支持「本地推理」与「云服务」两条路线，老师可在断网环境下完成基础合成与识别。

涉及文件：
- TTS：[app/composables/useLocalTts.ts](../../app/composables/useLocalTts.ts) · [app/config/tts.ts](../../app/config/tts.ts) · [app/pages/system/opt/tts/](../../app/pages/system/opt/tts/) · [app/components/ai/AiTtsTaskWorkbench.vue](../../app/components/ai/AiTtsTaskWorkbench.vue) · [app/pages/system/opt/speech-synthesis.vue](../../app/pages/system/opt/speech-synthesis.vue)
- ASR：[app/pages/system/opt/asr/](../../app/pages/system/opt/asr/) · [app/pages/system/opt/speech-transcription/](../../app/pages/system/opt/speech-transcription/)

## 核心技术点

### 1. 本地 TTS（piper-tts-web + ONNX Runtime）
- 基于 `piper-tts-web`，加载 ONNX 量化语音模型到浏览器（`PiperWebEngine + OnnxWebRuntime`）。
- 通过 `RemoteVoiceProvider` 远程获取声音包，按 `modelId:speaker` 维度缓存到内存与 IDB，避免重复加载。
- 暴露 `status: idle / loading / ready / generating / error` 状态机，UI 可显示精细加载进度。
- 支持参数：`text / voiceId / speaker / rate / volume`，输出 `Blob + audioUrl + duration` 三件套，前端直接播放或下载。

### 2. 云端 TTS（edge-tts）
- 集成 `edge-tts-universal`：调用微软 Edge TTS 接口，零成本拿到接近商业级的中英多音色。
- 兼容 Azure Speech Key/Region 的配置位（运行时通过 `runtimeConfig.public.azureSpeechKey` 注入），需要时可平滑切换 Azure。

### 3. 本地 ASR（vosk-browser）
- 引入 `vosk-browser` 在浏览器侧加载 Vosk 语音识别模型，通过 `AudioWorklet / MediaStream` 实时采集麦克风 PCM 数据进行流式识别。
- 适合「跟读评分、口语训练」等延迟敏感、隐私敏感场景。

### 4. 多端体验差异化
- `experience.vue`：面向 C 端学生的「体验页」，强动效（GSAP）+ 极简交互。
- `index.vue`：面向教师的「工作台」，支持多音色对比、批量生成、历史记录管理。
- 与 `AiTtsTaskWorkbench` 等 AIGC 工作台组件共享底层 composable，业务复用度高。

## 简历可写
- 实现 **浏览器端 TTS / ASR** 全链路：基于 piper-tts-web + ONNX 实现本地中文合成，基于 vosk-browser 实现实时麦克风识别，做到「断网可用、数据不出端」。
- 同时打通 edge-tts / Azure 云端 TTS 通道，提供多音色与高保真合成能力，前端按需切换。
- 设计声音模型按需加载与缓存策略（`modelId:speaker` 维度），结合状态机暴露给上层 UI，显著降低首屏阻塞时间。
