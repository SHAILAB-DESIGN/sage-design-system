# 公开 Storybook 查询规则

## 入口

- 站点根地址：`https://static.openxlab.org.cn/resource-packages/inkstone/ui/storybook/`
- 欢迎文档：`index.html?path=/docs/%E6%8C%87%E5%8D%97-%E6%AC%A2%E8%BF%8E--docs`
- 机器可读目录：`index.json`
- 本地静态目录：`component-manifest.json`

公开 Storybook 是无仓库权限时的在线实现参考，不是当前项目代码的替代品。

## 按需查询流程

1. 先在 `component-manifest.json` 按组件英文名、分类或标题定位 Docs 和 Stories。
2. 本地清单没有目标或需要更新时，读取 `index.json`，按 `title`、`type` 和 `id` 定位条目。
3. 只读取任务相关组件，不批量抓取整个站点。
4. 阅读 Docs：`iframe.html?id=<story-id>&viewMode=docs`，提取明确展示的用途、导入、Props、Variants、默认值、示例、状态和设计链接。
5. 需要核对渲染或交互时，阅读独立 Story：`iframe.html?id=<story-id>&viewMode=story`。
6. 将公开信息与当前项目依赖、已有导入和公共 API 核对；冲突时保留项目事实并报告差异。
7. 记录实际使用的 Docs/Story URL 和查询日期；未展示的信息保持未知。

## 字段与证据边界

- `index.json` 可证明目录、标题、Docs/Story ID、构建元数据和状态标签，不证明完整 Props。
- Docs 中明确展示的导入和 Props 可作为公开证据；没有展示时不得根据组件名或 Story 名推断。
- Story 的存在可证明该示例被公开，不证明其 API 稳定、已批准或覆盖全部状态。
- `status-draft`、`待验收` 等标记必须保留，不得描述为稳定、正式通过或 `approved`。
- 普通文本抓取无法获得正文时，可使用能执行 JavaScript 的浏览器；仍无法读取则报告不可达，不能编造内容。
- 公开站点不能证明私有源码路径、仓库测试、CI 或未公开的内部 API。

## 离线回退与维护

网站不可达或用户离线时，使用 `component-manifest.json` 和组件描述快照，并披露 `generatedAt` 及无法在线复核的限制。

需要刷新静态目录时，在 Skill 根目录运行：

```bash
python scripts/build_component_manifest.py
```

该脚本只从公开 `index.json` 更新目录、Docs、Stories 和状态。它会保留已有组件的 `packageName`、`importName`、`publicProps`、`figmaNodeIds` 和 `apiEvidence` 字段，但这些字段只有在另行核实后才能填写；`null` 表示未知，不是空 API。
