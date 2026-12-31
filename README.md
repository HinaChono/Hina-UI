# Hina-UI

**Hina-UI** 是用 [Hina](https://github.com/HinaChono/Hina) 语言编写的前端 UI 框架：全栈自研 GPU 抽象、2D 渲染器、文本引擎、布局引擎、UI 运行时、无障碍语义树与 Hina Design Language；不依赖 Skia/Vello、HarfBuzz/FreeType、Taffy、AccessKit、winit 等现成 UI/渲染/文本/布局引擎。

核心引擎 **100% 用 Hina 编写**；同时核心编译为原生库与 wasm，通过稳定版本化 C ABI 向 12 个语言 SDK 入口提供惯用薄绑定：

**C、C++、Rust、Swift、Kotlin、Java、C#/.NET、TypeScript/JavaScript（Web）、Node.js、Python、Go、Dart。**

本仓库不包含 Hina 语言编译器与标准库工具链；Hina-UI 在包清单中锁定兼容的 Hina 发布版本，依赖方向严格单向：`Hina-UI → Hina`。

## 当前状态

**设计已批准（2026-12-31），视觉方向已冻结为 Hina Design Language 0.1；引擎实现待 Hina H0/H1 交付后启动。**

- 视觉基线（已批准）：[`design/visual-review/index.html`](design/visual-review/index.html)（纯静态、离线可用；截图在 `design/visual-review/screenshots/`）
- 视觉评审说明：[`design/visual-review/README.md`](design/visual-review/README.md)
- 设计文档（已批准）：[`docs/design/hina-ui-design.md`](docs/design/hina-ui-design.md)
- Hina 语言设计文档：[HinaChono/Hina](https://github.com/HinaChono/Hina/blob/main/docs/design/hina-language-design.md)

## 方向摘要

- **视觉**：中性灰蓝表面、细线结构、单一钴蓝强调（`#2E54D9` / 深色 `#7FA3FF`）、Geist + Noto Sans SC、4/8/12 圆角、平面克制；无渐变、玻璃拟态、动漫素材或个人站风格。三套主题：Light / Dark / High Contrast。
- **引擎**：自研 GPU 后端（Vulkan、D3D12、D3D11、OpenGL 3.3 回退、Metal、GLES 3.x、WebGPU、WebGL2）+ CPU 参考光栅器；显示列表、图层缓存、脏区；文本 Tier A→B；布局 Flex/Grid；无障碍语义树；`hina_i18n`。
- **绑定**：规范 C ABI + 12 个薄封装 SDK；核心不转译、不在 SDK 重写引擎。
- **平台底线（深度兼容档）**：目标 Win7 SP1/8.1/10 1809+/11 x64；macOS 10.15+ x86_64 / 11+ arm64；glibc 2.17+ Linux（X11 必需、OpenGL 3.3 回退）；Android 7.0+ arm64-v8a + armeabi-v7a；iOS 12+ arm64；Chrome 57+/Edge 79+/Firefox 52+/Safari 15+（WebGL2）。全部细节与 SDK 运行环境口径见设计文档 4.5/6.4。
- **路线**：U0 图形/UI 垂直切片 → U0.5 Linux Alpha → U1 桌面 + Web Alpha（6 SDK）→ U2 移动端 + 1.0（12 SDK 矩阵全绿）。

## 视觉评审稿本地打开

```bash
python3 -m http.server 8080 --directory design/visual-review
# 打开 http://localhost:8080/
```

## 许可证与贡献

- 许可证：[GPL-3.0-or-later](LICENSE)，无链接例外。
- 贡献规则见 [`CONTRIBUTING.md`](CONTRIBUTING.md)：DCO sign-off（`git commit -s`），入站=出站。
- 任何视觉调整必须先修改 `design/visual-review/` HTML 评审稿并获所有者确认，再同步实现。
