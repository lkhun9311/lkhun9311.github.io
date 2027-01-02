#!/usr/bin/env python3
"""Replace ko/ja loanwords with Latin terms from the glossaries (owner decision 2026-12-29, 「영문」).
Glossaries: tools/translation/loanwords-ko.tsv and loanwords-ja.tsv; words left out on purpose are in loanwords-exclude.md.

Usage: apply.py [--write] FILE...
Text nodes and alt/title/aria-label/content attributes change; script and style blocks do not.
Code samples change too, because Korean and Japanese appear there only in comments (owner request 2027-01-02)
(except assets/*.js, where only the string text is Korean or Japanese anyway).
A Hangul stem matches only when the character before it is not Hangul, so compounds are listed as their own rows.
A katakana word matches only as a whole katakana run.
Prints per file the number of replacements.
"""
import re, sys, json

import os
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'translation')

def load(p):
    rows = []
    for line in open(p, encoding='utf-8'):
        if not line.strip() or line.startswith('#'):
            continue
        parts = line.rstrip('\n').split('\t')
        if len(parts) >= 2 and parts[0] and parts[1] and parts[0] not in ('hangul_stem','katakana_stem','katakana'):
            rows.append((parts[0].strip(), parts[1].strip()))
    rows.sort(key=lambda r: -len(r[0]))
    return rows

KO = load(f'{S}/loanwords-ko.tsv')
JA = load(f'{S}/loanwords-ja.tsv')
ko_map = dict(KO); ja_map = dict(JA)
ko_re = re.compile(r'(?<![가-힣])(' + '|'.join(re.escape(k) for k, _ in KO) + ')') if KO else None
ja_re = re.compile(r'(?<![ァ-ヺー])(' + '|'.join(re.escape(k) for k, _ in JA) + r')(?![ァ-ヺー])') if JA else None

KO_GUARD = re.compile(r'(노트북|키우|키워|키운|키웠|칩니다|팀원)')
def pad(m, v):
    # a converted word never fuses with Latin text or digits next to it
    t = m.string; a = t[m.start()-1:m.start()] if m.start() else ''; b = t[m.end():m.end()+1]
    if v == 'Bit' and a.isdigit():
        return '-bit' + (' ' if re.match(r'[A-Za-z0-9]', b) else '')
    if re.match(r'[A-Za-z0-9]', a): v = ' ' + v
    if re.match(r'[A-Za-z0-9]', b): v = v + ' '
    return v

count = 0
def sub_text(t):
    global count
    def k(m):
        global count
        rest = m.string[m.start():m.start()+6]
        if KO_GUARD.match(rest):
            return m.group(0)
        count += 1
        return pad(m, ko_map[m.group(1)])
    def j(m):
        global count
        if m.string[m.end():m.end()+2] == 'PC' and m.group(1) == 'ノート':
            return m.group(0)
        count += 1
        return pad(m, ja_map[m.group(1)])
    if ko_re: t = ko_re.sub(k, t)
    if ja_re: t = ja_re.sub(j, t)
    return t

SKIP = re.compile(r'(<(script|style)\b[^>]*>.*?</\2>|<!--.*?-->)', re.S | re.I)
TAG = re.compile(r'<[^>]+>')
ATTR = re.compile(r'(\s(?:alt|title|aria-label|content)=")([^"]*)(")')

def html(s):
    out = []
    for i, part in enumerate(SKIP.split(s)):
        pass
    pieces = []
    pos = 0
    for m in SKIP.finditer(s):
        pieces.append(('t', s[pos:m.start()])); pieces.append(('k', m.group(0))); pos = m.end()
    pieces.append(('t', s[pos:]))
    res = []
    for kind, chunk in pieces:
        if kind == 'k':
            res.append(chunk); continue
        p2 = 0
        for m in TAG.finditer(chunk):
            res.append(sub_text(chunk[p2:m.start()]))
            res.append(ATTR.sub(lambda a: a.group(1) + sub_text(a.group(2)) + a.group(3), m.group(0)))
            p2 = m.end()
        res.append(sub_text(chunk[p2:]))
    return ''.join(res)

def js(s):
    # only inside string literals; Korean/Japanese never appears in identifiers
    return re.sub(r'"(?:[^"\\\n]|\\.)*"', lambda m: sub_text(m.group(0)), s)

write = '--write' in sys.argv
total = 0
for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    s = open(f, encoding='utf-8').read()
    count = 0
    n = js(s) if f.endswith('.js') else html(s)
    if count:
        total += count
        print(f'{count}\t{f}')
        if write:
            open(f, 'w', encoding='utf-8').write(n)
print(f'total {total}', file=sys.stderr)
