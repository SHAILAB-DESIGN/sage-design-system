import { useEffect, useState } from 'react';
import { ipAsset } from './assets';

const motionPreference = '(prefers-reduced-motion: reduce)';
const still = ipAsset('scholar-greeting-still.webp');
const label = '书生挥手打招呼';
let hasPlayed = false;

export default function ScholarGreeting() {
    const [showStill, setShowStill] = useState(() => hasPlayed || matchMedia(motionPreference).matches);

    useEffect(() => {
        const preference = matchMedia(motionPreference);
        const reduceMotion = () => {
            if (preference.matches) setShowStill(true);
        };
        preference.addEventListener('change', reduceMotion);
        return () => preference.removeEventListener('change', reduceMotion);
    }, []);

    if (showStill) return <img src={still} alt={label} />;

    // WebKit composites HEVC alpha, while Chromium and Firefox use VP9 alpha.
    const video = navigator.vendor === 'Apple Computer, Inc.'
        ? 'scholar-greeting.mov'
        : 'scholar-greeting.webm';

    return <video
        src={ipAsset(video)}
        poster={still}
        aria-label={label}
        role="img"
        autoPlay
        muted
        playsInline
        disablePictureInPicture
        onPlaying={() => { hasPlayed = true; }}
        onError={() => setShowStill(true)}
    />;
}
