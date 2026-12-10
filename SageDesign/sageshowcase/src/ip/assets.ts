const aliases: Record<string, string> = {
    'scholar-3d.png': 'scholar-3d.webp',
    'scholar-side.png': 'scholar-side.webp',
    'scholar-back.png': 'scholar-back.webp',
    'scholar-pixel.png': 'scholar-pixel.webp',
};

export function ipAsset(path: string): string {
    const name = path.split('/').pop() ?? path;
    return `${import.meta.env.BASE_URL}ip-assets/${aliases[name] ?? name}`;
}
