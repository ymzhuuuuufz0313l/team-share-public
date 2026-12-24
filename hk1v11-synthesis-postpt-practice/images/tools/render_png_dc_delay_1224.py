#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""render_png_dc_delay_1224.py — 2026-12-24 资产线 PNG 重出器（Edge headless, DPR2）。

产物（均先写 --out 临时目录，验毕再覆盖 images/png/；本脚本默认落 images/png/）：
  1. dc_area_evolution_table.png   <- images/svg/dc_area_evolution_table.svg（静态事实源，DPR2）
  2. dc_gen_summary_table.png      <- images/svg/dc_gen_summary_table.svg（静态事实源，DPR2）
  3. delay_skew_14vs12.png         <- images/anim/delay_skew_14vs12.svg（HTML 实际展示的动版，
      --force-prefers-reduced-motion 取 reduced-motion 稳态：.fade/.row/.head opacity:1、
      列车/扫光隐藏、rowB 洗底 opacity:.08；否则 headless 可能在入场 opacity:0 时截到空底）。
渲染口径沿用 render_png_1118v1.py / render_timing_1223_png.py / gen_long_short_charts.py：
  一张一进程，--headless=new --disable-gpu --force-device-scale-factor=2
  --window-size=<SVG 逻辑宽>,<SVG 逻辑高> --virtual-time-budget=3000，PNG 延迟落盘轮询。
用法：python render_png_dc_delay_1224.py [--out DIR]
"""
import argparse, os, re, subprocess, sys, time

BASE = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.dirname(BASE)
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
JOBS = [
    # name, source relative to images/, extra flags
    ("dc_area_evolution_table", os.path.join("svg", "dc_area_evolution_table.svg"), []),
    ("dc_gen_summary_table", os.path.join("svg", "dc_gen_summary_table.svg"), []),
    ("delay_skew_14vs12", os.path.join("anim", "delay_skew_14vs12.svg"), ["--force-prefers-reduced-motion"]),
]


def svg_size(path):
    head = open(path, encoding="utf-8").read(600)
    w = re.search(r'<svg[^>]*\bwidth="(\d+)"', head)
    h = re.search(r'<svg[^>]*\bheight="(\d+)"', head)
    if not (w and h):
        raise SystemExit("cannot read width/height from " + path)
    return int(w.group(1)), int(h.group(1))


def render(name, src_rel, extra, out_dir):
    svg = os.path.join(IMAGES, src_rel)
    png = os.path.join(out_dir, name + ".png")
    if os.path.exists(png):
        os.remove(png)
    w, h = svg_size(svg)
    url = "file:///" + svg.replace("\\", "/")
    prof = os.path.join(os.environ.get("TEMP", "."), "dsh_png_1224_" + name)
    cmd = [EDGE, "--headless=new", "--disable-gpu", "--user-data-dir=" + prof,
           "--force-device-scale-factor=2", "--window-size=%d,%d" % (w, h),
           "--virtual-time-budget=3000"] + extra + ["--screenshot=" + png, url]
    subprocess.run(cmd, capture_output=True, timeout=180)
    for _ in range(80):  # delayed flush polling, same as render_png_1118v1.py
        if os.path.exists(png) and os.path.getsize(png) > 0:
            break
        time.sleep(0.5)
    if not os.path.exists(png) or os.path.getsize(png) == 0:
        print("  [FAIL] %s.png not written" % name)
        return False
    print("  [ok] %s.png (%dx%d %s -> %dx%d, %s B)" % (
        name, w, h, os.path.basename(src_rel), w * 2, h * 2, format(os.path.getsize(png), ",")))
    return True


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(IMAGES, "png"))
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    print("render_png_dc_delay_1224 (Edge headless, DPR2):")
    ok = all([render(n, s, x, a.out) for n, s, x in JOBS])
    print("ALL", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)
# ymzhu 2026-12-24 15:40
