#!/usr/bin/env python3
"""Generate the 1224 RX_CLK sampling-edge shift-window diagrams from PT and SDC."""
from __future__ import annotations

import argparse
import csv
import html
import re
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]
DEFAULT_SDC = Path(r"E:\project\HK1V11\SYNTHESIS\top\sta\pre\sdc_pr\HK1V11_digital_top.tcl")
DEFAULT_PHY = Path(r"E:\project\HK1V11\SYNTHESIS\top\sta\post\pt\summary\latest\report_phy_busskew.csv")
PAPER = "#fffdf7"
INK = "#1c2534"
MUTED = "#687386"
LINE = "#ddd6c8"
BLUE = "#245fbe"
BLUE_PALE = "#e8f1fd"
TEAL = "#0e7490"
TEAL_PALE = "#e4f1f2"
RED = "#a3332b"
AMBER = "#b45309"
BG = "#f4f1ea"


def number_set(pattern: str, text: str, label: str) -> float:
    values = {float(item) for item in re.findall(pattern, text, flags=re.I)}
    if len(values) != 1:
        raise ValueError(f"expected one {label} value, found {sorted(values)}")
    return values.pop()


def read_constraints(path: Path) -> tuple[float, float, float, float]:
    text = path.read_text(encoding="utf-8", errors="replace")
    setup_uncertainty = number_set(
        r"set_clock_uncertainty\s+-setup\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s+\[get_clocks\s+\{RX_CLK\}\]",
        text,
        "RX_CLK setup uncertainty",
    )
    hold_uncertainty = number_set(
        r"set_clock_uncertainty\s+-hold\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s+\[get_clocks\s+\{RX_CLK\}\]",
        text,
        "RX_CLK hold uncertainty",
    )
    max_delay = number_set(
        r"set_input_delay\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s+-clock\s+\[get_clocks\s+\{RX_CLK\}\]\s+-max\s+\[get_ports\s+\{dout_lane\[\d+\]\}\]",
        text,
        "dout_lane max input delay",
    )
    min_delay = number_set(
        r"set_input_delay\s+([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s+-clock\s+\[get_clocks\s+\{RX_CLK\}\]\s+-min\s+\[get_ports\s+\{dout_lane\[\d+\]\}\]",
        text,
        "dout_lane min input delay",
    )
    return setup_uncertainty, hold_uncertainty, max_delay, min_delay


def read_metrics(path: Path, setup_uncertainty: float, hold_uncertainty: float,
                 max_delay: float, min_delay: float) -> list[dict[str, float | str]]:
    with path.open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.reader(stream))
    corners = [item.strip() for item in rows[0][1:]]
    keyed = {row[0].strip(): row[1:] for row in rows[1:] if row}
    setup = keyed["report_timing_rx0_00_max.rpt"]
    hold = keyed["report_timing_rx0_00_min.rpt"]
    result = []
    for corner, setup_slack, hold_slack in zip(corners, setup, hold):
        setup_value, hold_value = float(setup_slack), float(hold_slack)
        result.append({
            "corner": corner,
            "setup_slack": setup_value,
            "hold_slack": hold_value,
            "left": setup_value + max_delay + setup_uncertainty,
            "right": hold_value - min_delay + hold_uncertainty,
        })
    if len(result) != 10:
        raise ValueError(f"expected 10 corners, found {len(result)}")
    return result


