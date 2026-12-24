#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""gen_delay_skew_14vs12.py — delay_skew_14vs12 静态版生成器（2026-12-24 更正版 v3）。

背景：站点原暖纸工程日志皮肤版静态生成器未落盘（仅存 HK1V11/script/delay_skew 的 v1/v2 旧版），
本脚本承接线上静态版的版式（BASE_SVG 为改前线上静态原件，仅作版式底稿），把 Panel A/B/C 中
依赖已撤回 10-15 污染读数的文案改成**符号化机制示意 + 更正后口径**：
  * Panel A：arrival/slack/margin 只讲定义与读数去向，不写任何被撤回的实测数值；探针 pin 按 1028
    定案写全 u_gate_MUX_DPLC_CLK/CLKMUX2X2/O。
  * Panel B：正常树用 ch18/ch19 更正后正文口径「arrival ≤ 8.2 ns、12/14 全 MET」，slack @12/@14
    由 check − arrival 下界直接算得 +3.8 / +5.8（8.2 为正文给定包络上界，非污染读数）；
    退化 13.0 / 严重坏 15.0 明标「假设」，仅讲触发点差异。
  * Panel C：包络带只写「落在 check 以下 · 不误报」，不再给分项 arrival 区间数字。
  * 页眉/铭牌/页脚去掉 LIVE 10-15 GEN，页脚改为口径声明（1028 审计真值全角在窗，最差 r −0.816993）。
事实源：HK1V11 内部分享/20261028/01.skew探针审计定案/readme.md、ch21-skew-probe-audit.html；
        ch18-skew.html/ch19-skew-audit.html 2026-12-24 更正后正文；约束源
        SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl L222-225（set_max_delay 14/12 机制）。

用法（工作目录任意）：
  python gen_delay_skew_14vs12.py            # 写入站点 images/svg/delay_skew_14vs12.svg（内容一致 SKIPPED）
  python gen_delay_skew_14vs12.py --check    # 只读比对，一致 exit 0，漂移 exit 1
  python gen_delay_skew_14vs12.py --out DIR  # 重定向输出到 DIR/delay_skew_14vs12.svg（从零复现验证）
