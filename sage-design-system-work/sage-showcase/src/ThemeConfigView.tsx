import { useEffect, useRef, useState } from 'react';
import {
    ArrowUpIcon,
    BookOpenIcon,
    CheckIcon,
    ClockIcon,
    CopyIcon,
    DatabaseIcon,
    DownloadIcon,
    FileTextIcon,
    FolderKanbanIcon,
    LayoutDashboardIcon,
    MessageSquareTextIcon,
    PlusIcon,
    Redo2Icon,
    RotateCcwIcon,
    ShieldCheckIcon,
    SparklesIcon,
    TrendingUpIcon,
    Undo2Icon,
    UploadIcon,
} from '@inkstone/icons';
import { ConfigProvider } from 'antd';
import { trackEvent } from './analytics';
import { onlinePrompt, THEME_SKILL } from './skill-links';
import { loadSavedThemePresets, matchesSavedTheme, saveThemePreset, SAVED_PRESET_KEY_PREFIX } from './saved-theme-presets';
import {
    Avatar,
    Button,
    Callout,
    Checkbox,
    Collapse,
    Empty,
    FormField,
    Input,
    ListItem,
    Modal,
    ModalFooter,
    PanelHeader,
    PillTabs,
    Progress,
    ScrollArea,
    SearchInput,
    Select,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    Slider,
    Switch,
    Table,
    Tag,
    Tooltip,
    Upload,
    type TableColumnsType,
} from '@inkstone/ui';
import {
    activeThemePreset,
    applyBrand,
    applyThemePreset,
    brandPalette,
    defaultRoles,
    defaultSettings,
    effectiveMode,
    effectiveRoles,
    parseSettings,
    roleGroups,
    roleKeys,
    roleRules,
    themePresets,
    themePreviewAntd,
    themePreviewStyle,
    themePreviewValues,
    type Mode,
    type RoleColors,
    type RoleKey,
    type Settings,
} from './theme-config-model';
import styles from './app.module.css';

const STORAGE_KEY = 'sage-showcase-theme-config-v1';
const BASIC_GROUPS: Array<{ name: string; roles: RoleKey[] }> = [
    { name: '背景与表面', roles: ['canvas', 'surface', 'elevated', 'fill'] },
    { name: '文字与边框', roles: ['text', 'textSecondary', 'textMuted', 'border', 'inputBorder'] },
    { name: '操作与交互', roles: ['primary', 'primaryHover', 'primaryText', 'link', 'selection', 'ring'] },
    { name: '语义色', roles: ['success', 'warning', 'error', 'info'] },
];
const QUICK_COLORS = ['#1554a8', '#8c40bf', '#359b8b', '#6e8a49', '#c58d3d', '#c96b68', '#667085'];
const TITLE_FONTS = ['Source Han Serif CN', 'Noto Serif SC', 'Songti SC', 'PingFang SC'];
const PRESET_SWATCH_ROLES = ['canvas', 'surface', 'primary', 'link'] as const;

type PresetOption = { value: string; label: string; colors: RoleColors };
type PresetSelectOption = PresetOption | { label: string; options: PresetOption[] };

function ThemePresetLabel({ name, colors }: { name: string; colors: RoleColors }): React.JSX.Element {
    return (
        <span className={styles.themeConfigPresetLabel}>
            <span className={styles.themeConfigPresetName}>{name}</span>
            <span className={styles.themeConfigPresetSwatches} aria-hidden="true">
                {PRESET_SWATCH_ROLES.map(role => (
                    <span key={role} className={styles.themeConfigPresetSwatch} style={{ backgroundColor: colors[role] }} />
                ))}
            </span>
        </span>
    );
}

function loadSettings(): Settings {
    try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        return stored ? parseSettings(JSON.parse(stored)) : defaultSettings();
    } catch {
        return defaultSettings();
    }
}

function ColorControl({
    role,
    value,
    modified,
    onChange,
    onReset,
}: {
    role: RoleKey;
    value: string;
    modified: boolean;
    onChange: (value: string) => void;
    onReset: () => void;
}): React.JSX.Element {
    const [draft, setDraft] = useState(value);
    const [error, setError] = useState('');
    const metadata = roleRules[role];

    useEffect(() => {
        setDraft(value);
        setError('');
    }, [value]);

    function commit(): void {
        const next = draft.trim();
        if (next === value) return;
        try {
            parseSettings({
                ...defaultSettings(),
                colors: { light: { [role]: next }, dark: {} },
            });
            onChange(next);
            setError('');
        } catch {
            setDraft(value);
            setError('颜色格式无效，已恢复');
        }
    }

    return (
        <div className={styles.themeConfigColorRow}>
            <Tooltip title={`${metadata.description} 源 Token：${metadata.source}；影响：${metadata.targets.join('、')}`}>
                <div className={styles.themeConfigColorName}>
                    <strong>{metadata.label}{modified ? <span>已修改</span> : null}</strong>
                    {error ? <span className={styles.inputError} role="alert">{error}</span> : null}
                </div>
            </Tooltip>
            <div className={styles.themeConfigColorInput}>
                <span className={styles.themeConfigSwatch} style={{ background: value }}>
                    {/^#[a-f\d]{6}$/i.test(value) ? (
                        <Input type="color" aria-label={`选择${metadata.label}颜色`} value={value} onChange={event => onChange(event.target.value)} />
                    ) : null}
                </span>
                <Input
                    aria-label={`${metadata.label}颜色值`}
                    variant="bare"
                    size="sm"
                    value={draft}
                    onChange={event => setDraft(event.target.value)}
                    onBlur={commit}
                    onKeyDown={event => {
                        if (event.key === 'Enter') event.currentTarget.blur();
                    }}
                />
            </div>
            <Tooltip title={`恢复源 Token：${metadata.source}`}>
                <Button
                    variant="ghost"
                    size="sm"
                    shape="circle"
                    icon={<RotateCcwIcon />}
                    aria-label={`恢复${metadata.label}默认值`}
                    disabled={!modified}
                    onClick={onReset}
                />
            </Tooltip>
        </div>
    );
}

