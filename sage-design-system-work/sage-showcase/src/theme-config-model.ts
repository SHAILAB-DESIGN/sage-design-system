import type { CSSProperties } from 'react';
import { theme as antdTheme, type ThemeConfig } from 'antd';
import tokensJson from '../design/sage-design-tokens.light-dark.json';

export type Mode = 'light' | 'dark';
export type Density = 'compact' | 'standard' | 'comfortable';
type JsonObject = Record<string, unknown>;
type TokenLeaf = { $type?: string; $value: unknown };

const flattened: Record<string, TokenLeaf> = {};

function walk(value: unknown, path: string[]): void {
    if (!value || typeof value !== 'object') return;
    const record = value as JsonObject;
    if ('$value' in record) {
        flattened[path.join('.')] = record as unknown as TokenLeaf;
        return;
    }
    Object.entries(record).forEach(([key, child]) => {
        if (!key.startsWith('$')) walk(child, [...path, key]);
    });
}

(['light', 'dark'] as const).forEach(mode => walk(tokensJson[mode], [mode]));

function resolveReference(key: string, seen: string[] = []): unknown {
    if (seen.includes(key) || !flattened[key]) throw new Error(`Invalid Token reference: ${key}`);
    const value = flattened[key].$value;
    return typeof value === 'string' && value.startsWith('{')
        ? resolveReference(value.slice(1, -1), [...seen, key])
        : value;
}

function colorValue(value: unknown): string {
    if (!value || typeof value !== 'object') return String(value);
    const color = value as { components: number[]; alpha: number };
    const rgb = color.components.map(component => Math.round(component * 255));
    return color.alpha === 1
        ? `#${rgb.map(component => component.toString(16).padStart(2, '0')).join('')}`
        : `rgba(${rgb.join(', ')}, ${Number(color.alpha.toFixed(3))})`;
}

export const resolvedTokens = Object.fromEntries((['light', 'dark'] as const).map(mode => {
    const values: Record<string, string | number> = {};
    Object.entries(flattened).forEach(([key, token]) => {
        const [tokenMode, ...parts] = key.split('.');
        if (tokenMode !== mode) return;
        const value = resolveReference(key);
        values[parts.map(decodeURIComponent).join('/')] = token.$type === 'color' ? colorValue(value) : value as string | number;
    });
    return [mode, values];
})) as Record<Mode, Record<string, string | number>>;

export interface RoleRule {
    label: string;
    group: string;
    source: string;
    description: string;
    targets: string[];
}

const rule = (label: string, group: string, source: string, description: string, targets: string[]): RoleRule => ({
    label, group, source, description, targets,
});