def build_svg(rows: list[dict[str, float | str]], setup_uncertainty: float,
              hold_uncertainty: float, max_delay: float, min_delay: float,
              animated: bool) -> str:
    left_row = min(rows, key=lambda row: float(row["left"]))
    right_row = min(rows, key=lambda row: float(row["right"]))
    left_min = float(left_row["left"])
    right_min = float(right_row["right"])
    width, height = 1660, 990
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="HK1V11 1224 RX_CLK sampling edge shift window">']
    if animated:
        out.append("""<style>
.bar{transform-box:fill-box;transform-origin:left center;animation:grow .55s ease-out both}
@keyframes grow{from{transform:scaleX(.04);opacity:.45}to{transform:scaleX(1);opacity:1}}
@media(prefers-reduced-motion:reduce){.bar{animation:none!important}}
</style>""")
    out += [
        f'<rect width="{width}" height="{height}" fill="{BG}"/>',
        f'<text x="28" y="34" fill="{AMBER}" font-family="Consolas,Microsoft YaHei,sans-serif" font-size="13" letter-spacing="1.1">HK1V11 / TOSIGNOFF / RX_CLK SHIFT WINDOW / 1224V0 / 10 CORNERS</text>',
        f'<text x="28" y="75" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="30" font-weight="700">采样时钟偏移容限 <tspan fill="{MUTED}" font-size="20" font-weight="400">当前 PT 与 SDC 逐角换算</tspan></text>',
        f'<rect x="28" y="102" width="1604" height="355" rx="12" fill="{PAPER}" stroke="{LINE}" stroke-width="2"/>',
        f'<text x="56" y="143" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="21" font-weight="700">① 全角保守窗口 · 以最先碰界角作为左右边界</text>',
    ]
    # The central data-valid window is explicitly schematic, as in the earlier figure.
    x0, x1 = 178, 1515
    vmin, vmax = -1.35, 1.05
    def tx(value: float) -> float:
        return x0 + (value - vmin) / (vmax - vmin) * (x1 - x0)
    axis_y = 326
    out.extend([
        f'<line x1="{tx(-left_min):.1f}" y1="190" x2="{tx(-left_min):.1f}" y2="{axis_y + 14}" stroke="{RED}" stroke-width="3" stroke-dasharray="8 6"/>',
        f'<line x1="{tx(right_min):.1f}" y1="190" x2="{tx(right_min):.1f}" y2="{axis_y + 14}" stroke="{RED}" stroke-width="3" stroke-dasharray="8 6"/>',
        f'<line x1="{tx(0):.1f}" y1="226" x2="{tx(-left_min):.1f}" y2="226" stroke="{BLUE}" stroke-width="5"/>',
        f'<path d="M {tx(-left_min):.1f} 226 l 18 -10 v 20 z" fill="{BLUE}"/>',
        f'<line x1="{tx(0):.1f}" y1="260" x2="{tx(right_min):.1f}" y2="260" stroke="{TEAL}" stroke-width="5"/>',
        f'<path d="M {tx(right_min):.1f} 260 l -18 -10 v 20 z" fill="{TEAL}"/>',
        f'<text x="{tx(-0.68):.1f}" y="202" text-anchor="middle" fill="{BLUE}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="21" font-weight="700">← 左移最小容限 {left_min:.6f} ns</text>',
        f'<text x="{tx(-0.68):.1f}" y="250" text-anchor="middle" fill="{MUTED}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="14">{html.escape(str(left_row["corner"]))} · setup 先碰界</text>',
        f'<text x="{tx(0.65):.1f}" y="202" text-anchor="middle" fill="{TEAL}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="21" font-weight="700">右移最小容限 {right_min:.6f} ns →</text>',
        f'<text x="{tx(0.65):.1f}" y="284" text-anchor="middle" fill="{MUTED}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="14">{html.escape(str(right_row["corner"]))} · hold 先碰界</text>',
        f'<rect x="{tx(-0.25):.1f}" y="292" width="{tx(0.25)-tx(-0.25):.1f}" height="26" rx="4" fill="{TEAL}" opacity=".78"/>',
        f'<text x="{tx(0):.1f}" y="311" text-anchor="middle" fill="{PAPER}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="13">示意数据窗</text>',
        f'<line x1="{x0}" y1="{axis_y}" x2="{x1}" y2="{axis_y}" stroke="{INK}" stroke-width="2"/>',
    ])
    for tick in range(-125, 101, 25):
        value = tick / 100
        x = tx(value)
        out.append(f'<line x1="{x:.1f}" y1="{axis_y}" x2="{x:.1f}" y2="{axis_y+9}" stroke="{MUTED}"/>')
        out.append(f'<text x="{x:.1f}" y="{axis_y+31}" text-anchor="middle" fill="{MUTED}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="13">{value:+.2f}</text>')
    out.extend([
        f'<text x="{tx(-left_min)+12:.1f}" y="{axis_y+56}" text-anchor="start" fill="{RED}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="14" font-weight="700">−{left_min:.6f} · setup 边界</text>',
        f'<text x="{tx(right_min)-12:.1f}" y="{axis_y+56}" text-anchor="end" fill="{RED}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="14" font-weight="700">+{right_min:.6f} · hold 边界</text>',
        f'<rect x="56" y="394" width="1548" height="43" rx="7" fill="{BG}" stroke="{LINE}"/>',
        f'<text x="76" y="421" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="13">左移容限 = rx0_00_max + {max_delay:.2f} ns（max input delay）+ {setup_uncertainty:.2f} ns（setup uncertainty）</text>',
        f'<text x="820" y="421" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="13">右移容限 = rx0_00_min − ({min_delay:.2f} ns)（min input delay）+ {hold_uncertainty:.2f} ns（hold uncertainty）</text>',
        f'<rect x="28" y="479" width="1604" height="475" rx="12" fill="{PAPER}" stroke="{LINE}" stroke-width="2"/>',
        f'<text x="56" y="521" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="21" font-weight="700">② 逐角容限 · RX_CLK input port → FF，PBA summary</text>',
        f'<rect x="732" y="505" width="18" height="14" rx="2" fill="{BLUE}"/><text x="760" y="518" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="14">左移 / setup 侧</text>',
        f'<rect x="895" y="505" width="18" height="14" rx="2" fill="{TEAL}"/><text x="923" y="518" fill="{INK}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="14">右移 / hold 侧</text>',
        f'<line x1="1092" y1="512" x2="1122" y2="512" stroke="{RED}" stroke-width="2" stroke-dasharray="6 4"/><text x="1132" y="518" fill="{RED}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="14">全角保守下限</text>',
    ])
    # Bar region with 0–3.2 ns scale. Each corner has paired bars and exact labels.
    bx0, bx1, by_top, by_bottom = 145, 1570, 610, 860
    scale_max = 3.2
    def by(value: float) -> float:
        return by_bottom - value / scale_max * (by_bottom - by_top)
    for tick in range(0, 33, 4):
        value = tick / 10
        y = by(value)
        out.append(f'<line x1="{bx0}" y1="{y:.1f}" x2="{bx1}" y2="{y:.1f}" stroke="{LINE}" stroke-width="1"/>')
        out.append(f'<text x="{bx0-16}" y="{y+5:.1f}" text-anchor="end" fill="{MUTED}" font-family="Consolas,Microsoft YaHei,sans-serif" font-size="12">{value:.1f}</text>')
    out.append(f'<line x1="{bx0}" y1="{by(left_min):.1f}" x2="{bx1}" y2="{by(left_min):.1f}" stroke="{RED}" stroke-width="2" stroke-dasharray="7 5" opacity=".7"/>')
    out.append(f'<line x1="{bx0}" y1="{by(right_min):.1f}" x2="{bx1}" y2="{by(right_min):.1f}" stroke="{RED}" stroke-width="2" stroke-dasharray="7 5" opacity=".7"/>')
    group_w = (bx1 - bx0) / len(rows)
    for index, row in enumerate(rows):
        center = bx0 + group_w * (index + 0.5)
        left = float(row["left"])
        right = float(row["right"])
        delay = f' style="animation-delay:{index*0.055:.3f}s"' if animated else ""
        for value, x, color in ((left, center - 25, BLUE), (right, center + 3, TEAL)):
            y = by(value)
            out.append(f'<rect class="bar"{delay} x="{x:.1f}" y="{y:.1f}" width="22" height="{by_bottom-y:.1f}" rx="3" fill="{color}"/>')
            out.append(f'<text x="{x+11:.1f}" y="{y-8:.1f}" text-anchor="middle" fill="{color}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="12" font-weight="700">{value:.2f}</text>')
        name = str(row["corner"]).replace("_125", "").replace("_m40", "").replace("_25", "")
        out.append(f'<text x="{center:.1f}" y="{by_bottom+29}" text-anchor="middle" fill="{INK}" font-family="Microsoft YaHei,Consolas,sans-serif" font-size="12">{html.escape(name)}</text>')
    out += [
        f'<text x="56" y="920" fill="{MUTED}" font-family="Microsoft YaHei,Arial,sans-serif" font-size="13">说明：数据窗为视觉示意；容限按 10 角逐角取最小值。结果是 RX_CLK port→FF 路径换算，不作为 PHY/SD skew 规格通过判定。</text>',
        f'<text x="56" y="941" fill="{MUTED}" font-family="Arial,Microsoft YaHei,sans-serif" font-size="12">Source: report_phy_busskew.csv · report_timing_rx0_00_max/min.rpt · pre-PT SDC · 2026-12-24</text>',
        f'<rect x="1" y="1" width="{width-2}" height="{height-2}" fill="none" stroke="{LINE}"/>',
        "</svg>",
    ]
    return "\n".join(out) + "\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdc", type=Path, default=DEFAULT_SDC)
    parser.add_argument("--phy-csv", type=Path, default=DEFAULT_PHY)
    parser.add_argument("--out", type=Path, default=SITE / "images")
    args = parser.parse_args()
    setup_uncertainty, hold_uncertainty, max_delay, min_delay = read_constraints(args.sdc)
    rows = read_metrics(args.phy_csv, setup_uncertainty, hold_uncertainty, max_delay, min_delay)
    outputs = {
        "svg/76_signoff_shift_window_1224.svg": build_svg(rows, setup_uncertainty, hold_uncertainty, max_delay, min_delay, False),
        "anim/76_signoff_shift_window_1224.svg": build_svg(rows, setup_uncertainty, hold_uncertainty, max_delay, min_delay, True),
    }
    for relative, content in outputs.items():
        target = args.out / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8", newline="\n")
        print(f"WRITTEN {target}")
    left = min(rows, key=lambda row: float(row["left"]))
    right = min(rows, key=lambda row: float(row["right"]))
    print(f"PASS corners={len(rows)} RX_CLK setup_uncertainty={setup_uncertainty:.3f} hold_uncertainty={hold_uncertainty:.3f} max_delay={max_delay:.3f} min_delay={min_delay:.3f}")
    print(f"PASS left={float(left['left']):.6f}ns corner={left['corner']} right={float(right['right']):.6f}ns corner={right['corner']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

# ymzhu 2026-12-24 19:03
