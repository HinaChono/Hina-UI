# Hina Design Language · 视觉方向评审 0.1

这是 Hina-UI 引擎开发前的**视觉验收稿**：用纯 HTML / CSS / JS 展示 Hina Design Language 的视觉方向，不代表最终引擎输出。

## 打开方式

直接双击 `index.html` 即可（完全离线，字体在 `assets/fonts/` 中，无外部请求）。

也可以本地起静态服务：

```bash
python3 -m http.server 8080 --directory design/visual-review
# 浏览器打开 http://localhost:8080/
```

## 页面包含

1. **Hero 与样本牌**：Geist + Noto Sans SC、中性表面、单一钴蓝强调；右上角可切换**浅色 / 深色 / 高对比**。
2. **桌面 Mock（Mesa 项目工作台）**：侧栏 + 主区 + 详情三栏、指标、表格、状态徽章、进度、头像、检查清单；标签页可点击筛选。
3. **触控 Mock**：Light / Dark 两台手机、底部导航、安全区、44pt/48dp 命中区与桌面/触控 profile 差异。
4. **Foundations**：颜色角色（随主题实时更新十六进制值）、字体阶梯、4pt 间距标尺、圆角、描边、焦点环与原创线性图标。
5. **Components & states**：按钮、输入（含错误态）、开关/复选/单选/滑杆、标签页、徽章、进度环、菜单、Tooltip、Banner、动效样本、空/加载/错误状态；对话框可用（Esc / 遮罩 / 创建后 Toast）。
6. **Platform adaptation**：HIG 约束来源、平台只改变什么/不改变什么、使用与不使用清单。

## 可交互点

- 右上角主题切换：浅色 / 深色 / 高对比；颜色 token 的十六进制值同步更新。
- 桌面 Mock：项目筛选标签页；表单控件原生可用。
- 设计控件板：按钮、输入框、开关、复选、单选、滑杆、分段控件。
- 「打开对话框」：原生 `<dialog>`，初始焦点在项目名称输入框；点击「创建项目」后出现 Toast。
- 「播放动效」：三段时长样本；系统开启减少动态效果时即时完成。
- Banner 关闭按钮。

## 评审重点

- 整体气质是否够现代、简约、平面、克制；是否与二次元、个人站风格完全无关。
- 钴蓝强调色、中性灰、语义色是否顺眼；浅色与深色是否都成立。
- 字体（Geist + Noto Sans SC）与字号阶梯、粗细是否合适。
- 圆角 4/8/12、1px 细描边、留白密度是否合适。
- 桌面三栏布局与移动端密度是否可信、是否想继续用。

请把不喜欢或想调整的地方直接指出（颜色、字重、圆角、密度、阴影、某个组件形态等）。

## 截图

可先看 `screenshots/` 中的快速预览：

- `hero-light.png` / `hero-dark.png` / `hero-contrast.png`
- `app-light.png` / `app-dark.png` / `app-contrast.png`
- `touch-light.png` / `touch-dark.png`
- `foundations-light.png` / `foundations-dark.png`
- `components-light.png` / `components-dark.png`
- `dialog-light.png`
- `mobile-hero.png` / `mobile-app.png` / `mobile-touch.png` / `mobile-foundations.png` / `mobile-components.png` / `mobile-platform.png`
- `full-light.png` / `full-dark.png`（整页长图）

## 备注

- 字体：Geist 与 Noto Sans SC，均为 SIL Open Font License 1.1；评审稿内仅用于视觉展示，后续随 Hina-UI 字体包保留许可声明。
- 本目录属于 Hina-UI，是 Hina Design Language 0.1 的已批准视觉基线（2026-12-31 由所有者确认）。
- 任何后续视觉调整都先改这份 HTML 评审稿，经所有者确认后再同步到引擎实现；不允许实现与评审稿各走一套。
- 本目录当前是本地设计稿，尚待 Hina-UI 仓库创建后纳入版本管理。
