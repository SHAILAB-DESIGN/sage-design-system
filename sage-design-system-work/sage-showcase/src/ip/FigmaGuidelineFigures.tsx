import type { CSSProperties } from 'react';
import { XCircleIcon } from '@inkstone/icons';
import styles from './ip.module.css';

const artwork = (file: string) => `${import.meta.env.BASE_URL}ip-assets/figma-guidelines/${file}.png`;
const crop = (left: string, top: string, width: string, height: string): CSSProperties => ({
    position: 'absolute', left, top, width, height, maxWidth: 'none', objectFit: 'fill',
});

const errors: { file: string; label: string; style?: CSSProperties }[] = [
    { file: '65208', label: '人物变形', style: { transform: 'scaleX(1.45) scaleY(.86)' } },
    { file: 'b81a9', label: '随意改变人物比例' },
    { file: '3d13f', label: '随意改变人物颜色' },
    { file: '8f347', label: '随意修改人物发型' },
    { file: 'abd4d', label: '给角色加入性别化设定' },
    { file: '3ec45', label: '页面出现多个 IP', style: { width: 'auto', aspectRatio: '2 / 3', objectFit: 'fill' } },
];

export function CoFrameFigure() {
    return <figure className={styles.coFrameOriginal}>
        <div className={styles.coFrameScene} role="img" aria-label="旧版规范中的同框比例参考，书生与两位人物并列，头部完整可见">
            <div className={styles.heightGuides} aria-hidden="true"><span>180 cm</span><span>160 cm</span><span>120 cm</span><span>0</span></div>
            <div className={styles.coFrameScholar}><img src={artwork('65208')} alt="" style={crop('-67.42%', '-7.18%', '236.46%', '117.45%')} loading="lazy" /></div>
            <div className={styles.coFrameTall}><img src={artwork('d6321')} alt="" style={crop('0', '0', '183.14%', '100%')} loading="lazy" /></div>
            <div className={styles.coFrameShort}><img src={artwork('d6321')} alt="" style={crop('-124.55%', '-5.99%', '223.21%', '105.99%')} loading="lazy" /></div>
        </div>
        <figcaption>刻度用于同框时对照比例。</figcaption>
    </figure>;
}

const poses = ['90bea', 'ca5a9', '2d9b6', 'c56b9'];

export function PoseFigures() {
    return <ul className={styles.poseExamples} aria-label="书生动作与表情示例">
        {poses.map((file, index) => <li key={file}><img src={artwork(file)} alt={`旧版规范中的书生动作与表情示例 ${index + 1}`} loading="lazy" /></li>)}
    </ul>;
}

export function FigmaMisuseExamples({ showHeading = true, lead = false }: { showHeading?: boolean; lead?: boolean } = {}) {
    return <div className={`${styles.originalMisuse} ${lead ? styles.misuseLead : ''}`} aria-labelledby={showHeading ? 'ip-misuse-title' : undefined}>
        {showHeading && <h3 id="ip-misuse-title">应避免的使用方式</h3>}
        <div className={styles.originalMisuseGrid}>
            {errors.map(({ file, label, style }) => <figure key={file}>
                <div className={styles.originalMisuseMedia}>
                    <img src={artwork(file)} alt="" style={style} loading="lazy" />
                </div>
                <figcaption><XCircleIcon aria-hidden="true" />{label}</figcaption>
            </figure>)}
        </div>
    </div>;
}
