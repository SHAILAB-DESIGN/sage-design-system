import { useEffect, useId, useMemo, useState, type CSSProperties } from 'react';
import {
    Button,
    Callout,
    Checkbox,
    FormField,
    Input,
    Pagination,
    PillTabs,
    Progress,
    SearchInput,
    Select,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    Switch,
    Table,
    Tag,
    type TableColumnsType,
} from '@inkstone/ui';
import {
    fontTokens,
    roles,
    spacingTokens,
    type ThemeRole,
} from './showcase-data';
import {
    baselineThemes,
    type ThemeMode,
    type ThemeValues,
} from './theme-lab';
import styles from './app.module.css';

const GROUP_LABELS: Record<string, string> = {
    surface: '表面与背景',
    text: '文字',
    border: '边框',
    action: '操作与品牌',
    status: '状态',
    sidebar: '侧栏',
    chart: '图表',
    category: '业务分类',
    compat: '兼容变量',
};

interface TokenGroup {
    /** 页面锚点 id，与左侧导航一一对应。 */
    id: string;
    label: string;
    entries: Array<[string, ThemeRole]>;
}

/** 只保留组件里真实生效的颜色角色，按固定顺序分成可锚点定位的分组。 */
const TOKEN_GROUPS: TokenGroup[] = Object.entries(GROUP_LABELS)
    .map(([groupId, label]) => ({
        id: `token-color-${groupId}`,
        label,
        entries: Object.entries(roles).filter(([, role]) => (
            role.componentCss === 'present' && role.group === groupId
        )),
    }))
    .filter(group => group.entries.length > 0);

function previewVariables(values: ThemeValues): CSSProperties {
    return Object.fromEntries(
        Object.entries(values).map(([name, value]) => [`--${name}`, value]),
    ) as CSSProperties;
}

interface PreviewResource {
    key: string;
    name: string;
    description: string;
    owner: string;
    status: '运行中' | '已完成' | '待检查';
    updated: string;
    shared: boolean;
}

