"""Regenerate the public HV2M23 diagrams from the shareable clock audit extract.

python image/tools/gen_hv2m23_uncertainty.py [--out image] [--page to-signoff.html]
The extract contains no report paths or endpoint names. Both variants use the
same geometry and labels. Motion affects only the connector emphasis.
"""
import argparse
from contextlib import contextmanager
from decimal import Decimal
import json
from math import cos, sin, pi
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr
import xml.etree.ElementTree as ET

BASE = Path(__file__).resolve().parent
INK, MUTED, LINE, BG = "#15334B", "#47637A", "#B7CBD6", "#F1F6F9"
TEAL, BLUE, AMBER, RED = "#02665F", "#1C549B", "#914607", "#AF392B"
WHITE, MINT, SKY, SAND = "#FFFFFF", "#E5F5F0", "#EAF2FF", "#FFF2D9"
MONO = "Consolas, 'Liberation Mono', monospace"
SANS = "'Microsoft YaHei', 'PingFang SC', Arial, sans-serif"
SIGN = "<!-- ymzhu 2026-12-24 18:45 -->"
CSS = """@keyframes trace{0%,100%{stroke-opacity:1}45%{stroke-opacity:.35}}
@keyframes mark{0%,100%{fill-opacity:1}45%{fill-opacity:.55}}
.trace{animation:trace 2.7s ease-in-out 2}
.mark{animation:mark 2.7s ease-in-out 2}
@media (prefers-reduced-motion:reduce){.trace,.mark{animation:none}}"""


def attrs(**kw):
    return " ".join(k.replace("_", "-") + "=" + quoteattr(str(v)) for k, v in kw.items() if v is not None)


