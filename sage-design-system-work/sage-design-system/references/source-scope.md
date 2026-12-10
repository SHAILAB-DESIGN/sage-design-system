# 资料来源与适用边界

## 来源

- 设计系统 Figma 文件 key：`EnDl2lL8zsKVPyRDR5zIpS`。
- 组件参考由两份已回填 Figma 的描述文档整理：`components-core.md` 含 80 个节点条目，`components-supplement.md` 含 76 个 Component 节点条目。
- 描述综合自项目 Figma 与公开 Storybook；图标全局政策与注册例外见 `icons.md`，不提供完整图标目录。
- 公开 Storybook 根地址为 `https://static.openxlab.org.cn/resource-packages/inkstone/ui/storybook/`；`component-manifest.json` 是其 59 个组件分组、218 个 Stories 的静态目录快照，生成时间见文件 `generatedAt`。
- `theme-role-map.json` 提取自用户提供的 Inkstone 主题配置器，记录颜色语义和别名关系，不含默认色值；组件覆盖及差异对照基于 `intern-inkstone` 提交 `b7621e74d4dd511a5e823d532ace49cb6c52af3e`。它是辅助参考，不替代项目代码、Figma 或公开 Storybook。

## 边界

- 156 个节点条目是当前资料快照，不代表 Figma 永久全量覆盖；新增或重构组件后需同步更新。
- 节点条目可能包含完整组件、内部子组件、Frame 或页面模板，使用时遵守条目中的父级关系。
- 除已明确的 `@inkstone/icons` 图标入口外，本 Skill 未内置其他项目代码包名或组件导入路径；使用前仍须核对当前项目依赖和实际导出。
- 双主题 Token 数值仅以 Skill 内置的 `assets/sage-design-tokens.light-dark.json` 为准；具体主题映射、别名和数值单位转换规则见 `tokens.md`。配置器默认值及其预设不属于该事实源。
- 颜色语义参考中的 `not-in-snapshot` 只表示变量未出现在所核对的组件 CSS 快照，不表示它无效；`sourcePalette` 也只是配置器元数据，未经 Figma 或项目代码核实不得作为映射事实。
- 公开 Storybook 可用于理解行为，但不能替代当前项目代码的实际公共 API；查询流程见 `public-storybook.md`，无仓库权限时的项目核查见 `project-integration.md`。
- Manifest 的目录、Docs/Story ID 和状态标签来自公开 `index.json`；`packageName`、`importName`、`publicProps` 等字段为 `null` 时表示本清单未提取或未核实，不表示组件没有这些 API。已核实的局部公共 API 见 `component-contracts.md`。
- Figma 与参考文档冲突时，先核实最新设计与项目实现，不静默选择任意一方。
- 标注为“Ant Design 通用补充”的内容是通用建议，未经项目确认不得作为硬性验收依据。

## 维护

新增组件时补充用途、适用与禁用场景、Variants/States、父子关系、关键交互和对应代码组件。变更 Token 或组件行为时同步更新 Figma、Storybook、代码与本 Skill，避免多套规则漂移。

以下命令均以 Skill 根目录为工作目录：

- 刷新公开组件目录：`python scripts/build_component_manifest.py`。
- 从独立主题配置器重建颜色语义映射：`python scripts/build_theme_role_map.py <配置器.html>`；需要组件覆盖与差异对照时，增加 `--component-css <tokens.css> --component-commit <完整提交>`。
- Token 更新后运行：`python scripts/check_tokens.py`。
- 修改检查器或主题映射后运行回归测试：`python -m unittest discover -s scripts -p "test_*.py"`。
