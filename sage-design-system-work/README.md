# Sage 设计系统工作区：开发与维护

项目概览、页面入口与首次启动见[仓库首页](../README.md)。本文件说明当前工作台、规范源文件与业务模板的开发关系。

## 三个项目的职责

| 目录 | 职责 | 依赖关系 |
| --- | --- | --- |
| `sage-showcase/` | 品牌、IP、组件、主题与 Tokens、页面规范及合规检查工作台 | 从同级 `sage-design-system/` 同步规范数据 |
| `sage-design-system/` | 设计系统 Skill、Token 源文件、组件清单、映射与检查脚本 | 为工作台和业务模板提供规范与检查工具 |
| `sage-demo-template/` | React 业务接入模板，内嵌真实组件、图标和主题 | 合规检查引用同级 `sage-design-system/` |

工作台和业务模板各自维护 `package.json`、锁文件与 `packages/`，分别安装依赖，不在工作区父目录运行旧原型的 npm 命令。

## 技术栈与组件来源

- React 19、TypeScript、Vite 6、pnpm workspace。
- Ant Design，以及本地源码形式的 `@inkstone/ui`、`@inkstone/icons`。
- 组件快照记录在 `sage-showcase/design/theme-role-map.json` 的 `componentSnapshot` 中，当前对应上游 `develop` 的 `b7621e7` 提交。
- 组件目录与 Story URL 来自组件清单；详情中的实时预览通过 iframe 访问公开 Storybook，本仓库不承载完整 Storybook 服务。

应用会直接编译本地组件源码。升级组件快照时，需要同步核对公共导出、Props、主题样式及图标，不应仅修改依赖版本号。

## 常用命令

以下命令均在 `sage-showcase/` 内运行。

| 命令 | 行为 |
| --- | --- |
| `corepack pnpm install --frozen-lockfile` | 按锁文件安装工作台及本地包的依赖 |
| `corepack pnpm dev` | 执行数据同步、生成布局 Token、启动本地 Vite |
| `corepack pnpm data:sync` | 从规范目录复制三份数据到 `design/` |
| `corepack pnpm tokens:app` | 从布局 Token 生成 `src/sage-layout-tokens.css` |
| `corepack pnpm typecheck` | 执行 `tsc --noEmit` |
| `corepack pnpm check:design` | 扫描业务代码，排除受控的组件快照与验证产物 |
| `corepack pnpm report:design` | 执行合规检查并写入 `design/showcase-report.json` |
| `corepack pnpm build` | 同步 → 生成布局 Token → 合规报告 → 类型检查 → Vite 打包 |

当前工作台未定义独立的 `lint` 或 `preview` 脚本，不使用已经移出仓库的旧原型命令。

## Python 与检查流程

合规与 Token 检查脚本使用 Python 3。`check:design` 和 `report:design` 当前直接调用 `python`，仅安装 `python3` 时需要为 `python` 配置对应的 Python 3 可执行命令。

若使用 `python3` 直接运行检查，在 `sage-showcase/` 内执行：

```sh
python3 ../sage-design-system/scripts/check_project_compliance.py . --strict --exclude packages --exclude artifacts
```

仅需分别检查类型、生成静态构建时：

```sh
corepack pnpm data:sync
corepack pnpm tokens:app
corepack pnpm typecheck
corepack pnpm exec vite build
```

这组命令不生成新的合规报告，也不表示合规检查通过。`design/showcase-report.json` 是运行报告脚本时生成的快照，阅读时应结合生成时间和扫描结果。

维护 Token 或 Python 检查器时，在 `sage-design-system/` 内执行：

```sh
python3 scripts/check_tokens.py
python3 -m unittest discover -s scripts -p 'test_*.py'
```

当前已知状态：工作台类型检查与 Vite 构建通过；合规报告记录 `src/ip/IdentityPreview.tsx` 的一项 `native-control` 错误及若干样式警告。该问题会阻止完整 `build` 进入后续打包步骤，应在对应修复验证后更新状态与报告。

## 规范数据如何流转

| 规范源文件 | 工作台同步副本 |
| --- | --- |
| `sage-design-system/assets/sage-design-tokens.light-dark.json` | `sage-showcase/design/sage-design-tokens.light-dark.json` |
| `sage-design-system/references/component-manifest.json` | `sage-showcase/design/component-manifest.json` |
| `sage-design-system/references/theme-role-map.json` | `sage-showcase/design/theme-role-map.json` |

修改规范时先改源文件，再执行 `data:sync`；不要仅编辑工作台副本，否则下次同步会被覆盖。`src/sage-layout-tokens.css` 同样是生成文件，应通过 `tokens:app` 更新。

组件 API 以当前项目代码与实际导出为准。清单中未提取的公共 API 字段不表示该组件不存在 API；遇到 Figma、公开 Storybook 和本地快照不一致时，应核实并记录差异。详细规则见[来源范围](sage-design-system/references/source-scope.md)。

## 页面与资源维护

### 页面代码

