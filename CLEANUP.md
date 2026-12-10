# 工作区整理记录

整理日期：2026-12-10。

## 已清理

- 删除 7 个 `library-read-*` 临时目录；其中 6 个独有 GIF 已先迁移到 `resources/reference-animations/`，另 1 个目录为空。
- 删除 `generated_images/` 的 3 张重复 PNG；逐个核对 SHA-256，与保留的正式素材完全相同。
- 删除 `BrandGuidelines-framework.zip`；压缩包内 13 个有效文件均与保留的 `archive/brand-framework/` 完全相同。
- 删除根目录 `.pnpm-store/` 可重建的包缓存和 `.DS_Store`。

## 已归档

- `brand-framework/` → `archive/brand-framework/`。
- `sage-antd-Branding/` → `archive/sage-antd-Branding/`。
- `sage-design-system-work.zip` → `archive/sage-design-system-work.zip`。

## 保留和验证

- 当前主项目 `sage-design-system-work/` 未做内容改动；整理前后对除 `.git/`、`node_modules/`、`dist/` 外的文件逐一校验 SHA-256，结果一致。
- 主项目已有未提交改动和独有素材全部保留。
- 保留 `.workbuddy/` 中与项目有关的历史记录、所有 Git 元数据、现有依赖与构建产物。
- 本次只整理外层目录，没有运行代码构建或界面测试，没有提交或推送 Git。
- 外层仓库整理前已有 `SageDesign/`、`IP规范独立页面/` 大量删除记录，本次不改动其状态。
