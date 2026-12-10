export type FindingSeverity = 'error' | 'warning';

export interface HtmlFinding {
    id: string;
    severity: FindingSeverity;
    code: string;
    component: string;
    module: string;
    message: string;
    recommendation: string;
    occurrences: number;
    targets: string[];
}

export interface HtmlReport {
    elementsScanned: number;
    errors: number;
    warnings: number;
    findings: HtmlFinding[];
}

type RawFinding = Omit<HtmlFinding, 'id' | 'occurrences' | 'targets'> & { target: string };

const IMPORTANT_FLAG = ['!', 'important'].join('');
const DIMENSION_PROPERTIES = new Set([
    'width', 'min-width', 'max-width', 'height', 'min-height', 'max-height',
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'gap', 'row-gap', 'column-gap', 'border-radius', 'font-size', 'line-height',
]);
const COLOR_PROPERTIES = new Set([
    'color', 'background', 'background-color', 'border', 'border-color',
    'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color',
    'outline-color', 'box-shadow', 'fill', 'stroke',
]);

function selectorFor(element: Element): string {
    const testId = element.getAttribute('data-testid');
    if (testId) return `[data-testid="${testId}"]`;
    if (element.id) return `#${CSS.escape(element.id)}`;
    const tag = element.tagName.toLowerCase();
    const classes = [...element.classList].slice(0, 2).map(name => `.${CSS.escape(name)}`).join('');
    const base = `${tag}${classes}`;
    const siblings = element.parentElement
        ? [...element.parentElement.children].filter(item => item.tagName === element.tagName)
        : [];
    const index = siblings.indexOf(element);
    return siblings.length > 1 && index >= 0 ? `${base}:nth-of-type(${index + 1})` : base;
}

function moduleFor(element: Element): string {
    const container = element.closest('[data-module], [data-section], section, article, aside, nav, form, main, header, footer');
    if (!container) return '页面根节点';
    const explicit = container.getAttribute('data-module')
        ?? container.getAttribute('data-section')
        ?? container.getAttribute('aria-label');
    if (explicit?.trim()) return explicit.trim();
    const heading = container.querySelector('h1, h2, h3, h4')?.textContent?.trim();
    if (heading) return heading.slice(0, 60);
    if (container.id) return `${container.tagName.toLowerCase()}#${container.id}`;
    const className = [...container.classList][0];
    return className ? `${container.tagName.toLowerCase()}.${className}` : container.tagName.toLowerCase();
}

function componentFor(element: Element): string {
    const explicit = element.closest('[data-component]')?.getAttribute('data-component');
    if (explicit?.trim()) return explicit.trim();
    const tag = element.tagName.toLowerCase();
    if (tag === 'button') return 'Button';
    if (tag === 'select') return 'Select';
    if (tag === 'textarea') return 'TextArea';
    if (tag === 'dialog') return 'Modal';
    if (tag === 'input') {
        const type = element.getAttribute('type')?.toLowerCase();
        if (type === 'search') return 'SearchInput';
        if (type === 'checkbox') return 'Checkbox';
        if (type === 'radio') return 'Radio';
        return 'Input';
    }
    if (tag === 'svg') return '图标 Icon';
    if (tag === 'img') return '图片 Image';
    if (tag === 'a') return '链接 Link';
    const control = element.closest('button, input, select, textarea, a');
    return control && control !== element ? componentFor(control) : '文字与样式';
}

const ANTD_CONTROL_CLASSES = [
    'ant-btn',
    'ant-input',
    'ant-select',
    'ant-select-selector',
    'ant-input-affix-wrapper',
    'ant-checkbox',
    'ant-radio',
    'ant-modal',
    'ant-picker',
    'ant-upload',
    'ant-switch',
    'ant-slider',
    'ant-input-number',
    'ant-mentions',
];
const ANTD_CONTROL_ANCESTOR_SELECTOR = [
    '.ant-input-affix-wrapper',
    '.ant-select',
    '.ant-checkbox',
    '.ant-radio',
    '.ant-picker',
    '.ant-upload',
    '.ant-input-number',
    '.ant-mentions',
].join(',');

function hasInkstoneEvidence(element: Element): boolean {
    // 新版复合组件在根节点提供稳定标记，内部原生控件继承该证据；
    // 旧版 antd 控件既可能在原生节点上，也可能包在它的外层。
    return Boolean(element.closest('[data-inkstone-component]'))
        || ANTD_CONTROL_CLASSES.some(className => element.classList.contains(className))
        || Boolean(element.closest(ANTD_CONTROL_ANCESTOR_SELECTOR));
}

