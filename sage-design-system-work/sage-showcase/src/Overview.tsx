import { ArrowRightIcon } from '@inkstone/icons';
import { Button } from '@inkstone/ui';
import type { ViewId } from './view-shared';
import styles from './app.module.css';

const FEATURES: ReadonlyArray<{
    view: ViewId;
    title: string;
    description: string;
}> = [
    {
        view: 'brand',
        title: '品牌标识规范',
        description: '查阅命名、标识、字体与色彩规范，下载官方品牌资产。',
    },
    {
        view: 'components',
        title: '组件',
        description: '浏览真实组件、状态和 Stories，确认可以直接复用的实现。',
    },
    {
        view: 'tokens',
        title: '主题与 Tokens',
        description: '编辑颜色、字号与间距，在真实业务预览中核对效果。',
    },
    {
        view: 'with-ai',
        title: 'With AI',
        description: '下载设计系统 Skill，让 AI 工具按组件和规范完成页面。',
    },
    {
        view: 'patterns',
        title: '页面规范',
        description: '查阅布局、文字层级和交互规则，组合完整页面。',
    },
    {
        view: 'compliance',
        title: '合规检查',
        description: '上传 HTML，检查组件、样式和可访问性问题。',
    },
];

export default function Overview({ onNavigate }: { onNavigate: (view: ViewId) => void }): React.JSX.Element {
    return (
        <div className={styles.overviewStatic}>
            <section className={styles.overviewIntroduction} aria-labelledby="overview-title">
                <h1 id="overview-title">书生·端砚</h1>
                <p>面向科学工作流的一体化设计系统，帮助团队构建清晰、一致且可持续演进的产品体验。</p>
            </section>
            <section className={styles.overviewFeatureSection} aria-labelledby="overview-features-title">
                <h2 id="overview-features-title">从这里开始</h2>
                <div className={styles.overviewFeatures}>
                    {FEATURES.map(item => (
                        <article key={item.view} className={styles.overviewFeature}>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                            <Button
                                variant="link"
                                icon={<ArrowRightIcon />}
                                aria-label={`前往${item.title}`}
                                onClick={() => onNavigate(item.view)}
                            >
                                查看
                            </Button>
                        </article>
                    ))}
                </div>
            </section>
        </div>
    );
}
