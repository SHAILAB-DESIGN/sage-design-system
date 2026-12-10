# Sage 设计系统工作区

## 当前项目

- `sage-showcase/`：设计系统规范与组件工作台。
- `sage-design-system/`：Skill、Token、组件清单及检查脚本，是工作台的数据来源。
- `sage-demo-template/`：业务接入示例，包含真实 UI 与图标组件。

三者保持同级关系。旧 AntD 原型与历史交付物不纳入当前仓库目录。

## 启动工作台

需要 Node 20+、pnpm 10.33.2。

```sh
cd sage-showcase
corepack pnpm install
corepack pnpm dev
```

默认地址为 http://127.0.0.1:5173 。`dev` 会先同步规范数据并生成布局 Token。

## 构建与检查

在 `sage-showcase/` 内运行：

```sh
corepack pnpm typecheck
corepack pnpm exec vite build
corepack pnpm check:design
```

`corepack pnpm build` 会依次同步数据、生成 Token、执行设计合规检查、类型检查并打包；其中设计报告脚本需要系统提供 `python` 命令，合规检查不通过会中止构建。

`public/downloads/` 与 `public/brand-assets/` 中的下载包属于页面运行资源，应随代码保留。
