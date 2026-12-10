# IP 品牌规范

原生 React 页面入口：`src/IpUsageView.tsx`，展示站地址 `?theme=light#ip`。

- `content.json`：介绍、三视图、风格、产品与运营场景、规则、素材分组及维护说明。
- `Sections.tsx`：内容区块、场景 Tab、素材分类和下载。
- `Companion.tsx`：按章节切换 GIF、加载失败静态回退、圆形裁切与拖动；支持键盘方向键移动及系统减弱动效。
- `ip.module.css`：局部样式，消费展示站语义 Token，随展示站主题切换。
- `assets.ts`：将原素材别名映射到 `public/ip-assets`，兼容 Vite 的部署基础路径。

章节地址使用 `ip-section` 查询参数，保留展示站既有的 `#ip` 路由及主题参数。支持刷新、前进和后退。伴读和滚动监听随页面卸载清理。

素材分类默认折叠，文件单独下载；如有正式共享目录，可在 `content.json` 对应分组的 `directoryUrl` 中填写链接。

根目录的 `src/brand` 与 `public/brand-guidelines` 保留为迁移前的预览版本，后续展示站的 IP 修改以本目录与 `IpUsageView.tsx` 为准。