- `src/App.tsx`：导航、页面入口与界面主题。
- `src/BrandView.tsx`：品牌规则、标识预览和下载。
- `src/ip/` 与 `src/IpUsageView.tsx`：IP 内容、图形与交互。
- `src/ComponentsView.tsx`：组件目录、详情与公开 Story 预览。
- `src/TokensView.tsx`：Token 与映射查询。
- `src/ThemeConfigView.tsx`、`src/theme-config-model.ts`：主题配置界面、校验与预览逻辑。
- `src/WithAIView.tsx`：Skill 资源、说明与提示词。
- `src/ComplianceView.tsx`、`src/html-compliance.ts`：浏览器 HTML 检查与报告导出。

### 标识与 IP

`public/brand-assets/` 保存中英文组合标、独立图形标的彩色与反白版本，以及透明 PNG 和资源 ZIP。更新时保留既定画布、留白与比例；同步核对首页标识、安全范围示意、资源卡片、侧栏及 IP 页面中的独立图形。

`public/ip-assets/` 保存正式 IP 页面素材。页面实际使用的图片、视频和 SVG 属于运行资源，不能按历史截图或临时产物删除。

### 下载包

`public/downloads/` 中的 Skill 与接入资源，以及 `public/brand-assets/` 中的标识 ZIP，均随仓库保留。外层 `.gitignore` 为这两个位置设置了 ZIP 例外；其他临时 ZIP 默认不纳入版本管理。

更新资源包时检查：文件存在且可解压、页面引用路径正确、预览与下载版本一致、包内无已废弃的原文件副本。

### 主题与 AI 配置

主题配置保存在当前浏览器的 localStorage 中，可通过 JSON 迁移；配置器不会修改源 Token。在 AI 定制中复制带 Skill 链接的一句话，发给常用的 AI 生成主题 JSON。如需基于现有主题修改，可附上导出的主题文件。上传或粘贴返回的 JSON 后，可切换场景预览，将满意的主题存为预设，再从「基础配置」的「主题预设」中选用。

浏览器 HTML 合规扫描在本地解析文件，不执行上传 HTML 的脚本。Python 项目扫描则检查项目源码与依赖线索，两者检查结果不能互相替代。

## 静态部署

工作台可构建为静态站点，不需要项目专用后端。

1. 完成规范数据同步、检查及生产构建。
2. 将 `sage-showcase/dist/` 内的完整内容部署到静态服务。
3. 保留资源目录结构，确认 SVG、PNG、视频、字体与 ZIP 均能访问。
4. 验证浅色 / 深色主题、直接打开页面 Hash、刷新、公开 Storybook 预览和下载操作。

当前在线预览为 [GitHub Pages 工作台](https://shailab-design.github.io/sage-design-system/)。根目录 `.github/workflows/deploy-pages.yml` 在 `main` 更新时自动安装依赖、同步数据、检查类型、构建并发布。合规报告步骤保留实际结果，现有合规问题会显示在 Actions 摘要中，不阻塞预览发布；类型或构建失败则停止发布。

本地预览生产包，在 `sage-showcase/` 内运行：

```sh
corepack pnpm exec vite preview --host 127.0.0.1
```

以终端输出的预览端口为准。Vite 使用相对 `base`（`./`），侧栏和正式素材通过 `import.meta.env.BASE_URL` 生成路径，支持部署到域名根目录或 GitHub Pages 的仓库子目录。新增资源应沿用该方式，避免写死以 `/` 开头的站点根路径。

With AI 的提示词默认指向工作台所在的域名和路径。同一份构建可以部署到 AI 工具可访问的公司静态站。若 Skill 文档由独立站点托管，构建时将 `VITE_SKILL_DOCS_BASE_URL` 设为该站点的 HTTPS 根地址，并在该地址下同时部署 `skills.md`、`skills/` 和 `downloads/`，使 Markdown 的相对链接可用。验收时要从实际使用的 AI 工具读取入口，确认它能直接访问文档及配套文件。

Hash 用于页面切换；主题、组件与 Story 等状态可能记录在查询参数中。无需为每个 Hash 配置独立服务端页面。完整品牌手册与公开 Storybook 属于外部链接或预览，联网可用性需单独确认。

## 业务模板接入

```sh
# 在 sage-design-system-work/ 内执行
cd sage-demo-template
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

模板的 `build` 执行布局 Token 生成、类型检查及 Vite 打包；`check:design` 单独执行同级规范目录中的检查器。完整接入流程见[业务接入说明](sage-design-system/references/project-integration.md)。

## 提交前检查

- 代码变化通过类型检查，资源或样式变化完成浏览器关键交互检查。
- 运行与变更相关的合规、Token 或检查器测试，区分已通过和待修复结果。
- 规范源文件与生成副本保持同步，下载包与页面引用保持一致。
- 仅提交源码、正式素材、锁文件与必要报告；依赖缓存、构建目录、历史 Archive 和旧原型不纳入当前目录。

设计合规扫描、应用打包、浏览器验收与上游组件库 CI 是不同检查环节，应分别记录结果。
