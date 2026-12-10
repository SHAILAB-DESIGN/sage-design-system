# Sage 组件与 Token 预览站

全新 React + TypeScript + Vite + Ant Design 项目，使用用户提供的 Sage 设计变量。

## 仓库结构

仓库内有两套互相独立的前端，包管理器和入口都不同，不要混用：

| 目录 | 内容 | 包管理器 | 入口命令 |
| --- | --- | --- | --- |
| 仓库根目录 | Sage 组件与 Token 预览站（本文档描述的旧原型） | npm | `npm ci` → `npm run dev` |
| `sage-showcase/` | 设计系统工作台（React + Vite + pnpm workspace） | pnpm | `pnpm install` → `pnpm dev` |
| `sage-design-system/` | 设计系统 Skill 与 Token / 清单源文件 | — | 供上面两套前端读取 |
| `sage-demo-template/` | 业务接入示例模板 | pnpm | `pnpm install` → `pnpm dev` |

`sage-showcase/` 的 `data:sync` 脚本按 `../sage-design-system` 同级目录读取 Token 与组件清单，因此保持上述目录结构，不要单独把 `sage-showcase/` 拿出来运行。

## 启动设计系统工作台（sage-showcase）

需要 Node 20+ 与 pnpm 10（`package.json` 声明 `packageManager: pnpm@10.33.2`，可用 `corepack enable` 启用）。

```sh
cd sage-showcase
pnpm install
pnpm dev
```

`pnpm dev` 会先执行 `data:sync`（从 `sage-design-system` 同步 Token、组件清单、主题角色映射到 `design/`）和 `tokens:app`，再启动 Vite，默认地址 http://127.0.0.1:5173 。

其他命令：

- `pnpm build`：同步数据 → 生成 Token → 生成报告 → 类型检查 → 打包
- `pnpm typecheck`：只跑 `tsc --noEmit`
- `pnpm report:design`：重新生成 `design/showcase-report.json`

`public/downloads/` 内的 zip 是页面上的下载资源，体积较大（合计约 33 MB），克隆仓库时注意网络耗时。

## 启动根目录预览站

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

包含组件总览、完整 Token 浏览、Sage → AntD 映射表。支持亮暗切换、分类搜索及复制变量值。业务表格与弹窗使用明确标注的示例数据，不接后端。

## 主题维护

- 原始文件：`src/theme/sage-design-tokens.light-dark.json`，保持原样。
- 解析脚本：`scripts/compile-tokens.mjs`，检查引用并生成 `src/theme/resolved.json`。
- 映射入口：`src/theme/theme.ts`，显式映射全局配置；未覆盖值由 AntD 算法生成。
- 亮暗模式各 532 个变量，不代表 532 个变量都接入 AntD。
- 主操作采用 action/Strong，链接采用 brand/blue-6；额外字体文件未安装，使用系统回退。

修改原始 Token 后运行 `npm run tokens`。构建时也会自动重新解析。

## 验证

`npm run build`、`npm run lint`。
本轮浏览器验证：亮暗切换、暗色弹窗、必填错误提示、Token 分类显示和搜索。窄屏截图已检查。尚未逐项覆盖全部组件的所有状态。

## 工作台 v0.2

- 71 个分类条目与独立基础预览，hash 地址支持刷新、前进和后退。
- 组件页提供适用的尺寸/禁用调节与重置、官方文档入口。旧版 List 明确标记为弃用，提供 Listy。
- Token 改为集合导航、紧凑亮暗对照表、变量检查器三栏布局。支持名称/数值搜索、类型及映射过滤、复制值/路径、引用链和被引用跳转。
- 原文件只读；不提供在线改值保存。字体文件仍使用系统回退。
- 主导航、Token、组件详情和映射表按页面拆分并延迟加载。

### 本轮验证

71 个条目与示例对应检查；浏览器逐页打开原有 68 个预览，另验 Listy、Masonry、BorderBeam；按钮禁用生效，Modal 必填校验及提交反馈通过；Token 搜索、详情选择、引用跳转、亮暗切换和桌面/窄屏布局检查通过。

这是基础预览覆盖，不代表 71 个条目的全部状态和交互已全面验收。打包仍有示例模块体积提示，后续可继续按组件分类拆分。

## 科研 AI 产品演示页

入口：`#/research`，也可从组件站顶部的「科研产品」进入。

