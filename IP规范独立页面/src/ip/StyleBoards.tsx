import content from './content.json';
import { ipAsset } from './assets';
import styles from './ip.module.css';

const artwork: Record<string, { image: string; alt: string; pixel?: boolean }> = {
    'three-dimensional': { image: 'scholar-3d-front.webp', alt: 'Q 版 3D 书生正视图' },
    pixel: { image: 'scholar-pixel-front.png', alt: '像素版书生正视图', pixel: true },
};

function BoardArtwork({ type, alt }: { type: string; alt: string }) {
    if (type === 'logo') return <div className={`${styles.boardArtwork} ${styles.logoMain}`}>
        <span className={styles.logoHead} style={{ maskImage: `url("${ipAsset('scholar-logo-head.svg')}")` }} role="img" aria-label={alt} />
    </div>;
    const art = artwork[type];
    if (!art) return null;
    return <div className={styles.boardArtwork}>
        <img className={`${styles.boardFigure} ${art.pixel ? styles.figurePixel : ''}`} src={ipAsset(art.image)} alt={alt} loading="lazy" />
    </div>;
}

export default function StyleBoards() {
    return <div className={styles.styleBoards}>{content.styles.versions.map(item => <article className={styles.styleVersion} key={item.title}>
        <div className={styles.styleBoard}><BoardArtwork type={item.board} alt={item.alt} /></div>
        <div className={styles.assetCopy}><h3>{item.title}</h3><p>{item.description}</p></div>
    </article>)}</div>;
}
