# 书生端砚设计系统规范

覆盖品牌标识、书生 IP、组件、主题与 Tokens、页面规范及合规检查。

## 目录

| 路径 | 用途 |
| --- | --- |
| `sage-design-system-work/sage-showcase/` | 当前设计系统工作台，日常开发入口 |
| `sage-design-system-work/sage-design-system/` | 设计系统 Skill、Token、组件清单与检查脚本 |
| `sage-design-system-work/sage-demo-template/` | 业务接入模板，内嵌真实组件与图标 |

## 本地启动

需要 Node 20+ 与 pnpm 10.33.2。

```sh
cd sage-design-system-work/sage-showcase
corepack pnpm install
corepack pnpm dev
```

默认地址：http://127.0.0.1:5173 。

保持 `sage-showcase` 与 `sage-design-system` 的同级关系，数据同步脚本从后者读取源文件。构建与验证命令见 [工作区说明](sage-design-system-work/README.md)。

历史归档、旧原型、参考动画和验证截图仅保存在本地，不纳入当前仓库目录。页面正式素材及下载资源位于工作台 `public/`。
