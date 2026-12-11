import { useState, type CSSProperties } from 'react';
import { Button } from '@inkstone/ui';
import { Segmented } from 'antd';
import content from './content.json';
import { ipAsset } from './assets';
import styles from './ip.module.css';

const identity = content.identity;
const details = [
    { title: '髻发与飘带', scale: 1.85, y: 0.23 },
    { title: '面部特征', scale: 1.6, y: 0.43, frontOnly: true },
    { title: '服装结构', scale: 1.72, y: 0.66 },
];

export default function IdentityPreview() {
    const [view, setView] = useState(0);
    const [preview, setPreview] = useState<string>();
    const [pinned, setPinned] = useState<string>();
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const detail = details.find(({ title }) => title === (preview ?? pinned));
    const image = identity.views[view];
    const lensImage = detail?.frontOnly ? identity.views[0] : image;
    const transform = detail ? undefined : `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`;

    return <div className={styles.identity}>
        <div className={styles.stage}>
            <div id="ip-identity-art" className={styles.identityArtwork} style={detail ? { '--target-y': `${detail.y * 100}%` } as CSSProperties : undefined}>
                <div className={styles.identityPortrait} onPointerMove={event => {
                if (detail || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                const rect = event.currentTarget.getBoundingClientRect();
                setTilt({ x: (0.5 - (event.clientY - rect.top) / rect.height) * 8, y: ((event.clientX - rect.left) / rect.width - 0.5) * 8 });
            }} onPointerLeave={() => setTilt({ x: 0, y: 0 })}>
                    <img src={ipAsset(image.image)} alt={image.alt} style={{ transform }} />
                </div>
                {detail && <>
                    <span className={styles.identityLensGuide} data-below={detail.y > 0.46} aria-hidden="true" />
                    <span className={styles.identityLensPoint} aria-hidden="true" />
                    <div className={styles.identityLens}>
                        <img src={ipAsset(lensImage.image)} alt={`${lensImage.title}局部：${detail.title}`}
                            style={{ width: `calc(var(--portrait-size) * ${detail.scale})`, transform: `translate(-50%, -${detail.y * 100}%)` }} />
                    </div>
                </>}
                {detail && lensImage !== image && <span className={styles.identityCaption}>正面 · {detail.title}</span>}
            </div>
            <Segmented aria-label="切换三视图角度" value={view} options={identity.views.map(({ title }, index) => ({ label: title, value: index }))} onChange={value => {
                setPreview(undefined);
                setPinned(undefined);
                setView(Number(value));
            }} />
        </div>
        <dl className={styles.ruleList}>
            <div><dt>标准头身比例</dt><dd>{identity.proportion}</dd></div>
            {identity.features.map(([title, text]) => {
                const zoomable = details.some(item => item.title === title);
                return <div key={title} className={zoomable ? styles.identityDetail : undefined} data-current={detail?.title === title}
                    onPointerEnter={event => { if (zoomable && event.pointerType === 'mouse') setPreview(title); }}
                    onPointerLeave={() => setPreview(undefined)}>
                    <dt>{zoomable ? <Button variant="ghost" aria-controls="ip-identity-art" aria-pressed={pinned === title}
                        onFocus={event => { if (event.currentTarget.matches(':focus-visible')) setPreview(title); }}
                        onBlur={() => setPreview(undefined)}
                        onClick={() => { setPinned(value => value === title ? undefined : title); setPreview(undefined); }}
                        onKeyDown={event => { if (event.key === 'Escape') { setPinned(undefined); setPreview(undefined); } }}>
                        {title}<span aria-hidden="true">⊕</span>
                    </Button> : title}</dt>
                    <dd>{text}</dd>
                </div>;
            })}
        </dl>
    </div>;
}
