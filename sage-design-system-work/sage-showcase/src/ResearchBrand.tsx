import { useEffect, useState } from 'react';
import { ArrowUpIcon, BotIcon, Building2Icon, CheckIcon, CopyIcon, ImageIcon, LandmarkIcon, XIcon } from '@inkstone/icons';
import { Checkbox, PillTabs, Segmented, StatusButton, UIProviders } from '@inkstone/ui';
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
const aeroAgent = {
    name: 'OmniArch 气动助手',
    task: '比较不同攻角下的升力变化',
    question: '攻角变化时，升力怎么变？',
    reply: '先固定翼型和来流速度，再比较不同攻角下的升力系数。',
};
const modes = [
    {
        label: '综合科研', name: 'VeryMath', logo: 'verymath', task: '研读论文、提取定义并开展计算',
        question: '读这篇论文，先看哪些内容？',
        reply: '我会从主定理出发，列出它用到的定义和引理，再梳理证明思路。',
    },
    {
        label: '协同证明', name: 'CoForest', logo: 'coforest', task: '拆解复杂命题，逐步推进证明',
        question: '怎样证明闭区间上的连续函数有界？',
        reply: '先用连续性说明每一点附近都有界，再用紧致性选出有限个邻域。我们从第一步开始。',
    },
    {
        label: '全自动证明', name: '书生·灵验', logo: 'sageturing', task: '根据命题和已有论证尝试自动证明',
        question: '两个凸函数的和仍是凸函数吗？',
        reply: '是的。在共同的凸定义域上，对同一对点和权重分别写出两个凸性不等式，再将它们相加即可。',
    },
];
type Agent = typeof aeroAgent & { logo?: string };
const lab = { name: '上海人工智能实验室', logo: 'shlab-logo.webp', url: 'https://www.shlab.org.cn/' };
const beihang = { name: '北京航空航天大学', logo: 'beihang-logo.png', url: 'https://www.buaa.edu.cn/' };

const checks = [
    '遮住首页大标题，只看端砚标识后的文字，也能说出这个应用的用途。',
    '如果有多个助手，切换任务时左上角的应用名称不变，助手名称和说明同步更新。',
    '对照一次任务的入口和回复，确认同一助手的名称与图标一致，模型标注与实际调用相符。',
    '核对首页单位的顺序和官网链接。只参与某个助手的团队，已在该助手介绍中署名。',
];

const template = `科研应用品牌信息
1. 左上角
我来端砚做____。横标后的能力名称为「____」。
2. 任务入口与回复（每个模式填写一行）
任务模式____，Agent 对外名称____，图标____，能帮用户____。
如有模型，名称为____，在____步骤或结果中标注。
3. 首页底部（按约定顺序逐一填写）
单位全称____，参与角色____，标识文件____，官网链接____。
只参与某个 Agent 的团队及贡献____，写在____的介绍中。

上线前检查
${checks.map(item => `- [ ] ${item}`).join('\n')}`;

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

function Identity({ label, annotated = false, variant = 'auto' }: { label: string; annotated?: boolean; variant?: 'auto' | 'full' | 'compact' }) {
    return (
        <div className={styles.identity}>
            {annotated && <NumberMark value={1} />}
            <picture className={variant === 'compact' ? styles.compactMark : undefined}>
                {variant !== 'full' && <source media={variant === 'compact' ? 'all' : '(max-width: 386px)'} srcSet={`${base}SageInkstone_Icon_Primary_RGB.svg`} />}
                <img src={`${base}SageInkstone_CN_Primary_RGB.svg`} alt="书生·端砚" width="526" height="215" />
            </picture>
            <strong>{label}</strong>
        </div>
    );
}

function Credits({ math, annotated = false }: { math: boolean; annotated?: boolean }) {
    return (
        <div className={styles.credits} data-theme="light">
            {annotated && <NumberMark value={3} />}
            <div>
                {math && <span>发布单位</span>}
                {(math ? [lab] : [lab, beihang]).map(item => (
                    <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                        <img src={`${base}research/${item.logo}`} alt={item.name} />
                    </a>
                ))}
            </div>
        </div>
    );
}

