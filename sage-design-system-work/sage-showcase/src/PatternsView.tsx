import { useEffect, useState } from 'react';
import {
    BookOpenIcon,
    CheckCircle2Icon,
    CheckIcon,
    ListChecksIcon,
    TypeIcon,
    XCircleIcon,
    XIcon,
} from '@inkstone/icons';
import {
    Callout,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    Tag,
} from '@inkstone/ui';
import styles from './app.module.css';

const SECTIONS = [
    { id: 'spacing', label: '卡片间距' },
    { id: 'typography', label: '字号层级' },
    { id: 'title', label: '标题区减量' },
    { id: 'states', label: '状态与组件约束' },
    { id: 'acceptance', label: '页面验收清单' },
];

function Comparison({ good, bad }: { good: React.JSX.Element; bad: React.JSX.Element }): React.JSX.Element {
    return (
        <div className={styles.comparisonGrid}>
            <article className={styles.comparisonCard}>
                <div className={styles.goodLabel}><CheckCircle2Icon />推荐做法</div>
                {good}
            </article>
            <article className={styles.comparisonCard}>
                <div className={styles.badLabel}><XCircleIcon />避免做法</div>
                {bad}
            </article>
        </div>
    );
}

function CourseDemo({ inconsistent = false }: { inconsistent?: boolean }): React.JSX.Element {
    return (
        <div className={styles.courseDemo}>
            {['推荐课程', '热门课程'].map((module, moduleIndex) => (
                <section key={module} className={inconsistent && moduleIndex === 1 ? styles.inconsistentModule : undefined}>
                    <h3>{module}</h3>
                    <div className={styles.demoCardGrid}>
                        {['科学工作流', '数据分析基础'].map(course => (
                            <article key={course} className={styles.courseCard}>
                                <BookOpenIcon />
                                <strong>{course}</strong>
                                <span>可复用工作流</span>
                            </article>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}

function DocumentSection({
    id,
    title,
    description,
    children,
}: {
    id: string;
    title: string;
    description: string;
    children: React.ReactNode;
}): React.JSX.Element {
    return (
        <section id={`pattern-${id}`} className={styles.docSection}>
            <header className={styles.docSectionHeader}>
                <h2>{title}</h2>
                <p>{description}</p>
            </header>
            {children}
        </section>
    );
}

function RuleList({ items }: { items: string[] }): React.JSX.Element {
    return <ul className={styles.ruleList}>{items.map(item => <li key={item}><CheckIcon />{item}</li>)}</ul>;
}

export default function PatternsView(): React.JSX.Element {
    const [active, setActive] = useState('spacing');

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
            if (visible[0]) setActive(visible[0].target.id.replace('pattern-', ''));
        }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
        SECTIONS.forEach(section => {
            const element = document.getElementById(`pattern-${section.id}`);
            if (element) observer.observe(element);
        });
        return () => observer.disconnect();
    }, []);

    function jumpTo(id: string): void {
        setActive(id);
        document.getElementById(`pattern-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return (
        <div className={styles.patternsLayout}>
            <aside className={styles.patternsToc}>
                <SidebarGroup>
                    <SidebarGroupLabel>本页规范</SidebarGroupLabel>
                    <SidebarMenu>
                        {SECTIONS.map(section => (
                            <SidebarMenuItem key={section.id}>
                                <SidebarMenuButton isActive={active === section.id} onClick={() => jumpTo(section.id)}>
                                    <span>{section.label}</span>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
                <p>规则优先级：项目事实与已确认页面模板优先，以下为 Sage 通用页面约束。</p>
            </aside>

            <article className={styles.patternDocument}>
                <DocumentSection
                    id="spacing"
                    title="卡片间距：同类内容保持同一种节奏"
                    description="模块名称、内容数量或所在页面变化，不应该改变同类卡片的内部留白与横纵间距。"
                >
                    <Comparison good={<CourseDemo />} bad={<CourseDemo inconsistent />} />
                    <div className={styles.docRuleBlock}>
                        <h3>落地约束</h3>
                        <RuleList items={[
                            '同类卡片跨模块复用同一组件、Variant 和间距契约。',
                            '内边距、横纵间距、媒体与正文间距不得按模块分别修改。',
                            '页面区块间距与卡片间距可以使用不同 Token，但同一语义层级必须一致。',
                            '确需不同密度时使用公开 Variant 或经过批准的新页面规则。',
                        ]} />
                    </div>
                </DocumentSection>

                <DocumentSection
                    id="typography"
                    title="字号层级：正文优先保证可读性"
                    description="辅助信息可以弱化，但不能依赖过小字号制造层级。常规业务文字以 14px 为默认。"
                >
                    <Comparison
                        good={(
                            <div className={styles.typeDemoCard}>
                                <TypeIcon />
                                <h3>科学工作流</h3>
                                <p>使用统一正文与辅助文字层级，保证信息清晰可读。</p>
                                <span>14px 正文 · 14px 必要说明</span>
                            </div>
                        )}
                        bad={(
                            <div className={styles.typeDemoCard}>
                                <TypeIcon />
                                <h3>科学工作流</h3>
                                <p>正文仍应保持清晰，而不是连续叠加弱化的辅助字段。</p>
                                <div className={styles.buttonRow}><Tag>过多元数据</Tag><Tag>过小文字</Tag><Tag>重复说明</Tag></div>
                                <span>10–13px 连续小字不应成为默认层级</span>
                            </div>
                        )}
                    />
                    <div className={styles.docRuleBlock}>
                        <h3>字号使用表</h3>
                        <div className={styles.typographyRules}>
                            <div><strong>14px</strong><span>正文、导航、表单、卡片说明与必要副标题的默认值。</span></div>
                            <div><strong>12–13px</strong><span>仅用于必要辅助说明、短标签或元数据，并复核可读性。</span></div>
                            <div><strong>&lt; 12px</strong><span>禁止用于普通业务页面文字；Token 中存在也不代表可用。</span></div>
                        </div>
                    </div>
                </DocumentSection>

                <DocumentSection
                    id="title"
                    title="标题区减量：只保留必要信息"
                    description="减少装饰性字段，让标题与内容之间保持直接、明确的归属关系。"
                >
                    <Comparison
                        good={(
                            <div className={styles.titleDemo}>
                                <h3>推荐资源</h3>
                                <p>查看当前团队中可复用的科学工作流。</p>
                            </div>
                        )}
                        bad={(
                            <div className={styles.titleDemo}>
                                <span className={styles.demoOverline}>EXPLORE YOUR WORKSPACE</span>
                                <h3>推荐资源</h3>
                                <p>这里展示推荐资源，帮助你发现更多精彩内容。</p>
                                <p>更新于今天 · 为你精选 · 团队工作流</p>
                                <div className={styles.buttonRow}><Tag>装饰标签</Tag><Tag>额外字段</Tag></div>
                            </div>
                        )}
                    />
                    <div className={styles.docRuleBlock}>
                        <h3>信息取舍</h3>
                        <RuleList items={[
                            '标题上方默认不放口号、眉题、装饰英文、日期或无意义补充字段。',
                            '标题下方最多保留一个确有必要的副标题，不重复标题，不堆砌宣传语。',
                            '需要补充说明时优先放在标题下方，默认使用 14px。',
                            '标题右侧只保留“查看全部”等与当前内容集合直接相关的操作。',
                        ]} />
                    </div>
                </DocumentSection>

                <DocumentSection
                    id="states"
                    title="状态与组件约束"
                    description="视觉一致不能以牺牲真实组件、交互状态和可访问性为代价。"
                >
                    <div className={styles.documentGrid}>
                        <section><h3>真实复用</h3><RuleList items={[
                            '组件名称、注释和 CSS 类名不构成复用证据，必须有真实导入与调用。',
                            '通过公开 Props 和 Variants 实现状态，不用局部 CSS 篡改组件内部结构。',
                            '找不到对应组件时保留待确认项，不手写外观相似的替代控件。',
                        ]} /></section>
                        <section><h3>状态覆盖</h3><RuleList items={[
                            '按任务覆盖默认、悬停、焦点、选中、禁用、加载、空、错误和成功状态。',
                            '保留键盘操作、焦点可见性、可访问名称和状态反馈。',
                            '不得只依赖颜色传达状态，也不得仅降低对比度模拟禁用。',
                        ]} /></section>
                    </div>
                </DocumentSection>

                <DocumentSection
                    id="acceptance"
                    title="页面验收清单"
                    description="交付同时需要自动检查证据与真实渲染验收，任何一项都不能替代另一项。"
                >
                    <div className={styles.acceptanceList}>
                        {[
                            ['组件证据', '列出真实组件导入位置、公开 Props 和 Variants。'],
                            ['页面节奏', '对照不同模块截图，检查同类卡片间距与内边距是否一致。'],
                            ['文字层级', '扫描小于 12px 的固定字号，复核所有 12–13px 辅助文字。'],
                            ['标题信息', '确认标题上下没有装饰性或重复字段，必要副标题清晰可读。'],
                            ['主题与状态', '检查明暗主题、窄窗口、键盘交互及任务相关异常状态。'],
                            ['检查边界', '记录未解决例外；静态扫描通过不等于完整设计验收通过。'],
                        ].map(([title, description], index) => (
                            <div key={title} className={styles.acceptanceItem}>
                                <span>{String(index + 1).padStart(2, '0')}</span>
                                <div><strong>{title}</strong><p>{description}</p></div>
                                <ListChecksIcon />
                            </div>
                        ))}
                    </div>
                    <Callout tone="warning" title="自动检查的边界" icon={<XIcon />}>
                        静态扫描可以识别过小固定字号、失效变量和部分硬编码；同类卡片语义是否一致、标题字段是否必要，
                        仍必须结合真实渲染截图人工验收。
                    </Callout>
                </DocumentSection>
            </article>
        </div>
    );
}
