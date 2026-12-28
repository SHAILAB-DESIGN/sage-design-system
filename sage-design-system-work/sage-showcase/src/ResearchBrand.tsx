import { useEffect, useState } from 'react';
import { CheckIcon, CopyIcon } from '@inkstone/icons';
import { PillTabs, Segmented, StatusButton, UIProviders } from '@inkstone/ui';
import { SectionHeading } from './view-shared';
import layout from './app.module.css';
import styles from './ResearchBrand.module.css';

const base = `${import.meta.env.BASE_URL}brand-assets/`;
const examples = [
    { value: 'aero', label: '航天应用' },
    { value: 'math', label: '数学应用' },
];
const modes = [
    { label: '综合科研', name: 'VeryMath', logo: 'verymath', task: '研读论文、提取定义并开展计算' },
    { label: '协同证明', name: 'CoForest', logo: 'coforest', task: '拆解复杂命题，逐步推进证明' },
    { label: '全自动证明', name: '书生·灵验', logo: 'sageturing', task: '根据命题和已有论证尝试自动证明' },
];
const institutions = [
    { name: '上海人工智能实验室', logo: 'shlab-logo.webp', url: 'https://www.shlab.org.cn/' },
    { name: '北京航空航天大学', logo: 'beihang-logo.png', url: 'https://www.buaa.edu.cn/' },
    { name: 'CNAI4S 科学智算共性平台', logo: 'cnai4s-logo.png', url: 'https://cnai4s.com/' },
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

检查首页和一条回复，确认切换模式时应用名不变、入口和回复的 Agent 名称一致、单位署名范围准确。`;

function NumberMark({ value }: { value: number }) {
    return <span className={styles.number} aria-hidden="true">{value}</span>;
}

export default function ResearchBrand() {
    const [example, setExample] = useState('aero');
    const [mode, setMode] = useState(1);
    const [compact, setCompact] = useState(() => matchMedia('(max-width: 350px)').matches);
    useEffect(() => {
        const query = matchMedia('(max-width: 350px)');
        const update = () => setCompact(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    const math = example === 'math';
    const agent = modes[mode];
    const capability = math ? '数学研究' : '空天方程求解';

    return (
        <section aria-labelledby="brand-research-title">
            <SectionHeading
                id="brand-research-title"
                title="科研应用"
                description="端砚标识后写应用能做的事，不并列第二个品牌。各应用可保留自己的主视觉和布局。"
            />
            <div className={`${layout.brandExtensionPanel} ${styles.panel}`}>
                <div className={styles.toolbar}>
                    <PillTabs aria-label="科研应用示例" value={example} onValueChange={setExample} items={examples} />
                    <StatusButton
                        variant="secondary"
                        size="sm"
                        icon={<CopyIcon />}
                        succeededIcon={<CheckIcon />}
                        label="复制填写模板"
                        pendingLabel="正在复制"
                        succeededLabel="已复制模板"
                        failedLabel="复制失败，重试"
                        disableWhilePending
                        resetAfterMs={2400}
                        onAction={() => navigator.clipboard.writeText(template)}
                    />
                </div>
                <div className={styles.guide}>
                    <div className={styles.preview} data-theme="light" role="group" aria-label={`${capability}首页示例`}>
                        <div className={styles.identity}>
                            <NumberMark value={1} />
                            <picture>
                                <source media="(max-width: 386px)" srcSet={`${base}SageInkstone_Icon_Primary_RGB.svg`} />
                                <img src={`${base}SageInkstone_CN_Primary_RGB.svg`} alt="书生·端砚" />
                            </picture>
                            <strong>{capability}</strong>
                        </div>
                        <div className={styles.hero}>
                            {!math && <img className={styles.aircraft} src={`${base}research/ink-crm.svg`} alt="" />}
                            <strong>{math ? '与 AI 一起探索数学' : '空天工程复杂方程智能求解'}</strong>
                            {math && (
                                <UIProviders themeId="light">
                                    <Segmented
                                        aria-label="选择数学研究模式"
                                        shape="round"
                                        size={compact ? 'sm' : 'md'}
                                        value={mode}
                                        options={modes.map(({ label }, value) => ({ label, value }))}
                                        onChange={setMode}
                                    />
                                </UIProviders>
                            )}
                            <div className={styles.agent} aria-live="polite">
                                <div>
                                    <NumberMark value={2} />
                                    {math && <img src={`${base}research/${agent.logo}-logo.png`} alt="" />}
                                    <strong>{math ? agent.name : 'OmniArch 气动助手'}</strong>
                                </div>
                                <span>{math ? agent.task : '比较不同攻角下的升力变化'}</span>
                            </div>
                        </div>
                        <div className={styles.credits}>
                            <NumberMark value={3} />
                            <div>
                                {math && <span>发布单位</span>}
                                {institutions.slice(0, math ? 1 : institutions.length).map(item => (
                                    <a key={item.url} href={item.url} target="_blank" rel="noreferrer">
                                        <img src={`${base}research/${item.logo}`} alt={item.name} />
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                    <ol className={styles.rules}>
                        <li>
                            <NumberMark value={1} />
                            <div>
                                <h3>左上角放端砚标识和能力名称</h3>
                                <p>{math
                                    ? '端砚标识后写「数学研究」。从研读论文切换到证明时，应用名称保持不变。'
                                    : '用「空天方程求解」说明用途。模型名「智算天璇」放在模型介绍或求解结果旁。'}</p>
                            </div>
                        </li>
                        <li>
                            <NumberMark value={2} />
                            <div>
                                <h3>入口与回复的 Agent 名称一致</h3>
                                <p>{math
                                    ? `先选任务，再显示助手。选择「${agent.label}」时，入口和回复都用「${agent.name}」。`
                                    : '只有一个助手时，直接展示「OmniArch 气动助手」和一句用途说明。回复开头沿用这个名字。'}</p>
                            </div>
                        </li>
                        <li>
                            <NumberMark value={3} />
                            <div>
                                <h3>首页底部列出应用参与单位</h3>
                                <p>{math
                                    ? '首页写发布单位。只参与某个助手的团队，在该助手的介绍里署名，如参与 VeryMath 的华东师范大学团队。'
                                    : '按约定顺序展示单位和平台标识，保留原色与比例，分别链接到官网。仅参与某个助手的团队在助手介绍中署名。'}</p>
                            </div>
                        </li>
                    </ol>
                </div>
            </div>
        </section>
    );
}