class Sheet:
    def __init__(self, w, h, title, desc):
        self.w, self.h = w, h
        self.title, self.desc = title, desc
        self.items = []
        self.seen = set()
        self.rect(0, 0, w, h, WHITE)

    def xml(self, anim=False):
        label = f'<title id="title">{escape(self.title)}</title>\n<desc id="desc">{escape(self.desc)}</desc>'
        style = "<style>" + CSS + "</style>\n" if anim else ""
        header = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
                  f'viewBox="0 0 {self.w} {self.h}" role="img" aria-labelledby="title desc">\n')
        return header + label + "\n" + style + "\n".join(self.items) + "\n</svg>\n" + SIGN + "\n"

    @contextmanager
    def group(self, name, **kw):
        self.items.append(f'<g {attrs(id=name, **kw)}>')
        yield
        self.items.append("</g>")

    def rect(self, x, y, w, h, fill, c=None, sw=1.5, mark=False):
        self.items.append("<rect " + attrs(x=x, y=y, width=w, height=h, fill=fill,
                          stroke=c, stroke_width=sw if c else None) + (' class="mark"' if mark else '') + "/>")

    def text(self, x, y, s, size=20, c=INK, align="l", bold=False, mono=False):
        a = attrs(x=x, y=y, fill=c, font_family=MONO if mono else SANS, font_size=size,
                  font_weight=700 if bold else 400, dominant_baseline="central",
                  text_anchor={"l": "start", "c": "middle", "r": "end"}[align])
        self.items.append(f"<text {a}>{escape(str(s))}</text>")

    def line(self, *points, color=INK, width=2.4, fill="none", trace=False):
        pts = " ".join(f"{x:.2f},{y:.2f}" for x, y in points)
        a = attrs(points=pts, fill=fill, stroke=color, stroke_width=width, stroke_linejoin="round")
        self.items.append("<polyline " + a + (' class="trace"' if trace else '') + "/>")

    def dot(self, x, y, r=4.6, c=INK, hollow=False):
        self.items.append("<circle " + attrs(cx=x, cy=y, r=r, fill=WHITE if hollow else c,
                                           stroke=c, stroke_width=2) + "/>")

    def arrow(self, x, y, to, c=INK, width=2.5, trace=False):
        sign = 1 if to > x else -1
        self.line((x, y), (to-sign*10, y), color=c, width=width, trace=trace)
        self.line((to, y), (to-sign*13, y-6), (to-sign*13, y+6), (to, y), fill=c, color=c, width=1)

    def strip(self, y, num, title, right):
        self.rect(28, y, self.w-56, 49, BG)
        self.rect(28, y, 55, 49, TEAL)
        self.text(55, y+24, num, 24, WHITE, "c", True, True)
        self.text(101, y+24, title, 23, INK, bold=True)
        self.text(self.w-46, y+24, right, 18, MUTED, "r")

    def box(self, x, y, w, h, s, fill=BG, c=INK, size=20):
        self.rect(x, y-h/2, w, h, fill, c, 1.8)
        self.text(x+w/2, y, s, size, c, "c", True, True)

    def badge(self, model, name, x, y, w, tag=None):
        assert name not in self.seen
        self.seen.add(name)
        obj = model[name]
        root = obj["kind"] == "root"
        covered = obj["direct"] == 2
        c, fill, char = (TEAL, MINT, "R") if root else (BLUE, SKY, "G") if covered else (AMBER, SAND, "!")
        with self.group("clock-" + name, data_clock=name, data_master=obj["master"], data_direct=obj["direct"],
                        data_seq="".join(map(str, obj["seq"])), data_transform=obj["transform"]):
            self.rect(x, y-21, w, 42, fill, c)
            self.rect(x, y-21, 35, 42, c, mark=not covered)
            self.text(x+17, y, char, 23, WHITE, "c", True, True)
            self.text(x+46, y, name, 21, c, bold=True, mono=True)
            if tag:
                self.text(x+w-10, y, tag, 17, c, "r", True, True)

    def mux(self, x, y, w=63, delta=24):
        h = delta+18
        self.line((x, y-h), (x+w, y-h+15), (x+w, y+h-15), (x, y+h), (x, y-h), fill=MINT)
        for i in (0, 1):
            self.text(x+14, y+(2*i-1)*delta, str(i), 17, TEAL, "c", True, True)
        self.text(x+w/2+3, y, "MUX", 16, TEAL, "c", True, True)

    def ff(self, x, y):
        self.rect(x, y-55, 94, 110, SKY, INK, 2)
        self.text(x+16, y-27, "D", 20, BLUE, "c", True, True)
        self.text(x+77, y, "Q", 20, BLUE, "c", True, True)
        self.text(x+35, y, "FF", 19, INK, "c", True, True)
        self.line((x, y+18), (x+13, y+28), (x, y+38))
        self.dot(x-6, y+28, 6, hollow=True)

    def port(self, x, y, name, c=BLUE):
        self.line((x, y-16), (x+37, y-16), (x+48, y), (x+37, y+16), (x, y+16), (x, y-16),
                  color=c, fill=WHITE, width=1.8)
        self.text(x+20, y, name, 18, c, "c", True, True)


