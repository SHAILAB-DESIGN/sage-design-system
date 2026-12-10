#!/usr/bin/env python3
"""Check selected light/dark CSS color pairs against WCAG text contrast ratios."""

import argparse
import colorsys
import json
import re
from pathlib import Path


def parse_args():
    skill_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("css", type=Path, help="CSS file containing light and dark theme variables")
    parser.add_argument(
        "--map",
        type=Path,
        default=skill_root / "references" / "theme-role-map.json",
        help="Theme role map containing contrast pairs and thresholds",
    )
    parser.add_argument("--report-only", action="store_true", help="Always return zero after producing the report")
    return parser.parse_args()


def selector_matches(selector, mode):
    for item in selector.split(","):
        item = item.strip()
        if mode == "light" and (":root" in item or re.search(r"\[data-theme=['\"]light['\"]\]", item)):
            return True
        if mode == "dark" and (item == ".dark" or re.search(r"\[data-theme=['\"]dark['\"]\]", item)):
            return True
    return False


def extract_variables(css):
    themes = {"light": {}, "dark": {}}
    for selector, body in re.findall(r"([^{}]+)\{([^{}]*)\}", css, re.DOTALL):
        for mode in themes:
            if selector_matches(selector, mode):
                themes[mode].update(re.findall(r"--([\w-]+)\s*:\s*([^;]+);", body))
    return themes


def resolve_value(name, variables, stack=None):
    stack = stack or []
    if name in stack:
        raise ValueError(f"Circular CSS variable reference: {' -> '.join([*stack, name])}")
    value = variables.get(name)
    if value is None:
        raise ValueError(f"Missing CSS variable: --{name}")
    reference = re.fullmatch(r"var\(\s*--([\w-]+)\s*\)", value.strip())
    if reference:
        return resolve_value(reference.group(1), variables, [*stack, name])
    return value.strip()


def parse_channel(value):
    if value.endswith("%"):
        number = float(value[:-1]) * 2.55
    else:
        number = float(value)
    if not 0 <= number <= 255:
        raise ValueError(f"RGB channel out of range: {value}")
    return number / 255


def parse_alpha(value):
    number = float(value[:-1]) / 100 if value.endswith("%") else float(value)
    if not 0 <= number <= 1:
        raise ValueError(f"Alpha out of range: {value}")
    return number


def parse_color(value):
    """Return (linear-ready sRGB channels, alpha) for HEX, RGB(A), or HSL(A)."""
    value = value.strip()
    hex_match = re.fullmatch(r"#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})", value)
    if hex_match:
        digits = hex_match.group(1)
        if len(digits) in (3, 4):
            digits = "".join(char * 2 for char in digits)
        channels = [int(digits[index:index + 2], 16) / 255 for index in (0, 2, 4)]
        alpha = int(digits[6:8], 16) / 255 if len(digits) == 8 else 1.0
        return channels, alpha

    function = re.fullmatch(r"(rgba?|hsla?)\((.*?)\)", value, re.IGNORECASE)
    if not function:
        raise ValueError(f"Unsupported color: {value}")
    name, body = function.groups()
    parts = [part for part in re.split(r"[\s,]+", body.replace("/", " / ").strip()) if part]
    parts = [part for part in parts if part != "/"]
    if len(parts) not in (3, 4):
        raise ValueError(f"Invalid color: {value}")
    alpha = parse_alpha(parts[3]) if len(parts) == 4 else 1.0
    if name.lower().startswith("rgb"):
        channels = [parse_channel(part) for part in parts[:3]]
    else:
        hue = float(parts[0].removesuffix("deg")) % 360 / 360
        saturation = float(parts[1].removesuffix("%")) / 100
        lightness = float(parts[2].removesuffix("%")) / 100
        if not 0 <= saturation <= 1 or not 0 <= lightness <= 1:
            raise ValueError(f"HSL channel out of range: {value}")
        channels = list(colorsys.hls_to_rgb(hue, lightness, saturation))
    return channels, alpha


def relative_luminance(channels):
    linear = [channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4 for channel in channels]
    return sum(channel * weight for channel, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


def contrast_ratio(foreground, background):
    first = relative_luminance(foreground)
    second = relative_luminance(background)
    return (max(first, second) + 0.05) / (min(first, second) + 0.05)


def evaluate(css, role_map):
    themes = extract_variables(css)
    policy = role_map["contrastPolicy"]
    output = {}
    totals = {"AAA": 0, "AA": 0, "FAIL": 0, "UNRATED": 0, "ERROR": 0}
    for mode in ("light", "dark"):
        results = []
        for pair in role_map["contrastPairs"]:
            item = {"label": pair["label"], "foreground": pair["foreground"], "background": pair["background"]}
            try:
                foreground_value = resolve_value(pair["foreground"], themes[mode])
                background_value = resolve_value(pair["background"], themes[mode])
                foreground, foreground_alpha = parse_color(foreground_value)
                background, background_alpha = parse_color(background_value)
                item["values"] = [foreground_value, background_value]
                if foreground_alpha < 1 or background_alpha < 1:
                    item.update({
                        "status": "UNRATED",
                        "reason": "Alpha colors require compositing onto the actual background; RGB-only certification is not allowed.",
                    })
                else:
                    ratio = contrast_ratio(foreground, background)
                    item["ratio"] = round(ratio, 4)
                    item["status"] = "AAA" if ratio >= policy["normalTextAAA"] else "AA" if ratio >= policy["normalTextAA"] else "FAIL"
            except ValueError as error:
                item.update({"status": "ERROR", "reason": str(error)})
            totals[item["status"]] += 1
            results.append(item)
        output[mode] = results
    return {
        "standard": policy["standard"],
        "scope": "Selected normal-text color pairs only; not a full accessibility audit.",
        "normalTextAA": policy["normalTextAA"],
        "normalTextAAA": policy["normalTextAAA"],
        "themes": output,
        "summary": totals,
        "selectedPairsCertified": totals["FAIL"] == totals["UNRATED"] == totals["ERROR"] == 0,
    }


def main():
    args = parse_args()
    try:
        role_map = json.loads(args.map.read_text(encoding="utf-8"))
        css = args.css.read_text(encoding="utf-8")
        report = evaluate(css, role_map)
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"ERROR: {error}")
        return 1
    report["file"] = str(args.css.resolve())
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if args.report_only or report["selectedPairsCertified"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
