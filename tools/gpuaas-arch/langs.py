"""Build the Korean and Japanese pages from the English content and a translation memory.

    python3 tools/gpuaas-arch/langs.py missing ko     # write the strings with no translation yet to a request file
    python3 tools/gpuaas-arch/langs.py build ko       # write ko/writing/<slug>.html

tm_<lang>.json holds {"strings": {english: translation}, "labels": {english: translation}}.
A string the memory does not hold is listed by `missing` so only new or changed text goes to the translator.
Translations come from ChatGPT and are checked with tools/check-translation.py.
"""
import json, os, re, subprocess, sys, types
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import lib, fz, f1, f2, f2b, f3, f3b, f4, f5, f5b, f6, f7, f7b
import build as B
import content_en as CE

SKIP = {'REPO', 'PIN', 'PRURL', 'TOC_TITLE', 'SLUG', 'LKA', 'LKB', 'LKC', 'LKD', 'LKE', 'LKF', 'LKG', 'LKH', 'LKI', 'LKJ', 'LKR', 'LKT', 'LKK', 'QA_SRC'}

def walk(o, f):
    if isinstance(o, str): return f(o)
    if isinstance(o, tuple): return tuple(walk(x, f) for x in o)
    if isinstance(o, list): return [walk(x, f) for x in o]
    if isinstance(o, dict): return {k: walk(v, f) for k, v in o.items()}
    return o

def names():
    return [n for n in dir(CE) if n.isupper() and n not in SKIP]

def figure_meta():
    """(module, prefix, title, description) of each figure, read from build.py's list."""
    return B.FIGMETA

def content_strings():
    out = []
    for n in names():
        walk(getattr(CE, n), lambda s: (out.append(s), s)[1])
    for m, p, ti, de in figure_meta():
        out += [ti, de]
    return out

def label_strings():
    seen = []
    rec = lambda s: (seen.append(s), s)[1]
    lib.reset_shared()
    for m, p, ti, de in figure_meta():
        m.build(tr=rec, title='', desc='', P=p)
    # The zoom stills and their step labels are translated through the same table.
    for key in fz.ZOOMS:
        fz.zooms(key, rec)
    seen += ['Step {n}', 'Steps {a} and {b}']
    return seen

def tm(lang):
    return json.load(open(os.path.join(HERE, f'tm_{lang}.json'), encoding='utf-8'))

def missing(lang):
    t = tm(lang)
    ms = [s for s in dict.fromkeys(content_strings()) if s not in t['strings']]
    ml = [s for s in dict.fromkeys(label_strings()) if s not in t['labels']]
    return ms, ml

def translated_content(lang):
    t = tm(lang)['strings']
    mod = types.ModuleType('c_' + lang)
    for n in dir(CE):
        if n.startswith('_'): continue
        v = getattr(CE, n)
        if n.isupper() and n not in SKIP:
            v = walk(v, lambda s: t[s])
        setattr(mod, n, v)
    mod.FIGMETA = [(p, t[ti], t[de]) for m, p, ti, de in figure_meta()]
    return mod

def run(lang):
    t = tm(lang)
    C = translated_content(lang)
    mp = t['labels']
    tr = lambda s: mp[s]
    lib.reset_shared()
    figs = [m.build(tr=tr, title=ti, desc=de, P=p) for (m, _, _, _), (p, ti, de) in zip(figure_meta(), C.FIGMETA)]
    U = B.UI[lang]
    body = B.build_en(figs, C=C, U=U, ztr=tr, lang=lang, notes=False)
    body = lib.sprite() + '\n\n' + body
    out = os.environ.get("ARCH_OUT") or os.path.join(B.WT, lang, "writing", CE.SLUG + ".html")
    tpl = os.path.join(B.WT, lang, 'writing', 'tenant-isolation-contract-eks.html')
    x = open(tpl, encoding='utf-8').read().replace('tenant-isolation-contract-eks', CE.SLUG)
    old_title = re.search(r'<title>(.*?) \| Kwanghun Lee</title>', x).group(1)
    old_desc = re.search(r'<meta name="description" content="(.*?)" />', x).group(1)
    x = x.replace(old_title, C.TITLE).replace(old_desc, C.DESC)
    x = re.sub(r'<details class="summary-panel".*?</details>', lambda m: B.summary(C.SUMMARY, U['summary']), x, count=1, flags=re.S)
    ids = B.TOC_IDS
    x = re.sub(r'<nav class="article-toc".*?</nav>', lambda m: B.toc(C.H2, ids, U['toc']), x, count=1, flags=re.S)
    x = re.sub(r'(<article class="article-body"[^>]*>).*?(</article>)', lambda m: m.group(1) + '\n\n' + body + '\n' + m.group(2), x, count=1, flags=re.S)
    open(out, 'w', encoding='utf-8').write(x)
    # Loanwords are written in Latin letters in ko and ja (owner decision 2026-12-29), so the glossary pass runs on every build.
    r = subprocess.run([sys.executable, os.path.join(B.WT, 'tools', 'apply-loanwords.py'), '--write', out], capture_output=True, text=True)
    if r.returncode:
        sys.exit('apply-loanwords failed: ' + r.stderr[-400:])
    # The note links go in after the glossary pass, so a converted word beside a linked term keeps its space.
    x = open(out, encoding='utf-8').read()
    x = re.sub(r'(<article class="article-body"[^>]*>)(.*?)(</article>)', lambda m: m.group(1) + B.link_notes(m.group(2), lang) + m.group(3), x, count=1, flags=re.S)
    open(out, 'w', encoding='utf-8').write(x)
    print('wrote', out)

if __name__ == '__main__':
    cmd, lang = sys.argv[1], sys.argv[2]
    if cmd == 'missing':
        ms, ml = missing(lang)
        print(len(ms), 'strings,', len(ml), 'labels missing')
        out = sys.argv[3] if len(sys.argv) > 3 else f'missing_{lang}.json'
        json.dump({'strings': ms, 'labels': ml}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    else:
        run(lang)
