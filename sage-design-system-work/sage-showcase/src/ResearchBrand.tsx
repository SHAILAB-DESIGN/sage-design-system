import { type ReactNode, useEffect, useState } from 'react';
import {
    ArrowRightIcon, ArrowUpIcon, ArrowUpRightIcon, BotIcon, BoxIcon, Building2Icon, CheckIcon, ChevronDownIcon,
    CircleHelpIcon, CopyIcon, HistoryIcon, ImageIcon, InfoIcon, LandmarkIcon, MessageSquareIcon,
    MoonIcon, PanelLeftIcon, PaperclipIcon, PlusIcon, SlidersHorizontalIcon,
} from '@inkstone/icons';
import { PillTabs, Segmented, StatusButton, UIProviders } from '@inkstone/ui';
import BrandChapterNav from './BrandChapterNav';
import { SectionHeading } from './view-shared';
import documentStyles from './ip/ip.module.css';
import layout from './app.module.css';
import styles from './ResearchBrand.module.css';

const base = `${import.meta.env.BASE_URL}brand-assets/`;
const examples = [
    { value: 'aero', label: '航天应用' },
    { value: 'math', label: '数学应用' },
];
const omni = { name: 'OmniArch', task: '面向空天工程的复杂方程智能求解', logo: 'omniarch-mark.png' };
const modes = [
    {
        label: '综合科研', role: '分析论文与数据，辅助推导和计算', name: '非常数学', logo: 'verymath-logo.png', task: '上传论文、数据或描述科研与计算任务',
        cases: [
            ['反例构造', '三块 ADMM 最小周期 66 收敛性反例构造'],
            ['Lean 形式化', '可求和误差下的能量收敛定理 Lean 4 证明'],
            ['符号计算', '四次多项式分裂域的中间域格与伽罗瓦对应'],
        ],
    },
    {
        label: '协同证明', role: '拆解命题，与用户协同证明', name: '书生·数衍', logo: 'coforest-logo.png', task: '拆解复杂命题，人机协同推进证明',
        cases: [
            ['可行性证明', '有限盒中的投影：判定可行性'],
            ['不等式与刚性', '八点数组：计算与等号结构'],
            ['反例构造', '符号矩阵：完整核验一个反例'],
        ],
    },
    {
        label: '全自动证明', role: '根据命题与已有论证自动推演证明', name: '书生·灵验', logo: 'sageturing-logo.png', task: '提交命题与已有论证',
        cases: [
            ['微分几何', '双曲空间极小子流形的 Ricci 曲率'],
            ['微分几何', '爱因斯坦张量的散度与二维恒零性'],
            ['通信复杂度', '通信协议中的星形禁忌构型'],
        ],
    },
];
const suggestions = [
    { question: '把攻角调到5°，看速度场', topic: '攻角 5° 下的速度场' },
    { question: '如何解读这张压力系数图？', topic: '压力系数图解读' },
    { question: '查看 CRM-082 的表面压力', topic: 'CRM-082 表面压力' },
];
// Captions from the reference homepage, not live solver data.
const studies = [
    ['AirfRANS 翼型绕流', 'aero-wing.jpg', '496 组工况 · 8 个原始网格'],
    ['CRM 三维机体', 'crm-preview.png', '5 组工况 · 压力与摩擦'],
    ['高雷诺数壁湍流', 'aero-wall.png', '平均误差较传统 RANS 低 57%'],
];
// Static frames from the math app's three mode illustrations.
const modeArt = [
    "    ·   ·   ·   ·   ·   ·   ·   ·   ·\n       ·   ·   ·   ∘◦○○○◦◦∘·   ·   ·   ·\n      ··∘◦◦◦◦∘· ∘◦○●○○○○○●●○◦∘·   ·   ·\n ·∘∘∘∘◦◦◦∘∘∘◦○●○●○◦∘◦○●○◦∘∘◦○●●○◦◦∘∘◦◦◦∘∘∘·\n    ·∘∘◦○○○○○○○◦◦○●●○◦∘ ·   ·∘◦◦○○○○◦◦∘∘·\n       ··∘∘∘∘· ·   ·   ·   ·   · ·∘·   ·\n      ·   ·   ·   ·   ·   ·   ·   ·   ·",
    "   ·     ·     ·  ╭─────◇───────┬──────∘\n       ╭────◉─────┤             ╰──────✕\n   ·   │ ·  ┆  ·  ╰─────◇──────────────∘\n  ◇────┼────◈┄┄┄┄┄┄┄┄┄┄┄◇┄┄┄┄┄┄┄┄┄┄∘\n   ·   │ ·  ┆  ·  ╭─────◇──────────────∘\n       ╰────◉─────┤             ╭──────✕\n   ·     ·     ·  ╰─────◇───────┴──────∘",
    "                  ◇◇ ◇◇◇◇◇◇◦◇◇◇◇◇\n          ◇◇◇◇◇◇◦∘◇∘ ∘◇∘·∘◇∘∘◇◇◇◇◇◇◇◦\n       ◦◇◦◦◇∘∘:◇·  ◦   ◦  ∘◦∘∘◦◦◦◦◦:∘\n      ∘◦∘◦∘:◦:∘·∘·◇◇∘◇◇·◇◦···· ····::\n       :·: · · ··∘◦◇◇◇◇◇∘∘::·\n\n"
];
const lab = { name: '上海人工智能实验室', logo: 'shlab-logo.webp', url: 'https://www.shlab.org.cn/' };
const beihang = { name: '北京航空航天大学', logo: 'beihang-logo.png', url: 'https://www.buaa.edu.cn/' };

