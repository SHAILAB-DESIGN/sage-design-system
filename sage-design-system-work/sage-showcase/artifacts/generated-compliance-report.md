# Sage Inkstone HTML 合规检查报告

- 源文件：compliance-invalid-fixture.html
- 生成时间：2026-11-25T12:09:41.746Z
- 扫描元素：13 个
- 检查结果：7 处错误，4 处需复核，11 组问题
- 原始 HTML：未包含在本报告中

## 给编程 Agent 的使用说明

将本报告与原始 HTML 一起提供，按模块和组件逐项定位并修复；保留既有业务结构、内容与交互，不要只隐藏问题元素。
“需复核”表示静态证据需要确认，不应在缺少组件源码或设计依据时直接判定为错误。

## 检查边界

- 静态 HTML 只能检查可见代码证据，不代表组件源码、Props 和真实交互已经通过验收。
- 原生控件可能是组件渲染后的 DOM；提供真实组件证据后需人工复核。
- 本次结果不替代完整设计验收、浏览器交互测试或无障碍认证。

## 检查结果

### 模块：课程列表

#### 1. [错误] 图标 Icon

- 规则代码：`inline-svg`
- 问题：发现未标记来源的业务内联 SVG。
- 同类问题：1 处
- 修复建议：通用图标改用 @inkstone/icons；品牌或领域图形需登记为例外资源。
- 元素定位（最多列出 3 个）：
  - `svg`

#### 2. [错误] 文字与样式

- 规则代码：`font-size-too-small`
- 问题：固定字号约 10px，小于 12px 下限。
- 同类问题：1 处
- 修复建议：改用默认 14px，或记录获批的组件级例外。
- 元素定位（最多列出 3 个）：
  - `p.course-title`

#### 3. [错误] Button

- 规则代码：`native-control`
- 问题：原生 button 缺少 Inkstone 组件标记，可能替代了真实组件。
- 同类问题：1 处
- 修复建议：在源码中改用 @inkstone/ui 的 Button；若这是组件渲染后的 DOM，请提供组件证据并人工复核。
- 元素定位（最多列出 3 个）：
  - `button.native-button`

#### 4. [错误] Button

- 规则代码：`missing-accessible-name`
- 问题：按钮没有可访问名称，仅图标或空内容无法被辅助技术识别。
- 同类问题：1 处
- 修复建议：添加明确的 aria-label，或提供可见文字。
- 元素定位（最多列出 3 个）：
  - `button.native-button`

#### 5. [错误] Button

- 规则代码：`focus-outline-removed`
- 问题：焦点样式移除了 outline，且未在此规则中证明存在等效可见焦点。
- 同类问题：1 处
- 修复建议：保留组件焦点样式，或提供清晰的自定义焦点指示。
- 元素定位（最多列出 3 个）：
  - `button.native-button`

#### 6. [错误] SearchInput

- 规则代码：`native-control`
- 问题：原生 input 缺少 Inkstone 组件标记，可能替代了真实组件。
- 同类问题：1 处
- 修复建议：在源码中改用 @inkstone/ui 的 SearchInput；若这是组件渲染后的 DOM，请提供组件证据并人工复核。
- 元素定位（最多列出 3 个）：
  - `input`

#### 7. [需复核] 图片 Image

- 规则代码：`missing-image-alt`
- 问题：图片缺少 alt 属性。
- 同类问题：1 处
- 修复建议：信息图片提供替代文字；纯装饰图片使用空 alt。
- 元素定位（最多列出 3 个）：
  - `img`

#### 8. [需复核] 文字与样式

- 规则代码：`raw-color`
- 问题：color 使用固定色值 #123456，未通过语义 Token 表达。
- 同类问题：1 处
- 修复建议：按页面、文字、边框或状态用途改用语义颜色 Token。
- 元素定位（最多列出 3 个）：
  - `p.course-title`

#### 9. [需复核] SearchInput

- 规则代码：`missing-form-label`
- 问题：表单控件没有关联标签或可访问名称，placeholder 不能替代标签。
- 同类问题：1 处
- 修复建议：使用可见 label、FormField 或 aria-label 建立关联。
- 元素定位（最多列出 3 个）：
  - `input`

### 模块：筛选工具栏

#### 1. [错误] Select

- 规则代码：`native-control`
- 问题：原生 select 缺少 Inkstone 组件标记，可能替代了真实组件。
- 同类问题：1 处
- 修复建议：在源码中改用 @inkstone/ui 的 Select；若这是组件渲染后的 DOM，请提供组件证据并人工复核。
- 元素定位（最多列出 3 个）：
  - `select`

#### 2. [需复核] 文字与样式

- 规则代码：`raw-dimension`
- 问题：padding 使用固定尺寸 13px，需要核对设计 Token。
- 同类问题：1 处
- 修复建议：优先使用组件 Variant 或现有字号、间距、圆角和尺寸 Token。
- 元素定位（最多列出 3 个）：
  - `section.toolbar:nth-of-type(2)`
