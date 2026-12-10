import { useState } from 'react';
import {
    BlocksIcon,
    CheckIcon,
    CopyIcon,
    DownloadIcon,
    ImageIcon,
    PresentationIcon,
    SparklesIcon,
    WandSparklesIcon,
    type IconComponent,
} from '@inkstone/icons';
import { Button, Modal, Tag } from '@inkstone/ui';
import styles from './app.module.css';
import skillPackages from './skill-packages.json';

type SkillName = keyof typeof skillPackages;
type LinkPromptId = 'skill-index' | `online:${SkillName}`;

type PromptId = 'page' | 'cover-fields' | 'cover-natural' | 'story-brief' | 'story-gaps' | 'new-page' | 'new-manifest' | 'ip-ui' | 'ip-research' | 'expert-site' | 'react-cli-project';

type SkillPrompt = {
    id: PromptId;
    label: string;
    text: string;
};

type SkillChoice = {
    /** Skill 目录名，也是卡片上的唯一标识。 */
    name: SkillName;
    /** 弹窗里的完整说明。 */
    description: string;
    /** 卡片顶部配图带里重复排布的主题图标。 */
    icon: IconComponent;
    /** 配图带用的辅助色（设计系统图表的低饱和色系），取它最浅的两档做底与图标。 */
    hue: string;
    /** 能力标签，1-3 个，帮助用户快速判断这个 Skill 能做什么。 */
    tags: string[];
    prompts: SkillPrompt[];
};

const USAGE_PROMPT = '调用 sage-design-system Skill，基于真实 Inkstone 组件和语义 Token 完成这个页面，并在交付前运行设计合规检查。';
const NEW_SYSTEM_PROMPTS = {
    page: `$sage-design-system-new
基于 develop 分支最新组件库实现这个页面。先复用真实组件和语义 Token，交付前运行设计合规扫描。`,
    manifest: `$sage-design-system-new
先不要写代码。列出这个页面涉及的组件清单、真实导入路径和主要 Props，标注哪些项目里已有、哪些需要待确认。`,
} as const;
const COVER_PROMPTS = {
    fields: `$generate-interninkstone-cover
module: app
subject: DNA 序列设计智能体
theme: 未来科技感`,
    natural: `$generate-interninkstone-cover
为 news 模块生成“新型蛋白质折叠结构”的封面图。类似 @image#1:img_v3_0214n_f106592a-c8a5-4ced-96f8-757ee292532g.jpg`,
} as const;
const STORY_PROMPTS = {
    brief: `$research-achievement-storytelling
成果：910 高峰生命育种智能选配
材料：论文 PDF、验收记录、产线测试报告
汇报：面向产业合作方的 1 页成果页`,
    gaps: `$research-achievement-storytelling
先不要生成 PPT。基于我提供的材料输出叙事检查卡，按 P0/P1/P2 列出缺口，并标注哪些说法缺少来源。`,
} as const;
const SHUSHENG_IP_PROMPTS = {
    ui: `$shusheng-image-spec
出一个书生夹着科研平板微笑引路的 3/4 侧面透明底造型，用于新手引导页。`,
    research: `$shusheng-image-spec
按 L1 出一个书生手捧磨砂天蓝分子星轨模型的透明底图，用于 AI4S 模型发布 PPT。`,
} as const;

