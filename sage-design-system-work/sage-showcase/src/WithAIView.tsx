import { useState } from 'react';
import {
    BlocksIcon,
    CheckIcon,
    CopyIcon,
    DownloadIcon,
    FileTextIcon,
    FingerprintIcon,
    ImageIcon,
    PanelsTopLeftIcon,
    PresentationIcon,
    SparklesIcon,
    WandSparklesIcon,
    type IconComponent,
} from '@inkstone/icons';
import { Button, Modal, Tag } from '@inkstone/ui';
import styles from './app.module.css';
import { SectionHeading } from './view-shared';
import skillPackages from './skill-packages.json';
import { trackEvent } from './analytics';
import { downloadPath, onlinePrompt, THEME_SKILL, type SkillName } from './skill-links';


const categories = ['产品', '品牌'] as const;

type SkillChoice = {
    category: typeof categories[number];
    /** Skill 目录名，也是卡片上的唯一标识。 */
    name: SkillName;
    /** 弹窗里的完整说明。 */
    description: string;
    /** Skill 的主题图标。 */
    icon: IconComponent;
    /** 图标与衬底使用的设计系统辅助色。 */
    hue: string;
    /** 能力标签，1-3 个，帮助用户快速判断这个 Skill 能做什么。 */
    tags: string[];
};

const RESEARCH_BRAND = 'sage-research-brand';

const SKILLS: SkillChoice[] = [
    {
        category: '产品',
        name: 'sage-design-system',
        description: '约束真实组件调用、语义化样式、图标使用、页面组合和可访问性，并提供可复验的合规检查；适合页面开发、组件改造和规范对齐。',
        icon: BlocksIcon,
        hue: 'var(--chart-6)',
        tags: ['前端开发', '组件与样式', '合规检查'],
    },
    {
        category: '产品',
        name: 'sage-design-system-new',
        description: '以 agi4s/intern-inkstone 的 develop 快照为事实源：先在 component-manifest 定位组件的真实导入路径与 Props，再按语义 Token、组件复用和页面模式实现；覆盖任务相关的默认、悬停、焦点和禁用等状态，与旧版 Skill 的差异见 migration-from-v1。',
        icon: SparklesIcon,
        hue: 'var(--chart-3)',
        tags: ['前端开发', 'develop 快照', 'Token 规范'],
    },
    {
        category: '产品',
        name: 'sage-research-app',
        description: '使用 Sage 组件搭建端砚科研应用，统一品牌、会话导航、执行过程和右侧工作空间。可按研究任务定制材料、专业视图和交付物，完整包提供可运行的项目模板及化学、生物、航天示例。',
        icon: PanelsTopLeftIcon,
        hue: 'var(--chart-1)',
        tags: ['科研应用', '对话交互', '工作空间'],
    },
    {
        category: '品牌',
        name: RESEARCH_BRAND,
        description: '为新建或已有的科研应用统一左上角命名，在任务执行和结果中标明负责的 Agent，区分首页合作单位与单个 Agent 的开发团队。适用于表单、工作流和对话等场景，完整包附中英文横标与图形标的彩色和反白 SVG。',
        icon: FingerprintIcon,
        hue: 'var(--chart-3)',
        tags: ['应用品牌', 'Agent 身份', '合作单位'],
    },
    {
        category: '品牌',
        name: 'shusheng-image-spec',
        description: '包含书生透明底正、侧、背三视图，以及 L1 道具、L2 叠穿、L3 完整换装规则和多视角示例。适用于产品引导、科研传播、节日活动和品牌周边；生成时需保持角色比例、发型、配色和面部特征。',
        icon: WandSparklesIcon,
        hue: 'var(--chart-4)',
        tags: ['全场景生图', '科研与产品', '节日换装'],
    },
    {
        category: '品牌',
        name: 'generate-interninkstone-cover',
        description: '按科研应用与资讯等用途生成 16:9 封面或 1:1 缩略图，保持低饱和、轻盈的视觉效果，并输出四张候选供挑选。',
        icon: ImageIcon,
        hue: 'var(--chart-2)',
        tags: ['图片生成', '科研封面'],
    },
    {
        category: '品牌',
        name: 'research-achievement-storytelling',
        description: '将论文、实验、平台能力与产业验证材料整理为可核验的科研叙事；先标明证据缺口和内容状态，再按材料完整度输出叙事检查卡、预览稿、汇报稿或可编辑 PPT。',
        icon: PresentationIcon,
        hue: 'var(--chart-1)',
        tags: ['成果汇报', 'PPT 生成', '材料核验'],
    },
    {
        category: '产品',
        name: THEME_SKILL,
        description: '按配色、字体、圆角、密度和动效需求生成主题 JSON，可在「主题配置 → AI 定制」中上传或粘贴预览。',
        icon: WandSparklesIcon,
        hue: 'var(--chart-4)',
        tags: ['主题定制', 'JSON'],
    },
    {
        category: '产品',
        name: 'react-cli',
        description: '使用 xlab-web-cli 的 xlab-web 模板创建前端项目，可选路由、中英文、SSO、埋点、会话回放和 CI/CD 配置。使用前请确认 Node 版本及相关仓库和包源的访问权限。',
        icon: BlocksIcon,
        hue: 'var(--chart-6)',
        tags: ['前端脚手架', 'React', '项目初始化'],
    },
    {
        category: '产品',
        name: 'sage-product-copywriting',
        description: '面向产品界面与组件实现的中文文案规范，包含 14 类常见交互场景速查（操作反馈、错误提示、风险警告、删除确认、空状态、权限与占位提示等）及数字、时间、标点、中英文混排与约定语料字典；适用于页面开发时自动检查新增/修改文案，或单独撰写与审校界面文案。',
        icon: FileTextIcon,
        hue: 'var(--chart-5)',
        tags: ['界面文案', '文案审校', '交互提示'],
    },
];

