#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate the 1216v1 register update graphic in static and animated SVG forms."""

from __future__ import annotations

import argparse
import hashlib
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from html import escape
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
SITE_ROOT = BASE.parent
DATA_PATH = BASE / "data" / "register_update_1216v1.json"
NAME = "register_update_1216v1.svg"
GENERATOR_REVISION = "2026-12-24-r3"
sys.path.insert(0, str(BASE))
from _siteio import write_text_lf

COLORS = {
    "paper": "#f4f1ea",
    "surface": "#fffdf7",
    "text": "#1c2534",
    "muted": "#5b6675",
    "amber": "#b45309",
    "amber_soft": "#f7e8d4",
    "teal": "#0e7490",
    "teal_soft": "#dceff0",
    "line": "#ddd6c8",
    "chip": "#efe9db",
}


def text_node(x, y, value, size=15, color=None, weight=400, family="sans"):
    fill = color or COLORS["text"]
    font = "IBM Plex Mono, Consolas, monospace" if family == "mono" else "Segoe UI, Microsoft YaHei, sans-serif"
    return (
        f'<text x="{x}" y="{y}" fill="{fill}" font-family="{font}" '
        f'font-size="{size}" font-weight="{weight}">{escape(str(value))}</text>'
    )


def validate(data):
    if data.get("version") != "1216v1" or len(data.get("items", [])) != 3:
        raise SystemExit("FAIL: expected three 1216v1 register items")
    seen = set()
    for item in data["items"]:
        if item["id"] in seen:
            raise SystemExit(f"FAIL: duplicate item id {item['id']}")
        seen.add(item["id"])
        if not (0 <= int(item["bit"]) <= 7):
            raise SystemExit(f"FAIL: invalid bit for {item['name']}")
        if not item.get("source_cells") or not item.get("rtl_signal"):
            raise SystemExit(f"FAIL: missing source evidence for {item['name']}")
    vbk_sel = next(item for item in data["items"] if item["id"] == "vbk_en_sel1")
    if vbk_sel["address"] != "0X28" or vbk_sel["bit"] != 6:
        raise SystemExit("FAIL: VBK_EN_SEL1 must follow the main table and RTL at 0X28[6]")
    if vbk_sel["conflict"]["unlock_reset_exception_list"] != "0X2C":
        raise SystemExit("FAIL: missing workbook conflict record for VBK_EN_SEL1")


def render_item(item, index, animated):
    y = 156 + index * 124
    accent = COLORS[item["accent"]]
    soft = COLORS["amber_soft" if item["accent"] == "amber" else "teal_soft"]
    row_class = ' class="arrival"' if animated else ""
    out = [
        f'<g id="item-{item["id"]}"{row_class}>',
        f'<rect x="48" y="{y}" width="1104" height="108" rx="15" fill="{COLORS["surface"]}" stroke="{COLORS["line"]}"/>',
        f'<rect x="48" y="{y}" width="5" height="108" rx="2.5" fill="{accent}"/>',
        f'<circle class="step-mark step-mark-{index + 1}" cx="76" cy="{y + 26}" r="5.5" fill="{accent}"/>',
        text_node(93, y + 31, f'{index + 1:02d} / {item["category"]}', 11, accent, 600, "mono"),
        text_node(76, y + 70, item["address"], 24, COLORS["text"], 600, "mono"),
        text_node(76, y + 91, f'dec {item["decimal"]}', 11, COLORS["muted"], 400, "mono"),
        text_node(220, y + 47, item["name"], 17, COLORS["text"], 650),
        text_node(220, y + 70, item["scope"], 12, COLORS["muted"], 500, "mono"),
        text_node(220, y + 91, item["summary"], 12, COLORS["muted"]),
    ]
    grid_x = 500
    cell_w = 58
    gap = 4
    for bit in range(7, -1, -1):
        x = grid_x + (7 - bit) * (cell_w + gap)
        selected = bit == int(item["bit"])
        fill = soft if selected else "#f8f6f0"
        stroke = accent if selected else COLORS["line"]
        cls = f' class="signal signal-{item["accent"]}"' if animated and selected else ""
        out.append(
            f'<rect x="{x}" y="{y + 19}" width="{cell_w}" height="68" rx="8" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{2 if selected else 1}"{cls}/>'
        )
        out.append(text_node(x + cell_w / 2, y + 35, f"b{bit}", 10, COLORS["muted"], 500, "mono").replace(
            f'x="{x + cell_w / 2}"', f'x="{x + cell_w / 2}" text-anchor="middle"'
        ))
        label = item["name"] if selected else "·"
        size = 9 if len(label) > 8 else (10 if selected else 16)
        out.append(text_node(x + cell_w / 2, y + 66, label, size, accent if selected else "#a39b8d", 600 if selected else 400).replace(
            f'x="{x + cell_w / 2}"', f'x="{x + cell_w / 2}" text-anchor="middle"'
        ))
    badge = "RSTN" if item["reset"] == "RSTN" else "CHECKSUM"
    badge_x = 1012
    badge_w = 74 if badge == "RSTN" else 92
    out.extend([
        f'<rect x="{badge_x}" y="{y + 25}" width="{badge_w}" height="25" rx="12.5" fill="{soft}"/>',
        text_node(badge_x + badge_w / 2, y + 42, badge, 10, accent, 600, "mono").replace(
            f'x="{badge_x + badge_w / 2}"', f'x="{badge_x + badge_w / 2}" text-anchor="middle"'
        ),
        "</g>",
    ])
    return "\n".join(out)


