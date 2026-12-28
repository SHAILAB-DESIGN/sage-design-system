import { useState, type CSSProperties } from 'react';
import { Button, Callout, FormField, PillTabs, Select, Slider, Upload } from '@inkstone/ui';
import { SectionHeading } from './view-shared';
import styles from './app.module.css';

const base = `${import.meta.env.BASE_URL}brand-assets/`;
const originalLogo = (reverse: boolean) => `${base}cobrand-cn-${reverse ? 'reverse' : 'primary'}.svg`;

// Coordinates from the original handbook export, relative to the untrimmed logo artboard.
const MAIN_WIDTH = 431;
const MAIN_HEIGHT = 120;
const MARK_HEIGHT = 97;
const SAFE_MARGIN = 0.5 * MARK_HEIGHT;
const PARTNER_CENTER = 60.4;
const PLACEHOLDER_WIDTH = 210;
const DEFAULT_PARTNER_HEIGHT = 0.64 * MARK_HEIGHT;

function composition(partnerWidth: number, partnerHeight: number) {
    const partnerTop = PARTNER_CENTER - partnerHeight / 2;
    const top = SAFE_MARGIN - Math.min(0, partnerTop);
    return {
        width: Math.ceil(SAFE_MARGIN * 2 + 514.7 + partnerWidth),
        height: Math.ceil(top + Math.max(MAIN_HEIGHT, partnerTop + partnerHeight) + SAFE_MARGIN),
        main: { x: SAFE_MARGIN, y: top, width: MAIN_WIDTH, height: MAIN_HEIGHT },
        divider: { x: SAFE_MARGIN + 460.6, y: top + 52.6, width: 2.8, height: 25.9 },
        partner: { x: SAFE_MARGIN + 514.7, y: top + partnerTop, width: partnerWidth, height: partnerHeight },
    };
}

type Composition = ReturnType<typeof composition>;
type Partner = { data: string; width: number; height: number; x: number; y: number; imageWidth: number; imageHeight: number; name: string };

function boxStyle(box: Composition['main'], width: number, height: number): CSSProperties {
    return {
        position: 'absolute',
        left: `${box.x / width * 100}%`,
        top: `${box.y / height * 100}%`,
        width: `${box.width / width * 100}%`,
        height: `${box.height / height * 100}%`,
    };
}

function CobrandPreview({ layout, reverse, partner, label }: {
    layout: Composition;
    reverse: boolean;
    partner?: Partner | null;
    label: string;
}) {
    return <div className={styles.brandComposition} role="img" aria-label={label} style={{ aspectRatio: `${layout.width} / ${layout.height}` }}>
        <img src={originalLogo(reverse)} alt="" style={boxStyle(layout.main, layout.width, layout.height)} />
        <span className={styles.brandCompositionDivider} style={boxStyle(layout.divider, layout.width, layout.height)} />
        <div className={partner ? styles.brandCompositionPartner : styles.brandCompositionPlaceholder} style={boxStyle(layout.partner, layout.width, layout.height)}>
            {partner ? <img src={partner.data} alt="" style={boxStyle({
                x: -partner.x, y: -partner.y, width: partner.imageWidth, height: partner.imageHeight,
            }, partner.width, partner.height)} /> : '合作方标识'}
        </div>
    </div>;
}

// The preview uses HTML. SVG elements are created only in the standalone download document.
const SVG_NS = 'http://www.w3.org/2000/svg';
function exportArtwork(layout: Composition, mainData: string, partner: Partner, reverse: boolean): Blob {
    const svgDocument = document.implementation.createDocument(SVG_NS, 'svg', null);
    const root = svgDocument.documentElement;
    root.setAttribute('width', String(layout.width));
    root.setAttribute('height', String(layout.height));
    root.setAttribute('viewBox', `0 0 ${layout.width} ${layout.height}`);

    function add(parent: Element, tag: string, attributes: Record<string, string | number>) {
        const element = svgDocument.createElementNS(SVG_NS, tag);
        for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
        parent.append(element);
        return element;
    }

    add(root, 'image', { ...layout.main, href: mainData });
    add(root, 'rect', { ...layout.divider, fill: reverse ? '#FFFFFF' : '#1A2332' });
    const partnerFrame = add(root, 'svg', {
        ...layout.partner,
        viewBox: `${partner.x} ${partner.y} ${partner.width} ${partner.height}`,
        overflow: 'hidden',
    });
    add(partnerFrame, 'image', { href: partner.data, width: partner.imageWidth, height: partner.imageHeight });
    return new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' });
}

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('无法读取图片，请选择有效的 SVG 或 PNG 文件。'));
        image.src = src;
    });
}

