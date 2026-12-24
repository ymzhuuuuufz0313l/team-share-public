#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Generate search-index.json and search-index.js for synthesis-integration-flow-guide.

Scans every *.html page in the guide directory, extracts the markdown stored
in <script type="text/template" id="md">, splits it into h2/h3 sections and
writes both search indexes. Section ids match the runtime anchor scheme used by
the pages: headings are numbered sec-0, sec-1, ... in document order.

Run: python generate_search_index.py [--page to-signoff.html]
"""
import argparse
from html import unescape
import json
from pathlib import Path
import re

GUIDE_DIR = Path(__file__).resolve().parents[1] / 'synthesis-integration-flow-guide'


def extract_md(html):
    m = re.search(r'<script type="text/template" id="md">(.*?)</script>', html, re.S)
    return m.group(1) if m else ''


def extract_title(html):
    m = re.search(r'<title>(.*?)</title>', html, re.S)
    if not m:
        return ''
    # titles look like "环境与配置 · ASIC IP Synthesis ..." -> keep first part
    return unescape(re.split(r'[·|]', m.group(1))[0].strip())


def strip_md(text):
    text = re.sub(r'!\[[^\]]*\]\([^)]*\)', ' ', text)
    text = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', text)
    # Keep inline code and wildcard names (get_*.pl) intact. Only strip markup.
    text = re.sub(r'`+([^`]+)`+|</?[a-zA-Z][\w:-]*(?:\s+[^<>]*)?/?>|\*\*|~~',
                  lambda m: m[1] if m[1] is not None else (' ' if m[0].startswith('<') else ''), text)
    text = unescape(text)
    return re.sub(r'\s+', ' ', text).strip()


def parse_sections(md):
    """Return list of dicts: id, level, title, text. h2/h3 only, code fences skipped."""
    sections = []
    cur = None
    in_code = False
    for line in md.splitlines():
        if line.strip().startswith('```'):
            in_code = not in_code
            continue
        m = None if in_code else re.match(r'^(#{2,3})\s+(.*\S)\s*$', line)
        if m:
            if cur:
                sections.append(cur)
            cur = {'level': len(m.group(1)), 'title': strip_md(m.group(2)), 'buf': []}
        elif cur is not None:
            cur['buf'].append(line)
    if cur:
        sections.append(cur)
    out = []
    for i, s in enumerate(sections):
        out.append({
            'id': 'sec-%d' % i,
            'level': s['level'],
            'title': s['title'],
            # Keep the full section text so long chapters stay searchable;
            # the frontend trims its own snippet for display.
            'text': strip_md(' '.join(s['buf'])),
        })
    return out


def page_record(path):
    html = path.read_text(encoding='utf-8')
    return {
        'page': path.name,
        'pageTitle': extract_title(html) or path.name,
        'sections': parse_sections(extract_md(html)),
    }


def generate(guide, page=None):
    dest = guide / 'search-index.json'
    if page:
        if Path(page).name != page or not page.endswith('.html'):
            raise ValueError('--page expects a guide HTML filename')
        existing = json.loads(dest.read_text(encoding='utf-8'))
        pages = {entry['page']: entry for entry in existing}
        pages[page] = page_record(guide / page)
        index = [pages[key] for key in sorted(pages)]
    else:
        index = [page_record(path) for path in sorted(guide.glob('*.html'), key=lambda path: path.name)]
    # The file:// loader and HTTP fallback must see the same chapter data.
    js = 'window.SEARCH_INDEX = ' + json.dumps(index, ensure_ascii=False) + ';\n'
    dest.write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
    (guide / 'search-index.js').write_text(js, encoding='utf-8', newline='\n')
    total = sum(len(p['sections']) for p in index)
    print('Generated search-index.json and .js: %d pages, %d sections' % (len(index), total))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--page', help='Refresh one HTML page in the existing JSON index')
    generate(GUIDE_DIR, parser.parse_args().page)

# ymzhu 2026-12-24 20:23
