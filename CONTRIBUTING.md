# Contributing to Hina-UI

感谢你愿意为 Hina-UI 做贡献。请先阅读已批准的设计文档与视觉基线。

## 许可与 DCO

- 项目许可证为 **GPL-3.0-or-later**（无链接例外）。
- 提交即表示你同意以 GPL-3.0-or-later 授权你的贡献（入站=出站），不要求 CLA。
- 每个提交必须带 **Developer Certificate of Origin 1.1** sign-off：`git commit -s`。
- 新增手写源码/构建脚本请加 SPDX 头：`SPDX-License-Identifier: GPL-3.0-or-later`（字体、数据与生成物按各自许可/REUSE 清单标注）。

## 核心边界（不可破坏）

- Hina-UI 核心引擎（GPU、渲染、文本、布局、UI 运行时、控件、i18n、平台壳）**全部用 Hina 编写**；只有 `bindings/` 允许包含各宿主语言的薄封装 SDK。
- 不引入现成 UI/2D/文本/布局/无障碍引擎；着色器由 Hina 编译器编译，Hina-UI 不另写着色器编译器；平台粘合代码生成器用 Hina 编写并通过 OS SDK 工具打包。
- 不修改 `HinaChono/Hina` 的编译器来塞入 UI 专用关键字；需要语言能力时走 Hina RFC。
- 依赖 `HinaChono/Hina` 的发布版本并锁定兼容范围；本仓库不包含语言编译器/std/工具链。

## 视觉变更流程

- 规范真源是 `design/visual-review/index.html` 与 `assets/css/review.css`（已批准 HDL 0.1）。
- 任何 token、组件形态、字体、颜色、动效或视觉方向调整，**先改 HTML 评审稿与截图**，经所有者确认后再同步设计文档、token 包、实现与黄金图。
- 禁止擅自转向二次元、樱粉、渐变/玻璃拟态、个人站风格等已在设计文档中禁止的方向。

## 提交前

- 运行与改动相关的全部测试、黄金图与 HIG/对比度检查；保持输出干净。
- 涉及 C ABI 的改动需更新 ABI 定义、头文件、12 个 SDK 影响说明与兼容性回归。
- 不提交生成物、构建目录、凭据或个人数据。
