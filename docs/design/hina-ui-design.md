# Hina-UI 设计文档

- 日期：2026-12-31
- 状态：**Approved（2026-12-31 所有者回复“按默认确认”，设计生效）**
- 仓库：`HinaChono/Hina-UI`
- 实现语言：**Hina**（由 `HinaChono/Hina` 发布版编译器编译）；仅 `bindings/` 含各宿主语言的薄封装
- 许可证：`GPL-3.0-or-later`（已确认）
- 确认记录：所有者已按默认确认——`GPL-3.0-or-later`；自研边界；C++20 临时 Stage 0（仅 Linux）+ 可复现种子；深度兼容平台底线与 6.4 SDK 运行环境口径；1.0 范围（Alpha 仅布局 RTL 镜像；1.0 仅外部纹理；`hina_i18n` 为一等包；12 SDK 与 4.5 矩阵、原生视图宿主 post-1.0）；C ABI + 编译器 `@shader` 契约；生成器归 Hina-UI + OS SDK 工具打包；视觉基线 HDL 0.1。
- 视觉基线：**已由所有者确认通过（2026-12-31）**；`design/visual-review/index.html` 与 `screenshots/` 是 Hina Design Language 0.1 的已批准视觉基线
- 上游依赖：`HinaChono/Hina` 仓库的语言设计文档 `docs/design/hina-language-design.md`

## 0. 摘要

Hina-UI 是 Hina 语言的旗舰前端框架：**核心引擎（GPU、渲染、文本、布局、UI 运行时、控件、i18n、平台壳）100% 用 Hina 编写**，不依赖任何现成 UI/2D/文本/布局引擎；同时它把核心编译为原生库与 wasm，通过**稳定版本化 C ABI** 向 C、C++、Rust、Swift、Kotlin、Java、C#/.NET、TypeScript/JavaScript（Web）、Node.js、Python、Go、Dart 共 12 个 SDK 入口提供惯用绑定。Hina 语言应用直接以 Hina 包消费 Hina-UI，无需经过 C ABI。

Hina 与 Hina-UI 是两个独立仓库：

- Hina 仓库：语言、编译器、运行时、std、工具链、C ABI 导出能力。
- Hina-UI 仓库：`hina_gpu`、`hina_render`、`hina_text`、`hina_layout`、`hina_i18n`、`hina_ui`、控件、Hina Design Language、HIG 适配、平台壳、C ABI 与 12 个绑定 SDK。

视觉方向已冻结为 **Hina Design Language 0.1**：中性灰蓝表面、细线结构、单一钴蓝强调、Geist + Noto Sans SC、4/8/12 圆角、平面且克制。之后任何视觉调整先更新 HTML 评审稿并经所有者确认，再同步到引擎实现。

## 1. 意图与目标

### 1.1 定位

Hina-UI 面向需要同时获得以下能力的应用与框架使用者：

- 同一套 Hina 代码、同一套设计语言覆盖 Windows、macOS、Linux、Android、iOS、Web，核心界面像素一致；
- 直接向设备 GPU 提交绘制，不经过 WebView、DOM 或系统控件换皮；
- 性能与占用可预测：无 GC、无隐藏分配、空闲不重绘、检查证明与消除；
- 深度定制：类型化 token、组件 recipe/slots/states、自定义绘制原语、材质/着色器；
- 12 个主流语言 SDK 共用同一个核心，不重写 UI 引擎；
- 规范的无障碍、IME、HIG 行为与可验证的跨语言一致性。

### 1.2 目标

- **U-G1 六端一致**：六目标平台、统一 Hina Design Language；平台只改变人体工学、输入习惯与系统约定。
- **U-G2 Hina 原生**：Hina-UI 核心全部用 Hina 编写，是 Hina 语言 C ABI、comptime、宏与能力系统的首个大型真实消费者。
- **U-G3 高性能低占用**：直接 GPU 绘制；不依赖 compute 的基线；显示列表/图层缓存/脏区追踪；空闲不重绘。
- **U-G4 高安全**：Hina 内存/并发/能力安全；GPU/FFI 集中在审计边界；解析器按不可信输入设计；GPL 源码可得。
- **U-G5 深定制**：token 主题、组件扩展、自定义 Widget/Layout/Material/Shader、外部纹理。
- **U-G6 多语言**：12 个 SDK 入口共享一个稳定 C ABI 核心与同一套语义；不转译、不重写核心。
- **U-G7 视觉已验收**：实现必须与已批准的 HTML 视觉基线一致；不得擅自偏移到动漫、樱粉、个人站风格或渐变/玻璃装饰。
- **U-G8 可验证**：CPU/GPU 黄金图一致；跨后端/跨语言一致；HIG/无障碍清单可验证；性能预算实测后锁定。

### 1.3 非目标

- 不做 HTML/CSS 兼容引擎、浏览器或 DOM 实现；不把 WebView 作为主要渲染路径。
- 不嵌入 JavaScript 引擎；Node.js 绑定只是原生 Node-API 扩展，不是在引擎里跑 JS。
- 不做系统控件包装层；不使用原生控件外观作为跨平台视觉。
- 不在 v1.0 做原生控件/WebView 宿主嵌入（post-1.0，见 5.9）。
- 不把 Hina 编译器/标准库/工具链放进本仓库；不修改 Hina 编译器以加入 UI 专用关键字。
- 不使用二次元角色素材、樱粉/天空渐变、吉祥物，不参考 HinaChono 个人网站的配色/版式。
- 不为闭源应用提供 GPL 链接例外。

### 1.4 成功标准

1. 同一套 Hina 应用代码在六端编译运行，核心界面视觉一致；平台 profile 满足各自 HIG/无障碍门窗。
2. 12 个 SDK 均可创建窗口、使用 0.2/1.0 控件清单、状态与事件，并通过同一套跨语言一致性场景。
3. 已批准的 HTML 视觉稿中的颜色、字体、圆角、描边、控件形态、状态与布局在桌面与触控两端都有对应实现与黄金图。
4. CPU 参考光栅器与各 GPU 后端黄金图在容差内；HIG 检查表、自动对比度、读屏验收通过。
5. 空闲无重绘；性能预算在参考设备上达标；无 `unsafe` 泄漏到上层库；`@strict` 用户代码安全。

## 2. 仓库边界与约束

### 2.1 两仓库分工

| 事项 | Hina 仓库 | Hina-UI 仓库 |
|---|---|---|
| 语言、编译器、std、工具链、种子 | 负责 | 依赖（锁定版本范围） |
| UI DSL 宏/组件语法（`component/state/view` 等） | 不提供 | 以 Hina 库/宏/属性实现 |
| GPU、渲染、文本、布局、控件、i18n、平台壳 | 不负责 | 负责，全部 Hina 编写 |
| Hina Design Language / HIG | 不负责 | 负责 |
| C ABI 导出能力 | 语言提供 | 用于核心导出，生成规范 C 头文件 |
| 各语言绑定 SDK | 不负责 | `bindings/` 薄封装（宿主语言） |
| 着色器编译器 | 编译器提供 `@shader` 子集、Hina Shader IR、各 GPU 后端的着色器输出与反射 | 提供 Hina Shader Library、材质 API、管线布局/缓存与运行时校验，不另写着色器编译器 |
| 平台入口/加载器胶水产物 | 不新增 JS/Java/DEX/ObjC 代码生成后端；提供构建期 Hina 程序运行与打包钩子 | `tools/glue/` 下的 Hina 生成器产出 JS 加载器/Android 清单与 Java 入口胶水/Apple bundle 元数据等，再由 OS SDK 工具编译/签名 |

- 依赖方向单向：`Hina-UI → Hina`。
- Hina-UI 包清单锁定兼容的 Hina 版本；CI 同时测试 Hina 稳定版与 nightly。
- Hina-UI 需要的语言特性走 Hina RFC，不在 UI 仓库打编译器补丁。
- **核心引擎中不出现 C/C++/Rust/Java/... 代码**；`bindings/` 目录是各宿主语言 SDK 的必要薄封装，按设计包含这些语言的源码/包配置，不是引擎实现。

### 2.2 继承的语言与安全约束

- Hina 语言的全部安全模型（值语义、仿射所有权、隐式借用、能力、`unsafe` 隔离、`Send`/`Share`、线性资源）适用于 Hina-UI。
- Hina-UI 的平台壳只能从宿主获得 `Window`/`Gpu`/`Clipboard` 等库级能力对象；应用无隐式环境权限；清单声明所需能力。
- `@strict` 适用于 `hina_ui` 等上层包；`unsafe` 仅限 `hina_gpu`、平台壳、原生 FFI 适配等审计边界。

### 2.3 视觉基线门槛

- **视觉契约**：`design/visual-review/index.html`（含 `assets/css/review.css` 的 token）是已批准基线；实现与文档如与其冲突，以评审稿为准并修订文档/实现。
- **修改流程**：任何视觉方向/关键 token 调整 → 先改 HTML 评审稿与截图 → 所有者确认 → 同步 token 规范/实现/黄金图。禁止先在引擎里改再补稿。
- 评审稿不是引擎输出；本设计文档只冻结其视觉规则与 token，不要求实现复用其 HTML/CSS 代码。

## 3. 系统总览

```text
┌───────────────────────────────────────────────────────────────────┐
│ 消费者                                                            │
│  Hina 应用（Hina，直接以 Hina 包使用 hina_ui）                    │
│  宿主语言应用（12 SDK）── C ABI ──┐                               │
└───────────────────────────────────┼───────────────────────────────┘
                                    ▼
┌───────────────────────────────────────────────────────────────────┐
│ Hina-UI 公共 API（Hina API + abi/ 规范导出）                      │
├───────────────────────────────────────────────────────────────────┤
│ hina_ui：保留树 · 信号 · 组件/控件 · 事件/焦点/手势/IME · 动画 ·  │
│          主题/token · 无障碍语义树 · hina_i18n                    │
├───────────────────────────────────────────────────────────────────┤
│ hina_layout（约束求解）   hina_text（字体/整形/断行/字形/编辑）   │
├───────────────────────────────────────────────────────────────────┤
│ hina_render：显示列表 · 图层 · 合成 · 光栅化（CPU 参考 + GPU）    │
├───────────────────────────────────────────────────────────────────┤
│ hina_gpu：命令/资源/管线/同步/交换链/帧调度（Vulkan/Metal/D3D12/  │
│           GLES/WebGPU/WebGL2）                                    │
├───────────────────────────────────────────────────────────────────┤
│ platform/{windows,macos,linux,android,ios,web}：窗口/表面/输入/    │
│           IME/无障碍桥/生命周期/平台面板（经 Hina FFI + 生成胶水） │
├───────────────────────────────────────────────────────────────────┤
│ Hina 发布版：hinac · std · 并发/能力 · C ABI 导出（锁定版本范围） │
└───────────────────────────────────────────────────────────────────┘
```

目标仓库布局（本地当前先有 `design/`、`docs/`；实现阶段再建其余目录）：

```text
design/visual-review/       # 已批准 HDL 0.1 视觉评审稿与截图（normative tokens）
abi/                        # Hina 编写的 ABI 定义 + 生成的规范 C 头文件
packages/gpu/               # hina_gpu
packages/render/            # hina_render
packages/text/              # hina_text
packages/layout/            # hina_layout
packages/i18n/              # hina_i18n
packages/ui/                # hina_ui、控件、主题、Hina-UI DSL 宏
packages/shaders/           # Hina Shader Library、材质与管线配方（@shader 源码）
platform/{windows,macos,linux,android,ios,web}/
bindings/{c,cpp,rust,swift,kotlin,java,dotnet,node,python,go,dart,web}/
tools/                      # hina-ui bindgen、检查器、构建/发布脚本
tools/glue/{web,android,apple,windows}/  # 用 Hina 编写的平台粘合代码生成器
tools/abi/                  # ABI 定义与规范 C 头生成器
examples/                   # hina-gallery + cross-language conformance apps
tests/                      # golden、语义、跨语言、性能基准
docs/                       # 设计/规范/HIG 清单
```

