#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate the 1216v1 reset-domain map from the current CHIP_SEL=0 register JSON."""
from pathlib import Path
import json
from html import escape
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from _siteio import out_path, write_text_lf
BASE=Path(__file__).resolve().parents[1]
DATA=BASE/'data/chip_sel0_register_map_1216v1.json'
RSTN={'AVE_RGBW','AVE_LAST','CH_SEL','DPLC_GROUP','DPOLINV','SDC','CTRLF_CHECKSUM','DPLC_MODE','AVE_MODE','TEST_PRTCT','R_UTC','R_TESTO_SEL','reg_ana_test_sel','reg_cr_done_cnt','PORSD','VBK_EN','VBK_EN_SEL1'}
def colour(name):
    if name=='SCREN': return '#22c55e'
    if name in RSTN: return '#86efac'
    return '#dbeafe'
def main():
    d=json.loads(DATA.read_text(encoding='utf-8')); W=866; X0=170; P=82; Y0=152; RH=52
    o=['<?xml version="1.0" encoding="UTF-8"?>',f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{d["height"]}" viewBox="0 0 {W} {d["height"]}" style="background:#ffffff">',f'<rect width="{W}" height="{d["height"]}" fill="#ffffff"/>','<text x="433.0" y="40" text-anchor="middle" font-size="22" font-weight="bold" fill="#1e293b">LC_CPUWR 1216v1 复位域分类</text>']
    for b in range(7,-1,-1): o.append(f'<text x="{211+(7-b)*82}.0" y="110" text-anchor="middle" font-size="12" fill="#64748b">[{b}]</text>')
    for r in d['rows']:
        ay=Y0+RH*r['idx']; top=ay-28
        if r.get('kind')=='gap':
            o += [f'<text x="158" y="{ay}.0" text-anchor="end" font-size="12" font-weight="600" fill="#94a3b8">{escape(r["addr"])}</text>']
            if r['addr'].startswith('0x09'): o.append(f'<rect x="170" y="{top}" width="655" height="46" fill="none" stroke="#94a3b8" stroke-dasharray="7 5" rx="4"/>')
            else: o.append(f'<line x1="170" y1="{ay-5}" x2="825" y2="{ay-5}" stroke="#cbd5e1" stroke-dasharray="5 5"/>')
            continue
        o.append(f'<text x="158" y="{ay}.0" text-anchor="end" font-size="14" font-weight="600" fill="#1e293b">{escape(r["addr"])} ({r["dec"]})</text>')
        for f in r['fields']:
            hi=int(f['bit_high']); lo=int(f['bit_low']); n=hi-lo+1; x=X0+P*(7-hi); w=P*n-1; cx=x+w/2; name=f['name']; fs='8.0' if len(name)>10 else '10.0'; vfs='7.0' if n==1 else '9.0'
            o += [f'<rect x="{x}" y="{top}" width="{w}" height="46" fill="{colour(name)}" stroke="#94a3b8" stroke-width="1" rx="4"/>',f'<text x="{cx:.1f}" y="{top+21}.0" text-anchor="middle" font-size="{fs}" font-weight="500" fill="#1e293b">{escape(name)}</text>',f'<text x="{cx:.1f}" y="{top+35}.0" text-anchor="middle" font-size="{vfs}" fill="#64748b">{escape(f["value"])}</text>']
    o += ['<text x="90" y="2856" font-size="13" font-weight="600" fill="#1e293b">图例</text>','<rect x="90" y="2866" width="14" height="14" fill="#dbeafe" stroke="#94a3b8" rx="2"/>','<text x="110" y="2877" font-size="11" fill="#1e293b">N_RST_NLOCK</text>','<rect x="220" y="2866" width="14" height="14" fill="#f97316" stroke="#94a3b8" rx="2"/>','<text x="240" y="2877" font-size="11" fill="#1e293b">N_RST</text>','<rect x="350" y="2866" width="14" height="14" fill="#86efac" stroke="#94a3b8" rx="2"/>','<text x="370" y="2877" font-size="11" fill="#1e293b">RSTN</text>','<rect x="450" y="2866" width="14" height="14" fill="#22c55e" stroke="#94a3b8" rx="2"/>','<text x="470" y="2877" font-size="11" fill="#1e293b">RSTN_SCR_EN</text>','<text x="433.0" y="2926" text-anchor="middle" font-size="11" fill="#64748b">1216v1：VBK_EN @ 0X1F[1] 与 VBK_EN_SEL1 @ 0X28[6] 为 RSTN 例外；VSYNC_SEL @ 0X06[0] 保持普通 unlock-reset 域</text>','</svg>']
    write_text_lf(out_path('images/reset_domain_address_map.svg'),'\n'.join(o)+'\n')
if __name__=='__main__': main()
# ymzhu 2026-12-24 19:24
