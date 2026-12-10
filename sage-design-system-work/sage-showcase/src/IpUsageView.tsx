import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadIcon } from '@inkstone/icons';
import { Button } from '@inkstone/ui';
import layout from './app.module.css';
import { Section, RuleList, Applications } from './ip/Sections';
import ScholarGreeting from './ip/ScholarGreeting';
import { CoFrameFigure, PoseFigures, FigmaMisuseExamples } from './ip/FigmaGuidelineFigures';
import StyleBoards from './ip/StyleBoards';
import content from './ip/content.json';
import IdentityPreview from './ip/IdentityPreview';
import styles from './ip/ip.module.css';

const chapters = content.navigation;
function initialChapter() {
    const requested = new URLSearchParams(location.search).get('ip-section');
    return chapters.some(([id]) => id === requested) ? requested! : 'intro';
}

export default function IpUsageView(): React.JSX.Element {
    const [active, setActive] = useState(initialChapter);
    const mobileToc = useRef<HTMLDetailsElement>(null);
    const goto = useCallback((id: string, updateHistory = true) => {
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
                            href={`${import.meta.env.BASE_URL}downloads/shusheng-image-spec.zip`}
                            download
                        >
                            下载 Skill
                        </Button>
                    </div>
                </div>
                <figure className={styles.heroMedia}><ScholarGreeting /></figure>
            </div>
        </section>
        <Section id="review" title={d.review.title} description={d.review.description}>
            <div className={styles.three}>
                {d.review.levels.map(([badge, title, description], i) => <article className={styles.softCard} key={title}>
                    <span className={[styles.green, styles.amber, styles.red][i]}>{badge}</span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                </article>)}
            </div>
        </Section>
        <Section id="identity" title={d.identity.title}>
            <IdentityPreview />
        </Section>
        <Section id="styles" title={d.styles.title} description={d.styles.description}><StyleBoards /></Section>
        <Applications />
        <Section id="guidelines" title={d.guidelines.title} description={d.guidelines.description}>
            <FigmaMisuseExamples showHeading={false} lead />
            <details className={`${styles.disclosure} ${styles.guidelinesDetails}`}>
                <summary>查看完整设计与交付细则（同框比例、动作规范、深浅色与体积标准）</summary>
                <div className={styles.disclosureBody}>
                    <RuleList items={d.guidelines.items} illustrations={{
                        '与其他形象同框': <CoFrameFigure />,
                        '动作与表情': <PoseFigures />,
                    }} />
                </div>
            </details>
        </Section>
        </article>
    </div>;
}