function BrandControl({ value, onCommit }: { value: string; onCommit: (value: string) => void }): React.JSX.Element {
    const [draft, setDraft] = useState(value);
    useEffect(() => setDraft(value), [value]);
    function commit(): void {
        const next = draft.trim();
        if (/^#[a-f\d]{6}$/i.test(next)) onCommit(next);
        else setDraft(value);
    }
    return (
        <div className={styles.themeConfigBrandRow}>
            <span className={styles.themeConfigBrandSwatch} style={{ background: value }}>
                <Input type="color" aria-label="选择品牌色" value={value} onChange={event => onCommit(event.target.value)} />
            </span>
            <Input aria-label="品牌颜色值" size="sm" value={draft} onChange={event => setDraft(event.target.value)} onBlur={commit} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
            <span>HEX</span>
        </div>
    );
}

function FontControl({ id, value, onCommit }: { id: string; value: string; onCommit: (value: string) => void }): React.JSX.Element {
    const [draft, setDraft] = useState(value);
    const [error, setError] = useState('');

    useEffect(() => setDraft(value), [value]);

    function commit(): void {
        try {
            parseSettings({ ...defaultSettings(), sans: draft });
            onCommit(draft.trim());
            setError('');
        } catch {
            setDraft(value);
            setError('字体名称无效，已恢复原值');
        }
    }

    return (
        <>
            <Input id={id} value={draft} onChange={event => setDraft(event.target.value)} onBlur={commit} />
            {error ? <span className={styles.inputError} role="alert">{error}</span> : null}
        </>
    );
}

type PreviewProject = {
    key: string;
    name: string;
    lead: string;
    milestone: string;
    due: string;
    progress: number;
    status: '进行中' | '待评审' | '已完成';
};

const PREVIEW_PROJECTS: PreviewProject[] = [
    { key: '1', name: '多模态科研助手', lead: '林澈', milestone: '数据集验收', due: '12 月 08 日', progress: 72, status: '进行中' },
    { key: '2', name: '实验知识图谱', lead: '沈青', milestone: '本体评审', due: '12 月 12 日', progress: 46, status: '待评审' },
    { key: '3', name: '文献证据平台', lead: '陈研', milestone: '阶段成果整理', due: '12 月 18 日', progress: 88, status: '进行中' },
    { key: '4', name: '开放数据治理', lead: '周宁', milestone: '项目归档', due: '11 月 28 日', progress: 100, status: '已完成' },
];

function previewStatusTone(status: string): 'success' | 'info' | 'warning' | 'neutral' {
    if (status === '已完成' || status === '已同步') return 'success';
    if (status === '进行中' || status === '更新中') return 'info';
    if (status === '待评审' || status === '待处理') return 'warning';
    return 'neutral';
}

function ResearchPreview(): React.JSX.Element {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('all');
    const filtered = PREVIEW_PROJECTS.filter(project => {
        const matchesQuery = `${project.name}${project.lead}${project.milestone}`.includes(query.trim());
        const matchesFilter = filter === 'all' || (filter === 'active' ? project.status === '进行中' : project.status === '待评审');
        return matchesQuery && matchesFilter;
    });
    const average = Math.round(PREVIEW_PROJECTS.reduce((sum, project) => sum + project.progress, 0) / PREVIEW_PROJECTS.length);
    const columns: TableColumnsType<PreviewProject> = [
        { title: '研究项目', dataIndex: 'name', key: 'name', render: value => <strong>{String(value)}</strong> },
        { title: '负责人', dataIndex: 'lead', key: 'lead' },
        { title: '当前里程碑', dataIndex: 'milestone', key: 'milestone' },
        { title: '截止日期', dataIndex: 'due', key: 'due' },
        { title: '进度', dataIndex: 'progress', key: 'progress', width: 150, render: value => <Progress percent={Number(value)} /> },
        { title: '状态', dataIndex: 'status', key: 'status', render: value => <Tag tone={previewStatusTone(String(value))}>{String(value)}</Tag> },
    ];
    return (
        <div className={styles.themeCaseStack}>
            <PanelHeader
                title="科研工作台"
                subtitle="统一跟进项目、里程碑、风险与阶段成果"
                actions={<Tag tone="info">示例工作空间</Tag>}
            />
            <div className={styles.themeCaseMetrics}>
                <section><span>在研项目</span><strong>2</strong><small>共 4 个研究项目</small></section>
                <section><span>本月里程碑</span><strong>6</strong><small>4 个按计划推进</small></section>
                <section><span>待跟进风险</span><strong>2</strong><small>均需本周处理</small></section>
                <section><span>平均项目进度</span><strong>{average}%</strong><small>较上阶段 +8%</small></section>
            </div>
            <div className={styles.themeResearchGrid}>
                <section className={styles.themeCasePanel}>
                    <PanelHeader title="项目组合" meta={`${filtered.length} 项`} subtitle="按当前里程碑查看项目进展" size="sm" />
                    <div className={styles.themeCaseFilters}>
                        <SearchInput aria-label="搜索研究项目" placeholder="搜索项目、负责人或里程碑" value={query} onChange={event => setQuery(event.target.value)} />
                        <PillTabs
                            aria-label="研究项目状态筛选"
                            value={filter}
                            onValueChange={setFilter}
                            items={[{ value: 'all', label: '全部' }, { value: 'active', label: '进行中' }, { value: 'review', label: '待评审' }]}
                        />
                    </div>
                    <Table aria-label="研究项目列表" columns={columns} dataSource={filtered} pagination={false} size="small" scroll={{ x: 720 }} />
                </section>
                <div className={styles.themeCaseSideStack}>
                    <section className={styles.themeCasePanel}>
                        <PanelHeader title="风险与待办" meta="2 项" size="sm" />
                        <ListItem icon={<ClockIcon />} iconAlign="start" title="数据交付待确认" description="多模态科研助手 · 12 月 08 日" extra={<Tag tone="warning">本周</Tag>} />
                        <ListItem icon={<FileTextIcon />} iconAlign="start" title="评审材料待补充" description="实验知识图谱 · 责任人沈青" extra={<Tag tone="error">阻塞</Tag>} />
                    </section>
                    <section className={styles.themeCasePanel}>
                        <PanelHeader title="近期里程碑" subtitle="下一阶段成果验收" size="sm" />
                        <div className={styles.themeMilestone}><div><strong>数据集验收</strong><span>3 / 4 项完成</span></div><Progress percent={75} /></div>
                        <div className={styles.themeMilestone}><div><strong>阶段成果评审</strong><span>材料准备中</span></div><Progress percent={50} /></div>
                    </section>
                </div>
            </div>
        </div>
    );
}

const DASHBOARD_DATA = {
    '7d': { label: '近 7 天', start: '11-25', middle: '11-28', end: '12-01', desktop: [42, 55, 48, 68, 64, 82, 76], mobile: [30, 38, 45, 42, 58, 61, 69] },
    '30d': { label: '近 30 天', start: '11-02', middle: '11-16', end: '12-01', desktop: [28, 45, 38, 62, 54, 76, 68, 86, 78, 92], mobile: [22, 31, 42, 39, 55, 51, 66, 62, 75, 81] },
    quarter: { label: '本季度', start: '10 月', middle: '11 月', end: '12 月', desktop: [35, 52, 47, 68, 60, 82, 88], mobile: [24, 34, 46, 51, 65, 72, 84] },
} as const;

type DashboardRange = keyof typeof DASHBOARD_DATA;

function DashboardPreview(): React.JSX.Element {
    const [range, setRange] = useState<DashboardRange>('30d');
    const current = DASHBOARD_DATA[range];
    const columns: TableColumnsType<{ key: string; name: string; owner: string; updated: string; status: string }> = [
        { title: '文档与数据集', dataIndex: 'name', key: 'name', render: value => <strong>{String(value)}</strong> },
        { title: '负责人', dataIndex: 'owner', key: 'owner' },
        { title: '最近更新', dataIndex: 'updated', key: 'updated' },
        { title: '状态', dataIndex: 'status', key: 'status', render: value => <Tag tone={previewStatusTone(String(value))}>{String(value)}</Tag> },
    ];
    return (
        <div className={styles.themeCaseStack}>
            <PanelHeader
                title="研究数据总览"
                subtitle={`${current.label}的项目访问、资料使用与同步状态`}
                actions={<Button size="sm" icon={<DownloadIcon />}>导出报告</Button>}
            />
            <div className={styles.themeCaseMetrics}>
                <section><span>总访问量</span><strong>12,842</strong><small>较上一周期 +12.5%</small></section>
                <section><span>活跃项目</span><strong>24</strong><small>本周新增 3 个</small></section>
                <section><span>资料调用</span><strong>8,391</strong><small>桌面端占 56%</small></section>
                <section><span>同步成功率</span><strong>98.2%</strong><small>运行状态稳定</small></section>
            </div>
            <div className={styles.themeDashboardGrid}>
                <section className={styles.themeCasePanel}>
                    <PanelHeader
                        className={styles.themeDashboardTrendHeader}
                        title="访客趋势"
                        subtitle="桌面端与移动端独立序列"
                        size="sm"
                        actions={<PillTabs aria-label="看板时间范围" value={range} onValueChange={value => setRange(value as DashboardRange)} items={[{ value: '7d', label: '近 7 天' }, { value: '30d', label: '近 30 天' }, { value: 'quarter', label: '本季度' }]} />}
                    />
                    <div className={styles.themeChartLegend}><span><i data-series="desktop" />桌面端</span><span><i data-series="mobile" />移动端</span></div>
                    <div className={styles.themeTrendChart} role="img" aria-label={`${current.label}桌面端与移动端访问趋势`}>
                        {current.desktop.map((value, index) => (
                            <div className={styles.themeTrendDay} key={`${current.start}-${index}`}>
                                <div className={styles.themeTrendBars}>
                                    <i data-series="desktop" style={{ height: `${value}%` }}><span className={styles.themeChartValue}>桌面端 {value}</span></i>
                                    <i data-series="mobile" style={{ height: `${current.mobile[index]}%` }}><span className={styles.themeChartValue}>移动端 {current.mobile[index]}</span></i>
                                </div>
                                <small>{index === 0 ? current.start : index === current.desktop.length - 1 ? current.end : index === Math.floor(current.desktop.length / 2) ? current.middle : ''}</small>
                            </div>
                        ))}
                    </div>
                </section>
                <section className={styles.themeCasePanel}>
                    <PanelHeader title="访问设备" subtitle="同一数据集 · 未堆叠" size="sm" />
                    <div className={styles.themeDeviceSummary}><Avatar size="lg" icon={<TrendingUpIcon />} /><div><strong>49,838</strong><span>总访客</span></div></div>
                    <div className={styles.themeMilestone}><div><strong>桌面端</strong><span>24,828 · 49.8%</span></div><Progress percent={49.8} /></div>
                    <div className={styles.themeMilestone}><div><strong>移动端</strong><span>25,010 · 50.2%</span></div><Progress percent={50.2} /></div>
                    <Callout title="数据说明">固定示例数据，用于验证图表、进度和状态色。</Callout>
                </section>
            </div>
            <section className={styles.themeCasePanel}>
                <PanelHeader title="最近更新" meta="4 项" subtitle="项目文档与数据集的同步记录" size="sm" />
                <Table
                    aria-label="看板文档与数据集"
                    columns={columns}
                    dataSource={[
                        { key: '1', name: '科研文献库', owner: '林澈', updated: '10 分钟前', status: '已同步' },
                        { key: '2', name: '实验记录', owner: '沈青', updated: '32 分钟前', status: '更新中' },
                        { key: '3', name: '公开数据集', owner: '陈研', updated: '昨天 16:20', status: '已同步' },
                        { key: '4', name: '伦理审查材料', owner: '周宁', updated: '昨天 09:45', status: '待处理' },
                    ]}
                    pagination={false}
                    size="small"
                    scroll={{ x: 560 }}
                />
            </section>
        </div>
    );
}

type ChatMessage = { id: number; role: 'user' | 'assistant'; text: string };

const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
    { id: 1, role: 'user', text: '我准备开始一个新课题，如何系统地开展文献综述？' },
    { id: 2, role: 'assistant', text: '建议先明确研究问题，再统一文献的筛选与记录标准。\n\n1. 确定范围：写清研究对象、核心问题与时间范围。\n2. 建立证据表：记录研究设计、主要发现、局限与原文出处。\n3. 找到下一步：归纳共识与分歧，把资料不足的部分列为待验证问题。\n\n你可以补充研究领域，我再帮你细化检索词。' },
];