- 项目导航、搜索、新建项目；项目资料区在窄窗口收进抽屉。
- 研究对话支持发送问题、四步模拟过程、逐字生成、停止、复制及提纲预览。
- 定时任务支持新建、编辑、启停及将任务内容填入对话试运行。
- 复用 Sage AntD 主题和原生表单、弹窗、抽屉、开关等组件，支持亮暗主题。
- 项目及任务配置保存在当前浏览器本地；对话只保留在当前页面，刷新恢复预置示例。
- 回答和检索均为预设模拟，没有连接模型、文献接口或后台调度器。

验证：构建、静态检查；浏览器检查项目和任务创建、模拟步骤、停止生成、主题切换及窄窗口展示。

## 图标

使用 `lucide-react`，依赖版本记录在 package.json，确切版本记录在 package-lock.json。科研页的界面图标统一从 `src/icons/Icon.tsx` 引入；大小默认 18px、线宽 1.75、颜色继承文字。此入口只显式导入实际使用的图标，构建时按需打包，不在页面运行时请求 Lucide 网站。

`src/icons/antdIcons.tsx` 通过 AntD 公共配置统一关闭、展开、下拉、搜索、提示等通用图标；科研页消息与信息弹窗单独传入 Lucide 图标。品牌字标、用户头像文字不是界面图标。组件目录里未使用上述扩展配置的其他 AntD 内置图标仍属于组件原生预览，未宣称全部替换。

## 字体使用规则

品牌、宣传运营位与页面大标题使用 serif（源 Token：Source Han Serif CN）；导航、按钮、表单、对话正文、说明和普通区块标题维持 sans（PingFang SC）。不要把全部标题或全部正文改成衬线体。统一字体入口为 `typographyFamilies`，新增品牌/运营标题可使用 `sage-brand-title` / `sage-promotional-title` 类。

当前本机思源宋体实际家族名为 Source Han Serif CN VF，使用 @font-face 的 local 别名与 Token 对齐。未复制字体文件到站点；其他设备未安装思源宋体时使用 Songti SC / serif 回退。跨设备发布前需要补齐可分发的网页字体资源。

### 图标目录页面

入口 `#/icons`（顶部「图标」）。提供 32 个 Sage 统一入口图标与当前 lucide-react 版本的 2,123 个标准图标，完整目录按 80 个分页。Sage 条目支持中文用途/英文名称/别名搜索，其余条目按官方英文名称搜索。检查器支持尺寸、线宽、颜色预览与复制名称、React 用法；调整不会修改全站规范。

Sage 的用途说明维护在 `src/icons/catalog.ts`；图形入口仍为 `src/icons/Icon.tsx`。只有图标目录页读取完整集合，并作为独立页面延迟加载；业务页面继续使用统一入口。新增图标需要补齐这两个文件。

验证：构建与 lint；浏览器核验中文搜索、完整目录搜索、尺寸调整、复制的实际文本、分页和主题切换。

## Sage 专属主题配置器

入口：#/theme；规则来源与当前值：#/mapping。颜色与 Token 页面继续展示未修改的原始文件。

- src/theme/roles.ts 定义 47 条用途规则、原始 Sage Token 路径、来源位置和影响范围；没有复制旧组件包。
- src/theme/theme.ts 在 AntD 算法之后保留明确的颜色值，并配置输入、选中、导航、表格等组件状态。AutoComplete 继承 Select、TimePicker 继承 DatePicker 的主题入口。
- ThemeSettingsProvider 保存当前覆盖，ThemeVariables 将相同角色输出给页面 CSS 与浮层。修改会立即应用到根 ConfigProvider 下的全部 71 个组件预览、图标页和科研页。
- 亮暗颜色独立配置，字体、圆角、AntD 密度和动效共用。主操作、链接、选中、信息状态保持独立，修改品牌色时自动联动交互色。
- 自动保存到当前来源的浏览器 localStorage（sage-theme-settings-v1），同来源标签页通过 storage 事件同步；换设备或浏览器请导出 JSON 并导入。不会写回源 Token 文件或自动提交源码。
- 支持 HEX 与 RGB/RGBA 颜色、逐项恢复、当前模式恢复、全部恢复、30 步会话撤销/重做，以及带格式校验的 JSON 导入和导出。
- 字体名称需对应设备可用字体；本机思源宋体通过 local 别名适配。更换字体名称不会自动下载字体文件。
- 普通业务图片、图表示例数据与显式标记的局部尺寸示例不被全局主题强制改写。

验证命令：npm run check:theme、npm run build、npm run lint。检查脚本验证亮暗精确值、颜色覆盖、角色独立、组件状态映射、导入校验与基础尺寸；使用 Node 24 的类型剥离能力。

