import { useEffect, useMemo, useRef, useState } from 'react';
import {
    ArrowLeftIcon,
    ArrowUpRightIcon,
    ExternalLinkIcon,
} from '@inkstone/icons';
import {
    Button,
    Empty,
    LoadingIcon,
    PillTabs,
    SearchInput,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    Tag,
} from '@inkstone/ui';
import {
    categories,
    manifest,
    type ManifestComponent,
    type ManifestStory,
} from './showcase-data';
import styles from './app.module.css';

function initialComponent(): string {
    return new URLSearchParams(window.location.search).get('component') ?? '';
}

function initialStory(): string {
    return new URLSearchParams(window.location.search).get('story') ?? '';
}

function StoryFrame({
    url,
    title,
    compact = false,
}: {
    url: string;
    title: string;
    compact?: boolean;
}): React.JSX.Element {
    const [loaded, setLoaded] = useState(false);
    const [shouldLoad, setShouldLoad] = useState(!compact);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => setLoaded(false), [url]);

    useEffect(() => {
        if (!compact || !containerRef.current) return;
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            setShouldLoad(true);
            observer.disconnect();
        }, { rootMargin: '20%' });
        observer.observe(containerRef.current);
        return () => observer.disconnect();
    }, [compact]);

    return (
        <div ref={containerRef} className={compact ? styles.storyThumbnail : styles.storyCanvas}>
            {!loaded ? (
                <div className={styles.storyLoading}>
                    {shouldLoad ? <LoadingIcon /> : null}
                    <span>{shouldLoad ? '正在加载公开 Story' : '进入视口后加载预览'}</span>
                </div>
            ) : null}
            {shouldLoad ? (
                <iframe
                    key={url}
                    src={url}
                    title={title}
                    loading="lazy"
                    onLoad={() => setLoaded(true)}
                    tabIndex={compact ? -1 : 0}
                />
            ) : null}
        </div>
    );
}