function download(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export default function BrandExtensions() {
    const [language, setLanguage] = useState('cn');
    const [exampleVersion, setExampleVersion] = useState('primary');
    const [partner, setPartner] = useState<Partner | null>(null);
    const [reverse, setReverse] = useState(false);
    const [scale, setScale] = useState(100);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState<'svg' | 'png' | null>(null);
    const [reading, setReading] = useState(false);
    const [feedback, setFeedback] = useState('');
    const logo = originalLogo(reverse);
    const height = DEFAULT_PARTNER_HEIGHT * scale / 100;
    const width = partner ? height * partner.width / partner.height : PLACEHOLDER_WIDTH;
    const layout = composition(width, height);

    async function readPartner(file: File) {
        setReading(true);
        setError('');
        setFeedback('');
        try {
            if (file.size > 5 * 1024 * 1024) throw new Error('文件不能超过 5 MB。');
            const isSvg = /\.svg$/i.test(file.name);
            if (!isSvg && !/\.png$/i.test(file.name)) throw new Error('请选择 SVG 或 PNG 文件。');
            if (isSvg) {
                const text = await file.text();
                const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
                if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg' || /<\s*(script|foreignObject|iframe|image|use|style)\b|\bon\w+\s*=|(?:href|src)\s*=|url\s*\(|<!DOCTYPE|<!ENTITY/i.test(text)) throw new Error('SVG 含有不支持的外部引用或脚本，请导出为普通 SVG 或 PNG。');
            }
            const data = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result));
                reader.onerror = () => reject(new Error('文件读取失败，请重试。'));
                reader.readAsDataURL(file);
            });
            const image = await loadImage(data);
            if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth / image.naturalHeight > 20 || image.naturalHeight / image.naturalWidth > 20) throw new Error('图片比例或尺寸无效，请检查文件。');
            const ratio = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
            canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) throw new Error('无法读取标识，请重试。');
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
            const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let left = canvas.width, top = canvas.height, right = -1, bottom = -1;
            for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
                if (pixels[(y * canvas.width + x) * 4 + 3] > 8) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); }
            }
            if (right < left || bottom < top) throw new Error('图片为空，请选择有可见内容的标识。');
            const sx = image.naturalWidth / canvas.width, sy = image.naturalHeight / canvas.height;
            const width = (right - left + 1) * sx, height = (bottom - top + 1) * sy;
            if (width / height > 20 || height / width > 20) throw new Error('标识内容比例过大，请检查文件。');
            setPartner({ data, x: left * sx, y: top * sy, width, height, imageWidth: image.naturalWidth, imageHeight: image.naturalHeight, name: file.name });
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : '文件读取失败，请重试。');
        } finally { setReading(false); }
        return false;
    }

    async function exportLogo(format: 'svg' | 'png') {
        if (!partner || busy || reading) return;
        setBusy(format);
        setError('');
        setFeedback('');
        try {
            const response = await fetch(logo);
            if (!response.ok) throw new Error('主标识加载失败，请重试。');
            const logoText = await response.text();
            const mainData = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(logoText)))}`;
            const artwork = exportArtwork(layout, mainData, partner, reverse);
            if (format === 'svg') {
                download(artwork, '书生端砚_联名标识.svg');
            } else {
                const imageUrl = URL.createObjectURL(artwork);
                try {
                    const image = await loadImage(imageUrl);
                    const canvas = document.createElement('canvas');
                    canvas.width = layout.width * 4; canvas.height = layout.height * 4;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) throw new Error('无法创建图片，请重试。');
                    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
                    if (!blob) throw new Error('PNG 导出失败，请重试。');
                    download(blob, '书生端砚_联名标识.png');
                } finally { URL.revokeObjectURL(imageUrl); }
            }
            setFeedback(`已开始下载 ${format.toUpperCase()}。`);
        } catch (reason) { setError(reason instanceof Error ? reason.message : '导出失败，请重试。'); }
        finally { setBusy(null); }
    }

    return <>
        <section aria-labelledby="brand-subbrand-title">
            <SectionHeading id="brand-subbrand-title" title="子品牌标识" description="用于书生·端砚推出的专属版本，例如化学版、数学版。" />
            <Callout className={styles.brandUsageGuide} title="同一产品页面只用一套品牌标识">
                <div className={styles.brandUsageRules}>
                    <p><strong>科研应用</strong>在端砚标识后单独标注能力名称，如「数学研究」。</p>
                    <p><strong>专属版本</strong>（如化学版、数学版）使用对应的子品牌标识。</p>
                    <p><strong>双方共同署名的合作页面</strong>使用联名标识，页面上不再另放子品牌标识。</p>
                    <p><strong>端砚通用页面</strong>使用主品牌标识。</p>
                </div>
            </Callout>
            <div className={styles.brandExtensionPanel}>
                <PillTabs aria-label="子品牌标识语言" value={language} onValueChange={setLanguage} items={[
                    { value: 'cn', label: '中文' }, { value: 'en', label: '英文' },
                ]} />
                <div className={styles.brandSubExample}>
                    {language === 'cn' ? (
                        <img src={`${base}SageInkstone_CN_Sub_Chemistry_RGB.svg`} alt="书生·端砚化学子品牌标识" width="601" height="120" />
                    ) : (
                        <img src={`${base}subbrand-en-reference.svg`} alt="英文主标识 Sage Inkstone" width="563" height="120" />
                    )}
                </div>
                <p>{language === 'cn' ? '中文组合在主标识右侧标注版本名称。正式物料请使用对应的组合 SVG。' : '图中是手册引用的英文主标识。专属版本沿用 Sage 的样式，版本英文名使用蓝色斜体。'}</p>
            </div>
        </section>
        <section aria-labelledby="brand-cobrand-title">
            <SectionHeading id="brand-cobrand-title" title="品牌联名规范" />
            <div className={styles.brandExtensionPanel}>
                <PillTabs aria-label="联名示例版本" value={exampleVersion} onValueChange={setExampleVersion} items={[
                    { value: 'primary', label: '彩色版（浅底）' },
                    { value: 'reverse', label: '反白版（深底）' },
                ]} />
                <div className={styles.brandCobrandExample} data-version={exampleVersion}>
                    <CobrandPreview layout={composition(PLACEHOLDER_WIDTH, DEFAULT_PARTNER_HEIGHT)} reverse={exampleVersion === 'reverse'} label={exampleVersion === 'reverse' ? '反白联名示意' : '彩色联名示意'} />
                </div>
                <p>联名时，双方使用官方标识并排展示，中间加竖线。主品牌标识只在页面首屏展示。</p>
                <section className={styles.brandGenerator} aria-labelledby="brand-generator-title">
                    <h3 id="brand-generator-title">联名标识生成</h3>
                    <div className={styles.brandGeneratorHead}>
                        <div className={styles.brandGeneratorUpload}>
                            <Upload accept=".svg,.png,image/svg+xml,image/png" beforeUpload={readPartner} showUploadList={false} maxCount={1} disabled={reading || !!busy}>
                                <Button variant="secondary" loading={reading}>{partner ? '更换合作方标识' : '上传合作方标识'}</Button>
                            </Upload>
                            <span aria-live="polite">{partner?.name ?? '支持 SVG / PNG'}</span>
                        </div>
                        <Select aria-label="标识版本" disabled={!!busy} value={reverse ? 'reverse' : 'primary'} onChange={value => setReverse(value === 'reverse')} options={[{ value: 'primary', label: '彩色版（浅底）' }, { value: 'reverse', label: '反白版（深底）' }]} />
                    </div>
                    <div className={styles.brandGeneratorPreview} data-version={reverse ? 'reverse' : 'primary'}>
                        <CobrandPreview layout={layout} reverse={reverse} partner={partner} label="联名标识预览" />
                    </div>
                    <div className={styles.brandGeneratorControls}>
                        <div className={styles.brandGeneratorSlider}>
                            <FormField group label={<span className={styles.brandGeneratorSliderLabel} id="brand-partner-scale">合作方高度 <strong>{scale}%</strong></span>}>
                                <Slider ariaLabelledByForHandle="brand-partner-scale" min={60} max={160} value={scale} onChange={setScale} disabled={!partner || reading || !!busy} />
                            </FormField>
                        </div>
                        <div className={styles.brandGeneratorActions}>
                            <Button variant="secondary" loading={busy === 'svg'} disabled={!partner || reading || !!busy} onClick={() => void exportLogo('svg')}>导出 SVG</Button>
                            <Button variant="primary" loading={busy === 'png'} disabled={!partner || reading || !!busy} onClick={() => void exportLogo('png')}>导出 PNG（4 倍）</Button>
                        </div>
                    </div>
                    <p>导出文件为透明底，已留好安全间距。反白版请搭配适合深色背景的合作方标识。</p>
                    {feedback && <p role="status">{feedback}</p>}
                    {error && <Callout tone="error" role="alert">{error}</Callout>}
                </section>
            </div>
        </section>
    </>;
}