def tree(data):
    clocks = data["clocks"]
    s = Sheet(1584, 1356, "HV2M23 逻辑时钟树与 uncertainty 覆盖",
              "10 个主时钟均有直接约束。11 个生成时钟中只有 RX0_CLK_DIV1P5_1P 有直接 setup 和 hold 命令。"
              "A 是 L0 原始 OD，B0、B1、BA 是经 DCLK0 派生的主支路。两条 WCLK 共用一个输出。")
    def badge(*args):
        s.badge(clocks, *args)
    def mode(n, x, y):
        label = {(1, 1): "1P + 2P", (0, 1): "仅 2P", (0, 0): "均无"}[tuple(clocks[n]["seq"])]
        s.text(x, y, label, 18, MUTED, "c", True)
    s.text(35, 43, "HV2M23   /   逻辑时钟树", 34, INK, bold=True)
    s.text(1546, 42, "2026-08-19    ·    post-CTS    /    1P + 2P", 21, MUTED, "r", True)
    for x, c, mark, caption in [(36, TEAL, "R", "10 个 root 已覆盖"), (329, BLUE, "G", "1 个 generated 已覆盖"),
                                  (668, AMBER, "!", "10 个 generated 缺直接约束")]:
        s.rect(x, 82, 32, 30, c)
        s.text(x+16, 97, mark, 20, WHITE, "c", True, True)
        s.text(x+45, 97, caption, 20, c, bold=True)
    s.text(1546, 97, "右侧标注有时序引脚的模式", 18, MUTED, "r")
    s.strip(136, "01", "接收通道与主分频支路", "OD 负沿采样参考时钟    ·    三个主分支输出均取自 DCLK0")
    for lane, y in [(0, 284), (1, 484)]:
        x = 332
        with s.group("rx-input-" + str(lane)):
            badge(f"RX{lane}_CLK", 44, y-27, 220)
            badge(f"RX{lane}_OD_CLK", 44, y+28, 220)
            s.line((264, y-27), (x, y-27))
            s.line((264, y+28), (x-12, y+28))
            s.ff(x, y)
            s.text(x+47, y-75, "CLK_DIV2_NEG", 17, MUTED, "c", True, True)
            s.line((x+94, y), (470, y))
            n = f"RX{lane}_OD_CLK_DIV2"
            badge(n, 470, y, 258)
            s.text(599, y+46, "edges {2 4 6}", 18, MUTED, "c", mono=True)
            mode(n, 599, y-43)
            if lane == 0:
                s.dot(291, y+28)
                s.line((291, y+28), (291, y+78), (313, y+78), color=TEAL)
                s.port(313, y+78, "A", TEAL)
            else:
                s.text(379, y+76, "D 端取自对应 lane 的参考时钟", 17, MUTED, "c")
    s.line((728, 284), (763, 284))
    s.line((763, 264), (800, 284), (763, 304), (763, 264), fill=SKY)
    s.text(782, 241, "BUF", 16, MUTED, "c", True, True)
    s.line((800, 284), (842, 284))
    s.line((842, 222), (842, 450), (927, 450))
    s.text(821, 396, "DCLK0", 18, MUTED, "r", True, True)
    for i, (n, tag, y) in enumerate([("RX0_CLK_DIV1P5", "B0", 222), ("RX1_CLK_DIV1P5", "B1", 301),
                                     ("RX1_CLK_DIV1P5_ADJ", "BA", 380)]):
        s.line((842, y), (895, y))
        if i:
            s.dot(842, y)
        s.box(895, y, 132, 42, "÷1.5" if i != 2 else "÷1.5 ADJ", SKY)
        s.line((1027, y), (1053, y))
        badge(n, 1053, y, 302)
        s.line((1355, y), (1381, y))
        s.port(1381, y, tag)
        mode(n, 1491, y)
        s.text(961, y+32, "{2 4 5}" if i == 2 else "{1 3 4}", 16, MUTED, "c", mono=True)
    s.dot(842, 284)
    s.line((728, 484), (887, 484), (887, 498), (927, 498))
    s.mux(927, 474)
    s.line((958, 509), (958, 530), color=RED)
    s.text(958, 549, "DP_SEL", 18, RED, "c", True, True)
    s.arrow(990, 474, 1060)
    s.text(1073, 474, "DCLK1", 22, INK, bold=True, mono=True)
    s.text(1073, 509, "1P 选 DCLK0，2P 选 L1 的 ÷2 输出", 19, MUTED)
    s.text(1073, 543, "L1 的 DIV1P5 在这个 MUX 之前取钟", 19, MUTED)
    s.strip(582, "02", "DTCTL 的两组输入", "每个 MUX 的选择端均为 DRDOD_EN & DP_SEL    ·    0 选主支路，1 选原始 OD 支路")
    s.port(47, 782, "A", TEAL)
    s.line((95, 782), (145, 782), color=TEAL)
    s.line((145, 700), (145, 864), color=TEAL)
    s.dot(145, 782, c=TEAL)
    for i, (n, tag, wire) in enumerate([("CLK_L0_DTCTL_OD_DIV1P5", "B0", "CLK_L0_DTCTL"),
                                        ("CLK_L1_DTCTL_OD_DIV1P5", "B1", "CLK_L1_DTCTL"),
                                        ("CLK_L1_ADJ_DTCTL_OD_DIV1P5", "BA", "CLK_L1_ADJ_DTCTL")]):
        y = 700 + i*82
        s.line((145, y), (195, y), color=TEAL)
        s.box(195, y, 146, 42, "÷1.5" if i < 2 else "÷1.5 ADJ", SKY)
        s.line((341, y), (388, y))
        badge(n, 388, y, 372)
        s.text(267, y+32, "{1 3 4}" if i < 2 else "{2 4 5}", 16, MUTED, "c", mono=True)
        s.line((760, y), (1057, y))
        mode(n, 816, y-19)
        s.port(942, y-36, tag)
        s.line((990, y-36), (1057, y-36), color=BLUE)
        s.mux(1057, y-18, 63, 18)
        s.arrow(1120, y-18, 1178)
        s.text(1192, y-18, wire, 22, INK, bold=True, mono=True)
        if not i:
            s.line((1350, y-18), (1441, y-18), color=BLUE)
            s.port(1441, y-18, "C0")
    s.strip(904, "03", "WCK1_A 写时钟与 DTCTL 翻转寄存器", "同一输出 pin 的两个时钟对象要分别检查")
    s.port(44, 1005, "B0")
    s.line((92, 1005), (168, 1005), color=BLUE)
    s.box(168, 1005, 105, 48, "ICG", MINT, TEAL)
    s.line((273, 1005), (418, 1005))
    s.line((220, 1029), (220, 1042), color=RED)
    s.text(222, 1056, "SETTING_ORG | R_CG_OFF", 16, RED, "c", mono=True)
    badge("I2C_CLK", 44, 1113, 167)
    s.line((211, 1113), (246, 1113))
    s.line((246, 1101), *((275+24*cos(pi*i/32), 1125+24*sin(pi*i/32)) for i in range(-16, 17)),
           (246, 1149), (246, 1101), fill=MINT)
    s.line((205, 1157), (224, 1157), (224, 1137), (246, 1137), color=RED)
    s.text(193, 1157, "WR_EN", 17, RED, "r", True, True)
    s.line((299, 1125), (418, 1125))
    s.text(358, 1104, "T_REGLD", 17, MUTED, "c", True, True)
    s.mux(418, 1065, 66, 60)
    s.line((451, 1136), (451, 1150), color=RED)
    s.text(451, 1167, "TEST_EN", 17, RED, "c", True, True)
    s.line((484, 1065), (544, 1065))
    s.line((544, 1018), (544, 1112))
    s.dot(544, 1065)
    for y, n, leg in [(1018, "WCLK1_A_DCLK", "0"), (1112, "WCLK1_A_I2C", "1")]:
        s.line((544, y), (580, y))
        s.text(562, y-16, leg, 16, MUTED, "c", True, True)
        badge(n, 580, y, 238)
        mode(n, 885, y)
    s.text(740, 1066, "MUX_WCK1_ASEL/O   ·   -add", 17, MUTED, "c", True, True)
    s.line((975, 977), (975, 1177), color=LINE, width=1.5)
    s.text(1010, 996, "DTCTL_L0   /   DTCLK_1P_ORG", 21, INK, bold=True, mono=True)
    s.port(1010, 1061, "C0")
    s.line((1058, 1061), (1082, 1061))
    s.box(1082, 1061, 82, 52, "÷2", SKY, BLUE, 23)
    s.line((1164, 1061), (1195, 1061))
    badge("RX0_CLK_DIV1P5_1P", 1195, 1061, 310)
    s.text(1010, 1120, "PT 认定 B0 为 master，两种模式均无时序引脚", 19, MUTED)
    s.text(1010, 1158, "setup 取 RX0 的周期 × 2 × 5%，还需核对基准", 18, BLUE)
    s.strip(1200, "04", "其余五个 root", "加上 RX 四个输入和 I2C 共 10 个 root，全部有 setup 和 hold 命令")
    for x, w, n, label in [(45, 205, "VS_CLK", "VS 缓冲输出"), (317, 205, "LS_CLK", "LS 缓冲输出"),
                            (587, 261, "POWERON_CLK", "上电缓冲输出"), (922, 241, "OSC_CLK_IN", "外部振荡器输入"),
                            (1246, 238, "STB_CLK", "STB 缓冲输出")]:
        badge(n, x, 1291, w)
        s.text(x+w/2, 1333, label, 17, MUTED, "c")
    assert s.seen == clocks.keys()
    return s


