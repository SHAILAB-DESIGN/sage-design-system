#!/usr/bin/env python3
"""Regression tests for check_project_compliance.py; uses temporary directories only."""

import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

MODULE_PATH = Path(__file__).with_name("check_project_compliance.py")
SPEC = importlib.util.spec_from_file_location("project_compliance", MODULE_PATH)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class ProjectComplianceTests(unittest.TestCase):
    def scan(self, files, mode="compliance"):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for name, content in files.items():
                path = root / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(content, encoding="utf-8")
            return MODULE.scan(root, mode)

    def test_static_demo_is_rejected(self):
        findings, summary = self.scan({
            "index.html": '<script src="assets/lucide.min.js"></script><input class="search-box"><i data-lucide="search"></i>',
            "styles.css": ".sidebar { width: var(--sidebar-width); }\n.search-box { width: 240px; box-shadow: 0 0 0 1px #ffffff; }",
            "app.js": "lucide.createIcons();",
        })
        codes = {item.code for item in findings}
        self.assertTrue({"missing-runtime", "missing-real-components", "native-control", "lucide-umd", "undefined-css-variable", "raw-dimension"} <= codes)
        self.assertGreater(summary["errors"], 0)
        self.assertFalse(summary["complianceCertified"])

    def test_real_component_project_passes(self):
        findings, summary = self.scan({
            "package.json": json.dumps({"dependencies": {"@inkstone/ui": "0.1.0", "@inkstone/icons": "0.1.0"}}),
            "src/app.tsx": 'import { SearchInput } from "@inkstone/ui";\nimport { SearchIcon } from "@inkstone/icons";\nexport const App = () => <SearchInput />;',
            "src/app.css": ":root { --local-width: 240px; }\n.demo { width: var(--local-width); }",
        })
        self.assertEqual([], [item for item in findings if item.severity == "error"])
        self.assertTrue(summary["complianceCertified"])

    def test_capitalized_real_button_is_not_a_native_control(self):
        findings, _ = self.scan({
            "src/app.tsx": 'import { Button } from "@inkstone/ui";\nexport const App = () => <><Button variant="primary">确定</Button><button>原生</button></>;',
        })
        native = [item for item in findings if item.code == "native-control"]
        self.assertEqual(1, len(native))
        self.assertIn("<button>", native[0].evidence)

    def test_external_theme_variable_is_reviewed_not_assumed_missing(self):
        findings, summary = self.scan({
            "package.json": json.dumps({"dependencies": {"@inkstone/ui": "0.1.0", "@inkstone/icons": "0.1.0"}}),
            "src/app.tsx": 'import { SearchInput } from "@inkstone/ui"; import { SearchIcon } from "@inkstone/icons"; export const App = () => <SearchInput />;',
            "src/app.css": ".demo { width: var(--sidebar-width); }",
        })
        variable_findings = [item for item in findings if item.code == "undefined-css-variable"]
        self.assertEqual("warning", variable_findings[0].severity)
        self.assertEqual(0, summary["errors"])

    def test_dynamic_css_variable_is_not_treated_as_a_concrete_name(self):
        findings, _ = self.scan({
            "src/app.tsx": 'import { SearchInput } from "@inkstone/ui";\nexport const App = () => <><SearchInput /><span style={{ fontSize: `var(--font-size-${tokenName})` }}>文字</span></>;',
        })
        self.assertFalse([item for item in findings if item.code == "undefined-css-variable"])

    def test_visual_prototype_is_not_certified(self):
        findings, summary = self.scan({"index.html": "<input>"}, mode="visual-prototype")
        self.assertEqual(0, summary["errors"])
        self.assertFalse(summary["complianceCertified"])
        self.assertTrue(all(item.severity == "warning" for item in findings))

    def test_fixed_font_sizes_below_12_are_rejected(self):
        findings, _ = self.scan({
            "src/app.css": ".a { font-size: 10px; }\n.b { font-size: .5rem; }\n.c { font-size: var(--font-size-2xs); }",
        })
        self.assertEqual(3, len([item for item in findings if item.code == "font-size-too-small"]))
        self.assertTrue(all(item.severity == "error" for item in findings if item.code == "font-size-too-small"))

    def test_12_and_13_px_require_auxiliary_use_review(self):
        findings, _ = self.scan({
            "src/app.css": ".a { font-size: 12px; }\n.b { font-size: .8125rem; }\n.c { font-size: var(--font-size-sm); }",
        })
        self.assertEqual(3, len([item for item in findings if item.code == "small-font-review"]))
        self.assertTrue(all(item.severity == "warning" for item in findings if item.code == "small-font-review"))

    def test_default_14_px_and_larger_pass_typography_scan(self):
        findings, _ = self.scan({
            "src/app.css": ".body { font-size: 14px; }\n.title { font-size: 1rem; }\n.small { font-size: var(--font-size-md); }",
        })
        self.assertFalse([item for item in findings if item.code in {"font-size-too-small", "small-font-review"}])

    def test_inline_and_js_font_sizes_are_checked(self):
        findings, _ = self.scan({
            "src/app.tsx": 'export const App = () => <><span style={{ fontSize: 11 }}>小字</span><span style={{ fontSize: "14px" }}>正文</span></>;',
        })
        small = [item for item in findings if item.code == "font-size-too-small"]
        self.assertEqual(1, len(small))
        self.assertIn("11px", small[0].message)


if __name__ == "__main__":
    unittest.main()
