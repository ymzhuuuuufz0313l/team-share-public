#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""make_anim_power_compare_1v11_1v22_h1line.py — v4（Motion Kit v4，图② 动画版）

power_compare_1v11_1v22_h1line（501×152，柱状对比表，静态版=images/svg/ 下同名 svg；4 行：
HV1V22 H1LINE 3G 8.69 / 4.46G 12.55（琥珀 #b45309，1127 代历史 Initial 基线，不变）、HK1V11 H1LINE 3G 10.7 / 4.46G 16.12
（深青 #0e7490，1223 代 TOSIGNOFF 优化后最终值——2026-12-23 换代，静态源重出；行数/结构不变，本脚本只读静态源、
峰值行由静态源推导不写死）。套路照 make_anim_power_compare_hk11.py（图① v4 kit）：
- 入场（总长 ≤1.1s，行少故步进更短）：
  · 表头组 .head(0)
  · 数据行 r0~r3 .row，0.15s 起 0.09s 递进（末行 0.42s）
  · 每行数值条簇（bar rect + dot circle）再包一层 .row（行 delay+0.12s，末簇 0.54+0.55=1.09s）
    = 先文字行、后数值条的分层入场
  · 网格线组 .fade(0.05)
- 稳态（2 族，纯呼吸系）：
  · 行波 A（组头）：4 行组头标签（x=10 的 CHIP/Case 文字）各包一层 .cellwave
    （opacity .72 呼吸）；HV1V22 组 phase 0s、HK1V11 组 phase 1.2s（kit 默认 2.6s 周期）；
  · 行波 B（条簇慢波）：4 行数值条簇（bar+dot）逐行包 .cellwave，自上而下相位递增
    0.1s/行（delay -0.1n，n=0..3）、duration 4s——自上而下的慢速行波扫过数值区；
    4s ≠ 组头 2.6s，两波永不锁相；
  · pulse（峰值）：Normal 最大行（HK1V11 4.46G，由静态源推导）条簇+峰值三角包 .pulse-t
    （深青辉光，delay -0.8s 错相）
- 铁律：源 SVG 只读；text 多重集 / svg 开标签 / 几何颜色零改动；纯 CSS 无 script；
  kit CSS §2 逐字嵌入；源背景 rect 保留（assert 保护）；源字体 <style> 原样保留
  （其中 reduced-motion 守卫置空，只留 kit 块的守卫，避免双守卫）；确定性幂等
  （只依赖源 SVG）。
