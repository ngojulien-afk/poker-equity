#!/usr/bin/env python3
"""Build templates/static/data/fiches.json from the Markdown files in fiches/.

Layout:
  fiches/chapters.json        ordered list of chapters {id, title, short, sub, intro?}
  fiches/<chapter id>/NN-*.md one fiche per file, sorted by name

Each fiche: first line "# Title", optional second line "*breadcrumb*".
Run after adding or editing a fiche:  python3 tools/build_fiches.py
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'fiches')
OUT = os.path.join(ROOT, 'templates', 'static', 'data', 'fiches.json')


def parse(path):
    with open(path, encoding='utf-8') as f:
        lines = f.read().strip('\n').split('\n')
    title, crumb, start = '', '', 0
    if lines and lines[0].startswith('# '):
        title, start = lines[0][2:].strip(), 1
    if len(lines) > start and re.fullmatch(r'\*[^*].*\*', lines[start].strip()):
        crumb, start = lines[start].strip().strip('*').strip(), start + 1
    body = '\n'.join(lines[start:]).strip('\n')
    # "Fiche KO 01 : Calculer…" → short title "Calculer…", number "01"
    m = re.match(r'Fiche(?:\s+[\w-]+)?\s+(\d+)\s*:\s*(.+)', title)
    num, short = (m.group(1), m.group(2)) if m else ('', title)
    return {'num': num, 'title': short, 'full': title, 'crumb': crumb, 'md': body}


def main():
    with open(os.path.join(SRC, 'chapters.json'), encoding='utf-8') as f:
        chapters = json.load(f)
    out = []
    for ch in chapters:
        d = os.path.join(SRC, ch['id'])
        fiches = []
        for name in sorted(os.listdir(d)):
            if not name.endswith('.md'):
                continue
            fi = parse(os.path.join(d, name))
            fi['id'] = f"{ch['id']}/{name[:-3]}"
            fiches.append(fi)
        out.append(dict(ch, fiches=fiches))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'chapters': out}, f, ensure_ascii=False, separators=(',', ':'))
    n = sum(len(c['fiches']) for c in out)
    print(f'{n} fiches, {len(out)} chapitres → {os.path.relpath(OUT, ROOT)}')


if __name__ == '__main__':
    main()
