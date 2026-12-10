#!/usr/bin/env python3
"""Check whether a frontend project uses the real Sage/Inkstone design system.

This is a local product-page gate, not a replacement for component-library CI.
It never modifies the scanned project.
"""

import argparse
import json
import re
from dataclasses import asdict, dataclass
from pathlib import Path

DEFAULT_EXCLUDES = {
    ".git", "node_modules", "dist", "build", "coverage", ".next",
    ".turbo", "storybook-static", "vendor", "third_party",
}
SOURCE_EXTENSIONS = {
    ".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte",
    ".css", ".scss", ".less",
}
MARKUP_EXTENSIONS = {".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte"}
STYLE_EXTENSIONS = {".css", ".scss", ".less"}
# Native HTML controls are lowercase; capitalized JSX identifiers such as <Button>
# can be real design-system components and must not be rejected by case folding.
NATIVE_CONTROL = re.compile(r"<(?:button|input|select|textarea|dialog)\b")
INLINE_SVG = re.compile(r"<svg\b", re.I)
DIRECT_LUCIDE = re.compile(
    r"(?:from\s*|import\s*\(\s*|require\s*\(\s*)['\"]lucide-react['\"]"
)
OTHER_ICON_LIBRARY = re.compile(
    r"(?:from\s*|import\s*\(\s*|require\s*\(\s*)['\"]"
    r"(?:react-icons(?:/[^'\"]*)?|@ant-design/icons|@radix-ui/react-icons|"
    r"@heroicons/react(?:/[^'\"]*)?|@tabler/icons-react)['\"]"
)
LUCIDE_UMD = re.compile(
    r"lucide(?:\.min)?\.js|data-lucide\s*=|\blucide\.createIcons\s*\(", re.I
)
CSS_DEFINITION = re.compile(r"(--[A-Za-z0-9_-]+)\s*:")
# Template literals do not expose a concrete variable name; skip them here and
# leave their runtime mapping to project verification instead of flagging a prefix.
CSS_REFERENCE = re.compile(r"var\(\s*(--[A-Za-z0-9_-]+)(?=\s*(?:,|\)))\s*(,)?")
JS_CSS_DEFINITION = re.compile(
    r"setProperty\(\s*['\"](--[A-Za-z0-9_-]+)['\"]|['\"](--[A-Za-z0-9_-]+)['\"]\s*:"
)
RAW_COLOR = re.compile(r"(?<![\w-])#[0-9a-fA-F]{3,8}\b")
CSS_FONT_SIZE = re.compile(
    r"\bfont-size\s*:\s*(\d*\.?\d+)(px|rem)\b", re.I,
)
JS_FONT_SIZE = re.compile(
    r"\bfontSize\s*:\s*['\"]?\s*(\d*\.?\d+)(px|rem)?", re.I,
)
FONT_SIZE_2XS_TOKEN = re.compile(r"var\(\s*--font-size-2xs\b", re.I)
AUXILIARY_FONT_TOKEN = re.compile(r"var\(\s*--font-size-(?:xs|sm)\b", re.I)
RAW_DIMENSION = re.compile(
    r"(?:^|[;{]\s*|\s)(?:width|min-width|max-width|height|min-height|max-height|"
    r"padding(?:-[\w]+)?|margin(?:-[\w]+)?|gap|row-gap|column-gap|top|right|bottom|left|"
    r"border-radius|border(?:-[\w]+)?-radius|font-size|line-height|flex-basis|inset)\s*:\s*"
    r"[^;{}]*?(?<![\w.-])(?!0(?:\.0+)?(?:px|rem)?\b)-?\d+(?:\.\d+)?(?:px|rem)\b",
    re.I,
)
IMPORTANT = re.compile(r"!important\b", re.I)
UI_IMPORT = re.compile(r"(?:from\s*|import\s*\(\s*|require\s*\(\s*)['\"]@inkstone/ui(?:/[^'\"]*)?['\"]")
ICON_IMPORT = re.compile(r"(?:from\s*|import\s*\(\s*|require\s*\(\s*)['\"]@inkstone/icons['\"]")


@dataclass
class Finding:
    severity: str
    code: str
    path: str
    line: int
    message: str
    evidence: str = ""


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="Product project or source directory")
    parser.add_argument(
        "--mode", choices=("compliance", "visual-prototype"), default="compliance",
        help="visual-prototype downgrades rule errors but never certifies design-system compliance",
    )
    parser.add_argument("--strict", action="store_true", help="Also fail when warnings are present")
    parser.add_argument("--json", action="store_true", dest="json_output", help="Print machine-readable JSON")
    parser.add_argument("--exclude", action="append", default=[], help="Additional directory name to skip; repeatable")
    return parser.parse_args()