const CHAT_HISTORY = ['如何开展文献综述', '整理实验证据表', '制定研究计划', '核对项目风险'];

function ChatPreview(): React.JSX.Element {
    const [draft, setDraft] = useState('');
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(CHAT_HISTORY[0]);
    const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
    const messagesRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const viewport = messagesRef.current;
        if (viewport) viewport.scrollTop = viewport.scrollHeight;
    }, [messages]);
    function openConversation(title: string): void {
        setActive(title);
        setMessages(INITIAL_CHAT_MESSAGES);
        setDraft('');
    }
    function send(text = draft): void {
        if (!text.trim()) return;
        const content = text.trim();
        setMessages(current => [
            ...current,
            { id: Date.now(), role: 'user', text: content },
            { id: Date.now() + 1, role: 'assistant', text: '我会把这个问题放入当前项目上下文，先梳理已有资料，再列出需要补充的证据与下一步行动。\n\n这是本地示例回复，未连接真实模型。' },
        ]);
        setDraft('');
    }
    return (
        <div className={styles.themeChatPreview}>
            <aside className={styles.themeChatSidebar}>
                <div className={styles.themePreviewBrand}><SparklesIcon /><strong>Sage</strong></div>
                <Button variant="primary" size="sm" icon={<PlusIcon />} onClick={() => { setActive('新对话'); setMessages([]); }}>新对话</Button>
                <SearchInput aria-label="搜索历史对话" placeholder="搜索对话" value={query} onChange={event => setQuery(event.target.value)} />
                <SidebarGroup>
                    <SidebarGroupLabel>最近对话</SidebarGroupLabel>
                    <SidebarMenu aria-label="历史对话">
                        {CHAT_HISTORY.filter(title => title.includes(query.trim())).map(title => (
                            <SidebarMenuItem key={title}>
                                <SidebarMenuButton isActive={active === title} onClick={() => openConversation(title)}>
                                    <MessageSquareTextIcon /><span>{title}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
                <div className={styles.themePreviewAccount}><Avatar size="sm">研</Avatar><div><strong>个人工作空间</strong><small>本地演示</small></div></div>
            </aside>
            <section className={styles.themeChatMain}>
                <PanelHeader title={active} subtitle="研究助手 · 保留项目上下文" actions={<Tag>本地演示</Tag>} size="sm" />
                <ScrollArea ref={messagesRef} className={styles.themeChatMessages} classNames={{ content: styles.themeChatMessageList }} role="log" aria-label="对话消息" aria-live="polite">
                    {messages.length === 0 ? (
                        <div className={styles.themeChatWelcome}>
                            <Avatar size="lg" icon={<SparklesIcon />} />
                            <h2>有什么可以帮你？</h2>
                            <p>带着项目资料开始一次有依据的讨论。</p>
                            <div>{CHAT_HISTORY.slice(0, 3).map(title => <Button key={title} variant="secondary" size="sm" onClick={() => send(`请帮我${title}`)}>{title}</Button>)}</div>
                        </div>
                    ) : messages.map(message => (
                        <article key={message.id} className={styles.themeChatMessage} data-role={message.role}>
                            {message.role === 'assistant' ? <Avatar size="sm" icon={<SparklesIcon />} /> : null}
                            <div className={message.role === 'user' ? styles.themeChatUser : styles.themeChatAnswer}>
                                <div className={styles.themeChatProse}>{message.text}</div>
                                {message.role === 'assistant' ? <div className={styles.themeChatActions}><Button variant="ghost" size="sm" icon={<CopyIcon />} aria-label="复制助手回复" onClick={() => void navigator.clipboard?.writeText(message.text)} /></div> : null}
                            </div>
                        </article>
                    ))}
                </ScrollArea>
                <div className={styles.themeChatComposerArea}>
                    <form className={styles.themeChatComposer} onSubmit={event => { event.preventDefault(); send(); }}>
                        <Input.TextArea
                            className={styles.themeChatInput}
                            aria-label="主题预览对话输入"
                            placeholder="发送消息"
                            variant="bare"
                            autoSize={{ minRows: 2, maxRows: 5 }}
                            value={draft}
                            onChange={event => setDraft(event.target.value)}
                            onKeyDown={event => {
                                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                                    event.preventDefault();
                                    send();
                                }
                            }}
                        />
                        <div className={styles.themeChatComposerTools}><span>Enter 发送 · Shift + Enter 换行</span><Button htmlType="submit" variant="primary" shape="circle" icon={<ArrowUpIcon />} aria-label="发送测试消息" disabled={!draft.trim()} /></div>
                    </form>
                </div>
            </section>
        </div>
    );
}

const WEBSITE_PREVIEW_ROWS: Record<string, Array<{ name: string; type: string; status: string }>> = {
    资料: [
        { name: '课题启动纪要', type: '项目笔记', status: '已整理' },
        { name: '文献证据对照表', type: '研究资料', status: '待补充' },
        { name: '数据条件清单', type: '项目文档', status: '待确认' },
    ],
    计划: [
        { name: '整理材料清单', type: '准备阶段', status: '进行中' },
        { name: '建立证据对照表', type: '资料梳理', status: '待开始' },
        { name: '确认研究条件', type: '方案讨论', status: '待确认' },
    ],
    产出: [
        { name: '本周研究计划', type: '计划草案', status: '已生成' },
        { name: '问题与假设清单', type: '研究笔记', status: '草稿' },
        { name: '证据整理框架', type: '文档模板', status: '可查看' },
    ],
};

function WebsitePreview(): React.JSX.Element {
    const [productTab, setProductTab] = useState('资料');
    const rootRef = useRef<HTMLDivElement>(null);
    function scrollTo(section: string): void {
        rootRef.current?.querySelector(`[data-section="${section}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return (
        <div className={styles.themeWebsitePreview} ref={rootRef}>
            <nav className={styles.themeWebsiteNav} aria-label="官网预览导航">
                <Button variant="ghost" className={styles.themeWebsiteBrand} icon={<BookOpenIcon />} onClick={() => scrollTo('home')}><strong>Sage</strong></Button>
                <div className={styles.themeWebsiteLinks}><Button variant="ghost" size="sm" onClick={() => scrollTo('product')}>产品</Button><Button variant="ghost" size="sm" onClick={() => scrollTo('workflow')}>工作方式</Button><Button variant="ghost" size="sm" onClick={() => scrollTo('faq')}>常见问题</Button></div>
                <Button size="sm" variant="primary" onClick={() => scrollTo('workflow')}>了解工作方式</Button>
            </nav>
            <section className={styles.themeWebsiteHero} data-section="home">
                <div className={styles.themeWebsiteHeroCopy}>
                    <h2>让资料成为证据，<br />让思考走向下一步。</h2>
                    <p>把资料、对话和计划放在同一个空间。</p>
                    <div className={styles.themeWebsiteActions}><Button variant="primary" onClick={() => scrollTo('workflow')}>查看工作方式</Button><Button variant="secondary" onClick={() => scrollTo('product')}>了解产品</Button></div>
                </div>
                <div className={styles.themeWebsiteProductWindow}>
                    <div className={styles.themeWebsiteWindowHead}><span><i /><i /><i /></span><strong>研究项目</strong><DatabaseIcon /></div>
                    <div className={styles.themeWebsiteWindowBody}>
                        <PillTabs aria-label="官网产品窗口" value={productTab} onValueChange={setProductTab} items={Object.keys(WEBSITE_PREVIEW_ROWS).map(value => ({ value, label: value }))} />
                        <div className={styles.themeWebsiteResourceList}>
                            {WEBSITE_PREVIEW_ROWS[productTab].slice(0, 2).map(row => <Button key={row.name} variant="ghost" size="md" className={styles.themeWebsiteResource}><FileTextIcon /><span>{row.name}</span><Tag>{row.status}</Tag></Button>)}
                        </div>
                    </div>
                    <div className={styles.themeWebsiteWindowFoot}><CheckIcon />来源已关联</div>
                </div>
            </section>
            <section className={styles.themeWebsiteSection} data-section="product">
                <div className={styles.themeWebsiteSectionHeading}><h2>从资料到讨论，保留完整上下文。</h2></div>
                <div className={styles.themeWebsiteFeatures}>
                    <section><Avatar icon={<FileTextIcon />} /><h3>资料有位置，引用有来源</h3><p>按项目组织资料，随时回到原始出处。</p><div className={styles.themeWebsiteExample}><span>课题启动纪要</span><Tag>引用 01</Tag></div></section>
                    <section><Avatar icon={<MessageSquareTextIcon />} /><h3>讨论围绕问题展开</h3><p>延续项目上下文，明确条件与边界。</p><div className={styles.themeWebsiteExample}><span>还有哪些条件需要确认？</span></div></section>
                    <section><Avatar icon={<CheckIcon />} /><h3>下一步行动清晰可见</h3><p>把讨论整理为计划，逐项确认完成情况。</p><div className={styles.themeWebsiteExample}><span>整理材料清单</span><Tag tone="success">已完成</Tag></div></section>
                </div>
            </section>
            <section className={styles.themeWebsiteWorkflow} data-section="workflow">
                <div><h2>研究不是一次问答，<br />而是持续推进。</h2><Button variant="primary" onClick={() => scrollTo('product')}>查看产品能力</Button></div>
                <ol>{[
                    ['带着资料开始', '找到资料，明确本次问题。'],
                    ['核对过程与依据', '核对进展、引用与待确认事项。'],
                    ['把结果变成下一步', '确认计划，带着新发现继续。'],
                ].map(([title, description], index) => <li key={title}><span>{String(index + 1).padStart(2, '0')}</span><div><h3>{title}</h3><p>{description}</p></div></li>)}</ol>
            </section>
            <section className={styles.themeWebsiteTrust}><ShieldCheckIcon /><strong>来源可追溯，边界可确认</strong></section>
            <section className={styles.themeWebsiteFaq} data-section="faq">
                <div><h2>常见问题</h2></div>
                <Collapse ghost items={[
                    { key: '1', label: '这里可以查看什么？', children: '可以查看示例对话、引用资料和研究计划的界面状态。' },
                    { key: '2', label: '是否接入了真实模型？', children: '当前使用内置示例资料和预设回答，未连接真实模型。' },
                    { key: '3', label: 'AI 会替我做出结论吗？', children: '资料准确性与最终结论仍需要研究者核对。' },
                ]} />
            </section>
            <section className={styles.themeWebsiteFinalCta}><h2>从你手头的问题开始。</h2><Button variant="primary" onClick={() => scrollTo('home')}>回到开头</Button></section>
            <footer className={styles.themeWebsiteFooter}><strong>Sage</strong><span>研究资料与对话，在同一空间延续。</span></footer>
        </div>
    );
}

const PREVIEW_NAVIGATION = [
    { id: 'projects', label: '科研工作台', icon: <FolderKanbanIcon /> },
    { id: 'dashboard', label: '数据看板', icon: <LayoutDashboardIcon /> },
    { id: 'chat', label: '研究对话', icon: <MessageSquareTextIcon /> },
];

function PreviewSidebar({ active }: { active: string }): React.JSX.Element {
    return (
        <aside className={styles.themePreviewSidebar}>
            <div className={styles.themePreviewBrand}><SparklesIcon /><strong>Sage</strong></div>
            <SidebarGroup>
                <SidebarGroupLabel>研究工作空间</SidebarGroupLabel>
                <SidebarMenu aria-label="静态产品导航">
                    {PREVIEW_NAVIGATION.map(item => (
                        <SidebarMenuItem key={item.id}>
                            <SidebarMenuButton
                                render={<span />}
                                isActive={active === item.id}
                                className={styles.themePreviewStaticNav}
                            >
                                {item.icon}<span>{item.label}</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroup>
            <div className={styles.themePreviewAccount}><Avatar size="sm">研</Avatar><div><strong>研究团队</strong><small>本地预览空间</small></div></div>
        </aside>
    );
}

function SettingsPreview({ settings, requestedMode, isCandidate }: { settings: Settings; requestedMode: Mode; isCandidate: boolean }): React.JSX.Element {
    const [preview, setPreview] = useState('website');
    const mode = effectiveMode(requestedMode, settings);
    const product = preview === 'projects' || preview === 'dashboard';
    return (
        <section className={styles.themeConfigPreviewPanel}>
            <div className={styles.themeConfigPreviewToolbar}>
                <PillTabs
                    aria-label="主题预览场景"
                    value={preview}
                    onValueChange={setPreview}
                    items={[
                        { value: 'website', label: '官网' },
                        { value: 'chat', label: 'AI 对话' },
                        { value: 'projects', label: '科研管理' },
                        { value: 'dashboard', label: '数据看板' },
                    ]}
                />
                <Tag>{isCandidate ? '候选 · ' : ''}{mode === 'light' ? '浅色预览' : '深色预览'}</Tag>
            </div>
            <ConfigProvider theme={themePreviewAntd(settings, mode)}>
                <div
                    key={preview}
                    className={styles.themeConfigPreview}
                    data-theme={mode}
                    data-preview={preview}
                    style={themePreviewStyle(settings, mode)}
                >
                    {product ? (
                        <div className={styles.themeConfigProduct}>
                            <PreviewSidebar active={preview} />
                            <div className={styles.themeConfigProductContent}>
                                {preview === 'projects' ? <ResearchPreview /> : null}
                                {preview === 'dashboard' ? <DashboardPreview /> : null}
                            </div>
                        </div>
                    ) : preview === 'chat' ? <ChatPreview /> : <WebsitePreview />}
                </div>
            </ConfigProvider>
        </section>
    );
}

export default function ThemeConfigView({ theme }: { theme: Mode }): React.JSX.Element {
    const [settings, setSettings] = useState<Settings>(loadSettings);
    const [past, setPast] = useState<Settings[]>([]);
    const [future, setFuture] = useState<Settings[]>([]);
    const [tab, setTab] = useState('editor');
    const [editorMode, setEditorMode] = useState('basic');
    const [query, setQuery] = useState('');
    const [group, setGroup] = useState('all');
    const [modifiedOnly, setModifiedOnly] = useState(false);
    const [status, setStatus] = useState('配置仅保存为本地实验草稿，不会覆盖项目 Token。');
    const [promptCopied, setPromptCopied] = useState(false);
    const [candidate, setCandidate] = useState<Settings | null>(null);
    const [savedPresets, setSavedPresets] = useState(loadSavedThemePresets);
    const [selectedPresetId, setSelectedPresetId] = useState<string>();
    const [presetDialogOpen, setPresetDialogOpen] = useState(false);
    const [presetName, setPresetName] = useState('');
    const [presetError, setPresetError] = useState('');
    const [jsonImportOpen, setJsonImportOpen] = useState(false);
    const [jsonDraft, setJsonDraft] = useState('');
    const [jsonImportError, setJsonImportError] = useState('');
    const currentRef = useRef(settings);
    const mode = effectiveMode(theme, settings);
    const colors = effectiveRoles(mode, settings);
    const brandColor = settings.branding?.[mode].color
        ?? (/^#[a-f\d]{6}$/i.test(colors.link) ? colors.link : defaultRoles(mode).link);
    const activePreset = activeThemePreset(settings);
    const builtInOptions = themePresets.map(preset => ({
        value: preset.id, label: preset.name, colors: preset.colors[theme] ?? preset.colors.light,
    }));
    const savedOptions = savedPresets.map(preset => ({
        value: preset.id, label: preset.name, colors: effectiveRoles(effectiveMode(theme, preset.settings), preset.settings),
        matchesCurrent: matchesSavedTheme(preset.settings, settings),
    }));
    const matchingOptions = [
        ...savedOptions.filter(option => option.matchesCurrent),
        ...builtInOptions.filter(option => option.value === activePreset?.id),
    ];
    const selectedPreset = matchingOptions.find(option => option.value === selectedPresetId) ?? matchingOptions[0];
    const previewCandidate = tab === 'ai' ? candidate : null;
    const previewColors = previewCandidate ? effectiveRoles(effectiveMode(theme, previewCandidate), previewCandidate) : colors;

    useEffect(() => {
        currentRef.current = settings;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {
            setStatus('浏览器存储不可用，当前主题无法自动保存。');
        }
    }, [settings]);

    useEffect(() => {
        function sync(event: StorageEvent): void {
            if (event.key === null || event.key.startsWith(SAVED_PRESET_KEY_PREFIX)) {
                setSavedPresets(loadSavedThemePresets());
            }
            if (event.key === STORAGE_KEY && event.newValue) {
                try {
                    const next = parseSettings(JSON.parse(event.newValue));
                    currentRef.current = next;
                    setSettings(next);
                    setPast([]);
                    setFuture([]);
                } catch {
                    setStatus('忽略了其他标签页中的无效主题配置。');
                }
            }
        }
        window.addEventListener('storage', sync);
        return () => {
            window.removeEventListener('storage', sync);
        };
    }, []);

    function commit(next: Settings, message = '主题配置已更新。'): void {
        const parsed = parseSettings(next);
        if (JSON.stringify(parsed) === JSON.stringify(currentRef.current)) return;
        setPast(items => [...items.slice(-29), currentRef.current]);
        setFuture([]);
        currentRef.current = parsed;
        setSettings(parsed);
        setCandidate(null);
        setStatus(message);
    }

    function update(recipe: (current: Settings) => Settings, message?: string): void {
        commit(recipe(currentRef.current), message);
    }

    function selectThemePreset(id: string | null): void {
        if (id === null) return;
        const saved = savedPresets.find(preset => preset.id === id);
        setSelectedPresetId(id);
        if (saved) {
            commit(saved.settings);
            setStatus(`已应用主题预设“${saved.name}”。`);
        } else {
            const preset = themePresets.find(item => item.id === id);
            update(current => applyThemePreset(current, id), `已应用主题预设“${preset?.name ?? id}”。`);
        }
    }

    function saveCandidatePreset(): void {
        const name = presetName.trim();
        if (!candidate || !name) return;
        try {
            if (!saveThemePreset(name, candidate)) {
                setPresetError('已有同名预设，请换个名字。');
                return;
            }
            setSavedPresets(loadSavedThemePresets());
            setPresetDialogOpen(false);
            setStatus(`已保存预设“${name}”。可在「基础配置」中选用。`);
            trackEvent('theme_preset_saved');
        } catch {
            setPresetError('浏览器无法保存预设，请重试。');
        }
    }

    function undo(): void {
        const previous = past.at(-1);
        if (!previous) return;
        setFuture(items => [currentRef.current, ...items]);
        setPast(items => items.slice(0, -1));
        currentRef.current = previous;
        setSettings(previous);
        setCandidate(null);
        setStatus('已撤销上一步修改。');
    }

    function redo(): void {
        const next = future[0];
        if (!next) return;
        setPast(items => [...items, currentRef.current]);
        setFuture(items => items.slice(1));
        currentRef.current = next;
        setSettings(next);
        setCandidate(null);
        setStatus('已重做修改。');
    }

    function setRole(role: RoleKey, value?: string): void {
        update(current => {
            const nextColors = { ...current.colors[mode] };
            if (value === undefined) delete nextColors[role];
            else nextColors[role] = value;
            return { ...current, colors: { ...current.colors, [mode]: nextColors } };
        });
    }

    function downloadThemeTokens(): void {
        const modes = (['light', 'dark'] as const).filter(mode => !settings.lightOnly || mode === 'light');
        const sections = modes.map(mode => {
            const values = Object.entries(themePreviewValues(settings, mode))
                .sort(([left], [right]) => left.localeCompare(right))
                .map(([name, value]) => `  --${name}: ${value};`);
            return `/* ${mode === 'light' ? '浅色' : '深色'}主题 */\n:root[data-theme="${mode}"] {\n${values.join('\n')}\n}`;
        });
        const content = `/* Sage Inkstone design tokens — 实时调试导出 */\n${sections.join('\n\n')}\n`;
        const blob = new Blob([content], { type: 'text/css;charset=utf-8' });
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = 'sage-design-tokens.css';
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        setStatus('已导出当前调试的 design token。');
    }

    async function copyThemePrompt(): Promise<void> {
        try {
            await navigator.clipboard.writeText(onlinePrompt(THEME_SKILL));
            setPromptCopied(true);
            setStatus('已复制提示词，可粘贴到你常用的 AI。');
            trackEvent('skill_copy_success', { skill: THEME_SKILL, entry: 'theme-config' });
        } catch {
            setPromptCopied(false);
            setStatus('复制失败，请重试。');
        }
    }

    function readThemeJson(text: string): Settings {
        const content = text.trim().replace(/^```(?:json)?[^\S\r\n]*\r?\n([\s\S]*?)\r?\n```$/i, '$1');
        try {
            return parseSettings(JSON.parse(content));
        } catch (error) {
            if (error instanceof SyntaxError) throw new Error('请提供完整的主题 JSON 对象，检查是否混入了说明文字。');
            throw error;
        }
    }

    function previewImportedTheme(imported: Settings, entry: 'paste' | 'upload'): void {
        setCandidate(imported);
        setTab('ai');
        setStatus('已载入候选主题。可切换场景预览，满意后存为预设。');
        trackEvent('theme_import_success', { entry });
    }

    function previewPastedTheme(): void {
        try {
            previewImportedTheme(readThemeJson(jsonDraft), 'paste');
            setJsonImportOpen(false);
            setJsonDraft('');
            setJsonImportError('');
        } catch (error) {
            setJsonImportError(error instanceof Error ? error.message : '请检查主题 JSON。');
        }
    }

    async function importTheme(file: File): Promise<void> {
        try {
            if (file.size > 1024 * 1024) throw new Error('主题文件不能超过 1 MB');
            previewImportedTheme(readThemeJson(await file.text()), 'upload');
        } catch (error) {
            setStatus(error instanceof Error ? `导入失败：${error.message}` : '导入失败，请检查 JSON 文件。');
        }
    }

    const filteredRoles = roleKeys.filter(role => {
        const metadata = roleRules[role];
        const matchesQuery = !query.trim() || `${role} ${metadata.label} ${metadata.description}`.toLowerCase().includes(query.trim().toLowerCase());
        const matchesGroup = group === 'all' || metadata.group === group;
        const isModified = settings.colors[mode][role] !== undefined;
        return matchesQuery && matchesGroup && (!modifiedOnly || isModified);
    });

    function renderColor(role: RoleKey): React.JSX.Element {
        return (
            <ColorControl
                key={role}
                role={role}
                value={colors[role]}
                modified={settings.colors[mode][role] !== undefined}
                onChange={value => setRole(role, value)}
                onReset={() => setRole(role)}
            />
        );
    }

    return (
        <div className={styles.themeConfigLayout}>
            <section className={styles.themeConfigControls}>
                <div className={styles.themeConfigToolbar}>
                    <PillTabs
                        aria-label="主题配置工作区"
                        value={tab}
                        onValueChange={setTab}
                        items={[
                            { value: 'editor', label: '基础配置' },
                            { value: 'ai', label: 'AI 定制' },
                        ]}
                    />
                    <div className={styles.themeConfigToolbarActions}>
                        <Tooltip title="撤销"><Button variant="ghost" size="sm" shape="circle" icon={<Undo2Icon />} aria-label="撤销" disabled={!past.length} onClick={undo} /></Tooltip>
                        <Tooltip title="重做"><Button variant="ghost" size="sm" shape="circle" icon={<Redo2Icon />} aria-label="重做" disabled={!future.length} onClick={redo} /></Tooltip>
                        <Tooltip title="恢复默认主题"><Button variant="ghost" size="sm" shape="circle" icon={<RotateCcwIcon />} aria-label="恢复默认主题" onClick={() => { commit(defaultSettings(), '已恢复 Sage Inkstone 默认主题。'); setCandidate(null); }} /></Tooltip>
                    </div>
                </div>
                {tab === 'editor' ? (
                    <div className={styles.themeConfigOptionsRow}>
                        <div className={styles.themeConfigPresetControl}>
                            <span>主题预设</span>
                            <Select<string | null, PresetSelectOption>
                                aria-label="主题预设"
                                className={styles.themeConfigPresetSelect}
                                value={selectedPreset?.value ?? null}
                                placeholder="自定义主题"
                                popupMatchSelectWidth={false}
                                onChange={selectThemePreset}
                                options={savedOptions.length ? [
                                    { label: '本地预设', options: savedOptions },
                                    { label: '内置预设', options: builtInOptions },
                                ] : builtInOptions}
                                optionRender={({ data }) => 'colors' in data
                                    ? <ThemePresetLabel name={data.label} colors={data.colors} />
                                    : data.label}
                                labelRender={({ label }) => selectedPreset ? <ThemePresetLabel name={selectedPreset.label} colors={selectedPreset.colors} /> : label}
                            />
                        </div>
                        <label className={styles.themeConfigAdvancedToggle}><span>高级</span><Switch aria-label="高级" checked={editorMode === 'advanced'} onChange={checked => setEditorMode(checked ? 'advanced' : 'basic')} /></label>
                        <Tooltip title="下载当前调试的 design token">
                            <Button variant="secondary" size="sm" icon={<DownloadIcon />} onClick={downloadThemeTokens}>下载 Token</Button>
                        </Tooltip>
                    </div>
                ) : null}
                <div className={styles.themeConfigControlBody}>
                    {tab === 'editor' ? (
                        <>
                            {editorMode === 'basic' ? (
                                <>
                                    <section className={`${styles.themeConfigGroup} ${styles.themeConfigBrandGroup}`}>
                                        <div className={styles.themeConfigGroupHeading}><h3>品牌色</h3><span>{mode === 'light' ? '浅色' : '深色'}主题</span></div>
                                        <BrandControl value={brandColor} onCommit={color => update(current => applyBrand(current, mode, color), '品牌色及关联角色已更新。')} />
                                        <div className={styles.themeConfigQuickColors} role="group" aria-label="快捷品牌色">
                                            {QUICK_COLORS.map(color => <Tooltip key={color} title={color}><Button variant="ghost" size="sm" shape="circle" className={styles.themeConfigQuickColor} style={{ background: color }} aria-label={`使用品牌色 ${color}`} aria-pressed={brandColor.toLowerCase() === color} onClick={() => update(current => applyBrand(current, mode, color), '品牌色及关联角色已更新。')} /></Tooltip>)}
                                        </div>
                                        <div className={styles.themeConfigPalette} role="group" aria-label="品牌色阶">
                                            {brandPalette(brandColor).map((color, index) => <Tooltip key={`${color}-${index}`} title={color}><Button variant="ghost" size="sm" style={{ background: color }} aria-label={`使用品牌色阶 ${index + 1}：${color}`} onClick={() => update(current => applyBrand(current, mode, color), '品牌色及关联角色已更新。')} /></Tooltip>)}
                                        </div>
                                    </section>
                                    {BASIC_GROUPS.map(basicGroup => <section className={styles.themeConfigGroup} key={basicGroup.name}><div className={styles.themeConfigGroupHeading}><h3>{basicGroup.name}</h3></div>{basicGroup.roles.map(renderColor)}</section>)}
                                </>
                            ) : (
                                <>
                                    <div className={styles.themeConfigFilters}>
                                        <SearchInput aria-label="搜索主题角色" placeholder="搜索角色、中文名称或用途" value={query} onChange={event => setQuery(event.target.value)} />
                                        <Select aria-label="主题角色分组" value={group} onChange={setGroup} options={[{ value: 'all', label: '全部分组' }, ...roleGroups.map(value => ({ value, label: value }))]} />
                                        <Checkbox checked={modifiedOnly} onChange={event => setModifiedOnly(event.target.checked)}>只看已修改</Checkbox>
                                    </div>
                                    <div className={styles.themeConfigAdvancedList}>{filteredRoles.length ? filteredRoles.map(renderColor) : <Empty description="没有匹配的主题角色" />}</div>
                                </>
                            )}
                            <section className={styles.themeConfigGroup}>
                                <div className={styles.themeConfigGroupHeading}><h3>字体与尺寸</h3><p>这些设置由明暗主题共享。</p></div>
                                <FormField label="正文字体" htmlFor="theme-config-sans"><FontControl id="theme-config-sans" value={settings.sans} onCommit={value => update(current => ({ ...current, sans: value }))} /></FormField>
                                <FormField label="标题字体" htmlFor="theme-config-serif"><Select id="theme-config-serif" className={styles.previewFullWidth} value={settings.serif} onChange={value => update(current => ({ ...current, serif: value }))} options={TITLE_FONTS.map(value => ({ value, label: value }))} /></FormField>
                                <FormField label={`控件圆角：${settings.radius}px`} htmlFor="theme-config-radius"><Slider id="theme-config-radius" min={0} max={20} step={1} value={settings.radius} onChange={value => update(current => ({ ...current, radius: value }))} /></FormField>
                                <div className={styles.themeConfigDensity}><span>界面密度</span><PillTabs aria-label="界面密度" value={settings.density} onValueChange={value => update(current => ({ ...current, density: value as Settings['density'] }))} items={[{ value: 'compact', label: '紧凑' }, { value: 'standard', label: '标准' }, { value: 'comfortable', label: '宽松' }]} /></div>
                                <label className={styles.themeConfigSwitchRow}><span><strong>标准动效</strong><small>关闭后减少预览区域的非必要动效</small></span><Switch aria-label="标准动效" checked={settings.motion} onChange={checked => update(current => ({ ...current, motion: checked }))} /></label>
                            </section>
                        </>
                    ) : null}

                    {tab === 'ai' ? (
                        <div className={styles.themeAiPanel}>
                            <section className={styles.themeAiStep}>
                                <div className={styles.themeConfigSectionHeading}>
                                    <div><h2>预览风格</h2><p>上传或粘贴生成的 JSON。</p></div>
                                    <Button
                                        variant="primary"
                                        size="xs"
                                        icon={promptCopied ? <CheckIcon /> : <CopyIcon />}
                                        onClick={() => void copyThemePrompt()}
                                    >
                                        {promptCopied ? '已复制' : '复制给 AI'}
                                    </Button>
                                </div>
                                <div className={styles.themeAiImportActions}>
                                    <Upload
                                        accept=".json,application/json"
                                        multiple={false}
                                        maxCount={1}
                                        showUploadList={false}
                                        beforeUpload={file => {
                                            void importTheme(file);
                                            return false;
                                        }}
                                    >
                                        <Button variant="secondary" icon={<UploadIcon />}>上传 JSON</Button>
                                    </Upload>
                                    <Button variant="secondary" aria-haspopup="dialog" onClick={() => setJsonImportOpen(true)}>粘贴 JSON</Button>
                                </div>
                                {candidate ? (
                                    <section className={styles.themeCandidate}>
                                        <div className={styles.themeConfigGroupHeading}><h3>候选主题</h3><Tag>预览中</Tag></div>
                                        <div className={styles.themeCandidateSwatches}>{PRESET_SWATCH_ROLES.map(role => <span key={role} style={{ background: previewColors[role] }} title={roleRules[role].label} />)}</div>
                                        <p>圆角 {candidate.radius}px · {{ compact: '紧凑', standard: '标准', comfortable: '宽松' }[candidate.density]} · {candidate.motion ? '标准动效' : '减少动效'}</p>
                                        <div className={styles.themeAiActions}>
                                            <Button variant="primary" aria-haspopup="dialog" onClick={() => {
                                                setPresetName('');
                                                setPresetError('');
                                                setPresetDialogOpen(true);
                                            }}>存为预设</Button>
                                            <Button variant="ghost" onClick={() => { setCandidate(null); setStatus('已退出候选预览。'); }}>放弃</Button>
                                        </div>
                                    </section>
                                ) : null}
                            </section>
                            <Modal open={presetDialogOpen} onCancel={() => setPresetDialogOpen(false)} title="存为预设" chrome="sectioned" width={420}>
                                <div className={styles.themeAiStep}>
                                    <FormField label="预设名称" htmlFor="theme-preset-name">
                                        <Input id="theme-preset-name" autoFocus maxLength={40} value={presetName} placeholder="例如：雨后松林" onChange={event => {
                                            setPresetName(event.target.value);
                                            setPresetError('');
                                        }} onPressEnter={event => {
                                            if (!event.nativeEvent.isComposing) saveCandidatePreset();
                                        }} />
                                    </FormField>
                                    {presetError ? <Callout tone="error" title="无法保存预设">{presetError}</Callout> : null}
                                </div>
                                <ModalFooter>
                                    <Button variant="primary" disabled={!presetName.trim() || !candidate} onClick={saveCandidatePreset}>保存</Button>
                                </ModalFooter>
                            </Modal>
                            <Modal open={jsonImportOpen} onCancel={() => setJsonImportOpen(false)} title="粘贴主题 JSON" chrome="sectioned" width={600}>
                                <div className={styles.themeAiStep}>
                                    <Input.TextArea aria-label="主题 JSON" rows={10} value={jsonDraft} placeholder="粘贴 AI 返回的完整 JSON" onChange={event => {
                                        setJsonDraft(event.target.value);
                                        setJsonImportError('');
                                    }} />
                                    {jsonImportError ? <Callout tone="error" title="无法导入主题">{jsonImportError}</Callout> : null}
                                </div>
                                <ModalFooter>
                                    <Button variant="primary" disabled={!jsonDraft.trim()} onClick={previewPastedTheme}>预览主题</Button>
                                </ModalFooter>
                            </Modal>
                        </div>
                    ) : null}
                </div>
                <span className={styles.themeConfigStatus} role="status" aria-live="polite">{status}</span>
            </section>
            <SettingsPreview settings={previewCandidate ?? settings} requestedMode={theme} isCandidate={previewCandidate !== null} />
        </div>
    );
}