const SKILLS: SkillChoice[] = [
    {
        name: 'sage-design-system',
        description: '约束真实组件调用、语义化样式、图标使用、页面组合和可访问性，并提供可复验的合规检查；适合页面开发、组件改造和规范对齐。',
        icon: BlocksIcon,
        hue: 'var(--chart-6)',
        tags: ['前端开发', '组件与样式', '合规检查'],
        prompts: [
            { id: 'page', label: '页面实现', text: USAGE_PROMPT },
        ],
    },
    {
        name: 'sage-design-system-new',
        description: '以 agi4s/intern-inkstone 的 develop 分支为事实源：先在 component-manifest 定位组件的真实导入路径与 Props，再按语义 Token、组件复用和页面模式实现；覆盖任务相关的默认、悬停、焦点和禁用等状态，与旧版 Skill 的差异见 migration-from-v1。',
        icon: SparklesIcon,
        hue: 'var(--chart-3)',
        tags: ['前端开发', '最新组件库', 'Token 规范'],
        prompts: [
            { id: 'new-page', label: '页面实现', text: NEW_SYSTEM_PROMPTS.page },
            { id: 'new-manifest', label: '组件核对', text: NEW_SYSTEM_PROMPTS.manifest },
        ],
    },
    {
        name: 'shusheng-image-spec',
        description: '包含书生透明底正、侧、背三视图，以及 L1 道具、L2 叠穿、L3 完整换装规则和多视角示例。适用于产品引导、科研传播、节日活动和品牌周边；生成时需保持角色比例、发型、配色和面部特征。',
        icon: WandSparklesIcon,
        hue: 'var(--chart-4)',
        tags: ['全场景生图', '科研与产品', '节日换装'],
        prompts: [
            { id: 'ip-ui', label: '产品引导', text: SHUSHENG_IP_PROMPTS.ui },
            { id: 'ip-research', label: '科研发布配图', text: SHUSHENG_IP_PROMPTS.research },
        ],
    },
    {
        name: 'generate-interninkstone-cover',
        description: '为科研应用生成 16:9 封面、为资讯生成 1:1 缩略图，保持低饱和、轻盈的视觉效果，并输出四张候选供挑选。',
        icon: ImageIcon,
        hue: 'var(--chart-2)',
        tags: ['图片生成', '科研封面'],
        prompts: [
            { id: 'cover-fields', label: '结构化参数', text: COVER_PROMPTS.fields },
            { id: 'cover-natural', label: '自然语言 + 参考图', text: COVER_PROMPTS.natural },
        ],
    },
    {
        name: 'research-achievement-storytelling',
        description: '将论文、实验、平台能力和产业验证材料整理成数据驱动、可核验的科研成果叙事；事实、数字和状态严格按原始材料，准确区分已完成、已验证、测试中与目标状态，最终输出可编辑的成果页 PPT。',
        icon: PresentationIcon,
        hue: 'var(--chart-1)',
        tags: ['成果汇报', 'PPT 生成', '材料核验'],
        prompts: [
            { id: 'story-brief', label: '成果页生成', text: STORY_PROMPTS.brief },
            { id: 'story-gaps', label: '材料缺口检查', text: STORY_PROMPTS.gaps },
        ],
    },
    {
        name: 'expert-discovery',
        description: '根据品牌信息、示例内容和环境配置生成独立 React 站点，适配对话、附件与工作空间接口，并支持按环境开展本地调试和后端联调。',
        icon: BlocksIcon,
        hue: 'var(--chart-4)',
        tags: ['科研 Agent', '前端接入', '接口适配'],
        prompts: [
            { id: 'expert-site', label: '生成接入站点', text: `$expert-discovery
为我的科研 Agent 生成接入书生端砚的独立前端站点，请先引导我逐项确认所需信息。` },
        ],
    },
    {
        name: 'react-cli',
        description: '使用 xlab-web-cli 的 xlab-web 模板创建前端项目，可选路由、中英文、SSO、埋点、会话回放和 CI/CD 配置。使用前请确认 Node 版本及相关仓库和包源的访问权限。',
        icon: BlocksIcon,
        hue: 'var(--chart-6)',
        tags: ['前端脚手架', 'React', '项目初始化'],
        prompts: [
            { id: 'react-cli-project', label: '创建项目', text: `$react-cli
创建一个 React 前端项目，需要路由和中英文切换；请先确认项目名称及其他配置。` },
        ],
    },
];

function skillDocPath(name: SkillName): string {
    return `skills/${name}/SKILL.md`;
}

function skillDocumentUrl(path: string): string {
    const configuredBase = import.meta.env.VITE_SKILL_DOCS_BASE_URL?.trim();
    const base = configuredBase
        ? new URL(`${configuredBase.replace(/\/+$/, '')}/`)
        : new URL(import.meta.env.BASE_URL, window.location.href);
    return new URL(path, base).href;
}

function onlinePrompt(name: SkillName): string {
    return `读取 ${skillDocumentUrl(skillDocPath(name))}，按照说明完成我接下来的任务。`;
}

function downloadPath(name: SkillName): string {
    return `${import.meta.env.BASE_URL}downloads/${skillPackages[name].archive}`;
}

