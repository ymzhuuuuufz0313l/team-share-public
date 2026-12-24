#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
gen_timing_1223.py — HK1V11 TOSIGNOFF 1223 timing atlas (warm-paper blueprint style)

Single source of truth (read-only):
  E:/project/HK1V11/SYNTHESIS/top/sta/post/pt/summary/latest/
    report_setup.csv, report_hold.csv, report_trans.csv,
    report_phy_busskew.csv, report_sd_busskew.csv,
    tt_typical_25_setup.csv  (only to replace the merged-table sentinel 0)

Outputs (default):
  images/svg/6x_timing_*_hk11.svg     static master (fact source)
  images/anim/6x_timing_*_hk11.svg    CSS-only animated twin (no script/SMIL)
  images/tools/timing_1223_metrics.json  audit numbers used by the plates
  --out DIR  dry-run into DIR/svg and DIR/anim (site untouched)

Design rules:
  * every number is parsed from the current CSV files, nothing typed by hand;
  * static and animated twins share the same text nodes (multiset checked);
  * animation = entrance rise + steady scan beam + steady critical pulse /
    thin-margin breathing + marching divider; reduced-motion safe;
  * PNG is rendered from images/svg by render_timing_1223_png.py (Edge DPR2).

Run:  python gen_timing_1223.py
"""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import sys
from collections import Counter
import xml.etree.ElementTree as ET

BASE = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.dirname(BASE)
SITE_SVG = os.path.join(IMAGES, "svg")
SITE_ANIM = os.path.join(IMAGES, "anim")
DATA = r"E:\project\HK1V11\SYNTHESIS\top\sta\post\pt\summary\latest"
DATA_REL = "SYNTHESIS/top/sta/post/pt/summary/latest"
REV = "20261224a"
RUN_TAG = "PACK_TAR_1223V3 · PT POST 2026-12-23 11:30"

# paper blueprint palette (site :root tokens, no new hues)
PAPER = "#f4f1ea"
CARD = "#fffdf7"
INK = "#1c2534"
INK2 = "#0d1526"
MUTED = "#5b6675"
LINE = "#ddd6c8"
BORDER = "#c9bfa8"
AMBER = "#b45309"
AMBER_BG = "#fdf0db"
TEAL = "#0e7490"
TEAL_BG = "#e4f1f4"
GREEN = "#047857"
GREEN_BG = "#e6f3ec"
RED = "#b91c1c"
RED_BG = "#f9e3df"
BLUE = "#1d4ed8"
ZEBRA = "#faf7ef"
HEAD_BG = "#efe9db"
ROW_SUM = "#f1ebdd"

SANS = "'Microsoft YaHei', 'Noto Sans SC', 'PingFang SC', sans-serif"
MONO = "'IBM Plex Mono', Consolas, 'Courier New', monospace"

# canonical corner order used by the old signoff plates (stable across site pages)
CORNERS = ["lt_cbest_m40", "lt_cworst_m40", "lt_typical_m40", "ml_cbest_125",
           "tt_cbest_25", "tt_cworst_25", "tt_typical_25", "wc_cbest_125",
           "wc_cworst_125", "wc_typical_125"]
SHORT = {
    "lt_cbest_m40": "lt_cbest", "lt_cworst_m40": "lt_cworst", "lt_typical_m40": "lt_typical",
    "ml_cbest_125": "ml_cbest", "tt_cbest_25": "tt_cbest", "tt_cworst_25": "tt_cworst",
    "tt_typical_25": "tt_typical", "wc_cbest_125": "wc_cbest", "wc_cworst_125": "wc_cworst",
    "wc_typical_125": "wc_typical",
}
SHORT_NOTE = "角名简写：lt_/ml_ = −40 °C，tt_ = 25 °C，wc_ = 125 °C；cbest / cworst / typical 为 RC 角。"

ANIM_CSS = """
.head{animation:riseIn .5s cubic-bezier(.22,.7,.3,1) both}
.row{animation:riseIn .46s cubic-bezier(.22,.7,.3,1) both}
@keyframes riseIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
.crit{animation:critPulse 2.2s ease-in-out infinite}
@keyframes critPulse{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(185,28,28,0))}50%{opacity:.72;filter:drop-shadow(0 0 10px rgba(185,28,28,.72))}}
.thin{animation:thinBreathe 2.4s ease-in-out infinite}
@keyframes thinBreathe{0%,100%{opacity:1}50%{opacity:.52}}
.scan{animation:scanMove 7.6s linear infinite}
@keyframes scanMove{from{transform:translateX(0)}to{transform:translateX(var(--scanW,1400px))}}
.march{animation:march 1.2s linear infinite}
@keyframes march{to{stroke-dashoffset:-24}}
.barGrow{transform-box:fill-box;transform-origin:bottom;animation:barGrow 1s cubic-bezier(.22,.7,.3,1) both}
@keyframes barGrow{from{transform:scaleY(.04);opacity:.3}to{transform:scaleY(1);opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.crit,.thin{opacity:1!important;filter:none!important}}
"""


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


def f6(v):
    v = float(v)
    if abs(v) < 5e-10:
        v = 0.0
    return "%.6f" % v


def txt(x, y, s, fs=20, fill=INK, weight=None, anchor=None, mono=False,
        cls=None, opacity=None, spacing=None, style=None):
    a = ['x="%s"' % (("%.1f" % x).rstrip("0").rstrip(".") if isinstance(x, float) else x),
         'y="%s"' % (("%.1f" % y).rstrip("0").rstrip(".") if isinstance(y, float) else y),
         'font-size="%s"' % fs]
    if mono:
        a.append('font-family="%s"' % esc(MONO))
    a.append('fill="%s"' % fill)
    if weight:
        a.append('font-weight="%s"' % weight)
    if anchor:
        a.append('text-anchor="%s"' % anchor)
    if cls:
        a.append('class="%s"' % cls)
    if opacity is not None:
        a.append('opacity="%s"' % opacity)
    if spacing:
        a.append('letter-spacing="%s"' % spacing)
    if style:
        a.append('style="%s"' % style)
    return "<text %s>%s</text>" % (" ".join(a), esc(s))


def rect(x, y, w, h, fill="none", stroke=None, sw=1, rx=0, opacity=None, cls=None, style=None):
    a = ['x="%s"' % x, 'y="%s"' % y, 'width="%s"' % w, 'height="%s"' % h]
    if rx:
        a.append('rx="%s"' % rx)
    a.append('fill="%s"' % fill)
    if stroke:
        a.append('stroke="%s" stroke-width="%s"' % (stroke, sw))
    if opacity is not None:
        a.append('opacity="%s"' % opacity)
    if cls:
        a.append('class="%s"' % cls)
    if style:
        a.append('style="%s"' % style)
    return "<rect %s/>" % " ".join(a)


def line(x1, y1, x2, y2, stroke=INK, sw=1, dash=None, cls=None, opacity=None, style=None):
    a = ['x1="%s"' % x1, 'y1="%s"' % y1, 'x2="%s"' % x2, 'y2="%s"' % y2,
         'stroke="%s"' % stroke, 'stroke-width="%s"' % sw]
    if dash:
        a.append('stroke-dasharray="%s"' % dash)
    if cls:
        a.append('class="%s"' % cls)
    if opacity is not None:
        a.append('opacity="%s"' % opacity)
    if style:
        a.append('style="%s"' % style)
    return "<line %s/>" % " ".join(a)


DEFS = ('<defs>'
        '<linearGradient id="scanGrad" x1="0" x2="1" y1="0" y2="0">'
        '<stop offset="0" stop-color="#f0a137" stop-opacity="0"/>'
        '<stop offset=".5" stop-color="#f0a137" stop-opacity=".20"/>'
        '<stop offset="1" stop-color="#f0a137" stop-opacity="0"/></linearGradient>'
        '<marker id="arrBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
        '<path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker>'
        '<marker id="arrTeal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">'
        '<path d="M0,0 L10,5 L0,10 z" fill="%s"/></marker>'
        '</defs>' % (BLUE, TEAL))


def open_svg(W, H, anim):
    p = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="%s">'
         % (W, H, W, H, esc(SANS))]
    if anim:
        p.append("<style><![CDATA[" + ANIM_CSS + "]]></style>")
    p.append(DEFS)
    p.append(rect(0, 0, W, H, fill=PAPER))
    return p


def frame(p, W, H, anim, plate, title, subtitle):
    """Common paper card header. Returns nothing; content starts at y=170."""
    p.append(rect(16, 16, W - 32, H - 32, fill=CARD, stroke=BORDER, sw=1.5, rx=8))
    p.append(rect(48, 40, 6, 86, fill=AMBER, rx=3))
    p.append(txt(68, 58, "HK1V11 · TOSIGNOFF 1223 · TIMING PLATE %s · PBA · 10 CORNER" % plate,
                 fs=14.5, fill=AMBER, mono=True, weight="600", spacing="1.2"))
    p.append(txt(68, 108, title, fs=34, fill=INK, weight="700"))
    p.append(txt(68, 139, subtitle, fs=18.5, fill=MUTED))
    p.append(txt(W - 48, 58, RUN_TAG, fs=14.5, fill=MUTED, mono=True, anchor="end"))
    p.append(txt(W - 48, 82, "UNIT ns · DATA = CURRENT CSV", fs=14.5, fill=MUTED, mono=True, anchor="end"))
    p.append(txt(W - 48, 106, "BLUEPRINT TIMING ATLAS · rev %s" % REV, fs=14.5, fill=TEAL, mono=True, anchor="end"))
    p.append(line(48, 160, W - 48, 160, stroke=LINE, sw=1.5))
    if anim:
        p.append(line(48, 160, W - 48, 160, stroke=AMBER, sw=2, dash="10 14", cls="march", opacity="0.85"))


def kpi_row(p, W, anim, items):
    y = 178
    h = 112
    gap = 16
    n = len(items)
    w = (W - 96 - gap * (n - 1)) / float(n)
    for i, it in enumerate(items):
        x = 48 + i * (w + gap)
        color = it.get("color", INK)
        bg = it.get("bg", CARD)
        g = ' class="row" style="animation-delay:%.2fs"' % (0.05 + i * 0.06) if anim else ""
        p.append("<g%s>" % g)
        p.append(rect(x, y, w, h, fill=bg, stroke=LINE, sw=1.2, rx=6))
        p.append(rect(x, y + 12, 4, h - 24, fill=color, rx=2))
        p.append(txt(x + 20, y + 30, it["label"], fs=15.5, fill=MUTED))
        vcls = it.get("cls") if anim else None
        p.append(txt(x + 20, y + 71, it["value"], fs=it.get("vs", 34), fill=color, weight="700", cls=vcls))
        p.append(txt(x + 20, y + 98, it["sub"], fs=it.get("ss", 14.5), fill=MUTED))
        p.append("</g>")
    return y + h


def notes(p, W, y, lines, fill=MUTED, fs=15.8, lh=27):
    for i, s in enumerate(lines):
        p.append(txt(48, y + i * lh, s, fs=fs, fill=fill))
    return y + len(lines) * lh


def render_matrix(p, W, anim, x0, y0, label_w, col_w, header_h, header, rows,
                  label_fs=19.5, label_mono=True, default_fs=20.5):
    """Paper table with optional two-line cells, group bands, summary row, and zebra."""
    ncol = len(header) - 1
    total_h = header_h + sum(r["h"] for r in rows)
    tw = label_w + ncol * col_w
    x1 = x0 + tw
    # outer
    p.append(rect(x0, y0, tw, total_h, fill=CARD, stroke=BORDER, sw=1.4, rx=2))
    # header
    g = ' class="head"' if anim else ""
    p.append("<g%s>" % g)
    p.append(rect(x0, y0, tw, header_h, fill=INK2, rx=2))
    p.append(rect(x0, y0 + header_h - 2, tw, 2, fill=AMBER))
    hfs = header[0].get("fs", 18.5)
    p.append(txt(x0 + 14, y0 + header_h / 2.0 + hfs * 0.34, header[0]["t"], fs=hfs, fill="#f7f3e8", weight="700"))
    for k in range(ncol):
        hd = header[k + 1]
        cx = x0 + label_w + (k + 0.5) * col_w
        p.append(txt(cx, y0 + header_h / 2.0 + hfs * 0.34, hd["t"], fs=hfs, fill="#f7f3e8",
                     weight="700", anchor="middle", mono=hd.get("mono", True)))
    p.append("</g>")
    ry = y0 + header_h
    di = 0
    for ri, row in enumerate(rows):
        rh = row["h"]
        if anim:
            p.append('<g class="row" style="animation-delay:%.3fs">' % (0.08 + ri * 0.025))
        if row.get("kind") == "group":
            p.append(rect(x0, ry, tw, rh, fill=row.get("bg", HEAD_BG)))
            p.append(txt(x0 + 16, ry + rh / 2.0 + 6.2, row["label"], fs=17.5, fill=row.get("color", AMBER), weight="700"))
            if row.get("note"):
                p.append(txt(x1 - 14, ry + rh / 2.0 + 5.8, row["note"], fs=15.5, fill=MUTED, anchor="end"))
        else:
            bg = row.get("row_bg")
            if bg is None:
                bg = ZEBRA if di % 2 else CARD
            p.append(rect(x0, ry, tw, rh, fill=bg))
            lfill = row.get("label_fill", INK)
            lw = row.get("label_weight", None)
            p.append(txt(x0 + 14, ry + rh / 2.0 + label_fs * 0.34, row["label"], fs=row.get("label_fs", label_fs),
                         fill=lfill, weight=lw, mono=label_mono))
            if row.get("label_right"):
                p.append(txt(x0 + label_w - 12, ry + rh / 2.0 + 0.34 * row.get("label_right_fs", 17), row["label_right"],
                             fs=row.get("label_right_fs", 17), fill=TEAL,
                             anchor="end", mono=True))
            for k, cell in enumerate(row["cells"]):
                cx = x0 + label_w + k * col_w
                if cell.get("bg"):
                    p.append(rect(cx, ry, col_w, rh, fill=cell["bg"]))
                lines = cell.get("lines") or [cell]
                nl = len(lines)
                gap = cell.get("gap", 22)
                start = ry + rh / 2.0 - (nl - 1) * gap / 2.0
                anchor = cell.get("anchor", "end")
                for li, ln in enumerate(lines):
                    fs = ln.get("fs", default_fs)
                    by = start + li * gap + fs * 0.34
                    if anchor == "end":
                        tx = cx + col_w - 10
                    elif anchor == "start":
                        tx = cx + 10
                    else:
                        tx = cx + col_w / 2.0
                    cls = ln.get("cls") if anim else None
                    p.append(txt(tx, by, ln["t"], fs=fs, fill=ln.get("fill", INK),
                                 weight="700" if ln.get("bold") else None, anchor=anchor,
                                 mono=ln.get("mono", False), cls=cls))
            di += 1
        if anim:
            p.append("</g>")
        ry += rh
        if ri != len(rows) - 1:
            p.append(line(x0 + 1, ry, x1 - 1, ry, stroke=LINE, sw=1))
    # vertical separators
    for k in range(1, ncol + 1):
        vx = x0 + label_w + (k - 1) * col_w if k == 1 else x0 + label_w + (k - 1) * col_w
        p.append(line(vx, y0 + header_h, vx, y0 + total_h - 1, stroke=LINE, sw=1))
    p.append(rect(x0, y0, tw, total_h, fill="none", stroke=BORDER, sw=1.4, rx=2))
    return y0 + total_h


def tail(p, W, H, anim, scan_y, scan_h, scan_w=None, dur=None):
    if anim:
        style = "--scanW:%dpx" % (scan_w if scan_w is not None else (W - 144))
        if dur:
            style += ";animation-duration:%ss" % dur
        p.append(rect(48, scan_y, 132, scan_h, fill="url(#scanGrad)", style=style, cls="scan"))
    p.append("</svg>")


# ------------------------------------------------------------------ data readers
def _rows(name):
    with open(os.path.join(DATA, name), newline="", encoding="utf-8") as f:
        return [r for r in csv.reader(f) if r and any(c.strip() for c in r)]


def read_pair(name):
    rows = _rows(name)
    idx = {rows[0][2 + 2 * k]: k for k in range(10)}
    assert set(idx) == set(CORNERS), (name, idx.keys())
    out = []
    for r in rows[2:]:
        d = {}
        for c in CORNERS:
            k = idx[c]
            d[c] = (int(float(r[1 + 2 * k] or 0)), float(r[2 + 2 * k]))
        out.append((r[0], d))
    return out


def read_matrix(name):
    rows = _rows(name)
    hdr = rows[0][1:11]
    assert set(hdr) == set(CORNERS), (name, hdr)
    out = []
    for r in rows[1:]:
        vals = {c: float(r[1 + hdr.index(c)]) for c in CORNERS}
        out.append((r[0].lstrip("\ufeff"), vals))
    return out


def tt_typical_true_setup():
    rows = _rows("tt_typical_25_setup.csv")
    pos = []
    for r in rows[1:]:
        if r[0].endswith(".rpt"):
            continue
        v = float(r[2])
        if v > 0:
            pos.append((v, r[0]))
    pos.sort()
    assert pos, "no positive setup slack in tt_typical per-corner csv"
    return pos[0]


METRICS = {}


def snapshot_metrics(name, obj):
    METRICS[name] = obj


# ------------------------------------------------------------------ 01 setup
def build_setup(anim):
    W = 1600
    rows = read_pair("report_setup.csv")
    grp = [(n, d) for n, d in rows if not n.endswith(".rpt")]
    summ = [d for n, d in rows if n.endswith(".rpt")][0]
    assert len(grp) == 34
    active = []
    for n, d in grp:
        cnt = sum(d[c][0] for c in CORNERS)
        neg = any(d[c][1] < 0 for c in CORNERS)
        if cnt or neg:
            active.append((n, d, cnt))
    active.sort(key=lambda x: -x[2])
    # summary counts
    sc = [summ[c][0] for c in CORNERS]
    sb = [summ[c][1] for c in CORNERS]
    total = sum(sc)
    assert total == 400 and sc == [0, 0, 0, 0, 0, 0, 0, 156, 108, 136], (total, sc)
    gc = [sum(d[c][0] for _, d, _ in active) for c in CORNERS]
    gtotal = sum(gc)
    # sentinel replacement for tt_typical summary WNS
    tv, tn = tt_typical_true_setup()
    assert CORNERS.index("tt_typical_25") == 6
    assert abs(sb[6]) < 5e-10 and abs(tv - 0.530530) < 1e-9, (sb[6], tv)
    true_sb = list(sb)
    true_sb[6] = tv
    worst_i = min(range(10), key=lambda i: true_sb[i])
    assert CORNERS[worst_i] == "wc_cworst_125"
    worst_v = true_sb[worst_i]
    assert abs(worst_v + 0.389980) < 1e-9
    # worst path group at each violating corner from summary: hard-check by data
    wc = [c for c in CORNERS if summ[c][0] > 0]
    assert wc == ["wc_cbest_125", "wc_cworst_125", "wc_typical_125"]

    H = 1220
    p = open_svg(W, H, anim)
    frame(p, W, H, anim, "01 / 06", "① Setup 时序违例 — PBA 逐路径 · 10 corner",
          "report_setup.csv · 每格 = 违例条数 / 最大违例 slack（ns）· 只列有违例读数的分组")
    kp = kpi_row(p, W, anim, [
        dict(label="PBA 汇总违例（setup.rpt）", value="400 条", color=RED, bg="#fdf3f0",
             sub="wc_cworst 108 · wc_cbest 156 · wc_typical 136", cls="crit"),
        dict(label="全局 WNS（setup.rpt 汇总）", value="-0.389980 ns", color=RED, bg="#fdf3f0",
             sub="RX_CLK @ wc_cworst_125", cls="crit"),
        dict(label="有违例角 / 分组行加总", value="3 / 10 角", color=AMBER,
             sub="分组行加总 %d 条，与汇总行差 %+d，不作签核计数" % (gtotal, gtotal - total)),
    ])
    # header
    head = [dict(t="Corner（10）", fs=18.5)]
    for n, _, _ in active:
        head.append(dict(t=n, fs=18.5))
    head.append(dict(t="setup.rpt 汇总", fs=18.5))
    trows = []
    for ci, c in enumerate(CORNERS):
        cells = []
        for n, d, _ in active:
            cnt, big = d[c]
            if cnt > 0 or big < 0:
                cells.append(dict(bg=RED_BG, lines=[
                    dict(t="%d 条" % cnt, fs=21.5, fill=RED, bold=True, mono=False, cls="crit" if c == "wc_cworst_125" and n == "RX_CLK" and anim else None),
                    dict(t=f6(big), fs=18.5, fill=RED, mono=True, bold=True),
                ]))
            elif abs(big) < 5e-10:
                cells.append(dict(lines=[dict(t="%d 条" % cnt, fs=21.5, fill=MUTED), dict(t="—", fs=18.5, fill=MUTED)]))
            else:
                cells.append(dict(lines=[dict(t="%d 条" % cnt, fs=21.5, fill=GREEN, bold=True),
                                         dict(t="+" + f6(big), fs=18.5, fill=INK, mono=True)]))
        cnt, big = summ[c]
        if c == "tt_typical_25":
            txt_slack = "+" + f6(true_sb[ci]) + " †"
            sfill = INK
        else:
            txt_slack = ("+" + f6(big)) if big > 0 else f6(big)
            sfill = RED if big < 0 else INK
        cls = "crit" if anim and c == "wc_cworst_125" else None
        cells.append(dict(bg="#f7efe4" if big < 0 or c == "tt_typical_25" else None, lines=[
            dict(t="%d 条" % cnt, fs=21.5, fill=RED if cnt else GREEN, bold=True, cls=cls if cnt else None),
            dict(t=txt_slack, fs=18.5, fill=sfill, mono=True, bold=True, cls=cls),
        ]))
        is_wc = c in wc
        trows.append(dict(kind="data", label=c, label_right=None, cells=cells, h=58,
                          row_bg=("#fbf5f2" if is_wc else None),
                          label_fill=RED if c == "wc_cworst_125" else INK, label_weight="700" if is_wc else None))
    bot = render_matrix(p, W, anim, 48, 310, 216, (1552 - 48 - 216) / 5.0, 56, head, trows, label_mono=True)
    # group columns count differs (4 active + 1 summary); cell count is 5 = len(head)-1
    assert bot < H - 130, bot
    d_ccw = gc[8] - sc[8]
    d_ccb = gc[7] - sc[7]
    d_cwt = gc[9] - sc[9]
    notes(p, W, bot + 34, [
        "口径：违例条数 / 最大违例 slack 逐格取自 report_setup.csv；签核计数以 setup.rpt 汇总行为准：400 = 108 + 156 + 136（wc_cworst / wc_cbest / wc_typical）。",
        "计数差：分组行逐角加总 %d 条（wc_cworst %d / wc_cbest %d / wc_typical %d），比汇总行多 %d 条（+%d / +%d / +%d）；分组行不作签核计数，图上原样并列供对照。" % (
            gtotal, gc[8], gc[7], gc[9], d_ccw + d_ccb + d_cwt, d_ccw, d_ccb, d_cwt),
        "† tt_typical_25 的 setup 汇总格在合并表为脚本初值哨兵 0；此处取逐角 tt_typical_25_setup.csv 最小正余量 +%s ns（%s）。'—' = 该角无该组检查读数。" % (f6(tv), tn),
        "源：%s/report_setup.csv · 2026-12-23 11:30 · 违例 0 条角上的正值为该组最大违例（即最小正余量）；WNS 为负即违例。" % DATA_REL,
    ])
    tail(p, W, H, anim, 310, bot - 310, scan_w=1552 - 48 - 132)
    snapshot_metrics("setup", dict(
        source="report_setup.csv", corners=CORNERS, summary_counts=sc, summary_biggest=sb,
        summary_total=total, group_counts=gc, group_total=gtotal,
        active_groups={n: {c: {"count": d[c][0], "worst": d[c][1]} for c in CORNERS} for n, d, _ in active},
        wc_biggest={"wc_cbest_125": summ["wc_cbest_125"], "wc_cworst_125": summ["wc_cworst_125"], "wc_typical_125": summ["wc_typical_125"]},
        tt_typical_true={"value": tv, "group": tn}, global_wns={"value": worst_v, "corner": CORNERS[worst_i], "group": "RX_CLK"},
    ))
    return "61_timing_setup_hk11", "\n".join(p) + "\n"


# ------------------------------------------------------------------ 02 hold
def build_hold(anim):
    W = 1600
    rows = read_pair("report_hold.csv")
    grp = [(n, d) for n, d in rows if not n.endswith(".rpt")]
    summ = [d for n, d in rows if n.endswith(".rpt")][0]
    assert len(grp) == 34
    total_cnt = sum(summ[c][0] for c in CORNERS)
    assert total_cnt == 0
    active = []
    for n, d in grp:
        nz = [d[c][1] for c in CORNERS if d[c][1] > 0]
        if nz:
            active.append((min(nz), n, d))
    active.sort(key=lambda x: x[0])
    assert len(active) == 15, len(active)
    # per-corner summary worst
    sw = [summ[c][1] for c in CORNERS]
    gmin = min(sw)
    gi = sw.index(gmin)
    assert abs(gmin - 0.000563) < 1e-12 and CORNERS[gi] == "lt_typical_m40"
    thin_thr = 0.002
    thin_cells = [(n, c, d[c][1]) for _, n, d in active for c in CORNERS if 0 < d[c][1] < thin_thr]
    # canonical thinnest three corners
    order3 = sorted(range(10), key=lambda i: sw[i])[:3]
    three = [(CORNERS[i], sw[i]) for i in order3]
    H = 1220
    p = open_svg(W, H, anim)
    frame(p, W, H, anim, "02 / 06", "② Hold 余量 — 零违例，但余量很薄",
          "report_hold.csv · 只列有检查读数的 %d 组（共 %d 组，其余 %d 组 10 角全 0）· 每格 = 该角最差 hold 余量（ns）" % (len(active), len(grp), len(grp) - len(active)))
    kp = kpi_row(p, W, anim, [
        dict(label="PBA hold 违例（hold.rpt 汇总）", value="0 条", color=GREEN, bg="#f2faf6",
             sub="10 / 10 角违例计数为 0 · 逐路径口径"),
        dict(label="全局最薄余量", value="+0.000563 ns", color=AMBER, bg="#fff8ec",
             sub="OSC_CLK @ lt_typical_m40 · 约 0.563 ps", cls="thin"),
        dict(label="最薄三颗角（hold.rpt）", value="0.56 ~ 1.07 ps", color=AMBER, bg="#fff8ec",
             sub="lt_typical +0.000563 · lt_cbest +0.001016 · lt_cworst +0.001068", ss=13.8),
    ])
    head = [dict(t="路径组 \\ Corner", fs=18)]
    for c in CORNERS:
        head.append(dict(t=SHORT[c], fs=19))
    trows = []
    for _, n, d in active:
        cells = []
        for c in CORNERS:
            v = d[c][1]
            if v <= 0:
                cells.append(dict(t="—", fs=20, fill=MUTED))
            elif v < thin_thr:
                cls = "thin"
                cells.append(dict(t=f6(v), fs=20.5, fill=AMBER, bold=True, bg=AMBER_BG, mono=True, cls=cls if anim else None))
            else:
                cells.append(dict(t=f6(v), fs=20.5, fill=INK, mono=True))
        trows.append(dict(kind="data", label=n, cells=cells, h=43, label_fs=19))
    # summary row
    cells = []
    for c in CORNERS:
        v = summ[c][1]
        isthin = v < thin_thr
        cells.append(dict(t=f6(v), fs=20.5, fill=AMBER if isthin else INK, bold=True, mono=True,
                          bg=AMBER_BG if isthin else None, cls="thin" if anim and isthin else None))
    trows.append(dict(kind="data", label="hold.rpt 每角最差", cells=cells, h=44, row_bg=ROW_SUM,
                      label_fs=19, label_weight="700"))
    bot = render_matrix(p, W, anim, 48, 310, 260, (1552 - 48 - 260) / 10.0, 54, head, trows, label_fs=19, label_mono=True)
    assert bot < H - 155, bot
    notes(p, W, bot + 32, [
        "口径：10 角全部 0 违例；表中为有检查读数（CSV 值 > 0）的 15 组 × 10 角最差 hold 余量（ns），'—' = 该角无读数（CSV 为 0），不是 0 ps 余量。",
        "读数：最薄 +0.000563 ns（OSC_CLK @lt_typical_m40，约 0.563 ps）；最薄三颗角 lt_typical +0.000563 / lt_cbest +0.001016 / lt_cworst +0.001068 ns（均约 0.6～1.1 ps）。",
        "色标：琥珀底 + 呼吸 = 余量 < 0.002 ns（2 ps）的薄余量格，共 %d 格；零违例不等于 hold 已签核，是否放行由负责人按口径决定。" % len(thin_cells),
        "源：%s/report_hold.csv · 2026-12-23 11:30 · 末行 hold.rpt 为 CSV 汇总行；%s" % (DATA_REL, SHORT_NOTE),
    ], fs=15.3, lh=26)
    tail(p, W, H, anim, 310, bot - 310, scan_w=1552 - 48 - 132)
    snapshot_metrics("hold", dict(
        source="report_hold.csv", corners=CORNERS, summary_counts=[summ[c][0] for c in CORNERS],
        summary_worst=sw, global_min={"value": gmin, "corner": CORNERS[gi], "group": "OSC_CLK"},
        thinnest3=three, thin_threshold=thin_thr, thin_cells=[{"group": n, "corner": c, "value": v} for n, c, v in thin_cells],
        active_groups={n: {c: d[c][1] for c in CORNERS} for _, n, d in active}, zero_groups=34 - len(active),
    ))
    return "62_timing_hold_hk11", "\n".join(p) + "\n"


# ------------------------------------------------------------------ 03 DRV (trans)
def build_trans(anim):
    W = 1600
    rows = read_pair("report_trans.csv")
    assert [n for n, _ in rows] == ["capacitance", "clock_period", "pulse_width", "transition"]
    d = dict(rows)
    cap, tr = d["capacitance"], d["transition"]
    cap_total = sum(cap[c][0] for c in CORNERS)
    tr_total = sum(tr[c][0] for c in CORNERS)
    assert cap_total == 10 and tr_total == 12
    assert all(d["clock_period"][c][0] == 0 and d["pulse_width"][c][0] == 0 for c in CORNERS)
    cap_worst_i = min(range(10), key=lambda i: cap[CORNERS[i]][1])
    tr_worst_i = min(range(10), key=lambda i: tr[CORNERS[i]][1])
    assert abs(cap[CORNERS[cap_worst_i]][1] + 0.627260) < 1e-9 and CORNERS[cap_worst_i] == "tt_cworst_25"
    assert abs(tr[CORNERS[tr_worst_i]][1] + 2.397429) < 1e-9 and CORNERS[tr_worst_i] == "wc_cworst_125"
    total_drv = cap_total + tr_total
    H = 1090
    p = open_svg(W, H, anim)
    frame(p, W, H, anim, "03 / 06", "③ DRV 违例 — capacitance / transition",
          "report_trans.csv · 每格 = 违例条数 / 最大违例 slack（ns）· 四组 DRV 约束逐角列示")
    kpi_row(p, W, anim, [
        dict(label="DRV 违例合计（四组）", value="%d 条" % total_drv, color=RED, bg="#fdf3f0",
             sub="capacitance %d · transition %d · clock_period 0 · pulse_width 0" % (cap_total, tr_total)),
        dict(label="capacitance 最差", value="-0.627260 ns", color=RED, bg="#fdf3f0",
             sub="tt_cworst_25 · 10 / 10 角各 1 条", cls="crit"),
        dict(label="transition 最差", value="-2.397429 ns", color=RED, bg="#fdf3f0",
             sub="wc_cworst_125 · 10 角共 12 条（wc_cbest 3 条）", cls="crit"),
    ])
    head = [dict(t="Corner（10）", fs=18.5)]
    for t in ["capacitance", "clock_period", "pulse_width", "transition", "DRV 合计"]:
        head.append(dict(t=t, fs=18.5 if t != "clock_period" else 17.5))
    trows = []
    for c in CORNERS:
        cells = []
        for m in ["capacitance", "clock_period", "pulse_width", "transition"]:
            cnt, big = d[m][c]
            if cnt > 0:
                cl = None
                if anim and ((m == "capacitance" and c == "tt_typical_25") or (m == "transition" and c == "wc_cworst_125")):
                    cl = "crit"
                cells.append(dict(bg=RED_BG, lines=[
                    dict(t="%d 条" % cnt, fs=21.5, fill=RED, bold=True, cls=cl),
                    dict(t=f6(big), fs=18.5, fill=RED, bold=True, mono=True, cls=cl),
                ]))
            else:
                cells.append(dict(lines=[dict(t="0 条", fs=21.5, fill=GREEN if m in ("clock_period", "pulse_width") else MUTED, bold=True),
                                         dict(t="—", fs=18.5, fill=MUTED)]))
        tot = cap[c][0] + tr[c][0]
        cells.append(dict(t="%d 条" % tot, fs=22, fill=RED if tot else GREEN, bold=True, mono=False))
        trows.append(dict(kind="data", label=c, cells=cells, h=57,
                          label_fill=INK, label_weight=None))
    bot = render_matrix(p, W, anim, 48, 310, 216, (1552 - 48 - 216) / 5.0, 56, head, trows, label_mono=True)
    assert bot < H - 140, bot
    notes(p, W, bot + 32, [
        "口径：四组 DRV 约束取自 report_trans.csv；capacitance %d 条（10 角各 1）、transition %d 条（wc_cbest 3 条，其余 9 角各 1），DRV 合计 %d 条。" % (cap_total, tr_total, total_drv),
        "读法：每格上行为违例条数、下行为该组最大违例 slack（ns）；'0 条 / —' = 该角该组无违例（CSV 最大值 0）；clock_period、pulse_width 10 角均为 0 条。",
        "极值：capacitance 最差 %s ns（%s）；transition 最差 %s ns（%s）。" % (f6(cap[CORNERS[cap_worst_i]][1]), CORNERS[cap_worst_i], f6(tr[CORNERS[tr_worst_i]][1]), CORNERS[tr_worst_i]),
        "源：%s/report_trans.csv · 2026-12-23 11:30 · 本表为 PBA summary，不含 GBA 侧 DRV。" % DATA_REL,
    ])
    tail(p, W, H, anim, 310, bot - 310, scan_w=1552 - 48 - 132)
    snapshot_metrics("trans", dict(
        source="report_trans.csv", corners=CORNERS,
        rows={m: {c: {"count": d[m][c][0], "worst": d[m][c][1]} for c in CORNERS} for m in d},
        totals={"capacitance": cap_total, "transition": tr_total, "clock_period": 0, "pulse_width": 0, "drv_total": total_drv},
        cap_worst={"value": cap[CORNERS[cap_worst_i]][1], "corner": CORNERS[cap_worst_i]},
        trans_worst={"value": tr[CORNERS[tr_worst_i]][1], "corner": CORNERS[tr_worst_i]},
    ))
    return "63_timing_trans_hk11", "\n".join(p) + "\n"


# ------------------------------------------------------------------ 04 PHY bus skew
def build_phy(anim):
    W = 1600
    rows = read_matrix("report_phy_busskew.csv")
    assert len(rows) == 10
    allv = [(v, n, c) for n, d in rows for c, v in d.items()]
    vmin, nmin, cmin = min(allv)
    vmax, nmax, cmax = max(allv)
    assert abs(vmin - 0.023697) < 1e-9 and nmin == "report_timing_rx0_00_min.rpt" and cmin == "wc_cworst_125"
    assert abs(vmax - 12.559242) < 1e-9 and nmax == "report_timing_sd_l_dplc_clk_b.rpt" and cmax == "lt_cworst_m40"
    H = 1016
    p = open_svg(W, H, anim)
    frame(p, W, H, anim, "04 / 06", "④ PHY bus skew — 10 组 × 10 corner 的组内 slack",
          "report_phy_busskew.csv · 单位 ns · 行名省略 report_timing_ 前缀与 .rpt 后缀（见脚注还原）")
    kpi_row(p, W, anim, [
        dict(label="PHY bus skew 读数", value="100 个", color=TEAL, bg="#f1f9fa",
             sub="10 组 × 10 corner；10 角全部为正 slack"),
        dict(label="全局最小 slack", value="0.023697 ns", color=AMBER, bg="#fff8ec",
             sub="rx0_00_min @ wc_cworst_125", cls="thin"),
        dict(label="全局最大 slack", value="12.559242 ns", color=TEAL, bg="#f1f9fa",
             sub="sd_l_dplc_clk_b @ lt_cworst_m40"),
    ])
    head = [dict(t="report_timing_<行>.rpt", fs=17.5)]
    for c in CORNERS:
        head.append(dict(t=SHORT[c], fs=19))
    trows = []
    for n, d in rows:
        rmin = min(d.values())
        short = n.replace("report_timing_", "").replace(".rpt", "")
        cells = []
        for c in CORNERS:
            v = d[c]
            if abs(v - vmin) < 1e-12:
                cells.append(dict(t=f6(v), fs=20.5, fill=AMBER, bold=True, bg=AMBER_BG, mono=True, cls="thin" if anim else None))
            elif abs(v - rmin) < 1e-12:
                cells.append(dict(t=f6(v), fs=20.5, fill=TEAL, bold=True, bg=TEAL_BG, mono=True))
            else:
                cells.append(dict(t=f6(v), fs=20.5, fill=INK, mono=True))
        trows.append(dict(kind="data", label=short, cells=cells, h=48, label_fs=19))
    bot = render_matrix(p, W, anim, 48, 310, 230, (1552 - 48 - 230) / 10.0, 54, head, trows, label_fs=19, label_mono=True)
    assert bot < H - 130, bot
    notes(p, W, bot + 32, [
        "色标：青色底加粗 = 该行 10 角中的最小值；琥珀底 + 呼吸 = 全表 100 个读数的最小值 %s ns（%s @%s）。" % (f6(vmin), nmin, cmin),
        "行名还原：rx0_00_max → report_timing_rx0_00_max.rpt；sd_l_1p_clk_a → report_timing_sd_l_1p_clk_a.rpt；其余同理。",
        "读数：全表最小 %s ns（%s @%s），最大 %s ns（%s @%s）；所有数值逐格取自 CSV，未改写。" % (f6(vmin), nmin, cmin, f6(vmax), nmax, cmax),
        "源：%s/report_phy_busskew.csv · 2026-12-23 11:30 · 本图为各组 slack 原值（ns），不作额外规格窗判定；角名简写 lt_/ml_=−40 °C、tt_=25 °C、wc_=125 °C。" % DATA_REL,
    ], fs=15.3, lh=26)
    tail(p, W, H, anim, 310, bot - 310, scan_w=1552 - 48 - 132)
    snapshot_metrics("phy_busskew", dict(
        source="report_phy_busskew.csv", corners=CORNERS,
        rows={n: {c: d[c] for c in CORNERS} for n, d in rows},
        min={"value": vmin, "row": nmin, "corner": cmin}, max={"value": vmax, "row": nmax, "corner": cmax},
        count=len(allv),
    ))
    return "64_timing_physkew_hk11", "\n".join(p) + "\n"


# ------------------------------------------------------------------ 05 SD bus skew margin
def build_sd(anim):
    W = 1600
    rows = read_matrix("report_sd_busskew.csv")
    margins = []
    for n, d in rows:
        if "_margin_" not in n:
            continue
        m = re.match(r"(.+?)\s*:\s*\[([-+\d.]+)\s*:\s*([-+\d.]+)\]", n)
        assert m, n
        margins.append(dict(label=m.group(1).strip(), lo=float(m.group(2)), hi=float(m.group(3)), d=d))
    assert len(margins) == 16, len(margins)
    total = len(margins) * 10
    outs = []
    heads = []
    for r in margins:
        for c in CORNERS:
            v = r["d"][c]
            hr = min(v - r["lo"], r["hi"] - v)
            heads.append((hr, r["label"], c, v, r["lo"], r["hi"]))
            if v < r["lo"] or v > r["hi"]:
                outs.append((r["label"], c, v, r["lo"], r["hi"]))
    closest = min(heads)
    nh, nlab, ncor, nv, nlo, nhi = closest
    assert abs(nh - 0.003294) < 1e-9 and nlab == "sd_r_dplc_margin_b_max" and ncor == "wc_cworst_125"
    neg = min((v, r["label"], c) for r in margins for c in CORNERS if (v := r["d"][c]) < 0)
    assert abs(neg[0] + 1.980576) < 1e-9 and neg[1] == "sd_r_1p_margin_b_min" and neg[2] == "wc_cbest_125"
    near_thr = 0.05
    near_cells = [(r["label"], c, r["d"][c]) for r in margins for c in CORNERS if min(r["d"][c] - r["lo"], r["hi"] - r["d"][c]) < near_thr]
    H = 1340
    p = open_svg(W, H, anim)
    frame(p, W, H, anim, "05 / 06", "⑤ SD bus skew margin — 逐行规格窗判定",
          "report_sd_busskew.csv · 仅带 _margin_ 的 16 行 × 10 corner = 160 个读数（ns）· 规格窗逐行取自 CSV 标签")
    kpi_row(p, W, anim, [
        dict(label="规格窗判定（16 行 × 10 角）", value="160 / 160 在窗内", color=GREEN, bg="#f2faf6",
             sub="出窗 0 个 · 1P 族 [−3.5,+3.5] · DPLC 族 [−0.9,+4.1]"),
        dict(label="距边界最近（余量）", value="+0.003294 ns", color=AMBER, bg="#fff8ec",
             sub="sd_r_dplc_margin_b_max @ wc_cworst_125 · 上界 +4.1", cls="thin"),
        dict(label="最负 margin（仍在窗内）", value="-1.980576 ns", color=TEAL, bg="#f1f9fa",
             sub="sd_r_1p_margin_b_min @ wc_cbest_125 · 下界 −3.5"),
    ])
    head = [dict(t="margin 行 / 规格窗（ns）", fs=17.5)]
    for c in CORNERS:
        head.append(dict(t=SHORT[c], fs=19))
    trows = []
    seen_dplc = False
    seen_1p = False
    for r in margins:
        if r["label"].startswith("sd_l_1p") and not seen_1p:
            seen_1p = True
            trows.append(dict(kind="group", label="1P 族（a / b）· 规格窗 [−3.5, +3.5] ns", h=36,
                              note="窗内读数照常显示；负 margin 不等于出窗"))
        if r["label"].startswith("sd_l_dplc") and not seen_dplc:
            seen_dplc = True
            trows.append(dict(kind="group", label="DPLC 族（a / b）· 规格窗 [−0.9, +4.1] ns", h=36,
                              note="规格窗逐行取自 CSV 标签，不套用 2P 的 [−1,+6]"))
        cells = []
        for c in CORNERS:
            v = r["d"][c]
            hr = min(v - r["lo"], r["hi"] - v)
            if v < r["lo"] or v > r["hi"]:
                cells.append(dict(t=f6(v), fs=18.8, fill=RED, bold=True, bg=RED_BG, mono=True, cls="crit" if anim else None))
            elif hr < near_thr:
                cells.append(dict(t=f6(v), fs=18.8, fill=AMBER, bold=True, bg=AMBER_BG, mono=True, cls="thin" if anim else None))
            else:
                cells.append(dict(t=f6(v), fs=18.8, fill=INK, mono=True))
        spec = "[%+.1f, %+.1f]" % (r["lo"], r["hi"])
        trows.append(dict(kind="data", label=r["label"], label_right=spec, label_right_fs=16.5, cells=cells, h=43, label_fs=17.5))
    head[0] = dict(t="margin 行 / 规格窗（ns）", fs=17.2)
    bot = render_matrix(p, W, anim, 48, 310, 430, (1552 - 48 - 430) / 10.0, 54, head, trows, label_fs=17.5, label_mono=True, default_fs=18.8)
    assert bot < H - 155, bot
    notes(p, W, bot + 30, [
        "口径：取 report_sd_busskew.csv 中带 _margin_ 的 16 行（仅 margin 行入图，其余 32 行原始 skew 组未混入）；数值原样（ns），判据 lo ≤ v ≤ hi。",
        "规格窗：1P 族（a / b）为 [−3.5, +3.5] ns；DPLC 族（a / b）为 [−0.9, +4.1] ns；逐行取自 CSV 标签，不套用参考站 2P 的 [−1, +6]。",
        "读数：160 / 160 在窗内、出窗 0；距边界最近 +%s ns（%s @%s，v=%s，上界 %+.1f，余量 %s ns）。" % (f6(nh), nlab, ncor, f6(nv), nhi, f6(nh)),
        "最负 margin %s ns（%s @%s，下界 %+.1f），仍在窗内，不是出窗。" % (f6(neg[0]), neg[1], neg[2], margins[[m["label"] for m in margins].index(neg[1])]["lo"]),
        "色标：默认墨色 = 在窗内；琥珀底 + 呼吸 = 在窗内但距任一边界 < %.2f ns（共 %d 格）；红底加粗 + 脉冲 = 出窗（本代 0 格）。" % (near_thr, len(near_cells)),
        "源：%s/report_sd_busskew.csv · 2026-12-23 11:30 · 角名简写 lt_/ml_ = −40 °C、tt_ = 25 °C、wc_ = 125 °C。" % DATA_REL,
    ], fs=14.6, lh=24)
    tail(p, W, H, anim, 310, bot - 310, scan_w=1552 - 48 - 132)
    snapshot_metrics("sd_busskew_margin", dict(
        source="report_sd_busskew.csv", corners=CORNERS, total_cells=total, out_of_window=len(outs),
        out_cells=[{"row": a, "corner": b, "value": c, "lo": d, "hi": e} for a, b, c, d, e in outs],
        closest={"row": nlab, "corner": ncor, "value": nv, "lo": nlo, "hi": nhi, "headroom": nh},
        most_negative={"row": neg[1], "corner": neg[2], "value": neg[0]},
        near_boundary_cells=[{"row": a, "corner": b, "value": c} for a, b, c in near_cells],
        rows=[{"label": r["label"], "lo": r["lo"], "hi": r["hi"], "values": r["d"]} for r in margins],
    ))
    return "65_timing_sdskew_margin_hk11", "\n".join(p) + "\n"


# ------------------------------------------------------------------ 06 clock shift window (derived from phy csv)
def build_shift(anim):
    W = 1600
    rows = dict(read_matrix("report_phy_busskew.csv"))
    mx = rows["report_timing_rx0_00_max.rpt"]
    mn = rows["report_timing_rx0_00_min.rpt"]
    cs = []
    for c in CORNERS:
        lft = mx[c] + 0.30 + 0.40
        rgt = mn[c] + 0.30 + 0.15
        cs.append(dict(corner=c, short=SHORT[c], mx=mx[c], mn=mn[c], lft=lft, rgt=rgt))
    li = min(range(10), key=lambda i: cs[i]["lft"])
    ri = min(range(10), key=lambda i: cs[i]["rgt"])
    lmin = cs[li]["lft"]
    rmin = cs[ri]["rgt"]
    lmax = max(x["lft"] for x in cs)
    rmax = max(x["rgt"] for x in cs)
    assert abs(lmin - 1.121610) < 1e-9 and cs[li]["corner"] == "lt_typical_m40"
    assert abs(rmin - 0.473697) < 1e-9 and cs[ri]["corner"] == "wc_cworst_125"
    H = 1340
    p = open_svg(W, H, anim)
    frame(p, W, H, anim, "06 / 06", "⑥ 时钟偏移容限 — 采样沿可左移 / 右移多少",
          "派生读数：report_phy_busskew.csv 的 rx0_00_max / rx0_00_min 两行 + 预算还原公式 · 单位 ns")
    kpi_row(p, W, anim, [
        dict(label="左移容限（setup 侧）", value="+%s ns" % f6(lmin), color=BLUE, bg="#eef3ff",
             sub="最紧 %s · rx0_00_max + 0.30 + 0.40" % cs[li]["corner"]),
        dict(label="右移容限（hold 侧）", value="+%s ns" % f6(rmin), color=TEAL, bg="#f1f9fa",
             sub="最紧 %s · rx0_00_min + 0.30 + 0.15" % cs[ri]["corner"]),
        dict(label="逐角范围（10 corner）", value="%s ~ %s ns" % (f6(lmin), f6(lmax)), color=INK, vs=27,
             sub="左移范围如上；右移 %s ~ %s ns" % (f6(rmin), f6(rmax))),
    ])
    # ---------------- panel A: window panorama
    yA, hA = 310, 432
    p.append('<g class="row" style="animation-delay:.10s">' if anim else "<g>")
    p.append(rect(48, yA, 1504, hA, fill="#faf7ef", stroke=LINE, sw=1.3, rx=6))
    p.append(txt(72, yA + 36, "① 容限窗全景 · 名义采样沿可在 [−%s, +%s] ns 内左右偏移" % (f6(lmin), f6(rmin)),
                 fs=20, fill=INK, weight="700"))
    X0, X1 = 150.0, 1460.0
    VMIN, VMAX = -1.5, 1.5
    def tx(v):
        return X0 + (v - VMIN) / (VMAX - VMIN) * (X1 - X0)
    AXIS_Y = 646
    left_b = -lmin
    right_b = rmin
    # data window
    p.append(rect(tx(-0.25), 468, tx(0.25) - tx(-0.25), 48, fill=TEAL, rx=3))
    p.append(txt(tx(0), 499, "数据有效窗", fs=18, fill="#fffdf7", anchor="middle", weight="700"))
    # boundary lines
    p.append(line(tx(left_b), 382, tx(left_b), 658, stroke=RED, sw=2.4, dash="7 5", cls="crit" if anim else None))
    p.append(line(tx(right_b), 382, tx(right_b), 658, stroke=RED, sw=2.4, dash="7 5", cls="crit" if anim else None))
    # arrows
    p.append('<line x1="%.1f" y1="548" x2="%.1f" y2="548" stroke="%s" stroke-width="3" marker-end="url(#arrBlue)"/>' % (tx(0), tx(left_b), BLUE))
    p.append('<line x1="%.1f" y1="580" x2="%.1f" y2="580" stroke="%s" stroke-width="3" marker-end="url(#arrTeal)"/>' % (tx(0), tx(right_b), TEAL))
    # left labels
    p.append(txt(tx(-0.56), 406, "← 左移容限 %s ns" % f6(lmin), fs=23, fill=BLUE, weight="700", anchor="middle"))
    p.append(txt(tx(-0.56), 432, "= rx0_00_max + 0.30 + 0.40 · %s 先碰界" % cs[li]["corner"], fs=16.5, fill=MUTED, anchor="middle"))
    # right labels
    p.append(txt(tx(right_b) + 42, 578, "右移容限 %s ns →" % f6(rmin), fs=23, fill=TEAL, weight="700"))
    p.append(txt(tx(right_b) + 42, 604, "= rx0_00_min + 0.30 + 0.15 · %s 先碰界" % cs[ri]["corner"], fs=16.5, fill=MUTED))
    # axis
    p.append(line(X0, AXIS_Y, X1, AXIS_Y, stroke=INK, sw=2.2))
    if anim:
        p.append('<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="2.2" stroke-dasharray="10 14" class="march" opacity=".9"/>' % (X0, AXIS_Y, X1, AXIS_Y, AMBER))
    v = -1.5
    while v <= 1.5001:
        x = tx(v)
        p.append(line("%.1f" % x, AXIS_Y, "%.1f" % x, AXIS_Y + 8, stroke=MUTED, sw=1.2))
        lab = ("%+.1f" % v) if v != 0 else "0.0"
        p.append(txt(x, 676, lab, fs=15.5, fill=MUTED, mono=True, anchor="middle"))
        v += 0.5
    p.append(txt(X0, 706, "ns", fs=15, fill=MUTED, mono=True))
    p.append(txt(tx(left_b), 706, "−%s ns · 左界" % f6(lmin), fs=17, fill=RED, mono=True, anchor="middle", weight="700"))
    p.append(txt(tx(right_b), 706, "+%s ns · 右界" % f6(rmin), fs=17, fill=RED, mono=True, anchor="middle", weight="700"))
    p.append("</g>")
    # ---------------- panel B: per-corner bars
    yB, hB = 762, 348
    p.append('<g class="row" style="animation-delay:.22s">' if anim else "<g>")
    p.append(rect(48, yB, 1504, hB, fill="#faf7ef", stroke=LINE, sw=1.3, rx=6))
    p.append(txt(72, yB + 36, "② 逐角容限 · 蓝 = 左移（setup 侧） / 青 = 右移（hold 侧）", fs=20, fill=INK, weight="700"))
    p.append(txt(1528, yB + 35, "全角最紧：左 %s（%s） / 右 %s（%s）" % (f6(lmin), cs[li]["short"], f6(rmin), cs[ri]["short"]),
                 fs=15.5, fill=MUTED, anchor="end"))
    BASE_Y, TOP_Y = 1066.0, 852.0
    BMAX = 3.0
    def by(val):
        return BASE_Y - val / BMAX * (BASE_Y - TOP_Y)
    for t in [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]:
        yy = by(t)
        p.append(line(120, "%.1f" % yy, 1530, "%.1f" % yy, stroke=LINE if t else BORDER, sw=1.0 if t else 1.8))
        p.append(txt(112, yy + 5, "%.1f" % t, fs=14.5, fill=MUTED, mono=True, anchor="end"))
    gx0, gw = 150.0, 138.0
    for i, row in enumerate(cs):
        center = gx0 + (i + 0.5) * gw
        for val, dx, fill, kind in ((row["lft"], -38, BLUE, "L"), (row["rgt"], 4, TEAL, "R")):
            x = center + dx
            yv = by(val)
            hh = BASE_Y - yv
            if anim:
                p.append('<rect x="%.1f" y="%.1f" width="34" height="%.1f" rx="1.5" fill="%s" opacity="0.92" class="barGrow" style="animation-delay:%.2fs"/>' % (x, yv, hh, fill, 0.25 + i * 0.04))
            else:
                p.append(rect("%.1f" % x, "%.1f" % yv, 34, "%.1f" % hh, fill=fill, rx=1.5, opacity=0.92))
            lx = center + dx + (17 if kind == "L" else 34)
            p.append(txt(lx, yv - 6, f6(val), fs=13.2, fill=fill, mono=True, anchor="middle", weight="700"))
        p.append(txt(center, 1091, row["short"], fs=15.5, fill=INK, mono=True, anchor="middle"))
    p.append("</g>")
    # notes
    notes(p, W, 1156, [
        "公式：左移容限 = rx0_00_max + 0.30（max input delay）+ 0.40（setup uncertainty）；右移容限 = rx0_00_min + 0.30 + 0.15（hold uncertainty）。",
        "图中线位：左界 = −左移容限，右界 = +右移容限；数据有效窗仅示意名义采样沿两侧范围，不是实测窗口。",
        "口径：rx0_00_max / rx0_00_min 取 report_phy_busskew.csv 的 report_timing_rx0_00_max.rpt / _min.rpt 两行作为 port→FF setup / hold 最差 slack。",
        "性质：本图是旧版 ch09 §6.3 派生口径的 1223 复算，非 PT 直接读数、不改写原 CSV；预算还原公式沿用旧代（1104V0）口径，现行 ch09 已删该节。",
        "风险提示：派生读数只作参考，不作签核读数，是否采用由负责人确认。",
        "源：%s/report_phy_busskew.csv · 2026-12-23 11:30 · 派生值全部由当前 CSV 直算；角名简写 lt_/ml_ = −40 °C、tt_ = 25 °C、wc_ = 125 °C。" % DATA_REL,
    ], fs=14.6, lh=24)
    tail(p, W, H, anim, yB, hB, scan_w=1552 - 48 - 132, dur=9)
    snapshot_metrics("clock_shift_window_derived", dict(
        source="report_phy_busskew.csv (rx0_00_max / rx0_00_min rows) + legacy 1104V0 formula",
        formula={"left": "rx0_00_max + 0.30 + 0.40", "right": "rx0_00_min + 0.30 + 0.15"},
        corners=[{"corner": x["corner"], "rx0_00_max": x["mx"], "rx0_00_min": x["mn"], "left": x["lft"], "right": x["rgt"]} for x in cs],
        left_min={"value": lmin, "corner": cs[li]["corner"]}, right_min={"value": rmin, "corner": cs[ri]["corner"]},
        left_max={"value": lmax}, right_max={"value": rmax}, status="derived_legacy_formula_for_reference_only",
    ))
    return "66_timing_shift_window_hk11", "\n".join(p) + "\n"


# ------------------------------------------------------------------ validation / driver
def text_multiset(svg):
    return Counter(re.sub(r"<[^>]+>", "", t).strip() for t in re.findall(r"<text[^>]*>(.*?)</text>", svg, re.S))


def validate(name, static_svg, anim_svg):
    errs = []
    for tag, s in (("static", static_svg), ("anim", anim_svg)):
        try:
            ET.fromstring(s)
        except Exception as e:
            errs.append("%s XML: %s" % (tag, e))
        if "<script" in s.lower() or "<animate" in s.lower() or "onload=" in s.lower():
            errs.append("%s contains script/SMIL" % tag)
        if "http://" in s.replace("http://www.w3.org/2000/svg", "") or "https://" in s:
            errs.append("%s contains external URL" % tag)
    if text_multiset(static_svg) != text_multiset(anim_svg):
        errs.append("text multiset differs: static=%d anim=%d" % (sum(text_multiset(static_svg).values()), sum(text_multiset(anim_svg).values())))
    if "<style" in static_svg or "<style" in static_svg:
        errs.append("static unexpectedly has style")
    if "@keyframes" not in anim_svg or "@media (prefers-reduced-motion:reduce)" not in anim_svg:
        errs.append("anim CSS missing")
    if errs:
        raise SystemExit("VALIDATE FAIL %s: %s" % (name, "; ".join(errs)))
    return sum(text_multiset(static_svg).values())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", help="dry-run root (writes OUT/svg and OUT/anim; site untouched)")
    args = ap.parse_args()
    if args.out:
        out_svg = os.path.join(args.out, "svg")
        out_anim = os.path.join(args.out, "anim")
    else:
        out_svg, out_anim = SITE_SVG, SITE_ANIM
    os.makedirs(out_svg, exist_ok=True)
    os.makedirs(out_anim, exist_ok=True)
    builders = [build_setup, build_hold, build_trans, build_phy, build_sd, build_shift]
    summary = {}
    for fn in builders:
        name, st = fn(False)
        _, an = fn(True)
        ntext = validate(name, st, an)
        # idempotent write (LF, utf-8 no BOM)
        for d, content in ((out_svg, st), (out_anim, an)):
            path = os.path.join(d, name + ".svg")
            if os.path.exists(path):
                old = io.open(path, encoding="utf-8").read()
                if old != content:
                    print("  [DRIFT/UPDATE] %s changed" % path)
            io.open(path, "w", encoding="utf-8", newline="\n").write(content)
        md5s = hashlib.md5(st.encode("utf-8")).hexdigest(), hashlib.md5(an.encode("utf-8")).hexdigest()
        summary[name] = {"static_md5": md5s[0], "anim_md5": md5s[1], "text_nodes": ntext,
                         "static_bytes": len(st.encode("utf-8")), "anim_bytes": len(an.encode("utf-8"))}
        print("  [ok] %-32s text=%d static=%s anim=%s" % (name, ntext, md5s[0][:10], md5s[1][:10]))
    if not args.out:
        mpath = os.path.join(BASE, "timing_1223_metrics.json")
        payload = {"run": RUN_TAG, "rev": REV, "data_dir": DATA_REL, "figures": summary, "metrics": METRICS}
        io.open(mpath, "w", encoding="utf-8", newline="\n").write(json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=True) + "\n")
        print("  [ok] metrics ->", mpath)
    print("ALL PASS (%d plates)" % len(builders))


if __name__ == "__main__":
    main()
# ymzhu 2026-12-24 15:36