def slack(data):
    s = Sheet(1140, 588, "两条路径的余量有多大？",
              "只改变假设扣减量的算术敏感度示例。两个圆点为原始报告的正余量，三角为试算，尚未重跑 STA。")
    s.text(38, 45, "两条 MET 路径能承受多少额外扣减？", 30, INK, bold=True)
    s.text(1102, 45, "SLACK   /   ns", 20, MUTED, "r", True, True)
    s.dot(51, 101, 8, TEAL)
    s.text(75, 101, "PT 报告值", 21, TEAL, bold=True)
    s.arrow(266, 101, 225, RED, 3.5)
    s.text(279, 101, "只改变一个扣减量的试算", 21, RED, bold=True)
    s.text(1102, 101, "零线左侧为负余量", 19, MUTED, "r")
    x0 = 838
    def pos(v):
        return round(x0 + float(v) * 2000, 3)
    s.rect(38, 152, 800, 344, "#FFF8F4")
    s.rect(x0, 152, 264, 344, "#F0F9F6")
    for v in [-.4, -.3, -.2, -.1, 0, .1]:
        x = pos(v)
        s.line((x, 152), (x, 496), color=LINE if v else INK, width=1.3 if v else 2.5)
        s.text(x, 521, f"{v:+.1f}" if v else "0", 19, MUTED if v else INK, "c", True, True)
    for i, ex in enumerate(data["examples"]):
        y = 263 + i*171
        a, b = pos(ex["slack"]), pos(ex["sensitivity"])
        assert Decimal(ex["slack"]) - Decimal(ex["assumed_delta"]) == Decimal(ex["sensitivity"])
        with s.group(ex["check"], data_slack=ex["slack"], data_delta=ex["assumed_delta"], data_result=ex["sensitivity"]):
            s.rect(49, y-95, 763, 41, WHITE)
            s.text(62, y-75, f'{ex["mode"]}   {ex["check"].upper()}   /   {ex["corner"]}   /   {ex["clock"]}',
                   21, INK, bold=True, mono=True)
            s.arrow(a, y, b, RED, 4, True)
            s.dot(a, y, 9, TEAL)
            s.text(a, y-33, "+" + ex["slack"], 24, TEAL, "c", True, True)
            s.text(b, y+33, ex["sensitivity"], 24, RED, "c", True, True)
            s.text((a+b)/2, y-26, "假设再扣 " + ex["assumed_delta"], 20, RED, "c", True)
    s.line((38, 323), (1102, 323), color=LINE, width=1.2)
    s.text(38, 561, "原报告均未列出 clock uncertainty。试算固定其他项，不代表重跑结果或建议约束值。", 20, MUTED)
    return s