const template = `科研应用品牌信息
1. 左上角
我来端砚做____。横标后的能力名称为「____」。
2. Agent 身份（按任务或步骤填写）
任务或步骤____，负责的 Agent 名称____，图标____，职责____。
执行时在____展示当前 Agent，完成后在____标明结果由谁生成。
如有模型，名称为____，在____步骤或结果中标注。
3. 首页底部（按约定顺序逐一填写）
单位全称____，参与角色____，标识文件____，官网链接____。
只参与某个 Agent 的团队及贡献____，写在____的介绍中。`;

function CopyTemplate() {
    return (
        <StatusButton
            variant="secondary" size="sm" icon={<CopyIcon />} succeededIcon={<CheckIcon />}
            label="复制填写模板" pendingLabel="正在复制" succeededLabel="已复制模板"
            failedLabel="复制失败，重试" disableWhilePending resetAfterMs={2400}
            onAction={() => navigator.clipboard.writeText(template)}
        />
    );
}

function NumberMark({ value }: { value: number }) {
    return <span className={styles.number} aria-hidden="true">{value}</span>;
}

function Identity({ label, variant = 'auto' }: { label: string; variant?: 'auto' | 'full' | 'compact' }) {
    return (
        <div className={styles.identity}>
            <picture className={variant === 'compact' ? styles.compactMark : undefined}>
                {variant !== 'full' && <source media={variant === 'compact' ? 'all' : '(max-width: 386px)'} srcSet={`${base}SageInkstone_Icon_Primary_RGB.svg`} />}
                <img src={`${base}SageInkstone_CN_Primary_RGB.svg`} alt="书生·端砚" width="526" height="215" />
            </picture>
            <strong>{label}</strong>
        </div>
    );
}

function Credits() {
    return (
        <div className={styles.credits} data-theme="light">
            <div>
                {[lab, beihang].map(item => (
                    <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                        <img src={`${base}research/${item.logo}`} alt={item.name} />
                    </a>
                ))}
            </div>
        </div>
    );
}

function ProductLabel({ math }: { math: boolean }) {
    return (
        <div className={styles.productLabel}>
            <img src={`${base}research/inkstone-logo-horizontal.svg`} alt="书生·端砚" />
            <strong>{math ? '数学' : '空天方程'}</strong>
        </div>
    );
}

