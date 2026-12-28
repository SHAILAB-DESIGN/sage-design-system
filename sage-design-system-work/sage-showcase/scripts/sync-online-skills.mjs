import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { unzipSync, zipSync } from 'fflate';

const metadata = new URL('../src/skill-packages.json', import.meta.url);
const publicDirectory = new URL('../public/', import.meta.url);
const skills = JSON.parse(await readFile(metadata, 'utf8'));

const index = [
    '# Sage With AI',
    '',
    '根据当前任务选择合适的一项 Skill，打开对应的 Markdown 并遵循其中的步骤。',
    '需要脚本、模板、示例或图片时，由 Agent 从同一条目取得完整包并解压，再按包内相对路径读取。',
    '',
    '## Skill 目录',
    '',
];

for (const [name, { label, archive, entry, source: sourcePath, assets = [], summary }] of Object.entries(skills)) {
    const archiveUrl = new URL(`downloads/${archive}`, publicDirectory);
    if (sourcePath) {
        const sourceBytes = await readFile(new URL(`../${sourcePath}`, import.meta.url));
        const files = { [entry]: sourceBytes };
        for (const asset of assets) {
            files[`${name}/assets/${asset}`] = await readFile(new URL(`brand-assets/${asset}`, publicDirectory));
        }
        await writeFile(archiveUrl, zipSync(files, { mtime: new Date(2020, 0, 1) }));
    }
    const bytes = await readFile(archiveUrl);
    const unpacked = unzipSync(bytes, { filter: file => file.name === entry });
    if (!unpacked[entry]) throw new Error(`Missing ${entry} in ${archive}`);

    const directory = new URL(`skills/${name}/`, publicDirectory);
    const source = Buffer.from(unpacked[entry]).toString('utf8').replace(/\r\n/g, '\n');
    const context = `> 此页来自 [完整 Skill 压缩包](../../downloads/${archive})。需要脚本、模板或素材时，由 Agent 获取完整包并解压，按包内相对路径使用。\n\n`;
    // Keep the archive's metadata at the start of the published document.
    const frontmatter = source.match(/^---\n[\s\S]*?\n---\n/);
    const split = frontmatter?.[0].length ?? 0;
    await mkdir(directory, { recursive: true });
    await writeFile(new URL('SKILL.md', directory), `${source.slice(0, split)}${split ? '\n' : ''}${context}${source.slice(split).trimStart()}`);

    index.push(`- [${label} · \`${name}\`](skills/${name}/SKILL.md) · [完整包](downloads/${archive})。 ${summary}`);
}

await writeFile(new URL('skills.md', publicDirectory), `${index.join('\n')}\n`);
console.log(`Published Markdown for ${Object.keys(skills).length} Sage skills.`);
