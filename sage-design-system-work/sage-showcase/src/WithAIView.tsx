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
import { downloadPath, onlinePrompt, THEME_SKILL, type SkillName } from './skill-links';


type SkillChoice = {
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

const SKILLS: SkillChoice[] = [
    {
        name: 'sage-design-system',
        description: '约束真实组件调用、语义化样式、图标使用、页面组合和可访问性，并提供可复验的合规检查；适合页面开发、组件改造和规范对齐。',
        icon: BlocksIcon,
        hue: 'var(--chart-6)',
        tags: ['前端开发', '组件与样式', '合规检查'],
    },
    {
        name: 'sage-design-system-new',
        description: '以 agi4s/intern-inkstone 的 develop 分支为事实源：先在 component-manifest 定位组件的真实导入路径与 Props，再按语义 Token、组件复用和页面模式实现；覆盖任务相关的默认、悬停、焦点和禁用等状态，与旧版 Skill 的差异见 migration-from-v1。',
        icon: SparklesIcon,
        hue: 'var(--chart-3)',
        tags: ['前端开发', '最新组件库', 'Token 规范'],
    },
    {
        name: 'shusheng-image-spec',
        description: '包含书生透明底正、侧、背三视图，以及 L1 道具、L2 叠穿、L3 完整换装规则和多视角示例。适用于产品引导、科研传播、节日活动和品牌周边；生成时需保持角色比例、发型、配色和面部特征。',
        icon: WandSparklesIcon,
        hue: 'var(--chart-4)',
        tags: ['全场景生图', '科研与产品', '节日换装'],
    },
    {
        name: 'generate-interninkstone-cover',
        description: '为科研应用生成 16:9 封面、为资讯生成 1:1 缩略图，保持低饱和、轻盈的视觉效果，并输出四张候选供挑选。',
        icon: ImageIcon,
        hue: 'var(--chart-2)',
        tags: ['图片生成', '科研封面'],
    },
    {
        name: 'research-achievement-storytelling',
        description: '将论文、实验、平台能力和产业验证材料整理成数据驱动、可核验的科研成果叙事；事实、数字和状态严格按原始材料，准确区分已完成、已验证、测试中与目标状态，最终输出可编辑的成果页 PPT。',
        icon: PresentationIcon,
        hue: 'var(--chart-1)',
        tags: ['成果汇报', 'PPT 生成', '材料核验'],
    },
    {
        name: THEME_SKILL,
        description: '生成可导入主题配置器的 JSON。',
        icon: WandSparklesIcon,
        hue: 'var(--chart-4)',
        tags: ['主题定制', 'JSON'],
    },
    {
        name: 'react-cli',
        description: '使用 xlab-web-cli 的 xlab-web 模板创建前端项目，可选路由、中英文、SSO、埋点、会话回放和 CI/CD 配置。使用前请确认 Node 版本及相关仓库和包源的访问权限。',
        icon: BlocksIcon,
        hue: 'var(--chart-6)',
        tags: ['前端脚手架', 'React', '项目初始化'],
    },
];

export default function WithAIView(): React.JSX.Element {
    const [copyState, setCopyState] = useState<{ name: SkillName; status: 'copied' | 'error' } | null>(null);
    const [openedSkill, setOpenedSkill] = useState<SkillName | null>(null);
    const activeSkill = SKILLS.find(skill => skill.name === openedSkill) ?? null;

    async function copyPrompt(name: SkillName): Promise<void> {
        try {
            await navigator.clipboard.writeText(onlinePrompt(name));
            setCopyState({ name, status: 'copied' });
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
            onClick={() => void copyPrompt(activeSkill.name)}
        >
            {isCopied(activeSkill.name) ? '已复制' : '复制给 AI'}
        </Button>
    ) : null;
    const copyError = copyState?.status === 'error'
        ? copyState.name === THEME_SKILL ? '复制失败，可下载 Skill 后发给 AI。' : '复制失败，请选择提示词文字手动复制。'
        : null;

    return (
        <div className={styles.withAiLinks}>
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
                            aria-label={`查看 ${skillPackages[skill.name].label} 的${skill.name === THEME_SKILL ? '详情' : '完整说明与提示词'}`}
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
                                        : `复制 ${skillPackages[skill.name].label} 的提示词给 AI`
                                }
                                onClick={() => void copyPrompt(skill.name)}
                            >
                                {isCopied(skill.name) ? '已复制' : '复制给 AI'}
                            </Button>
                        </div>
                    </article>
                ))}
            </div>
            <span className={styles.skillDetailHint} role="status">
                {copyError}
            </span>

            <Modal
                open={Boolean(activeSkill)}
                onCancel={() => setOpenedSkill(null)}
                title={activeSkill ? skillPackages[activeSkill.name].label : undefined}
                chrome="sectioned"
                width={activeSkill?.name === THEME_SKILL ? 480 : 880}
                styles={{ body: { maxHeight: '66vh', overflowY: 'auto' } }}
            >
                {activeSkill ? (
                    <div className={styles.skillDetail}>
                        {activeSkill.name === THEME_SKILL ? (
                            <div className={styles.skillDetailHead}><p>{activeSkill.description}</p></div>
                        ) : (
                            <>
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
                            </>
                        )}
                        <div className={styles.skillDetailFooter}>
                            {activeSkill.name === THEME_SKILL ? (
                                copyState?.name === activeSkill.name && copyError && (
                                    <span className={styles.skillDetailHint}>{copyError}</span>
                                )
                            ) : (
                                <span className={styles.skillDetailHint}>
                                    {copyState?.status === 'error' ? '复制失败，请手动选择提示词。' : '完整包包含配套脚本、模板和素材。'}
                                </span>
                            )}
                            <div className={styles.skillDetailFooterActions}>
                                <Button variant="secondary" icon={<DownloadIcon />} href={downloadPath(activeSkill.name)} download>
                                    下载此 Skill
                                </Button>
                                {activeSkill.name === THEME_SKILL ? activeCopyButton : null}
                            </div>
                        </div>
                    </div>
                ) : null}
            </Modal>
        </div>
    );
}
