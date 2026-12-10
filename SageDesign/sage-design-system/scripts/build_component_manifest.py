#!/usr/bin/env python3
"""Build a static component manifest from the public Storybook index.

The index proves catalog, Docs/Story IDs and status tags only. Package names,
imports, Props and Figma mappings remain unknown unless separately verified.
"""

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

BASE_URL = "https://static.openxlab.org.cn/resource-packages/inkstone/ui/storybook/"
INDEX_URL = BASE_URL + "index.json"
PRESERVED_FIELDS = {
    "packageName": None,
    "importName": None,
    "publicProps": None,
    "figmaNodeIds": [],
    "apiEvidence": "not-extracted",
}


def parse_args():
    skill_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=skill_root / "references" / "component-manifest.json",
        help="Manifest output path",
    )
    parser.add_argument("--index-url", default=INDEX_URL, help="Public Storybook index URL")
    return parser.parse_args()


def iframe_url(entry_id, mode):
    return f"{BASE_URL}iframe.html?id={quote(entry_id, safe='')}&viewMode={mode}"


def load_existing(path):
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return {item["title"]: item for item in data.get("components", []) if item.get("title")}
    except (OSError, ValueError, TypeError):
        return {}


def main():
    args = parse_args()
    request = Request(args.index_url, headers={"User-Agent": "SageDesignSystemManifest/1.0"})
    with urlopen(request, timeout=45) as response:
        index = json.load(response)

    entries = [
        entry for entry in index.get("entries", {}).values()
        if entry.get("title", "").startswith("组件/") and entry.get("title") != "组件/概览"
    ]
    grouped = {}
    for entry in entries:
        title = entry["title"]
        parts = title.split("/")
        if len(parts) != 3:
            continue
        component = grouped.setdefault(title, {
            "name": parts[2],
            "category": parts[1],
            "title": title,
            "docsId": None,
            "docsUrl": None,
            "statusTags": set(),
            "stories": [],
        })
        for tag in entry.get("tags", []):
            if tag.startswith("status-"):
                component["statusTags"].add(tag)
        if entry.get("type") == "docs" and entry.get("name") == "Docs":
            component["docsId"] = entry["id"]
            component["docsUrl"] = iframe_url(entry["id"], "docs")
        elif entry.get("type") == "story":
            component["stories"].append({
                "id": entry["id"],
                "name": entry.get("name", ""),
                "url": iframe_url(entry["id"], "story"),
            })

    existing = load_existing(args.output)
    components = []
    for title in sorted(grouped):
        component = grouped[title]
        component["statusTags"] = sorted(component["statusTags"])
        tags = set(component["statusTags"])
        component["status"] = (
            "mixed" if len(tags) > 1 else
            tags.pop().removeprefix("status-") if tags else "unspecified"
        )
        component["stories"].sort(key=lambda item: item["name"])
        component["storyCount"] = len(component["stories"])
        old = existing.get(title, {})
        for field, default in PRESERVED_FIELDS.items():
            value = old.get(field, default)
            component[field] = value.copy() if isinstance(value, list) else value
        components.append(component)

    result = {
        "schemaVersion": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": {
            "type": "public-storybook-index",
            "baseUrl": BASE_URL,
            "indexUrl": args.index_url,
            "indexVersion": index.get("v"),
        },
        "fieldPolicy": {
            "verifiedFromIndex": ["name", "category", "title", "docsId", "docsUrl", "statusTags", "stories"],
            "unknownUnlessSeparatelyVerified": ["packageName", "importName", "publicProps", "figmaNodeIds"],
            "nullMeaning": "Not verified; never infer the value from the component name.",
            "statusWarning": "Draft Stories are implementation references, not approved or stable API contracts.",
        },
        "componentCount": len(components),
        "components": components,
    }
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(components)} components to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
