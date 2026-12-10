#!/usr/bin/env python3
"""Regression tests for selected-pair theme contrast checks."""

import importlib.util
import json
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).with_name("check_theme_contrast.py")
SPEC = importlib.util.spec_from_file_location("theme_contrast", MODULE_PATH)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)
ROLE_MAP = json.loads(Path(__file__).parent.parent.joinpath("references", "theme-role-map.json").read_text(encoding="utf-8"))


def theme_css(light_overrides=None, dark_overrides=None, prefix=""):
    values = {key: "#000000" for pair in ROLE_MAP["contrastPairs"] for key in (pair["foreground"], pair["background"])}
    for pair in ROLE_MAP["contrastPairs"]:
        values[pair["background"]] = "#FFFFFF"
    values["muted-foreground"] = "#767676"
    light = {**values, **(light_overrides or {})}
    dark = {**values, **(dark_overrides or {})}
    declarations = lambda colors: "\n".join(f"--{key}: {value};" for key, value in colors.items())
    return prefix + f"\n:root, [data-theme='light'] {{\n{declarations(light)}\n}}\n" \
        + f"[data-theme='dark'], .dark {{\n{declarations(dark)}\n}}\n"


class ThemeContrastTests(unittest.TestCase):
    def evaluate(self, css):
        return MODULE.evaluate(css, ROLE_MAP)

    def test_both_themes_and_aa_thresholds(self):
        report = self.evaluate(theme_css())
        self.assertTrue(report["selectedPairsCertified"])
        self.assertEqual("AA", report["themes"]["light"][1]["status"])
        self.assertEqual(0, report["summary"]["FAIL"])

    def test_low_contrast_fails_without_calling_theme_accessible(self):
        report = self.evaluate(theme_css({"muted-foreground": "#7A8394"}))
        self.assertFalse(report["selectedPairsCertified"])
        self.assertEqual("FAIL", report["themes"]["light"][1]["status"])
        self.assertEqual(1, report["summary"]["FAIL"])

    def test_alpha_is_unrated_instead_of_rgb_only_certified(self):
        report = self.evaluate(theme_css({"foreground": "rgba(0, 0, 0, 0.5)"}))
        self.assertFalse(report["selectedPairsCertified"])
        self.assertEqual("UNRATED", report["themes"]["light"][0]["status"])
        self.assertNotIn("ratio", report["themes"]["light"][0])

    def test_variable_alias_and_missing_variable(self):
        report = self.evaluate(theme_css({"foreground": "var(--main-text)"}, prefix=":root { --main-text: #000000; }"))
        self.assertEqual("AAA", report["themes"]["light"][0]["status"])
        missing = self.evaluate(":root { --foreground: #000000; }")
        self.assertFalse(missing["selectedPairsCertified"])
        self.assertGreater(missing["summary"]["ERROR"], 0)

    def test_hsl_is_supported(self):
        report = self.evaluate(theme_css({"foreground": "hsl(0, 0%, 0%)", "background": "hsl(0 0% 100%)"}))
        self.assertEqual(21, report["themes"]["light"][0]["ratio"])


if __name__ == "__main__":
    unittest.main()
