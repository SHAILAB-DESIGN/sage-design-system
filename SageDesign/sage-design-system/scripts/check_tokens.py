#!/usr/bin/env python3
"""Validate Sage light/dark DTCG tokens, aliases, values and unit mappings."""

import argparse
import json
import math
import re
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

ALIAS = re.compile(r"^\{([^{}]+)\}$")
PX_COLLECTIONS = {"Spacing", "Radius", "Sizing", "Stroke", "Layout"}


def parse_args():
    default = Path(__file__).resolve().parent.parent / "assets" / "sage-design-tokens.light-dark.json"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", nargs="?", type=Path, default=default, help="Token JSON path")
    return parser.parse_args()


def collect_tokens(node, theme, parts=None, tokens=None, errors=None):
    parts = parts or []
    tokens = tokens if tokens is not None else {}
    errors = errors if errors is not None else []
    if not isinstance(node, dict):
        return tokens
    if "$value" in node:
        path = ".".join([theme, *parts])
        if path in tokens:
            errors.append(f"Duplicate token path: {path}")
        tokens[path] = {"theme": theme, "parts": parts, "node": node, "path": path}
        if not isinstance(node.get("$type"), str):
            errors.append(f"Missing or invalid $type: {path}")
        return tokens
    for key, value in node.items():
        if key.startswith("$"):
            continue
        collect_tokens(value, theme, [*parts, key], tokens, errors)
    return tokens


def unit_for(parts):
    decoded = [unquote(part) for part in parts]
    if not decoded:
        return None
    collection = decoded[0]
    rest = decoded[1:]
    if collection in PX_COLLECTIONS:
        return "px"
    if collection == "Typography" and rest and rest[0] == "font-size":
        return "px"
    if collection == "Motion" and rest and rest[0] == "duration":
        return "ms"
    if collection == "Typography" and len(rest) >= 2 and rest[:2] == ["typography", "weight"]:
        return "unitless"
    if collection == "Layer" and rest and rest[0] == "z":
        return "unitless"
    return None


def main():
    args = parse_args()
    path = args.path.resolve()
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        print(f"ERROR: Cannot read valid JSON from {path}: {exc}")
        return 1

    errors = []
    tokens = {}
    by_theme = {}
    for theme in ("light", "dark"):
        if not isinstance(data.get(theme), dict):
            errors.append(f"Missing theme object: {theme}")
            continue
        themed = collect_tokens(data[theme], theme, errors=errors)
        by_theme[theme] = themed
        tokens.update(themed)

    if len(by_theme) == 2:
        light_paths = {".".join(item["parts"]): item for item in by_theme["light"].values()}
        dark_paths = {".".join(item["parts"]): item for item in by_theme["dark"].values()}
        for relative in sorted(light_paths.keys() - dark_paths.keys()):
            errors.append(f"Token missing from dark: {relative}")
        for relative in sorted(dark_paths.keys() - light_paths.keys()):
            errors.append(f"Token missing from light: {relative}")
        for relative in sorted(light_paths.keys() & dark_paths.keys()):
            light_type = light_paths[relative]["node"].get("$type")
            dark_type = dark_paths[relative]["node"].get("$type")
            if light_type != dark_type:
                errors.append(f"Theme type mismatch: {relative}: {light_type} != {dark_type}")

    aliases = {}
    units = Counter()
    for path, item in tokens.items():
        node = item["node"]
        value = node.get("$value")
        token_type = node.get("$type")
        alias = ALIAS.fullmatch(value) if isinstance(value, str) else None
        if alias:
            aliases[path] = alias.group(1)
            target = tokens.get(alias.group(1))
            if target is None:
                errors.append(f"Missing alias target: {path} -> {alias.group(1)}")
            else:
                if target["theme"] != item["theme"]:
                    errors.append(f"Cross-theme alias: {path} -> {alias.group(1)}")
                if target["node"].get("$type") != token_type:
                    errors.append(f"Alias type mismatch: {path} -> {alias.group(1)}")
        elif token_type == "color":
            valid = (
                isinstance(value, dict)
                and value.get("colorSpace") == "srgb"
                and isinstance(value.get("components"), list)
                and len(value["components"]) == 3
                and all(isinstance(n, (int, float)) and not isinstance(n, bool) and 0 <= n <= 1 for n in value["components"])
                and isinstance(value.get("alpha"), (int, float))
                and not isinstance(value.get("alpha"), bool)
                and 0 <= value["alpha"] <= 1
            )
            if not valid:
                errors.append(f"Invalid direct sRGB color: {path}")
        elif token_type == "number":
            if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value):
                errors.append(f"Invalid direct number: {path}")
        if token_type == "number":
            unit = unit_for(item["parts"])
            if unit is None:
                errors.append(f"No numeric unit mapping: {path}")
            else:
                units[unit] += 1

    resolved = set()

    def visit(path, stack):
        if path in resolved:
            return
        if path in stack:
            errors.append("Alias cycle: " + " -> ".join([*stack, path]))
            return
        target = aliases.get(path)
        if target is None:
            resolved.add(path)
            return
        if target in tokens:
            visit(target, [*stack, path])
            resolved.add(path)

    for token_path in tokens:
        visit(token_path, [])

    summary = {
        "file": str(args.path.resolve()),
        "lightTokens": len(by_theme.get("light", {})),
        "darkTokens": len(by_theme.get("dark", {})),
        "aliasReferences": len(aliases),
        "numericUnitCoverage": dict(sorted(units.items())),
        "errors": len(errors),
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    for error in errors[:50]:
        print(f"ERROR: {error}")
    if len(errors) > 50:
        print(f"ERROR: {len(errors) - 50} additional errors omitted")
    if not errors:
        print("PASS: themes, aliases, types, direct values and numeric unit mappings are valid.")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