function updateLocation(componentName: string, storyId: string): void {
    const url = new URL(window.location.href);
    if (componentName) {
        url.searchParams.set('component', componentName);
        if (storyId) url.searchParams.set('story', storyId);
        else url.searchParams.delete('story');
    } else {
        url.searchParams.delete('component');
        url.searchParams.delete('story');
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
}

export default function ComponentsView({ onDetailChange }: { onDetailChange?: (isDetail: boolean) => void }): React.JSX.Element {
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const [selectedName, setSelectedName] = useState(initialComponent);
    const [selectedStoryId, setSelectedStoryId] = useState(initialStory);
    const [detailMode, setDetailMode] = useState('story');

    const filtered = useMemo(() => {
        const normalized = query.trim().toLowerCase();
        return manifest.components.filter(component => {
            const matchesQuery = !normalized || `${component.name} ${component.title}`.toLowerCase().includes(normalized);
            const matchesCategory = category === 'all' || component.category === category;
            return matchesQuery && matchesCategory;
        });
    }, [category, query]);

    const selected = manifest.components.find(component => component.name === selectedName);
    const selectedStory = selected?.stories.find(story => story.id === selectedStoryId) ?? selected?.stories[0];

    useEffect(() => {
        onDetailChange?.(Boolean(selected));
    }, [onDetailChange, selected]);

    function openComponent(component: ManifestComponent): void {
        const story = component.stories[0];
        setSelectedName(component.name);
        setSelectedStoryId(story?.id ?? '');
        setDetailMode('story');
        updateLocation(component.name, story?.id ?? '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function closeComponent(): void {
        setSelectedName('');
        setSelectedStoryId('');
        updateLocation('', '');
    }

    function selectStory(story: ManifestStory): void {
        if (!selected) return;
        setSelectedStoryId(story.id);
        setDetailMode('story');
        updateLocation(selected.name, story.id);
    }

    if (selected) {
        return (
            <div className={styles.componentDetail}>
                <div className={styles.detailHeader}>
                    <Button variant="ghost" icon={<ArrowLeftIcon />} onClick={closeComponent}>全部组件</Button>
                    <div className={styles.detailTitleRow}>
                        <div className={styles.detailIdentity}>
                            <div>
                                <h1>{selected.name}</h1>
                                <div className={styles.detailEyebrow}>{selected.category}<Tag>{selected.status}</Tag></div>
                                <p>{selected.storyCount} 个公开 Stories，与目录中的其他组件使用同一预览和文档能力。</p>
                            </div>
                        </div>
                        <Button variant="secondary" href={selected.docsUrl} target="_blank" rel="noreferrer" icon={<ExternalLinkIcon />}>
                            原始 Storybook
                        </Button>
                    </div>
                </div>

                <PillTabs
                    aria-label="组件详情内容"
                    value={detailMode}
                    onValueChange={setDetailMode}
                    items={[
                        { value: 'story', label: 'Stories 预览' },
                        { value: 'docs', label: '使用文档' },
                    ]}
                />

                <div className={styles.detailWorkbench}>
                    <aside className={styles.storyNavigation}>
                        <SidebarGroup className={styles.storyGroup}>
                            <SidebarGroupLabel>Stories · {selected.storyCount}</SidebarGroupLabel>
                            <SidebarMenu>
                                {selected.stories.map(story => (
                                    <SidebarMenuItem key={story.id}>
                                        <SidebarMenuButton
                                            isActive={selectedStory?.id === story.id}
                                            onClick={() => selectStory(story)}
                                        >
                                            <span>{story.name}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroup>
                    </aside>
                    <section className={styles.storyStage}>
                        <div className={styles.storyStageHeader}>
                            <div>
                                <strong>{detailMode === 'docs' ? '组件文档' : selectedStory?.name ?? '组件文档'}</strong>
                                <span>{detailMode === 'docs' ? '公开 Docs' : '公开 Story 实时渲染'}</span>
                            </div>
                            <a
                                className={styles.textLink}
                                href={detailMode === 'docs' ? selected.docsUrl : selectedStory?.url ?? selected.docsUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                新窗口打开 <ArrowUpRightIcon />
                            </a>
                        </div>
                        <StoryFrame
                            url={detailMode === 'docs' ? selected.docsUrl : selectedStory?.url ?? selected.docsUrl}
                            title={`${selected.name} ${detailMode === 'docs' ? '使用文档' : selectedStory?.name ?? '预览'}`}
                        />
                    </section>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.viewStack}>
            <section>
                <div className={styles.catalogToolbar}>
                    <div className={styles.catalogSearchRow}>
                        <SearchInput
                            aria-label="搜索组件目录"
                            placeholder="搜索组件名称或分类"
                            value={query}
                            onChange={event => setQuery(event.target.value)}
                        />
                    </div>
                    <div className={styles.catalogFilterRow}>
                        <PillTabs
                            aria-label="组件分类"
                            value={category}
                            onValueChange={setCategory}
                            items={[
                                { value: 'all', label: '全部' },
                                ...categories.map(item => ({ value: item, label: item })),
                            ]}
                        />
                        <span className={styles.resultCount} aria-live="polite">显示 {filtered.length} 项</span>
                    </div>
                </div>

                {filtered.length ? (
                    <div className={styles.componentGrid}>
                        {filtered.map(component => {
                            const defaultStory = component.stories[0];
                            return (
                                <article key={component.name} className={styles.componentCard}>
                                    <div className={styles.componentCardAction}>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            icon={<ArrowUpRightIcon />}
                                            aria-label={`浏览 ${component.name} 组件`}
                                            onClick={() => openComponent(component)}
                                        >
                                            浏览组件
                                        </Button>
                                    </div>
                                    <StoryFrame
                                        compact
                                        url={defaultStory?.url ?? component.docsUrl}
                                        title={`${component.name} 默认预览`}
                                    />
                                    <div className={styles.componentCardHeader}>
                                        <div>
                                            <h3>{component.name}</h3>
                                            <p>{component.category} · {component.storyCount} 个 Stories</p>
                                        </div>
                                        <Tag>{component.status}</Tag>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <Empty description="没有匹配的组件" />
                )}
            </section>
            <a className={styles.textLink} href={manifest.source.baseUrl} target="_blank" rel="noreferrer">
                打开公开 Storybook <ArrowUpRightIcon />
            </a>
        </div>
    );
}
