# -*- coding: utf-8 -*-
# gen_power_compare_1207.py — PowerPro 1207 代功耗对比图（静态 SVG + PNG，PNG 超采样 G.S=4）
#   power_compare_1207.png/.svg : 6 行 NORMAL（短 3G/4G/4.46G + 长 3G/4G/4.46G），短编码一色 / 长编码一色，
#                                 末五列 Total | 1201 基线 | 对比 1201 | 1117 基线 | 对比 1117（↓ 1.23 (−5.0%) 同 xlsx 口径，先舍入两位再相减）
# 数据唯一来源：SYNTHESIS/.../powerpro/_pp_1207_data.json（1130=1201 基线 vs 1207），禁手敲。
# 渲染复用 gen_ptpx_compare_1202 的 _geom/_texts/render_png/render_svg（只 import 不改）。
# 产物落站：images/svg/ + images/png/；--check 校验漂移；默认幂等 SKIPPED。
import os, sys, json, hashlib, argparse, io
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
sys.path.insert(0, str(HERE))
import gen_ptpx_compare_1202 as _base             # 复用 G / 色板 / 渲染
G = _base.G
INK_TX = _base.INK_TX
CODE_STYLE = _base.CODE_STYLE
DATA = Path(r"E:\project\HK1V11\SYNTHESIS\ip\syn_HK1V11_digital_top\powerpro\_pp_1207_data.json")
TITLE = "PowerPro 功耗对比 — HK1V11 1207 代"
AREA = "311772"          # dc/rep_dir/HK1V11_digital_top.rpt（svn 2026-12-03）
RUN = "1207"
# 五列对比布局（ymzhu 2026-12-07）：Total | 1201 基线 | 对比 1201 | 1117 基线 | 对比 1117 —— 每格口算可核
HEADERS = ["CHIP/Case", "编码", "Run 代", "Clk Freq", "Process", "Area", "Lane",
           "Total Power (mW)", "1201 (mW)", "对比 1201", "1117 (mW)", "对比 1117"]
FIGS = {"power_compare_1207": [("3G 短码", "短编码", "3G"), ("4G 短码", "短编码", "4G"), ("4.46G 短码", "短编码", "4.46G"),
                               ("3G 长码", "长编码", "3G"), ("4G 长码", "长编码", "4G"), ("4.46G 长码", "长编码", "4.46G")]}
# 1117 代基线（mW，两位小数）= xlsx HK1V11_power.xlsx「1117」sheet G 列原值（既定口径）。长码 = 1118 代；4.46G 长码 1117 代未跑 → None。
# 不能用 json 的 uW 四舍五入——3G 短码 json=18475uW→18.48，而 xlsx 记录为 18.47（fig-audit 抓出）。
BASE_1117 = {"3G 短码": 18.47, "4G 短码": 24.15, "4.46G 短码": 27.04, "3G 长码": 26.23, "4G 长码": 35.22, "4.46G 长码": None}
ROWS = []
_base.HEADERS = HEADERS                               # _geom 按全局 HEADERS 算列宽
_base.TITLE = TITLE                                   # render_png/svg 读模块级 TITLE


def _delta(new, old):
    """与 xlsx 1207 sheet H 列同口径（入参须已是两位小数）：↓ 1.23 (−5.0%)"""
    arrow = "↓ " if new < old else "↑ "
    return f"{arrow}{abs(new - old):.2f} ({(new - old) / old * 100:+.1f}%)"


def load_rows(spec):
    d = json.load(io.open(DATA, encoding="utf-8"))
    rows, src = [], []
    for lab, code, clk in spec:
        # xlsx 同口径：先把 new/old 都舍入到两位小数（= 表里显示的值），再相减、再算百分比。
        # 读者在表上口算 old - new 必须和「对比」列逐格一致（fig-audit 2026-12-07 抓出未舍入相减差 0.01）。
        new = round(d[f"1207 {lab}"]["modules"]["LOGIC_CENTER"]["total"] / 1000, 2)
        old = round(d[f"1130 {lab}"]["modules"]["LOGIC_CENTER"]["total"] / 1000, 2)
        b17 = BASE_1117[lab]
        rows.append(["HK1V11 NORMAL", code, RUN, clk, "145", AREA, "1L", "%.2f" % new,
                     "%.2f" % old, _delta(new, old),
                     ("%.2f" % b17) if b17 else "—", _delta(new, b17) if b17 else "—"])
        src.append((new, old))
    return rows, src


def style(i, j, raw, disp):
    hi, dk = CODE_STYLE[str(ROWS[i][1])]
    if j == 0:
        return INK_TX, hi, True
    if j >= len(HEADERS) - 4:          # Total + 1201 基线 + 对比 1201 + 1117 基线 + 对比 1117 五列强调
        return dk, hi, True
    return INK_TX, hi, False


def build(name, out_dir, check):
    global ROWS
    rows, src = load_rows(FIGS[name])
    assert [r[7] for r in rows] == ["%.2f" % n for n, _ in src], "Total 列与 JSON 不一致"
    assert [r[8] for r in rows] == ["%.2f" % o for _, o in src], "1201 基线列与 JSON 不一致"
    png, img = _base.render_png(rows)
    root, W, H = _base.render_svg(rows)
    svg_bytes = b'<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(root, encoding="unicode").encode("utf-8")
    svg_texts = sorted(t.text for t in root.iter() if t.tag.split("}")[-1] == "text" and t.text)
    png_texts = sorted([TITLE] + HEADERS + [c for r in _base._texts(rows) for c in r])
    assert svg_texts == png_texts, "SVG/PNG 文本多重集不一致: %r" % (set(svg_texts) ^ set(png_texts))
    md5p, md5s = hashlib.md5(png).hexdigest(), hashlib.md5(svg_bytes).hexdigest()
    outs = [(out_dir / "png" / f"{name}.png", png, md5p), (out_dir / "svg" / f"{name}.svg", svg_bytes, md5s)]
    if check:
        ok = all(p.is_file() and hashlib.md5(p.read_bytes()).hexdigest() == m for p, _, m in outs)
        print(("OK " if ok else "DRIFT ") + f"{name}: png {img.width}x{img.height} | svg {W}x{H}")
        return ok
    for p, b, m in outs:
        if p.is_file() and p.read_bytes() == b:
            print("SKIPPED", p.name, "md5=" + m)
        else:
            p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(b); print("WRITTEN", p, len(b), "md5=" + m)
    print(f"  {name}: PNG {img.width}x{img.height} (S={G.S})  SVG {W}x{H}")
    return True


def main(argv):
    ap = argparse.ArgumentParser(prog="gen_power_compare_1207.py")
    ap.add_argument("--out", default=None, help="images/ 目录（默认本站 images/）")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args(argv)
    out_dir = Path(a.out) if a.out else SITE
    return 0 if all([build(n, out_dir, a.check) for n in FIGS]) else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
# ymzhu 2026-12-07 20:39