function Capability({ item }: { item: typeof omni }) {
    return (
        <div className={styles.capability} aria-live="polite">
            <span className={styles.agentName}>
                <img src={`${base}research/${item.logo}`} alt="" />
                <strong>{item.name}</strong>
            </span>
            <span>{item.task}</span>
        </div>
    );
}

type ModeChoice = { mode: number; onMode: (index: number) => void; compact: boolean };

function ModePicker({ mode, onMode, compact }: ModeChoice) {
    return (
        <Segmented
            aria-label="选择数学研究模式" shape="round" size={compact ? 'sm' : 'md'}
            value={mode} options={modes.map(({ label }, value) => ({ label, value }))}
            onChange={onMode}
        />
    );
}

function AgentLabel() {
    return <span className={styles.agentName}><BotIcon aria-hidden="true" /><strong>Agent 名称</strong></span>;
}

function UnitLabels() {
    return (
        <div className={styles.units}>
            <span><LandmarkIcon aria-hidden="true" />单位名称</span>
            <span><Building2Icon aria-hidden="true" />单位名称</span>
        </div>
    );
}

function Principles() {
    return (
        <section aria-labelledby="research-principles-title">
            <SectionHeading id="research-principles-title" title="品牌原则" action={<CopyTemplate />} />
            <figure className={styles.principles}>
                <figcaption>
                    <ol className={styles.principleList}>
                        <li>
                            <h3><NumberMark value={1} />应用以核心能力命名</h3>
                            <p>书生·端砚标识右侧仅列应用能力名称，不并列其他品牌。</p>
                        </li>
                        <li>
                            <h3><NumberMark value={2} />明确当前 Agent 身份</h3>
                            <p>让用户在执行任务和查看结果时，都能识别负责该任务的 Agent。</p>
                        </li>
                        <li>
                            <h3><NumberMark value={3} />单位按参与范围署名</h3>
                            <p>参与单位在首页底部署名。仅参与单个助手的团队在助手介绍中署名。</p>
                        </li>
                    </ol>
                    <p className={styles.customScope}>各应用可根据学科特点，自主设计首页主视觉、任务布局、研究流程、专业工具和结果视图。</p>
                </figcaption>
                <div className={styles.preview} data-theme="light" role="group" aria-label="科研应用首页布局示意">
                    <AnnotatedRow number={1} title="左上角 · 平台与应用能力"
                        note="能力名称紧邻平台标识。切换任务模式时，应用名称保持不变。">
                        <Identity label="能力名称" />
                    </AnnotatedRow>
                    <div className={styles.workspace}>
                        <div className={styles.visualArea}><ImageIcon aria-hidden="true" />主视觉与工作区 · 可自定义</div>
                        <AnnotatedRow number={2} title="任务进行中 · Agent 身份"
                            note="在任务步骤旁标明当前 Agent，切换时同步更新名称和图标。">
                            <div className={styles.taskStep}>
                                <span>分析数据</span>
                                <AgentLabel />
                            </div>
                        </AnnotatedRow>
                    </div>
                    <AnnotatedRow number={3} title="首页底部 · 参与单位"
                        note="单位标识按约定顺序排列，保留原色和比例，分别链接至官网。">
                        <UnitLabels />
                    </AnnotatedRow>
                </div>
            </figure>
        </section>
    );
}

function NameDiagram() {
    return (
        <figure className={styles.diagram} data-theme="light" aria-label="左上角标识组合。常规宽度使用横标，窄屏只替换为图形标，能力名称始终完整显示。">
            <div className={styles.nameGuide} aria-hidden="true">
                <div className={styles.leaders}><span>平台标识</span><span>应用能力</span></div>
                <Identity variant="full" label="能力名称" />
                <div className={styles.narrow}><span>窄屏</span><Identity variant="compact" label="能力名称" /></div>
            </div>
        </figure>
    );
}

