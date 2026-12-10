# 高频组件调用契约

本文件只记录已核实的最小公共 API。证据为 `intern-inkstone` `develop` 提交 `b7621e74d4dd511a5e823d532ace49cb6c52af3e` 的公共导出与组件源码；公开 Storybook 对应条目仍为 `draft`，因此当前项目版本和公共 API 始终优先，冲突时停止并报告。

所有组件均从 `@inkstone/ui` 导入。不得从内部源码路径导入，不得用同名 class、注释或自定义 DOM 代替。

## SearchInput

用途：页面搜索输入、固定前置搜索图标、有值时清除。

```tsx
import { SearchInput } from '@inkstone/ui';

<SearchInput value={query} onChange={event => setQuery(event.target.value)} />
```

- 支持受控 `value/onChange`，也支持非受控 `defaultValue`；禁用和只读使用对应公共属性。
- 固定 Medium 尺寸、搜索前缀和清除行为。调用方不得传入 `size`、`variant`、`prefix`、`suffix`、`allowClear`、前后附加区或内部 `classNames/styles`。
- 聚焦只使用组件既有边框状态，不新增 `box-shadow` 外发光。
- 禁止用 `<input>` 加 `.search-box`、自绘搜索图标或清除按钮重造。

## PillTabs

用途：单选分类或筛选条，只负责标签列表；调用方根据选中值切换内容。

```tsx
import { PillTabs } from '@inkstone/ui';

<PillTabs
  aria-label="资源领域"
  items={[{ value: 'all', label: '全部' }, { value: 'science', label: '科学', count: 12 }]}
  value={domain}
  onValueChange={setDomain}
/>
```

- 使用 `items/value/defaultValue/onValueChange`；选项支持 `label/count/disabled`。
- 选中样式、方向键、Home/End 和禁用项跳过由组件负责。
- 不添加下划线、边框、滑动指示条或位移动画；窄窗口使用组件既有横向滚动，不换行。
- 禁止用一组原生 `<button>` 加 `.pill.is-active` 重造。

## FilterChip

用途：可切换的筛选条件；与 PillTabs 的单选分类职责不同。

```tsx
import { FilterChip } from '@inkstone/ui';

<FilterChip selected={selected} onClick={() => setSelected(!selected)}>
  已开放
</FilterChip>
```

- 使用 `selected` 表示选中，组件同步 `aria-pressed`。
- 图标通过 `icon` 传入，并使用 `@inkstone/icons` 的已导出图标。
- 筛选组应按当前项目或公开 Storybook 的 Filter Group 模式组织，不自行发明组内间距和状态样式。
- 禁止用普通按钮加自定义选中背景替代。

## Sidebar 菜单族

公共导出包括 `SidebarGroup`、`SidebarGroupLabel`、`SidebarMenu`、`SidebarMenuItem`、`SidebarMenuButton`、`SidebarMenuAction` 和 `SidebarMenuBadge`。

```tsx
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from '@inkstone/ui';

<SidebarGroup>
  <SidebarMenu>
    <SidebarMenuItem>
      <SidebarMenuButton isActive={current === 'discover'}>
        发现
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</SidebarGroup>
```

- 当前项使用 `SidebarMenuButton.isActive`，组件提供选中底色并默认设置 `aria-current="page"`。
- 路由跳转通过 `render={<Link … />}` 使用宿主链接；不得再包一层手写导航按钮。
- 行首图标、文字省略、行尾操作和状态标记沿用菜单族结构。
- 该组件族只负责侧栏菜单，不提供外壳、收起、拖拽宽度或 Provider。外壳宽度、边框、页脚和收起行为必须继承当前产品页面壳；不得自行新增 `--sidebar-width` 或 `.nav-item.is-active`。
- Figma 的 `Web-Sidebar` 与代码 `Sidebar` 菜单族不是可自动等同的同义词；无法确认映射时标记待确认。

## 证据与验收

1. 交付列出真实导入、组件调用文件与行号，以及使用的 Props。
2. 运行 `python <skill-dir>/scripts/check_project_compliance.py <项目目录>`；原生控件替代、缺少组件导入或失效 CSS 变量必须处理。
3. 人工检查搜索聚焦/清除、分类键盘切换、筛选 `aria-pressed`、侧栏当前项及明暗主题。
4. 本文件不是完整 Props 数据库；未列出的能力不得自行推断。