def render(data, fingerprint, animated=False):
    title = "1216v1 · 寄存器表变更对照"
    out = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="690" viewBox="0 0 1200 690" role="img" aria-labelledby="title desc">',
        "<title id=\"title\">1216v1 register update</title>",
        "<desc id=\"desc\">Three register items, their bit positions, reset treatment, checksum protection, and one workbook address conflict.</desc>",
        f"<!-- source-fingerprint: {fingerprint} -->",
        f'<rect width="1200" height="690" fill="{COLORS["paper"]}"/>',
    ]
    if animated:
        out.append("""<style>
.arrival{opacity:0;animation:arrival .72s cubic-bezier(.16,1,.3,1) forwards}
#item-vbk_en{animation-delay:.12s}#item-vbk_en_sel1{animation-delay:.28s}#item-vsync_sel{animation-delay:.44s}
@keyframes arrival{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
.signal-amber{animation:signalAmber 4.8s ease-in-out .3s infinite}
.signal-teal{animation:signalTeal 5.4s ease-in-out .9s infinite}
@keyframes signalAmber{0%,100%{opacity:.88;filter:drop-shadow(0 0 0 rgba(180,83,9,0))}50%{opacity:1;filter:drop-shadow(0 0 5px rgba(180,83,9,.48))}}
@keyframes signalTeal{0%,100%{opacity:.88;filter:drop-shadow(0 0 0 rgba(14,116,144,0))}50%{opacity:1;filter:drop-shadow(0 0 5px rgba(14,116,144,.48))}}
.step-mark{opacity:.3;animation:stepMark 6s ease-in-out infinite}
.step-mark-1{animation-delay:0s}.step-mark-2{animation-delay:2s}.step-mark-3{animation-delay:4s}
@keyframes stepMark{0%,12%,100%{opacity:.3}5%,9%{opacity:1;filter:drop-shadow(0 0 4px currentColor)}}
@media(prefers-reduced-motion:reduce){.arrival,.signal-amber,.signal-teal,.step-mark{animation:none!important;opacity:1!important;filter:none!important}}
</style>""")
    out.extend([
        text_node(58, 48, "LC_CPUWR  /  REGISTER AUDIT  /  2026-12-16", 11, COLORS["teal"], 600, "mono"),
        text_node(58, 94, title, 30, COLORS["text"], 700),
        text_node(58, 119, "两项 unlock reset 豁免 + 一项 checksum 保护字段", 13, COLORS["muted"]),
    ])
    out.extend(render_item(item, i, animated) for i, item in enumerate(data["items"]))
    out.extend([
        f'<rect x="48" y="546" width="1104" height="72" rx="12" fill="{COLORS["amber_soft"]}" stroke="#e8c69e"/>',
        text_node(70, 574, "SPEC CHECK", 11, COLORS["amber"], 700, "mono"),
        text_node(70, 599, "地址冲突：例外清单记为 0X2C，主表与 RTL 为 0X28[6]。", 13, COLORS["text"], 600),
        text_node(58, 652, "SOURCE  HK1V11 Register table · 2026-12-16   /   RTL 1216v1", 10, COLORS["muted"], 500, "mono"),
        "</svg>",
        "",
    ])
    return "\n".join(out)


def text_multiset(svg):
    root = ET.fromstring(svg)
    return Counter((element.text or "").strip() for element in root.iter() if element.tag.endswith("text"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="write to an isolated output root containing svg/ and anim/")
    parser.add_argument("--check", action="store_true", help="compare generated SVGs with the current site files")
    parser.add_argument("--allow-drift", action="store_true", help="allow replacement when the source fingerprint changed")
    args = parser.parse_args()
    if args.check and (args.out or args.allow_drift):
        parser.error("--check cannot be combined with --out or --allow-drift")
    data_bytes = DATA_PATH.read_bytes()
    import json
    data = json.loads(data_bytes.decode("utf-8"))
    validate(data)
    fingerprint = hashlib.sha256(data_bytes + GENERATOR_REVISION.encode("ascii")).hexdigest()
    static = render(data, fingerprint, animated=False)
    anim = render(data, fingerprint, animated=True)
    if text_multiset(static) != text_multiset(anim):
        raise SystemExit("FAIL: static and animated SVG text differs")
    root = args.out.resolve() if args.out else SITE_ROOT
    destinations = {
        root / "images" / "svg" / NAME: static,
        root / "images" / "anim" / NAME: anim,
    }
    if args.check:
        missing = [str(path) for path in destinations if not path.is_file()]
        mismatched = [str(path) for path, expected in destinations.items()
                      if path.is_file() and path.read_text(encoding="utf-8") != expected]
        if missing or mismatched:
            for path in missing:
                print(f"FAIL missing {path}")
            for path in mismatched:
                print(f"FAIL drift {path}")
            return 1
        print("PASS: generated static and animated SVGs match the site")
        return 0
    for path, content in destinations.items():
        if path.exists() and not args.allow_drift:
            existing = path.read_text(encoding="utf-8")
            found = re.search(r"source-fingerprint:\s*([0-9a-f]{64})", existing)
            expected = re.search(r"source-fingerprint:\s*([0-9a-f]{64})", content)
            if found and expected and found.group(1) != expected.group(1):
                raise SystemExit(f"DRIFT {path}; rerun with --allow-drift after review")
        if path.exists() and path.read_text(encoding="utf-8") == content:
            print(f"SKIPPED {path}")
        else:
            write_text_lf(path, content)
            print(f"WRITTEN {path}")
    print("PASS: static and animated SVGs generated from the same register data")
    return 0


if __name__ == "__main__":
    sys.exit(main())

# ymzhu 2026-12-24 18:14