export const roleRules = {
    primary: rule('主操作背景', '主操作', 'Color Semantic/action/Strong 强调', '主要按钮的默认实底。', ['Button']),
    primaryHover: rule('主操作悬浮', '主操作', 'Color Semantic/action/Default 默认', '鼠标悬浮在主要按钮时的背景。', ['Button hover']),
    primaryActive: rule('主操作按下', '主操作', 'Color Semantic/action/Strong 强调', '按住主要按钮时的背景。', ['Button active']),
    primaryText: rule('主操作文字', '主操作', 'Color Semantic/action/Invert 反色', '主要按钮实底上的文字与图标。', ['Button text']),
    link: rule('链接默认', '链接', 'Color Semantic/brand/blue-6 常规', '链接文字与文字链接按钮。', ['Link']),
    linkHover: rule('链接悬浮', '链接', 'Color Semantic/brand/blue-5 悬浮', '链接悬浮色。', ['Link hover']),
    linkActive: rule('链接按下', '链接', 'Color Semantic/brand/blue-7 加重', '链接按下色。', ['Link active']),
    selection: rule('选中背景', '选中', 'Color Semantic/surface/Focus 强调', '导航、列表与选项的选中背景。', ['Menu', 'Select', 'Table']),
    selectionHover: rule('选中项悬浮', '选中', 'Color Semantic/surface/Deep 加深', '已选中项目再次悬浮的背景。', ['Table', 'Select']),
    selectionText: rule('选中文字 / 实底', '选中', 'Color Semantic/action/Strong 强调', '选中项文字及勾选控件的实底。', ['Menu', 'Checkbox', 'Radio', 'Switch']),
    selectionBorder: rule('选中边框', '选中', 'Color Semantic/line/Deep 加深', '选中项边界。', ['Pagination', 'Radio']),
    selectionSolidText: rule('选中实底文字', '选中', 'Color Semantic/text/Invert 反色', '实底选中控件的反色文字。', ['Checkbox', 'DatePicker']),
    textSelection: rule('文字选区', '选中', 'Color Semantic/brand/blue-2 极弱', '鼠标选择文字时的底色。', ['::selection']),
    inputBorder: rule('输入默认边框', '输入与焦点', 'Color Semantic/line/Deep 加深', '输入框未激活时的边框。', ['Input', 'Select']),
    inputHover: rule('输入悬浮边框', '输入与焦点', 'Color Semantic/line/Active 激活', '悬浮输入控件的边界。', ['Input hover']),
    inputActive: rule('输入激活边框', '输入与焦点', 'Color Semantic/line/Active 激活', '输入焦点边框。', ['Input active']),
    ring: rule('键盘焦点环', '输入与焦点', 'Color Semantic/brand/blue-6 常规', 'Tab 聚焦时的提示轮廓。', ['focus-visible']),
    canvas: rule('页面背景', '表面与边框', 'Color Semantic/surface/Background 大面积填充', '最底层画布和侧栏。', ['Layout']),
    surface: rule('内容表面', '表面与边框', 'Color Semantic/surface/White 纯白', '卡片、内容区和输入框表面。', ['Card', 'Input']),
    elevated: rule('浮层表面', '表面与边框', 'Color Semantic/surface/White 纯白', '弹窗、抽屉、下拉和消息表面。', ['Popover', 'Modal']),
    fill: rule('弱化填充', '表面与边框', 'Color Semantic/surface/Fill 小面积填充', '弱背景与控件衬底。', ['Muted surface']),
    hover: rule('交互悬浮', '表面与边框', 'Color Semantic/surface/Focus 强调', '未选中项目的悬浮背景。', ['Menu', 'Table']),
    active: rule('交互按下', '表面与边框', 'Color Semantic/surface/Deep 加深', '普通交互元素按下的背景。', ['Control active']),
    border: rule('容器边框', '表面与边框', 'Color Semantic/line/Default 默认', '卡片、列表和面板的边界。', ['Card', 'Table']),
    separator: rule('分隔线', '表面与边框', 'Color Semantic/line/Light 分割线', '内容之间的细分隔线。', ['Divider']),
    overlay: rule('遮罩', '表面与边框', 'Color Semantic/surface/Overlay 蒙层', '弹窗和抽屉背后的遮罩。', ['Modal', 'Drawer']),
    disabledBg: rule('禁用背景', '表面与边框', 'Color Semantic/surface/Fill 小面积填充', '禁用控件的底色。', ['Disabled controls']),
    disabledBorder: rule('禁用边框', '表面与边框', 'Color Semantic/line/Default 默认', '禁用控件的边界。', ['Disabled controls']),
    text: rule('主要文字', '文字', 'Color Semantic/text/Strong 强调', '主要正文、标题和图标。', ['Typography']),
    textSecondary: rule('说明文字', '文字', 'Color Semantic/text/Default 默认', '次级正文和说明。', ['Secondary text']),
    textMuted: rule('辅助文字', '文字', 'Color Semantic/text/Mute 次要', '时间与元信息等弱辅助内容。', ['Muted text']),
    placeholder: rule('占位文字', '文字', 'Color Semantic/text/Faint 占位', '输入占位与空缺提示。', ['Placeholder']),
    disabledText: rule('禁用文字', '文字', 'Color Semantic/text/Disabled 置灰', '禁用控件的文字和图标。', ['Disabled controls']),
    success: rule('成功主色', '状态', 'Color Semantic/state/success/default', '成功图标、标签和提示。', ['Success']),
    successBg: rule('成功背景', '状态', 'Color Semantic/state/success/bg', '成功提示的浅背景。', ['Success surface']),
    successBorder: rule('成功边框', '状态', 'Color Semantic/state/success/soft', '成功提示边框。', ['Success border']),
    warning: rule('警告主色', '状态', 'Color Semantic/state/warning/default', '警告图标和表单状态。', ['Warning']),
    warningBg: rule('警告背景', '状态', 'Color Semantic/state/warning/bg', '警告提示的浅背景。', ['Warning surface']),
    warningBorder: rule('警告边框', '状态', 'Color Semantic/state/warning/soft', '警告提示边框。', ['Warning border']),
    error: rule('错误主色', '状态', 'Color Semantic/state/error/default', '错误文字、危险操作和表单状态。', ['Error']),
    errorHover: rule('危险操作悬浮', '状态', 'Color Semantic/state/error/hover', '危险按钮悬浮色。', ['Error hover']),
    errorActive: rule('危险操作按下', '状态', 'Color Semantic/state/error/deep', '危险按钮按下色。', ['Error active']),
    errorBg: rule('错误背景', '状态', 'Color Semantic/state/error/bg', '错误提示的浅背景。', ['Error surface']),
    errorBorder: rule('错误边框', '状态', 'Color Semantic/state/error/soft', '错误输入框和提示边界。', ['Error border']),
    info: rule('信息主色', '状态', 'Color Semantic/brand/blue-6 常规', '信息图标和通知状态。', ['Info']),
    infoBg: rule('信息背景', '状态', 'Color Semantic/brand/blue-1 浅色悬浮', '信息提示的浅背景。', ['Info surface']),
    infoBorder: rule('信息边框', '状态', 'Color Semantic/brand/blue-3 背景', '信息提示边界。', ['Info border']),
} satisfies Record<string, RoleRule>;