function AgentDiagram() {
    return (
        <figure className={styles.diagram} data-theme="light" aria-label="任务执行时标明当前 Agent，结果保留生成它的 Agent 的名称和图标。">
            <div className={styles.detailRow}>
                <span>任务执行</span>
                <div><AgentLabel /><span>正在分析数据…</span></div>
            </div>
            <div className={styles.detailRow}>
                <span>分析结果</span>
                <div><AgentLabel /><div className={styles.lines} aria-hidden="true" /></div>
            </div>
        </figure>
    );
}

function CreditDiagram() {
    return (
        <figure className={styles.diagram} data-theme="light" aria-label="按参与范围区分首页署名与助手署名">
            <div className={styles.detailRow}>
                <span>首页底部</span>
                <div className={styles.footerDetail}><UnitLabels /></div>
            </div>
            <div className={styles.detailRow}>
                <span>助手介绍</span>
                <div className={styles.profileDetail}><AgentLabel /><span>团队全称 · 具体贡献</span></div>
            </div>
        </figure>
    );
}

const standards = [
    {
        id: 'name', Diagram: NameDiagram, title: '左上角命名',
        rule: '端砚标识后只写应用能力，不并列第二个品牌。',
        details: [
            ['名称', '补全「我来端砚做____」，用能概括主要任务的短语命名。切换模式时，应用名称保持不变。'],
            ['排版', '使用官方横版标识，右侧单独放文字标签。空间不足时换用图形标，保留完整的能力名称。'],
        ],
    },
    {
        id: 'agent', Diagram: AgentDiagram, title: 'Agent 展示',
        rule: '用户应能看出当前由哪个 Agent 负责、它在做什么。',
        details: [
            ['任务执行', '在工具栏、任务卡片或流程节点旁展示 Agent 名称和图标。若由其他 Agent 接手，随步骤更新标识。'],
            ['结果归属', '结果旁保留原 Agent 的名称和图标，不随当前选择改变。模型名称和数据来源可单独标注。'],
        ],
    },
    {
        id: 'credits', Diagram: CreditDiagram, title: '单位署名',
        rule: '按参与范围署名，区分应用的参与单位和助手的开发团队。',
        details: [
            ['首页底部', '核对参与单位的全称、角色和顺序。标识保留原色和比例，分别链接至官网。使用「联合发布」前，须经各方确认。'],
            ['助手介绍', '仅参与某个助手的团队，在该助手介绍中写明团队全称和具体贡献。'],
        ],
    },
];

function Standards() {
    return (
        <section aria-labelledby="research-standards-title">
            <SectionHeading id="research-standards-title" title="应用规范" />
            <div className={styles.standards}>
                {standards.map(({ id, Diagram, title, rule, details }, index) => (
                    <section key={id} aria-labelledby={`research-${id}-title`}>
                        <div>
                            <h3 id={`research-${id}-title`}><NumberMark value={index + 1} />{title}</h3>
                            <strong>{rule}</strong>
                            <dl>
                                {details.map(([term, text]) => (
                                    <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
                                ))}
                            </dl>
                        </div>
                        <Diagram />
                    </section>
                ))}
            </div>
        </section>
    );
}

function NamingExamples() {
    return (
        <section aria-labelledby="research-labels-title">
            <SectionHeading id="research-labels-title" title="命名对照"
                description="两款应用都把端砚标识放在侧栏左上角。看标识右侧的短标签，再看首页如何补充具体用途。" />
            <div className={styles.pair}>
                <figure className={styles.figure}>
                    <div className={styles.lockups} data-theme="light"><ProductLabel math={false} /></div>
                    <figcaption>
                        <h3>空天方程 · 点明研究对象</h3>
                        <p>左上角写「空天方程」。首页标题从翼型升力切入，标题下再介绍方程求解基础模型 OmniArch。</p>
                    </figcaption>
                </figure>
                <figure className={styles.figure}>
                    <div className={styles.lockups} data-theme="light"><ProductLabel math /></div>
                    <figcaption>
                        <h3>数学 · 用任务补充学科名称</h3>
                        <p>左上角保留「数学」，具体任务由「综合科研」「协同证明」「全自动证明」三个入口说明。切换模式时，左上角不变。</p>
                    </figcaption>
                </figure>
            </div>
            <p className={styles.note}><strong>新应用如何取名？</strong> 优先写出用户能完成的任务。若沿用学科简称，应在首屏明确可选任务。模型名和助手名各自放在对应的使用位置。</p>
        </section>
    );
}