## 4. 分发形态、C ABI 与多语言绑定

### 4.1 核心产物

由 `hinac` 编译 Hina-UI 核心得到：

- 原生平台：静态库 + 动态库（Windows `.dll/.lib`、macOS `.dylib/.a/.framework`、Linux `.so/.a`、Android `.so`、iOS `.a/.framework`），按目标架构（x86_64 / arm64）。
- Web：`wasm32` 模块 + 由 Hina-UI 生成的 JS 加载器（Canvas/WebGPU/WebGL2/事件/隐藏 input/ARIA 镜像）；由 `bindings/web` 的 TypeScript/JavaScript SDK 包装。
- Hina 语言消费者：直接依赖 Hina-UI 的 Hina 包源码/预编译包，通过 Hina 原生 API 使用；C ABI 是外部语言边界，不是 Hina 内部调用路径。

### 4.2 规范 C ABI 规则（v1）

- **规范头文件**：`abi/` 中的 Hina 接口定义是唯一真源，生成 `hina_ui.h` 与 ABI 元数据；手写头文件禁止。
- **稳定版本**：`HINA_UI_ABI_VERSION`（major/minor）+ 运行时 `hina_ui_abi_query()` 能力查询；同一 major 内只做加法，废弃走标记 + 迁移期；破坏性变更提升 major。
- **类型**：所有公共结构体不透明或带 `size`/`version` 的描述符；跨边界只用 C 固定类型（`uint8_t/32_t/64_t`、`int32_t`、`float`、`double`、指针 + 长度）；枚举用固定宽度整数；字符串为 UTF-8 指针 + 字节长度（不要求 NUL）；数组为指针 + 元素个数。
- **句柄与所有权**：
  - 不透明句柄（App、Window、Node/Signal、Theme、Widget 注册、模型等）；函数名/文档明确 `borrow`、`clone`/retain、`release`/destroy；
  - 创建者拥有，绑定层用显式 `close`/`dispose` + 语言终结器（finalizer）双保险；终结器只做释放，不回调宿主代码；
  - 句柄失效后再次使用返回明确错误，不解引用已释放内存（句柄表/代际 ID）。
- **回调**：`callback(userdata, args...)` + `drop_userdata`；回调默认在 UI 线程调用；绑定层负责把宿主闭包固定在堆上并生成 trampoline，释放时调用 `drop_userdata`；回调触发期间不持有内部锁。
- **错误**：函数返回 `HinaStatus`；错误详情通过出参结构体（消息、错误码、可释放句柄）返回；所有可恢复失败返回错误码，不 panic；panic/abort 绝不跨 FFI 展开。
- **线程**：每个 API 标注线程亲和性（UI 线程/任意线程/渲染线程）；UI 操作默认 UI 线程；跨线程更新用 `post` 到 UI 线程；调试构建检测线程误用。
- **事件循环与嵌入**：
  - 模式一（Owned）：`app_create` → 配置窗口/根视图 → `app_run` 接管事件循环；
  - 模式二（Embedded）：宿主把原生窗口/表面/视图交给 Hina-UI，宿主驱动事件循环并转发生命周期/输入（平台配对见 4.4）；
  - 两种模式共用同一 ABI 与语义；平台数组/回调表通过描述符版本化。
- **热路径效率**：批量更新 API（事务式 `begin/end` 或命令缓冲），避免每属性一次 FFI；句柄/描述符设计使跨语言调用不成为 frame 瓶颈；大量动态数据（列表/文本）支持批量视图模型/虚拟列表接口。
- **ABI 兼容测试**：C ABI 回归套件 + 结构体尺寸/布局断言；每个 SDK 的 conformance app 通过 ABI 黑盒测试。

### 4.3 12 个语言 SDK

所有 SDK 都是薄封装/惯用 API，调用同一个核心；不重写 UI 引擎。包名/registry 标识在实现前检查可用性后锁定。

| # | SDK | 形态 | 目标平台 | 首次交付门禁 |
|---|---|---|---|---|
| 1 | **C** | 规范 C ABI + `hina_ui.h` + 静态/动态库 | 1.0 宿主门禁：Windows/macOS/Linux 桌面（Owned；Windows HWND、macOS NSView 嵌入）；核心库可构建于全部原生目标 | U0（内部）/ U0.5 公开（Linux）；U1 桌面门禁 |
| 2 | **C++** | 头文件 RAII 封装（句柄、回调、可变参数安全包装） | 同 C | U0 / U0.5（Linux）；U1 桌面门禁 |
| 3 | **TypeScript / JavaScript** | `@hina-ui/web`：wasm 核心 + TS 类型 API + 生成的 JS 加载器 | Web（桌面 + 移动浏览器），挂载到 DOM 容器 | U1 |
| 4 | **C# / .NET** | NuGet 包；P/Invoke + 安全句柄/终结器 + idiomatic 包装 | **仅 Windows 为 1.0 门禁**（Owned + 嵌入 Win32 HWND，WinForms/WPF `HwndHost`）；.NET macOS/Linux 与 WinUI 3 为 post-1.0 | U1（Windows Alpha 门禁） |
| 5 | **Swift** | SwiftPM / XCFramework；值类型视图 API + async/await 桥 | macOS（Owned + 嵌入 AppKit/SwiftUI）与 iOS（Owned + 嵌入 UIKit/SwiftUI） | macOS U1；iOS U2 / 1.0 |
| 6 | **Node.js** | Node-API 原生扩展（npm）；桌面 Owned 窗口/事件循环桥 | Windows、macOS、Linux 桌面（Owned）；Electron 嵌入不在 1.0 | U1 |
| 7 | **Kotlin** | JNI 核心 + AAR + 惯用 DSL/协程桥 | **Android（门禁）**：Owned + 嵌入 Activity/View；JVM 桌面 post-1.0 | U2 / 1.0 |
| 8 | **Java** | 与 Kotlin 共享 JNI 核心；一等 Java API/JAR（非仅 Kotlin 兼容层） | **Android（门禁）**：Owned + 嵌入 Activity/View；JVM 桌面 post-1.0 | U2 / 1.0 |
| 9 | **Rust** | crate 封装 C ABI（RAII/所有权友好类型） | Windows、macOS、Linux 桌面（Owned）；移动端嵌入式宿主不在 1.0 门禁 | U2 / 1.0 |
| 10 | **Python** | PyPI wheel（原生扩展/C ABI）；桌面 Owned 窗口 | Windows、macOS、Linux 桌面（Owned）；嵌入 Qt/Tk 等宿主不在 1.0 | U2 / 1.0 |
| 11 | **Go** | Go module + cgo 薄封装 + 预编译原生库/构建脚本 | Windows、macOS、Linux 桌面（Owned） | U2 / 1.0 |
| 12 | **Dart** | Dart FFI 包（`dart:ffi`）；桌面 Owned 窗口 | Windows、macOS、Linux 桌面（Owned）；Flutter 嵌入 post-1.0 | U2 / 1.0 |

补充说明：

- **Java 与 Kotlin 均为一等 SDK**：共享同一 Android JNI C ABI 桥与资源层，但各自拥有独立、惯用的公开 API、示例与门禁测试；两者 1.0 只承诺 Android 宿主（API 24+，同时提供 arm64-v8a 与 armeabi-v7a 的 `.so`/AAR），JVM 桌面宿主不进 1.0。
- **TypeScript/JavaScript 与 Node.js 分开**：前者是浏览器 Web 的 wasm 包（挂载到 DOM 容器）；后者是桌面 Node 进程中的原生扩展（Node-API，Owned 窗口）。Node.js 不是语言内核依赖，Electron 嵌入不在 1.0。
- **C#/.NET** 1.0 只承诺 Windows 桌面（Owned + HWND 嵌入），使用现代 .NET 时最低 **Windows 10 1809+ x64**（现代 .NET 不支持 Win7；Win7 目标由 Hina 原生应用与 C/C++ SDK 覆盖）；WinUI 3 与 .NET macOS/Linux 为 post-1.0。
- **C/C++ SDK** 覆盖完整的 6.4 深度兼容目标底线（Win7 SP1/8.1/10/11 x64、macOS 10.15+ x86_64 / 11+ arm64、glibc ≥ 2.17 Linux、Android API 24+ 双 ABI、iOS 12+）；核心 C ABI 库可构建于全部原生目标，但 1.0 宿主 SDK 门禁仍是 4.5 矩阵的桌面三 OS。
- **其他运行时 SDK 的运行底线**：Node.js、Python、Go、Dart、Rust 的 1.0 门禁下限 = 6.4 核心底线 ∩ 该语言当时受支持 LTS/官方工具链的系统范围（例如 Rust/Go/Node 新版本已放弃 Win7 或更老 macOS，则其 SDK 不承诺这些旧系统；具体版本矩阵 U1 前锁定）。旧系统支持由 Hina 原生应用、C/C++（以及 Swift 对 macOS/iOS、Kotlin/Java 对 Android）覆盖。
- **Swift** 覆盖 macOS 10.15+ x86_64 / 11+ arm64 与 iOS 12+；iOS 12/13 上使用回调式 API，不依赖 Swift Concurrency 运行时（iOS 13+ 才可用）。
- **Dart**：1.0 交付 Dart FFI 桌面 SDK（Owned），运行底线取 Dart 官方支持范围 ∩ 核心底线；Flutter 专用嵌入（Widget/平台视图/引擎接入）为 post-1.0 专题，不在 1.0 门禁。
- **Rust 绑定**仅是给 Rust 应用调用 Hina-UI 的 SDK；Rust 不出现在 Hina 语言、编译器引导（最终）或 Hina-UI 核心中。
- 额外语言/运行时（如 Lua、PHP、Ruby、Deno/Bun、.NET MAUI/Flutter 专用嵌入、JVM 桌面宿主、Electron）不承诺；可基于 C ABI 由社区或后续版本扩展。

### 4.4 绑定能力分层与惯用性

- **Tier A — 通用创作 API（12 个 SDK 都应提供）**：
  - 应用/窗口生命周期、Owned 事件循环（支持的宿主）与 Web 挂载；
  - 内置控件、布局原语、样式/token/主题、状态/信号（或语言惯用状态绑定）、事件与手势回调；
  - 键盘/焦点/IME/无障碍语义自动接入；文件对话框/剪贴板/通知等平台服务；
  - 虚拟列表/批量更新等性能接口；
  - 调试检查器开关与错误诊断。
- **Tier B — 底层扩展**：
  - 自定义 Widget/Layout/RenderObject、材质/着色器、图像导入等高级能力：优先用 Hina 编写为 Hina-UI 扩展包，再通过 ABI 注册给宿主语言；或通过 C ABI 函数指针/原始扩展表接入。
  - 不承诺 12 个 SDK 暴露完全相同的底层内部接口；各 SDK 文档列出支持矩阵；核心一致性只针对 Tier A。
- **惯用封装**：由 `hina-ui bindgen` 从 ABI 定义生成安全 FFI 层，再由各 SDK 手写惯用包装（命名、错误映射、资源生命周期、线程/async 语义）。例如 Swift 值类型视图、Kotlin DSL、C# `IDisposable`/`async`、Python 上下文管理、Go 错误返回、Node Promise 事件、Dart Future；语义必须一致。
- **禁止**：SDK 各自实现布局/渲染/文本逻辑；SDK 绕过 ABI 访问核心内部；为某语言在核心加条件分支。所有平台/语义差异由 Hina-UI 核心与能力查询处理。

