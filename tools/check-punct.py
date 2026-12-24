#!/usr/bin/env python3
"""Punctuation rule from storage/blog/WRITING-KO.md section 4-1 (user instruction, 2026-12-11).

Commas are only for lists of words, in Korean, Japanese and English alike.
Middle dots (· and ・) are not used at all.
This checker counts what a machine can judge.
Middle dots in prose must be zero.
Commas after connective endings are caught by simple patterns per language.
Other commas need a reader, so they are not counted here.
Code windows, inline code, scripts and styles are left out, because quoted source keeps its own punctuation.

Usage: python3 tools/check-punct.py [-v]
"""
import glob
import os
import re
import sys
from html import unescape

MASK = re.compile(r'(?is)<(pre|code|script|style|svg|kbd|samp)\b.*?</\1>')

# Korean connective endings followed by a comma.
# 도 alone is left out: it ends listed nouns too (신선도, 온도), so only 해도, 어도, 아도 count.
KO = re.compile(r'[가-힣](?:고|며|면|지만|므로|는데|어서|아서|니까|해도|어도|아도|면서|려면|으며|은데|해서|라서|하면|이고|이며)\s*,')
# Japanese: a comma right after a clause ending, not between listed nouns.
JA = re.compile(r'(?:て|で|が|ので|から|ため|けど|けれど|れば|ければ|たら|なら|し|ると|ても|でも|ずに|ないと|つつ|ながら|ところ|うえ|あと|は|も|に|を|と)、')
# English: a sentence-opening transition word followed by a comma.
EN = re.compile(r'(?:^|[.!?]\s+)(?:However|So|Then|First|Second|Third|Finally|Also|Instead|Still|Yet|Now|Here|There|In short|In practice|In other words|For example|As a result|That said|Even so|Meanwhile|Otherwise|Therefore|Thus|Today|Later|Next|Again)\s*,')
DOT = re.compile(r'[·・]')


def prose(text):
    text = MASK.sub(' ', text)
    text = re.sub(r'(?s)<!--.*?-->', ' ', text)
    text = re.sub(r'(?s)<head>.*?</head>', ' ', text)
    text = re.sub(r'<[^>]+>', ' ', text)
    return unescape(text)


def js_strings(text):
    return ' '.join(m.group(1) for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"', text))


def main():
    verbose = '-v' in sys.argv
    files = []
    for f in sorted(glob.glob('**/*.html', recursive=True)):
        # ja/ and ko/ hold pages built by tools/build-lang-pages.py or pages kept outside this pass.
        if f.startswith(('tools/', 'ja/', 'ko/', '_', 'node_modules/')) or '_preview' in f:
            continue
        # An old x.ko.html name is a forwarding page once the article moved to ko/; read the moved article instead.
        src = f
        m = re.match(r'^([^/]+)/([^/]+)\.(ko|ja)\.html$', f)
        if m and os.path.exists('%s/%s/%s.html' % (m.group(3), m.group(1), m.group(2))):
            src = '%s/%s/%s.html' % (m.group(3), m.group(1), m.group(2))
        files.append((f, prose(open(src, encoding='utf-8').read())))
    for f in ('assets/content.js', 'assets/i18n.js'):
        files.append((f, js_strings(open(f, encoding='utf-8').read())))
    totals = {'dot': 0, 'ko': 0, 'ja': 0, 'en': 0}
    for f, p in files:
        hits = {'dot': DOT.findall(p), 'ko': KO.findall(p), 'ja': JA.findall(p), 'en': EN.findall(p)}
        n = sum(len(v) for v in hits.values())
        for k, v in hits.items():
            totals[k] += len(v)
        if n and verbose:
            print(f'{f}: ' + ', '.join(f'{k} {len(v)}' for k, v in hits.items() if v))
    total = sum(totals.values())
    detail = ', '.join(f'{k} {v}' for k, v in totals.items())
    if total:
        print(f'결과: {total} 건 실패 ({detail})')
        sys.exit(1)
    print('통과 — 가운데 점과 연결 쉼표 없음')


if __name__ == '__main__':
    main()
