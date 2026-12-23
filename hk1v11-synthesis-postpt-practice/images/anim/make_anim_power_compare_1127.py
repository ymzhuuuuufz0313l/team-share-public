#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""make_anim_power_compare_1127.py — 图③ HK1V11 长短编码 × 测试图案 动画版（Motion Kit v4）。

图 id「power_compare_1127」是历史名；静态源自 2026-12-23 起为 1223 代（24 行 = 短编码 12 + 长编码 12，
Run 代 1223 / Area 327916（ymzhu 2026-12-23 确认；1217 代为 325881、1207 代为 311772）；同名换代，
先例 power_compare_hk11）。本脚本只依赖静态源：行数由常量给出，
峰值行与其辉光色一律从静态源读出（不写死行号 / 数值 / 颜色）。

power_compare_1127（554×610，静态版 = images/svg/ 下同名 svg；行名 HK1V11 × 四 pattern，
NORMAL = 原测试模式为表格末 9px 灰字脚注）规格：
- 入场（两段递进，总长 ≈2.8s；18 行版为 2.54s）：
  · 表头组 .head(0)
  · 短编码 12 行 r0~r11 .row，0.15s 起 0.09s 递进（末行 1.14s）；
    长编码 12 行 r12~r23 第二段，1.15s 起 0.09s 递进（末行 2.14s）——先短后长两段递进
  · 每行数值条簇（bar rect + dot circle）再包一层 .row（行 delay+0.12s）
    = 先文字行、后数值条的分层入场；末簇 2.14+0.12+0.55 ≈ 2.81s
  · 峰值三角 path（全表 Total Power 最大行；1223 代为长编码 4.46G NORMAL）包 .fade(2.0s) 后入
  · 网格线组 .fade(0.05)
- 稳态（3 族）：
  · 编码组头 cellwave：每行「短编码/长编码」文字（x=117）包 .cellwave（2.6s 呼吸），
    短编码组 phase 0s、长编码组 phase 1.2s 错相；
  · 条簇慢波：24 行数值条簇（bar+dot）逐行包 .cellwave duration 4s、
    相位 -0.1s/行自上而下递增 —— 4s ≠ 2.6s 两波永不锁相；
  · 峰值 pulse：全表最大行条簇 pulse-p 辉光（-1.2s），辉光色 = 该行条色 token（由静态源读出）。
- 铁律：源 SVG 只读；text 多重集 / svg 开标签 / 几何颜色零改动；纯 CSS 无 script；
  kit CSS §2 逐字嵌入；源字体 <style> 原样保留（reduced-motion 守卫只留 kit 一块）；
  确定性幂等（只依赖源 SVG）。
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
SRC = BASE / "images" / "svg" / "power_compare_1127.svg"
OUT = BASE / "images" / "anim" / "power_compare_1127.svg"
N_ROWS = 24          # 静态源 = 24 行（短编码 12 + 长编码 12；2026-12-23 起 1223 代）
N_SHORT = 12         # 短编码段行数（r0~r11）


def motion_css(rgb):
    """元素级动效：峰值行辉光脉冲。辉光色 = 峰值行条色 token（静态源读出的 #rrggbb → rgb），
    配色按「编码 × 速率」（ymzhu 2026-11-27 定稿；与 kit 琥珀/深青/蓝 pulse 同族错相）。"""
    c = "%d,%d,%d" % tuple(rgb)
    return "\n".join([
        ".pulse-p{transform-box:fill-box;transform-origin:center;animation:pulseP 2.8s ease-in-out infinite}",
        "@keyframes pulseP{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(" + c + ",0))}"
        "50%{opacity:.8;filter:drop-shadow(0 0 10px rgba(" + c + ",.75))}}",
    ])


def peak_row_of(lines, row_spans, n_rows):
    """峰值行 = Total Power 文本（行组最后一个 <text>）最大的数据行；只读静态源，不写死行号。"""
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

def row_delay(n):
    """两段递进入场 delay：短编码 0.15s 起，长编码 1.15s 起，段内均 0.09s 递进。"""
    if n < N_SHORT:
        return 0.15 + 0.09 * n
    return 1.15 + 0.09 * (n - N_SHORT)


