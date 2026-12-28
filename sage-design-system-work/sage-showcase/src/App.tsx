import { useCallback, useEffect, useState } from 'react';
import {
    BoxesIcon,
    ExternalLinkIcon,
    FingerprintIcon,
    LayoutTemplateIcon,
    MoonIcon,
    PaletteIcon,
    ShieldCheckIcon,
    SparklesIcon,
    SunIcon,
} from '@inkstone/icons';
import {
    Button,
    DisclosureChevron,
    PillTabs,
    SidebarAppearanceProvider,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    Tooltip,
    UIProviders,
} from '@inkstone/ui';
import sidebarAppearance from '@inkstone/ui/sidebar-appearance.module.css';
import BrandView from './BrandView';
import ComponentsView from './ComponentsView';
import ComplianceView from './ComplianceView';
import IpUsageView from './IpUsageView';
import Overview from './Overview';
import ResearchBrand from './ResearchBrand';
import PatternsView from './PatternsView';
import ThemeConfigView from './ThemeConfigView';
import TokensView from './TokensView';
import WithAIView, { ResearchBrandSkillButton } from './WithAIView';
import { trackPageView } from './analytics';
import { componentCommit, storybookUrl } from './showcase-data';
import type { ViewId } from './view-shared';
import styles from './app.module.css';

const BRAND_NAVIGATION = [
    { value: 'brand', label: '品牌标识规范' },
    { value: 'ip', label: 'IP 使用规范' },
    { value: 'research', label: '科研应用品牌规范' },
] as const;

const THEME_NAVIGATION = [
    { value: 'tokens', label: 'Token 映射' },
    { value: 'theme-config', label: '主题配置' },
] as const;

const NAVIGATION = [
    { value: 'components', label: '组件', icon: <BoxesIcon /> },
    { value: 'with-ai', label: 'With AI', icon: <SparklesIcon /> },
    { value: 'patterns', label: '页面规范', icon: <LayoutTemplateIcon /> },
    { value: 'compliance', label: '合规检查', icon: <ShieldCheckIcon /> },
] as const;

const PAGE_NAVIGATION = [
    ...BRAND_NAVIGATION,
    ...NAVIGATION.slice(0, 1),
    ...THEME_NAVIGATION,
    ...NAVIGATION.slice(1),
] as const;

const VIEW_META: Record<ViewId, { title: string; description: string }> = {
    overview: { title: '设计系统概览', description: '让 Agent 使用真实端砚组件，构建可追踪、可复验的页面。' },
    brand: { title: '品牌标识规范', description: '统一命名、标识、字体与色彩，并直接获取官方原始品牌资产。' },
    ip: { title: 'IP 品牌规范', description: '认识书生形象，查阅产品与运营应用规则，获取对应素材。' },
    research: { title: '科研应用', description: '各科研应用以书生·端砚为主品牌，统一应用命名、Agent 标识和单位署名。' },
    components: { title: '组件与真实调用', description: '全部组件平等提供公开 Story 预览、状态切换与使用文档。' },
    tokens: { title: 'Token 映射', description: '只读查阅高级 Token 的颜色分组、字号与间距，并在真实组件页面中核对效果。' },
    'theme-config': { title: '主题配置', description: '使用主题预设、语义角色和场景预览创建本地实验主题。' },
    'with-ai': { title: 'With AI', description: '复制一句话给 AI，它会读取对应的 Skill，并按照说明完成你的任务。' },
    patterns: { title: '页面规范', description: '以文档和纵向锚点查阅卡片节奏、文字层级、标题区信息量与验收规则。' },
    compliance: { title: '合规检查', description: '上传 HTML 文件，定位组件、样式和可访问性问题；文件仅在本地浏览器解析。' },
};

function initialView(): ViewId {
    const hash = window.location.hash.slice(1) as ViewId;
    if (hash === 'brand' && new URLSearchParams(window.location.search).get('brand-section') === 'research') return 'research';
    return PAGE_NAVIGATION.some(item => item.value === hash) ? hash : 'overview';
}

function isBrandView(view: ViewId): boolean {
    return BRAND_NAVIGATION.some(item => item.value === view);
}

function initialTheme(): 'light' | 'dark' {
    return new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light';
}