### 4.5 1.0 宿主模式与平台门禁矩阵（契约）

定义：

- **Owned**：Hina-UI 创建并拥有顶层窗口/表面与事件循环（`app_run` 模式）。
- **嵌入（Embedded）**：宿主创建并拥有窗口/视图与事件循环，Hina-UI 把内容渲染进给定窗口/视图/表面，通过宿主转发生命周期、输入、焦点、无障碍（`app_attach` 模式）；Web 的等价形态是挂载到 DOM 容器。
- **—**：不在 1.0 门禁（post-1.0 或由其他 SDK 覆盖）。
- **库**：C ABI 核心库可构建于该平台，但没有对应 SDK 的宿主集成门禁。

下表中所有标注的单元都是 **1.0 发布门禁**；标在 U1 的单元在桌面+Web Alpha 时就必须通过，其余在 U2/1.0 通过。未列出的组合一律不承诺。

| SDK | Windows | macOS | Linux | Android | iOS | Web |
|---|---|---|---|---|---|---|
| **C** | Owned + 嵌入 HWND | Owned + 嵌入 NSView | Owned | 库 | 库 | — |
| **C++** | Owned + 嵌入 HWND | Owned + 嵌入 NSView | Owned | 库 | 库 | — |
| **Rust** | Owned | Owned | Owned | — | — | — |
| **Swift** | — | Owned + 嵌入 AppKit/SwiftUI（U1） | — | — | Owned + 嵌入 UIKit/SwiftUI（U2） | — |
| **Kotlin** | — | — | — | Owned + 嵌入 Activity/View（U2） | — | — |
| **Java** | — | — | — | Owned + 嵌入 Activity/View（U2） | — | — |
| **C# / .NET** | Owned + 嵌入 HWND（WinForms/WPF `HwndHost`）（U1） | — | — | — | — | — |
| **Node.js** | Owned（U1） | Owned（U1） | Owned（U1） | — | — | — |
| **Python** | Owned（U2） | Owned（U2） | Owned（U2） | — | — | — |
| **Go** | Owned（U2） | Owned（U2） | Owned（U2） | — | — | — |
| **Dart** | Owned（U2） | Owned（U2） | Owned（U2） | — | — | — |
| **TypeScript / JavaScript** | — | — | — | — | — | 挂载到 DOM 容器，Hina-UI 拥有 canvas/事件/无障碍镜像（U1） |

门禁分布：

- **U1（桌面 + Web Alpha）**：C/C++（Linux 自 U0.5；Windows/macOS Owned + 嵌入 HWND/NSView）、TypeScript/JavaScript（Web）、C#/.NET（Windows Owned + HWND 嵌入）、Swift（macOS Owned + AppKit/SwiftUI 嵌入）、Node.js（三桌面 Owned）。
- **U2（1.0）**：Rust、Python、Go、Dart（三桌面 Owned）；Kotlin、Java（Android Owned + Activity/View 嵌入）；Swift（iOS Owned + UIKit/SwiftUI 嵌入）。
- **嵌入宿主的 1.0 验收样例**：C/C++/C# 的 Win32 HWND（WinForms/WPF `HwndHost` 各一）、C/C++/Swift 的 macOS NSView（AppKit 与 SwiftUI `NSViewRepresentable`）、Swift 的 UIKit 与 SwiftUI `UIViewRepresentable`、Kotlin/Java 的 Android Activity/View。安装包与截图/语义树纳入该 SDK 的 conformance 记录。
- **明确不在 1.0**：Linux 原生嵌入（X11 window id / Wayland foreign surface）、WinUI 3、WPF 非 HWND 的深度集成、Electron、JVM 桌面宿主、C/C++/Rust 移动端宿主、.NET macOS/Linux、Flutter 专用嵌入、Python 宿主 GUI 框架嵌入、任意未列出的宿主框架。它们可在 post-1.0 基于同一 ABI 扩展，不进入 U1/U2 门禁。
- **Android 宿主实现**：Kotlin/Java SDK 通过 JNI 交给 Hina-UI Android 壳（生成的 Activity/View、InputConnection、AccessibilityNodeProvider）；Owned 与嵌入两种模式都经该壳。
- **一致性测试**：每个 SDK 在表中每个门禁单元上运行同一组 Tier A 场景（Gallery、计数器、表单、列表滚动、对话框、主题切换、IME、无障碍冒烟），产出黄金图/语义树/事件日志；与 Hina 原生 app 对比（像素容差 + 语义一致）。嵌入模式另外验证宿主 resize、焦点切换、生命周期与输入转发。

### 4.6 版本、兼容与发布

- Hina-UI 独立版本号（0.x → 1.0）；每个版本声明兼容的 Hina 版本范围、C ABI major/minor、12 个 SDK 包版本。
- SDK 包版本与 Hina-UI 核心同步发布（同版本号）；ABI 破坏只在 major 升级且提供迁移说明。
- 每个 SDK 的发布渠道：C/C++ 源码/头文件 + 归档；npm（web、node）；NuGet；SwiftPM/XCFramework；Maven/AAR/JAR；crates.io；PyPI；Go module（+ 预编译库归档）；pub.dev/Dart 包。具体 registry 与包名在 U0 前确认。
- GPL-3.0-or-later 覆盖核心、ABI 头文件与绑定 SDK；发布包附 LICENSE 与源码可得声明。

## 5. 引擎设计

### 5.1 Hina GPU

- 自有轻量 GPU 抽象：设备、队列、命令编码器、缓冲/纹理、管线、绑定组/描述符、栅栏/时间线、交换链、表面能力查询、帧统计。
- **后端（按深度兼容档）**：
  - Windows：D3D12（Win10 1809+ 主）+ Vulkan 1.0+（备选）+ **D3D11 Feature Level 10_0+（Win7 SP1/8.1 主路径，以及无 D3D12/Vulkan 的 Win10/11 回退）**；
  - macOS：Metal（macOS 10.15+ x86_64 / 11+ arm64）；
  - Linux：Vulkan 1.0+（主，存在时）+ **OpenGL 3.3+（无 Vulkan 的旧系统/旧 GPU 回退）** + CPU 参考；X11 必需、Wayland 存在时优先；
  - Android：GLES 3.0+（必须可用的回退）+ Vulkan 1.0+（API 24+ 设备可用时优先），支持 arm64-v8a 与 armeabi-v7a；
  - iOS：Metal；
  - Web：WebGL2（必须基线）+ WebGPU（渐进增强）。
- 能力探测：纹理格式、渲染目标、stencil、MRT、浮点精度、最大纹理尺寸、外部纹理导入等；按能力选择路径，不按平台名硬编码。
- **兼容档基线能力（所有后端必须支持）**：sRGB/RGBA8 目标、stencil、离屏目标、实例化合批、≥4096 纹理、顶点/片元着色器；基础 Shader Library 只用 SM4.0 / GLSL 3.30 / GLSL ES 3.00 / WebGL2 / Metal / Vulkan 1.0 公共能力。compute、storage texture、MSAA、高级混合等为可选能力；高能力后端可走增强路径，但黄金图基线场景必须跨全部后端一致。D3D11/OpenGL 3.3 路径不承诺高性能预算，只承诺功能与黄金图正确性。
- 资源生命周期绑定 Hina 所有权/线性资源；GPU 错误、设备丢失、表面丢失有确定性报告/恢复，不 UB。

### 5.2 帧、场景与显示列表

- 保留树 + 显示列表：UI 树稳定节点持有布局/样式；绘制阶段生成不可变显示列表；下一帧只重建脏节点。
- 图层缓存：按稳定 key 缓存栅格化结果；滚动优先走图层位移/裁剪重放；属性变化无法重放时标脏。
- 脏区与帧调度：无变化不产帧；空闲零重绘、CPU 近零；输入优先于动画更新；平台帧回调驱动；多窗口/表面；失焦/隐藏时降频或暂停；帧预算统计（布局/编码/光栅/合成/呈现）。
- 合成模型：保留图层（opacity、transform、clip/mask、blend、filter）；按需离屏 + 池化；线性光混合，输出转目标色彩空间。

### 5.3 光栅化

- **CPU 参考光栅器**：确定性扫描线覆盖；实现全部显示列表条目；用于黄金测试、无头 CI、无 GPU 兜底；定义像素语义。
- **GPU fast path（UI 高频图元）**：圆角矩形/边框/圆/线（圆角端点连接）/渐变/圆角阴影/图像/字形 quad；解析覆盖/SDF 抗锯齿；实例化批处理；解析圆角裁剪/遮罩。
- **通用路径**：自有 stencil-and-cover 光栅器（CPU 三角化/扇形化 + 模板缓冲奇偶/非零环绕 + 解析 AA 边缘）；覆盖自交、孔洞、仿射变换；路径网格/覆盖缓存；超大/退化路径回退 CPU 或分块。基线不依赖 compute；compute 仅作后续可选加速。
- **图层效果**：可分离高斯模糊（大半径降采样）、颜色矩阵、遮罩混合、阴影；CPU/GPU 语义一致并纳入黄金图容差。
- **字形**：CPU 参考光栅器生成覆盖 alpha mask（横向子像素分档、灰度 AA、无 LCD 子像素）；GPU 字形 quad 合批；彩色 emoji 用 RGBA 图集/COLR 合成；大字号/高缩放可切路径轮廓直绘（后续）。
- **一致性**：默认字体解析/整形/布局/字形像素都由 Hina 控制；安装相同字体包时跨平台字体与排版一致。

### 5.4 文本引擎（hina_text）

- **字体解析**：TTF/OTF（`glyf` 起步，CFF/CFF2 后续）、`cmap`、`hmtx`/`vmtx`、`kern`、GSUB/GPOS 所需表、名称/轴表（可变字体后续）、TTC；损坏/恶意字体安全拒绝（fuzz）。
- **整形**：自有 OpenType 整形引擎：
  - **Tier A（Alpha 必需）**：拉丁/西里尔/希腊基础、CJK（简中/繁中/日文假名汉字/韩文谚文）；
  - **Tier B（1.0 目标）**：希伯来/阿拉伯（完整 BiDi UAX#9 + 连写）、印度系、泰文、组合标记、竖排（后置）、彩色/可变字体、emoji。
- **阶段边界**：U0/U0.5/U1（Alpha）只承诺 Tier A 文本 + 布局层 RTL 镜像（逻辑属性、对齐、方向性图标镜像），不承诺真实 RTL 文本/编辑；BiDi、阿/希整形与 RTL 编辑在 U2/1.0 门禁。Alpha 发布说明不得宣称完整 RTL。
- **Unicode 算法**：字素簇（UAX#29）、双向（UAX#9）、断行（UAX#14）、规范化（NFC/NFD 按需）；Unicode 数据表作为数据资产；用官方一致性测试数据验证。
- **字体回退/匹配**：按脚本/语言/字重/宽度/样式匹配；locale 感知；应用可内嵌字体包；缺字明确诊断。
- **排版**：行高、基线、字距/词距、对齐、缩进、省略/截断、多行 wrap、内联对象（后续）、选择/命中测试、集群边界、光标亲和性。
- **缓存**：字形动态图集（LRU/货架装箱，键=字体/字号/变体/子像素档）；文本布局按内容/样式/宽度缓存；长文档增量排版后续。
- **编辑/IME**：自有编辑模型（按字素簇/词选择删除、撤销栈、预编辑区、密码安全）；平台 IME 协议见平台层；候选窗定位；选择/光标矩形。

