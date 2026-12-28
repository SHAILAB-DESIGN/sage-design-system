import { useEffect, useState } from 'react';
import { BotIcon, CheckIcon, CopyIcon, XIcon } from '@inkstone/icons';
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

function Identity({ label, annotated = false }: { label: string; annotated?: boolean }) {
    return (
        <div className={styles.identity}>
            {annotated && <NumberMark value={1} />}
            <picture>
                <source media="(max-width: 386px)" srcSet={`${base}SageInkstone_Icon_Primary_RGB.svg`} />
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

function Overview(choice: ModeChoice) {
    const [example, setExample] = useState('aero');
    const math = example === 'math';
    const agent = math ? modes[choice.mode] : aeroAgent;
    const capability = math ? '数学研究' : '空天方程求解';
    return (
        <section aria-label="科研应用品牌示例" className={`${layout.brandExtensionPanel} ${styles.panel}`}>
            <div className={styles.toolbar} id="research-overview-title">
                <PillTabs aria-label="科研应用示例" value={example} onValueChange={setExample} items={examples} />
                <CopyTemplate />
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
        </section>
    );
}

function Naming() {
    return (
        <section aria-labelledby="research-name-title">
            <SectionHeading id="research-name-title" title="01　左上角用端砚标识加能力名称"
                description="试着补全「我来端砚做____」。把答案写成短标签，放在端砚标识右侧，避免并列第二个品牌。" />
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
            <p className={styles.note}><strong>排版时</strong>　横版标识与文字标签分开排版。空间不足时，换用端砚图形标，保留完整的能力名称。</p>
        </section>
    );
}

function TaskExample({ math, choice }: { math: boolean; choice: ModeChoice }) {
    const agent = math ? modes[choice.mode] : aeroAgent;
    return (
        <figure className={styles.figure}>
            <figcaption>
                <h3>{math ? '数学 · 多个助手，先选任务' : '航天 · 单个助手，直接展示'}</h3>
                <p>{math ? '选择一个研究模式，观察下方的助手名称、说明和回复如何一起变化。'
                    : '在输入框附近告诉用户助手能做什么。只有一个助手时，省去选择步骤。'}</p>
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

function Agents(choice: ModeChoice) {
    return (
        <section aria-labelledby="research-agent-title">
            <SectionHeading id="research-agent-title" title="02　入口与回复使用同一个 Agent 名称"
                description="入口告诉用户助手能做什么。回复开头沿用相同的名称和图标，让用户认得出是谁在回答。" />
            <div className={styles.pair}>
                <TaskExample math={false} choice={choice} />
                <TaskExample math choice={choice} />
            </div>
            <p className={styles.note}><strong>模型名写在哪里？</strong>　调用模型后，可在结果旁写「求解模型 · OmniArch 智算天璇」。读取已有仿真数据时，标明原数据来源。</p>
        </section>
    );
}

function Attribution() {
    return (
        <section aria-labelledby="research-credits-title">
            <SectionHeading id="research-credits-title" title="03　按参与范围安排单位署名"
                description="参与整个应用的单位在首页底部署名。只参与某个助手的团队，在对应的助手介绍里署名。" />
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
                        <p>首页说明谁发布了整个应用。介绍 VeryMath 时，再写出参与这个助手的团队。</p>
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
            <p className={styles.note}><strong>署名前</strong>　核对单位全称、角色、顺序和官网链接。只有双方确认联合发布时，才标注「联合发布」。</p>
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
                <Overview {...choice} />
                <Naming />
                <Agents {...choice} />
                <Attribution />
                <Review />
            </article>
        </div>
    );
}