def iter_source_files(root, excludes):
    if root.is_file():
        if root.suffix.lower() in SOURCE_EXTENSIONS:
            yield root
        return
    for path in root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in SOURCE_EXTENSIONS:
            continue
        try:
            relative = path.relative_to(root)
        except ValueError:
            relative = Path(path.name)
        if any(part in excludes for part in relative.parts[:-1]):
            continue
        if path.stat().st_size <= 1_000_000:
            yield path


def read_sources(root, excludes):
    sources = []
    for path in iter_source_files(root, excludes):
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        relative = str(path.relative_to(root)) if root.is_dir() else path.name
        sources.append({"path": path, "relative": relative, "text": text, "lines": text.splitlines()})
    return sources


def line_number(text, offset):
    return text.count("\n", 0, offset) + 1


def add_rule(findings, mode, severity, code, source, line, message, evidence=""):
    if mode == "visual-prototype" and severity == "error":
        severity = "warning"
        message += "；当前仅能声明为视觉原型"
    findings.append(Finding(severity, code, source["relative"], line, message, evidence.strip()[:180]))


def check_font_size(findings, mode, source, number, line, value, unit):
    pixels = float(value) * (16 if unit == "rem" else 1)
    if pixels < 12:
        add_rule(
            findings, mode, "error", "font-size-too-small", source, number,
            f"固定字号约 {pixels:g}px，小于业务页面12px下限；请使用默认14px或记录获批组件例外",
            line,
        )
    elif pixels < 14:
        add_rule(
            findings, mode, "warning", "small-font-review", source, number,
            f"固定字号 {pixels:g}px 仅限必要辅助信息；常规文字和标题副标题默认14px",
            line,
        )


def check_line_typography(findings, mode, source, number, line):
    for match in CSS_FONT_SIZE.finditer(line):
        check_font_size(findings, mode, source, number, line, match.group(1), match.group(2).lower())
    for match in JS_FONT_SIZE.finditer(line):
        check_font_size(findings, mode, source, number, line, match.group(1), (match.group(2) or "px").lower())
    if FONT_SIZE_2XS_TOKEN.search(line):
        add_rule(
            findings, mode, "error", "font-size-too-small", source, number,
            "--font-size-2xs 为10px，不得用于普通业务页面文字；组件内部获批例外需单独记录",
            line,
        )
    if AUXILIARY_FONT_TOKEN.search(line):
        add_rule(
            findings, mode, "warning", "small-font-review", source, number,
            "12–13px Token 仅限必要辅助信息；确认未用于正文、主要操作或标题副标题",
            line,
        )


def dependency_names(package_data):
    names = set()
    for field in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
        value = package_data.get(field, {})
        if isinstance(value, dict):
            names.update(value)
    return names


