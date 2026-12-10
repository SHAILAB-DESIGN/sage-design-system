# 书生端砚设计系统规范

书生端砚（Sage Inkstone）的设计系统规范与实现参考，面向设计师、前端开发者及使用 AI 辅助开发的协作者。

本项目将品牌、IP、组件、主题、Token 和页面规则汇集到一个工作台中，并提供真实组件调用、业务接入模板及本地合规检查工具，帮助团队从查阅规范走到实际实现。

**在线预览：[打开设计系统工作台](https://shailab-design.github.io/sage-design-system/)**

预览通过 GitHub Pages 发布，`main` 分支更新后自动部署。

## 包含哪些内容

| 模块 | 内容 | 页面入口 |
| --- | --- | --- |
| 品牌标识规范 | 命名体系、中英文组合标、独立图形标、留白、字体与颜色，以及 SVG / PNG 下载 | `#brand` |
| IP 使用规范 | 书生形象、使用分级、标准形象、风格延展、应用场景与基础规则 | `#ip` |
| 组件 | 组件检索、分类、公开 Story 预览及文档入口 | `#components` |
| Token 映射 | 双主题 Token 查询、语义角色及组件映射参考 | `#tokens` |
| 主题配置 | 颜色、字体、圆角和密度设置，主题预设及 AI 候选主题预览 | `#theme-config` |
| With AI | 设计系统与相关 Skill 下载、使用说明及示例提示词 | `#with-ai` |
| 页面规范 | 页面结构、信息层级、组件使用与交付检查参考 | `#patterns` |
| 合规检查 | 在浏览器中解析 HTML，检查常见设计系统问题，导出 Markdown / JSON 报告 | `#compliance` |

页面支持浅色、深色主题。可在地址中使用 `?theme=light` 或 `?theme=dark`，例如 `http://127.0.0.1:5173/?theme=light#brand`。

## 快速开始

### 环境要求

- Node.js 20 或更高版本。
- pnpm 10.33.2，与项目 `packageManager` 声明保持一致。
- Python 3：用于设计合规、Token 和相关检查；仅启动页面不需要 Python。
- 首次安装依赖需要联网。组件页的公开 Storybook 预览也需要网络访问。

以下命令通过 Corepack 调用 pnpm；运行前确认 `corepack` 可用。项目脚本内部会调用 `pnpm`，可先执行 `corepack enable` 启用命令。若已经安装对应版本的 pnpm，也可直接将 `corepack pnpm` 替换为 `pnpm`。

### 克隆与启动

```sh
git clone https://github.com/SHAILAB-DESIGN/sage-design-system.git
cd sage-design-system/sage-design-system-work/sage-showcase
corepack enable
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

仓库为 Public，可直接克隆；提交代码需要相应的写入权限。

启动后访问 **http://127.0.0.1:5173**；若端口被占用，以终端实际输出为准。开发命令会先同步规范数据、生成布局 Token，再启动 Vite。

## 仓库结构

```text
sage-design-system/
├── README.md
└── sage-design-system-work/
    ├── README.md                  # 开发、构建与维护说明
    ├── sage-showcase/             # 设计系统规范工作台
    │   ├── src/                   # 页面、交互与样式
    │   ├── design/                # 同步后的规范数据与检查报告
    │   ├── packages/ui/           # 本地 @inkstone/ui 组件快照
    │   ├── packages/icons/        # 本地 @inkstone/icons 图标快照
    │   ├── public/brand-assets/   # 六组标识的 SVG、PNG 与下载包
    │   ├── public/ip-assets/      # IP 图片、视频和页面素材
    │   ├── public/downloads/      # 页面提供的 Skill 与接入资源
    │   └── scripts/              # 数据同步、Token 生成及报告脚本
    ├── sage-design-system/        # 规范与检查工具的源文件
    │   ├── SKILL.md
    │   ├── assets/                # 双主题 Token 源文件
    │   ├── references/            # 组件清单、映射、使用规则与接入说明
    │   └── scripts/               # Python 检查与维护工具
    └── sage-demo-template/        # 可运行的业务接入模板
```

三个子目录保持同级关系。工作台的数据同步脚本，以及业务模板的合规检查，都依赖该目录结构。

历史 Archive、旧原型、未接入的参考动画和验证截图不纳入当前分支的项目目录；正式页面素材与下载包随代码保留。

## 如何使用

### 查阅规范和素材

启动工作台后，从左侧导航进入对应模块。品牌资源提供中文、英文、独立图形三类，每类包含彩色与反白版本；SVG 保留矢量路径，PNG 为透明底四倍图。当前资源沿用原版文件的画布与留白。

IP 页面用于选择形象和确认使用场景；具体传播物料的审核要求以页面规范为准。

### 开发业务页面

从 [业务接入说明](sage-design-system-work/sage-design-system/references/project-integration.md) 开始，使用 `sage-demo-template/` 中的真实组件、图标和主题 Provider。模板是接入示例，不是历史原型。

```sh
# 在仓库根目录执行
cd sage-design-system-work/sage-demo-template
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

工作台与模板是两个独立的 pnpm workspace，需要分别安装依赖。若同时启动，它们可能使用不同端口，以各自终端输出为准。

### 配合 AI 工作

工作台的 With AI 页面提供相关 Skill 下载与提示词示例。本仓库中可直接维护的设计系统 Skill 位于 [sage-design-system/SKILL.md](sage-design-system-work/sage-design-system/SKILL.md)，其中的接入规则要求先核对当前项目的真实组件与 API，再开展实现。

## 构建与验证

在 `sage-design-system-work/sage-showcase/` 内执行：

| 命令 | 用途 |
| --- | --- |
| `corepack pnpm dev` | 同步规范数据、生成布局 Token 并启动开发服务 |
| `corepack pnpm typecheck` | 检查应用及实际引用组件源码的 TypeScript 类型 |
| `corepack pnpm check:design` | 严格检查业务代码的设计系统使用情况 |
| `corepack pnpm build` | 同步数据、生成 Token 与合规报告、检查类型并打包 |

完整构建中的报告脚本及 `check:design` 当前调用 `python`，需要该命令指向 Python 3。若机器仅提供 `python3`，可按[工作区说明](sage-design-system-work/README.md)分别运行等价检查。

当前已验证工作台类型检查与 Vite 打包通过；设计合规报告仍记录 IP 页面的一项原生控件错误及若干样式警告，因此完整 `build` 会在合规阶段停止。类型检查或打包通过不代表设计合规已经通过。

生产构建产物位于 `sage-showcase/dist/`。静态部署方式、检查命令与已知限制见 [开发与维护说明](sage-design-system-work/README.md)。

## 数据来源与维护原则

- **组件与图标**：使用本地 `@inkstone/ui`、`@inkstone/icons` 快照；当前记录的上游提交为 `b7621e7`。快照不会自动跟随上游更新，组件页的公开 Storybook 可能与本地版本存在差异。
- **规范数据**：Token、组件清单和主题角色映射分别维护在 `sage-design-system/assets/` 与 `references/`；工作台 `design/` 内的三份对应文件由脚本同步，不应单独修改。
- **主题配置**：配置器的设置保存在当前浏览器。可在「AI 定制」上传或粘贴 JSON，并预览候选主题。页面调整不会自动写回源 Token 或提交到 Git。
- **合规检查**：浏览器 HTML 扫描与 Python 项目扫描覆盖范围不同，都不能替代人工审查、交互验收或上游组件库 CI。
- **资源分发**：`public/brand-assets/` 和 `public/downloads/` 中的 ZIP 是页面下载功能的一部分，更新资源时应同时检查预览、单文件下载与打包内容。

更多规则见 [事实来源与范围](sage-design-system-work/sage-design-system/references/source-scope.md)、[Token 使用说明](sage-design-system-work/sage-design-system/references/tokens.md)及[组件接入说明](sage-design-system-work/sage-design-system/references/component-contracts.md)。