function PromptBox({ math }: { math: boolean }) {
    return (
        <div className={styles.prompt}>
            <span>{math ? '描述一个数学问题、猜想，或者直接粘贴一段论文片段……' : '输入工况或提问，例如「用 #001 算攻角 5 度、雷诺数 300 万」'}</span>
            <div>
                {math ? <PaperclipIcon aria-hidden="true" /> : <span><SlidersHorizontalIcon aria-hidden="true" />工况调节</span>}
                <span>
                    {math && <BoxIcon aria-hidden="true" />}
                    {!math && <img src={`${base}research/intern.svg`} width="16" height="16" alt="" />}
                    <span>{math ? '默认' : 'Sage-S2.1-Flash'}</span><ChevronDownIcon aria-hidden="true" />
                </span>
                <ArrowUpIcon aria-hidden="true" />
            </div>
        </div>
    );
}

function AgentExamples(choice: ModeChoice) {
    const mode = modes[choice.mode];
    return (
        <section aria-labelledby="research-agent-examples-title">
            <SectionHeading id="research-agent-examples-title" title="Agent 身份示例"
                description="在任务和结果旁展示 Agent 的名称、图标和职责。切换下方的数学研究模式，查看对应的 Agent。" />
            <div className={styles.figure}>
                <div className={styles.agentExample}>
                    <div>
                        <h3>空天方程 · 查看结果</h3>
                        <div className={styles.analysisResult}>
                            <img src={`${base}research/aero-wing.jpg`} alt="" />
                            翼型绕流分析 · V1
                        </div>
                    </div>
                    <ArrowRightIcon aria-hidden="true" />
                    <div className={styles.agentProfile}>
                        <BotIcon size={24} aria-hidden="true" />
                        <div><strong>OmniArch 气动助手</strong><p>解读翼型压力分布与升力变化</p></div>
                    </div>
                </div>
                <div className={styles.agentExample}>
                    <div>
                        <h3>数学 · 切换研究模式</h3>
                        <ModePicker {...choice} />
                    </div>
                    <ArrowRightIcon aria-hidden="true" />
                    <div className={styles.agentProfile} aria-live="polite" aria-atomic="true">
                        <img data-theme="light" src={`${base}research/${mode.logo}`} alt="" />
                        <div><strong>{mode.name}</strong><p>{mode.role}</p></div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function CreditExample() {
    return (
        <section aria-labelledby="research-byline-title">
            <SectionHeading id="research-byline-title" title="署名示例" />
            <figure className={`${styles.figure} ${styles.byline}`}>
                <figcaption>
                    <h3>空天方程 · 合作机构</h3>
                    <p>首页底部依次展示上海人工智能实验室和北京航空航天大学。两个标识保留原色和比例，分别链接至官网。</p>
                </figcaption>
                <div className={styles.footerDemo} data-theme="light"><Credits /></div>
            </figure>
        </section>
    );
}

function AnnotatedRow({ number, title, note, children }: {
    number: number; title: string; note: string; children: ReactNode;
}) {
    return (
        <div className={styles.annotatedRow}>
            <div className={styles.target}>{children}</div>
            <div className={styles.annotation}>
                <NumberMark value={number} />
                <div><strong>{title}</strong><p>{note}</p></div>
            </div>
        </div>
    );
}

function AeroHome() {
    return (
        <div className={styles.aeroMain}>
            <div className={styles.aeroHome}>
                <div className={styles.greeting}>
                    <picture>
                        <source media="(prefers-reduced-motion: reduce)" srcSet={`${base}research/airfoil-flow.svg?motion=off#still`} />
                        <img className={styles.wing} src={`${base}research/airfoil-flow.svg`} width="280" height="88" alt="翼型与气流示意" />
                    </picture>
                    <strong>从压力分布，读懂翼型升力</strong>
                    <Capability item={omni} />
                </div>
                <div className={styles.start}>
                    <PromptBox math={false} />
                    <div className={styles.suggestions} role="group" aria-label="推荐问题">
                        {suggestions.map(({ question }) => (
                            <span key={question}>{question}<ArrowUpRightIcon size={14} aria-hidden="true" /></span>
                        ))}
                    </div>
                </div>
                <div className={styles.studies}>
                    <strong>跨雷诺数气动预测<InfoIcon aria-hidden="true" /></strong>
                    <div>{studies.map(([name, file, description]) => (
                        <div key={name}>
                            <img src={`${base}research/${file}`} alt="" loading="lazy" />
                            <div><strong>{name}</strong><span>{description}</span></div>
                        </div>
                    ))}</div>
                </div>
            </div>
            <Credits />
        </div>
    );
}

function Overview(choice: ModeChoice) {
    const [example, setExample] = useState('aero');
    const math = example === 'math';
    const mode = modes[choice.mode];
    return (
        <section aria-label="科研应用品牌示例">
            <SectionHeading id="research-overview-title" title="应用示例" />
            <div className={styles.toolbar}>
                <PillTabs aria-label="科研应用示例" value={example} onValueChange={setExample} items={examples} />
            </div>
            <div className={styles.preview} data-theme="light" role="group" aria-label={math ? '数学首页示例' : '空天方程首页示例'}>
                <div className={math ? styles.caseLayout : `${styles.caseLayout} ${styles.aeroLayout}`}>
                    <div className={styles.caseSidebar}>
                        <div><ProductLabel math={math} /><PanelLeftIcon aria-hidden="true" /></div>
                        <div className={styles.sidebarSketch} aria-hidden="true">
                            <span><PlusIcon />新建对话</span>最近对话
                            {math ? <><div className={styles.lines} /><div className={styles.lines} /></> : (
                                <div className={styles.history}>
                                    {suggestions.map(({ topic }) => <div key={topic}><MessageSquareIcon />{topic}</div>)}
                                    <div><HistoryIcon />全部对话</div>
                                </div>
                            )}
                        </div>
                        {!math && <div className={styles.localTools} aria-hidden="true">
                            <span>砚</span>本地模式<CircleHelpIcon /><MoonIcon />
                        </div>}
                    </div>
                    {math ? (
                        <div className={styles.home}>
                            <pre className={styles.mathArt} aria-hidden="true">{modeArt[choice.mode]}</pre>
                            <strong>从一个问题开始今天的推演</strong>
                            <UIProviders themeId="light"><ModePicker {...choice} /></UIProviders>
                            <Capability item={mode} />
                            <PromptBox math />
                            <ul className={styles.mathCases}>
                                {mode.cases.map(([category, title]) => <li key={title}><span>{category}</span>{title}</li>)}
                            </ul>
                        </div>
                    ) : <AeroHome />}
                </div>
            </div>
        </section>
    );
}

export default function ResearchBrand() {
    const [mode, setMode] = useState(1);
    const [compact, setCompact] = useState(() => matchMedia('(max-width: 350px)').matches);
    useEffect(() => {
        const query = matchMedia('(max-width: 350px)');
        const update = () => setCompact(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    const choice = { mode, onMode: setMode, compact };
    return (
        <div className={documentStyles.documentLayout}>
            <BrandChapterNav page="research" />
            <article className={`${layout.viewStack} ${styles.document}`}>
                <Principles />
                <Standards />
                <NamingExamples />
                <AgentExamples {...choice} />
                <CreditExample />
                <Overview {...choice} />
            </article>
        </div>
    );
}