def scan(root, mode="compliance"):
    findings = []
    excludes = DEFAULT_EXCLUDES
    package_path = root / "package.json" if root.is_dir() else None
    package_data = {}
    dependencies = set()
    if package_path and package_path.exists():
        try:
            package_data = json.loads(package_path.read_text(encoding="utf-8"))
            dependencies = dependency_names(package_data)
        except (OSError, json.JSONDecodeError) as exc:
            findings.append(Finding("error", "invalid-package-json", "package.json", 1, f"无法解析 package.json：{exc}"))
    elif mode == "compliance":
        findings.append(Finding(
            "error", "missing-runtime", "package.json", 1,
            "合规模式需要可运行的组件项目；纯静态 HTML/CSS/JS 不得冒充真实组件实现",
        ))

    sources = read_sources(root, excludes)
    if not sources:
        findings.append(Finding("error", "no-source-files", str(root), 1, "未找到可检查的前端源码"))

    has_ui_dependency = "@inkstone/ui" in dependencies
    has_icon_dependency = "@inkstone/icons" in dependencies
    ui_imports = []
    icon_imports = []
    for source in sources:
        for match in UI_IMPORT.finditer(source["text"]):
            ui_imports.append((source, line_number(source["text"], match.start())))
        for match in ICON_IMPORT.finditer(source["text"]):
            icon_imports.append((source, line_number(source["text"], match.start())))

    environment = [
        (has_ui_dependency and bool(ui_imports), "missing-real-components",
         "必须安装并实际导入 @inkstone/ui；组件名称、注释或 CSS 类名不等于组件复用"),
        (has_icon_dependency, "missing-icon-package",
         "必须安装 @inkstone/icons，并从其公共入口使用图标"),
    ]
    for passed, code, message in environment:
        if not passed:
            source = {"relative": "package.json"}
            add_rule(findings, mode, "error", code, source, 1, message)

    if has_ui_dependency and not ui_imports:
        add_rule(findings, mode, "error", "components-not-imported", {"relative": "package.json"}, 1,
                 "已声明 @inkstone/ui 依赖，但源码中没有实际组件导入")
    if has_icon_dependency and not icon_imports:
        add_rule(findings, mode, "warning", "icons-not-imported", {"relative": "package.json"}, 1,
                 "已声明 @inkstone/icons，但未发现公共入口导入；无图标页面可人工忽略")

    for source in sources:
        suffix = source["path"].suffix.lower()
        for number, line in enumerate(source["lines"], 1):
            check_line_typography(findings, mode, source, number, line)
            rules = []
            if suffix in MARKUP_EXTENSIONS:
                rules.extend([
                    (NATIVE_CONTROL, "error", "native-control", "原生控件不得替代已有 SearchInput、Button、Select 等真实组件"),
                    (INLINE_SVG, "error", "inline-svg", "业务代码不得新增内联 SVG；注册品牌/领域例外除外"),
                    (LUCIDE_UMD, "error", "lucide-umd", "禁止使用 lucide.min.js、data-lucide 或 createIcons 绕过 @inkstone/icons"),
                ])
            rules.extend([
                (DIRECT_LUCIDE, "error", "direct-lucide-import", "禁止直接导入 lucide-react"),
                (OTHER_ICON_LIBRARY, "error", "other-icon-library", "禁止使用未经批准的其他图标库"),
                (IMPORTANT, "warning", "important", "检查是否绕过组件状态或 Token 层级"),
            ])
            if suffix in STYLE_EXTENSIONS:
                rules.extend([
                    (RAW_COLOR, "warning", "raw-color", "业务样式中的原始色值应复核并改用语义 Token"),
                    (RAW_DIMENSION, "warning", "raw-dimension", "业务样式中的 px/rem 应复核并改用已批准 Token 或组件布局"),
                ])
            for pattern, severity, code, message in rules:
                if pattern.search(line):
                    add_rule(findings, mode, severity, code, source, number, message, line)

    definitions = set()
    # External design-token files provide definitions without subjecting component-library
    # internals to product-page rules. Missing variables still remain detectable.
    if root.is_dir():
        external_token_files = [
            root / "node_modules" / "@inkstone" / "ui" / "src" / "theme" / "generated" / "tokens.css",
            root / "packages" / "ui" / "src" / "theme" / "generated" / "tokens.css",
        ]
        for token_file in external_token_files:
            if not token_file.is_file():
                continue
            try:
                token_text = token_file.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            definitions.update(match.group(1) for match in CSS_DEFINITION.finditer(token_text))
    references = []
    for source in sources:
        text = source["text"]
        if source["path"].suffix.lower() in STYLE_EXTENSIONS:
            for match in CSS_DEFINITION.finditer(text):
                definitions.add(match.group(1))
        for match in JS_CSS_DEFINITION.finditer(text):
            definitions.add(match.group(1) or match.group(2))
        for match in CSS_REFERENCE.finditer(text):
            references.append((match.group(1), bool(match.group(2)), source,
                               line_number(text, match.start()),
                               source["lines"][line_number(text, match.start()) - 1]))
    for name, has_fallback, source, number, line in references:
        if name in definitions:
            continue
        if has_ui_dependency or has_fallback:
            severity = "warning"
            message = f"{name} 未在本地定义；可能来自外部主题或回退值，必须核实实际挂载与生效结果"
        else:
            severity = "error"
            message = f"{name} 未定义且没有回退值，该样式声明会失效"
        add_rule(findings, mode, severity, "undefined-css-variable", source, number, message, line)

    errors = sum(item.severity == "error" for item in findings)
    warnings = sum(item.severity == "warning" for item in findings)
    return findings, {
        "root": str(root), "mode": mode, "filesScanned": len(sources),
        "uiDependency": has_ui_dependency, "uiImports": len(ui_imports),
        "iconDependency": has_icon_dependency, "iconImports": len(icon_imports),
        "cssVariablesDefined": len(definitions), "cssVariableReferences": len(references),
        "errors": errors, "warnings": warnings,
        "complianceCertified": mode == "compliance" and errors == 0,
    }


def main():
    args = parse_args()
    root = args.root.resolve()
    if not root.exists():
        raise SystemExit(f"Path does not exist: {root}")
    # Instance-level excludes are applied by passing a copied set through this local scan wrapper.
    global DEFAULT_EXCLUDES
    DEFAULT_EXCLUDES = DEFAULT_EXCLUDES | set(args.exclude)
    findings, summary = scan(root, args.mode)
    failed = summary["errors"] > 0 or (args.strict and summary["warnings"] > 0)
    summary["result"] = "FAIL" if failed else ("WARN" if summary["warnings"] else "PASS")
    summary["strict"] = args.strict
    if args.json_output:
        print(json.dumps({"summary": summary, "findings": [asdict(item) for item in findings]}, ensure_ascii=False, indent=2))
    else:
        for item in findings:
            location = f"{item.path}:{item.line}"
            print(f"{location}: {item.severity.upper()} [{item.code}] {item.message}")
            if item.evidence:
                print(f"  {item.evidence}")
        print("\n" + json.dumps(summary, ensure_ascii=False, indent=2))
        if args.mode == "visual-prototype":
            print("VISUAL PROTOTYPE ONLY: this result is not design-system compliance certification.")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