输出确定性（无运行时间、无随机）：同一脚本两次 --out 空目录 md5 相同。
"""
import argparse
import hashlib
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE = HERE.parents[1]
REL = "images/svg/delay_skew_14vs12.svg"
NAME = "delay_skew_14vs12.svg"
SIG_DATE = "2026-12-24 15:40"

# 改前线上静态原件（仅作版式底稿；所有事实性文案改动都在 REPLACEMENTS，可逐条审计）。
BASE_SVG = r"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 950" width="1440" height="950">
<defs>
<pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M 56 0 L 0 0 0 56" fill="none" stroke="#ddd6c8" stroke-width="0.5"/></pattern>
<marker id="m_green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#047857"/></marker>
<marker id="m_red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b91c1c"/></marker>
<marker id="m_ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1c2534"/></marker>
<marker id="m_data" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#0e7490"/></marker>
<marker id="m_amber" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#b45309"/></marker>
<marker id="m_blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#1d4ed8"/></marker>
<clipPath id="clipRows2"><rect x="60" y="660" width="620" height="128"/></clipPath>
</defs>
<style>text{font-family:"Microsoft YaHei","Courier New","Lucida Console","SimHei",monospace;fill:#1c2534}.mono{font-family:"Consolas","Microsoft YaHei","Courier New",monospace}.mut{fill:#667180}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
<rect x="0" y="0" width="1440" height="950" fill="#f4f1ea"/>
<rect x="0" y="0" width="1440" height="950" fill="url(#grid)" opacity="0.45"/>
<text x="14" y="42" font-size="11" fill="#b45309" class="mono">HK1V11 · STA SKEW CHAIN · LIVE 10-15 GEN · 10 CORNERS</text>
<text x="14" y="74" font-size="22" font-weight="bold"><tspan fill="#b45309">DELAY vs SKEW</tspan> — set_max_delay (14 / 12) 与 phy / sd csv 中 skew 数值的关系</text>
<rect x="1040" y="38" width="18" height="4" fill="#1c2534"/>
<text x="1064" y="44" font-size="12">时钟 arrival</text>
<rect x="1170" y="38" width="18" height="4" fill="#0e7490"/>
<text x="1194" y="44" font-size="12">数据 arrival</text>
<rect x="1300" y="38" width="18" height="4" fill="#047857"/>
<text x="1324" y="44" font-size="12">slack (phy csv)</text>
<rect x="1040" y="60" width="18" height="4" fill="#b91c1c"/>
<text x="1064" y="66" font-size="12">margin (sd csv)</text>
<line x1="1180" y1="62" x2="1198" y2="62" stroke="#b45309" stroke-width="2.5" stroke-dasharray="5,3"/>
<text x="1204" y="66" font-size="12">check=12</text>
<line x1="1310" y1="62" x2="1328" y2="62" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="5,3"/>
<text x="1334" y="66" font-size="12">check=14</text>
<g class="p1">
<rect x="40" y="96" width="1360" height="330" rx="2" fill="#fffdf7" stroke="#c9bfa8" stroke-width="1.5"/>
<rect class="glow" x="170" y="184" width="825" height="234" rx="14" fill="#b45309" opacity="0.4"/>
<text x="60" y="124" font-size="16.5" font-weight="bold" letter-spacing="0.05em">① 同一时间轴上的三个量 — 实测：DPLC CLKB_L @ wc_cworst_125（live 10-15 代）</text>
<rect x="1000" y="136" width="384" height="78" rx="2" fill="#f7e8d4" stroke="#b45309" stroke-width="1.2"/>
<text x="1016" y="158" font-size="12.5" fill="#b45309">▲ 名字叫 "busskew"，值是 slack（延迟预算）</text>
<text x="1016" y="178" font-size="11.5" class="mut">phy csv = 延迟预算（MET/VIOLATED）</text>
<text x="1016" y="198" font-size="11.5" class="mut">真相对 skew（数据−时钟）= sd csv 的 margin</text>
<text x="125" y="206" font-size="12.5">时钟发散点</text>
<text x="125" y="221" font-size="11.5" class="mono mut">CLKGEN u_gate_MUX_DPLC_CLK/O (dplc CLKB 源)</text>
<line class="dGreen" x1="571" y1="214" x2="960" y2="214" stroke="#047857" stroke-width="2"/>
<path class="aGreen" d="M570.2,214 L578.2,210 L578.2,218 z" fill="#047857"/>
<path class="aGreen" d="M960.8,214 L952.8,210 L952.8,218 z" fill="#047857"/>
<text x="765" y="200" font-size="12.5" text-anchor="middle" fill="#047857">slack = 14 − 7.516915 = +6.483085 → phy csv sd_l_dplc_clk_b (MET)</text>
<line class="dClockH" x1="120" y1="248" x2="571" y2="248" stroke="#1c2534" stroke-width="2.5"/>
<line class="dClockV" x1="571" y1="248" x2="571" y2="300" stroke="#1c2534" stroke-width="2.5"/>
<text x="345" y="240" font-size="12.5" text-anchor="middle" fill="#1c2534">时钟树 → CLKB_L arrival = 7.516915 ns</text>
<line x1="120" y1="300" x2="1320" y2="300" stroke="#667180" stroke-width="1.5"/>
<line x1="120" y1="300" x2="120" y2="306" stroke="#667180" stroke-width="1"/>
<text x="120" y="318" font-size="12" text-anchor="middle" class="mono mut">0</text>
<line x1="240" y1="300" x2="240" y2="306" stroke="#667180" stroke-width="1"/>
<text x="240" y="318" font-size="12" text-anchor="middle" class="mono mut">2</text>
<line x1="360" y1="300" x2="360" y2="306" stroke="#667180" stroke-width="1"/>
<text x="360" y="318" font-size="12" text-anchor="middle" class="mono mut">4</text>
<line x1="480" y1="300" x2="480" y2="306" stroke="#667180" stroke-width="1"/>
<text x="480" y="318" font-size="12" text-anchor="middle" class="mono mut">6</text>
<line x1="600" y1="300" x2="600" y2="306" stroke="#667180" stroke-width="1"/>
<text x="600" y="318" font-size="12" text-anchor="middle" class="mono mut">8</text>
<line x1="720" y1="300" x2="720" y2="306" stroke="#667180" stroke-width="1"/>
<text x="720" y="318" font-size="12" text-anchor="middle" class="mono mut">10</text>
<line x1="840" y1="300" x2="840" y2="306" stroke="#667180" stroke-width="1"/>
<text x="840" y="318" font-size="12" text-anchor="middle" class="mono mut">12</text>
<line x1="960" y1="300" x2="960" y2="306" stroke="#667180" stroke-width="1"/>
<text x="960" y="318" font-size="12" text-anchor="middle" class="mono mut">14</text>
<line x1="1080" y1="300" x2="1080" y2="306" stroke="#667180" stroke-width="1"/>
<text x="1080" y="318" font-size="12" text-anchor="middle" class="mono mut">16</text>
<line x1="1200" y1="300" x2="1200" y2="306" stroke="#667180" stroke-width="1"/>
<text x="1200" y="318" font-size="12" text-anchor="middle" class="mono mut">18</text>
<line x1="1320" y1="300" x2="1320" y2="306" stroke="#667180" stroke-width="1"/>
<text x="1320" y="318" font-size="12" text-anchor="middle" class="mono mut">20</text>
<text x="1332" y="304" font-size="12" class="mono mut">ns</text>
<rect class="tL" x="118.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="238.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="358.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="478.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="598.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="718.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="838.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="958.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="1078.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="1198.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect class="tL" x="1318.5" y="296" width="3" height="11" fill="#1c2534" opacity="0"/>
<rect x="114" y="294" width="12" height="12" fill="#1c2534"/>
<line class="dDataH" x1="120" y1="344" x2="366" y2="344" stroke="#0e7490" stroke-width="2.5"/>
<line class="dDataV" x1="366" y1="344" x2="366" y2="300" stroke="#0e7490" stroke-width="2.5"/>
<text x="243" y="362" font-size="12.5" text-anchor="middle" fill="#0e7490">数据总线 → DB1 arrival = 4.098762 ns</text>
<line class="dRed" x1="366" y1="388" x2="571" y2="388" stroke="#b91c1c" stroke-width="2"/>
<path class="aRed" d="M365.2,388 L373.2,384 L373.2,392 z" fill="#b91c1c"/>
<path class="aRed" d="M571.8,388 L563.8,384 L563.8,392 z" fill="#b91c1c"/>
<text x="468" y="408" font-size="12.5" text-anchor="middle" fill="#b91c1c">margin = 4.098762 − 7.516915 = −3.418153 → sd csv margin_b_min（出窗 = VIOLATION）</text>
<line class="march" x1="840" y1="150" x2="840" y2="400" stroke="#b45309" stroke-width="2" stroke-dasharray="6,4"/>
<text x="840" y="416" font-size="12.5" text-anchor="middle" fill="#b45309" class="mono">12</text>
<rect class="pulseU" x="832" y="421" width="16" height="2.5" rx="1.25" fill="#b45309" opacity="0"/>
<line class="march" x1="960" y1="150" x2="960" y2="400" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6,4"/>
<text x="960" y="416" font-size="12.5" text-anchor="middle" fill="#1d4ed8" class="mono">14 (ip_cons L222-225)</text>
<rect class="pulseU" x="881" y="421" width="16" height="2.5" rx="1.25" fill="#1d4ed8" opacity="0"/>
</g>
<g class="p2">
<rect x="40" y="446" width="660" height="420" rx="2" fill="#fffdf7" stroke="#c9bfa8" stroke-width="1.5"/>
<text x="60" y="474" font-size="16.5" font-weight="bold" letter-spacing="0.05em">② 14 vs 12：触发点（报警阈值）差异</text>
<text x="60" y="498" font-size="12" class="mut">同一时钟树 · 3 种 arrival 场景 × 2 种 check（差值 = check − arrival）</text>
<line x1="90" y1="590" x2="650" y2="590" stroke="#667180" stroke-width="1.5"/>
<line x1="90" y1="590" x2="90" y2="596" stroke="#667180" stroke-width="1"/>
<text x="90" y="606" font-size="12" text-anchor="middle" class="mono mut">0</text>
<line x1="202" y1="590" x2="202" y2="596" stroke="#667180" stroke-width="1"/>
<text x="202" y="606" font-size="12" text-anchor="middle" class="mono mut">4</text>
<line x1="314" y1="590" x2="314" y2="596" stroke="#667180" stroke-width="1"/>
<text x="314" y="606" font-size="12" text-anchor="middle" class="mono mut">8</text>
<line x1="426" y1="590" x2="426" y2="596" stroke="#667180" stroke-width="1"/>
<text x="426" y="606" font-size="12" text-anchor="middle" class="mono mut">12</text>
<line x1="538" y1="590" x2="538" y2="596" stroke="#667180" stroke-width="1"/>
<text x="538" y="606" font-size="12" text-anchor="middle" class="mono mut">16</text>
<line x1="650" y1="590" x2="650" y2="596" stroke="#667180" stroke-width="1"/>
<text x="650" y="606" font-size="12" text-anchor="middle" class="mono mut">20</text>
<text x="662" y="594" font-size="12" class="mono mut">ns</text>
<line class="march" x1="426" y1="520" x2="426" y2="580" stroke="#b45309" stroke-width="2" stroke-dasharray="6,4"/>
<text x="426" y="596" font-size="12.5" text-anchor="middle" fill="#b45309" class="mono">12</text>
<line class="march" x1="482" y1="520" x2="482" y2="580" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6,4"/>
<text x="482" y="596" font-size="12.5" text-anchor="middle" fill="#1d4ed8" class="mono">14</text>
<rect x="296" y="586" width="9" height="9" fill="#047857"/>
<rect x="450" y="586" width="9" height="9" fill="#b45309"/>
<rect x="506" y="586" width="9" height="9" fill="#b91c1c"/>
<text x="300" y="624" font-size="12" text-anchor="middle" fill="#047857">7.52 当前实测</text>
<text x="454" y="624" font-size="12" text-anchor="middle" fill="#b45309">13.0 退化</text>
<text x="510" y="640" font-size="12" text-anchor="middle" fill="#b91c1c">15.0 严重坏</text>
<line x1="60" y1="660" x2="680" y2="660" stroke="#ddd6c8" stroke-width="0.8"/>
<line x1="60" y1="692" x2="680" y2="692" stroke="#ddd6c8" stroke-width="0.8"/>
<line x1="60" y1="724" x2="680" y2="724" stroke="#ddd6c8" stroke-width="0.8"/>
<line x1="60" y1="756" x2="680" y2="756" stroke="#ddd6c8" stroke-width="0.8"/>
<line x1="60" y1="788" x2="680" y2="788" stroke="#ddd6c8" stroke-width="0.8"/>
<text x="70" y="682" font-size="12.5" font-weight="bold" fill="#b45309">场景 (arrival)</text>
<text x="260" y="682" font-size="12.5" font-weight="bold" fill="#b45309">slack @12</text>
<text x="390" y="682" font-size="12.5" font-weight="bold" fill="#b45309">slack @14</text>
<text x="510" y="682" font-size="12.5" font-weight="bold" fill="#b45309">判定</text>
<g class="r1">
<text x="70" y="714" font-size="12">7.52 ns（当前 ≤8.2）</text>
<text x="260" y="714" font-size="12" fill="#047857" class="mono">+4.48 MET</text>
<text x="390" y="714" font-size="12" fill="#047857" class="mono">+6.48 MET</text>
<text x="510" y="714" font-size="12" fill="#1c2534">双通过（差常数）</text>
</g>
<g class="r2">
<text x="70" y="746" font-size="12">13.0 ns（退化树）</text>
<text x="260" y="746" font-size="12" fill="#b91c1c" class="mono">−1.00 × 抓住</text>
<text x="390" y="746" font-size="12" fill="#b45309" class="mono">+1.00 ▲ 过（漏掉）</text>
<text x="510" y="746" font-size="12" fill="#b45309">只有 12 抓住</text>
</g>
<g class="r3">
<text x="70" y="778" font-size="12">15.0 ns（严重坏树）</text>
<text x="260" y="778" font-size="12" fill="#b91c1c" class="mono">−3.00 ×</text>
<text x="390" y="778" font-size="12" fill="#b91c1c" class="mono">−1.00 ×</text>
<text x="510" y="778" font-size="12" fill="#1c2534">双抓住</text>
</g>
<g clip-path="url(#clipRows2)"><rect class="rowB" x="60" y="660" width="620" height="128" fill="#b45309"/></g>
<text x="60" y="820" font-size="12.5">结论：当前设计（实测 arrival ≤ 8.2 ns），12 与 14 全 MET，</text>
<text x="60" y="840" font-size="12.5">每格数值差一常数，真实差异 = 触发点：<tspan fill="#b45309" font-weight="bold">12 报警提前 2 ns</tspan>。</text>
</g>
<g class="p3">
<rect x="720" y="446" width="680" height="420" rx="2" fill="#fffdf7" stroke="#c9bfa8" stroke-width="1.5"/>
<text x="740" y="474" font-size="16.5" font-weight="bold" letter-spacing="0.05em">③ 为什么 14 — check 必须夹在「正常包络」和「采样失效点」之间</text>
<text x="740" y="498" font-size="12" class="mut">绿带 = 10 角实测 arrival 包络；红带 = 失效区（坏树会到，别设太近）</text>
<line x1="770" y1="590" x2="1350" y2="590" stroke="#667180" stroke-width="1.5"/>
<line x1="770" y1="590" x2="770" y2="596" stroke="#667180" stroke-width="1"/>
<text x="770" y="606" font-size="12" text-anchor="middle" class="mono mut">0</text>
<line x1="886" y1="590" x2="886" y2="596" stroke="#667180" stroke-width="1"/>
<text x="886" y="606" font-size="12" text-anchor="middle" class="mono mut">4</text>
<line x1="1002" y1="590" x2="1002" y2="596" stroke="#667180" stroke-width="1"/>
<text x="1002" y="606" font-size="12" text-anchor="middle" class="mono mut">8</text>
<line x1="1118" y1="590" x2="1118" y2="596" stroke="#667180" stroke-width="1"/>
<text x="1118" y="606" font-size="12" text-anchor="middle" class="mono mut">12</text>
<line x1="1234" y1="590" x2="1234" y2="596" stroke="#667180" stroke-width="1"/>
<text x="1234" y="606" font-size="12" text-anchor="middle" class="mono mut">16</text>
<line x1="1350" y1="590" x2="1350" y2="596" stroke="#667180" stroke-width="1"/>
<text x="1350" y="606" font-size="12" text-anchor="middle" class="mono mut">20</text>
<text x="1362" y="594" font-size="12" class="mono mut">ns</text>
<rect x="828" y="520" width="180" height="140" fill="#047857" fill-opacity="0.14" stroke="#047857" stroke-width="1.5" stroke-dasharray="5,3"/>
<text x="918" y="545" font-size="12" text-anchor="middle" fill="#047857">实测 arrival 包络（10 角）</text>
<text x="918" y="563" font-size="11.5" text-anchor="middle" class="mono mut">1p ~2.0–6.5 · dplc CLKB ~2.8–8.2 ns</text>
<rect x="1176" y="520" width="174" height="140" fill="#b91c1c" fill-opacity="0.12" stroke="#b91c1c" stroke-width="1.5" stroke-dasharray="5,3"/>
<text x="1263" y="545" font-size="12" text-anchor="middle" fill="#b91c1c">时钟树严重 /</text>
<text x="1263" y="563" font-size="12" text-anchor="middle" fill="#b91c1c">面板采样失效区</text>
<text x="1263" y="581" font-size="11.5" text-anchor="middle" class="mut">（漏失区）</text>
<ellipse class="nGlow" cx="1118" cy="687" rx="18" ry="11" fill="#b45309" opacity="0"/>
<ellipse class="nGlow" cx="1176" cy="687" rx="18" ry="11" fill="#1d4ed8" opacity="0"/>
<line class="march" x1="1118" y1="505" x2="1118" y2="675" stroke="#b45309" stroke-width="2" stroke-dasharray="6,4"/>
<text x="1118" y="691" font-size="12.5" text-anchor="middle" fill="#b45309" class="mono">12</text>
<line class="march" x1="1176" y1="505" x2="1176" y2="675" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6,4"/>
<text x="1176" y="691" font-size="12.5" text-anchor="middle" fill="#1d4ed8" class="mono">14</text>
<text x="1063" y="634" font-size="11.5" text-anchor="middle" class="mut">12/14 都在有效区</text>
<text x="1063" y="650" font-size="11.5" text-anchor="middle" class="mut">12 更紧 · 14 已验证（2M23）</text>
<line x1="950" y1="692" x2="862" y2="692" stroke="#b45309" stroke-width="2" marker-end="url(#m_amber)"/>
<text x="906" y="684" font-size="12" text-anchor="middle" fill="#b45309">设在包络以上 → 误报</text>
<line x1="1200" y1="692" x2="1290" y2="692" stroke="#b91c1c" stroke-width="2" marker-end="url(#m_red)"/>
<text x="1245" y="684" font-size="12" text-anchor="middle" fill="#b91c1c">设得过远 → 漏失</text>
<rect x="750" y="712" width="620" height="136" rx="2" fill="#fffdf7" stroke="#c9bfa8" stroke-width="1.2"/>
<text x="770" y="738" font-size="12.5">14 = 2M23 同族已验证（HV2M23 ip_cons L657-660，同款 4 端口 set_max_delay 14）</text>
<text x="770" y="760" font-size="12.5">　　　+ pad 绝对预算（非周期数：5G≈3.67 周期，3G≈2.20 周期）</text>
<text x="770" y="782" font-size="12.5" fill="#b45309">STATUS: NOT YET CONFIRMED OK — 最终值待系统规格确认</text>
<text x="770" y="804" font-size="12.5">12 = 更紧触发点：当前设计仍全 MET，但能抓住退化树（arrival 12–14 ns）提前 2 ns</text>
<text x="770" y="828" font-size="12.5" class="mut">→ 14 vs 12 不是「正确 vs 错误」，是「松 vs 紧」的触发点；签核 = 不误报、不漏失、可抓住退化</text>
</g>
<text x="14" y="930" font-size="11.5" class="mut">全部数值：live 10-15 代（SDC 10-10 write_sdc）· report_sd_busskew.csv / report_phy_busskew.csv @ wc_cworst_125 · SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl L222-225 · 2026-10-20 10:30</text>
<rect x="1080" y="878" width="330" height="58" rx="2" fill="#fffdf7" stroke="#1c2534" stroke-width="0.75"/>
<line x1="1080" y1="894" x2="1410" y2="894" stroke="#1c2534" stroke-width="0.5"/>
<text x="1245" y="890" font-size="10" text-anchor="middle" fill="#667180" class="mono" letter-spacing="0.05em">HK1V11 · STA SKEW · DELAY vs SKEW</text>
<text x="1245" y="924" font-size="13" font-weight="700" text-anchor="middle" fill="#b45309" class="mono" letter-spacing="0.05em">DELAY BUDGET 14 vs 12 · LIVE 10-15 GEN</text>
</svg>
"""