export type RoleKey = keyof typeof roleRules;
export type RoleColors = Record<RoleKey, string>;
export const roleKeys = Object.keys(roleRules) as RoleKey[];
export const roleGroups = [...new Set(Object.values(roleRules).map(item => item.group))];

export interface Settings {
    version: 1;
    lightOnly?: boolean;
    colors: Record<Mode, Partial<RoleColors>>;
    sans: string;
    serif: string;
    radius: number;
    density: Density;
    motion: boolean;
    branding?: Record<Mode, { color: string; sync: true }>;
}

export function defaultSettings(): Settings {
    return {
        version: 1,
        colors: { light: {}, dark: {} },
        sans: 'PingFang SC',
        serif: 'Source Han Serif CN',
        radius: 6,
        density: 'standard',
        motion: true,
    };
}

export function defaultRoles(mode: Mode): RoleColors {
    return Object.fromEntries(roleKeys.map(key => [key, String(resolvedTokens[mode][roleRules[key].source])])) as RoleColors;
}

export function effectiveRoles(mode: Mode, settings: Settings): RoleColors {
    return { ...defaultRoles(mode), ...settings.colors[mode] };
}

export function isColor(value: string): boolean {
    if (/^#(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8})$/i.test(value)) return true;
    const match = value.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(0(?:\.\d+)?|1(?:\.0+)?))?\s*\)$/);
    return Boolean(match && match.slice(1, 4).every(component => Number(component) <= 255));
}

