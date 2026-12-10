#!/usr/bin/env python3
"""Extract reference-only color semantics and aliases from Inkstone Theme Studio.

No default color values are copied into the Skill. Current project code and the
built-in Figma token JSON remain authoritative.
"""

import argparse
import ast
import json
import re
from pathlib import Path


def parse_args():
    skill_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("configurator", type=Path, help="Standalone Inkstone Theme Studio HTML")
    parser.add_argument("--component-css", type=Path, help="Generated component token CSS used for coverage checks")
    parser.add_argument("--component-commit", help="Exact source commit for --component-css")
    parser.add_argument(
        "--output",
        type=Path,
        default=skill_root / "references" / "theme-role-map.json",
        help="Mapping output path",
    )
    return parser.parse_args()


def extract(pattern, text, label):
    match = re.search(pattern, text, re.MULTILINE)
    if not match:
        raise ValueError(f"Cannot extract {label}")
    return match.group(1)


def css_variables(css, mode):
    if mode == "light":
        selector = r":root,\s*\[data-theme=['\"]light['\"]\]"
    else:
        selector = r"\[data-theme=['\"]dark['\"]\]"
    match = re.search(selector + r"\s*\{(.*?)\}", css, re.DOTALL)
    if not match:
        raise ValueError(f"Cannot find {mode} component token block")
    return {key: value.strip() for key, value in re.findall(r"--([\w-]+):\s*([^;]+);", match.group(1))}


def normalize_color(value):
    return re.sub(r"\s+", "", value).lower()


def main():
    args = parse_args()
    html = args.configurator.read_text(encoding="utf-8")
    theme = json.loads(extract(r"^const themeData = (\{.*\});$", html, "themeData"))
    aliases = ast.literal_eval(extract(r"^const aliases=(\{.*\});$", html, "compatibility aliases"))
    pairs = ast.literal_eval(extract(r"const pairs=(\[.*?\]);", html, "contrast pairs"))

    light = theme.get("light")
    dark = theme.get("dark")
    metadata = theme.get("meta")
    if not all(isinstance(value, dict) for value in (light, dark, metadata)):
        raise ValueError("themeData must contain light, dark and meta objects")
    if set(light) != set(dark) or set(light) != set(metadata):
        raise ValueError("Light, dark and metadata keys must match exactly")

    component = None
    differences = {"light": None, "dark": None}
    if args.component_css:
        css = args.component_css.read_text(encoding="utf-8")
        component = {mode: css_variables(css, mode) for mode in ("light", "dark")}
        for mode in ("light", "dark"):
            differences[mode] = sorted(
                key
                for key, value in theme[mode].items()
                if key in component[mode]
                and normalize_color(value) != normalize_color(component[mode][key])
            )

    roles = {}
    for key, meta in metadata.items():
        role = {
            "label": meta.get("label"),
            "description": meta.get("description"),
            "group": meta.get("group"),
            "sourcePalette": meta.get("palette") or None,
            "componentCss": "unknown",
        }
        if component is not None:
            role["componentCss"] = "present" if key in component["light"] else "not-in-snapshot"
        roles[key] = role

    sidebar_aliases = {
        key: key.removeprefix("sidebar-theme-")
        for key in light
        if key.startswith("sidebar-theme-") and key.removeprefix("sidebar-theme-") in light
    }
    result = {
        "schemaVersion": 1,
        "authority": "reference-only",
        "colorValuesIncluded": False,
        "source": {
            "type": "standalone-theme-configurator",
            "fileName": args.configurator.name,
            "themeName": theme.get("name"),
            "documentationUrl": theme.get("source"),
            "previewSource": theme.get("previewSource"),
        },
        "componentSnapshot": {
            "commit": args.component_commit,
            "file": "packages/ui/src/theme/generated/tokens.css" if component else None,
            "valueDifferences": differences,
        },
        "usagePolicy": {
            "authorityOrder": "Current project code and public API, then built-in Figma tokens, then this reference.",
            "values": "Do not copy configurator defaults over project or Figma tokens.",
            "componentCoverage": "not-in-snapshot means absent from the compared CSS snapshot, not invalid or deprecated.",
            "aliases": "Compatibility and sidebar aliases require explicit mapping checks; never infer them from similar values alone.",
        },
        "counts": {
            "light": len(light),
            "dark": len(dark),
            "metadata": len(metadata),
            "componentCssPresent": sum(role["componentCss"] == "present" for role in roles.values()),
            "componentCssNotInSnapshot": sum(role["componentCss"] == "not-in-snapshot" for role in roles.values()),
        },
        "roles": roles,
        "compatibilityAliases": aliases,
        "sidebarAliases": sidebar_aliases,
        "aliasPropagation": "The configurator follows an unchanged alias only while it still equals its baseline; an explicitly customized alias remains independent.",
        "contrastPairs": [
            {"label": label, "foreground": foreground, "background": background}
            for label, foreground, background in pairs
        ],
        "contrastPolicy": {
            "standard": "WCAG 2.2 relative luminance for opaque sRGB colors",
            "normalTextAA": 4.5,
            "normalTextAAA": 7.0,
            "alpha": "Alpha colors require actual compositing; do not certify them from RGB channels alone.",
        },
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(roles)} reference roles to {args.output}")
    if component:
        print(f"Component CSS coverage: {result['counts']['componentCssPresent']} present, "
              f"{result['counts']['componentCssNotInSnapshot']} not in snapshot")
        print(f"Value differences: light={len(differences['light'])}, dark={len(differences['dark'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