export function BusinessPreview({ values, label }: { values: ThemeValues; label: string }): React.JSX.Element {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const [page, setPage] = useState(1);
    const [opened, setOpened] = useState('');
    const [workflowName, setWorkflowName] = useState('');
    const [workflowType, setWorkflowType] = useState('analysis');
    const [autoShare, setAutoShare] = useState(true);
    const [notification, setNotification] = useState(true);
    const previewId = useId();
    const nameId = `${previewId}-workflow-name`;
    const typeId = `${previewId}-workflow-type`;
    const resources: PreviewResource[] = [
        { key: 'analysis', name: '实验数据分析', description: '整理实验数据并生成可追溯的结论。', owner: '陈研究员', status: '运行中', updated: '刚刚', shared: true },
        { key: 'literature', name: '文献综述助手', description: '汇总论文资料并提取关键证据。', owner: '林博士', status: '已完成', updated: '12 分钟前', shared: true },
        { key: 'content', name: '内容研究助手', description: '整理资料并保留引用来源。', owner: '周编辑', status: '待检查', updated: '1 小时前', shared: false },
        { key: 'report', name: '每周研究简报', description: '聚合项目进度并生成团队简报。', owner: '科研平台', status: '已完成', updated: '昨天', shared: true },
    ];
    const filtered = resources.filter(resource => {
        const normalized = query.trim();
        const matchesQuery = !normalized || `${resource.name} ${resource.description} ${resource.owner}`.includes(normalized);
        return matchesQuery && (category === 'all' || resource.shared);
    });
    const pageSize = 3;
    const pageCount = Math.ceil(filtered.length / pageSize);
    const currentPage = Math.min(page, Math.max(1, pageCount));
    const columns: TableColumnsType<PreviewResource> = [
        {
            title: '工作流',
            dataIndex: 'name',
            key: 'name',
            render: (_, resource) => <div className={styles.previewTableName}><strong>{resource.name}</strong><span>{resource.description}</span></div>,
        },
        { title: '负责人', dataIndex: 'owner', key: 'owner' },
        { title: '状态', dataIndex: 'status', key: 'status', render: (status: PreviewResource['status']) => <Tag>{status}</Tag> },
        { title: '更新时间', dataIndex: 'updated', key: 'updated' },
    ];

    return (
        <div className={styles.previewExample}>
            <span className={styles.previewExampleLabel}>{label}</span>
            <div className={styles.themePreview} style={previewVariables(values)}>
                <div className={styles.previewAppHeader}>
                    <div>
                        <strong>科学工作流</strong>
                        <p>查找、复用并共享团队工作流</p>
                    </div>
                    <div className={styles.previewPageActions}>
                        <Button variant="secondary" size="sm" onClick={() => setOpened('本周运行报告已生成')}>运行报告</Button>
                        <Button variant="primary" size="sm" onClick={() => document.getElementById(nameId)?.focus()}>新建工作流</Button>
                    </div>
                </div>
                <div className={styles.previewMetricGrid}>
                    <div><span>可用工作流</span><strong>24</strong></div>
                    <div><span>团队共享</span><strong>12</strong></div>
                    <div><span>本周运行</span><strong>86</strong></div>
                </div>
                <div className={styles.previewFilterBar}>
                    <SearchInput
                        aria-label={`${label}搜索框`}
                        placeholder="搜索工作流、用途或负责人"
                        value={query}
                        onChange={event => {
                            setQuery(event.target.value);
                            setPage(1);
                        }}
                    />
                    <PillTabs
                        aria-label={`${label}分类`}
                        value={category}
                        onValueChange={value => {
                            setCategory(value);
                            setPage(1);
                        }}
                        items={[{ value: 'all', label: '全部' }, { value: 'shared', label: '团队共享' }]}
                    />
                </div>
                <div className={styles.previewContentGrid}>
                    <section className={styles.previewPanel}>
                        <div className={styles.previewPanelHeading}>
                            <div><strong>最近工作流</strong><span>{filtered.length} 个匹配结果</span></div>
                            <Button variant="ghost" size="sm" onClick={() => setOpened('工作流列表已刷新')}>刷新</Button>
                        </div>
                        <Table
                            aria-label={`${label}工作流列表`}
                            columns={columns}
                            dataSource={filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)}
                            pagination={false}
                            size="small"
                            scroll={{ x: 'max-content' }}
                        />
                        <div className={styles.previewPagination}>
                            <span>每页 {pageSize} 项</span>
                            <Pagination
                                page={currentPage}
                                pageCount={pageCount}
                                onPageChange={setPage}
                                size="small"
                                aria-label={`${label}工作流分页`}
                                previousLabel="上一页"
                                nextLabel="下一页"
                                pageLabel={value => `第 ${value} 页`}
                            />
                        </div>
                        <div className={styles.previewProgressList}>
                            <div><span>本周任务完成率</span><strong>68%</strong></div>
                            <Progress percent={68} size="small" />
                            <div><span>资料归档完整度</span><strong>92%</strong></div>
                            <Progress percent={92} size="small" />
                        </div>
                    </section>
                    <div className={styles.previewSideStack}>
                        <section className={styles.previewPanel}>
                            <div className={styles.previewPanelHeading}>
                                <div><strong>创建工作流</strong><span>真实表单组件</span></div>
                            </div>
                            <div className={styles.previewFormGrid}>
                                <FormField label="工作流名称" htmlFor={nameId} required>
                                    <Input id={nameId} value={workflowName} onChange={event => setWorkflowName(event.target.value)} placeholder="输入名称" />
                                </FormField>
                                <FormField label="工作流类型" htmlFor={typeId}>
                                    <Select
                                        id={typeId}
                                        className={styles.previewFullWidth}
                                        value={workflowType}
                                        onChange={setWorkflowType}
                                        options={[
                                            { value: 'analysis', label: '数据分析' },
                                            { value: 'research', label: '资料研究' },
                                            { value: 'report', label: '报告生成' },
                                        ]}
                                    />
                                </FormField>
                                <FormField group label="协作与通知">
                                    <div className={styles.previewChoiceStack}>
                                        <Checkbox checked={notification} onChange={event => setNotification(event.target.checked)}>完成时通知我</Checkbox>
                                        <label className={styles.previewSwitchRow}>
                                            <span>自动共享给团队</span>
                                            <Switch aria-label="自动共享给团队" checked={autoShare} onChange={setAutoShare} />
                                        </label>
                                    </div>
                                </FormField>
                            </div>
                            <div className={styles.previewPageActions}>
                                <Button variant="secondary" size="sm" onClick={() => setWorkflowName('')}>清空</Button>
                                <Button variant="primary" size="sm" disabled={!workflowName.trim()} onClick={() => setOpened(`已创建草稿：${workflowName}`)}>创建草稿</Button>
                            </div>
                        </section>
                        <Callout tone="info" title={opened || '组件实时预览'}>
                            表格、表单、状态和操作均使用真实 Inkstone 组件。
                        </Callout>
                    </div>
                </div>
            </div>
        </div>
    );
}

