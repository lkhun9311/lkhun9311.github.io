#!/usr/bin/env python3
"""Hash every translatable unit of the article and report which changed since the cache.

    python3 tools/gpuaas-arch/parahash.py            # report only
    python3 tools/gpuaas-arch/parahash.py --update   # report, then write the cache
    python3 tools/gpuaas-arch/parahash.py --strict   # exit 3 when labels are missing from tm_ko.json or tm_ja.json

A unit is one string of content_en.py (paragraph, list item, caption, step, table cell) or one figure label.
The cache hashes the English text and its ko and ja translation from the memories.
A unit is "changed" when its English hash differs, "new" when its id is not cached, and "stale" when English is unchanged but a translation hash differs.
Only changed and new units need translation and ChatGPT review.
"""
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
CACHE = os.path.join(HERE, 'parahash_cache.json')
LANGS = ('ko', 'ja')


def h(s):
    return hashlib.sha256(s.encode('utf-8')).hexdigest()[:12] if s is not None else None


def content_units(CE, SKIP):
    """Map of unit id to English text; the id is the constant name plus the path inside it."""
    out = {}

    def walk(o, path):
        if isinstance(o, str):
            out[path] = o
        elif isinstance(o, (list, tuple)):
            for i, x in enumerate(o):
                walk(x, f'{path}[{i}]')
        elif isinstance(o, dict):
            for k, v in o.items():
                walk(v, f'{path}.{k}')

    for n in dir(CE):
        if n.isupper() and n not in SKIP:
            walk(getattr(CE, n), n)
    return out


def collect():
    """Return (units, missing) where units maps id to {kind, en} and missing maps lang to labels with no translation."""
    import langs
    import build
    units = {}
    for uid, text in content_units(langs.CE, langs.SKIP).items():
        units['c:' + uid] = {'kind': 'text', 'en': text}
    for m, p, ti, de in build.FIGMETA:
        units[f'c:FIG.{p}.title'] = {'kind': 'text', 'en': ti}
        units[f'c:FIG.{p}.desc'] = {'kind': 'text', 'en': de}
    for lab in dict.fromkeys(langs.label_strings()):
        units['l:' + h(lab)] = {'kind': 'label', 'en': lab}
    return units, langs


def tr_of(langs, lang, u):
    t = langs.tm(lang)
    return t['labels' if u['kind'] == 'label' else 'strings'].get(u['en'])


def main():
    args = sys.argv[1:]
    units, langs = collect()
    cache = {}
    if os.path.exists(CACHE):
        with open(CACHE, encoding='utf-8') as f:
            cache = json.load(f)
    new_cache = {}
    new, changed, stale, removed = [], [], [], []
    missing = {l: [] for l in LANGS}
    for uid, u in units.items():
        row = {'en': h(u['en'])}
        for l in LANGS:
            t = tr_of(langs, l, u)
            row[l] = h(t)
            if t is None and u['kind'] == 'label':
                missing[l].append(u['en'])
        new_cache[uid] = row
        old = cache.get(uid)
        if old is None:
            new.append(uid)
        elif old['en'] != row['en']:
            changed.append(uid)
        elif old['ko'] != row['ko'] or old['ja'] != row['ja']:
            stale.append(uid)
    removed = [u for u in cache if u not in units]
    show = lambda uid: units[uid]['en'].replace('\n', ' ')[:90]
    print(f'{len(units)} units, cache {"found" if cache else "absent (first run: every unit counts as new)"}')
    for title, ids in (('New', new), ('English changed (translate and review)', changed), ('Translation changed only', stale)):
        print(f'\n{title}: {len(ids)}')
        for uid in ids[:40]:
            print(f'  {uid}  {show(uid)}')
        if len(ids) > 40:
            print(f'  ... {len(ids) - 40} more')
    print(f'\nRemoved from the article: {len(removed)}')
    untranslated = [(uid, l) for uid in new + changed for l in LANGS if new_cache[uid][l] is None]
    print(f'\nNeed translation (changed or new, absent from the memory): {len(untranslated)}')
    for uid, l in untranslated[:40]:
        print(f'  {l}  {uid}')
    bad = False
    for l in LANGS:
        print(f'\nLabels missing from tm_{l}.json: {len(missing[l])}')
        for lab in missing[l]:
            print('  ' + lab)
            bad = True
    if '--update' in args:
        with open(CACHE, 'w', encoding='utf-8') as f:
            json.dump(new_cache, f, ensure_ascii=False, indent=0, sort_keys=True)
        print('\nwrote ' + os.path.basename(CACHE))
    if '--strict' in args and bad:
        sys.exit(3)


if __name__ == '__main__':
    main()