# (改前, 改后)：每条在 BASE_SVG 中必须恰好出现一次。
REPLACEMENTS = [
    ('HK1V11 · STA SKEW CHAIN · LIVE 10-15 GEN · 10 CORNERS', 'HK1V11 · STA SKEW CHAIN · SET_MAX_DELAY 14 / 12 · 机制示意（非实测）'),
    ('① 同一时间轴上的三个量 — 实测：DPLC CLKB_L @ wc_cworst_125（live 10-15 代）', '① 同一时间轴上的三个量 — 机制示意（符号化，非实测）'),
    ('CLKGEN u_gate_MUX_DPLC_CLK/O (dplc CLKB 源)', 'CLKGEN u_gate_MUX_DPLC_CLK/CLKMUX2X2/O（dplc CLKB 真 pin · 1028 审计）'),
    ('slack = 14 − 7.516915 = +6.483085 → phy csv sd_l_dplc_clk_b (MET)', 'slack = 14 − arrival → phy csv 延迟预算余量（MET / VIOLATED）'),
    ('时钟树 → CLKB_L arrival = 7.516915 ns', '时钟树 → CLKB_L arrival = 时钟到达 t_clk'),
    ('数据总线 → DB1 arrival = 4.098762 ns', '数据总线 → DB1 arrival = 数据到达 t_data'),
    ('margin = 4.098762 − 7.516915 = −3.418153 → sd csv margin_b_min（出窗 = VIOLATION）', 'margin = t_data − t_clk → sd csv（真相对 skew，带符号）'),
    ('>7.52 当前实测<', '>当前包络示意<'),
    ('>13.0 退化<', '>13.0 退化（假设）<'),
    ('>15.0 严重坏<', '>15.0 严重坏（假设）<'),
    ('>7.52 ns（当前 ≤8.2）<', '>正常树（arrival ≤ 8.2）<'),
    ('class="mono">+4.48 MET<', 'class="mono">+3.8 MET<'),
    ('class="mono">+6.48 MET<', 'class="mono">+5.8 MET<'),
    ('>13.0 ns（退化树）<', '>13.0 ns（假设退化树）<'),
    ('>15.0 ns（严重坏树）<', '>15.0 ns（假设严重坏树）<'),
    ('1p ~2.0–6.5 · dplc CLKB ~2.8–8.2 ns', '落在 check 以下 · 不误报'),
    ('全部数值：live 10-15 代（SDC 10-10 write_sdc）· report_sd_busskew.csv / report_phy_busskew.csv @ wc_cworst_125 · SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl L222-225 · 2026-10-20 10:30', '口径：机制示意，不含已撤回的污染读数 · 1028 审计真值全角在窗（最差 r −0.816993）· 约束源 SYNTHESIS/common/ip_cons/HK1V11_digital_top.tcl L222-225 · 2026-12-24'),
    ('DELAY BUDGET 14 vs 12 · LIVE 10-15 GEN', 'DELAY BUDGET 14 vs 12 · SCHEMATIC'),
]

