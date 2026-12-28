import { type ReactNode, useEffect, useState } from 'react';
import { ArrowUpIcon, BotIcon, Building2Icon, CheckIcon, CopyIcon, ImageIcon, LandmarkIcon, PaperclipIcon, SlidersHorizontalIcon, BoxIcon, ChevronDownIcon, PlusIcon, PanelLeftIcon } from '@inkstone/icons';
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
        label: '综合科研', name: '非常数学', logo: 'verymath-logo.png', task: '上传论文、数据或描述科研与计算任务',
        cases: [
            ['反例构造', '三块 ADMM 最小周期 66 收敛性反例构造'],
            ['Lean 形式化', '可求和误差下的能量收敛定理 Lean 4 证明'],
            ['符号计算', '四次多项式分裂域的中间域格与伽罗瓦对应'],
        ],
    },
    {
        label: '协同证明', name: '书生·数衍', logo: 'coforest-logo.png', task: '拆解复杂命题，人机协同推进证明',
        cases: [
            ['可行性证明', '有限盒中的投影：判定可行性'],
            ['不等式与刚性', '八点数组：计算与等号结构'],
            ['反例构造', '符号矩阵：完整核验一个反例'],
        ],
    },
    {
        label: '全自动证明', name: '书生·灵验', logo: 'sageturing-logo.png', task: '提交命题与已有论证',
        cases: [
            ['微分几何', '双曲空间极小子流形的 Ricci 曲率'],
            ['微分几何', '爱因斯坦张量的散度与二维恒零性'],
            ['通信复杂度', '通信协议中的星形禁忌构型'],
        ],
    },
];
const studies = [
    ['AirfRANS 翼型绕流', 'aero-wing.jpg'],
    ['CRM 三维机体', 'crm-preview.png'],
    ['高雷诺数壁湍流', 'aero-wall.png'],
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
2. 任务入口与回复（每个模式填写一行）
任务模式____，Agent 对外名称____，图标____，能帮用户____。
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
            <span>· {item.task}</span>
        </div>
    );
}

type ModeChoice = { mode: number; onMode: (index: number) => void; compact: boolean };

