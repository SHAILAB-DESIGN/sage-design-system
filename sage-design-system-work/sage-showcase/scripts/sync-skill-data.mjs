import { copyFile, mkdir } from 'node:fs/promises';

const files = [
    [
        '../../sage-design-system/assets/sage-design-tokens.light-dark.json',
        '../design/sage-design-tokens.light-dark.json',
    ],
    [
        '../../sage-design-system/references/component-manifest.json',
        '../design/component-manifest.json',
    ],
    [
        '../../sage-design-system/references/theme-role-map.json',
        '../design/theme-role-map.json',
    ],
];

await mkdir(new URL('../design/', import.meta.url), { recursive: true });
for (const [source, destination] of files) {
    await copyFile(new URL(source, import.meta.url), new URL(destination, import.meta.url));
}
console.log(`Synced ${files.length} source-of-truth files from sage-design-system.`);