"""
# Title caliber fix (2026-12-23 r1): static source title now states 1223 (TOSIGNOFF, post-optimization final value);
# geometry / values are untouched and the animated version is derived from the static source as before.
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
import re
import os

BASE = Path(r"E:\project\team-share-public\hk1v11-synthesis-postpt-practice")
SRC = BASE / "images" / "svg" / "power_compare_1v11_1v22_h1line.svg"
OUT = BASE / "images" / "anim" / "power_compare_1v11_1v22_h1line.svg"
N_ROWS = 4           # 1V22 3G/4.46G + 1V11 3G/4.46G
# 组头 cellwave 相位：HV1V22（r0/r1）= 0s，HK1V11（r2/r3）= 1.2s
GROUP_PHASE = {0: 0.0, 1: 0.0, 2: 1.2, 3: 1.2}


def peak_row_of(lines, row_spans, n_rows):
    """峰值 pulse 行 = Normal 文本（行组最后一个 <text>）最大的数据行；只读静态源，不写死行号。"""
    best, best_v = 0, None
    for n in range(n_rows):
        ro, rc = row_spans[n]
        tl = [s for s in lines[ro + 1:rc] if s.strip().startswith("<text")]
        v = float(re.search(r">([^<]+)</text>", tl[-1]).group(1))
        if best_v is None or v > best_v:
            best, best_v = n, v
    return best

# MOTION_KIT.md §2 — Motion Kit CSS v4（逐字嵌入，不增删类；与 canonical 站一致）
KIT_CSS = "\n".join([
    ".row{opacity:0;animation:rowIn .55s cubic-bezier(.22,.7,.3,1) forwards}",
    ".head{opacity:0;animation:rowIn .55s cubic-bezier(.22,.7,.3,1) forwards}",
    "@keyframes rowIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}",
    ".draw{stroke-dasharray:100;animation:drawIn .6s cubic-bezier(.4,0,.2,1) forwards}",
    "@keyframes drawIn{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}",
    ".fade{opacity:0;animation:fadeIn .6s ease forwards}",
    "@keyframes fadeIn{to{opacity:1}}",
    ".flowdot{fill:none;stroke-linecap:round;stroke-dasharray:9 91;stroke-width:3.5;animation:flow 2.6s linear infinite}",
    "@keyframes flow{to{stroke-dashoffset:-100}}",
    ".flowtail{fill:none;stroke-linecap:round;stroke-dasharray:4 96;stroke-width:8;opacity:.25;animation:flow 2.6s linear infinite}",
    ".pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.8s ease-in-out infinite}",
    "@keyframes pulse{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(180,83,9,0))}50%{opacity:.8;filter:drop-shadow(0 0 10px rgba(180,83,9,.75))}}",
    ".pulse-t{transform-box:fill-box;transform-origin:center;animation:pulseT 2.8s ease-in-out infinite}",
    "@keyframes pulseT{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(14,116,144,0))}50%{opacity:.8;filter:drop-shadow(0 0 10px rgba(14,116,144,.75))}}",
    ".pulse-b{transform-box:fill-box;transform-origin:center;animation:pulseB 2.8s ease-in-out infinite}",
    "@keyframes pulseB{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(29,78,216,0))}50%{opacity:.8;filter:drop-shadow(0 0 10px rgba(29,78,216,.75))}}",
    ".sweepband{opacity:.85;animation:sweepMove 8s linear infinite}",
    "@keyframes sweepMove{to{transform:translateX(var(--sweepP,160px))}}",
    ".dashgrow{stroke-dasharray:7 5;animation:dashgrow 2.6s linear infinite}",
    "@keyframes dashgrow{from{stroke-dashoffset:72}to{stroke-dashoffset:0}}",
    ".march{animation:march 1.5s linear infinite}",
    "@keyframes march{to{stroke-dashoffset:-16}}",
    ".cellwave{animation:wave 2.6s ease-in-out infinite}",
    "@keyframes wave{0%,100%{opacity:1}50%{opacity:.72}}",
    ".breathe{animation:br 3.2s ease-in-out infinite}",
    "@keyframes br{0%,100%{opacity:1}50%{opacity:.55}}",
    ".step{animation:stepLit 6s ease-in-out infinite}",
    "@keyframes stepLit{0%,16%{filter:drop-shadow(0 0 9px rgba(29,78,216,.85))}24%,92%{filter:drop-shadow(0 0 0 rgba(29,78,216,0))}100%{filter:drop-shadow(0 0 9px rgba(29,78,216,.85))}}",
    "@media (prefers-reduced-motion:reduce){*{animation:none!important}.row,.head,.fade{opacity:1!important}.flowdot,.flowtail,.sweepband{display:none!important}}",
])


def header_wave(blk):
    """行尾文字块：组头标签（x=10 的 CHIP/Case 文字）各包一层 .cellwave。

    HV1V22 组 phase 0s、HK1V11 组 phase 1.2s；其余文字原样。确定性：只依赖行号。
    """
    out = []
    for s in blk:
        t = s.strip()
        if t.startswith("<text") and 'x="10"' in t and "text-anchor" not in t:
            d = GROUP_PHASE[_CUR_ROW[0]]
            out.append(f'<g class="cellwave" style="animation-delay:{d:g}s">')
            out.append(s)
            out.append("</g>")
        else:
            out.append(s)
    return out


_CUR_ROW = [0]


def build():
    raw = SRC.read_text(encoding="utf-8", newline="")
    eol = "\r\n" if "\r\n" in raw else "\n"
    lines = raw.split(eol)
    tail_nl = raw.endswith(eol)
    assert lines[0].lstrip().startswith("<svg"), "line1 应为 <svg>"
    assert lines[1].lstrip().startswith("<style"), "line2 应为字体 <style>"
    while lines and lines[-1].strip() == "":
        lines.pop()
    assert lines[-1].strip() == "</svg>", "末行应为 </svg>"
    end = len(lines) - 1

    def find(pred, start=0, stop=None):
        stop = end if stop is None else stop
        for i in range(start, stop):
            if pred(lines[i]):
                return i
        raise AssertionError("anchor not found")

    def find_in(seq, pred, start=0, stop=None):
        stop = len(seq) if stop is None else stop
        for i in range(start, stop):
            if pred(seq[i]):
                return i
        raise AssertionError("anchor not found in block")

    # ---- 结构锚点（全部 assert 保护） ----
    style_close = find(lambda s: s.strip() == "]]></style>")
    # 源自带的 reduced-motion 守卫：产物只保留 kit 的 1 块 1 声明（避免同一守卫出现两块）
    rm = [i for i in range(style_close) if "prefers-reduced-motion" in lines[i]]
    assert len(rm) == 1, f"源 reduced-motion 守卫应恰 1 处，实得 {len(rm)}"
    lines[rm[0]] = ""
    W_PX = int(re.search(r'width="(\d+)"', lines[0]).group(1))
    bg_i = find(lambda s: s.strip().startswith('<rect x="0" y="0"')
                and 'fill="#ffffff"' in s)
    in_g = find(lambda s: s.strip() == '<g class="in">')
    in_g_close = find(lambda s: s.strip() == "</g>", in_g + 1)
    grid_g = find(lambda s: s.strip() == '<g stroke="#ddd6c8" stroke-width="1">')
    grid_g_close = find(lambda s: s.strip() == "</g>", grid_g + 1)
    # 峰值三角（表末独立 path，Normal 最大行——行号由静态源推导）
    tri_i = find(lambda s: s.strip().startswith("<path d=") and " Z" in s)

    row_spans = {}  # n -> (open_idx, close_idx)
    def group_close(open_i):
        depth = 0
        for i in range(open_i + 1, end):
            t = lines[i].strip()
            if t.startswith("<g ") or t == "<g>":
                depth += 1
            elif t == "</g>":
                if depth == 0:
                    return i
                depth -= 1
        raise AssertionError("group close not found")

    for n in range(N_ROWS):
        o = find(lambda s, n=n: s.strip() == f'<g class="r{n}">',
                 row_spans[n - 1][1] + 1 if n else in_g_close + 1)
        row_spans[n] = (o, group_close(o))
    assert row_spans[N_ROWS - 1][1] < tri_i < grid_g, "峰值三角应位于行组之后、网格组之前"
    PEAK_ROW = peak_row_of(lines, row_spans, N_ROWS)

    # ---- 组装 ----
    o = []
    o.extend(lines[0:style_close + 1])                      # <svg> + 源字体/遗留 class <style>（原样）
    o.append("<style>\n" + KIT_CSS + "\n</style>")          # kit CSS §2 逐字
    o.extend(lines[style_close + 1:bg_i + 1])               # 背景 rect

    # 表头 .head(0)
    o.append('<g class="in head">')
    o.extend(lines[in_g + 1:in_g_close])
    o.append("</g>")

    # 数据行：行组 .row(0.15+0.09n)；数值条簇内层 .row(+0.12) 再包 .cellwave 条簇慢波
    # （duration 4s，delay -0.1n 自上而下递增）；峰值行（静态源推导）条簇在 cellwave 内再加 .pulse-t；
    # 行尾 CHIP/Case 组头标签包 .cellwave（HV1V22=0s / HK1V11=1.2s）
    for n in range(N_ROWS):
        ro, rc = row_spans[n]
        d = 0.15 + 0.09 * n
        _CUR_ROW[0] = n
        o.append(f'<g class="r{n} row" style="animation-delay:{d:.2f}s">')
        blk = lines[ro + 1:rc]
        cs = find_in(blk, lambda s: 'class="bar b' in s and f'b{n}"' in s)
        ce = find_in(blk, lambda s: f'class="dot d{n}"' in s, cs)
        assert blk[cs].strip().startswith("<rect") and blk[ce].strip().startswith("<circle")
        o.extend(blk[:cs])                                   # 行底色带 rect 原样
        o.append(f'<g class="row" style="animation-delay:{d + 0.12:.2f}s">')
        # 条簇行波：4 行连续慢波（4s，相位 -0.1s/行递增）
        ph = -0.1 * n
        ph_s = f"{ph:g}" if ph else "0"
        o.append(f'<g class="cellwave" style="animation-duration:4s;animation-delay:{ph_s}s">')
        if n == PEAK_ROW:
            o.append('<g class="pulse-t" style="animation-delay:-0.8s">')
            o.extend(blk[cs:ce + 1])
            o.append("</g>")
        else:
            o.extend(blk[cs:ce + 1])
        o.append("</g>")                                    # /cellwave
        o.append("</g>")                                    # /内层 row
        o.extend(header_wave(blk[ce + 1:]))
        o.append("</g>")

    # 行组与网格之间的峰值三角：包 .pulse-t（与峰值行簇同色同错相）
    o.append('<g class="pulse-t" style="animation-delay:-0.8s">')
    o.append(lines[tri_i])
    o.append("</g>")

    # 网格线组 .fade(0.05)
    o.append('<g class="fade" style="animation-delay:0.05s">')
    o.extend(lines[grid_g:grid_g_close + 1])
    o.append("</g>")

    # 其余原样（边框 + </svg>）
    o.extend(lines[grid_g_close + 1:])

    text = eol.join(o)
    if tail_nl:
        text += eol
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8", newline="")


NS = "{http://www.w3.org/2000/svg}"


def check():
    res = {}
    try:
        ET.parse(str(OUT))
        res["xml"] = "OK"
    except ET.ParseError as e:
        res["xml"] = f"NG {e}"

    def texts(p):
        return Counter(el.text or "" for el in ET.parse(str(p)).getroot().iter(f"{NS}text"))

    try:
        res["text"] = "OK" if texts(SRC) == texts(OUT) else "NG"
    except Exception as e:
        res["text"] = f"NG {e}"

    data = OUT.read_text(encoding="utf-8")
    res["noscript"] = "OK" if "<script" not in data else "NG"
    res["nosmil"] = "OK" if "<animate" not in data else "NG"
    res["keyframes"] = "OK" if data.count("@keyframes") >= 10 else "NG"

    def svgtag(p):
        m = re.search(r"<svg[^>]*>", Path(p).read_text(encoding="utf-8"))
        return m.group(0) if m else ""

    res["svgtag"] = "OK" if svgtag(SRC) == svgtag(OUT) else "NG"
    res["size"] = "OK" if os.path.getsize(OUT) > 1024 else "NG"
    res["kit_train"] = "OK" if re.search(r"\.flowdot\{[^}]*stroke-width:3\.5", data) else "NG"
    res["kit_pulse"] = "OK" if re.search(r"\.pulse(-[tb])?\{[^}]*transform-box:fill-box", data) else "NG"
    res["no_glow"] = "OK" if not re.search(r'class="[^"]*glow-[bgo]', data) else "NG"
    res["rmfix"] = "OK" if ".flowdot,.flowtail,.sweepband{display:none!important}" in data else "NG"
    # 稳态族 ≥2
    fam = {
        "train": len(re.findall(r'class="[^"]*(flowdot|flowtail)', data)),
        "pulse": len(re.findall(r'class="[^"]*pulse(-[tb])?', data)),
        "wave": len(re.findall(r'class="[^"]*cellwave', data)),
        "grow": len(re.findall(r'class="[^"]*dashgrow', data)),
        "sweep": len(re.findall(r'class="[^"]*sweepband', data)),
        "step": len(re.findall(r'class="[^"]*step"', data)),
    }
    n_fam = sum(1 for v in fam.values() if v > 0)
    res["steady>=2fam"] = f"OK({n_fam})" if n_fam >= 2 else f"NG({n_fam})"
    res["families"] = fam
    return res


def main():
    build()
    res = check()
    data = OUT.read_text(encoding="utf-8")
    cluster_waves = len(re.findall(r'class="cellwave" style="animation-duration:4s', data))
    assert cluster_waves == N_ROWS, f"条簇行波应 {N_ROWS} 行，实得 {cluster_waves}"
    rows_g = len(re.findall(r'class="r\d+ row"', data))
    assert rows_g == N_ROWS, f"数据行应 {N_ROWS} 行，实得 {rows_g}"
    pulses = len(re.findall(r'class="pulse-t"', data))
    assert pulses == 2, f"峰值 pulse-t 应 2 处（峰值行条簇 + 峰值三角），实得 {pulses}"
    print("[make_anim_power_compare_1v11_1v22_h1line v4]",
          "row_g=", rows_g,
          "cellwave=", data.count('class="cellwave"'),
          "(hdr 4 + cluster", cluster_waves, ")",
          "pulse-t=", pulses,
          "fade=", data.count('class="fade"'))
    ok = True
    for k, v in res.items():
        if k != "families":
            print(f"  {k}: {v}")
            ok &= str(v) == "OK" or str(v).startswith("OK(")
    print("  families:", res["families"])
    print("  RESULT:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
# ymzhu 2026-12-23 15:49
