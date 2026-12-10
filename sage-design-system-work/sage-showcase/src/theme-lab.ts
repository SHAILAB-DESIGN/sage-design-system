import tokensCss from '../packages/ui/src/theme/generated/tokens.css?raw';

export type ThemeMode = 'light' | 'dark';
export type ThemeValues = Record<string, string>;

export interface CustomTheme {
    id: string;
    name: string;
    values: Record<ThemeMode, ThemeValues>;
    /** Figma 字号与间距的实验覆盖值；键保留完整 Token 路径，值为 px 数值。 */
    scales?: Record<string, number>;
}

function parseBlock(pattern: RegExp): ThemeValues {
    const block = tokensCss.match(pattern)?.[1] ?? '';
    return Object.fromEntries(
        [...block.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)].map(match => [match[1], match[2].trim()]),
    );
}

export const baselineThemes: Record<ThemeMode, ThemeValues> = {
    light: parseBlock(/:root,\s*\[data-theme='light'\]\s*\{([\s\S]*?)\}/),
    dark: parseBlock(/\[data-theme='dark'\]\s*\{([\s\S]*?)\}/),
};

export function isHexColor(value: string): boolean {
    return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function isEditableColor(value: string): boolean {
    return /^#[0-9a-fA-F]{6}$/.test(value)
        || /^rgba?\([\d\s.,%]+\)$/.test(value)
        || /^hsla?\([\d\s.,%deg]+\)$/.test(value);
}

export function contrastRatio(first: string, second: string): number | null {
    if (!isHexColor(first) || !isHexColor(second)) return null;
    const luminance = (value: string): number => {
        const channels = [1, 3, 5].map(index => parseInt(value.slice(index, index + 2), 16) / 255);
        const linear = channels.map(channel => channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4);
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    };
    const a = luminance(first);
    const b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function loadCustomThemes(): CustomTheme[] {
    try {
        const value: unknown = JSON.parse(window.localStorage.getItem('sage-showcase-themes') ?? '[]');
        if (!Array.isArray(value)) return [];
        return value.filter((item): item is CustomTheme => {
            if (!item || typeof item !== 'object') return false;
            const candidate = item as Partial<CustomTheme>;
            return typeof candidate.id === 'string'
                && typeof candidate.name === 'string'
                && typeof candidate.values?.light === 'object'
                && typeof candidate.values?.dark === 'object';
        });
    } catch {
        return [];
    }
}