function useSkillDialog(dialogEntry: 'with-ai-dialog' | 'research-header') {
    const [copyState, setCopyState] = useState<{ name: SkillName; status: 'copied' | 'error' } | null>(null);
    const [openedSkill, setOpenedSkill] = useState<SkillName | null>(null);
    const activeSkill = SKILLS.find(skill => skill.name === openedSkill) ?? null;

    async function copyPrompt(name: SkillName, entry: 'with-ai-card' | typeof dialogEntry): Promise<void> {
        try {
            await navigator.clipboard.writeText(onlinePrompt(name));
            setCopyState({ name, status: 'copied' });
            trackEvent('skill_copy_success', { skill: name, entry });
        } catch {
            setCopyState({ name, status: 'error' });
        }
    }

    function isCopied(name: SkillName): boolean {
        return copyState?.name === name && copyState.status === 'copied';
    }

    const activeCopyButton = activeSkill ? (
        <Button
            variant="primary"
            size="sm"
            icon={isCopied(activeSkill.name) ? <CheckIcon /> : <CopyIcon />}
            onClick={() => void copyPrompt(activeSkill.name, dialogEntry)}
        >
            {isCopied(activeSkill.name) ? '已复制' : '复制给 Agent'}
        </Button>
    ) : null;
    const copyError = copyState?.status === 'error'
        ? '复制失败，请重试，或打开详情手动复制提示词。'
        : null;

    const dialog = (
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
                    <section className={styles.skillPrompt} aria-label="提示词">
                        <div className={styles.skillPromptHeader}>
                            <span>提示词</span>
                            {activeCopyButton}
                        </div>
                        <pre><code>{onlinePrompt(activeSkill.name)}</code></pre>
                    </section>
                    <div className={styles.skillDetailFooter}>
                        {copyState?.name === activeSkill.name && copyState.status === 'error' ? (
                            <span className={styles.skillDetailHint} role="status">
                                复制失败，请重试，或手动选择提示词。
                            </span>
                        ) : null}
                        <div className={styles.skillDetailFooterActions}>
                            <Button
                                variant="secondary"
                                icon={<DownloadIcon />}
                                href={downloadPath(activeSkill.name)}
                                download
                                onClick={() => trackEvent('skill_download_click', { skill: activeSkill.name, entry: dialogEntry })}
                            >
                                下载此 Skill
                            </Button>
                        </div>
                    </div>
                </div>
            ) : null}
        </Modal>
    );
    return { dialog, setOpenedSkill, copyPrompt, isCopied, copyError };
}

export function ResearchBrandSkillButton() {
    const { dialog, setOpenedSkill } = useSkillDialog('research-header');
    return (
        <>
            <Button variant="secondary" icon={<SparklesIcon />} onClick={() => setOpenedSkill(RESEARCH_BRAND)}>
                品牌规范 Skill
            </Button>
            {dialog}
        </>
    );
}

export default function WithAIView(): React.JSX.Element {
    const { dialog, setOpenedSkill, copyPrompt, isCopied, copyError } = useSkillDialog('with-ai-dialog');
    return (
        <div className={styles.withAiLinks}>
            <div className={styles.viewStack}>
                {categories.map(category => (
                    <section key={category} aria-label={category}>
                        <SectionHeading title={category} />
                        <div className={styles.skillTileList}>
                            {SKILLS.filter(skill => skill.category === category).map(skill => (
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
                                    <span className={styles.skillTileIcon} aria-hidden="true">
                                        <skill.icon strokeWidth={1.5} />
                                    </span>
                                    <div className={styles.skillTileHeading}>
                                        <span className={styles.skillTileLabel}>{skillPackages[skill.name].label}</span>
                                        <code className={styles.skillTileName}>{skill.name}</code>
                                    </div>
                                    <p className={styles.skillTileSummary}>{skillPackages[skill.name].summary}</p>
                                    <div className={styles.skillTileFooter}>
                                        <ul className={styles.skillTagRow} aria-label={`${skillPackages[skill.name].label} 的能力标签`}>
                                            {skill.tags.map(tag => (
                                                <li key={tag}>
                                                    <Tag size="sm">{tag}</Tag>
                                                </li>
                                            ))}
                                        </ul>
                                        <Button
                                            className={styles.skillTileAction}
                                            variant="secondary"
                                            size="sm"
                                            icon={isCopied(skill.name) ? <CheckIcon /> : <CopyIcon />}
                                            aria-label={
                                                isCopied(skill.name)
                                                    ? `已复制 ${skillPackages[skill.name].label} 的提示词`
                                                    : `复制 ${skillPackages[skill.name].label} 的提示词`
                                            }
                                            onClick={() => void copyPrompt(skill.name, 'with-ai-card')}
                                        >
                                            {isCopied(skill.name) ? '已复制' : '复制给 Agent'}
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
            <span className={styles.skillDetailHint} role="status">
                {copyError}
            </span>

            {dialog}
        </div>
    );
}
