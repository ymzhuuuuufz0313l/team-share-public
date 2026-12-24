#!/usr/bin/env python3
"""Render the static 1224 shift-window SVG as a 2x PNG for slides and preview."""
from pathlib import Path

import cairosvg

SITE = Path(__file__).resolve().parents[2]
SOURCE = SITE / "images" / "svg" / "76_signoff_shift_window_1224.svg"
TARGET = SITE / "images" / "png" / "76_signoff_shift_window_1224.png"


def main() -> int:
    cairosvg.svg2png(url=str(SOURCE), write_to=str(TARGET), output_width=3320, output_height=1980)
    print(f"WRITTEN {TARGET}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

# ymzhu 2026-12-24 19:05