function ModePicker({ mode, onMode, compact }: ModeChoice) {
    return (
        <UIProviders themeId="light">
            <Segmented
                aria-label="选择数学研究模式" shape="round" size={compact ? 'sm' : 'md'}
                value={mode} options={modes.map(({ label }, value) => ({ label, value }))}
                onChange={onMode}
            />
        </UIProviders>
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
                            <h3><NumberMark value={2} />Agent 标识保持一致</h3>
                            <p>同一 Agent 在任务入口与回复中应使用相同的名称和图标。</p>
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
                        <div className={styles.visualArea}><ImageIcon aria-hidden="true" />主视觉与任务区 · 可自定义</div>
                        <AnnotatedRow number={2} title="入口与回复 · Agent 身份"
                            note="在输入框附近展示当前助手，在回复开头标明同一助手。">
                            <div className={styles.composer}>
                                <AgentLabel />
                                <span>输入研究任务</span>
                                <ArrowUpIcon aria-hidden="true" />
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
        <figure className={styles.diagram} data-theme="light" aria-label="同一助手从任务入口到回复，图标和名称保持一致。">
            <div className={styles.detailRow}>
                <span>任务入口</span>
                <div className={styles.entryDetail}><AgentLabel /><span>一句话说明能做什么</span></div>
            </div>
            <div className={styles.detailRow}>
                <span>回复开头</span>
                <div className={styles.replyDetail}><AgentLabel /><div className={styles.lines} aria-hidden="true" /></div>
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
        rule: '同一助手在任务入口和回复中使用相同的名称与图标。',
        details: [
            ['任务入口', '只有一个助手时，在输入框附近写出名称和一句用途说明。有多个助手时，先让用户选任务，再显示对应助手。'],
            ['回复与结果', '回复开头标明助手。模型名放在对应步骤或结果旁，已有数据注明来源。'],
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
                <span>{math ? <BoxIcon aria-hidden="true" /> : null}{math ? '默认' : 'Sage-S2.1-Flash'}<ChevronDownIcon aria-hidden="true" /></span>
                <ArrowUpIcon aria-hidden="true" />
            </div>
        </div>
    );
}

function EntryExamples(choice: ModeChoice) {
    return (
        <section aria-labelledby="research-chat-title">
            <SectionHeading id="research-chat-title" title="任务入口示例"
                description="输入框上方展示的名称有不同含义。空天方程介绍专用模型，数学展示当前模式对应的助手。" />
            <div className={styles.pair}>
                <figure className={styles.figure}>
                    <figcaption>
                        <h3>空天方程 · 专用模型</h3>
                        <p>OmniArch 是方程求解基础模型。输入框右下角的 Sage-S2.1-Flash 是模型选择器当前显示的选项。</p>
                    </figcaption>
                    <div className={styles.entry} data-theme="light">
                        <strong>从压力分布，读懂翼型升力</strong>
                        <Capability item={omni} />
                        <PromptBox math={false} />
                    </div>
                </figure>
                <figure className={styles.figure}>
                    <figcaption>
                        <h3>数学 · 按任务选择助手</h3>
                        <p>切换研究模式，观察下方的助手名称、图标和任务说明。输入框内的「默认」指底座模型选项。</p>
                    </figcaption>
                    <div className={styles.entry} data-theme="light">
                        <ModePicker {...choice} />
                        <Capability item={modes[choice.mode]} />
                        <PromptBox math />
                    </div>
                </figure>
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

function CaseNote({ number, children }: { number: number; children: ReactNode }) {
    return <div className={styles.caseNote}><NumberMark value={number} /><span>{children}</span></div>;
}

function Overview(choice: ModeChoice) {
    const [example, setExample] = useState('aero');
    const math = example === 'math';
    const mode = modes[choice.mode];
    return (
        <section aria-label="科研应用品牌示例">
            <SectionHeading id="research-overview-title" title="应用示例"
                description="按两款应用的首页重绘。切换应用或数学模式，对照蓝色标注查看应用名称、模型或助手、单位署名。" />
            <div className={styles.toolbar}>
                <PillTabs aria-label="科研应用示例" value={example} onValueChange={setExample} items={examples} />
            </div>
            <div className={styles.preview} data-theme="light" role="group" aria-label={math ? '数学首页示例' : '空天方程首页示例'}>
                <div className={styles.caseLayout}>
                    <div className={styles.caseSidebar}>
                        <div><ProductLabel math={math} /><PanelLeftIcon aria-hidden="true" /></div>
                        <CaseNote number={1}>{math ? '切换助手时，左上角仍显示「数学」。' : '左上角写「空天方程」，模型名称放在主内容区。'}</CaseNote>
                        <div className={styles.sidebarSketch} aria-hidden="true">
                            <span><PlusIcon />新建对话</span>最近对话
                            <div className={styles.lines} /><div className={styles.lines} />
                        </div>
                    </div>
                    <div className={styles.home}>
                        {math ? <pre className={styles.mathArt} aria-hidden="true">{modeArt[choice.mode]}</pre>
                            : <img className={styles.wing} src={`${base}research/ink-wing.svg`} alt="翼型与气流示意" />}
                        <strong>{math ? '从一个问题开始今天的推演' : '从压力分布，读懂翼型升力'}</strong>
                        {math && <ModePicker {...choice} />}
                        <Capability item={math ? mode : omni} />
                        <CaseNote number={2}>{math ? `${mode.label}模式由「${mode.name}」提供支持。` : 'OmniArch 是方程求解基础模型，名称后说明用途。'}</CaseNote>
                        <PromptBox math={math} />
                        {math ? (
                            <ul className={styles.mathCases}>
                                {mode.cases.map(([category, title]) => <li key={title}><span>{category}</span>{title}</li>)}
                            </ul>
                        ) : (
                            <>
                                <div className={styles.studies}>
                                    <strong>跨雷诺数气动预测</strong>
                                    <div>{studies.map(([name, file]) => <div key={name}>
                                        <img src={`${base}research/${file}`} alt="" loading="lazy" />
                                        <span>{name}</span>
                                    </div>)}</div>
                                </div>
                                <Credits />
                                <CaseNote number={3}>两家合作机构在首页底部并列署名。</CaseNote>
                            </>
                        )}
                    </div>
                </div>
            </div>
            {math && <div className={styles.absentCredit}><CaseNote number={3}>数学首页未单列参与单位。模式下方的名称和图标用于识别助手。</CaseNote></div>}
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
                <EntryExamples {...choice} />
                <CreditExample />
                <Overview {...choice} />
            </article>
        </div>
    );
}
