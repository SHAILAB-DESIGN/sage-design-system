# 品牌规范模块

本模块保留为迁移前的预览。IP 规范已迁入 `sage-showcase/src/IpUsageView.tsx` 及 `sage-showcase/src/ip/`，后续展示站修改请维护原生 React 页面；接入方式见 `sage-showcase/src/ip/README.md`。

当前基于 Gemini 文件 sage_design_system(1).html，采用 React 入口加载独立 HTML 页面。页面样式与脚本在 iframe 内运行，主题和路由通过校验来源的 postMessage 与宿主同步。

## 继续修改

- public/brand-guidelines/content.js 维护介绍、角色规则、应用场景、素材清单。
- public/brand-guidelines/styles.css 维护品牌页样式。
- public/brand-guidelines/assets/ 保存实际图片与视频。
- public/brand-guidelines/assets.js 维护素材别名到相对文件路径的映射。
- public/brand-guidelines/app.js 维护原 Gemini 页面的三视图、章节和伴读交互。
- bridge.js 与 BrandGuidelines.tsx 负责宿主接入。

页面入口为 #/brand/ip，品牌标识入口为 #/brand/brand。章节链接支持刷新和浏览器前进后退。public/brand-guidelines/index.html 也可以在 HTTP 服务下独立打开。

图片与视频已从原文件的内嵌数据拆出，使用实际的 WebP、WebM 和 SVG 格式。替换素材时同时核对 content.js 中的格式、尺寸与下载文件名。

## 同事补齐展示站源码后

1. 同步目标分支的最新源码，检查已有品牌模块、路由和主题接口。
2. 迁入 src/brand 与 public/brand-guidelines 两个目录，素材路径保持一致。
3. 在目标页面入口导入 BrandGuidelines，传入 mode、path、onMode 与 onNavigate。必要时适配路由格式。
4. 参考当前 src/App.tsx 的品牌入口改动，将导航和路由接入目标宿主。
5. 核对宿主的顶部布局，调整 BrandGuidelines.module.css 的视口高度。目前宿主顶部为 60px。
6. 运行目标项目的构建与静态检查，验收深浅色同步、章节链接、前进后退、视图切换、视频与下载，以及原组件页。

当前主题桥接同步 light/dark 模式。独立品牌页使用自己的品牌 Token，宿主主题配置器中的自定义色值和字体暂未映射。需要原生 React 组件或完整 Token 联动时，应在展示站源码补齐后继续适配。

当前仓库的全量 lint 在 sage-demo-template 中存在既有示例 Hook 错误，需与本模块检查结果分别核对。