### 5.5 布局引擎（hina_layout）

- 约束模型：`Constraints { min_w, max_w, min_h, max_h }`；子返回尺寸，父决定位置；对齐、基线、内在尺寸；结果只读。
- 容器：`Flex`（row/column、wrap、grow/shrink/basis、gap、对齐）、`Grid`（显式轨道、`fr`、`minmax`、auto、gap、跨格，分阶段）、`Stack/Overlay`、`Block/flow`（后置）；滚动/虚拟列表在 `hina_ui` 基于布局原语实现。
- 增量与缓存：测量按约束/样式/内容版本缓存；脏子树重排；调试模式检测强制同步布局。
- 方向与无障碍：逻辑属性（start/end 优先）、RTL 镜像、基线、文本缩放重测。
- 性能：常见界面布局目标 <1ms（Phase 基线实测后锁定）；10 万项虚拟列表只布局可见区。

### 5.6 运行时与 UI 架构

- **保留树 + 细粒度响应式**：组件树/渲染节点树分离映射；稳定 key 用于热重载/列表重排/状态保留；`Signal[T]`、派生值（惰性、去重）、效果按帧批处理；精确失效，不重建未变子树；卸载自动 dispose 与取消结构化任务。
- **组件模型**：Hina-UI 以 Hina 宏/DSL 提供 `component`、`state`、`view`、`on ... => ...`；props 类型化；slots/children；样式可被父级 theme/override 覆盖；受控/非受控约定统一；虚拟列表 key 稳定、回收复用。
- **事件/手势/焦点**：统一指针（鼠标/触摸/笔）、滚轮/触控板、键盘、IME、焦点、拖放、悬停；平台壳翻译为规范事件；命中测试考虑变换/裁剪/遮罩/z 序；手势（点击/双击/长按/拖动/平移/惯性/捏合/旋转后置）；平台原生滚动曲线由 profile 提供参数，视觉反馈为 Hina 风格；键盘 Tab/方向/焦点环/陷阱/初始焦点/全键盘访问；逻辑命令映射 ⌘/Ctrl；IME 预编辑/候选窗/提交/光标矩形/光标主题。
- **动画**：时间线 + 弹簧/惯性 + 共享元素（后置）；帧时钟；可中断/反向/连续；reduced-motion 时非运动替代（淡入/即时）；尽量走 transform/opacity/图层合成。
- **主题与样式**：设计 token 为类型化结构体/常量；主题=token 值集合（派生/覆盖/合并）；组件外观由 recipe/parts/slots 决定，不写死值；状态显式枚举；profile（Desktop/Touch）+ 用户偏好（Light/Dark/HighContrast、减少动态、文字缩放、强制颜色）在 token 解析层合并；不做按 OS 换肤。
- **控件库**：见第 7 节。

### 5.7 无障碍语义树

- 运行时构建语义树（角色、名称、描述、值、状态、动作、范围、选中、层级、模态、实时区域等），独立于视觉树但共享节点身份；可序列化供无头测试/检查器；是平台桥唯一语义来源。
- 键盘/焦点/读屏动作共用动作接口（`activate`、`set_value`、`scroll_into_view` 等）。
- 平台桥：Windows UIA、macOS/iOS NSAccessibility/UIAccessibility、Linux AT-SPI2（D-Bus）、Android AccessibilityNodeProvider/TalkBack、Web 隐藏 DOM 镜像（ARIA）。全部自研桥接代码，不接 AccessKit。

### 5.8 `hina_i18n`（1.0 一等包，GPL）

- 自研消息目录（类型化 key、可替换内置控件文案）、复数/性别选择规则、数字/日期/时间/货币/单位格式化、locale 解析与回退、Unicode 排序（UCA）。
- 算法自研；CLDR 与 IANA 时区数据作为标准数据资产进入仓库/构建（Unicode License / 公有领域，保留声明，不引入参考实现代码）；平台 locale API 仅读取用户首选语言/地区/时区。
- 不在核心 UI 强制使用；U0.5 Alpha 只要求内置文案可替换钩子；U2 交付完整 `hina_i18n` 并纳入 1.0 门禁。

### 5.9 外部纹理与未来平台视图接缝

- **外部纹理（External Texture，1.0 范围，U2 交付）**：摄像头/视频帧/外部 GPU 渲染结果作为纹理进入场景，支持变换/裁剪/透明度/合成，不承担原生输入/无障碍桥接。按后端能力实现：Metal `IOSurface`/`CVPixelBuffer`、D3D12 共享句柄、Vulkan 外部内存/不透明 FD、Android `AHardwareBuffer`、Web 视频/`ImageBitmap` 纹理；不支持时报告能力缺失，不静默降级。摄像头/媒体捕获本身属于平台能力/应用代码，不在内核。
- **原生平台视图宿主（WebView/原生控件嵌入，post-1.0 / 1.x）**：不进入 1.0 范围。U0/U0.5 合成器只预留接缝（z 序受控的 foreign surface 层/挖洞合成、裁剪/变换、输入路由接口、无障碍子树桥接口、焦点/生命周期协调）；不实现具体平台视图，不提前冻结公共 API。

### 5.10 材质、着色器与管线（与 Hina 编译器的契约）

- **编译归属**：着色器源码是 Hina `@shader` 子集，由 Hina 编译器统一编译并输出（H1：SPIR-V + 反射；H2：MSL / GLSL ES 3.00 / WGSL / HLSL）。Hina-UI **不实现**着色器前端/转译器；除 Windows 构建流程调用 OS 自带 D3DCompiler 把编译器产出的 HLSL 编成 SM5.1 DXBC 外，运行时不会把 MSL/HLSL/WGSL 字符串交给驱动。
- **Hina-UI 负责**：
  - **Hina Shader Library**（`packages/shaders/`，全部为 Hina `@shader` 源码）：图元解析/SDF、圆角裁剪、渐变、阴影、图层合成、可分离模糊、颜色矩阵等内建管线；
  - `Material`/`Shader` 公共 API、绑定组与管线布局、uniform/push constant 打包、管线缓存（内存 + 磁盘；键包含后端/驱动/着色器版本/配置）、后端能力降级、运行时管线创建错误上报；
  - 编译期反射校验：根据 Hina 编译器输出的反射元数据（阶段、入口、绑定组/绑定号、类型、push constant、工作组）在构建/初始化时检查材质与管线描述符，不匹配即失败。
- **后端输出与加载**：Vulkan ← SPIR-V（H1 起）；Metal ← MSL；D3D12 ← HLSL → OS D3DCompiler → SM5.1 DXBC；**D3D11 ← HLSL SM4.0+ → OS D3DCompiler_47 → DXBC**；**OpenGL 3.3 ← GLSL 3.30**；GLES/WebGL2 ← GLSL ES 3.00；WebGPU ← WGSL（其余后端随 H2）。Hina-UI 只使用 Hina 编译器导出的源码/字节码与反射元数据，后端选择由能力探测决定；基础 Shader Library 限制在公共能力集，增强材质按能力探测。驱动拒绝编译时报告确定性错误；仅非视觉关键路径允许按能力降级到 CPU 参考/简化材质，黄金图门禁场景必须使用精确管线。
- **自定义材质（Tier B）**：
  - 第三方以 Hina 包编写 `@shader` 模块与 Hina-UI `Material` 配方，由 `hinac` 编译为 `.hinashader` 预编译包（含各后端产物、反射、版本哈希）；
  - 宿主语言绑定不能直接传 MSL/HLSL/WGSL 源码；C ABI 提供材质注册/加载接口（加载预编译 Hina 着色器包/材质配方），注册后在各 SDK 中以材质句柄使用；
  - 需要新的底层混合/管线状态时，通过 Hina-UI 的受控扩展描述符设置，不开放任意驱动状态。
- **阶段交付**：U0 依赖 H1 的 SPIR-V + 反射与 Hina Shader Library 最小集；U1 依赖 H2 的其余后端输出与跨后端着色器测试；U2 完成外部纹理合成材质、模糊/滤镜与自定义材质预编译包的公开 ABI。

## 6. 平台层、HIG 与验收环境

### 6.1 平台矩阵

| 平台 | GPU 后端 | 窗口/表面/输入 | IME | 无障碍桥 | 打包/入口 |
|---|---|---|---|---|---|
| Windows | D3D12（Win10 1809+ 主）、Vulkan 1.0+（备选）、**D3D11 FL10_0+（Win7 SP1/8.1 主 + 旧 GPU 回退）** | Win32 窗口/消息/指针/触摸/笔/DPI（Win7 仅基础指针/键盘/触控） | TSF | UIA（Win7 用 UIA 3.0 可用子集） | PE（x64）；安装包后置 |
| macOS | Metal | AppKit/NSWindow/NSView/CAMetalLayer；菜单栏 | NSTextInputClient | NSAccessibility | .app / 通用二进制（x86_64 deployment 10.15+，arm64 11+） |
| Linux | Vulkan 1.0+（存在时主）、**OpenGL 3.3+ 回退**、CPU 参考 | **X11 必需** + Wayland（存在时优先，较新合成器）；xdg-shell/XWayland | XIM/IBus；Wayland text-input-v3 在支持环境启用 | AT-SPI2（D-Bus） | ELF；glibc ≥ 2.17 兼容构建 |
| Android | GLES 3.0+（必须回退）、Vulkan 1.0+（可用时主） | NDK + ANativeWindow/Choreographer/InputQueue/生命周期（API 24+） | InputConnection（生成 DEX 胶水） | AccessibilityNodeProvider/TalkBack | APK/AAB；arm64-v8a + armeabi-v7a；清单与入口胶水生成 |
| iOS | Metal | UIKit/UIWindow/CADisplayLink；ObjC runtime FFI（iOS 12+） | UITextInput | UIAccessibility/VoiceOver | IPA/.app（deployment target 12.0）；Apple SDK 签名；入口胶水生成 |
| Web | WebGL2（必须基线）、WebGPU（渐进增强） | `<canvas>` + 指针/键盘/触摸；wasm32 + 生成 JS 加载器 | 隐藏 input/textarea + composition | 隐藏 DOM 语义镜像（ARIA） | 纯静态资源（wasm+加载器+字体），无服务端依赖、无 COOP/COEP 要求；单线程 wasm 基线，线程可选 |

### 6.2 平台壳原则

- 平台壳只做无法自绘的系统交互：窗口/表面、GPU 上下文、事件、IME、无障碍桥、生命周期、剪贴板/拖放/文件对话框/通知/菜单等系统设施；不决定 UI 风格、不绘制内容。
- 默认使用系统原生窗口装饰以符合 HIG/窗口管理预期；自绘客户端标题栏为后续可选项，届时须按平台规则放置窗口控制（macOS 左侧红黄绿、Windows 右侧最小化/最大化/关闭）并保留拖拽/双击/贴靠。
- 系统面板（文件选择、打印、分享、权限弹窗、系统菜单）使用原生 UI。
- 原生文本输入仅作 IME 通道；显示/编辑渲染由 Hina 完成；无障碍树是平台桥唯一语义来源。
- 外部纹理与原生平台视图见 5.9。

### 6.3 生成的平台粘合产物：生成器在 Hina-UI，Hina 不加 JS/DEX 后端

