#!/usr/bin/env python3
"""Scan frontend source for potential design-system violations without modifying files."""

import argparse
import re
from pathlib import Path

DEFAULT_EXCLUDES = {
    ".git", "node_modules", "dist", "build", "coverage", ".next",
    ".turbo", "storybook-static", "vendor", "third_party",
}
EXTENSIONS = {".js", ".jsx", ".ts", ".tsx", ".css", ".scss", ".less", ".vue", ".svelte"}
RULES = [
    ("raw-color", re.compile(r"(?<![\w-])#[0-9a-fA-F]{3,8}\b"), "检查是否应改用语义 Token"),
    ("native-control", re.compile(r"<(?:button|input|select|textarea|dialog)\b"), "检查是否应复用项目代码组件"),
    ("important", re.compile(r"!important\b"), "检查是否绕过组件或 Token 样式层级"),
    ("direct-lucide-import", re.compile(r"(?:from\s*|import\s*\(\s*|require\s*\(\s*)['\"]lucide-react['\"]"), "通用图标应通过 @inkstone/icons 使用，不得直接导入 lucide-react"),
    ("other-icon-library", re.compile(r"(?:from\s*|import\s*\(\s*|require\s*\(\s*)['\"](?:react-icons(?:/[^'\"]*)?|@ant-design/icons|@radix-ui/react-icons|@heroicons/react(?:/[^'\"]*)?|@tabler/icons-react)['\"]"), "检查是否违反统一图标来源规则"),
    ("inline-svg", re.compile(r"<svg\b"), "业务代码不得新增内联 SVG；仅核对已批准的注册例外"),
]


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("root", type=Path, help="Project or source directory to scan")
    parser.add_argument("--strict", action="store_true", help="Exit 1 when potential violations are found")
    parser.add_argument("--exclude", action="append", default=[], help="Additional directory name to skip; repeatable")
    return parser.parse_args()


def iter_source_files(root, excludes):
    if root.is_file():
        yield root
        return
    for path in root.rglob("*"):
        if not path.is_file() or path.suffix.lower() not in EXTENSIONS:
            continue
        if any(part in excludes for part in path.relative_to(root).parts[:-1]):
            continue
        if path.stat().st_size <= 1_000_000:
            yield path


def main():
    args = parse_args()
    root = args.root.resolve()
    if not root.exists():
        raise SystemExit(f"Path does not exist: {root}")
    excludes = DEFAULT_EXCLUDES | set(args.exclude)
    findings = []
    files_scanned = 0
    for path in iter_source_files(root, excludes):
        files_scanned += 1
        try:
            lines = path.read_text(encoding="utf-8", errors="ignore").splitlines()
        except OSError as exc:
            print(f"WARNING: Cannot read {path}: {exc}")
            continue
        for line_number, line in enumerate(lines, 1):
            for rule, pattern, advice in RULES:
                if pattern.search(line):
                    findings.append((path, line_number, rule, advice, line.strip()[:180]))
    for path, line_number, rule, advice, text in findings:
        print(f"{path}:{line_number}: [{rule}] {advice}\n  {text}")
    print(f"\nScanned {files_scanned} files; found {len(findings)} potential issues.")
    print("Results are heuristic warnings, not confirmed violations. Review Token definitions and approved exceptions.")
    return 1 if args.strict and findings else 0


if __name__ == "__main__":
    raise SystemExit(main())
