#!/usr/bin/env python3
"""Build the five TOSIGNOFF 1228V2 summary tables from the accepted PT CSV files."""
from __future__ import annotations

import argparse
import csv
import html
import re
import sys
from pathlib import Path

DATA = Path(r"E:\project\HK1V11\SYNTHESIS\top\sta\post\pt\summary\latest")
DEFAULT_OUT = Path(__file__).resolve().parents[1]
WIDTH = 1660
LABEL_W = 410
COL_W = 123
TITLE_H = 72
HEAD_H = 50
ROW_H = 38
PAPER = "#fffdf7"
INK = "#1c2534"
TEAL = "#0e7490"
TEAL_PALE = "#e4f1f2"
BLUE = "#245fbe"
BLUE_PALE = "#e8f1fd"
AMBER = "#b45309"
RED = "#9b2c20"
RED_PALE = "#fbe8e2"
LINE = "#ddd6c8"
MUTED = "#687386"


def read_csv(path: Path) -> list[list[str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as stream:
        return [row for row in csv.reader(stream) if row and any(cell.strip() for cell in row)]


def fmt(value: str) -> str:
    try:
        return f"{float(value):+.6f}"
    except ValueError:
        return value.strip() or "—"


def paired_rows(filename: str) -> tuple[list[str], list[tuple[str, list[tuple[str, str]]]]]:
    rows = read_csv(DATA / filename)
    corners = [rows[0][i] for i in range(2, len(rows[0]), 2)]
    result = []
    for row in rows[2:]:
        # Each data row starts with one report label, then count/value pairs.
        if len(row) < 1 + len(corners) * 2:
            continue
        cells = []
        for index in range(len(corners)):
            count = int(float(row[1 + index * 2] or 0))
            value = float(row[2 + index * 2] or 0)
            display = ("—" if not count and not value and row[0].strip() in {"setup.rpt", "hold.rpt"} else fmt(str(value))) + (f"  ·{count}" if count else "")
            state = "bad" if count > 0 or value < 0 else "positive" if value > 0 else "zero"
            cells.append((display, state))
        result.append((row[0].strip(), cells))
    return corners, result


def plain_rows(filename: str, windowed: bool = False) -> tuple[list[str], list[tuple[str, list[tuple[str, str]]]]]:
    rows = read_csv(DATA / filename)
    corners = [cell.strip() for cell in rows[0][1:11]]
    result = []
    for row in rows[1:]:
        if len(row) < 11:
            continue
        label = row[0].strip()
        window = re.search(r"\[\s*([-+\d.]+)\s*:\s*([-+\d.]+)\s*\]", label)
        if windowed and not window:
            continue
        cells = []
        for raw in row[1:11]:
            value = float(raw)
            if window:
                low, high = map(float, window.groups())
                state = "outside" if value < low or value > high else "within"
            else:
                state = "neutral"
            cells.append((fmt(raw), state))
        result.append((label, cells))
    return corners, result


def table_svg(title: str, subtitle: str, corners: list[str], rows: list[tuple[str, list[tuple[str, str]]]], animated: bool, positive_blue: bool = False) -> str:
    width = LABEL_W + COL_W * len(corners) + 2
    height = TITLE_H + HEAD_H + ROW_H * len(rows) + 2
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{html.escape(title)}">']
    if animated:
        out.append("""<style><![CDATA[
.row{opacity:0;animation:arrive .42s ease forwards}
.pulse{animation:signal 1.8s ease-in-out infinite}
@keyframes arrive{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@keyframes signal{0%,100%{opacity:1}50%{opacity:.56}}
@media(prefers-reduced-motion:reduce){.row,.pulse{animation:none!important;opacity:1!important}}
]]></style>""")
    out.append(f'<rect width="{width}" height="{height}" fill="{PAPER}"/>')
    out.append(f'<rect width="{width}" height="{TITLE_H}" fill="{INK}"/>')
    out.append(f'<rect width="7" height="{TITLE_H}" fill="{TEAL}"/>')
    out.append(f'<text x="24" y="30" fill="{PAPER}" font-family="Arial, Microsoft YaHei, sans-serif" font-size="21" font-weight="700">{html.escape(title)}</text>')
    out.append(f'<text x="24" y="54" fill="#c7d2df" font-family="Arial, Microsoft YaHei, sans-serif" font-size="13">TOSIGNOFF 1228V2 · {html.escape(subtitle)}</text>')
    out.append(f'<rect y="{TITLE_H}" width="{width}" height="{HEAD_H}" fill="#e8e4da"/>')
    out.append(f'<text x="18" y="{TITLE_H + 31}" fill="{MUTED}" font-family="Arial, Microsoft YaHei, sans-serif" font-size="13" font-weight="700">SUMMARY GROUP</text>')
    for i, corner in enumerate(corners):
        x = LABEL_W + i * COL_W + COL_W / 2
        out.append(f'<text x="{x:.1f}" y="{TITLE_H + 31}" text-anchor="middle" fill="{INK}" font-family="Arial, Microsoft YaHei, sans-serif" font-size="12" font-weight="700">{html.escape(corner)}</text>')
    for ri, (label, cells) in enumerate(rows):
        y = TITLE_H + HEAD_H + ri * ROW_H
        summary = label.endswith(".rpt")
        klass = ' class="row" style="animation-delay:%.3fs"' % min(ri * 0.018, 0.6) if animated else ""
        fill = "#f1eee6" if summary else (PAPER if ri % 2 == 0 else "#f8f6f0")
        out.append(f'<g{klass}><rect x="0" y="{y}" width="{width}" height="{ROW_H}" fill="{fill}"/>')
        if summary:
            out.append(f'<rect x="0" y="{y}" width="5" height="{ROW_H}" fill="{AMBER}"/>')
        out.append(f'<text x="18" y="{y + 25}" fill="{INK}" font-family="IBM Plex Mono, Consolas, monospace" font-size="14" font-weight="{700 if summary else 400}">{html.escape(label)}</text>')
        for ci, (display, state) in enumerate(cells):
            x = LABEL_W + ci * COL_W
            fills = {"bad": RED_PALE, "outside": RED_PALE, "within": BLUE_PALE}
            if state == "positive" and positive_blue:
                fills[state] = BLUE_PALE
            elif state == "zero":
                fills[state] = BLUE_PALE if positive_blue else TEAL_PALE
            if state in fills:
                out.append(f'<rect x="{x + 2}" y="{y + 3}" width="{COL_W - 4}" height="{ROW_H - 6}" rx="5" fill="{fills[state]}"/>')
            is_summary_flag = summary and (state in {"bad", "positive"} or display not in {"+0.000000", "0.000000"})
            pulse = ' class="pulse"' if animated and is_summary_flag else ""
            blue = state == "within" or (positive_blue and state in {"positive", "zero"})
            color = RED if state in {"bad", "outside"} else BLUE if blue else TEAL if state == "zero" else INK
            out.append(f'<text{pulse} x="{x + COL_W / 2:.1f}" y="{y + 25}" text-anchor="middle" fill="{color}" font-family="IBM Plex Mono, Consolas, monospace" font-size="13" font-weight="{700 if state in {"bad", "outside"} or summary else 400}">{html.escape(display)}</text>')
        out.append("</g>")
    grid_top = TITLE_H
    out.append(f'<line x1="{LABEL_W}" y1="{grid_top}" x2="{LABEL_W}" y2="{height}" stroke="{LINE}"/>')
    for i in range(len(corners) + 1):
        x = LABEL_W + i * COL_W
        out.append(f'<line x1="{x}" y1="{grid_top}" x2="{x}" y2="{height}" stroke="{LINE}" stroke-opacity=".72"/>')
    out.append(f'<rect x="1" y="1" width="{width - 2}" height="{height - 2}" fill="none" stroke="{LINE}"/>')
    out.append("</svg>")
    return "\n".join(out) + "\n"


def render() -> dict[str, str]:
    paired = {
        "71_signoff_setup_1228V2.svg": ("Setup · PBA path summary", "VIOLATION COUNT · WORST SLACK / ns", *paired_rows("report_setup.csv")),
        "72_signoff_hold_1228V2.svg": ("Hold · PBA path summary", "VIOLATION COUNT · WORST SLACK / ns", *paired_rows("report_hold.csv")),
        "73_signoff_drv_1228V2.svg": ("DRV · max capacitance, transition and pulse width", "COUNT · WORST SLACK / capacitance pF; others ns", *paired_rows("report_trans.csv")),
    }
    plain = {
        "74_signoff_phy_skew_1228V2.svg": ("PHY bus skew · raw summary values", "PBA SUMMARY · ns", *plain_rows("report_phy_busskew.csv")),
        "75_signoff_sd_margin_1228V2.svg": ("SD bus skew · margin against limits", "PBA SUMMARY · ns · red cells are outside the row window", *plain_rows("report_sd_busskew.csv", True)),
    }
    specs = {**paired, **plain}
    result = {}
    for name, (title, subtitle, corners, rows) in specs.items():
        positive_blue = name.startswith(("71_", "72_"))
        result[f"svg/{name}"] = table_svg(title, subtitle, corners, rows, False, positive_blue)
        result[f"anim/{name}"] = table_svg(title, subtitle, corners, rows, True, positive_blue)
    return result


def main() -> int:
    global DATA
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=DATA)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--allow-drift", action="store_true")
    args = parser.parse_args()
    DATA = args.data.resolve()
    if not DATA.is_dir():
        print(f"FAIL missing source directory: {DATA}")
        return 1
    outputs = render()
    failed = False
    for rel, content in outputs.items():
        target = args.out / rel
        expected = content.encode("utf-8")
        current = target.read_bytes() if target.exists() else None
        if args.check:
            state = "PASS" if current == expected else "DRIFT"
            print(f"{state} {target}")
            failed |= current != expected
            continue
        if current == expected:
            print(f"SKIPPED {target}")
            continue
        if current is not None and not args.allow_drift:
            print(f"DRIFT {target}; rerun with --allow-drift after review")
            failed = True
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(expected)
        print(f"WRITTEN {target}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())

# ymzhu 2026-12-28 18:28