def flow(data):
    stats = data["stats"]
    gap = sum(stats[m + "_" + c]["gap_reports_with_slack"] for m in ("1p", "2p") for c in ("setup", "hold"))
    s = Sheet(1216, 701, "HV2M23 从建钟到签核的四步复查",
              "检查对象全集、展开命令、时序路径和汇总批次，然后回源头修复并复跑。")
    s.text(35, 42, "HV2M23   /   从建钟到签核的四步复查", 30, INK, bold=True)
    s.text(1178, 42, "2026-08-19  归档", 19, MUTED, "r")
    s.line((35, 81), (1181, 81), color=INK, width=2)
    for x, w, caption in [(35, 312, "01   约束源头"), (397, 328, "02   uncertainty 命令与 PT 表"), (778, 403, "03   路径报告")]:
        s.rect(x, 104, w, 56, INK)
        s.text(x+w/2, 132, caption, 22, WHITE, "c", True)
    for i, (name, detail, count, pt, path, tip, col, fill) in enumerate([
        ("kv_clock", "10 个 root", "20 条命令", "10 行 uncertainty", "RX0_CLK 的输出路径", "1P setup 有 −0.504 ns 扣减", TEAL, MINT),
        ("kv_genclock", "1 个 generated", "2 条命令", "1 行 uncertainty", "两种模式的该组均为 No Paths", "还要核对 helper 传入的周期", BLUE, SKY),
        ("create_generated_clock", "10 个手写 generated", "0 条直接命令", "10 个对象均未列出", f"{gap} 份报告打印了 slack", "这些报告均未列出扣减行", AMBER, SAND),
    ]):
        y = 234 + 124*i
        for x, w, title, sub in [(35, 312, name, detail), (397, 328, count, pt), (778, 403, path, tip)]:
            s.rect(x, y-49, w, 98, fill, col, 1.6)
            s.text(x+w/2, y-17, title, 21 if x == 35 else 22, col, "c", True, x == 35)
            s.text(x+w/2, y+20, sub, 19, INK, "c")
        s.arrow(347, y, 397, col, 3, True)
        s.arrow(725, y, 778, col, 3, True)
    s.rect(35, 561, 1146, 106, BG)
    s.text(56, 593, "04   核对批次和分析角", 22, INK, bold=True)
    s.text(351, 593, f'{stats["dirs"]} 套日志只见 {stats["unique_corner_names"]} 种 CORNER，{stats["path_group_reports"]} 项中有 {stats["mismatch"]} 项首条余量与旧汇总不同。', 20, INK)
    s.text(56, 635, "确认模式、库和例外  →  回源头补策略  →  重建 SDC  →  重跑目标矩阵  →  同批汇总并复核关键路径", 20, TEAL, bold=True)
    return s