function hasAccessibleName(element: Element, doc: Document): boolean {
    if (element.getAttribute('aria-label')?.trim() || element.getAttribute('aria-labelledby')?.trim()) return true;
    if (element.getAttribute('title')?.trim() || element.textContent?.trim()) return true;
    if (element.querySelector('img[alt]:not([alt=""])')) return true;
    if (element instanceof HTMLInputElement && element.labels?.length) return true;
    const id = element.getAttribute('id');
    return Boolean(id && doc.querySelector(`label[for="${CSS.escape(id)}"]`)?.textContent?.trim());
}

function fontSizeFinding(element: Element, property: string, value: string): Omit<RawFinding, 'target'> | null {
    const normalized = value.trim().toLowerCase();
    if (property !== 'font-size') return null;
    if (/var\(\s*--font-size-2xs\b/.test(normalized)) {
        return {
            severity: 'error', code: 'font-size-too-small', component: componentFor(element), module: moduleFor(element),
            message: '使用 10px 的 2xs 字号 Token，低于普通业务文字下限。',
            recommendation: '正文和主要操作使用默认 14px；组件内部例外需有明确依据。',
        };
    }
    if (/var\(\s*--font-size-(?:xs|sm)\b/.test(normalized)) {
        return {
            severity: 'warning', code: 'small-font-review', component: componentFor(element), module: moduleFor(element),
            message: '使用 12–13px 辅助字号，需要确认仅用于必要辅助信息。',
            recommendation: '正文、主要操作和标题副标题使用默认 14px。',
        };
    }
    const match = normalized.match(/^(-?\d*\.?\d+)(px|rem)\b/);
    if (!match) return null;
    const pixels = Number(match[1]) * (match[2] === 'rem' ? 16 : 1);
    if (pixels < 12) {
        return {
            severity: 'error', code: 'font-size-too-small', component: componentFor(element), module: moduleFor(element),
            message: `固定字号约 ${pixels}px，小于 12px 下限。`,
            recommendation: '改用默认 14px，或记录获批的组件级例外。',
        };
    }
    if (pixels < 14) {
        return {
            severity: 'warning', code: 'small-font-review', component: componentFor(element), module: moduleFor(element),
            message: `固定字号 ${pixels}px，仅适合必要辅助信息。`,
            recommendation: '常规文字、主要操作和标题副标题使用默认 14px。',
        };
    }
    return null;
}

function declarationFinding(element: Element, property: string, value: string): Omit<RawFinding, 'target'> | null {
    const typography = fontSizeFinding(element, property, value);
    if (typography) return typography;
    if (COLOR_PROPERTIES.has(property) && /#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\(/i.test(value) && !/var\(/.test(value)) {
        return {
            severity: 'warning', code: 'raw-color', component: componentFor(element), module: moduleFor(element),
            message: `${property} 使用固定色值 ${value.trim()}，未通过语义 Token 表达。`,
            recommendation: '按页面、文字、边框或状态用途改用语义颜色 Token。',
        };
    }
    if (DIMENSION_PROPERTIES.has(property) && /-?\d*\.?\d+(?:px|rem)\b/i.test(value) && !/var\(/.test(value)) {
        return {
            severity: 'warning', code: 'raw-dimension', component: componentFor(element), module: moduleFor(element),
            message: `${property} 使用固定尺寸 ${value.trim()}，需要核对设计 Token。`,
            recommendation: '优先使用组件 Variant 或现有字号、间距、圆角和尺寸 Token。',
        };
    }
    if (value.toLowerCase().includes(IMPORTANT_FLAG)) {
        return {
            severity: 'warning', code: 'important', component: componentFor(element), module: moduleFor(element),
            message: `${property} 使用 ${IMPORTANT_FLAG}，可能覆盖组件统一状态。`,
            recommendation: '移除强制覆盖，改用组件公开 Props、Variant 或语义 Token。',
        };
    }
    return null;
}

function aggregate(raw: RawFinding[], elementsScanned: number): HtmlReport {
    const grouped = new Map<string, HtmlFinding>();
    for (const finding of raw) {
        const key = [finding.severity, finding.code, finding.module, finding.component, finding.message].join('|');
        const current = grouped.get(key);
        if (current) {
            current.occurrences += 1;
            if (current.targets.length < 3 && !current.targets.includes(finding.target)) current.targets.push(finding.target);
        } else {
            const { target, ...rest } = finding;
            grouped.set(key, { ...rest, id: key, occurrences: 1, targets: [target] });
        }
    }
    const findings = [...grouped.values()].sort((a, b) => {
        if (a.severity !== b.severity) return a.severity === 'error' ? -1 : 1;
        return a.module.localeCompare(b.module, 'zh-CN') || a.component.localeCompare(b.component, 'zh-CN');
    });
    return {
        elementsScanned,
        errors: findings.filter(item => item.severity === 'error').reduce((sum, item) => sum + item.occurrences, 0),
        warnings: findings.filter(item => item.severity === 'warning').reduce((sum, item) => sum + item.occurrences, 0),
        findings,
    };
}

/** 在浏览器内解析静态 HTML；DOMParser 不执行其中的脚本或提交表单。 */
export function analyzeHtml(html: string): HtmlReport {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (doc.querySelector('parsererror')) throw new Error('HTML 无法解析，请检查文件是否完整。');
    const raw: RawFinding[] = [];
    const add = (element: Element, finding: Omit<RawFinding, 'target'>): void => {
        raw.push({ ...finding, target: selectorFor(element) });
    };

    const controls = doc.querySelectorAll('button, input, select, textarea, dialog');
    controls.forEach(element => {
        const tag = element.tagName.toLowerCase();
        if (tag === 'input' && ['hidden', 'submit', 'reset', 'button'].includes(element.getAttribute('type') ?? '')) return;
        if (!hasInkstoneEvidence(element)) {
            add(element, {
                severity: 'error', code: 'native-control', component: componentFor(element), module: moduleFor(element),
                message: `原生 ${tag} 缺少 Inkstone 组件标记，可能替代了真实组件。`,
                recommendation: `在源码中改用 @inkstone/ui 的 ${componentFor(element)}；若这是组件渲染后的 DOM，请提供组件证据并人工复核。`,
            });
        }
        if ((tag === 'button' || (tag === 'a' && element.getAttribute('role') === 'button')) && !hasAccessibleName(element, doc)) {
            add(element, {
                severity: 'error', code: 'missing-accessible-name', component: componentFor(element), module: moduleFor(element),
                message: '按钮没有可访问名称，仅图标或空内容无法被辅助技术识别。',
                recommendation: '添加明确的 aria-label，或提供可见文字。',
            });
        }
        if (['input', 'select', 'textarea'].includes(tag) && !hasAccessibleName(element, doc)) {
            add(element, {
                severity: 'warning', code: 'missing-form-label', component: componentFor(element), module: moduleFor(element),
                message: '表单控件没有关联标签或可访问名称，placeholder 不能替代标签。',
                recommendation: '使用可见 label、FormField 或 aria-label 建立关联。',
            });
        }
    });

    doc.querySelectorAll('svg').forEach(element => {
        const isLibraryIcon = element.classList.contains('lucide')
            || element.classList.contains('anticon')
            || element.closest('[data-inkstone-icon]')
            || element.querySelector('[data-part="mark"]');
        if (!isLibraryIcon) {
            add(element, {
                severity: 'error', code: 'inline-svg', component: '图标 Icon', module: moduleFor(element),
                message: '发现未标记来源的业务内联 SVG。',
                recommendation: '通用图标改用 @inkstone/icons；品牌或领域图形需登记为例外资源。',
            });
        }
    });
    doc.querySelectorAll('[data-lucide], script[src*="lucide"]').forEach(element => {
        add(element, {
            severity: 'error', code: 'lucide-umd', component: '图标 Icon', module: moduleFor(element),
            message: '发现绕过 @inkstone/icons 的 Lucide 独立加载或调用标记。',
            recommendation: '移除独立加载，统一从 @inkstone/icons 公共入口使用图标。',
        });
    });
    doc.querySelectorAll('img:not([alt])').forEach(element => {
        add(element, {
            severity: 'warning', code: 'missing-image-alt', component: '图片 Image', module: moduleFor(element),
            message: '图片缺少 alt 属性。',
            recommendation: '信息图片提供替代文字；纯装饰图片使用空 alt。',
        });
    });

    doc.querySelectorAll<HTMLElement | SVGElement>('[style]').forEach(element => {
        for (const property of element.style) {
            const finding = declarationFinding(element, property, element.style.getPropertyValue(property));
            if (finding) add(element, finding);
        }
    });

    doc.querySelectorAll('style').forEach(styleElement => {
        const css = styleElement.textContent ?? '';
        for (const rule of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
            const selector = rule[1].trim();
            const body = rule[2];
            if (!selector || selector.startsWith('@')) continue;
            let targets: Element[] = [];
            try {
                targets = [...doc.querySelectorAll(selector)];
            } catch {
                continue;
            }
            for (const declaration of body.matchAll(/([a-zA-Z-]+)\s*:\s*([^;]+)/g)) {
                const property = declaration[1].toLowerCase();
                const value = declaration[2].trim();
                for (const target of targets) {
                    const finding = declarationFinding(target, property, value);
                    if (finding) add(target, finding);
                }
            }
            if (/:focus(?:-visible)?\b/.test(selector)
                && /outline\s*:\s*(?:none|0)\b/i.test(body)
                && !/(?:box-shadow|border(?:-[\w]+)?)\s*:/i.test(body)) {
                const baseSelector = selector.replace(/:focus(?:-visible)?\b/g, '').trim() || '*';
                let focusTargets: Element[] = [];
                try {
                    focusTargets = [...doc.querySelectorAll(baseSelector)];
                } catch {
                    continue;
                }
                for (const target of focusTargets) {
                    add(target, {
                        severity: 'error', code: 'focus-outline-removed', component: componentFor(target), module: moduleFor(target),
                        message: '焦点样式移除了 outline，且未在此规则中证明存在等效可见焦点。',
                        recommendation: '保留组件焦点样式，或提供清晰的自定义焦点指示。',
                    });
                }
            }
        }
    });

    return aggregate(raw, doc.querySelectorAll('body *').length);
}

export type ComplianceExportFormat = 'markdown' | 'json';

export interface ComplianceExport {
    content: string;
    extension: 'md' | 'json';
    mimeType: string;
}

const EXPORT_LIMITATIONS = [
    '静态 HTML 只能检查可见代码证据，不代表组件源码、Props 和真实交互已经通过验收。',
    '原生控件可能是组件渲染后的 DOM；提供真实组件证据后需人工复核。',
    '本次结果不替代完整设计验收、浏览器交互测试或无障碍认证。',
];

function markdownInline(value: string): string {
    return value.replace(/\s+/g, ' ').replace(/`/g, '\\`').trim();
}

/** 生成可交给编程 Agent 的本地报告，不包含原始 HTML 文件内容。 */
export function createComplianceExport(
    report: HtmlReport,
    sourceFile: string,
    format: ComplianceExportFormat,
    generatedAt = new Date().toISOString(),
): ComplianceExport {
    const summary = {
        elementsScanned: report.elementsScanned,
        errors: report.errors,
        warnings: report.warnings,
        findingGroups: report.findings.length,
    };
    if (format === 'json') {
        return {
            extension: 'json',
            mimeType: 'application/json;charset=utf-8',
            content: JSON.stringify({
                schemaVersion: 1,
                reportType: 'sage-inkstone-static-html-compliance',
                generatedAt,
                sourceFile,
                sourceHtmlIncluded: false,
                summary,
                limitations: EXPORT_LIMITATIONS,
                findings: report.findings,
            }, null, 2),
        };
    }

    const lines = [
        '# Sage Inkstone HTML 合规检查报告',
        '',
        `- 源文件：${markdownInline(sourceFile)}`,
        `- 生成时间：${generatedAt}`,
        `- 扫描元素：${report.elementsScanned} 个`,
        `- 检查结果：${report.errors} 处错误，${report.warnings} 处需复核，${report.findings.length} 组问题`,
        '- 原始 HTML：未包含在本报告中',
        '',
        '## 给编程 Agent 的使用说明',
        '',
        '将本报告与原始 HTML 一起提供，按模块和组件逐项定位并修复；保留既有业务结构、内容与交互，不要只隐藏问题元素。',
        '“需复核”表示静态证据需要确认，不应在缺少组件源码或设计依据时直接判定为错误。',
        '',
        '## 检查边界',
        '',
        ...EXPORT_LIMITATIONS.map(item => `- ${item}`),
        '',
        '## 检查结果',
        '',
    ];

    if (!report.findings.length) {
        lines.push('本次静态初筛未发现当前规则覆盖的问题。', '');
    } else {
        const modules = report.findings.reduce((groups, finding) => {
            const items = groups.get(finding.module) ?? [];
            items.push(finding);
            groups.set(finding.module, items);
            return groups;
        }, new Map<string, HtmlFinding[]>());
        for (const [moduleName, findings] of modules) {
            lines.push(`### 模块：${markdownInline(moduleName)}`, '');
            findings.forEach((finding, index) => {
                const severity = finding.severity === 'error' ? '错误' : '需复核';
                lines.push(
                    `#### ${index + 1}. [${severity}] ${markdownInline(finding.component)}`,
                    '',
                    `- 规则代码：\`${finding.code}\``,
                    `- 问题：${markdownInline(finding.message)}`,
                    `- 同类问题：${finding.occurrences} 处`,
                    `- 修复建议：${markdownInline(finding.recommendation)}`,
                    '- 元素定位（最多列出 3 个）：',
                    ...finding.targets.map(target => `  - \`${markdownInline(target)}\``),
                );
                if (finding.occurrences > finding.targets.length) {
                    lines.push(`  - 其余 ${finding.occurrences - finding.targets.length} 处为同一模块内的同类问题`);
                }
                lines.push('');
            });
        }
    }

    return {
        extension: 'md',
        mimeType: 'text/markdown;charset=utf-8',
        content: lines.join('\n'),
    };
}