export default function App(): React.JSX.Element {
    const [theme, setTheme] = useState<'light' | 'dark'>(initialTheme);
    const [current, setCurrent] = useState<ViewId>(initialView);
    const [brandExpanded, setBrandExpanded] = useState(isBrandView(current));
    const [themeExpanded, setThemeExpanded] = useState(current === 'tokens' || current === 'theme-config');
    const [componentDetail, setComponentDetail] = useState(() => Boolean(new URLSearchParams(window.location.search).get('component')));

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        document.documentElement.style.colorScheme = theme;
        const url = new URL(window.location.href);
        url.searchParams.set('theme', theme);
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }, [theme]);

    useEffect(() => {
        const syncLocation = (): void => {
            setCurrent(initialView());
            setComponentDetail(Boolean(new URLSearchParams(window.location.search).get('component')));
        };
        window.addEventListener('hashchange', syncLocation);
        window.addEventListener('popstate', syncLocation);
        return () => {
            window.removeEventListener('hashchange', syncLocation);
            window.removeEventListener('popstate', syncLocation);
        };
    }, []);

    useEffect(() => {
        if (isBrandView(current)) setBrandExpanded(true);
        // Preserve links shared while the research guide was a chapter in the brand manual.
        if (current === 'research' && location.hash === '#brand') {
            const url = new URL(location.href);
            url.searchParams.delete('brand-section');
            url.hash = 'research';
            history.replaceState(history.state, '', url);
        }
        if (current === 'tokens' || current === 'theme-config') setThemeExpanded(true);
        trackPageView(current, VIEW_META[current].title);
    }, [current]);

    const navigate = useCallback((view: ViewId): void => {
        setCurrent(view);
        if (view !== 'components') setComponentDetail(false);
        const url = new URL(window.location.href);
        url.hash = `#${view}`;
        if (view !== 'components') {
            url.searchParams.delete('component');
            url.searchParams.delete('story');
        }
        if (view !== 'brand') url.searchParams.delete('brand-section');
        if (view !== 'research') url.searchParams.delete('research-section');
        if (view !== 'ip') {
            url.searchParams.delete('ip-section');
        }
        const nextUrl = `${url.pathname}${url.search}${url.hash}`;
        if (nextUrl !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
            window.history.pushState(null, '', nextUrl);
        }
        window.scrollTo(0, 0);
    }, []);

    return (
        <UIProviders themeId={theme}>
            <div className={styles.app}>
                <aside className={`${styles.sidebar} ${sidebarAppearance.appearance}`}>
                    <SidebarAppearanceProvider>
                        <Button
                            variant="ghost"
                            className={styles.brand}
                            aria-label="返回设计系统概览"
                            aria-current={current === 'overview' ? 'page' : undefined}
                            active={current === 'overview'}
                            onClick={() => navigate('overview')}
                        >
                            <img
                                className={styles.brandMark}
                                src={`${import.meta.env.BASE_URL}ip-assets/scholar-pixel-head.png?v=2`}
                                alt=""
                            />
                            <div><strong>Sage Inkstone</strong><span>Design System</span></div>
                        </Button>
                        <div className={styles.mobileNavigation}>
                            <PillTabs
                                aria-label="页面导航"
                                value={current}
                                onValueChange={value => navigate(value as ViewId)}
                                items={PAGE_NAVIGATION.map(item => ({ value: item.value, label: item.label }))}
                            />
                        </div>
                        <div className={styles.desktopNavigation}>
                        <SidebarGroup>
                            <SidebarGroupLabel>设计系统工作台</SidebarGroupLabel>
                            <SidebarMenu>
                                <SidebarMenuItem className={styles.brandMenuGroup}>
                                    <SidebarMenuButton
                                        aria-expanded={brandExpanded}
                                        aria-controls="brand-navigation"
                                        onClick={() => setBrandExpanded(expanded => !expanded)}
                                    >
                                        <FingerprintIcon />
                                        <span>品牌规范</span>
                                        <DisclosureChevron open={brandExpanded} direction="right" className={styles.brandDisclosure} />
                                    </SidebarMenuButton>
                                    {brandExpanded ? (
                                        <SidebarMenu id="brand-navigation" className={styles.brandSubmenu} aria-label="品牌规范二级页面">
                                            {BRAND_NAVIGATION.map(item => (
                                                <SidebarMenuItem key={item.value}>
                                                    <SidebarMenuButton
                                                        isActive={current === item.value}
                                                        onClick={() => navigate(item.value)}
                                                    >
                                                        <span>{item.label}</span>
                                                    </SidebarMenuButton>
                                                </SidebarMenuItem>
                                            ))}
                                        </SidebarMenu>
                                    ) : null}
                                </SidebarMenuItem>
                                {NAVIGATION.slice(0, 1).map(item => (
                                    <SidebarMenuItem key={item.value}>
                                        <SidebarMenuButton
                                            isActive={current === item.value}
                                            onClick={() => navigate(item.value)}
                                        >
                                            {item.icon}
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                                <SidebarMenuItem className={styles.brandMenuGroup}>
                                    <SidebarMenuButton
                                        aria-expanded={themeExpanded}
                                        aria-controls="theme-navigation"
                                        onClick={() => setThemeExpanded(expanded => !expanded)}
                                    >
                                        <PaletteIcon />
                                        <span>主题与 Tokens</span>
                                        <DisclosureChevron open={themeExpanded} direction="right" className={styles.brandDisclosure} />
                                    </SidebarMenuButton>
                                    {themeExpanded ? (
                                        <SidebarMenu id="theme-navigation" className={styles.brandSubmenu} aria-label="主题与 Tokens 二级页面">
                                            {THEME_NAVIGATION.map(item => (
                                                <SidebarMenuItem key={item.value}>
                                                    <SidebarMenuButton
                                                        isActive={current === item.value}
                                                        onClick={() => navigate(item.value)}
                                                    >
                                                        <span>{item.label}</span>
                                                    </SidebarMenuButton>
                                                </SidebarMenuItem>
                                            ))}
                                        </SidebarMenu>
                                    ) : null}
                                </SidebarMenuItem>
                                {NAVIGATION.slice(1).map(item => (
                                    <SidebarMenuItem key={item.value}>
                                        <SidebarMenuButton
                                            isActive={current === item.value}
                                            onClick={() => navigate(item.value)}
                                        >
                                            {item.icon}
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                        </div>
                        <div className={styles.sidebarFooter}>
                            <div className={styles.snapshotCard}>
                                <span>真实组件快照</span>
                                <strong>develop · {componentCommit.slice(0, 7)}</strong>
                                <p>UI 与图标来自本地快照；Figma 与代码 Token 分开展示。</p>
                            </div>
                            <SidebarMenuButton onClick={() => window.open(storybookUrl, '_blank', 'noopener,noreferrer')}>
                                <ExternalLinkIcon />
                                <span>公开 Storybook</span>
                            </SidebarMenuButton>
                            <div className={styles.sidebarTheme}>
                                <span>界面主题</span>
                                <div className={styles.sidebarThemeButtons} role="group" aria-label="界面主题">
                                    <Tooltip title="切换到浅色主题">
                                        <Button
                                            variant="ghost"
                                            size="xs"
                                            shape="circle"
                                            icon={<SunIcon />}
                                            aria-label="切换到浅色主题"
                                            aria-pressed={theme === 'light'}
                                            active={theme === 'light'}
                                            onClick={() => setTheme('light')}
                                        />
                                    </Tooltip>
                                    <Tooltip title="切换到深色主题">
                                        <Button
                                            variant="ghost"
                                            size="xs"
                                            shape="circle"
                                            icon={<MoonIcon />}
                                            aria-label="切换到深色主题"
                                            aria-pressed={theme === 'dark'}
                                            active={theme === 'dark'}
                                            onClick={() => setTheme('dark')}
                                        />
                                    </Tooltip>
                                </div>
                            </div>
                        </div>
                    </SidebarAppearanceProvider>
                </aside>

                <div className={`${styles.workspace} ${current === 'tokens' || current === 'theme-config' ? styles.tokensWorkspace : ''}`}>
                    {current === 'overview' || (current === 'components' && componentDetail) ? null : (
                        <header className={styles.header}>
                            <div className={styles.pageHeading}>
                                <h1>{VIEW_META[current].title}</h1>
                                <p>{VIEW_META[current].description}</p>
                            </div>
                            {current === 'research' ? <ResearchBrandSkillButton /> : null}
                        </header>
                    )}

                    <main className={`${styles.content} ${current === 'overview' ? styles.overviewContent : ''}`}>
                        {current === 'overview' ? <Overview onNavigate={navigate} /> : null}
                        {current === 'brand' ? <BrandView /> : null}
                        {current === 'ip' ? <IpUsageView /> : null}
                        {current === 'research' ? <ResearchBrand /> : null}
                        {current === 'components' ? <ComponentsView onDetailChange={setComponentDetail} /> : null}
                        {current === 'tokens' ? <TokensView theme={theme} /> : null}
                        {current === 'theme-config' ? <ThemeConfigView theme={theme} /> : null}
                        {current === 'with-ai' ? <WithAIView /> : null}
                        {current === 'patterns' ? <PatternsView /> : null}
                        {current === 'compliance' ? <ComplianceView /> : null}
                    </main>

                    <footer className={styles.footer}>
                        <span>Sage Design System</span>
                        <span>规范、组件与检查同源 · 本地静态展示</span>
                    </footer>
                </div>
            </div>
        </UIProviders>
    );
}
