import { useEffect, useState } from 'react';
import {
    FilterChip,
    PillTabs,
    SearchInput,
    SidebarAppearanceProvider,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    UIProviders,
} from '@inkstone/ui';
import {
    CompassIcon,
    FolderKanbanIcon,
    HistoryIcon,
    MoonIcon,
    SettingsIcon,
    SunIcon,
} from '@inkstone/icons';
import sidebarAppearance from '@inkstone/ui/sidebar-appearance.module.css';
import styles from './app.module.css';

const NAVIGATION = [
    { value: 'discover', label: '发现', icon: <CompassIcon /> },
    { value: 'projects', label: '项目', icon: <FolderKanbanIcon /> },
    { value: 'history', label: '历史', icon: <HistoryIcon /> },
] as const;

const DOMAINS = [
    { value: 'all', label: '全部' },
    { value: 'life', label: '生命科学', count: 12 },
    { value: 'material', label: '材料科学', count: 8 },
] as const;

export default function App(): React.JSX.Element {
    const [theme, setTheme] = useState<'light' | 'dark'>('light');
    const [current, setCurrent] = useState('discover');
    const [query, setQuery] = useState('');
    const [domain, setDomain] = useState('all');
    const [openOnly, setOpenOnly] = useState(false);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    return (
        <UIProviders themeId={theme}>
            <div className={styles.app}>
                <aside className={`${styles.sidebar} ${sidebarAppearance.appearance}`}>
                    <SidebarAppearanceProvider>
                        <div className={styles.brand}>Sage</div>
                        <SidebarGroup>
                            <SidebarGroupLabel>工作台</SidebarGroupLabel>
                            <SidebarMenu>
                                {NAVIGATION.map(item => (
                                    <SidebarMenuItem key={item.value}>
                                        <SidebarMenuButton
                                            isActive={current === item.value}
                                            onClick={() => setCurrent(item.value)}
                                        >
                                            {item.icon}
                                            <span>{item.label}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                        <div className={styles.sidebarFooter}>
                            <SidebarMenuButton onClick={() => setCurrent('settings')}>
                                <SettingsIcon />
                                <span>设置</span>
                            </SidebarMenuButton>
                        </div>
                    </SidebarAppearanceProvider>
                </aside>

                <main className={styles.content}>
                    <header className={styles.header}>
                        <div>
                            <h1>发现</h1>
                            <p className={styles.description}>查找可复用的科学工作流与工具</p>
                        </div>
                        <PillTabs
                            aria-label="界面主题"
                            items={[
                                { value: 'light', label: <><SunIcon /> 明色</> },
                                { value: 'dark', label: <><MoonIcon /> 暗色</> },
                            ]}
                            value={theme}
                            onValueChange={setTheme}
                        />
                    </header>

                    <section className={styles.toolbar} aria-label="资源搜索与筛选">
                        <SearchInput
                            aria-label="搜索资源"
                            placeholder="搜索资源"
                            value={query}
                            onChange={event => setQuery(event.target.value)}
                        />
                        <PillTabs
                            aria-label="资源领域"
                            items={DOMAINS}
                            value={domain}
                            onValueChange={setDomain}
                        />
                        <div className={styles.filters}>
                            <FilterChip selected={openOnly} onClick={() => setOpenOnly(!openOnly)}>
                                仅看已开放
                            </FilterChip>
                        </div>
                    </section>

                    <section className={styles.results} aria-live="polite">
                        <h2>推荐资源</h2>
                        <p className={styles.description}>
                            当前条件：{query || '全部关键词'} / {DOMAINS.find(item => item.value === domain)?.label}
                            {openOnly ? ' / 已开放' : ''}
                        </p>
                    </section>
                </main>
            </div>
        </UIProviders>
    );
}
