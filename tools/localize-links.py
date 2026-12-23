#!/usr/bin/env python3
"""Point every internal link on a Korean or Japanese page at the page of the same language.

    python3 tools/localize-links.py          # report links that leave the reader's language, exit 1 if any
    python3 tools/localize-links.py --fix    # rewrite them

A reader on a Korean page who opens the menu, a tag or a related post stays in Korean (user request, 2026-12-23).
lang.js used to redirect on arrival, which loaded the English page first and depended on the stored choice.
A link is rewritten only when the target exists in the page's language, so no link points at a missing file.
"""
import collections
import json
import posixpath
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP = ("tools/", "node_modules/", ".git/")
HREF = re.compile(r'(\bhref=")([^"]*)(")')


def lang_of(p):
    if p.startswith("ko/"):
        return "ko"
    if p.startswith("ja/"):
        return "ja"
    m = re.search(r"\.(ko|ja)\.html$", p)
    return m.group(1) if m else "en"


def base_of(p):
    p = re.sub(r"^(ko|ja)/", "", p)
    return re.sub(r"\.(ko|ja)\.html$", ".html", p)


def main(fix):
    files = sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob("*.html")
                   if not str(p.relative_to(ROOT)).startswith(SKIP))
    present = set(files)
    # A moved-to page only forwards to the real one, so it never counts as an edition.
    stubs = {p for p in files if 'name="moved-to"' in (ROOT / p).read_text(encoding="utf-8")[:2000]}
    editions = collections.defaultdict(dict)
    for p in files:
        if p not in stubs:
            editions[base_of(p)][lang_of(p)] = p

    changed_files = 0
    bad = 0
    for page in files:
        lang = lang_of(page)
        if lang == "en":
            continue
        here = posixpath.dirname(page)
        text = (ROOT / page).read_text(encoding="utf-8")

        def repl(m):
            nonlocal bad
            url = m.group(2)
            if not url or re.match(r"^(?:[a-z][a-z0-9+.-]*:|#|/)", url):
                return m.group(0)
            path, sep, rest = re.match(r"([^#?]*)([#?]?)(.*)", url).groups()
            target = posixpath.normpath(posixpath.join(here, path or "."))
            if not target.endswith(".html"):
                target = posixpath.join(target, "index.html")
            if target not in present or (lang_of(target) == lang and target not in stubs):
                return m.group(0)
            want = editions[base_of(target)].get(lang)
            if not want or want == target:
                return m.group(0)
            bad += 1
            new = posixpath.relpath(want, here or ".")
            return m.group(1) + new + sep + rest + m.group(3)

        new_text = HREF.sub(repl, text)
        if new_text != text:
            changed_files += 1
            if fix:
                (ROOT / page).write_text(new_text, encoding="utf-8")

    # The list content.js uses to send card links to the reader's language.
    codes = {}
    for base, eds in sorted(editions.items()):
        if "en" not in eds and base not in present:
            continue
        code = ""
        for lang in ("ko", "ja"):
            p = eds.get(lang)
            code += "0" if not p else ("1" if p.startswith(lang + "/") else "2")
        if code != "00":
            codes[base] = code
    line = "/* editions:begin */ var EDITIONS = %s; /* editions:end */" % json.dumps(codes, separators=(",", ":"))
    cj = ROOT / "assets" / "content.js"
    cj_text = cj.read_text(encoding="utf-8")
    cj_new = re.sub(r"/\* editions:begin \*/.*?/\* editions:end \*/", lambda m: line, cj_text, count=1)
    stale = cj_new != cj_text
    if fix and stale:
        cj.write_text(cj_new, encoding="utf-8")

    if fix:
        print("rewrote %d links in %d pages, editions list %s" % (bad, changed_files, "updated" if stale else "current"))
        return 0
    if stale:
        print("FAIL the editions list in assets/content.js is out of date")
        print("run: python3 tools/localize-links.py --fix")
        return 1
    if bad:
        print("FAIL %d links in %d Korean or Japanese pages lead to another language although that page exists"
              % (bad, changed_files))
        print("run: python3 tools/localize-links.py --fix")
        return 1
    print("OK every internal link on Korean and Japanese pages stays in the page's language when it can")
    return 0


if __name__ == "__main__":
    sys.exit(main("--fix" in sys.argv[1:]))