- **生成器归属**：Hina-UI 的 `tools/glue/` 用 Hina 编写生成器（构建期 Hina 程序，由 `hinac` 编译后运行）；Hina 编译器**不新增** JS、Java、DEX 或 Objective-C 源码生成后端，只提供构建期程序运行与打包钩子。所有生成器源码是 Hina。
- **产物与打包**：
  - **Web**：`tools/glue/web` 生成极小的加载器 JS/HTML 片段（创建 canvas / WebGPU / WebGL2 上下文、事件转发、隐藏 input 的 IME、DOM ARIA 镜像），与 wasm 核心一起打包进 TS/JS SDK；纯静态资源、无服务端、无 COOP/COEP 要求。
  - **Android**：`tools/glue/android` 生成 `AndroidManifest.xml` 与最小 Java 入口/InputConnection/无障碍胶水源码（Activity 子类/View 包装等，按平台版本需要生成）；由 Android SDK build-tools（`aapt2`、`javac`、`d8`、`apksigner` 等 OS 打包工具）编译为 DEX 并打包签名。生成物只存在于构建目录，仓库不手写 Java 平台胶水（`bindings/` 中的 Java/Kotlin SDK 是另一回事）。
  - **Apple**：`tools/glue/apple` 生成 `Info.plist`/bundle 元数据与必要的最小入口胶水源码（核心逻辑经 ObjC runtime FFI 直接从 Hina 调用）；Xcode/Apple SDK 完成链接与签名。
  - **Windows**：`tools/glue/windows` 生成资源脚本/应用清单；Windows SDK 工具完成资源编译与链接。
- 生成产物带来源/版本注释，纳入可复现构建校验；不含业务逻辑或 UI 算法。生成器与 Hina-UI 同版本发布。
- **阶段**：U1 前完成 Web 生成器；Android/Apple/Windows 生成器在 U2 前完成；Android 生成器在 U0.5 期间先做 spike（见风险表），避免 U2 关键路径爆炸。

### 6.4 平台底线与参考环境（深度兼容档：已下探到 Win7 / macOS 10.15 / glibc 2.17 / Android 7 / iOS 12 / 最早 WebGL2 浏览器）

| 平台 | 1.0 目标底线（含 GPU 底线） | 参考环境 / 验收说明 |
|---|---|---|
| Windows | **Windows 7 SP1 / 8.1 / 10 1809+ / 11，x86_64**；Win7 SP1/8.1 使用 **D3D11 Feature Level 10_0+（SM4.0+）**；Win10/11 使用 D3D12 FL11_0+ 或 Vulkan 1.0+（D3D11 仍可回退）；XP/Vista/32 位 x86 不在 1.0 | 下限验证：Windows 7 SP1 x64（D3D11，VM/真机）与 Win10 22H2（D3D12/Vulkan/D3D11）；参考：Windows 11 23H2/24H2；真实 GPU（功能可用 WARP，性能预算必须真实 GPU；D3D11/GL 回退只承诺功能/黄金图，不承诺性能预算） |
| macOS | **x86_64：macOS 10.15 Catalina+；arm64：macOS 11 Big Sur+**；Metal；macOS 10.14 及以下不在 1.0 | 下限/参考：Intel Mac（macOS 10.15+）与 Apple Silicon Mac（macOS 11+）真机；黄金图/性能不能只在 CI 虚拟环境采集 |
| Linux | **glibc ≥ 2.17，x86_64**（CentOS/RHEL 7、Ubuntu 16.04+、Debian 8+ 级）；**X11 必需**，Wayland 在较新环境可用时优先（GNOME、KDE Plasma 5.27/6+、wlroots）；图形：Vulkan 1.0+（存在时主）、**OpenGL 3.3+ 回退**、CPU 参考；aarch64 best-effort | 下限验证：CentOS 7/Ubuntu 16.04 级容器/VM + Xvfb + CPU 参考 + OpenGL 3.3（llvmpipe 或旧 GPU）；开发/U0.5：Ubuntu 24.04 + GNOME Wayland/KDE Wayland/X11；Vulkan 1.0+ 或 GL 3.3 硬件用于 GPU/功能验收，帧预算在 2021 级参考硬件上锁定 |
| Android | **Android 7.0+（API 24+），arm64-v8a 与 armeabi-v7a**；GLES 3.0+ 必须回退，Vulkan 1.0+ 可用时主路径；Android 6 及以下、x86 Android、仅 GLES 2.0 设备不在 1.0 | API 24 arm64 与 armv7 模拟器冒烟 + 下限真机（低端 GLES3-only，尽量覆盖 armv7）+ 参考中端机（2021 Snapdragon 778G 级） |
| iOS | **iOS 12+，arm64，Metal**（iPhone 5s / iPad Air 及之后）；iOS 11 及以下不在 1.0 | 下限真机：iPhone 6/5s 级（A8/A7，iOS 12）+ 参考真机 iPhone 12/13 级（A14/A15）；模拟器只做功能冒烟 |
| Web | **Chrome 57+、Edge 79+、Firefox 52+、Safari 15+**（桌面与移动端对应版本）；wasm32 单线程、Wasm 1.0 基线、WebGL2 必须基线、WebGPU 渐进增强；无 WebGL2 浏览器（IE、旧 EdgeHTML、Safari 14 及以下、过旧 Chrome/Firefox）不在 1.0 | 最新两个稳定版跑 WebGPU + WebGL2 两套黄金图；最低基线浏览器（Chrome 57、Edge 79、Firefox 52、Safari 15）跑 WebGL2 功能/黄金图子集；Chrome Android/iOS Safari 对应最低版本冒烟 |

- **SDK 运行环境口径**：上表是 Hina-UI **核心与原生应用（Hina 语言 / C / C++）** 的目标底线。Swift SDK：macOS 10.15+（x86_64）/ 11+（arm64）、iOS 12+（iOS 12/13 上用回调式 API，不使用需要 iOS 13+ 的 Swift Concurrency 运行时）；Kotlin/Java SDK：Android API 24+，arm64-v8a + armeabi-v7a；C#/.NET 使用现代 .NET 时从 Windows 10 1809+（现代 .NET 不支持 Win7；Win7 由 C/C++ SDK 与 Hina 原生应用覆盖）；Node.js、Python、Go、Dart、Rust SDK 的 1.0 门禁下限 = **核心底线 ∩ 该语言当时受支持 LTS/官方工具链的系统范围**，具体版本矩阵在 U1 前锁定。Win7 SP1、macOS 10.15、glibc 2.17 等最老目标至少由 Hina 原生应用和 C/C++ SDK 覆盖。
- **Linux 窗口壳顺序**：U0 先做 X11（便于 Xvfb/headless CI 与真实桌面验证）；Wayland 在 U0.5 Alpha 前补齐（现代合成器）；X11 是旧环境与回退路径，必须始终可用。
- **GPU 底线与预算**：D3D11 FL10_0+ / OpenGL 3.3+ 属于功能兼容路径，只纳入功能/黄金图/正确性门禁，不纳入 60/120fps 性能预算；性能预算只在 D3D12/Vulkan 1.0+/Metal/GLES3.0+（较新硬件）/WebGL2（现代 GPU）/WebGPU 上锁定。GL 3.3 / D3D11 着色器必须限制在公共能力集，增强功能按能力探测。
- **参考设备**：具体 CPU/GPU/手机/Intel Mac/Win7/Win10 型号在 U0.5 锁定预算前固定并写入 `docs/benchmarks/reference-devices.md`；无真机时使用云真机/CI 设备并统一脚本采集。
- **仍不在 1.0**：Windows XP/Vista、32 位 x86 Windows；macOS 10.14 及以下；glibc < 2.17 的发行版；Android 6 及以下、x86 Android、仅 GLES 2.0 的设备；iOS 11 及以下；IE、旧 EdgeHTML、Safari 14 及以下、无 WebGL2 的旧浏览器。继续下探到这一档以下需要新增旧图形后端（D3D9/GL2/GLES2/WebGL1/Canvas）或 32 位 x86 代码生成，作为独立 RFC 决策。

### 6.5 HIG 合规矩阵（约束清单，不是外观模板）

| 平台/范围 | 依据 | 必须满足的规则（示例） |
|---|---|---|
| iOS | Apple HIG + WCAG 2.2 AA | 触控目标 ≥44pt；安全区/圆角屏；Dynamic Type；VoiceOver；减少动态；软键盘 insets；边缘返回手势；无 hover-only |
| Android | Material 3 指南 + WCAG 2.2 AA | 触控目标 ≥48dp；edge-to-edge；TalkBack；返回手势/系统返回；文本缩放；高对比度 |
| Windows | Fluent 2 / Windows 11 HIG + WCAG 2.2 AA | 标题栏按钮在右；键盘/助记键完整；UIA；高对比度；触摸 ≥40epx（触控 profile 48）；DPI 缩放；贴靠行为 |
| macOS | Apple HIG (macOS) + WCAG 2.2 AA | 窗口按钮在左；应用菜单栏；⌘ 快捷键；全键盘访问；NSAccessibility；触控板滚动/惯性；原生面板 |
| Linux | GNOME HIG（主）+ freedesktop/Wayland 约定 + WCAG 2.2 AA | AT-SPI；XDG 门户文件选择；键盘导航；尊重系统字体/主题偏好（仅偏好）；窗口管理行为 |
| Web | WCAG 2.2 AA + WAI-ARIA + 浏览器约定 | 200% 缩放不丢内容/功能；完整键盘；焦点可见；ARIA 角色/名称/状态；文本替代；无自动播放；reduced-motion；触摸/指针混合 |
| 全局 | WCAG 2.2 AA、平台无障碍 API | 文本对比 ≥4.5:1（大文本 3:1）；非文本关键元素 ≥3:1；焦点可见；不只靠颜色；读屏可操作；错误可识别 |
| 本地化（1.0） | CLDR/IANA + `hina_i18n` + WCAG 语言要求 | Alpha：组件文案可替换、布局 RTL 镜像（仅 Tier A 文本）；1.0：消息、复数/性别、数字/日期/货币格式化、排序、真实 BiDi/RTL 文本与编辑（随 U2 Tier B） |

- **RTL/BiDi 阶段口径**：Alpha 只支持布局镜像与方向性图标镜像（Tier A 文本），发布说明不得宣称完整 RTL/BiDi；真实 RTL 排版/整形/编辑是 U2/1.0 门禁。
- **统一与差异**：颜色角色、字体家族与比例、圆角、描边、图标、控件形态、状态反馈、动效语言跨端一致；触控尺寸、密度、窗口约定、快捷键、滚动/手势物理、系统面板按 profile 适配。
- **验证**：每平台 HIG 检查表；1x/1.5x/2x 黄金截图；真实读屏（VoiceOver、TalkBack、Narrator/NVDA、Orca）手工验收；自动对比度测试。

## 7. Hina Design Language 0.1（已批准并冻结）

### 7.1 状态与规范来源

- **2026-12-31 所有者确认视觉方向通过**，冻结为 HDL 0.1。
- 规范真源：`design/visual-review/index.html`、`assets/css/review.css` 与 `screenshots/`（本仓库 `design/visual-review/`）。
- 本节的 token 表是规范摘要；若与 `review.css` 的精确变量不一致，以 `review.css` 为准并在同步时修正。
- 之前的草案值（Inter 字体、canvas `#F6F7F9`、accent `#2F5BEA`、晴空/樱时/夜练主题等）全部作废。

### 7.2 原则与禁止项

**原则**：清晰先于装饰；平面而有序；克制用色（单一钴蓝）；一致几何（4/8pt、4/8/12 圆角）；有目的的动效；无障碍内置。

**禁止**：二次元角色/插画/吉祥物、樱粉/天空渐变/粉蓝少女风、HinaChono 个人站任何配色或版式、装饰性插画、玻璃拟态、霓虹发光、默认渐变、默认卡片阴影、彩虹状态色、无意义循环动效、只靠颜色表达状态。

### 7.3 颜色 token（已批准基线）

