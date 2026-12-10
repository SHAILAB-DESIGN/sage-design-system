---
name: sage-theme-generator
description: 为书生端砚（Sage Inkstone）主题配置器生成或调整可导入的主题 JSON。用于按风格需求定制配色、字体、圆角、密度或动效，也可用现有导出作为修改基线。
---

# 生成书生端砚主题

1. 读取用户的主题需求。若只有待填写的占位文字，先询问主题方向。
2. 从用户提供的主题 JSON 继承未涉及的配置。没有基线时，从下面的最小配置开始。各颜色对象中省略的角色使用书生端砚对应模式的默认值。
3. 用允许的角色字段调整颜色。需要修改文字、背景、主按钮或链接时，同步考虑对应的前景、背景、悬浮、按下和焦点色。检查正文与页面及卡片背景、按钮文字与按钮实底、链接与卡片背景，目标对比度至少 4.5:1。保留成功、警告、错误和信息的语义。
4. 输出完整 UTF-8 JSON。能创建文件时交付 `sage-theme.json`，否则直接返回原始 JSON。用户可上传或粘贴到「主题配置 → AI 定制」预览。

## 最小配置

```json
{
  "version": 1,
  "colors": { "light": {}, "dark": {} },
  "sans": "PingFang SC",
  "serif": "Source Han Serif CN",
  "radius": 6,
  "density": "standard",
  "motion": true
}
```

## 格式规则

- 保留最小配置中的所有字段。`version` 为数字 1，`colors.light` 和 `colors.dark` 均为对象。输出标准 JSON，省去注释和代码围栏。
- `radius` 为 0–20 的数字，单位为 px。`density` 取 `compact`（紧凑）、`standard`（标准）或 `comfortable`（宽松）。`motion` 为布尔值。
- `sans` 和 `serif` 填单个字体家族名称，长度为 1–80 个字符，避开单双引号、尖括号、分号、大括号和反斜杠。
- `lightOnly` 是可选布尔值。设为 `true` 时仅预览浅色，仍须保留 `colors.dark`。
- `branding` 是可选字段。保持原链接色时可原样继承已有的 `branding`。改动任一模式的 `link` 时移除旧的 `branding`，同时更新合适的链接状态和焦点色。
- 新增颜色使用六位十六进制字符串，如 `"#2b5546"`。遮罩 `overlay` 可用 `rgba()`。每种模式仅使用下表中的键。

| 用途 | 允许字段 |
| --- | --- |
| 画布、表面与边界 | `canvas`, `surface`, `elevated`, `fill`, `hover`, `active`, `border`, `separator`, `overlay` |
| 文字与禁用 | `text`, `textSecondary`, `textMuted`, `placeholder`, `disabledText`, `disabledBg`, `disabledBorder` |
| 主按钮 | `primary`, `primaryHover`, `primaryActive`, `primaryText` |
| 链接 | `link`, `linkHover`, `linkActive` |
| 选中 | `selection`, `selectionHover`, `selectionText`, `selectionBorder`, `selectionSolidText`, `textSelection` |
| 输入与键盘焦点 | `inputBorder`, `inputHover`, `inputActive`, `ring` |
| 成功 | `success`, `successBg`, `successBorder` |
| 警告 | `warning`, `warningBg`, `warningBorder` |
| 错误 | `error`, `errorHover`, `errorActive`, `errorBg`, `errorBorder` |
| 信息 | `info`, `infoBg`, `infoBorder` |