# 已撤回读数 / 旧代口径 token：产物中不得再出现（防回退）。
FORBIDDEN = ["7.516915", "7.52", "3.418153", "4.098762", "6.483085", "+4.48", "+6.48",
             "当前实测", "LIVE 10-15", "live 10-15", "10-15"]


def render():
    s = BASE_SVG
    for old, new in REPLACEMENTS:
        n = s.count(old)
        if n != 1:
            raise SystemExit("REPLACEMENTS anchor count=%d (expect 1): %r" % (n, old[:80]))
        s = s.replace(old, new)
    for bad in FORBIDDEN:
        if bad in s:
            raise SystemExit("FORBIDDEN token still present: %r" % bad)
    s = s.rstrip("\n") + "\n<!-- ymzhu " + SIG_DATE + " -->\n"
    return s


def main(argv=None):
    ap = argparse.ArgumentParser(prog="gen_delay_skew_14vs12.py")
    ap.add_argument("--out", default=None, metavar="DIR")
    ap.add_argument("--check", action="store_true")
    a = ap.parse_args(argv)
    data = render().encode("utf-8")
    md5 = hashlib.md5(data).hexdigest()
    target = (Path(a.out) / NAME) if a.out else (SITE / REL)
    if a.check:
        if not target.is_file():
            print("MISSING %s" % target); return 1
        cur = hashlib.md5(target.read_bytes()).hexdigest()
        if cur == md5:
            print("OK %s md5=%s (与目标逐字节一致)" % (target.name, md5)); return 0
        print("DRIFT %s md5=%s != target %s" % (target.name, md5, cur)); return 1
    if target.is_file() and target.read_bytes() == data:
        print("SKIPPED %s md5=%s bytes=%d" % (target, md5, len(data))); return 0
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    print("WRITTEN %s md5=%s bytes=%d" % (target, md5, len(data)))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
# ymzhu 2026-12-24 15:40