def clock_table(data):
    """Keep the table searchable, printable and available under file://."""
    def pair(obj, render):
        return "".join(f'<span class="value-{i+1}p">{render(obj, i)}</span>' for i in range(2))

    def fmt(n):
        return f"{n:.4f}".rstrip("0").rstrip(".")

    rows = []
    for name, obj in data["clocks"].items():
        kind = obj["kind"]
        covered = int(obj["direct"] == 2)
        seq = "".join(map(str, obj["seq"]))
        relation = obj["transform"].replace("edges(", "{").replace("div(", "÷")
        relation = relation.replace(")", "}" if relation.startswith("{") else "")
        master = f'<code>{obj["master"]}</code><small>{relation}</small>' if obj["master"] else "主时钟"
        period = pair(obj, lambda o, i: fmt(o["period"][i]))
        pins = pair(obj, lambda o, i: "有" if o["seq"][i] else "无")
        if covered:
            policy = pair(obj, lambda o, i: fmt(o["setup"][i]) + " / " + fmt(o["hold"][i]))
        else:
            policy = '<strong class="audit-missing">两项均缺</strong>'
        rows.append(f'<tr data-kind="{kind}" data-seq="{seq}" data-covered="{covered}">'
                    f'<th scope="row"><code>{name}</code></th>'
                    f'<td data-label="Master 和变换">{master}</td>'
                    f'<td data-label="周期 (ns)">{period}</td>'
                    f'<td data-label="时序引脚">{pins}</td>'
                    f'<td data-label="Setup / hold (ns)">{policy}</td></tr>')
    return "\n".join(rows)


def update_page(page, source):
    text = page.read_text(encoding="utf-8")
    start, end = "<!-- clock-rows:start -->", "<!-- clock-rows:end -->"
    assert text.count(start) == text.count(end) == 1
    rows = clock_table(json.loads(source.read_text(encoding="utf-8")))
    out = text.split(start)[0] + start + "\n" + rows + "\n" + end + text.split(end)[1]
    if text != out:
        page.write_text(out, encoding="utf-8", newline="\n")


def generate(out, source):
    data = json.loads(source.read_text(encoding="utf-8"))
    for name, factory in [("tree", tree), ("slack", slack), ("flow", flow)]:
        sheet = factory(data)
        for anim in (False, True):
            dest = (out / "anim" if anim else out) / ("hv2m23_uncertainty_" + name + ".svg")
            dest.parent.mkdir(exist_ok=True, parents=True)
            svg = sheet.xml(anim)
            ET.fromstring(svg)
            if dest.exists() and dest.read_text(encoding="utf-8") == svg:
                continue
            if dest.exists() and out.resolve() == BASE.parent.resolve():
                from _archive import snapshot
                snapshot(str(dest))
            dest.write_text(svg, encoding="utf-8", newline="\n")
            print(dest.name, "animated" if anim else "static")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=BASE.parent)
    parser.add_argument("--data", type=Path, default=BASE / "data/hv2m23_clock_audit.json")
    parser.add_argument("--page", type=Path, help="Update the inline clock table from the same extract")
    args = parser.parse_args()
    generate(args.out, args.data)
    if args.page:
        update_page(args.page, args.data)

# ymzhu 2026-12-24 18:45