export function parseSettings(input: unknown): Settings {
    if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('配置必须是 JSON 对象');
    const source = input as Record<string, unknown>;
    if (source.version !== 1) throw new Error('不支持的主题配置版本');
    const result = defaultSettings();
    if (source.lightOnly !== undefined) {
        if (typeof source.lightOnly !== 'boolean') throw new Error('主题模式配置无效');
        result.lightOnly = source.lightOnly;
    }
    const colors = source.colors as Record<string, unknown>;
    if (!colors || typeof colors !== 'object') throw new Error('缺少亮暗颜色配置');
    (['light', 'dark'] as const).forEach(mode => {
        const values = colors[mode];
        if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error(`缺少 ${mode} 颜色配置`);
        Object.entries(values).forEach(([key, value]) => {
            if (!roleKeys.includes(key as RoleKey) || typeof value !== 'string' || !isColor(value)) {
                throw new Error(`无效的颜色规则：${mode}.${key}`);
            }
            result.colors[mode][key as RoleKey] = value;
        });
    });
    (['sans', 'serif'] as const).forEach(key => {
        const value = source[key];
        if (typeof value !== 'string' || !value.trim() || value.length > 80 || /["'<>;{}\\]/.test(value)) {
            throw new Error('字体名称无效');
        }
        result[key] = value.trim();
    });
    if (typeof source.radius !== 'number' || !Number.isFinite(source.radius) || source.radius < 0 || source.radius > 20) {
        throw new Error('圆角应在 0–20 之间');
    }
    result.radius = source.radius;
    if (!['compact', 'standard', 'comfortable'].includes(String(source.density))) throw new Error('界面密度无效');
    result.density = source.density as Density;
    if (typeof source.motion !== 'boolean') throw new Error('动效配置无效');
    result.motion = source.motion;
    if (source.branding !== undefined) {
        const branding = source.branding as Record<Mode, { color: string; sync: boolean }>;
        if (!branding || typeof branding !== 'object') throw new Error('品牌配置无效');
        (['light', 'dark'] as const).forEach(mode => {
            const value = branding[mode];
            if (!value || !/^#[a-f\d]{6}$/i.test(value.color) || value.sync !== true) throw new Error('品牌配置无效');
        });
        result.branding = {
            light: { color: branding.light.color, sync: true },
            dark: { color: branding.dark.color, sync: true },
        };
    }
    return result;
}

export function mixColor(a: string, b: string, amount: number): string {
    const rgb = (hex: string): number[] => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16));
    const ca = rgb(a);
    const cb = rgb(b);
    return `#${ca.map((value, index) => Math.round(value + (cb[index] - value) * amount).toString(16).padStart(2, '0')).join('')}`;
}

