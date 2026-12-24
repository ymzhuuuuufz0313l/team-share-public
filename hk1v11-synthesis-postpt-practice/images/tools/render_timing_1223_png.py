#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
render_timing_1223_png.py — SVG (static master) -> PNG via Edge headless, DPR2.

Reuses the site's existing SVG->PNG pipeline (same as render_png_1118v1.py):
  one Edge --headless=new process per plate, --force-device-scale-factor=2,
  --window-size = SVG logical width/height, --virtual-time-budget=3000.

Default:
  source = images/svg/6{1..6}_timing_*_hk11.svg
  output = images/png/6{1..6}_timing_*_hk11.png  (same version as static SVG)
Dry run:
  python render_timing_1223_png.py --src DIR --out DIR
"""
import argparse
import os
import re
import subprocess
import sys
import time

BASE = os.path.dirname(os.path.abspath(__file__))
IMAGES = os.path.dirname(BASE)
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
NAMES = [
    "61_timing_setup_hk11",
    "62_timing_hold_hk11",
    "63_timing_trans_hk11",
    "64_timing_physkew_hk11",
    "65_timing_sdskew_margin_hk11",
    "66_timing_shift_window_hk11",
]


def svg_size(path):
    m = re.search(r'width="(\d+)" height="(\d+)"', open(path, encoding="utf-8").read(400))
    return int(m.group(1)), int(m.group(2))


def render(src_dir, out_dir, name):
    svg = os.path.join(src_dir, name + ".svg")
    png = os.path.join(out_dir, name + ".png")
    if os.path.exists(png):
        os.remove(png)
    w, h = svg_size(svg)
    url = "file:///" + svg.replace("\\", "/")
    prof = os.path.join(os.environ.get("TEMP", "."), "dsh_png_timing1223_" + name)
    cmd = [EDGE, "--headless=new", "--disable-gpu", "--user-data-dir=" + prof,
           "--force-device-scale-factor=2", "--window-size=%d,%d" % (w, h),
           "--virtual-time-budget=3000", "--screenshot=" + png, url]
    subprocess.run(cmd, capture_output=True, timeout=120)
    for _ in range(80):
        if os.path.exists(png) and os.path.getsize(png) > 0:
            break
        time.sleep(0.5)
    if not os.path.exists(png):
        print("  [FAIL] %s.png not written" % name)
        return False
    print("  [ok] %s.png (%dx%d svg -> %s B)" % (name, w, h, format(os.path.getsize(png), ",")))
    return True


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=os.path.join(IMAGES, "svg"))
    ap.add_argument("--out", default=os.path.join(IMAGES, "png"))
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    print("render_timing_1223_png (Edge headless, DPR2):")
    ok = all(render(args.src, args.out, n) for n in NAMES)
    print("ALL", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)
# ymzhu 2026-12-24 15:24
