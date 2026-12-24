#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""make_anim_chip_sel1.py — chip_sel1_register_map.svg 动画版生成器
（Motion Kit v4；整体重写 v1，v1 类名/delay/呼吸逻辑不沿用）。

源（只读）:  ../chip_sel1_register_map.svg
输出:        chip_sel1_register_map.svg

v4 规格（1100×3060，chip_sel=1 寄存器默认字节映射 · 53 行 = 48 寄存器行 + 5 折叠行）：
- 入场：head 标题+位号列+POR 表头(0) → 53 行 0.15 起 0.03s 递进
  （至 1.71）→ 底部图例+脚注 head(1.8)。一次性总长 2.35s ≤ 2.5s。
- 稳态（v4.2 数据密集清效；取代 v1 的 233 处低幅呼吸）：
  本图 53 行 ≥ 20 行阈值 = 数据密集（§3 数据密度硬指标，2026-10-29
  用户定调"行列多时呼吸严重影响读数体验"）——数据区禁一切弥漫动效：
  · v4.2 删除：53 行整行 cellwave 行波（原 0.2s/行、周期 10.2s 地址扫描
    波）与 POR 默认值列 sweepband 语义扫光（含 defs 渐变/clipPath）。
  · 脉冲 pulse×3（v4.1 为 ×4，密集规则 ≤3 → 删 0x30 TEST_PRTCT 行脉冲，
    该行语义已由 chip_sel0 图的 0x30 pulse 承担）：
    0x1D 行 khead_20b_sel[2:0] 单元格（rect+2text 三连）pulse（琥珀，
    -0.7s，1111v1 位图里 khead 字段落在 0x1D[7:5]）；
    0x0A 行组（PWRC 等 cs=1 独有寄存器行，Reg_1V11 CHIP_SEL=1 才有）pulse-b
    （蓝，整行组，-1.4s）；
    0x09 行组（cs=1 独有寄存器行）pulse-t（深青，-2.1s）。
  · chrome 呼吸 cellwave×1（v4.2 第二稳态族补足，唯一许可方式）：
    底部图例+脚注组（非数据 chrome）kit 原幅呼吸（wave 0.72 幅度，
    2.6s）——数据行零波、读数区静止。
- 铁律：源 SVG 只读；<text> 多重集 / svg 开标签 / 几何颜色零改动；
  纯 CSS 无 script 无 SMIL；kit CSS §2 逐字嵌入；背景 rect 保留
  （v4.2 起 defs 扫光项移除，源图本无 defs）；reduced-motion 用 kit
  原文；确定性幂等（只依赖源 SVG）。