export function applyBrand(settings: Settings, mode: Mode, color: string): Settings {
    if (!/^#[a-f\d]{6}$/i.test(color)) return settings;
    const currentLight = settings.branding?.light.color ?? defaultRoles('light').link;
    const currentDark = settings.branding?.dark.color ?? defaultRoles('dark').link;
    const dark = mode === 'dark';
    const main = dark ? mixColor(color, '#ffffff', 0.38) : color;
    const target = dark ? '#101010' : '#ffffff';
    const linked: Partial<RoleColors> = {
        link: main,
        linkHover: mixColor(main, dark ? '#ffffff' : '#101010', 0.12),
        linkActive: mixColor(main, dark ? '#ffffff' : '#101010', 0.25),
        ring: main,
        textSelection: mixColor(color, target, 0.7),
        info: main,
        infoBg: mixColor(color, target, dark ? 0.77 : 0.94),
        infoBorder: mixColor(color, target, 0.6),
    };
    return {
        ...settings,
        branding: {
            light: { color: currentLight, sync: true },
            dark: { color: currentDark, sync: true },
            [mode]: { color, sync: true },
        },
        colors: { ...settings.colors, [mode]: { ...settings.colors[mode], ...linked } },
    };
}

interface Palette {
    canvas: string; surface: string; elevated: string; text: string; secondary: string; muted: string;
    border: string; fill: string; selection: string; primary: string; accent: string;
}

export interface ThemePreset {
    neutral?: boolean;
    id: string;
    name: string;
    english: string;
    description: string;
    radius: number;
    density: Density;
    colors: { light: RoleColors; dark?: RoleColors };
}

function compose(palette: Palette): RoleColors {
    const base = defaultRoles('light');
    const statusBg = (color: string): string => mixColor(palette.surface, color, 0.07);
    const statusBorder = (color: string): string => mixColor(palette.surface, color, 0.3);
    return {
        ...base,
        canvas: palette.canvas, surface: palette.surface, elevated: palette.elevated, fill: palette.fill,
        hover: mixColor(palette.selection, palette.text, 0.05), active: mixColor(palette.selection, palette.text, 0.09),
        text: palette.text, textSecondary: palette.secondary, textMuted: palette.muted, placeholder: palette.muted,
        disabledText: mixColor(palette.surface, palette.text, 0.3), border: palette.border,
        separator: mixColor(palette.surface, palette.border, 0.65),
        inputBorder: mixColor(palette.border, palette.text, 0.2), inputHover: palette.muted, inputActive: palette.secondary,
        overlay: 'rgba(20, 20, 20, 0.28)', disabledBg: palette.fill, disabledBorder: palette.border,
        primary: palette.primary, primaryHover: mixColor(palette.primary, palette.surface, 0.13),
        primaryActive: mixColor(palette.primary, '#000000', 0.12), primaryText: palette.surface,
        selection: palette.selection, selectionHover: mixColor(palette.selection, palette.text, 0.09),
        selectionText: palette.primary, selectionSolidText: palette.surface,
        selectionBorder: mixColor(palette.border, palette.text, 0.2), link: palette.accent,
        linkHover: mixColor(palette.accent, '#000000', 0.12), linkActive: mixColor(palette.accent, '#000000', 0.24),
        ring: palette.accent, textSelection: mixColor(palette.surface, palette.accent, 0.2), info: palette.accent,
        infoBg: statusBg(palette.accent), infoBorder: statusBorder(palette.accent),
        successBg: statusBg(base.success), successBorder: statusBorder(base.success),
        warningBg: statusBg(base.warning), warningBorder: statusBorder(base.warning),
        errorBg: statusBg(base.error), errorBorder: statusBorder(base.error),
    };
}

function preset(id: string, name: string, english: string, description: string, radius: number, density: Density, light: Palette): ThemePreset {
    return { id, name, english, description, radius, density, colors: { light: compose(light) } };
}

export const themePresets: ThemePreset[] = [
    { id: 'default', name: 'Sage Inkstone', english: 'Original', description: '暖白与墨色，克制的科研工作台。', radius: 6, density: 'standard', colors: { light: defaultRoles('light'), dark: defaultRoles('dark') } },
    { ...preset('chalk', '清白', 'Chalk', '白底、炭灰文字，轻边界，清爽直接。', 6, 'standard', { canvas: '#fafafa', surface: '#ffffff', elevated: '#ffffff', text: '#202020', secondary: '#565656', muted: '#787878', border: '#e6e6e6', fill: '#f5f5f5', selection: '#ededed', primary: '#2a2a2a', accent: '#365e89' }), neutral: true },
    { ...preset('mist', '雾银', 'Mist', '微冷浅灰，层次柔和，适合长时间工作。', 6, 'standard', { canvas: '#f3f4f5', surface: '#fcfcfd', elevated: '#ffffff', text: '#292c30', secondary: '#5b6066', muted: '#797f86', border: '#dfe2e5', fill: '#f0f1f3', selection: '#e7e9ec', primary: '#34383d', accent: '#466582' }), neutral: true },
    { ...preset('linen', '亚麻', 'Linen', '近白的暖灰，轻微纸感，不偏黄。', 6, 'standard', { canvas: '#f6f5f2', surface: '#fdfcf9', elevated: '#fffefc', text: '#302f2c', secondary: '#605e58', muted: '#7e7b73', border: '#e4e1da', fill: '#f2f0eb', selection: '#eae7e0', primary: '#3c3a35', accent: '#52677e' }), neutral: true },
    { ...preset('stone', '岩灰', 'Stone', '柔灰画布、清晰白卡片，紧凑而安静。', 6, 'compact', { canvas: '#eeefed', surface: '#fafbf9', elevated: '#ffffff', text: '#30322f', secondary: '#60635e', muted: '#7b7f78', border: '#daddd7', fill: '#eff1ed', selection: '#e2e5de', primary: '#3b3e38', accent: '#4c657e' }), neutral: true },
    preset('paper', '纸笺', 'Paper', '奶油纸面、棕墨与陶土色，留白更舒展。', 6, 'comfortable', { canvas: '#f3ecdf', surface: '#fffbf2', elevated: '#fffdf7', text: '#332b24', secondary: '#62554a', muted: '#827365', border: '#ded3c1', fill: '#f5eee2', selection: '#ebe1d1', primary: '#42362c', accent: '#985334' }),
    preset('graphite', '石墨', 'Graphite', '纯净灰阶、利落直角，专注高密度工作。', 0, 'compact', { canvas: '#f1f2f3', surface: '#ffffff', elevated: '#ffffff', text: '#191b1f', secondary: '#4b5058', muted: '#727883', border: '#d6d8dc', fill: '#f1f2f4', selection: '#e4e6e9', primary: '#25282d', accent: '#345b91' }),
    preset('tundra', '苔原', 'Tundra', '雾绿表面、深灰绿控件，柔和且安静。', 12, 'standard', { canvas: '#eaf0e8', surface: '#f8fbf5', elevated: '#ffffff', text: '#27372d', secondary: '#536359', muted: '#738174', border: '#cfdccc', fill: '#edf3e9', selection: '#dee8d9', primary: '#35493c', accent: '#32694f' }),
    preset('tide', '潮汐', 'Tide', '冷灰蓝画布、清晰边界，理性的工具感。', 6, 'compact', { canvas: '#eaf0f5', surface: '#f8fbff', elevated: '#ffffff', text: '#243443', secondary: '#4e6477', muted: '#6b8294', border: '#cbd8e2', fill: '#edf3f8', selection: '#dce7ef', primary: '#30485b', accent: '#1c678c' }),
    preset('dusk', '暮紫', 'Dusk', '紫灰与柔雾色，大圆角、舒展的节奏。', 12, 'comfortable', { canvas: '#eeeaf4', surface: '#fcf9ff', elevated: '#ffffff', text: '#352d43', secondary: '#665a77', muted: '#847592', border: '#dbd1e7', fill: '#f1ecf6', selection: '#e5dced', primary: '#4a3d59', accent: '#77529a' }),
];

export function applyThemePreset(settings: Settings, id: string): Settings {
    const selected = themePresets.find(item => item.id === id);
    if (!selected) return settings;
    const next: Settings = {
        ...settings,
        radius: selected.radius,
        density: selected.density,
        colors: selected.id === 'default' ? { light: {}, dark: {} } : { light: { ...selected.colors.light }, dark: {} },
    };
    if (selected.id === 'default') {
        delete next.branding;
        delete next.lightOnly;
    } else {
        next.lightOnly = true;
        next.branding = {
            light: { color: selected.colors.light.link, sync: true },
            dark: { color: defaultRoles('dark').link, sync: true },
        };
    }
    return next;
}

export function activeThemePreset(settings: Settings): ThemePreset | undefined {
    const light = effectiveRoles('light', settings);
    const dark = effectiveRoles('dark', settings);
    return themePresets.find(item => (
        item.radius === settings.radius
        && item.density === settings.density
        && (item.id === 'default' ? !settings.lightOnly : settings.lightOnly === true)
        && roleKeys.every(key => item.colors.light[key] === light[key])
        && (!item.colors.dark || roleKeys.every(key => item.colors.dark?.[key] === dark[key]))
    ));
}

export function effectiveMode(requested: Mode, settings: Settings): Mode {
    return settings.lightOnly ? 'light' : requested;
}

export function densityMetrics(density: Density): { gap: number; height: number } {
    return {
        gap: density === 'compact' ? 12 : density === 'comfortable' ? 20 : 16,
        height: density === 'compact' ? 28 : density === 'comfortable' ? 40 : 32,
    };
}

function previewFontFamily(family: string, serif = false): string {
    return `"${family}", ${serif ? '"Noto Serif SC", "Songti SC", serif' : '"Noto Sans SC", "Microsoft YaHei", sans-serif'}`;
}

export function brandPalette(color: string): string[] {
    return [0.89, 0.73, 0.54, 0.28, 0, -0.12, -0.38].map(amount => (
        mixColor(color, amount >= 0 ? '#ffffff' : '#101010', Math.abs(amount))
    ));
}

export function themePreviewValues(settings: Settings, mode: Mode): Record<string, string> {
    const roles = effectiveRoles(mode, settings);
    const { gap, height } = densityMetrics(settings.density);
    const values: Record<string, string> = {
        background: roles.canvas,
        foreground: roles.text,
        'foreground-hover': roles.text,
        card: roles.surface,
        'card-foreground': roles.text,
        popover: roles.elevated,
        'popover-foreground': roles.text,
        muted: roles.fill,
        'muted-foreground': roles.textMuted,
        'text-secondary': roles.textSecondary,
        placeholder: roles.placeholder,
        primary: roles.primary,
        'primary-foreground': roles.primaryText,
        'primary-hover': roles.primaryHover,
        secondary: roles.surface,
        'secondary-foreground': roles.text,
        accent: roles.selection,
        'accent-foreground': roles.selectionText,
        'accent-active': roles.active,
        border: roles.border,
        'border-strong': roles.inputBorder,
        separator: roles.separator,
        input: roles.inputBorder,
        ring: roles.ring,
        link: roles.link,
        'link-hover': roles.linkHover,
        'link-active': roles.linkActive,
        selection: roles.selection,
        'selection-foreground': roles.selectionText,
        'selection-border': roles.selectionBorder,
        'text-selection': roles.textSelection,
        sidebar: roles.canvas,
        'sidebar-foreground': roles.text,
        'sidebar-accent': roles.selection,
        'sidebar-accent-foreground': roles.selectionText,
        overlay: roles.overlay,
        'disabled-foreground': roles.disabledText,
        'disabled-background': roles.disabledBg,
        'disabled-border': roles.disabledBorder,
        error: roles.error,
        'error-active': roles.errorActive,
        'error-surface': roles.errorBg,
        'error-border': roles.errorBorder,
        'status-success-foreground': roles.success,
        'status-success-surface': roles.successBg,
        'status-success-border': roles.successBorder,
        'status-warning-foreground': roles.warning,
        'status-warning-surface': roles.warningBg,
        'status-warning-border': roles.warningBorder,
        'status-info-foreground': roles.info,
        'status-info-surface': roles.infoBg,
        'status-info-border': roles.infoBorder,
        'font-sans': previewFontFamily(settings.sans),
        'font-serif': previewFontFamily(settings.serif, true),
        'radius-xs': `${Math.max(0, settings.radius - 4)}px`,
        'radius-sm': `${Math.max(0, settings.radius - 2)}px`,
        'radius-md': `${settings.radius}px`,
        'radius-lg': `${settings.radius + 2}px`,
        'radius-xl': `${settings.radius + 6}px`,
        'radius-2xl': `${settings.radius + 10}px`,
        'radius-3xl': `${settings.radius + 14}px`,
        'control-height-small': `${Math.max(20, height - 8)}px`,
        'control-height-medium': `${height}px`,
        'control-height-large': `${height + 4}px`,
        'control-height-extralarge': `${height + 8}px`,
        'preview-density-gap': `${gap}px`,
    };
    if (!settings.motion) {
        values['duration-fast'] = '0ms';
        values['duration-normal'] = '0ms';
        values['duration-slow'] = '0ms';
        values['duration-spin'] = '0ms';
    }
    return values;
}

export function themePreviewStyle(settings: Settings, mode: Mode): CSSProperties {
    return Object.fromEntries(
        Object.entries(themePreviewValues(settings, mode)).map(([name, value]) => [`--${name}`, value]),
    ) as CSSProperties;
}

/** Inkstone 的 Table、Progress、Pagination 等真实组件由 AntD 驱动，需要在预览作用域同步语义角色。 */
export function themePreviewAntd(settings: Settings, mode: Mode): ThemeConfig {
    const roles = effectiveRoles(mode, settings);
    const { gap, height } = densityMetrics(settings.density);
    const baseAlgorithm = mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm;
    const globalToken: NonNullable<ThemeConfig['token']> = {
        colorPrimary: roles.primary,
        colorPrimaryHover: roles.primaryHover,
        colorPrimaryActive: roles.primaryActive,
        colorPrimaryBg: roles.selection,
        colorPrimaryBgHover: roles.selectionHover,
        colorPrimaryBorder: roles.selectionBorder,
        colorPrimaryText: roles.selectionText,
        colorTextLightSolid: roles.primaryText,
        colorBgSolid: roles.primary,
        colorBgSolidHover: roles.primaryHover,
        colorBgSolidActive: roles.primaryActive,
        colorLink: roles.link,
        colorLinkHover: roles.linkHover,
        colorLinkActive: roles.linkActive,
        colorText: roles.text,
        colorTextHeading: roles.text,
        colorTextSecondary: roles.textSecondary,
        colorTextTertiary: roles.textMuted,
        colorTextQuaternary: roles.placeholder,
        colorTextPlaceholder: roles.placeholder,
        colorTextDisabled: roles.disabledText,
        colorBgLayout: roles.canvas,
        colorBgContainer: roles.surface,
        colorBgElevated: roles.elevated,
        colorBgMask: roles.overlay,
        colorBgContainerDisabled: roles.disabledBg,
        colorFill: roles.active,
        colorFillSecondary: roles.fill,
        colorFillTertiary: roles.hover,
        colorFillQuaternary: roles.canvas,
        colorBgTextHover: roles.hover,
        colorBgTextActive: roles.active,
        colorBorder: roles.inputBorder,
        colorBorderSecondary: roles.border,
        colorSplit: roles.separator,
        controlItemBgHover: roles.hover,
        controlItemBgActive: roles.selection,
        controlItemBgActiveHover: roles.selectionHover,
        controlOutline: roles.ring,
        controlOutlineWidth: 2,
        colorIcon: roles.textMuted,
        colorIconHover: roles.text,
        colorSuccess: roles.success,
        colorSuccessText: roles.success,
        colorSuccessBg: roles.successBg,
        colorSuccessBorder: roles.successBorder,
        colorWarning: roles.warning,
        colorWarningText: roles.warning,
        colorWarningBg: roles.warningBg,
        colorWarningBorder: roles.warningBorder,
        colorError: roles.error,
        colorErrorText: roles.error,
        colorErrorHover: roles.errorHover,
        colorErrorActive: roles.errorActive,
        colorErrorBg: roles.errorBg,
        colorErrorBorder: roles.errorBorder,
        colorInfo: roles.info,
        colorInfoText: roles.info,
        colorInfoBg: roles.infoBg,
        colorInfoBorder: roles.infoBorder,
        fontFamily: previewFontFamily(settings.sans),
        borderRadius: settings.radius,
        borderRadiusSM: Math.max(0, settings.radius - 2),
        borderRadiusLG: settings.radius === 0 ? 0 : settings.radius + 6,
        controlHeight: height,
        controlHeightSM: Math.max(20, height - 8),
        controlHeightLG: height + 4,
        padding: gap,
        paddingSM: Math.max(4, gap - 4),
        paddingLG: gap + 8,
        margin: gap,
        marginSM: Math.max(4, gap - 4),
        marginLG: gap + 8,
        motion: settings.motion,
    };
    const selected = {
        colorPrimary: roles.selectionText,
        colorPrimaryHover: roles.primaryHover,
        colorPrimaryActive: roles.primaryActive,
        colorTextLightSolid: roles.selectionSolidText,
        colorPrimaryBg: roles.selection,
        colorPrimaryBgHover: roles.selectionHover,
        colorPrimaryBorder: roles.selectionBorder,
    };
    const input = {
        hoverBorderColor: roles.inputHover,
        activeBorderColor: roles.inputActive,
        activeShadow: `0 0 0 2px color-mix(in srgb, ${roles.ring} 18%, transparent)`,
    };
    return {
        cssVar: { key: 'sage-theme-config-preview' },
        algorithm: (seed, map) => ({ ...baseAlgorithm(seed, map), ...globalToken }),
        token: globalToken,
        components: {
            Button: {
                colorPrimary: roles.primary,
                colorPrimaryHover: roles.primaryHover,
                colorPrimaryActive: roles.primaryActive,
                borderRadius: settings.radius,
                borderRadiusSM: Math.max(0, settings.radius - 2),
                borderRadiusLG: settings.radius + 2,
                primaryColor: roles.primaryText,
                defaultBg: roles.surface,
                defaultColor: roles.text,
                defaultBorderColor: roles.inputBorder,
                defaultHoverColor: roles.primaryHover,
                defaultHoverBorderColor: roles.inputHover,
                defaultActiveColor: roles.primaryActive,
                defaultActiveBorderColor: roles.inputActive,
                borderColorDisabled: roles.disabledBorder,
            },
            Input: input,
            Select: { ...input, ...selected, optionSelectedBg: roles.selection, optionSelectedColor: roles.selectionText, optionActiveBg: roles.selectionHover, selectorBg: roles.surface },
            Checkbox: selected,
            Radio: selected,
            Switch: { ...selected, handleBg: roles.selectionSolidText },
            Slider: selected,
            Progress: { ...selected, defaultColor: roles.primary, remainingColor: roles.fill },
            Pagination: { ...selected, itemActiveBg: roles.selection, itemActiveColor: roles.selectionText },
            Table: { rowSelectedBg: roles.selection, rowSelectedHoverBg: roles.selectionHover, rowHoverBg: roles.hover, headerBg: roles.fill, headerColor: roles.text, cellPaddingBlock: gap, cellPaddingBlockMD: Math.max(4, gap - 4), cellPaddingBlockSM: Math.max(4, gap - 8) },
        },
    };
}