本轮浏览器检查：71 个组件条目逐页渲染；主按钮与链接跨标签页同步；输入焦点边框和焦点环；表格选中颜色；刷新保留；无效导入拒绝、有效导入、撤销/重做、默认恢复、暗色浮层和规则原文展示。逐页渲染不等于每个组件的所有状态均已覆盖。

### 规则导航与辅助配置入口

组件、颜色与 Token、图标、规则与映射共用左侧「整体规则」导航，页面分类保留在其下方。右上角提供主题配置和 Lucide 太阳/月亮模式按钮；从规则页进入配置后，「返回规则」返回进入前的页面路径。直接打开配置页时默认返回组件目录。

配置器沿用原 HTML 的左侧紧凑设置、右侧宽幅预览布局。左侧采用基础配置、全部变量、主题预设三个页签；右侧包含综合预览和组件示例，组件示例直接复用目录的 Demo 与 71 项 catalog，不嵌入旧组件快照。窄屏时设置与预览纵向排列。


### 恢复原配置器左侧设计

- 基础配置恢复品牌色大色块、八个快捷色、七阶色板、默认启用的品牌强调色联动，以及背景与表面、文字与边框、操作与交互、语义色分组；字体与尺寸在下方。
- 全部变量展示本站 47 条已接入的颜色规则，支持搜索、分类、仅看已修改、逐项恢复；点名称可查源 Token 和用途。原始 532 项源 Token 继续在规则页只读展示。
- 主题预设提供 Sage Inkstone、纸笺 Paper、石墨 Graphite、苔原 Tundra、潮汐 Tide、暮紫 Dusk 六套原有风格，并新增清白 Chalk、雾银 Mist、亚麻 Linen、岩灰 Stone 四套低饱和中性风格。预设在 src/theme/presets.ts 定义 47 项语义颜色，并设置圆角和密度；只有 Sage Inkstone 提供暗色版，其余九套仅亮色，选中后隐藏模式切换并强制使用亮色；切换时替换原颜色覆盖，保留字体与动效。默认预设恢复 Sage 源颜色和默认圆角密度。支持撤销、导入导出，微调后标为自定义。
- 默认品牌色按亮暗分别读取 Sage Color Semantic/brand/blue-6 常规，默认七阶色板直接读取 blue-1 至 blue-7；自定义品牌的色阶和联动比例来自原配置器 colorScale / applyBrand。联动始终开启，品牌色修改会自动调整链接、焦点环、文字选区与信息状态；按钮、开关、勾选框和普通选中项保持独立中性色，页面不再提供开关。初始和恢复默认仍读取源 Token，避免仅加载页面就重写原始配色。旧配置的 sync:false 会规范为 true，保留导入的颜色值；下一次品牌色修改自动联动。普通颜色编辑始终可覆盖单项。
- 可选 branding 字段随 JSON 导出与本地保存，旧版不含此字段的配置仍可导入。品牌独立调整作用于品牌标记；组件继续消费统一主题。

验证：构建、lint、主题回归脚本；浏览器检查三个页签、搜索、规则说明、快捷色、联动、亮暗预设与撤销恢复。


### 紧凑配置布局与 Sage Inkstone 默认值

已确认默认来源为最初的 sage-design-tokens.light-dark.json，项目副本与 Downloads 源文件逐字节一致。原始文件保持不变，主题基础与 47 条用途规则继续直接读取解析值；品牌编辑器从误用的辅助紫色改为品牌语义蓝（亮色 #1554a8，暗色 #76a1da），源七阶色板按模式读取，不通过旧配置器重新推导。主操作仍独立使用原文件的墨色/反色。

配置页只保留 44px 工具栏，删除左侧重复标题、宣传说明、模式提示，以及右侧重复标题和页脚。设置与预览的页签同高对齐，左侧单独滚动；色值输入与恢复按钮固定列宽，修改前后不跳列。基础配置保留原分组，压缩品牌区和行距，窄屏上下排列。

默认交互配色：主按钮和开关等实底使用 action/Strong，悬浮使用 action/Default；普通选中背景使用 surface/Focus，悬浮使用 surface/Deep，边界使用 line/Deep。链接与焦点提示保留品牌蓝，成功、警告、错误保留各自状态色。

中性主题参考官方 Codex 外观示例的白底、深灰前景与少量强调色方向（https://learn.chatgpt.com/docs/reference/settings#appearance），为本项目独立设计，并非复制内置主题。默认及四套新中性主题优先展示，原五套放在可展开的“其他风格”中。
