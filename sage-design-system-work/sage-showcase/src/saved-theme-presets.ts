import { parseSettings, roleKeys, themePresets, type Settings } from './theme-config-model';

export const SAVED_PRESET_KEY_PREFIX = 'sage-showcase-theme-preset-v1:';

export interface SavedThemePreset {
    id: string;
    name: string;
    settings: Settings;
}

function normalizeName(name: string): string {
    return name.trim().normalize('NFKC').toLowerCase();
}

export function loadSavedThemePresets(): SavedThemePreset[] {
    try {
        const storage = window.localStorage;
        const presets = Object.keys(storage).flatMap(id => {
            if (!id.startsWith(SAVED_PRESET_KEY_PREFIX)) return [];
            try {
                const stored = JSON.parse(storage.getItem(id) ?? 'null');
                if (typeof stored?.name !== 'string' || !stored.name.trim()) return [];
                return [{ id, name: stored.name, settings: parseSettings(stored.settings) }];
            } catch {
                return [];
            }
        });
        return presets.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));
    } catch {
        return [];
    }
}

export function saveThemePreset(name: string, settings: Settings): boolean {
    const normalized = normalizeName(name);
    const id = SAVED_PRESET_KEY_PREFIX + normalized;
    const storage = window.localStorage;
    if (storage.getItem(id) !== null || themePresets.some(preset => normalizeName(preset.name) === normalized)) {
        return false;
    }
    storage.setItem(id, JSON.stringify({ name: name.trim(), settings }));
    return true;
}

export function matchesSavedTheme(saved: Settings, current: Settings): boolean {
    const { colors: savedColors, ...savedAppearance } = saved;
    const { colors: currentColors, ...currentAppearance } = current;
    return JSON.stringify(savedAppearance) === JSON.stringify(currentAppearance)
        && (['light', 'dark'] as const).every(mode => roleKeys.every(role => savedColors[mode][role] === currentColors[mode][role]));
}