export default function WithAIView(): React.JSX.Element {
    const [copyState, setCopyState] = useState<{ id: PromptId | LinkPromptId; status: 'copied' | 'error' } | null>(null);
    const [openedSkill, setOpenedSkill] = useState<SkillName | null>(null);
    const activeSkill = SKILLS.find(skill => skill.name === openedSkill) ?? null;
    const indexUrl = skillDocumentUrl('skills.md');
    const indexPrompt = `读取 ${indexUrl}，按我的任务选择一个 Sage Skill 并按照说明完成任务。`;

    async function copyPrompt(id: PromptId | LinkPromptId, text: string): Promise<void> {
        try {
            await navigator.clipboard.writeText(text);
            setCopyState({ id, status: 'copied' });
        } catch {
            setCopyState({ id, status: 'error' });
        }
    }

    function isCopied(id: PromptId | LinkPromptId): boolean {
        return copyState?.id === id && copyState.status === 'copied';
    }

    return (
        <div className={styles.withAiLinks}>
            <section className={styles.skillPrompt} aria-labelledby="skill-index-title">
                <div className={styles.skillPromptHeader}>
                    <span id="skill-index-title">交给 AI</span>
                    <Button
                        variant="primary"
                        size="sm"
                        icon={isCopied('skill-index') ? <CheckIcon /> : <CopyIcon />}
                        onClick={() => void copyPrompt('skill-index', indexPrompt)}
                    >
                        {isCopied('skill-index') ? '已复制' : '复制给 AI'}
                    </Button>
                </div>
                <pre><code>{indexPrompt}</code></pre>
                <Button variant="link" size="sm" href={indexUrl}>
                    查看 Skill 索引
                </Button>
            </section>
            <div className={styles.skillTileList} aria-label="可用 Skill 列表">
                {SKILLS.map(skill => (
                    <article
                        className={styles.skillTile}
                        key={skill.name}
                        style={{ '--skill-hue': skill.hue } as React.CSSProperties}
                    >
                        <Button
                            variant="link"
                            size="sm"
                            className={styles.skillTileHit}
                            aria-label={`查看 ${skillPackages[skill.name].label} 的完整说明与提示词`}
                            onClick={() => setOpenedSkill(skill.name)}
                        />
                        {/* 配图带：48px 主题图标、48px 间距、单行四格，底色与图标取同一辅助色的 050 / 100 档。 */}
                        <span className={styles.skillArt} aria-hidden="true">
                            <span className={styles.skillIconGrid}>
                                {Array.from({ length: 6 }, (_, index) => (
                                    <skill.icon key={index} size={48} strokeWidth={1.5} />
                                ))}
                            </span>
                        </span>
                        <div className={styles.skillTileBody}>
                            <span className={styles.skillTileLabel}>{skillPackages[skill.name].label}</span>
                            <code className={styles.skillTileName}>{skill.name}</code>
                            <p className={styles.skillTileSummary}>{skillPackages[skill.name].summary}</p>
                            <ul className={styles.skillTagRow} aria-label={`${skillPackages[skill.name].label} 的能力标签`}>
                                {skill.tags.map(tag => (
                                    <li key={tag}>
                                        <Tag size="sm">{tag}</Tag>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className={styles.skillTileFooter}>
                            <Button
                                className={styles.skillTileAction}
                                variant="primary"
                                size="sm"
                                icon={isCopied(`online:${skill.name}`) ? <CheckIcon /> : <CopyIcon />}
                                aria-label={
                                    isCopied(`online:${skill.name}`)
                                        ? `已复制 ${skillPackages[skill.name].label} 的提示词`
                                        : `复制 ${skillPackages[skill.name].label} 的提示词给 AI`
                                }
                                onClick={() => void copyPrompt(`online:${skill.name}`, onlinePrompt(skill.name))}
                            >
                                {isCopied(`online:${skill.name}`) ? '已复制' : '复制给 AI'}
                            </Button>
                        </div>
                    </article>
                ))}
            </div>
            <span className={styles.skillDetailHint} role="status">
                {copyState?.status === 'error' ? '复制失败，请选择提示词文字手动复制。' : ''}
            </span>

            <Modal
                open={Boolean(activeSkill)}
                onCancel={() => setOpenedSkill(null)}
                title={activeSkill ? skillPackages[activeSkill.name].label : undefined}
                chrome="sectioned"
                width={880}
                styles={{ body: { maxHeight: '66vh', overflowY: 'auto' } }}
            >
                {activeSkill ? (
                    <div className={styles.skillDetail}>
                        <div className={styles.skillDetailHead}>
                            <code>{activeSkill.name}</code>
                            <p>{activeSkill.description}</p>
                            <ul className={styles.skillTagRow} aria-label={`${skillPackages[activeSkill.name].label} 的能力标签`}>
                                {activeSkill.tags.map(tag => (
                                    <li key={tag}>
                                        <Tag size="sm">{tag}</Tag>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <section className={styles.skillPrompt} aria-label="链接式提示词">
                            <div className={styles.skillPromptHeader}>
                                <span>链接式提示词</span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    icon={isCopied(`online:${activeSkill.name}`) ? <CheckIcon /> : <CopyIcon />}
                                    onClick={() => void copyPrompt(`online:${activeSkill.name}`, onlinePrompt(activeSkill.name))}
                                >
                                    {isCopied(`online:${activeSkill.name}`) ? '已复制' : '复制给 AI'}
                                </Button>
                            </div>
                            <pre><code>{onlinePrompt(activeSkill.name)}</code></pre>
                            <Button variant="link" size="sm" href={skillDocumentUrl(skillDocPath(activeSkill.name))}>
                                查看 SKILL.md
                            </Button>
                        </section>
                        <div className={styles.skillPromptList}>
                            {activeSkill.prompts.map(prompt => (
                                <section
                                    className={styles.skillPrompt}
                                    key={prompt.id}
                                    aria-label={`${activeSkill.name} · ${prompt.label}提示词`}
                                >
                                    <div className={styles.skillPromptHeader}>
                                        <span>{prompt.label}</span>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            icon={isCopied(prompt.id) ? <CheckIcon /> : <CopyIcon />}
                                            onClick={() => void copyPrompt(prompt.id, prompt.text)}
                                        >
                                            {isCopied(prompt.id) ? '已复制' : '复制'}
                                        </Button>
                                    </div>
                                    <pre><code>{prompt.text}</code></pre>
                                </section>
                            ))}
                        </div>
                        <div className={styles.skillDetailFooter}>
                            <span className={styles.skillDetailHint}>
                                {copyState?.status === 'error' ? '复制失败，请手动选择提示词。' : '完整包包含配套脚本、模板和素材。'}
                            </span>
                            <Button variant="primary" icon={<DownloadIcon />} href={downloadPath(activeSkill.name)} download>
                                下载此 Skill
                            </Button>
                        </div>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}