| Token | Light | Dark | High Contrast |
|---|---|---|---|
| `canvas` | `#F4F5F2` | `#0E1013` | `#050505` |
| `surface` | `#FFFFFF` | `#15181C` | `#111214` |
| `surface.raised` | `#FFFFFF` | `#1B2026` | `#1A1C20` |
| `surface.muted` | `#EBEEE9` | `#1E2329` | `#202327` |
| `ink` | `#101317` | `#F1F3F5` | `#FFFFFF` |
| `text.muted` | `#5C6470` | `#9BA4AF` | `#D9DEE5` |
| `outline` | `#E1E4DF` | `#272C33` | `#6F7680` |
| `outline.strong` | `#C7CDC5` | `#3A424C` | `#B5BDC7` |
| `accent` | `#2E54D9` | `#7FA3FF` | `#8FC1FF` |
| `accent.hover` | `#2445BC` | `#9DBBFF` | `#B7D5FF` |
| `accent.pressed` | `#1D39A0` | `#6B90EE` | `#7FB2F5` |
| `onAccent` | `#FFFFFF` | `#0B0E12` | `#050505` |
| `accent.wash` | `#E9EDFB` | `#1A2740` | `#12243E` |
| `focus.ring` | `#2E54D9` | `#7FA3FF` | `#FFE04A` |
| `success` / wash | `#1D7A52` / `#E7F2EC` | `#7AD3A4` / `#13271E` | `#86EBB8` / `#0E2B1F` |
| `warning` / wash | `#8A5000` / `#FAF0DC` | `#F0C16D` / `#2B2112` | `#FFD166` / `#33270D` |
| `danger` / wash | `#C43225` / `#FAE9E7` | `#FF9E93` / `#2D1817` | `#FFA69C` / `#351818` |
| `state.hover` / `pressed` | ink 6% / 10% | ink 6% / 10% | white 12% / 18% |
| `row.selected` | `#F0F3FB` | `#192336` | `#13253F` |
| `tooltip` bg / ink | `#101317` / `#FFFFFF` | `#F1F3F5` / `#0E1013` | `#FFFFFF` / `#050505` |

- 对比度已按预览校验：正文 ≥4.5:1（如 accent `#2E54D9` on white 6.2，muted `#5C6470` on white 5.98），非文本关键元素 ≥3:1；实现阶段以自动对比度测试复核所有组合。
- 状态：hover 用 6% 内容色平面状态层；pressed 10%；selected 用 accent 低透明表面或 2px 指示条；disabled 文本 38% 不透明度（必须可辨认）；焦点为 2px 环 + 2px 偏移、相邻背景 ≥3:1；High Contrast 的 focus ring 使用 `#FFE04A` 并保持 2px 以上。
- 语义色只表达状态；accent 只用于主操作、当前选中、进度/焦点、链接与品牌点。
- 不默认使用渐变；数据可视化/明确品牌需求下的自定义渐变不属于默认主题。

### 7.4 字体与类型

- 默认拉丁/数字：**Geist**（可变，300–800，实际使用 400/500/600；OFL）。
- 中文：**Noto Sans SC**（可变，400–700，实际使用 400/500/600；OFL）；另备 Noto Sans TC/JP/KR 区域字体包（同 OFL）。核心包内置拉丁字体 + 中文预览所需字形包策略按 Phase 实现细化；零配置默认中文使用 Noto Sans SC 字体包，无包时回退系统字体并提示。
- 字体资产属设计系统包；保留 OFL 版权声明，不修改保留字体名；不自研字库设计。
- 字重只用 400 / 500 / 600；不默认使用 700+。

| Token | 字号 / 行高 | 字重 | 用途 |
|---|---|---|---|
| `type.display` | 32 / 40 | 600 | 页面主标题、大数字 |
| `type.title` | 24 / 32 | 600 | 区块标题 |
| `type.heading` | 20 / 28 | 600 | 卡片/对话框标题 |
| `type.bodyLarge` | 16 / 24 | 400 | 正文（触控默认）、阅读 |
| `type.body` | 14 / 22 | 400 | 默认正文（桌面） |
| `type.label` | 14 / 20 | 500 | 按钮、标签、表头 |
| `type.caption` | 12 / 16 | 400 | 辅助说明、元数据 |
| `type.mono` | 13 / 20 | 400 | Geist Mono / 等宽数据、代码（后定） |

- 数据场景启用等宽数字（tabular numerals）；支持系统文字缩放并重新换行/截断；最小可读字号不低于 11。

### 7.5 空间、形状、描边、阴影、图标、目标

- 间距 4pt 栅格：`space.0=0`、`.1=4`、`.2=8`、`.3=12`、`.4=16`、`.5=24`、`.6=32`、`.7=48`、`.8=64`。
- 圆角：`none=0`、`sm=4`（小控件/标签）、`md=8`（按钮/输入/卡片/菜单）、`lg=12`（对话框/面板/手机预览容器）、`full=999`（头像/开关轨道/胶囊标签）。不用 16+ 大圆角（除设备外框）。
- 描边：1 逻辑像素细线（物理像素对齐），强调/焦点 2px；结构线用 `outline`，控件边界用 `outline.strong`。
- 阴影只用于浮层：
  - `elevation.0`：无阴影，靠描边/表面层级；
  - `elevation.1`：`0 2px 8px rgba(16,24,40,0.08)` + `0 1px 2px rgba(16,24,40,0.04)`（暗色用黑色等价阴影），配 1px outline；
  - `elevation.2`：`0 12px 32px rgba(16,24,40,0.16)` + `0 2px 6px rgba(16,24,40,0.06)`，配 1px outline；
  - 展示用容器阴影（预览中 app frame）不属于通用控件默认；High Contrast 以 outline/描边替代重阴影。
- 图标：24×24 网格，描边 1.75px，圆角端点/连接；尺寸 16/20/24；原创线性图标集（GPL-3.0-or-later）；方向性图标 RTL 镜像。预览中已有 16 个种子图标（home、folder、file、message、calendar、search、plus、filter、bell、sliders、check、clock、upload、more、layers、grid；另有信息、关闭等），1.0 扩充为完整集。
- 目标尺寸：桌面控件高 `sm=28`、`md=32`、`lg=36`；触控最小命中 `44pt`（iOS）/`48dp`（Android），视觉控件可更小但命中区不得小于最小值；相邻目标间距 ≥8。
- 密度：默认 comfortable；桌面可选 compact（组件高度 -4 等），触控 profile 不缩小命中区。

### 7.6 动效

| Token | 时长 | 曲线 | 用途 |
|---|---|---|---|
| `motion.instant` | 0ms / 1ms | — | reduced-motion 替代 |
| `motion.fast` | 100ms | standard | hover/pressed/focus、开关/滑杆 |
| `motion.normal` | 160ms | standard | 淡入淡出、小型展开、tabs、Toast |
| `motion.slow` | 240ms | standard/decelerate | 对话框、面板、页面过渡 |
| `motion.large` | 320ms | decelerate | 全屏/共享元素（后置） |

- `standard` = `cubic-bezier(0.2, 0, 0, 1)`；进入 decelerate、退出 accelerate；直接操纵（拖动/滑动/惯性）用弹簧/速度物理，可中断。
- 交互态只动 GPU 属性（transform/opacity）优先；不默认无限循环动画；读取系统 reduced-motion，设置 1–100ms 内即时/淡入替代。

### 7.7 控件清单

- **0.1/0.2 Alpha（预览已冻结的形态，约 18+ 项）**：Button（primary/secondary/ghost/danger/disabled/small）、IconButton（outline/ghost/touch/tiny/static）、Text、TextField、TextArea、SearchField、Checkbox、Radio、Switch、Slider、Segmented、Select、Tabs、ListItem/List、Card（平面）、Divider、Badge（accent/warning/danger/success/neutral）、Tooltip（反色气泡）、Menu（elevation.1）、Dialog（elevation.2 + 遮罩 + 焦点陷阱）、Banner（左侧 2px accent 条 + 关闭）、Toast、Progress bar、Ring（SVG/弧段）、Avatar（首字母/无照片）、Skeleton、Empty/Error state、ScrollBar、Scaffold/WindowLayout、手机底部导航。
- 每个控件默认具备：完整状态样式、键盘操作、焦点行为、语义角色/名称/值/动作、文本缩放、高对比度、布局 RTL 镜像（Alpha；真实 RTL 文本从 U2 起）、黄金图。
- 触控 profile 为 Select/Tabs/Menu 提供 bottom sheet/大目标变体；视觉 token 相同。数据展示遵守预览：平台不使用照片头像，使用首字母圆形；不堆叠相同阴影卡片。
- 示例内容可沿用预览中的「Mesa 项目工作台」或等价产品场景用于演示与黄金图（不限制用户应用内容）。

### 7.8 验收与变更门禁

- 自动对比度测试（文本/非文本/焦点）全部通过；黄金图覆盖 Light/Dark/HighContrast × Desktop/Touch × 1x/1.5x/2x × LTR/RTL 布局镜像（Alpha）代表组合；真实 RTL 文本黄金图从 U2 起纳入。
- 每平台 HIG 检查表 + 真实读屏手工清单通过；视觉评审检查：无渐变/玻璃/动漫/个人站配色等禁止项。
- 任何 token/组件视觉调整先更新 `design/visual-review/` HTML 评审稿并通过所有者确认；预览稿与实现黄金图不一致时阻断合并。

## 8. 安全与许可证

- 仓库根 `LICENSE` 放 GPLv3 文本；源文件 SPDX 头或 `REUSE.toml`：`GPL-3.0-or-later`；覆盖所有核心包、ABI/头文件、平台壳、绑定 SDK、示例、字体（OFL 另附声明）、CLDR/IANA 数据（Unicode License/公有领域）。
- 贡献：DCO sign-off，入站=出站；不要求 CLA；不提供 GPL 链接例外；应用分发者自行确保合规。
- 安全工程：GPU/平台 FFI 的 `unsafe` 审计清单；句柄代际校验；驱动/设备/表面丢失可恢复；解析器（字体、图像、ABI 描述符）不可信输入 fuzz；能力清单与平台权限双重声明；可复现构建与依赖许可证扫描。

## 9. 路线图与验收

Hina-UI 按 U 阶段推进，依赖 Hina 的 H 阶段（见语言设计文档）；不锁日历，按门禁交付。

