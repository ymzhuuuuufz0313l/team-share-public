#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""make_anim_power_compare_hk11.py — v5（当代按源 SVG 末六行推导，2026-12-23 起 = 1223 代；v4 的 23 行/572 高/1117-1118
高亮位置硬编码全部废除）

power_compare_hk11（画布宽高从源 svg 根标签解析，当前 636×858；柱状对比表，
静态版=images/svg/ 下同名 svg；行数 N_ROWS 从源行组 r0..rN 推导，当前 36 行，
末六行为当代（1223）：r30~r32 短编码 3G/4G/4.46G（紫 #7c3aed 行底）、r33~r35
长编码 3G/4G/4.46G（青绿 #0d7377 行底）；1207 六行 2026-12-17 退为历史行、无行底）规格：
- 入场（总长 ≤2.5s）：
  · 表头组 .head(0)
  · 数据行 r0~r(N-1) .row，0.15s 起 0.09s 递进（36 行末行 0.15+0.09×35=3.30s ——
    条簇再 +0.12s 分层；行文字入场总长按 v4 契约放宽到行数推导值，不回退）
  · 每行数值条簇（bar rect + dot circle）再包一层 .row（行 delay+0.12s）
    = 先文字行、后数值条的分层入场
  · 网格线组 .fade(0.05)
