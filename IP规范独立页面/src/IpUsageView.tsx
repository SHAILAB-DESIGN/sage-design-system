import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadIcon } from '@inkstone/icons';
import { Button } from '@inkstone/ui';
import layout from './app.module.css';
import { Section, Cards, RuleList, Applications, Cases } from './ip/Sections';
import ScholarGreeting from './ip/ScholarGreeting';
import { CoFrameFigure, PoseFigures, FigmaMisuseExamples } from './ip/FigmaGuidelineFigures';
import StyleBoards from './ip/StyleBoards';
import content from './ip/content.json';
import IdentityPreview from './ip/IdentityPreview';
import styles from './ip/ip.module.css';

const chapters = content.navigation.filter(([id]) => id !== 'maintenance');
function initialChapter() {
    const requested = new URLSearchParams(location.search).get('ip-section');
    return content.navigation.some(([id]) => id === requested) ? requested! : 'intro';
}

export default function IpUsageView(): React.JSX.Element {
    const [active, setActive] = useState(initialChapter);
    const mobileToc = useRef<HTMLDetailsElement>(null);
    const maintenance = useRef<HTMLDetailsElement>(null);
    const goto = useCallback((id: string, updateHistory = true) => {
        if (id === 'maintenance' && maintenance.current) maintenance.current.open = true;
        if (updateHistory) {
            const url = new URL(location.href);
            url.searchParams.set('ip-section', id);
            url.hash = 'ip';
            history.pushState(null, '', `${url.pathname}${url.search}${url.hash}`);
        }
        setActive(id);
        if (mobileToc.current) mobileToc.current.open = false;
        document.getElementById(`ip-${id}`)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }, []);
    useEffect(() => {
        const requested = new URLSearchParams(location.search).get('ip-section');
        if (requested) {
            if (requested === 'maintenance' && maintenance.current) maintenance.current.open = true;
            document.getElementById(`ip-${initialChapter()}`)?.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
        const restore = () => goto(initialChapter(), false);
        let pending = false;
        let disposed = false;
        const sync = () => {
            if (pending) return;
            pending = true;
            requestAnimationFrame(() => {
                pending = false;
                if (disposed) return;
                let chosen = 'intro';
                for (const [id] of chapters) {
                    const el = document.getElementById(`ip-${id}`);
                    if (el && el.getBoundingClientRect().top <= 140) chosen = id;
                }
                setActive(chosen);
            });
        };
        window.addEventListener('scroll', sync, { passive: true });
        window.addEventListener('popstate', restore);
        return () => { disposed = true; window.removeEventListener('scroll', sync); window.removeEventListener('popstate', restore); };
    }, [goto]);
    const d = content;
    const chapterLinks = () => <nav aria-label="IP 规范章节"><ul className={styles.chapterLinks}>
        {chapters.map(([id, label]) => <li key={id}><a
            href={`?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(location.search)), 'ip-section': id })}#ip`}
            aria-current={active === id ? 'location' : undefined}
            onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); goto(id); } }}
        >{label}</a></li>)}
    </ul></nav>;
    return <div className={`${styles.page} ${styles.documentLayout}`}>
        <aside className={styles.chapterToc}>
            <div className={styles.desktopToc}><p className={styles.tocLabel}>本页内容</p>{chapterLinks()}</div>
            <details ref={mobileToc} className={styles.mobileToc}>
                <summary><span>本页内容</span><span>{chapters.find(([id]) => id === active)?.[1]}</span></summary>
                {chapterLinks()}
            </details>
        </aside>
        <article className={layout.patternDocument}>
        <section id="ip-intro" className={styles.section} aria-label="IP 介绍">
            <div className={styles.hero}>
                <div className={styles.heroCopy}>
                    <h2>{d.intro.title}</h2><p>{d.intro.description}</p>
                    <div className={styles.skillEntry}>
                        <div className={styles.skillEntryCopy}>
                            <strong>书生 IP 全场景视觉 Skill</strong>
                            <span>导入 AI 工具，按规范生成书生形象素材</span>
                        </div>
                        <Button
                            variant="secondary"
                            size="sm"
                            icon={<DownloadIcon />}
                            href={`${import.meta.env.BASE_URL}downloads/shusheng-ip.zip`}
                            download
                        >
                            下载 Skill
                        </Button>
                    </div>
                </div>
                <figure className={styles.heroMedia}><ScholarGreeting /></figure>
            </div>
            <div className={styles.brandStory} aria-label={d.intro.personality.title}>
                {d.intro.personality.items.map(([title, text]) => <div key={title}><h3>{title}</h3><p>{text}</p></div>)}
            </div>
        </section>
        <Section id="identity" title={d.identity.title}>
            <IdentityPreview />
        </Section>
        <Section id="styles" title={d.styles.title} description={d.styles.description}><StyleBoards /></Section>
        <Applications />
        <Section id="guidelines" title={d.guidelines.title}><RuleList items={d.guidelines.items} illustrations={{
                '与其他形象同框': <CoFrameFigure />,
                '动作与表情': <PoseFigures />,
            }} /><FigmaMisuseExamples /></Section>
        <Cases />
        <details id="ip-maintenance" ref={maintenance} className={styles.maintenance}>
            <summary>素材使用与更新说明</summary>
            <div className={styles.maintenanceBody}><h3 className={styles.subheading}>使用分级与审核标准</h3><div className={styles.three}>{d.maintenance.reviewLevels.map(([title, description], i) => <article className={styles.softCard} key={title}><span className={[styles.green, styles.amber, styles.red][i]}>{['绿灯 · 直接使用', '黄灯 · 品牌复核', '红灯 · 立项评审'][i]}</span><h3>{title}</h3><p>{description}</p></article>)}</div><h3 className={styles.subheading}>提需与更新流程</h3><Cards items={d.maintenance.items} columns={3} /></div>
        </details>
        </article>
    </div>;
}