| 阶段 | 依赖（Hina） | 内容 | 退出/发布 |
|---|---|---|---|
| **U0 图形与 UI 垂直切片** | H1（自举编译器 + C ABI 导出 + **着色器前端/IR/SPIR-V + 反射** + Linux x86_64 宿主 glibc 2.17+ + 基础 std） | Hina 编写的 `hina_gpu`（Vulkan 1.0+ + CPU 参考）、`hina_render`（显示列表、图元 fast path、stencil-and-cover 路径、图层、CPU 光栅器、合成器预留 foreign surface 接缝）、Hina Shader Library 最小集（`@shader` → SPIR-V + 反射校验）、`hina_layout` 基础、`hina_text` Tier A 基础（拉丁+CJK）、基础运行时、Hina-UI 宏/DSL 最小原型、X11 窗口壳/输入（Xvfb 可测）；`abi/` 规范 + C 头生成 + C/C++ SDK 初始版；headless 黄金图与性能基线脚本 | Linux X11 真实窗口/无头示例可画并响应输入；CPU 黄金图无 GPU 环境通过；Hina Shader Library 的 SPIR-V 在 Vulkan 上创建管线并通过反射校验；C/C++ 经 C ABI 调通；首版性能基线（帧预算需 Vulkan 1.0+ 硬件，缺硬件时功能门禁先行、预算锁定前补齐）；U0.5 前在 CentOS 7 / Ubuntu 16.04 级（glibc 2.17）环境做一次下限构建与 CPU 参考黄金图验证 |
| **U0.5 Linux Alpha（Hina-UI 0.1-alpha）** | H1 + H2 的 Linux 相关部分（宿主下限、**GLSL 3.30/GL 3.3 着色器输出**） | 完整运行时/信号/事件/焦点/IME 基础、0.1 控件清单、Light/Dark/HighContrast 主题（严格按已批准 HDL 0.1）、设计 token 包、检查器与热重载初始版、文档站与 `hina-gallery`、Linux HIG 检查表、组件文案可替换钩子；**OpenGL 3.3+ 回退后端**（旧 GPU/无 Vulkan 环境）并接入 Hina Shader Library 的 GLSL 3.30 输出；**Wayland 补齐**（较新环境 GNOME、KDE Plasma 5.27/6+、wlroots），X11 始终可用；RTL 仅布局镜像；C/C++ SDK 公开；**Android 粘合生成器 spike**（验证生成 Manifest + Java 入口胶水 → Android SDK 工具 → API 24 真机窗口/IME 的最小链路，不交付）；Android armv7 可行性验证 | Linux 桌面 Alpha（源码+二进制）；Wayland（GNOME Wayland、KDE Wayland 至少各一）与 X11 双通过；glibc 2.17 下限环境通过 CPU 参考与 OpenGL 3.3 两套黄金图；预览黄金图与实现黄金图一致（容许差）；对比度/HIG/键盘/语义树验证；基准达锁定预算；Android 生成器 spike 与 armv7 可行性结论记录 |
| **U1 桌面 + Web Alpha（Hina-UI 0.2-alpha）** | H2（全目标代码生成、**Windows 10 1809+ x64 与 macOS 11+ arm64/x86_64 原生工具链**、**MSL / HLSL SM5.1 / D3D11 HLSL SM4.0+ / GLSL 3.30 / GLSL ES 3.00 / WGSL 着色器后端输出**、GL3.3 后端已在 U0.5） | **Windows 7 SP1/8.1 x64（D3D11 FL10_0+ 主路径）与 Windows 10 1809+/11（D3D12/Vulkan，D3D11 回退）**：Win32/UIA/TSF；**macOS 10.15+ x86_64（Intel）与 11+ arm64（Apple Silicon）**：Metal/NSAccessibility/NSTextInputClient/AppKit；Web（WebGPU/WebGL2、wasm32、`tools/glue/web` 生成 JS 加载器、隐藏 DOM ARIA 镜像、IME）后端与平台壳；Hina Shader Library 完成 D3D11/D3D12/Metal/GL3.3/GLES/WebGL2/WebGPU 输出接入；按 4.5 矩阵交付 U1 单元：C/C++（三桌面 Owned + Windows HWND/macOS NSView 嵌入；Linux 沿用 U0.5；C/C++ 覆盖完整核心底线含 Win7 SP1 与 macOS 10.15）、TypeScript/JavaScript（Web）、C#/.NET（Windows 10 1809+ Owned + HWND 嵌入）、Swift（macOS 10.15+ x86_64 / 11+ arm64 Owned + AppKit/SwiftUI 嵌入）、Node.js（三桌面 Owned，按 Node LTS 支持系统范围）；热重载延伸 | 同一 `hina-gallery` 在三桌面 + Web 运行；4.5 矩阵全部 U1 单元（含嵌入样例）conformance 通过；基础黄金图跨后端（含 D3D11/GL3.3 兼容路径）一致；**Windows 7 SP1 x64（D3D11）、Win10 22H2、Win11；macOS 10.15 Intel 与 11+ arm64/Intel 均已验证**；Web 在最低基线（Chrome 57、Edge 79、Firefox 52、Safari 15）与最新稳定版通过纯静态、无 COOP/COEP、单线程 wasm 下的 WebGL2 黄金图子集（最新版另跑 WebGPU 全量）；各平台 HIG 检查表 + 读屏冒烟；Windows/macOS 双架构原生工具链可由发布种子重建 |
| **U2 移动端 + 1.0** | H2（含 **armv7 后端**、Android 双 ABI）+ H3 并行 | **Android 7.0+（API 24+），arm64-v8a + armeabi-v7a**（GLES 3.0+ 必须回退 / Vulkan 1.0+ 可用时优先、`tools/glue/android` 生成 Manifest/Java 入口胶水 → Android SDK 工具编译 DEX/打包、IME/a11y；Kotlin/Java Android Owned + Activity/View 嵌入，AAR 含双 ABI）；**iOS 12+ arm64**（Metal、UIKit/ObjC runtime、UITextInput、UIAccessibility、`tools/glue/apple` 生成 bundle 元数据；Swift iOS Owned + UIKit/SwiftUI 嵌入，iOS 12/13 回调式 API）；Rust/Python/Go/Dart 三桌面 Owned SDK（按 6.4 运行时口径）；`hina_i18n` 1.0 包；**Tier B 文字**（希伯来/阿拉伯整形、完整 BiDi、RTL 编辑、印度系/泰文、组合标记、彩色 emoji）；外部纹理导入与预编译自定义材质 ABI；模糊/滤镜打磨；完整原创图标集；稳定规范 1.0 与发布包 | **4.5 矩阵中全部 1.0 门禁单元通过（六端 + 12 SDK，按 6.4 SDK 运行环境口径）**；Android API 24 下限机/模拟器（arm64 与 armv7，覆盖 GLES3-only 低端机）+ 参考机；iOS 12/13 下限真机（iPhone 5s/6 级）与参考真机；读屏验收；`hina_i18n` 数据驱动一致性测试；Tier B 一致性测试与真实 RTL 黄金图；外部纹理/自定义材质在支持后端可用并报告缺失；1.0 冻结评审；发布 Hina-UI 1.0 |
| **Post-1.0 / 1.x** | — | 原生平台视图/WebView 宿主、Flutter 专用嵌入、自研链接器（属 Hina）、更多语言 SDK/嵌入框架、自绘标题栏等 | 另行规划与 RFC |

### 9.1 量化验收与测量

Phase U0 采集基线、U0.5 锁定数字预算；参考设备按 6.4 在 U0.5 前固定。

- **包体/内存**：空窗口 C ABI 核心库体积、wasm 核心压缩体积、空窗口常驻 RSS；滚动/手势峰值 RSS；各 SDK 打包增量单列。
- **启动/帧时间**：冷启动到首帧；120Hz 滚动/动画 p95 帧时间（参考设备 8.3ms 目标，U0.5 实测锁定）；空闲零重绘、CPU 近 0。
- **布局/文本**：常见页面布局、段落整形/换行、10 万项虚拟列表滚动；Tier B 整形耗时单列。
- **一致性**：CPU/GPU 与各后端的黄金图容差通过率 100%；12 SDK Tier A conformance 场景通过率 100%；HIG 检查表/读屏验收/自动对比度 100%。
- **ABI/绑定**：C ABI 兼容回归通过；各 SDK 版本兼容矩阵；内存泄漏/句柄误用负例通过。
- **语言侧**：Hina-UI 真实使用反馈驱动 Hina 编译器 bug 修复与 RFC。

## 10. 风险与缓解

| 风险 | 说明 | 缓解 |
|---|---|---|
| 范围极大 | 12 SDK + 自研 GPU/文本/布局/UI + 六端 + 移动壳 | U0→U0.5→U1→U2 门禁；SDK 按阶段加入；每个 SDK 复用 ABI 生成与 conformance；不锁日历 |
| 绑定矩阵爆炸 | 12 个 SDK 的构建、打包、平台差异、长期维护 | 稳定 C ABI + `hina-ui bindgen` 代码生成 + 薄惯用层；Tier A 一致性统一测试；Tier B 有支持矩阵；不承诺所有内部接口跨语言一致 |
| ABI 漂移/破坏 | 多语言发布节奏不同步导致兼容问题 | ABI major/minor + 能力查询 + 兼容回归；核心与 SDK 同版本发布；大小/版本描述符 |
| 宿主嵌入/事件循环差异 | Swift/C#/Node/Android 等嵌入宿主框架复杂 | 先 Owned 模式；Embedded 按平台配对逐项验收；U1 前做宿主 spike；不承诺任意框架零成本 |
| 旧平台兼容成本 | 深度档目标横跨 Win7 SP1/8.1、macOS 10.15 Intel、glibc 2.17、Android 7 双 ABI、iOS 12、Chrome 57/Edge 79/Firefox 52；旧系统/旧 SDK 环境获取困难，测试矩阵显著扩大 | 目标底线与宿主底线分离；旧系统用 VM/容器/云真机/最低版本浏览器验证；明确 GPU/系统底线（D3D11 FL10_0/GL3.3/GLES3.0）；WinXP/Vista、32 位 x86、Android 6-/GLES2、iOS 11-、无 WebGL2 浏览器不进 1.0，继续下探另立 RFC |
| 旧图形后端（D3D11 / OpenGL 3.3） | 为 Win7/8.1 与旧 Linux GPU 增加 D3D11 FL10_0+ 与 OpenGL 3.3 回退，着色器需限在 SM4.0/GLSL 3.30 公共能力集 | Hina 编译器 H2 输出 HLSL SM4.0+ 与 GLSL 3.30；Hina-UI 在 U0.5/U1 交付后端与能力探测；只进功能/黄金图门禁、不进性能预算；增强效果按能力回退 |
| armv7 与 iOS 12 旧工具链 | armeabi-v7a 需要 armv7 代码生成/双 ABI AAR；iOS 12 需可用 Apple SDK 与回调式 Swift API | armv7 后端在 H2 交付、U2 验证 API 24 armv7；iOS 12 下限用 iPhone 5s/6 级真机与对应 Xcode/SDK，iOS 12/13 不依赖 Swift Concurrency 运行时 |
| 粘合生成器与 OS 打包 | Web JS 加载器、Android 清单/Java 入口胶水、Apple/Windows 元数据是 U1/U2 关键路径；生成器需与 OS SDK 工具链衔接 | 生成器全部用 Hina 写在 Hina-UI `tools/glue/`；Hina 编译器不加 JS/DEX 后端；OS SDK 工具负责编译/签名；U0.5 先做 Android 生成器 spike；产物入可复现构建与真机门禁 |
| 着色器管线跨端 | Hina 编译器六后端输出、反射与 Hina-UI 管线布局必须一致；D3D12 依赖 DXBC 路径 | H1 先 SPIR-V+反射；H2 补 MSL/GLSL ES/WGSL/HLSL 跨后端测试；D3D12 经 OS D3DCompiler（SM5.1 DXBC）过渡；Hina-UI 用反射在构建/初始化时校验管线，黄金图场景强制精确管线 |
| GPU 后端碎片化 | 驱动差异、移动 GPU 差异、WebGL2 无 compute | 基线能力集统一；CPU 参考 + 黄金图容差；后端专属测试；不做 compute 依赖 |
| 文本与 i18n 挤压 U2 | Tier B 整形/BiDi + `hina_i18n` + 移动端同期，工作量大 | 独立子计划与数据驱动测试；Alpha 明确只做 Tier A + 布局镜像；非核心 locale 可在 1.0 后补全；不阻塞 Alpha |
| 视觉漂移 | 实现逐渐偏离已批准视觉稿 | 评审稿 HTML 为规范基线；对比度/黄金图/HIG/视觉评审门禁；任何视觉改动先改稿并经所有者确认 |
| GPL + iOS App Store | GPLv3 与 App Store 条款可能冲突（DRM/安装限制） | 技术目标不变；README 提示法律风险；无链接例外；分发者自行评估；所有者可后续决定调整（当前不做） |
| 本地化/字体资产许可 | OFL 保留名、CLDR/时区数据声明 | CI 许可清单/声明文件；字体不改保留名；数据仅作数据资产 |
| 性能 vs 安全 | 边界/溢出/借用安全、跨 FFI 批量调用开销 | 检查证明/消除；ABI 批处理与事务式更新；基准门禁 |
| 单一所有者/长期维护 | 个人项目周期以年计 | 阶段可运行产物；ABI/规范先行便于未来贡献；不锁日历 |