- 稳态（纯呼吸系；用户 2026-10-28 验收：亮闪扫光刺眼，sweepband 文字光带不注入）：
  · 行波 A（组头）：Run 代列文字（x=158 的 0922/1003/1015/1027/1117/1118/1127）
    各包一层 .cellwave（opacity .72 呼吸）；老代（0922/1003/1015/1027）phase 0s、
    新代（1117/1118/1127）phase 1.2s 错相位；
  · 行波 B（条簇慢波）：全部 N 行数值条簇（bar+dot）逐行包 .cellwave，
    自上而下相位 -0.1s/行递增、duration 4s——与组头 2.6s 永不锁相；
  · pulse ×6（错相位，全部落在当代六行，按行数推导 N-6..N-1）：短编码紫条 pulse-b3
    （#7c3aed 辉光，-0.4/-1.2/-2.0s）；N-3..N-1 长编码青绿条 pulse-c7
    （#0d7377 辉光，-0.8/-1.6/-2.4s）；
  · 高亮行底呼吸带：1127 六行行底 rect（紫 3 + 青绿 3）各包 .purpband
    （3.6s，行间 -1.2s 错相，opacity 纯呼吸与颜色无关）；
  · 1127 代行进色带 ×2：紫带 fill=url(#gCmp1127P) / 青绿带 fill=url(#gCmp1127T)
    （动画版自注入渐变），裁剪区 cSweep1127P/T 按 1127 六行行底 y 范围推导，
    inline animation-delay 2.6s 与紫带错开；均复用 kit sweepMove keyframes；
  · 源模板遗留覆盖层（breath*/cCmp*/gCmp3）已于 2026-11-27 删除，无 dashgrow 箭头线。
- 铁律：源 SVG 只读；text 多重集 / svg 开标签 / 几何颜色零改动；纯 CSS 无 script；
  kit CSS §2 逐字嵌入；源 defs + 背景 rect 保留（assert 保护）；源字体 <style> 原样保留；
  reduced-motion 双保险（源块 + kit 块都在）；确定性幂等（只依赖源 SVG）。
- 源模板 2026-11-27 起无遗留覆盖层（breath*/cCmp*/gCmp3 已删）；动画版渐变全部自注入。
"""
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from pathlib import Path
import re
import os

BASE = Path(r"E:\project\team-share-public\hk1v11-synthesis-postpt-practice")
SRC = BASE / "images" / "svg" / "power_compare_hk11.svg"
OUT = BASE / "images" / "anim" / "power_compare_hk11.svg"

# Run 代列标签全集（从源行文本推导命中，不用于硬编码行号）
RUN_LABELS = ("0922", "1003", "1015", "1027", "1117", "1118", "1127")
NEW_GEN = ("1117", "1118", "1127")

# 元素级动效声明：静态源只保留视觉初态（opacity/transform-origin），
# 动画版在这里补回 animation 引用，静态图因此不含未定义 keyframes 的悬空引用
MOTION_CSS = "\n".join([
    # v5：源尾遗留 .breath3 紫带位置停在旧 1117 高亮（y=475，现普通行），不再赋予动画；
    # 全部遗留覆盖层（breath/breath2/breath3）统一按静态外观保留。
    ".cmpband3{animation:sweepMove 4s ease-in-out 1s infinite}",
    # 1127 高亮行底的呼吸带：紫/青绿行底 rect 均包 .purpband（纯 opacity，与颜色无关），
    # 周期 3.6s，行间 -1.2s 错相。
    ".purpband{animation:purp 3.6s ease-in-out infinite}",
    "@keyframes purp{0%,100%{opacity:1}50%{opacity:.45}}",
    # 1127 短编码（紫 #7c3aed）条簇辉光脉冲
    ".pulse-b3{transform-box:fill-box;transform-origin:center;animation:pulseB3 2.8s ease-in-out infinite}",
    "@keyframes pulseB3{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(124,58,237,0))}50%{opacity:.8;filter:drop-shadow(0 0 10px rgba(124,58,237,.75))}}",
    # 1127 长编码（青绿 #0d7377）条簇辉光脉冲
    ".pulse-c7{transform-box:fill-box;transform-origin:center;animation:pulseC7 2.8s ease-in-out infinite}",
    "@keyframes pulseC7{0%,100%{opacity:1;filter:drop-shadow(0 0 0 rgba(13,115,119,0))}50%{opacity:.8;filter:drop-shadow(0 0 10px rgba(13,115,119,.75))}}",
])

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

N_HDR_TOTAL = None  # build() 里统计组头标签数，供 main 断言复述


def header_wave(blk):
    """行尾文字块：Run 代列文字（x=158 的 0922/…/1127）各包一层 .cellwave。

    老代（0922/1003/1015/1027）phase 0s、新代（1117/1118/1127）phase 1.2s；
    其余文字原样。确定性：只依赖源行文本。
    """
    out = []
    for s in blk:
        t = s.strip()
        hit = None
        if t.startswith("<text"):
            for lab in RUN_LABELS:
                if f">{lab}<" in t:
                    hit = lab
                    break
        if hit is not None:
            d = 0.0 if hit not in NEW_GEN else 1.2
            out.append(f'<g class="cellwave" style="animation-delay:{d:g}s">')
            out.append(s)
            out.append("</g>")
        else:
            out.append(s)
    return out


def build():
    global N_HDR_TOTAL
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
    defs_close = find(lambda s: s.strip() == "</defs>")
    # 画布宽高动态（v5：不写死 572；从 svg 根标签解析）
    W_PX = int(re.search(r'width="(\d+)"', lines[0]).group(1))
    H_PX = int(re.search(r'height="(\d+)"', lines[0]).group(1))
    bg_i = find(lambda s: s.strip().startswith('<rect x="0" y="0"')
                and f'height="{H_PX}"' in s and 'fill="#ffffff"' in s)
    in_g = find(lambda s: s.strip() == '<g class="in">')
    in_g_close = find(lambda s: s.strip() == "</g>", in_g + 1)
    grid_g = find(lambda s: s.strip() == '<g stroke="#ddd6c8" stroke-width="1">')
    grid_g_close = find(lambda s: s.strip() == "</g>", grid_g + 1)

    # ---- 行数推导（v5：从源行组 r0..rN 连续扫描，不写死） ----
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

    n = 0
    while True:
        try:
            o = find(lambda s, n=n: s.strip() == f'<g class="r{n}">',
                     row_spans[n - 1][1] + 1 if n else in_g_close + 1)
        except AssertionError:
            break
        row_spans[n] = (o, group_close(o))
        n += 1
    N_ROWS = n
    assert N_ROWS >= 20, f"行组异常偏少：{N_ROWS}"
    assert row_spans[N_ROWS - 1][1] < grid_g, "行组应全部位于网格组之前"

    # ---- 1127 高亮行推导：短编码紫 #7c3aed / 长编码青绿 #0d7377 行底 rect ----
    hl_band = {}  # n -> fill色
    hl_spans = {}  # n -> (y0, y1)
    for n in range(N_ROWS):
        blk = lines[row_spans[n][0] + 1:row_spans[n][1]]
        if any(f'>{lab}<' in s and s.strip().startswith("<text")
               for s in blk for lab in ("1117", "1118")):
            continue  # 1117/1118 已退普通行，无高亮行底；1127 行靠行底颜色识别
        for color in ("#7c3aed", "#0d7377"):
            band = next((s for s in blk
                         if s.strip().startswith('<rect x="0"') and color in s), None)
            if band is not None:
                assert n not in hl_band, f"r{n} 出现多条高亮行底"
                m = re.search(r'y="(-?[\d.]+)"\s+width="[\d.]+"\s+height="([\d.]+)"', band)
                assert m, f"r{n} 高亮行底 rect 解析失败: {band}"
                hl_band[n] = color
                hl_spans[n] = (float(m.group(1)), float(m.group(1)) + float(m.group(2)))
    # 1127 六行应恰为表末六行：前三短编码紫、后三长编码青绿
    purple_rows = [n for n, c in hl_band.items() if c == "#7c3aed"]
    lc_rows = [n for n, c in hl_band.items() if c == "#0d7377"]
    assert purple_rows == [N_ROWS - 6, N_ROWS - 5, N_ROWS - 4], \
        f"1127 短编码紫行应 r{N_ROWS-6}~r{N_ROWS-4}，实得 {purple_rows}"
    assert lc_rows == [N_ROWS - 3, N_ROWS - 2, N_ROWS - 1], \
        f"1127 长编码青绿行应 r{N_ROWS-3}~r{N_ROWS-1}，实得 {lc_rows}"
    # Current tag comes from the data layer (1223 since 2026-12-23; 1217 / 1207 / 1201 / 1127 before):
    # never hard-coded, so a generation switch does not need logic changes in this file.
    sys.path.insert(0, r"E:\project\HK1V11\GITHUB\PPT\back_ppt")
    _CUR_TAG = [str(r[0]) for r in __import__("power_compare_rows").ROWS_FULL if str(r[0]).startswith("HK1V11 (")][-1]
    _CUR_TAG = _CUR_TAG.split("(")[1].rstrip(")")
    assert all(any(f'>{_CUR_TAG}<' in s and s.strip().startswith('<text')
                   for s in lines[row_spans[k][0] + 1:row_spans[k][1]])
               for k in purple_rows + lc_rows), "高亮行 Run 代列应为 %s" % _CUR_TAG
    sweep_y0 = min(a for a, _ in hl_spans.values())
    sweep_y1 = max(b for _, b in hl_spans.values())
    purp_y0 = min(hl_spans[n][0] for n in purple_rows)
    purp_y1 = max(hl_spans[n][1] for n in purple_rows)
    lc_y0 = min(hl_spans[n][0] for n in lc_rows)
    lc_y1 = max(hl_spans[n][1] for n in lc_rows)

    # ---- pulse 簇（1127 六行，错相位） ----
    pulse_of = {}
    for k, n in enumerate(purple_rows):
        pulse_of[n] = ("pulse-b3", f"{-0.4 - 0.8 * k:g}s")
    for k, n in enumerate(lc_rows):
        pulse_of[n] = ("pulse-c7", f"{-0.8 - 0.8 * k:g}s")

    # ---- 组装 ----
    o = []
    o.extend(lines[0:style_close + 1])                      # <svg> + 源字体/遗留 class <style>（原样）
    o.append("<style>\n" + KIT_CSS + "\n</style>")          # kit CSS §2 逐字
    o.append("<style>\n" + MOTION_CSS + "\n</style>")      # 元素级动效（仅动画产物）
    # 源模板 2026-11-27 起已清掉 breath*/cCmp*/gCmp3 遗留层（装饰带由生成器 _DECOR 行内绘制），
    # 动画版的行进色带渐变全部自注入，不再依赖源 defs
    assert not any(s in raw for s in ("cCmp3", "gCmp3", 'class="breath')), "源应无 breath/cCmp/gCmp 遗留层"
    o.extend(lines[style_close + 1:defs_close])             # 源 defs（铁律 4：marker/clip 依赖）
    # 动画版新增：1127 短编码（紫）与长编码（青绿）行进扫光裁剪区（静态版不注入 → 无固定色块）
    # 裁剪宽 = 画布宽 - 2（不硬编码，与 sweepP 口径一致、右侧 2px 不参与）
    CLIP_W = W_PX - 2
    # 扫光位移：x=-180 宽 180 的带，位移量 = 画布宽 + 180 → 末帧带左缘 = 画布宽，
    # 完全退出裁剪区（亮核不停留、复位不残留）
    SWEEP_P = W_PX + 180
    o.append(f'<clipPath id="cSweep1127P"><rect x="1" y="{purp_y0:g}" width="{CLIP_W}" '
             f'height="{purp_y1 - purp_y0:g}"/></clipPath>')
    o.append(f'<clipPath id="cSweep1127T"><rect x="1" y="{lc_y0:g}" width="{CLIP_W}" '
             f'height="{lc_y1 - lc_y0:g}"/></clipPath>')
    # 1127 行进色带渐变（紫/青绿，动画版自注入）
    for gid, col in (("gCmp1127P", "#7c3aed"), ("gCmp1127T", "#0d7377")):
        o.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="1" y2="0">')
        o.append(f'<stop offset="0" stop-color="{col}" stop-opacity="0"/>')
        o.append(f'<stop offset="0.5" stop-color="{col}" stop-opacity="0.25"/>')
        o.append(f'<stop offset="1" stop-color="{col}" stop-opacity="0"/>')
        o.append("</linearGradient>")
    o.append(lines[defs_close])                             # </defs>
    o.extend(lines[defs_close + 1:bg_i + 1])                # 背景 rect（扫光带已移除）

    # 表头 .head(0)
    o.append('<g class="in head">')
    o.extend(lines[in_g + 1:in_g_close])
    o.append("</g>")

    # 数据行：行组 .row(0.15+0.09n)；数值条簇内层 .row(+0.12) 再包 .cellwave 条簇慢波
    # （duration 4s，delay -0.1n 自上而下递增）；1127 六行簇在 cellwave 内再加 pulse；
    # 行尾 Run 代列标签包 .cellwave（老代 0s / 新代 1.2s）
    N_HDR_TOTAL = sum(1 for n in range(N_ROWS)
                      for s in lines[row_spans[n][0] + 1:row_spans[n][1]]
                      if s.strip().startswith("<text")
                      and any(f">{lab}<" in s for lab in RUN_LABELS))
    assert N_HDR_TOTAL >= 7, f"Run 代列标签过少：{N_HDR_TOTAL}"
    for n in range(N_ROWS):
        ro, rc = row_spans[n]
        d = 0.15 + 0.09 * n
        o.append(f'<g class="r{n} row" style="animation-delay:{d:.2f}s">')
        blk = lines[ro + 1:rc]
        cs = find_in(blk, lambda s: 'class="bar b' in s and f'b{n}"' in s)
        ce = find_in(blk, lambda s: f'class="dot d{n}"' in s, cs)
        assert blk[cs].strip().startswith("<rect") and blk[ce].strip().startswith("<circle")
        # 行首区高亮行底 rect（仅 1127 六行：紫 3 + 青绿 3）包 .purpband 呼吸带；其余行首内容原样
        for s in blk[:cs]:
            if n in hl_band and s.strip().startswith('<rect x="0"') and hl_band[n] in s:
                k = (purple_rows + lc_rows).index(n)
                o.append(f'<g class="purpband" style="animation-delay:{-1.2 * k:g}s">')
                o.append(s)
                o.append("</g>")
            else:
                o.append(s)
        o.append(f'<g class="row" style="animation-delay:{d + 0.12:.2f}s">')
        # 条簇行波：全表 N 行连续慢波（4s，相位 -0.1s/行递增）
        ph = -0.1 * n
        ph_s = f"{ph:g}" if ph else "0"
        o.append(f'<g class="cellwave" style="animation-duration:4s;animation-delay:{ph_s}s">')
        if n in pulse_of:
            cls, ph = pulse_of[n]
            o.append(f'<g class="{cls}" style="animation-delay:{ph}">')
            o.extend(blk[cs:ce + 1])
            o.append("</g>")
        else:
            o.extend(blk[cs:ce + 1])
        o.append("</g>")                                    # /cellwave
        o.append("</g>")                                    # /内层 row
        o.extend(header_wave(blk[ce + 1:]))
        o.append("</g>")

    # 行组与网格之间的原样内容（空 clip 占位 <g clip-path="url(#cBody)"></g> 等）原样保留
    o.extend(lines[row_spans[N_ROWS - 1][1] + 1:grid_g])

    # 网格线组 .fade(0.05)
    o.append('<g class="fade" style="animation-delay:0.05s">')
    o.extend(lines[grid_g:grid_g_close + 1])
    o.append("</g>")

    # 1127 六行的两条行进色带（紫 gCmp1127P / 青绿 gCmp1127T，动画版自注入渐变；
    # 静态版保持空白；sweepMove keyframes 来自 kit，不新造）。注入在网格组之后 = 行之上同 z 序
    o.append(f'<g clip-path="url(#cSweep1127P)"><rect class="cmpband3" x="-180" '
             f'y="{purp_y0:g}" width="180" height="{purp_y1 - purp_y0:g}" '
             f'fill="url(#gCmp1127P)" style="--sweepP:{SWEEP_P}px"/></g>')
    o.append(f'<g clip-path="url(#cSweep1127T)"><rect class="cmpband3" x="-180" '
             f'y="{lc_y0:g}" width="180" height="{lc_y1 - lc_y0:g}" '
             f'fill="url(#gCmp1127T)" style="--sweepP:{SWEEP_P}px;animation-delay:2.6s"/></g>')

    # 其余原样（边框 + 源尾注释 + </svg>；源模板遗留覆盖层已删）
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
    res["kit_sweep"] = "OK" if "var(--sweepP" in data else "NG"
    res["no_glow"] = "OK" if not re.search(r'class="[^"]*glow-[bgo]', data) else "NG"
    res["rmfix"] = "OK" if ".flowdot,.flowtail,.sweepband{display:none!important}" in data else "NG"
    # 稳态族 ≥2
    fam = {
        "train": len(re.findall(r'class="[^"]*(flowdot|flowtail)', data)),
        "pulse": len(re.findall(r'class="[^"]*pulse(-[tb3c7])?', data)),
        "sweep": len(re.findall(r'class="[^"]*sweepband', data)),
        "grow": len(re.findall(r'class="[^"]*dashgrow', data)),
        "wave": len(re.findall(r'class="[^"]*cellwave', data)),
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
    n_rows = len(re.findall(r'class="r\d+ row"', data))
    assert cluster_waves == n_rows, f"条簇行波应 {n_rows} 行，实得 {cluster_waves}"
    n_hl = 6
    purp = len(re.findall(r'class="purpband"', data))
    assert purp == n_hl, f"1127 高亮呼吸带应 {n_hl} 条（紫3+青绿3），实得 {purp}"
    bands = len(re.findall(r'class="cmpband3"', data))
    assert bands == 2, f"行进扫光带应 2 条（1127 紫 + 1127 青绿），实得 {bands}"
    assert 'url(#gCmp1127T)' in data and 'id="cSweep1127T"' in data, "1127 青绿扫光裁剪/渐变缺失"
    assert 'url(#gCmp1127P)' in data and 'id="cSweep1127P"' in data, "1127 紫扫光裁剪/渐变缺失"
    assert "gCmp3" not in data and "cCmp3" not in data, "不应再引用源遗留 gCmp3/cCmp3"
    # 位移量 ≥ 画布宽 → 带左缘落在裁剪区外，末帧不残留亮核
    w_out = int(re.search(r'<svg[^>]*width="(\d+)"', data).group(1))
    h_out = int(re.search(r'<svg[^>]*height="(\d+)"', data).group(1))
    ps = {int(m) for m in re.findall(r'--sweepP:(\d+)px', data)}
    assert ps == {w_out + 180}, f"扫光位移量应 {{{w_out + 180}}}（画布宽+带宽），实得 {ps}"
    print("[make_anim_power_compare_hk11 v5]",
          "rows=", n_rows,
          "canvas=", f"{w_out}x{h_out}",
          "cellwave=", data.count('class="cellwave"'),
          "(hdr", N_HDR_TOTAL, "+ cluster", cluster_waves, ")",
          "purpband=", purp,
          "cmpband3=", bands,
          "pulse=", len(re.findall(r'class="(pulse-b3|pulse-c7)"', data)),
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
# ymzhu 2026-12-23 10:20
