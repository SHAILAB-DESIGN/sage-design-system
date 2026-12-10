---
name: sage-design-system
description: 在书生·端砚（Inkstone）产品及相关前端项目中创建、扩充或修改页面、组件、表单、交互和样式时使用；约束 Figma Tokens、组件复用、页面模式、状态、可访问性与交付验收，适用于 vibe coding、UI 开发和设计系统落地。
agent_created: true
---

# 书生·端砚设计系统

## 目标

将现有 Figma、组件描述和项目代码共同转化为可执行的设计约束。优先复用既有产品能力，避免仅凭截图重新实现外观相似的组件。

## 规则优先级

按以下顺序处理冲突，不得用低优先级资料覆盖高优先级事实：

1. 当前项目已有代码组件、公共 API、语义 Token 和业务约束。
2. 当前 Figma 设计系统中的组件、Variables、Variants 和 Description。
3. 本 Skill 的组件与页面参考资料。
4. 明确标注为“Ant Design 通用补充”的建议；未获项目确认前不得视为硬规则。

发现冲突或信息不足时，保留现状并报告待确认项，不得编造组件包名、导入路径、Props、Token 数值或业务行为。

## 核心硬规则

1. 复用项目已有代码组件；禁止根据截图重新实现已有 Button、Modal、Select、Pagination 等组件。
2. 使用语义 Token 和项目样式变量；禁止在业务页面新增随意色值、字号、间距、圆角、阴影或全局样式。
3. 通过组件公开 Variant、Props 和状态实现设计；禁止用局部 CSS 篡改组件内部结构或覆盖统一交互状态。
4. 保留现有导航、产品框架、页面容器和布局层级；新页面优先继承已有模板，不从空白布局自由发挥。
5. 覆盖任务相关的默认、悬停、焦点、选中、禁用、加载、空、错误、成功和权限状态；不得遗漏需求明确涉及的状态。
6. 将内部子组件置于父组件中使用；不得把 Handle、页码按钮、分隔符、遮罩等内部零件当成独立业务组件。
7. 保持键盘操作、焦点可见性、可访问名称和状态反馈；不得只依赖颜色传达状态。
8. 未经确认不得新增组件模式、交互模式、主题或依赖。确需新增时，记录例外原因、影响范围和待审批项。
9. 不修改与任务无关的组件库、全局 Token 或设计资产。
10. 通用功能图标统一通过 `@inkstone/icons` 已导出的 `XxxIcon` 使用；禁止直接导入 `lucide-react`、其他图标库、Emoji、文本符号或业务内联 SVG。自定义与品牌图标、样式及例外审批按 `references/icons.md` 执行。
11. 设计系统合规交付必须具备可运行的真实组件、图标和主题环境。缺少必要依赖或公共 API 时，停止合规实现并改用已配置模板，或经用户明确同意后仅交付“非组件库视觉原型”；不得自动降级为 HTML/CSS/JS 仿制品。
12. 组件名称、Figma 描述、代码注释或 CSS 类名不构成组件复用证据。必须在源码中存在真实组件导入与调用，并通过公开 Props/Variants 实现状态。
13. 主题配置器只作为编辑工具和语义参考。使用其导出主题前必须核对项目变量映射、兼容别名和明暗主题；不得覆盖项目代码或 Skill 内置 Figma Token，也不得将预设视为对比度验收豁免。
14. 同类卡片跨模块必须复用同一组件、Variant 和间距契约；页面节奏与标题区规则按 `references/page-patterns.md` 执行。
15. 业务页面常规文字默认14px，不得小于12px；12–13px仅限必要辅助信息。完整字号层级和例外按 `references/tokens.md` 执行。
16. 标题区只保留必要标题、一个确有必要的副标题及相关操作；不得自动生成装饰性眉题、欢迎语或无业务作用的补充字段。

## 执行流程

### 1. 检查项目事实

检查项目目录、依赖和现有实现，定位实际代码组件、Token 定义、页面模板及测试命令。按 `references/project-integration.md` 形成事实卡并完成合规环境门禁；无法确认的项目事实写 `unknown`。缺少真实组件环境时不得直接开始编写仿制页面。

### 2. 按需读取规范

- 修改样式、主题或视觉参数时，读取 `references/tokens.md`；需要精确 Token 值、主题值或别名时，继续读取其中声明的唯一双主题 Token JSON。
- 使用主题配置器、核对 CSS 颜色用途或处理兼容变量时，读取 `references/theme-role-map.json`。
- 使用组件时，先在 `references/component-manifest.json` 定位公开 Docs、Stories 和状态，再在 `references/components-core.md` 与 `references/components-supplement.md` 中搜索组件中文名、英文名或 `node-id`，只读取相关条目及必要上下文。Manifest 中的 `null` 表示该清单未提取或未核实，不得据此猜测 API。
- 使用 SearchInput、PillTabs、FilterChip 或 Sidebar 时，必须读取 `references/component-contracts.md`。
- 没有 Storybook 仓库权限、需要在线核对组件文档或示例时，读取 `references/public-storybook.md`。
- 新建页面、导航或功能模块时，读取 `references/page-patterns.md`。
- 处理弹窗、抽屉、表单、键盘、焦点或状态反馈时，读取 `references/interaction-accessibility.md`。
- 选择、使用或新增图标时，读取 `references/icons.md`。
- 判断资料可信度、处理冲突或维护 Skill 时，读取 `references/source-scope.md`。

### 3. 形成实现约束

编码前明确涉及的组件、Variant、Token、页面模板、状态和异常分支，并按上述参考文件记录必要的页面与排版契约。找不到代码组件与 Figma 的对应关系时，先搜索项目现有用法；仍无法确认时，将其列为待确认项。

### 4. 实现并控制变更范围

沿用项目技术栈和公共 API。优先组合既有组件，不为单个页面修改全局设计系统，不引入与现有组件重复的新依赖。

### 5. 验收

运行项目已有的类型检查、Lint、测试和构建中与本次修改相关的命令。补充必要的组件状态、键盘交互和页面截图检查，并按 `references/page-patterns.md`、`references/tokens.md` 与 `references/interaction-accessibility.md` 完成人工复核；静态扫描不能替代真实交互与渲染验收。

产品页面交付前运行项目合规检查：

```bash
python <skill-dir>/scripts/check_project_compliance.py <项目目录>
```

确定错误会返回非零状态；`--strict` 同时将警告设为失败，`--json` 输出机器可读报告。只有用户明确允许非组件库原型时才使用 `--mode visual-prototype`，且结果不得称为设计系统合规。详细检查范围和外部 CSS 变量处理见 `references/project-integration.md`。

可再运行通用辅助扫描：

```bash
python <skill-dir>/scripts/audit_design_system.py <项目或源码目录>
```

将结果视为潜在违规提示而非确定结论；人工排除 Token 定义、第三方代码和合理例外。仅在项目已将扫描纳入强制门禁时使用 `--strict`。

Token 文件更新后或生成主题样式前，运行：

```bash
python <skill-dir>/scripts/check_tokens.py
```

该命令只校验 Skill 的 Token 文件，不替代当前项目的构建与测试。修改或导入颜色主题后，对项目实际的明暗 CSS 变量运行：

```bash
python <skill-dir>/scripts/check_theme_contrast.py <主题.css>
```

对比度组合、阈值、透明色处理及已知限制见 `references/tokens.md`；该检查不代表完整页面无障碍认证。

交付时列出实际组件导入与调用位置、使用的 Props/Variants、Token 来源、覆盖的状态、执行的检查及未解决例外。没有真实组件调用证据、项目检查未通过或存在未批准例外时，不得声称已符合设计系统。
