# 配置器交互颜色规则核查

核查日期：2026-11-26。来源：`/Users/hxq/Downloads/主题配置器_副本.html`。只读取规则与值，不执行文件内脚本、不导入旧组件包。

## 已有的角色定义

| 变量 | 用途 | 初始亮色值 | 初始暗色值 |
| --- | --- | --- | --- |
| `primary` | 主要动作实底 | `#1A2332` | `#FFFFFF` |
| `primary-hover` | 主要动作悬停实底 | `#3A4556` | `#EEEEEE` |
| `primary-active` | 科研管理平台兼容变量 | `#1A2332` | `#EEEEEE` |
| `primary-foreground` | primary 实底上的文字与图标 | `#FFFFFF` | `#101010` |
| `link` | 链接文字 | `#3A4556` | `#76A1DA` |
| `link-hover` | 链接悬停 | `#1A2332` | `#6495D6` |
| `link-active` | 链接按下 | `#1A2332` | `#88ADDD` |
| `selection` | 持久选择表面 | `#F3F3F0` | `#031E46` |
| `selection-hover` | 科研管理平台兼容变量 | `#EEEEEB` | `#031E46` |
| `selection-foreground` | 持久选择项的内容 | `#1A2332` | `#76A1DA` |
| `selection-border` | 持久选择项的边界 | `#DCDCD9` | `#1554A8` |
| `input` | 输入类控件激活边框 | `#DCDCD9` | `#C2C2BF` |
| `ring` | 键盘焦点环 | `#3A4556` | `#76A1DA` |

## 规则与来源的边界

- 按钮预览样式明确使用 primary / primary-hover / primary-active；链接使用 link / link-hover；选中项使用 selection 与 selection-foreground；键盘焦点环使用 ring。
- input 的描述是输入类控件激活边框，不能把它与键盘焦点环 ring 视为同一个角色。
- theme-engine.js 的 applyBrand 在 sync 开启时才联动派生主操作、链接、焦点和选中色；defaultState 的亮暗 sync 均为 false。
- effectiveTokens 会处理部分兼容别名，Storybook 另有适配逻辑；初始 themeData 值、内嵌预览 CSS 默认值和用户在浏览器保存的主题不能混用。
- 例如初始 themeData 的亮色 link=#3A4556、selection=#F3F3F0，但内嵌预览 CSS 包含 link=#1554A8、selection=#F4F7FB。当前核查没有读取旧配置器的浏览器保存值。
- meta 中仍有蓝色色板描述，对应的初始亮色实际值却可能为中性色，元信息与值存在不一致。

## 当前项目处理

已将这些角色提取至 src/theme/roles.ts，以当前 Sage Token 为默认值并适配至 src/theme/theme.ts。配置器通过独立覆盖层保存用户修改，原始 Token 文件保持不变。旧配置器冲突的默认值未迁入。

## 本轮字体规则

品牌、宣传运营位、页面级大标题使用 serif；导航、表单、对话正文、辅助说明与普通区块标题继续使用 sans。已应用至科研页与组件站页面标题；本机字体别名适配见 README。

## 说明的准确位置与当前实现

1. 原文件内 shared/js/theme-data.js 的 themeData.meta：用途文字。原文摘录见同目录 configurator-source-meta.json，网站“规则与映射 → 查看原始说明摘录”直接展示。
2. 原文件内 shared/js/theme-engine.js：applyBrand（同步开关控制派生）、effectiveTokens（兼容别名）。新配置器修改品牌色时始终联动链接、焦点与信息强调；常规按钮和选中控件保持独立中性色。派生值写入当前模式覆盖层；初始默认仍直接读取 Sage 源值，不因页面加载重写。
3. 内嵌 preview 中 .button-primary:hover、.button-primary:active、.link-button:hover 和 :focus-visible：实际 CSS 状态行为。
4. 内嵌 preview 适配的 adaptAnt / componentTokens：Select、AutoComplete、Table 等消费选中规则。新版本 AntD 中 AutoComplete 共用 Select、TimePicker 共用 DatePicker，未照搬不存在的组件 Token 名称。
5. 当前 src/theme/theme.ts：明确覆盖的值同时进入算法结果与 token 覆盖，避免暗色算法再次偏移已确定的语义色。其余未指定的内部变量继续由 AntD 补齐。

## 生效与保存范围

网站所有页面共享一个主题入口。规则与映射页显示源值和当前生效值；Token 原始浏览页不伪装成已修改的源文件。浏览器配置可导出/导入，跨设备需要迁移配置和字体资源。

## 默认中性色修正

按当前用户规则，亮暗模式的常规选中背景、文字、边框均映射到 Sage 中性色。开关、勾选框、单选、导航和普通按钮的悬浮不再引用链接蓝色。品牌联动仅调整链接、焦点、文字选区和信息提示，避免覆盖常规控件。原始 JSON 不变。
