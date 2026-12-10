# 书生 IP 品牌规范独立页面

这是从设计系统工作台中整理的当前 IP 规范页面，包含页面源码、组件库源码、设计 Token、当前三视图、首屏视频及使用规范和案例图片。原工作台的侧栏和其他页面已移除，页面导航及内容保留。

## 运行

需要 Node.js 20+ 和 pnpm 10。

```bash
pnpm install
pnpm dev
```

打开终端显示的本地地址。构建检查使用 `pnpm build`。

## 修改入口

- `src/IpUsageView.tsx` 为页面结构及右侧目录。
- `src/ip/content.json` 为文案和素材引用。
- `src/ip/ip.module.css` 为页面样式。
- `src/ip/IdentityPreview.tsx` 为三视图和局部放大交互。
- `src/ip/ScholarGreeting.tsx` 为首屏问候视频，刷新后播放一次。
- `src/ip/Sections.tsx`、`FigmaGuidelineFigures.tsx`、`StyleBoards.tsx` 分别负责应用场景、规范图示和风格展示。
- `public/ip-assets/` 保存页面使用的素材。
- `packages/` 包含页面使用的本地组件与图标库。

现有案例区使用项目内的任务引导和月面远眺素材进行展示。修改时保留书生形象比例与透明背景。
