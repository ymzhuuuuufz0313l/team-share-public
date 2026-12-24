#!/usr/bin/env python3
"""Render the static 1224 shift-window SVG with Edge headless at DPR2."""
from __future__ import annotations

import argparse
import re
import subprocess
import time
from pathlib import Path

SITE = Path(__file__).resolve().parents[2]
SOURCE = SITE / "images" / "svg" / "76_signoff_shift_window_1224.svg"
TARGET = SITE / "images" / "png" / "76_signoff_shift_window_1224.png"
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def svg_size(path: Path) -> tuple[int, int]:
    head = path.read_text(encoding="utf-8")[:400]
    match = re.search(r'width="(\d+)" height="(\d+)"', head)
    if not match:
        raise ValueError(f"missing SVG width/height in {path}")
    return int(match.group(1)), int(match.group(2))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=SOURCE)
    parser.add_argument("--target", type=Path, default=TARGET)
    args = parser.parse_args()
    if not EDGE.exists():
        raise FileNotFoundError(EDGE)
    args.target.parent.mkdir(parents=True, exist_ok=True)
    args.target.unlink(missing_ok=True)
    width, height = svg_size(args.source)
    profile = SITE / ".edge-png-shift-window"
    profile.mkdir(parents=True, exist_ok=True)
    url = "file:///" + str(args.source).replace("\\", "/")
    command = [
        str(EDGE), "--headless=new", "--disable-gpu",
        f"--user-data-dir={profile}", "--force-device-scale-factor=2",
        f"--window-size={width},{height}", "--virtual-time-budget=3000",
        f"--screenshot={args.target}", url,
    ]
    subprocess.run(command, check=True, capture_output=True, timeout=120)
    for _ in range(80):
        if args.target.exists() and args.target.stat().st_size > 0:
            print(f"WRITTEN {args.target} ({args.target.stat().st_size} bytes)")
            return 0
        time.sleep(0.5)
    raise RuntimeError(f"Edge did not write {args.target}")


if __name__ == "__main__":
    raise SystemExit(main())

# ymzhu 2026-12-24 19:46