/** 只读的颜色变量行：色块、中文名称、变量名和当前取值，不提供任何编辑入口。 */
function ColorTokenRow({
    name,
    role,
    value,
}: {
    name: string;
    role: ThemeRole;
    value: string;
}): React.JSX.Element {
    return (
        <div className={styles.tokenRow}>
            <span className={styles.compactSwatch} style={{ background: value }} aria-hidden="true" />
            <div className={styles.compactRoleName}>
                <strong>{role.label}</strong>
                <code>--{name}</code>
            </div>
            <Input
                aria-label={`${role.label}变量取值，只读`}
                aria-readonly="true"
                size="sm"
                value={value}
                readOnly
            />
        </div>
    );
}

/** 只读的字号/间距数值，单位固定为 px。 */
function ScaleTokenValue({ name, value }: { name: string; value: number }): React.JSX.Element {
    return (
        <div className={styles.scaleValueControl}>
            <Input
                aria-label={`${name} 取值，单位 px，只读`}
                aria-readonly="true"
                size="sm"
                value={String(value)}
                readOnly
            />
            <span aria-hidden="true">px</span>
        </div>
    );
}

const COLOR_SECTION_ITEMS = TOKEN_GROUPS.map(group => ({ id: group.id, label: group.label }));

const SCALE_SECTION_ITEMS = [
    { id: 'token-font-size', label: '字号' },
    { id: 'token-spacing', label: '间距' },
];

const PREVIEW_SECTION_ITEMS = [
    { id: 'token-preview', label: '业务效果预览' },
];

const SECTION_ITEMS = [...COLOR_SECTION_ITEMS, ...SCALE_SECTION_ITEMS, ...PREVIEW_SECTION_ITEMS];