"""
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
import re
import os

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))   # = images/
from _siteio import out_path, archive_snapshot, read_text_lf  # noqa: E402
BASE = Path(__file__).resolve().parents[1]   # images/（随脚本位置推导，不再写死绝对路径）
SRC = BASE / "chip_sel1_register_map.svg"
OUT = out_path("images/anim/chip_sel1_register_map.svg")

# MOTION_KIT.md §2 — Motion Kit CSS v4（逐字嵌入，不增删类）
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

LABEL_X = "158"
N_ROWS = 53        # 1111v1：48 寄存器行 + 5 折叠行（钉子：与源 SVG 行标签数一致）
ROW_STEP = 0.03
# v4.2 密集清效：0x30 行脉冲删（≤3 上限；语义由 chip_sel0 图承担），
# 保留 0x1D khead 变更格 + cs=1 独有的 0x09/0x0A 行组
ROW_PULSES = {"0x0A": ("pulse-b", "-1.4s"),        # cs=1 独有寄存器行（PWRC 等）
              "0x09": ("pulse-t", "-2.1s")}        # cs=1 独有寄存器行
CELL_PULSES = {"0x1D": ("khead_20b_sel[2:0]", "pulse", "-0.7s")}   # 1111v1：khead 字段现落 0x1D[7:5]


def attrs_of(line):
    m = re.match(r'^\s*<([A-Za-z][\w-]*)((?:\s+[\w-]+="[^"]*")*)\s*/?>', line)
    if not m:
        return None, None
    return m.group(1), dict(re.findall(r'([\w-]+)="([^"]*)"', m.group(2)))


def text_of(line):
    m = re.match(r'^\s*<text\b[^>]*>(.*?)</text>\s*$', line)
    return m.group(1) if m else None


def build():
    raw = read_text_lf(SRC)   # 源若为 CRLF 也归一为 LF，产物不继承换行符
    eol = "\r\n" if "\r\n" in raw else "\n"
    tail_nl = raw.endswith(eol)
    lines = raw.split(eol)
    if tail_nl:
        lines = lines[:-1]
    assert lines[0].startswith("<?xml"), "line1 应为 XML 声明"
    assert lines[1].lstrip().startswith("<svg"), "line2 应为 <svg>"
    assert lines[-1].strip() == "</svg>", "末行应为 </svg>"
    end = len(lines) - 1
    assert attrs_of(lines[2])[0] == "rect", "line3 应为背景 rect"
    for i in range(2, end):                       # 源为每元素一行的扁平 SVG
        assert attrs_of(lines[i])[0] in ("rect", "text", "circle"), f"line{i+1} 非预期元素"

    def is_row_label(line):
        tag, at = attrs_of(line)
        return (tag == "text" and at.get("x") == LABEL_X
                and at.get("font-weight") == "600"
                and (text_of(line) or "").startswith("0x"))

    row_starts = [i for i in range(3, end) if is_row_label(lines[i])]
    assert len(row_starts) == N_ROWS, f"应 {N_ROWS} 行，实际 {len(row_starts)}"
    legend = next(i for i in range(row_starts[-1] + 1, end) if text_of(lines[i]) == "图例")
    assert "POR 默认值" in lines[row_starts[0] - 1] or \
        any("POR 默认值" in lines[i] for i in range(3, row_starts[0])), "POR 表头缺失"

    rows = []
    for k, s in enumerate(row_starts):
        e = row_starts[k + 1] if k + 1 < len(row_starts) else legend
        label = text_of(lines[s]) or ""
        prefix = label.split(" ")[0]
        rows.append((s, e, prefix, label))
    row_pulse_map = {(s, e): ROW_PULSES[p] for s, e, p, _ in rows if p in ROW_PULSES}
    cell_pulse_map = {}
    for s, e, p, _label in rows:
        if p in CELL_PULSES:
            field, kind, delay = CELL_PULSES[p]
            t = next((i for i in range(s + 1, e) if field in (text_of(lines[i]) or "")), None)
            assert t is not None, f"{p} 行未找到 {field}"
            assert attrs_of(lines[t - 1])[0] == "rect", f"{field} 前应为 rect"
            assert attrs_of(lines[t + 1])[0] == "text", f"{field} 后应为 value text"
            cell_pulse_map[t - 1] = (kind, delay, t + 1)
    assert len(cell_pulse_map) == 1 and len(row_pulse_map) == 2, "脉冲定位数异常"

    # ---- v4.2 数据密集清效：不构建 POR 列扫光（defs 渐变/clipPath 一并不产出）----

    # ---- 组装 ----
    o = []
    o.append(lines[0])                              # <?xml?>
    o.append(lines[1])                              # <svg ...>
    o.append("<style>\n" + KIT_CSS + "\n</style>")  # kit CSS（§2 逐字）
    o.append(lines[2])                              # 白底 rect（源图无 defs，v4.2 起不再新增扫光 defs）

    o.append('<g class="head">')                    # 标题 + 位号列 + POR 表头 (0)
    o.extend(lines[3:row_starts[0]])
    o.append("</g>")

    # v4.2：数据行零稳态波（行波 cellwave 已删），仅保留 ≤3 个语义 pulse
    for k, (s, e, _p, _lb) in enumerate(rows):
        delay = round(0.15 + ROW_STEP * k, 2)
        o.append(f'<g class="row" style="animation-delay:{delay}s">')
        if (s, e) in row_pulse_map:
            kind, pd = row_pulse_map[(s, e)]
            o.append(f'<g class="{kind}" style="animation-delay:{pd}">')
        i = s
        while i < e:
            if i in cell_pulse_map:
                kind, pd, stop = cell_pulse_map[i]
                o.append(f'<g class="{kind}" style="animation-delay:{pd}">')
                o.extend(lines[i:stop + 1])
                o.append("</g>")
                i = stop + 1
                continue
            o.append(lines[i])
            i += 1
        if (s, e) in row_pulse_map:
            o.append("</g>")
        o.append("</g>")

    o.append('<g class="head" style="animation-delay:1.8s">')  # 图例 + 脚注
    o.append('<g class="cellwave">')                # v4.2：非数据 chrome 呼吸（第二稳态族，kit 原幅 2.6s）
    o.extend(lines[legend:end])
    o.append("</g>")
    o.append("</g>")

    o.append(lines[end])  # </svg>
    text = eol.join(o)
    if tail_nl:
        text += eol
    archive_snapshot("images/anim/chip_sel1_register_map.svg", "auto" + __import__("datetime").date.today().strftime("%Y%m%d"))
    OUT.write_text(text, encoding="utf-8", newline="")
    return {"cellwave_chrome": text.count('class="cellwave"'),
            "pulse": len(re.findall(r'class="pulse(-[tb])?"', text)),
            "sweepband": text.count('class="sweepband"'),
            "row": text.count('class="row"'), "head": text.count('class="head"')}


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
    res["kit_sweep"] = "OK" if "var(--sweepP" in data else "NG"
    rm = re.search(r"prefers-reduced-motion.*?flowdot,.flowtail,.sweepband\{display:none!important\}", data, re.S)
    res["rmfix"] = "OK" if (rm and re.search(r"prefers-reduced-motion.*?opacity:1!important", data, re.S)) else "NG"
    res["no_glow"] = "OK" if not re.search(r'class="[^"]*glow-[bgo]', data) else "NG"
    fam = {"train": len(re.findall(r'class="[^"]*(flowdot|flowtail)', data)),
           "pulse": len(re.findall(r'class="[^"]*pulse(-[tb])?', data)),
           "sweep": len(re.findall(r'class="[^"]*sweepband', data)),
           "grow": len(re.findall(r'class="[^"]*dashgrow', data)),
           "wave": len(re.findall(r'class="[^"]*cellwave', data)),
           "step": len(re.findall(r'class="[^"]*step"', data))}
    n_fam = sum(1 for v in fam.values() if v > 0)
    res["steady>=2fam"] = f"OK({n_fam})" if n_fam >= 2 else f"NG({n_fam})"
    return res


def main():
    stats = build()
    res = check()
    print("[make_anim_chip_sel1 v4]", stats)
    ok = True
    for k, v in res.items():
        print(f"  {k}: {v}")
        ok &= (v == "OK" or v.startswith("OK("))
    print("  RESULT:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
# ymzhu 2026-12-24 19:24
