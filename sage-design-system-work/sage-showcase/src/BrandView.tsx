import type { CSSProperties } from 'react';
import {
    CheckIcon,
    DownloadIcon,
    ExternalLinkIcon,
    XIcon,
} from '@inkstone/icons';
import { Button, StatusButton } from '@inkstone/ui';
import { SectionHeading } from './view-shared';
import styles from './app.module.css';
import ResearchBrand from './ResearchBrand';
import BrandExtensions from './BrandExtensions';
import BrandChapterNav from './BrandChapterNav';
import documentStyles from './ip/ip.module.css';

const BRAND_ORIGIN = 'https://interninkstone-branding.ok.kimi.link';
const BRAND_MANUAL_URL = `${BRAND_ORIGIN}/#p=2`;
const BRAND_ASSET_BASE = `${import.meta.env.BASE_URL}brand-assets`;
const ALL_ASSETS = {
    url: `${BRAND_ASSET_BASE}/${encodeURIComponent('书生端砚_标识资源.zip')}`,
    fileName: '书生端砚_标识资源.zip',
};

const NAMING_RULES = [
    { scene: '母品牌', chinese: '书生', english: 'Sage', usage: '仅指代母品牌与模型体系' },
    { scene: '产品名全称', chinese: '书生·端砚', english: 'Sage Inkstone', usage: '发布、合作、媒体等正式传播' },
    { scene: '子 Agent', chinese: 'XX专家', english: 'XX Expert', usage: '按业务标准名称组合，不自行改写' },
];

const BRAND_BLUES = [
    { token: 'brand/blue-5', label: '品牌主色', value: '#0C3C80' },
    { token: 'brand/blue-4', label: '深蓝', value: '#1554A8' },
    { token: 'brand/blue-3', label: '亮蓝', value: '#3F7DCF' },
    { token: 'brand/blue-2', label: '浅蓝', value: '#B8CEEA' },
    { token: 'brand/blue-1', label: '蓝色底色', value: '#F4F7FB' },
];

const MINIMUM_SIZES = [
    { name: '中文横版', ratio: '4.13X × X', print: '印刷 ≥ 36mm', screen: '屏幕 ≥ 160px' },
    { name: '英文横版', ratio: '5.50X × X', print: '印刷 ≥ 48mm', screen: '屏幕 ≥ 220px' },
    { name: '标识图形', ratio: '0.94X × X', print: '印刷 ≥ 8mm', screen: '屏幕 ≥ 32px' },
];

const MISUSE_RULES = [
    '拉伸、压缩或改变标识比例',
    '更改品牌颜色或添加描边、阴影',
    '旋转标识或改变局部结构',
    '重新排版、拆分或替换标识字体',
    '裁切标识或侵入四周安全范围',
    '放在低对比、强纹理或高饱和背景上',
];

type BrandAsset = {
    title: string;
    name: string;
    reverse: boolean;
};

const BRAND_ASSETS: BrandAsset[] = [
    { title: '中文横版 · 彩色', name: 'SageInkstone_CN_Primary_RGB', reverse: false },
    { title: '中文横版 · 反白', name: 'SageInkstone_CN_Reverse_RGB', reverse: true },
    { title: '英文横版 · 彩色', name: 'SageInkstone_EN_Primary_RGB', reverse: false },
    { title: '英文横版 · 反白', name: 'SageInkstone_EN_Reverse_RGB', reverse: true },
    { title: '图形标 · 彩色', name: 'SageInkstone_Icon_Primary_RGB', reverse: false },
    { title: '图形标 · 反白', name: 'SageInkstone_Icon_Reverse_RGB', reverse: true },
];

function brandSurface(color: string): CSSProperties {
    return { '--brand-surface': color } as CSSProperties;
}

async function downloadOfficialFile(url: string, fileName: string): Promise<void> {
    const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) throw new Error(`下载失败：HTTP ${response.status}`);
    const blob = await response.blob();
    if (blob.size === 0) throw new Error('下载失败：文件内容为空');

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function DownloadButton({
    url,
    fileName,
    label,
    describedBy,
    primary = false,
}: {
    url: string;
    fileName: string;
    label: string;
    describedBy?: string;
    primary?: boolean;
}): React.JSX.Element {
    return (
        <StatusButton
            variant={primary ? 'primary' : 'secondary'}
            size={primary ? 'lg' : 'sm'}
            icon={<DownloadIcon />}
            succeededIcon={<CheckIcon />}
            label={label}
            pendingLabel="正在准备"
            succeededLabel="已开始下载"
            failedLabel="下载失败，重试"
            resetAfterMs={2800}
            disableWhilePending
            aria-describedby={describedBy}
            onAction={() => downloadOfficialFile(url, fileName)}
        />
    );
}

