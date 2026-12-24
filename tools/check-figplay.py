# -*- coding: utf-8 -*-
"""Step figures (figure.fig-play, played by assets/figplay.js) must be complete and match across languages.

For every step figure it checks:
  - the page loads assets/figplay.js;
  - the SVG has parts with data-s, data-only or data-f (focus mode), and the steps they use are exactly 1..n;
  - the list .fp-steps has n items and the bar has the play and restart buttons;
  - each item holds one sentence per line (a sentence end followed by more text needs <br>);
  - the Korean and Japanese editions of a page have the same number of step figures with the same n per figure.

Run with --self-test to break a copy on purpose and see each check fail.
"""
import glob
import io
import os
import re
import sys

FIG = re.compile(r'<figure class="[^"]*\bfig-play\b[^"]*"[^>]*>.*?</figure>', re.S)


def figs_of(s):
    out = []
    for m in FIG.finditer(s):
        f = m.group(0)
        used = set(int(x) for x in re.findall(r'data-(?:s|only)="(\d+)"', f))
        for lst in re.findall(r'data-f="([\d ]+)"', f):
            used.update(int(x) for x in lst.split())
        items = re.findall(r"<li>(.*?)</li>", re.search(r'<ol class="fp-steps">(.*?)</ol>', f, re.S).group(1), re.S) \
            if 'class="fp-steps"' in f else []
        out.append((f, used, items))
    return out


def check_page(path, s):
    bad = []
    figs = figs_of(s)
    if not figs:
        return bad, []
    if "assets/figplay.js" not in s:
        bad.append("%s: step figure without assets/figplay.js" % path)
    ns = []
    for i, (f, used, items) in enumerate(figs, 1):
        n = len(items)
        ns.append(n)
        where = "%s figure-play %d" % (path, i)
        if not used:
            bad.append("%s: no data-s, data-only or data-f parts" % where)
        elif used != set(range(1, n + 1)):
            bad.append("%s: steps used %s but the list has %d items" % (where, sorted(used), n))
        if 'class="fp-toggle"' not in f or 'class="fp-reset"' not in f:
            bad.append("%s: play or restart button missing" % where)
        for j, it in enumerate(items, 1):
            text = re.sub(r"<code>.*?</code>", "C", it)
            for part in re.split(r"<br\s*/?>", text):
                plain = re.sub(r"<[^>]+>", "", part).strip()
                if re.search(r"[.。?!](?=\s+\S)", plain):
                    bad.append("%s: step %d has two sentences on one line" % (where, j))
                    break
    return bad, ns


def editions(path):
    d, b = os.path.split(path)
    stem = b[:-5]
    out = []
    for lang in ("ko", "ja"):
        for cand in ("%s/%s.%s.html" % (d, stem, lang), "%s/%s/%s" % (lang, d, b)):
            # A moved-to page only redirects to the edition under ko/ or ja/.
            if os.path.exists(cand) and "moved-to" not in io.open(cand, encoding="utf-8").read():
                out.append(cand)
                break
    return out


def run(root="."):
    os.chdir(root)
    fails = []
    pages = 0
    base = {}
    for p in sorted(glob.glob("**/*.html", recursive=True)):
        if p.startswith(("tools/", "node_modules/")) or "_preview" in p or "_figprev" in p:
            continue
        s = io.open(p, encoding="utf-8").read()
        bad, ns = check_page(p, s)
        fails += bad
        if ns:
            pages += 1
            base[p] = ns
    for p, ns in base.items():
        if p.endswith((".ko.html", ".ja.html")) or p.startswith(("ko/", "ja/")):
            continue
        for e in editions(p):
            if base.get(e, []) != ns:
                fails.append("%s: step figures %s but %s has %s" % (e, base.get(e, []), p, ns))
    print("pages with step figures: %d" % pages)
    if fails:
        print("result: %d failures" % len(fails))
        for f in fails:
            print("  -", f)
        return 1
    print("result: OK")
    return 0


def self_test():
    good = ('<script src="x/assets/figplay.js"></script><figure class="diagram fig-play"><svg><g data-s="1"></g><g data-s="2"></g></svg>'
            '<div class="fp-bar"><button class="fp-toggle"></button><button class="fp-reset"></button></div>'
            '<ol class="fp-steps"><li><span>One.<br>Two.</span></li><li><span>Three.</span></li></ol></figure>')
    cases = {
        "ok": (good, 0),
        "no script": (good.replace("figplay.js", "other.js"), 1),
        "step gap": (good.replace('data-s="2"', 'data-s="3"'), 1),
        "extra item": (good.replace("</ol>", "<li><span>Four.</span></li></ol>"), 1),
        "no restart": (good.replace('class="fp-reset"', 'class="x"'), 1),
        "two sentences": (good.replace("One.<br>Two.", "One. Two."), 1),
    }
    ok = True
    for name, (html, want) in cases.items():
        got = len(check_page("t.html", html)[0])
        flag = (got == 0) == (want == 0)
        ok &= flag
        print("%-14s %s (failures %d)" % (name, "pass" if flag else "WRONG", got))
    return 0 if ok else 1


if __name__ == "__main__":
    if "--self-test" in sys.argv:
        sys.exit(self_test())
    sys.exit(run(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