function NavGroup({
    label,
    items,
    activeSection,
    onSelect,
}: {
    label: string;
    items: Array<{ id: string; label: string }>;
    activeSection: string;
    onSelect: (id: string) => void;
}): React.JSX.Element {
    return (
        <SidebarGroup>
            <SidebarGroupLabel>{label}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map(item => (
                    <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                            isActive={activeSection === item.id}
                            onClick={() => onSelect(item.id)}
                        >
                            <span>{item.label}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}

export default function TokensView({ theme }: { theme: ThemeMode }): React.JSX.Element {
    const [activeSection, setActiveSection] = useState(SECTION_ITEMS[0].id);

    const values = baselineThemes[theme];
    const scaleValues = useMemo(() => Object.fromEntries(
        [...fontTokens, ...spacingTokens].map(token => [token.path.join('.'), Number(token.value)]),
    ), []);
    const previewValues = useMemo(() => ({
        ...values,
        ...Object.fromEntries([...fontTokens, ...spacingTokens].map(token => {
            const name = token.path.at(-1) ?? token.path.join('.');
            const variable = token.path[0] === 'Spacing' ? `spacing-${name}` : `font-size-${name}`;
            return [variable, `${scaleValues[token.path.join('.')]}px`];
        })),
    }), [scaleValues, values]);

    useEffect(() => {
        const sections = SECTION_ITEMS
            .map(item => document.getElementById(item.id))
            .filter((section): section is HTMLElement => Boolean(section));
        if (!sections.length) return;
        const visible = new Set<string>();
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const target = entry.target as HTMLElement;
                if (entry.isIntersecting) visible.add(target.id);
                else visible.delete(target.id);
            });
            const current = SECTION_ITEMS.filter(item => visible.has(item.id)).at(-1);
            if (current) setActiveSection(current.id);
        }, { rootMargin: '-10% 0px -70% 0px', threshold: 0 });
        sections.forEach(section => observer.observe(section));
        return () => observer.disconnect();
    }, []);

    function scrollToSection(id: string): void {
        setActiveSection(id);
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return (
        <div className={styles.themeStudio}>
            <div className={styles.schemeLayout}>
                <aside className={styles.schemeToc} aria-label="Token 页面锚点">
                    <NavGroup
                        label="颜色"
                        items={COLOR_SECTION_ITEMS}
                        activeSection={activeSection}
                        onSelect={scrollToSection}
                    />
                    <NavGroup
                        label="字号与间距"
                        items={SCALE_SECTION_ITEMS}
                        activeSection={activeSection}
                        onSelect={scrollToSection}
                    />
                    <NavGroup
                        label="预览"
                        items={PREVIEW_SECTION_ITEMS}
                        activeSection={activeSection}
                        onSelect={scrollToSection}
                    />
                </aside>

                <div className={styles.schemeDocument}>
                    {TOKEN_GROUPS.map(group => (
                        <section
                            key={group.id}
                            id={group.id}
                            data-token-section
                            className={styles.tokenGroupSection}
                        >
                            <header className={styles.tokenGroupHead}>
                                <h2>{group.label}</h2>
                                <Tag>{group.entries.length} 个变量</Tag>
                            </header>
                            <div className={styles.tokenGroupRows}>
                                {group.entries.map(([name, role]) => {
                                    const value = values[name];
                                    if (!value) return null;
                                    return <ColorTokenRow key={name} name={name} role={role} value={value} />;
                                })}
                            </div>
                        </section>
                    ))}

                    <section id="token-font-size" data-token-section className={styles.tokenGroupSection}>
                        <header className={styles.tokenGroupHead}>
                            <h2>字号</h2>
                            <Tag>{fontTokens.length} 个层级</Tag>
                        </header>
                        <p className={styles.tokenGroupNote}>业务页面默认 14px；12–13px 仅用于必要辅助信息。</p>
                        <div className={styles.compactScaleList}>
                            {fontTokens.map(token => {
                                const path = token.path.join('.');
                                const tokenName = token.path.at(-1) ?? path;
                                const variable = `--font-size-${tokenName}`;
                                const value = scaleValues[path];
                                return (
                                    <div
                                        key={path}
                                        className={styles.compactScaleRow}
                                        style={previewVariables({ [`font-size-${tokenName}`]: `${value}px` })}
                                    >
                                        <code>{variable}</code>
                                        {value >= 12
                                            ? <span style={{ fontSize: `var(--font-size-${tokenName})` }}>端砚 Design</span>
                                            : <span>仅保留记录</span>}
                                        <ScaleTokenValue name={tokenName} value={value} />
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section id="token-spacing" data-token-section className={styles.tokenGroupSection}>
                        <header className={styles.tokenGroupHead}>
                            <h2>间距</h2>
                            <Tag>{spacingTokens.length} 个阶梯</Tag>
                        </header>
                        <p className={styles.tokenGroupNote}>同一语义层级使用同一 Token，不按模块临时改值。</p>
                        <div className={styles.compactScaleList}>
                            {spacingTokens.map(token => {
                                const path = token.path.join('.');
                                const tokenName = token.path.at(-1) ?? path;
                                const variable = `--spacing-${tokenName}`;
                                const value = scaleValues[path];
                                return (
                                    <div
                                        key={path}
                                        className={styles.compactSpacingRow}
                                        style={previewVariables({ [`spacing-${tokenName}`]: `${value}px` })}
                                    >
                                        <code>{variable}</code>
                                        <div className={styles.spacingTrack}>
                                            <div className={styles.spacingBar} style={{ width: `var(--spacing-${tokenName})` }} />
                                        </div>
                                        <ScaleTokenValue name={tokenName} value={value} />
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section id="token-preview" data-token-section className={styles.schemePreviewSection}>
                        <div className={styles.previewModule}>
                            <div className={styles.previewHeading}>
                                <div>
                                    <h2>业务效果预览</h2>
                                    <span>当前：Inkstone 组件快照基线 · {theme === 'light' ? '浅色' : '深色'}</span>
                                </div>
                            </div>
                            <div className={styles.previewSingle}>
                                <BusinessPreview values={previewValues} label="Inkstone 组件快照基线" />
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
