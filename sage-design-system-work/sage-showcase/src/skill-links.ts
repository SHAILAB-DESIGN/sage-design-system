import skillPackages from './skill-packages.json';

export type SkillName = keyof typeof skillPackages;
export const THEME_SKILL = 'sage-theme-generator';

function skillDocumentUrl(name: SkillName): URL {
    const configuredBase = import.meta.env.VITE_SKILL_DOCS_BASE_URL?.trim();
    const base = configuredBase
        ? new URL(`${configuredBase.replace(/\/+$/, '')}/`)
        : new URL(import.meta.env.BASE_URL, window.location.href);
    return new URL(`skills/${name}/SKILL.md`, base);
}

export function onlinePrompt(name: SkillName): string {
    return `读取 ${skillDocumentUrl(name).href}，${skillPackages[name].promptInstruction}。`;
}

export function downloadPath(name: SkillName): string {
    return `${import.meta.env.BASE_URL}downloads/${skillPackages[name].archive}`;
}
