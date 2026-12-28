import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import styles from './ip/ip.module.css';
import layout from './app.module.css';

const brandGroups = [
    { label: '品牌基础', items: [['hero', '品牌概览'], ['naming', '命名体系']] },
    { label: '视觉规范', items: [['logo', '标识与安全范围'], ['type', '字体与排版'], ['color', '核心颜色'], ['misuse', '禁止用法']] },
    { label: '子品牌与联名', items: [['subbrand', '子品牌标识'], ['cobrand', '品牌联名规范'], ['generator', '联名标识生成']] },
    { label: '资源下载', items: [['download', '官方标识资源']] },
] as const;

const researchGroups = [
    { label: '品牌原则', items: [['principles', '三项核心原则']] },
    { label: '应用规范', items: [['name', '左上角命名'], ['agent', 'Agent 展示'], ['credits', '单位署名']] },
    { label: '应用示例', items: [['agent-examples', 'Agent 身份示例'], ['byline', '署名示例'], ['overview', '首页总览']] },
] as const;

type Page = 'brand' | 'research';
type ChapterEntry = (typeof brandGroups | typeof researchGroups)[number]['items'][number];
type Chapter = ChapterEntry[0];
function chapterConfig(page: Page) {
    const groups = page === 'brand' ? brandGroups : researchGroups;
    const chapters = groups.flatMap<ChapterEntry>(group => group.items);
    return { groups, chapters, firstChapter: chapters[0][0] };
}

const pages = { brand: chapterConfig('brand'), research: chapterConfig('research') };

function requestedChapter(page: Page): Chapter | undefined {
    const id = new URLSearchParams(location.search).get(`${page}-section`);
    if (page === 'research' && id === 'labels') return 'name';
    if (page === 'research' && id === 'chat') return 'agent-examples';
    return pages[page].chapters.find(([chapter]) => chapter === id)?.[0];
}

function chapterUrl(page: Page, chapter: Chapter): string {
    const params = new URLSearchParams(location.search);
    params.set(`${page}-section`, chapter);
    return `?${params}#${page}`;
}

function headingFor(page: Page, chapter: Chapter) {
    return document.getElementById(`${page}-${chapter}-title`);
}

export default function BrandChapterNav({ page = 'brand' }: { page?: Page }) {
    const { groups, chapters, firstChapter } = pages[page];
    const [active, setActive] = useState<Chapter>(() => requestedChapter(page) ?? firstChapter);
    const mobileToc = useRef<HTMLDetailsElement>(null);

    useEffect(() => {
        let frame = 0;
        function sync() {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                let current: Chapter = firstChapter;
                for (const [id] of chapters) {
                    const section = headingFor(page, id)?.closest('section');
                    if (section && section.getBoundingClientRect().top <= 140) current = id;
                }
                if (page === 'research' && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1) {
                    current = chapters[chapters.length - 1][0];
                }
                setActive(current);
            });
        }
        function restore() {
            if (location.hash !== `#${page}`) return;
            const chapter = requestedChapter(page);
            headingFor(page, chapter ?? firstChapter)?.closest('section')?.scrollIntoView();
            setActive(chapter ?? firstChapter);
        }
        if (requestedChapter(page)) restore();
        else sync();
        window.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('popstate', restore);
        return () => {
            window.removeEventListener('scroll', sync);
            window.removeEventListener('popstate', restore);
            cancelAnimationFrame(frame);
        };
    }, [page, chapters, firstChapter]);

    function follow(event: MouseEvent<HTMLAnchorElement>, chapter: Chapter) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const heading = headingFor(page, chapter);
        if (!heading) return;
        event.preventDefault();
        if (requestedChapter(page) !== chapter) history.pushState(null, '', chapterUrl(page, chapter));
        if (mobileToc.current) mobileToc.current.open = false;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        heading.closest('section')?.scrollIntoView();
        setActive(chapter);
    }

    const links = <nav data-page={page} aria-label={page === 'brand' ? '品牌规范章节' : '科研应用章节'} className={layout.brandChapterGroups}>
        {groups.map(({ label, items }) => <div key={label}>
            <p className={layout.brandChapterGroupLabel}>{label}</p>
            <ul className={styles.chapterLinks} aria-label={label}>
                {items.map(([id, title]) => <li key={id}>
                    <a href={chapterUrl(page, id)} aria-current={active === id ? 'location' : undefined} onClick={event => follow(event, id)}>{title}</a>
                </li>)}
            </ul>
        </div>)}
    </nav>;

    return <aside className={`${styles.page} ${styles.chapterToc}`}>
        <div className={styles.desktopToc}>
            <p className={styles.tocLabel}>本页内容</p>
            {links}
        </div>
        <details ref={mobileToc} className={styles.mobileToc}>
            <summary><span>本页内容</span><span>{chapters.find(([id]) => id === active)?.[1]}</span></summary>
            {links}
        </details>
    </aside>;
}
