import manifestJson from '../design/component-manifest.json';
import tokensJson from '../design/sage-design-tokens.light-dark.json';
import roleMapJson from '../design/theme-role-map.json';
import reportJson from '../design/showcase-report.json';

export interface ManifestStory {
    id: string;
    name: string;
    url: string;
}

export interface ManifestComponent {
    name: string;
    category: string;
    title: string;
    docsUrl: string;
    status: string;
    storyCount: number;
    stories: ManifestStory[];
    importName: string | null;
    packageName: string | null;
    publicProps: unknown;
}

interface Manifest {
    generatedAt: string;
    componentCount: number;
    source: { baseUrl: string };
    components: ManifestComponent[];
}

export interface ThemeRole {
    label: string;
    description: string;
    group: string;
    componentCss: string;
}

export interface FlatToken {
    path: string[];
    value: number | string;
    type: string;
}

export interface VerificationReport {
    generatedAt: string;
    passed: boolean;
    details: {
        summary?: { errors?: number; warnings?: number; filesScanned?: number };
        findings?: Array<{ severity: string; message: string; source?: string }>;
    } | null;
}

const rawManifest = manifestJson as unknown as Manifest;
const configuredStorybookBase = import.meta.env.VITE_STORYBOOK_BASE_URL?.trim();
export const storybookUrl = configuredStorybookBase
    ? `${configuredStorybookBase.replace(/\/+$/, '')}/`
    : rawManifest.source.baseUrl;
export const fallbackStorybookUrl = import.meta.env.PROD
    ? `${import.meta.env.BASE_URL}storybook/`
    : null;

function rewriteStorybookUrl(url: string, base: string): string {
    return url.startsWith(rawManifest.source.baseUrl)
        ? `${base}${url.slice(rawManifest.source.baseUrl.length)}`
        : url;
}

export function toFallbackStorybookUrl(url: string): string | null {
    if (!fallbackStorybookUrl || !url.startsWith(storybookUrl)) return null;
    return `${fallbackStorybookUrl}${url.slice(storybookUrl.length)}`;
}

export const manifest: Manifest = {
    ...rawManifest,
    source: { ...rawManifest.source, baseUrl: storybookUrl },
    components: rawManifest.components.map(component => ({
        ...component,
        docsUrl: rewriteStorybookUrl(component.docsUrl, storybookUrl),
        stories: component.stories.map(story => ({
            ...story,
            url: rewriteStorybookUrl(story.url, storybookUrl),
        })),
    })),
};
export const storyCount = manifest.components.reduce((total, component) => total + component.storyCount, 0);
export const categories = [...new Set(manifest.components.map(component => component.category))];
export const roles = roleMapJson.roles as Record<string, ThemeRole>;
export const roleCounts = roleMapJson.counts;
export const componentCommit = roleMapJson.componentSnapshot.commit;
export const verification = reportJson as VerificationReport;

function decode(part: string): string {
    try {
        return decodeURIComponent(part);
    } catch {
        return part;
    }
}

function flatten(value: unknown, path: string[] = []): FlatToken[] {
    if (!value || typeof value !== 'object') return [];
    const record = value as Record<string, unknown>;
    if ('$value' in record) {
        return [{
            path,
            value: record.$value as number | string,
            type: String(record.$type ?? 'unknown'),
        }];
    }
    return Object.entries(record)
        .filter(([key]) => !key.startsWith('$'))
        .flatMap(([key, child]) => flatten(child, [...path, decode(key)]));
}

const lightTokens = flatten(tokensJson.light);
const darkTokens = flatten(tokensJson.dark);
export const themeTokenCounts = { light: lightTokens.length, dark: darkTokens.length };
export const fontTokens = lightTokens
    .filter(token => token.path[0] === 'Typography' && token.path.some(part => part.includes('font-size')))
    .sort((a, b) => Number(a.value) - Number(b.value));
export const spacingTokens = lightTokens
    .filter(token => token.path[0] === 'Spacing' && typeof token.value === 'number')
    .sort((a, b) => Number(a.value) - Number(b.value));

