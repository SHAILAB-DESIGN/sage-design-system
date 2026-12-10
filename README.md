# 书生端砚设计系统规范

当前主要维护 `sage-design-system-work/sage-showcase/`，包含品牌标识、书生 IP、组件、主题与 Tokens、页面规范及合规检查。

## 目录导航

| 路径 | 用途 |
| --- | --- |
| `sage-design-system-work/sage-showcase/` | 当前设计系统工作台与品牌 / IP 页面，日常开发入口 |
| `sage-design-system-work/sage-design-system/` | 工作台依赖的设计系统 Skill、Token 和清单源文件 |
| `sage-design-system-work/sage-demo-template/` | 业务接入示例模板 |
| `sage-design-system-work/src/` | 同仓库保留的早期 AntD 原型，不是当前工作台入口 |
| `resources/reference-animations/` | 六个独有的历史参考 GIF，当前页面不直接引用 |
| `archive/` | 历史独立原型与旧快照，不作为日常开发入口 |

## 启动当前工作台

需要 Node 20+ 和 pnpm；项目声明 pnpm 10.33.2。在工作区根目录运行：

```sh
cd sage-design-system-work/sage-showcase
corepack pnpm install
corepack pnpm dev
```

默认地址为 http://127.0.0.1:5173 。如果 pnpm 子命令提示找不到命令，先运行 `corepack enable`，再使用 `pnpm dev`。

保持 `sage-showcase` 与 `sage-design-system` 的同级关系，数据同步脚本会从后者读取源文件。更多构建和验证说明见 [主项目 README](sage-design-system-work/README.md)。

## Git 范围

工作区根目录与 `sage-design-system-work/` 各自保留 Git 元数据。执行提交或查看状态前确认所在仓库；本次整理未删除或改写任何 Git 历史，也未自动提交。

外层仓库原有 `SageDesign/` 和 `IP规范独立页面/` 的删除记录，本次没有恢复或进一步处理。

## 文件存放约定

日常开发进入当前工作台；正式页面素材放在工作台的 `public/`；未接入的参考素材放在 `resources/`；历史交付物放在 `archive/`。依赖缓存和系统临时文件不作为项目素材保留。

整理记录见 [CLEANUP.md](CLEANUP.md)。