export default function BrandView(): React.JSX.Element {
    return (
        <div className={documentStyles.documentLayout}>
            <BrandChapterNav />
            <article className={`${styles.viewStack} ${styles.brandDocument}`}>
                <section className={styles.brandHero} aria-labelledby="brand-hero-title">
                    <div className={styles.brandHeroCopy}>
                        <h2 id="brand-hero-title">统一每一次品牌表达。</h2>
                        <p>从命名、标识到字体与颜色，优先使用官方原始资产，保持比例、组合关系与识别完整性。</p>
                        <div className={styles.buttonRow}>
                            <DownloadButton {...ALL_ASSETS} label="打包下载全部标识" primary />
                            <Button variant="secondary" size="lg" icon={<ExternalLinkIcon />} href={BRAND_MANUAL_URL} target="_blank" rel="noreferrer">
                                查看品牌手册 V1.0
                            </Button>
                        </div>
                    </div>
                    <div className={styles.brandHeroLogo} style={brandSurface('#FFFFFF')}>
                        <img src={`${BRAND_ASSET_BASE}/SageInkstone_CN_Primary_RGB.svg`} alt="书生·端砚中文横版彩色官方标识" />
                    </div>
                </section>

                <section aria-labelledby="brand-naming-title">
                    <SectionHeading
                        id="brand-naming-title"
                        title="命名体系"
                        description="品牌名称按场景固定使用，不可混用、缩写或自行翻译改写。"
                    />
                    <div className={styles.brandTableWrap}>
                        <table className={styles.brandNamingTable}>
                            <thead><tr><th>使用场景</th><th>中文</th><th>英文</th><th>使用说明</th></tr></thead>
                            <tbody>
                                {NAMING_RULES.map(rule => (
                                    <tr key={rule.scene}>
                                        <th scope="row">{rule.scene}</th>
                                        <td><strong>{rule.chinese}</strong></td>
                                        <td>{rule.english}</td>
                                        <td>{rule.usage}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className={styles.brandNamingList}>
                        {NAMING_RULES.map(rule => (
                            <div key={rule.scene} className={styles.brandNamingItem}>
                                <h3>{rule.scene}</h3>
                                <dl>
                                    <div><dt>中文</dt><dd>{rule.chinese}</dd></div>
                                    <div><dt>英文</dt><dd>{rule.english}</dd></div>
                                </dl>
                                <p>{rule.usage}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <ResearchBrand />

                <section aria-labelledby="brand-logo-title">
                    <SectionHeading
                        id="brand-logo-title"
                        title="标识与安全范围"
                        description="X 为标识图形本体高度。所有比例从本体边缘起算，标识沿用原版文件的画布与留白。"
                    />
                    <div className={styles.brandLogoRules}>
                        <div className={styles.brandSafeArea} data-theme="light">
                            <div className={styles.brandSafeAreaFrame}>
                                <img src={`${BRAND_ASSET_BASE}/SageInkstone_CN_Primary_RGB.svg`} alt="带安全范围的中文横版标识示意" loading="lazy" />
                            </div>
                            <span>四周净空 ≥ 0.5X · 缩放时同步等比缩放</span>
                        </div>
                        <ul className={styles.brandRuleList}>
                            <li><CheckIcon /><span><strong>中文传播</strong>优先使用中文横式组合，分隔点与字标比例不可修改。</span></li>
                            <li><CheckIcon /><span><strong>国际场景</strong>使用英文横式组合，“Sage Inkstone”不可拆分或改写。</span></li>
                            <li><CheckIcon /><span><strong>空间受限</strong>可独立使用图形标，但品牌名称应在页面其他位置明确出现。</span></li>
                            <li><CheckIcon /><span><strong>官方资产</strong>直接调用对应文件，不重绘、不手动拼搭、不替换字体。</span></li>
                        </ul>
                    </div>
                    <div className={styles.brandSizeGrid}>
                        {MINIMUM_SIZES.map(size => (
                            <article key={size.name} className={styles.brandSizeCard}>
                                <span>{size.name}</span>
                                <strong>{size.ratio}</strong>
                                <p>{size.print} · {size.screen}</p>
                            </article>
                        ))}
                    </div>
                    <div className={styles.brandColorVersions}>
                        <article>
                            <div className={styles.brandColorPreview} style={brandSurface('#FFFFFF')}>
                                <img src={`${BRAND_ASSET_BASE}/SageInkstone_CN_Primary_RGB.svg`} alt="浅色背景上的全色品牌标识" loading="lazy" />
                            </div>
                            <h3>全色品牌标识</h3>
                            <p>白色及浅色背景优先使用。</p>
                        </article>
                        <article>
                            <div className={styles.brandColorPreview} style={brandSurface('#0C3C80')}>
                                <img src={`${BRAND_ASSET_BASE}/SageInkstone_CN_Reverse_RGB.svg`} alt="品牌蓝背景上的反白品牌标识" loading="lazy" />
                            </div>
                            <h3>反白品牌标识</h3>
                            <p>用于品牌蓝、黑色等深色或低明度图片背景。</p>
                        </article>
                    </div>
                </section>

                <section aria-labelledby="brand-type-title">
                    <SectionHeading
                        id="brand-type-title"
                        title="字体与排版"
                        description="同一物料不混用超过两种字体家族；字重变化服务于信息层级。"
                    />
                    <div className={styles.brandTypeGrid}>
                        <article className={styles.brandTypeCard}>
                            <span>中文</span>
                            <h3>以书为友，以砚为器</h3>
                            <p>标题使用 Source Han Serif CN VF（思源宋体），推荐字重 400–600；正文使用 Source Han Sans CN 或 PingFang SC。</p>
                            <small>标题字级建议不低于正文 2 倍，正文行距为字号的 1.6–1.8 倍。</small>
                        </article>
                        <article className={styles.brandTypeCard}>
                            <span>English</span>
                            <h3 lang="en">The shape of knowledge.</h3>
                            <p lang="en">Use Source Serif 4 for English headlines and a neutral sans-serif typeface for interface copy and long-form reading.</p>
                            <small lang="en">Keep line lengths between 45 and 75 characters whenever possible.</small>
                        </article>
                    </div>
                </section>

                <section aria-labelledby="brand-color-title">
                    <SectionHeading
                        id="brand-color-title"
                        title="核心颜色 · 砚蓝"
                        description="以品牌主色为起点向浅延展 5 档；深蓝用于品牌标识，浅蓝用于背景和分区。"
                    />
                    <div className={styles.brandSwatchGrid}>
                        {BRAND_BLUES.map(color => (
                            <article key={color.token} className={styles.brandSwatch}>
                                <div style={{ '--brand-swatch': color.value } as CSSProperties} aria-label={`${color.label} ${color.value}`} />
                                <strong>{color.label}</strong>
                                <code>{color.token}</code>
                                <span>{color.value}</span>
                            </article>
                        ))}
                    </div>
                    <p className={styles.brandColorNote}>学科色仅用于内容识别，不覆盖页面背景、正文、按钮、链接或功能状态色。</p>
                </section>

                <section aria-labelledby="brand-misuse-title">
                    <SectionHeading
                        id="brand-misuse-title"
                        title="禁止用法"
                        description="任何情况下都不得改变标识的比例、颜色、结构、方向或识别完整性。"
                    />
                    <ul className={styles.brandMisuseGrid}>
                        {MISUSE_RULES.map(rule => <li key={rule}><XIcon />{rule}</li>)}
                    </ul>
                </section>

                <BrandExtensions />

                <section aria-labelledby="brand-download-title">
                    <SectionHeading
                        id="brand-download-title"
                        title="官方标识资源"
                    />
                    <div className={styles.brandAssetGrid}>
                        {BRAND_ASSETS.map((asset, index) => {
                            const titleId = `brand-asset-${index}`;
                            return (
                                <article key={asset.name} className={styles.brandAssetCard} aria-labelledby={titleId}>
                                    <div className={`${styles.brandAssetPreview} ${asset.name.includes('Icon') ? styles.brandAssetIcon : ''}`} style={brandSurface(asset.reverse ? '#0C3C80' : '#FFFFFF')}>
                                        <img src={`${BRAND_ASSET_BASE}/${asset.name}.svg`} alt="" loading="lazy" />
                                    </div>
                                    <div className={styles.brandAssetInfo}>
                                        <h3 id={titleId}>{asset.title}</h3>
                                        <code>{asset.name}</code>
                                    </div>
                                    <div className={styles.brandAssetActions}>
                                        {(['svg', 'png'] as const).map(format => (
                                            <DownloadButton
                                                key={format}
                                                url={`${BRAND_ASSET_BASE}/${asset.name}.${format}`}
                                                fileName={`${asset.name}.${format}`}
                                                label={`下载 ${format.toUpperCase()}`}
                                                describedBy={titleId}
                                            />
                                        ))}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                    <div className={styles.brandDownloadFooter}>
                        <p>请勿从截图、网页或文档中翻取标识。输出前检查尺寸、格式与 RGB / CMYK 色彩模式。</p>
                        <DownloadButton {...ALL_ASSETS} label="打包下载全部（6 组文件）" />
                    </div>
                </section>
            </article>
        </div>
    );
}
