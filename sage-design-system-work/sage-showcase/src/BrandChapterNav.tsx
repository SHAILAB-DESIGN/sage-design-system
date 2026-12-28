import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import styles from './ip/ip.module.css';
import layout from './app.module.css';

const chapterGroups = [
    { label: '品牌基础', items: [['hero', '品牌概览'], ['naming', '命名体系'], ['research', '科研应用']] },
    { label: '视觉规范', items: [['logo', '标识与安全范围'], ['type', '字体与排版'], ['color', '核心颜色'], ['misuse', '禁止用法']] },
    { label: '子品牌与联名', items: [['subbrand', '子品牌标识'], ['cobrand', '品牌联名规范'], ['generator', '联名标识生成']] },
    { label: '资源下载', items: [['download', '官方标识资源']] },
] as const;

type ChapterEntry = (typeof chapterGroups)[number]['items'][number];
type Chapter = ChapterEntry[0];
const chapters = chapterGroups.flatMap<ChapterEntry>(group => group.items);
const firstChapter = 'hero';

function requestedChapter(): Chapter | undefined {
    const id = new URLSearchParams(location.search).get('brand-section');
    return chapters.find(([chapter]) => chapter === id)?.[0];
}

function chapterUrl(chapter: Chapter): string {
    const params = new URLSearchParams(location.search);
    params.set('brand-section', chapter);
    return `?${params}#brand`;
}

function headingFor(chapter: Chapter) {
    return document.getElementById(`brand-${chapter}-title`);
}

export default function BrandChapterNav() {
    const [active, setActive] = useState<Chapter>(() => requestedChapter() ?? firstChapter);
    const mobileToc = useRef<HTMLDetailsElement>(null);

    useEffect(() => {
        let frame = 0;
        function sync() {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                let current: Chapter = firstChapter;
                for (const [id] of chapters) {
                    const section = headingFor(id)?.closest('section');
                    if (section && section.getBoundingClientRect().top <= 140) current = id;
                }
                setActive(current);
            });
        }
        function restore() {
            if (location.hash !== '#brand') return;
            const chapter = requestedChapter();
            headingFor(chapter ?? firstChapter)?.closest('section')?.scrollIntoView();
            setActive(chapter ?? firstChapter);
        }
        if (requestedChapter()) restore();
        else sync();
        window.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('popstate', restore);
        return () => {
            window.removeEventListener('scroll', sync);
            window.removeEventListener('popstate', restore);
            cancelAnimationFrame(frame);
        };
    }, []);

    function follow(event: MouseEvent<HTMLAnchorElement>, chapter: Chapter) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const heading = headingFor(chapter);
        if (!heading) return;
        event.preventDefault();
        if (requestedChapter() !== chapter) history.pushState(null, '', chapterUrl(chapter));
        if (mobileToc.current) mobileToc.current.open = false;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        heading.closest('section')?.scrollIntoView();
        setActive(chapter);
    }

    const links = <nav aria-label="品牌规范章节" className={layout.brandChapterGroups}>
        {chapterGroups.map(({ label, items }) => <div key={label}>
            <p className={layout.brandChapterGroupLabel}>{label}</p>
            <ul className={styles.chapterLinks} aria-label={label}>
                {items.map(([id, title]) => <li key={id}>
                    <a href={chapterUrl(id)} aria-current={active === id ? 'location' : undefined} onClick={event => follow(event, id)}>{title}</a>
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