def code_wave(blk):
    """编码组头文字块：每行「短编码/长编码」文字（x=117）包 .cellwave。
    短编码组 phase 0s、长编码组 phase 1.2s；其余文字原样。确定性：只依赖源行文本。"""
    out = []
    for s in blk:
        t = s.strip()
        if t.startswith("<text") and (">短编码<" in t or ">长编码<" in t):
            d = 0.0 if ">短编码<" in t else 1.2
            out.append(f'<g class="cellwave" style="animation-delay:{d:g}s">')
            out.append(s)
            out.append("</g>")
        else:
            out.append(s)
    return out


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
    assert row_spans[N_ROWS - 1][1] < grid_g, "行组应全部位于网格组之前"
    # 峰值行与辉光色：从静态源推导（全表 Total Power 最大行；辉光色 = 该行 bar 的 fill token）
    PEAK_ROW = peak_row_of(lines, row_spans, N_ROWS)
    _bar = lines[find_in(lines, lambda s: 'class="bar b%d"' % PEAK_ROW in s)]
    _hex = re.search(r'fill="#([0-9a-f]{6})"', _bar).group(1)
    GLOW = tuple(int(_hex[k:k + 2], 16) for k in (0, 2, 4))

    # ---- 组装 ----
    o = []
    o.extend(lines[0:style_close + 1])                      # <svg> + 源字体/遗留 class <style>（原样）
    o.append("<style>\n" + KIT_CSS + "\n</style>")          # kit CSS §2 逐字
    o.append("<style>\n" + motion_css(GLOW) + "\n</style>")  # 元素级动效（仅动画产物）
    o.extend(lines[style_close + 1:bg_i + 1])               # 背景 rect（无 defs，源本无 defs）

    # 表头 .head(0)
    o.append('<g class="in head">')
    o.extend(lines[in_g + 1:in_g_close])
    o.append("</g>")

    # 数据行：两段递进 .row；数值条簇内层 .row(+0.12) 再包 .cellwave 条簇慢波
    # （duration 4s，delay -0.1n 自上而下递增）；峰值行（静态源推导）条簇在 cellwave 内加 pulse-p；
    # 每行「短编码/长编码」文字包 .cellwave（短=0s / 长=1.2s 错相）
    for n in range(N_ROWS):
        ro, rc = row_spans[n]
        d = row_delay(n)
        o.append(f'<g class="r{n} row" style="animation-delay:{d:.2f}s">')
        blk = lines[ro + 1:rc]
        cs = find_in(blk, lambda s: 'class="bar b' in s and f'b{n}"' in s)
        ce = find_in(blk, lambda s: f'class="dot d{n}"' in s, cs)
        assert blk[cs].strip().startswith("<rect") and blk[ce].strip().startswith("<circle")
        o.extend(blk[:cs])                                  # 行底色带 + 行首文字区（原样）
        o.append(f'<g class="row" style="animation-delay:{d + 0.12:.2f}s">')
        # 条簇行波：整表连续慢波（4s，相位 -0.1s/行递增）
        ph = -0.1 * n
        ph_s = f"{ph:g}" if ph else "0"
        o.append(f'<g class="cellwave" style="animation-duration:4s;animation-delay:{ph_s}s">')
        if n == PEAK_ROW:
            o.append('<g class="pulse-p" style="animation-delay:-1.2s">')
            o.extend(blk[cs:ce + 1])
            o.append("</g>")
        else:
            o.extend(blk[cs:ce + 1])
        o.append("</g>")                                    # /cellwave
        o.append("</g>")                                    # /内层 row
        o.extend(code_wave(blk[ce + 1:]))
        o.append("</g>")

    # 行组与网格组之间：峰值三角 path 包 .fade(2.0s) 后入 + cellwave 同相慢波；其余原样
    n_tri = 0
    for s in lines[row_spans[N_ROWS - 1][1] + 1:grid_g]:
        if s.strip().startswith("<path") and 'fill="' in s:
            ph = -0.1 * PEAK_ROW
            o.append('<g class="fade" style="animation-delay:2.0s">')
            o.append(f'<g class="cellwave" style="animation-duration:4s;animation-delay:{ph:g}s">')
            o.append(s)
            o.append("</g>")
            o.append("</g>")
            n_tri += 1
        else:
            o.append(s)
    assert n_tri == 1, f"峰值三角 path 应 1 处，实得 {n_tri}"

    # 网格线组 .fade(0.05)
    o.append('<g class="fade" style="animation-delay:0.05s">')
    o.extend(lines[grid_g:grid_g_close + 1])
    o.append("</g>")

    # 其余原样（脚注 9px 行 + 边框 + </svg>）；脚注包 .fade(2.2s) 随峰值行后入
    n_foot = 0
    for s in lines[grid_g_close + 1:]:
        if s.strip().startswith("<text") and 'font-size="9"' in s:
            o.append('<g class="fade" style="animation-delay:2.2s">')
            o.append(s)
            o.append("</g>")
            n_foot += 1
        else:
            o.append(s)
    assert n_foot == 1, f"脚注 9px 文字应 1 处，实得 {n_foot}"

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
        "pulse": len(re.findall(r'class="[^"]*pulse(-[tbn])?', data)),
        "wave": len(re.findall(r'class="[^"]*cellwave', data)),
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
    assert cluster_waves == N_ROWS + 1, f"条簇行波应 {N_ROWS} 行 + 峰值三角 1 处，实得 {cluster_waves}"
    rows_g = len(re.findall(r'class="r\d+ row"', data))
    assert rows_g == N_ROWS, f"数据行应 {N_ROWS} 行，实得 {rows_g}"
    n_short = len(re.findall(r'class="cellwave" style="animation-delay:0s"', data))
    n_long = len(re.findall(r'class="cellwave" style="animation-delay:1.2s"', data))
    assert n_short == N_SHORT and n_long == N_ROWS - N_SHORT, \
        f"编码组头波应短 {N_SHORT} / 长 {N_ROWS - N_SHORT}，实得 {n_short}/{n_long}"
    pulses = len(re.findall(r'class="pulse-p"', data))
    assert pulses == 1, f"峰值 pulse-p 应 1 处，实得 {pulses}"
    print("[make_anim_power_compare_1127 v4]",
          "row_g=", rows_g,
          "cellwave=", data.count('class="cellwave"'),
          "(hdr", n_short + n_long, "+ cluster", cluster_waves, ")",
          "pulse-p=", pulses,
          "fade=", data.count('class="fade"'))
    ok = True
    for k, v in res.items():
        if k == "families":
            print("  families:", v)
            continue
        print("  %-12s %s" % (k, v))
        if str(v).startswith("NG"):
            ok = False
    if not ok:
        raise SystemExit("check FAIL")
    print("ALL PASS")


if __name__ == "__main__":
    main()
# ymzhu 2026-12-23 15:43