function AgentName({ agent, annotated = false }: { agent: Agent; annotated?: boolean }) {
    return (
        <div className={styles.agentName}>
            {annotated && <NumberMark value={2} />}
            {agent.logo ? <img src={`${base}research/${agent.logo}-logo.png`} alt="" /> : <BotIcon aria-hidden="true" />}
            <strong>{agent.name}</strong>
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
                <div className={styles.blueprint} data-theme="light" aria-hidden="true">
                    <Identity annotated label="能力名称" />
                    <div className={styles.workspace}>
                        <div className={styles.visualArea}><ImageIcon />主视觉与任务区</div>
                        <div className={styles.composer}>
                            <div><NumberMark value={2} /><AgentLabel /></div>
                            <div>输入研究任务<ArrowUpIcon /></div>
                        </div>
                    </div>
                    <div className={styles.unitBar}><NumberMark value={3} /><UnitLabels /></div>
                </div>
                <figcaption>
                    <ol className={styles.rules}>
                        <li><NumberMark value={1} /><div>
                            <h3>左上角 · 平台与应用能力</h3>
                            <p>书生·端砚标识表明平台归属，右侧的能力名称说明应用用途。</p>
                        </div></li>
                        <li><NumberMark value={2} /><div>
                            <h3>任务入口与回复 · Agent 身份</h3>
                            <p>在输入框附近展示当前 Agent，回复时沿用它的名称和图标。</p>
                        </div></li>
                        <li><NumberMark value={3} /><div>
                            <h3>首页底部 · 参与单位</h3>
                            <p>这里列出参与整个应用的单位。仅参与某个 Agent 的团队在该助手介绍中署名。</p>
                        </div></li>
                    </ol>
                </figcaption>
                <p className={styles.flexible}><strong>可自定义</strong>虚线区域示意可调整的首页主视觉与任务布局。研究流程、专业工具和结果视图也可按学科需要设计。</p>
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

function Overview(choice: ModeChoice) {
    const [example, setExample] = useState('aero');
    const math = example === 'math';
    const agent = math ? modes[choice.mode] : aeroAgent;
    const capability = math ? '数学研究' : '空天方程求解';
    return (
        <section aria-label="科研应用品牌示例">
            <SectionHeading id="research-overview-title" title="应用示例"
                description="切换航天和数学首页，对照编号查看应用名称、助手身份和单位署名在界面中的位置。" />
            <div className={`${layout.brandExtensionPanel} ${styles.panel}`}>
                <div className={styles.toolbar}>
                    <PillTabs aria-label="科研应用示例" value={example} onValueChange={setExample} items={examples} />
                </div>
                <div className={styles.guide}>
                    <div className={styles.preview} data-theme="light" role="group" aria-label={`${capability}首页示例`}>
                        <Identity label={capability} annotated />
                        <div className={styles.hero}>
                            {!math && <img className={styles.aircraft} src={`${base}research/ink-crm.svg`} alt="" />}
                            <strong>{math ? '与 AI 一起探索数学' : '空天工程复杂方程智能求解'}</strong>
                            {math && <ModePicker {...choice} />}
                            <div className={styles.agent} aria-live="polite">
                                <AgentName agent={agent} annotated />
                                <span>{agent.task}</span>
                            </div>
                        </div>
                        <Credits math={math} annotated />
                    </div>
                    <ol className={styles.rules}>
                        <li><NumberMark value={1} /><div>
                            <h3>在这里能做什么？</h3>
                            <p>{math ? '「数学研究」涵盖研读、计算和证明。切换研究模式，左上角的名称不变。'
                                : '端砚标识后写「空天方程求解」。即使没听过智算天璇，用户也能看懂用途。'}</p>
                        </div></li>
                        <li><NumberMark value={2} /><div>
                            <h3>哪个助手来回答？</h3>
                            <p>{math ? `选中「${modes[choice.mode].label}」，入口和回复都显示「${agent.name}」。试试切换模式。`
                                : '任务入口显示「OmniArch 气动助手」，再用一句话举例说明它能做什么。'}</p>
                        </div></li>
                        <li><NumberMark value={3} /><div>
                            <h3>哪些单位参与了应用？</h3>
                            <p>{math ? '首页标明发布单位。只参与 VeryMath 的团队，在 VeryMath 的介绍里署名。'
                                : '上海人工智能实验室和北京航空航天大学在首页底部并列署名。点击标识可访问各自官网。'}</p>
                        </div></li>
                    </ol>
                </div>
            </div>
        </section>
    );
}

function NamingExamples() {
    return (
        <section aria-labelledby="research-labels-title">
            <SectionHeading id="research-labels-title" title="命名对照"
                description="两组示意图只替换标识右侧的文字，看看哪种写法能让初次使用的人看懂应用用途。" />
            <div className={styles.pair}>
                <figure className={styles.figure}>
                    <div className={styles.lockups} data-theme="light">
                        <Identity label="空天方程求解" /><Identity label="数学研究" />
                    </div>
                    <figcaption>
                        <h3 className={styles.good}><CheckIcon />推荐用任务名称</h3>
                        <p>「空天方程求解」点明了研究对象和动作。「数学研究」则概括了研读论文、计算和证明这几类任务。</p>
                    </figcaption>
                </figure>
                <figure className={styles.figure}>
                    <div className={styles.lockups} data-theme="light">
                        <Identity label="智算天璇" /><Identity label="CoForest" />
                    </div>
                    <figcaption>
                        <h3 className={styles.avoid}><XIcon />避免用模型名或助手名</h3>
                        <p>「智算天璇」是求解模型，放在模型介绍或结果旁。「CoForest」负责协同证明，放在任务入口和回复里。</p>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}

function TaskExample({ math, choice }: { math: boolean; choice: ModeChoice }) {
    const agent = math ? modes[choice.mode] : aeroAgent;
    return (
        <figure className={styles.figure}>
            <figcaption>
                <h3>{math ? '数学 · 多个助手，先选任务' : '航天 · 单个助手，直接展示'}</h3>
                <p>{math ? '选择「协同证明」时，CoForest 负责回复。切换到「综合科研」后，由 VeryMath 回答。'
                    : '输入区上方显示 OmniArch 气动助手和用途说明，用户可以直接提问。'}</p>
            </figcaption>
            <div className={styles.conversation} data-theme="light">
                <div className={styles.entry}>
                    {math ? <ModePicker {...choice} />
                        : <img src={`${base}research/ink-wing.svg`} className={styles.wing} alt="翼型与气流示意" />}
                    <AgentName agent={agent} />
                    <span>{agent.task}</span>
                </div>
                <div className={styles.chat} aria-live="polite">
                    <div className={styles.question}>{agent.question}</div>
                    <AgentName agent={agent} />
                    <p>{agent.reply}</p>
                </div>
            </div>
        </figure>
    );
}

function ConversationExamples(choice: ModeChoice) {
    return (
        <section aria-labelledby="research-chat-title">
            <SectionHeading id="research-chat-title" title="对话示例"
                description="航天应用直接展示气动助手。数学应用可以切换任务，观察入口和回复中的助手如何同步变化。" />
            <div className={styles.pair}>
                <TaskExample math={false} choice={choice} />
                <TaskExample math choice={choice} />
            </div>
            <p className={styles.note}><strong>模型名写在哪里？</strong>　调用模型后，可在结果旁写「求解模型 · OmniArch 智算天璇」。读取已有仿真数据时，标明原数据来源。</p>
        </section>
    );
}

function CreditExamples() {
    return (
        <section aria-labelledby="research-byline-title">
            <SectionHeading id="research-byline-title" title="署名示例"
                description="航天首页并列展示两家单位。数学首页列出发布单位，VeryMath 的介绍单独说明团队贡献。" />
            <div className={styles.pair}>
                <figure className={styles.figure}>
                    <figcaption>
                        <h3>航天 · 两家单位在首页并列</h3>
                        <p>首页底部依次放上海人工智能实验室和北京航空航天大学的标识，保留原色和比例，按视觉大小对齐。</p>
                    </figcaption>
                    <div className={styles.footerDemo} data-theme="light">
                        <div className={styles.about}>
                            <strong>关于项目</strong>
                            <p>本应用面向空天工程中的复杂方程求解，支持比较不同工况下的气动表现。</p>
                        </div>
                        <Credits math={false} />
                    </div>
                </figure>
                <figure className={styles.figure}>
                    <figcaption>
                        <h3>数学 · 应用与助手分别署名</h3>
                        <p>上海人工智能实验室是应用发布单位。参与 VeryMath 的团队在助手介绍中署名。</p>
                    </figcaption>
                    <div className={styles.footerDemo} data-theme="light">
                        <div className={styles.about}>
                            <AgentName agent={modes[0]} />
                            <p>华东师范大学数学科学学院、数学与工程应用教育部重点实验室参与打造了 VeryMath。</p>
                        </div>
                        <Credits math />
                    </div>
                </figure>
            </div>
        </section>
    );
}

function Review() {
    const [done, setDone] = useState<boolean[]>(() => checks.map(() => false));
    return (
        <section aria-labelledby="research-check-title">
            <SectionHeading id="research-check-title" title="上线前检查"
                description="准备一张包含页尾的首页截图和一条实际回复，逐项核对。填写模板可直接粘贴到项目文档。"
                action={<CopyTemplate />} />
            <div className={styles.review}>
                {checks.map((text, index) => (
                    <Checkbox key={text} checked={done[index]} onChange={event => {
                        const checked = event.target.checked;
                        setDone(previous => previous.map((value, i) => i === index ? checked : value));
                    }}>{text}</Checkbox>
                ))}
                <span role="status">本次已核对 {done.filter(Boolean).length} / {checks.length} 项</span>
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
                <Review />
                <Overview {...choice} />
                <NamingExamples />
                <ConversationExamples {...choice} />
                <CreditExamples />
            </article>
        </div>
    );
}