## 11. 待确认项与留给构建者的空间

### 11.1 已由所有者确认的事项（2026-12-31 按默认确认）

以下默认口径已生效；后续如要变更，按 RFC/设计变更流程处理：

1. **许可证版本**：`GPL-3.0-or-later`（已确认）。
2. **自研边界**：已确认允许 OS FFI 薄绑定、Unicode/OpenType/CLDR/IANA 标准数据、OFL 字体，以及 Hina-UI 以 Hina 编写的生成器在构建期生成的平台最小粘合产物（Web JS 加载器/DOM 镜像、Android 清单与 Java 入口胶水、Apple/Windows 元数据）并由 OS SDK 打包工具编译/签名。
3. **引导宿主与种子**：已确认 C++20 作为临时 Stage 0 宿主（仅 x86_64 Linux，GPL-3.0-or-later，最终移除）并发布可复现构建的预编译种子。
4. **平台底线与测试设备**：已确认采用 6.4 深度兼容档（目标与宿主底线、6.4 SDK 运行环境口径）；具体设备清单在 U0.5 前登记，不可用真机时允许云真机/CI 采集数据。Win XP/Vista/32 位 x86、Android 6 及以下/GLES2-only、iOS 11 及以下、无 WebGL2 浏览器不在 1.0，继续下探需 RFC。
5. **1.0 范围口径**：已确认——Alpha 只做布局 RTL 镜像（真实 RTL/BiDi 在 1.0）；1.0 只做外部纹理导入，不做原生控件/WebView 宿主（post-1.0）；`hina_i18n` 作为 1.0 一等包；12 SDK 与全部宿主门禁以 4.5 矩阵为准（U1 先交 6 个 SDK：C/C++ 桌面含嵌入、TS/JS Web、C# Windows 含 HWND 嵌入、Swift macOS 含嵌入、Node.js 三桌面 Owned；U2 交齐 Kotlin/Java Android、Swift iOS、Rust/Python/Go/Dart 三桌面 Owned）。

### 11.2 本轮评审后已决定的技术口径（calls，除非所有者推翻）

- **两仓库拆分**：Hina 语言/编译器/std/工具链在 `HinaChono/Hina`；Hina-UI 全部核心与绑定在 `HinaChono/Hina-UI`；依赖单向。
- **UI DSL 归属**：`component/state/view` 等由 Hina-UI 以宏/DSL 实现，不是 Hina 编译器关键字。
- **视觉冻结**：2026-12-31 所有者确认 HTML 视觉稿通过；`Geist + Noto Sans SC`、`canvas #F4F5F2`、`accent #2E54D9`、Light/Dark/Contrast token 表为 HDL 0.1 基线；后续视觉改动先改 HTML 稿并确认。
- **多语言实现口径**：Hina 核心编译原生库/wasm + 稳定 C ABI + 12 个惯用薄绑定；不转译引擎源码、不在 SDK 重写引擎；Tier A 一致性、Tier B 支持矩阵。
- **12 SDK 清单与阶段**：C、C++、Rust、Swift、Kotlin、Java、C#/.NET、TypeScript/JavaScript（Web）、Node.js、Python、Go、Dart；U1 交付 6 个 SDK：C/C++（三桌面 Owned + Windows HWND/macOS NSView 嵌入）、TS/JS（Web）、C#（Windows Owned + HWND 嵌入）、Swift（macOS Owned + AppKit/SwiftUI 嵌入）、Node.js（三桌面 Owned）；U2 交齐：Kotlin/Java（Android Owned + Activity/View 嵌入）、Swift（iOS Owned + UIKit/SwiftUI 嵌入）、Rust/Python/Go/Dart（三桌面 Owned）。
- **1.0 宿主门禁以 4.5 矩阵为唯一契约**：只有矩阵中标注的单元进入 1.0；C#/.NET 仅 Windows（现代 .NET 下限 Win10 1809+）；Kotlin/Java 仅 Android（API 24+，arm64-v8a + armeabi-v7a；JVM 桌面不进 1.0）；C/C++ SDK 覆盖完整核心底线（Win7 SP1、macOS 10.15+/11+、glibc 2.17+、Android 双 ABI、iOS 12+），但宿主门禁单元仍是矩阵中的桌面三 OS；Rust/Python/Go/Dart 仅三桌面 Owned，且下限 = 核心底线 ∩ 语言官方 LTS/工具链支持范围；Node.js 三桌面 Owned（Node LTS 支持范围）；TS/JS 仅 Web；Swift 覆盖 macOS 10.15+ x86_64 / 11+ arm64 与 iOS 12+；Linux 原生嵌入、WinUI 3、Electron、JVM 桌面、Flutter 嵌入等明确 post-1.0。
- **着色器契约**：Hina 编译器拥有 `@shader` 子集与 Hina Shader IR，输出 SPIR-V（H1）及 MSL / HLSL SM5.1 / D3D11 HLSL SM4.0+ / GLSL 3.30（OpenGL 3.3）/ GLSL ES 3.00 / WGSL（H2，D3D12 与 D3D11 经 OS D3DCompiler 生成 DXBC）；Hina-UI 不写着色器编译器，只负责 Hina Shader Library、材质/管线布局、反射校验、管线缓存；第三方自定义着色器用 Hina 编写并编译为预编译包，宿主绑定通过 ABI 加载，不接收 MSL/HLSL/WGSL 源码字符串。基础 Shader Library 限于各后端公共能力集。
- **平台粘合生成器归属**：Hina-UI 以 Hina 在 `tools/glue/` 编写生成器（Web/Android/Apple/Windows），构建期由 Hina 工具链运行；Hina 编译器不新增 JS/Java/DEX/ObjC 后端；Android 生成的 Java 入口胶水由 Android SDK build-tools 编译为 DEX 并签名（APK 同时含 arm64-v8a 与 armeabi-v7a 原生库）；U0.5 做 Android 生成器 spike，targetSdk/minSdk 按 API 24 底线下探验证。
- **RTL/BiDi 分阶段**：Alpha 仅布局镜像 + Tier A；Tier B/BiDi/RTL 文本在 U2/1.0；Alpha 不宣称完整 RTL。
- **外部纹理/平台视图**：外部纹理 1.0（U2）；原生视图/WebView 宿主 post-1.0；合成器 U0 预留接缝。
- **`hina_i18n`**：1.0 一等 GPL 包，CLDR/IANA 数据为数据资产；平台 locale API 只读偏好。
- **Web 基线**：单线程 wasm + 纯静态托管；无 COOP/COEP、无 SharedArrayBuffer 要求；线程可选，不进门禁。
- **Linux 窗口壳顺序**：U0 先 X11；U0.5 Alpha 前补齐 Wayland（现代合成器）与 OpenGL 3.3 回退后端；X11 在所有环境（含 glibc 2.17 旧系统）始终可用；Alpha 双通过。
- **宿主与种子**：H1 Linux x86_64（glibc ≥ 2.17）原生；H2 Windows 10 1809+ x64 与 macOS 11+（arm64 + x86_64）原生宿主；目标可更低（Win7 SP1、macOS 10.15 x86_64、Android 7 双 ABI、iOS 12）；此前 Linux 交叉编译；种子可复现并附哈希；Stage 0 只用于 Linux 引导。
- **深度平台底线**：目标 Win7 SP1/8.1/10 1809+/11 x64、macOS 10.15+ x86_64 / 11+ arm64、glibc 2.17+ x86_64、Android 7.0+ arm64 + armeabi-v7a、iOS 12+ arm64、Chrome 57+/Edge 79+/Firefox 52+/Safari 15+；图形新增 D3D11 FL10_0+（Win7/8.1 与旧 GPU 回退）与 OpenGL 3.3+（Linux 无 Vulkan 回退）；SDK 运行底线 = 核心底线 ∩ 语言官方支持范围（C/C++ 覆盖完整核心底线，Swift 覆盖 macOS 10.15+/iOS 12+，Kotlin/Java 覆盖 API 24+ 双 ABI，C# Win10 1809+）。WinXP/Vista/32 位 x86、Android 6-/GLES2-only、iOS 11-、无 WebGL2 浏览器不进 1.0，进一步下探需新增更多旧图形/32 位 x86 后端并另行 RFC。

### 11.3 本文档已决定、由构建者细化的事项

- ABI 定义语言/生成器、函数/句柄/回调/描述符的具体签名与错误码枚举。
- 每个 SDK 的包名/registry、惯用 API 设计、构建/发布自动化、版本矩阵，以及 4.5 门禁单元的最小嵌入样例工程。
- Hina Shader Library 的着色器/材质配方、管线布局与反射校验实现、管线缓存格式、`.hinashader` 预编译包格式。
- `tools/glue/{web,android,apple,windows}` 生成器的模板、生成产物格式与 OS SDK 打包管线集成。
- `hina_gpu` 抽象接口、后端命令/同步细节、能力表与缓存策略；图元三角化与覆盖实现。
- 显示列表条目集合、图层缓存逐出、合成器 foreign surface 接缝内部接口。
- 字体/整形表驱动细节、断行/编辑模型、UAX 一致性测试接入。
- Flex/Grid 属性全集、虚拟列表与滚动物理、手势识别器 API。
- `hina_i18n` 消息目录格式与 CLDR 数据更新流程。
- 每个控件完整视觉规格/测量表/状态图（在 HDL 0.1 token 约束内）。
- 具体性能预算数值（U0 基线、U0.5 锁定）、参考设备身份、CI 服务、安装包/商店分发细节。

### 11.4 待补文档（Hina-UI 仓库）

- `docs/specs/hina-abi.md`：C ABI 规范 + 12 SDK 支持矩阵与嵌入协议。
- `docs/specs/hina-bindings.md`：各 SDK 的惯用 API、4.5 宿主矩阵验收单元、构建/打包/发布与 conformance 套件。
- `docs/specs/hina-shaders.md`：Hina Shader Library、材质 API、管线布局/反射校验/缓存、`.hinashader` 格式与自定义材质 ABI（编译器侧 IR 见 Hina 仓库 `hina-shader-ir.md`）。
- `docs/specs/hina-glue.md`：Web/Android/Apple/Windows 生成器与 OS SDK 打包流程、产物可复现规范。
- `docs/specs/hina-render.md`：显示列表、光栅化算法、容差、性能模型与 foreign surface 接缝。
- `docs/specs/hina-gpu.md`：GPU 抽象、后端能力矩阵、外部纹理导入。
- `docs/specs/hina-text.md`：字体/整形/Unicode 分层与测试矩阵。
- `docs/specs/hina-i18n.md`：消息目录、复数/格式化/排序与 CLDR/IANA 数据流程。
- `docs/design/hdl-0.1.md`：由 `design/visual-review/` 提炼的完整 token/控件/图案与无障碍映射规范。
- `docs/platform/hig-checklist/*.md` 与 `docs/platform/floors.md`：平台底线确认记录。
- `docs/benchmarks/reference-devices.md`：参考设备与采集脚本。
- `CONTRIBUTING.md`、`LICENSE`、`REUSE.toml`、`docs/process/rfc.md`。
