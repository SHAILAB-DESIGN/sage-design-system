# Skill 在线文档请求统计

在现有 Umami 站点的 Events 中选 skill_doc_request，再按 Event properties 中的 skill 查看事件次数。使用事件数，访客数无法代表请求数。每次经 Worker 成功取得 200 文档的 GET 尝试发一个事件。重复读取、机器人访问可能增加计数，缓存、DNT、GPC、预取、旧直链和离线读取可能减少计数。统计无法判断模型是否执行了 Skill。

Worker 只发送固定站点信息、规范路径及 Skill 名称，不转发用户的 IP、User-Agent、查询参数、提示词或文档正文。Cloudflare 作为请求处理方仍会接触网络请求。统计上报失败不重试，不影响读取。

## 发布与回退

在 sage-showcase 目录执行。使用已授权的 Cloudflare 账号，先确认同名 Worker 的归属。

1. 运行 `node --test worker/index.test.mjs` 和 `npx wrangler@4 deploy --config worker/wrangler.jsonc --dry-run`。
2. 运行 `npx wrangler@4 deploy --config worker/wrangler.jsonc`。新增 Skill 时也需重新部署以更新清单。
3. 使用 DNT 请求头对照线上 GitHub Pages 原文检查所有 /skills/<name>/SKILL.md，并核验相对下载链接。再发送一次普通 GET，在 Umami 检查 skill_doc_request 的 skill 属性。
4. 将 GitHub Actions 仓库变量 VITE_SKILL_DOCS_BASE_URL 设为已验证的 Worker HTTPS 根地址，重新运行 main 的 deploy-pages.yml。检查 With AI、主题页及 skills.md 链接。
5. 回退时删除该变量并重新发布 Pages。保留 Worker 让之前复制的链接继续可用。
