#!/usr/bin/env python3
"""Move hand-translated articles from `dir/x.ko.html` to `ko/dir/x.html` (and the same for ja).

The old address keeps a small page that sends the reader to the new one, because GitHub Pages cannot answer 301.
Links across the site and the hreflang and picker targets of every language version are rewritten to the new address.

Usage: python3 tools/move-to-lang-folder.py notes/apdex.html [writing/x.html ...]
Each argument is the English page; its ko and ja versions are the ones that move.
"""
import glob
import html
import json
import os
import posixpath
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import sitefiles  # noqa: E402

SITE = "https://lkhun9311.github.io/"
LANGS = ["ko", "ja"]
LIST_PAGES = {"index.html", "projects/index.html", "writing/index.html", "notes/index.html", "news/index.html"}
ATTR = re.compile(r'\b(href|src)="([^"]*)"')


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


def write(p, text):
    os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(text)


def is_stub(p):
    return os.path.exists(p) and sitefiles.MOVED_MARK in read(p)


def where_now(root_path, lang):
    """Where a site path lives once moves are taken into account, seen from a page in `lang`."""
    moved = sitefiles.moved_target(root_path)
    if moved:
        return moved
    if lang in LANGS and root_path in LIST_PAGES:
        return lang + "/" + root_path
    return root_path


def rewrite_links(text, old_dir, new_dir, lang):
    """Re-aim every relative URL of a page that moves from old_dir to new_dir."""
    def fix(m):
        name, url = m.group(1), m.group(2)
        if url == "" or re.match(r"^(?:[a-z]+:|#|/)", url):
            return m.group(0)
        path, sep, rest = re.match(r"^([^#?]*)([#?]?)(.*)$", url).groups()
        target = posixpath.normpath(posixpath.join(old_dir, path or "."))
        if path.endswith("/") or path in ("", ".") or target == ".":
            target = posixpath.normpath(posixpath.join(target, "index.html"))
        target = where_now(target, lang)
        rel = posixpath.relpath(target, new_dir or ".")
        return '{}="{}{}{}"'.format(name, rel, sep, rest)
    return ATTR.sub(fix, text)


def group_files(en):
    """{lang: current path} for the English page and its translations."""
    d, stem = posixpath.split(en)
    stem = stem[:-5]
    files = {"en": en}
    for lang in LANGS:
        new = "{}/{}/{}.html".format(lang, d, stem)
        old = "{}/{}.{}.html".format(d, stem, lang)
        if os.path.exists(new):
            files[lang] = new
        elif os.path.exists(old) and not is_stub(old):
            files[lang] = old
    return files


def fix_group_meta(files):
    """hreflang, canonical-ish og:url and picker targets for every page in the group."""
    urls = {lang: SITE + p for lang, p in files.items()}
    for lang, p in files.items():
        text = read(p)
        for other, url in urls.items():
            text = re.sub(r'(<link rel="alternate" hreflang="{}" href=")[^"]*(")'.format(other),
                          lambda m: m.group(1) + url + m.group(2), text)
        text = re.sub(r'(<meta property="og:url" content=")[^"]*(")', lambda m: m.group(1) + urls[lang] + m.group(2), text, count=1)
        here = posixpath.dirname(p)
        authored = {o: posixpath.relpath(q, here) for o, q in files.items()}
        text, n = re.subn(r"data-authored='[^']*'", "data-authored='{}'".format(json.dumps(authored, ensure_ascii=False)), text, count=1)
        assert n == 1, p + ": no data-authored"
        write(p, text)


def stub(old, new, lang, title):
    rel = posixpath.relpath(new, posixpath.dirname(old))
    return """<!DOCTYPE html>
<html lang="{lang}">
<head>
  <meta charset="UTF-8" />
  {mark}{new}" />
  <title>{title}</title>
  <link rel="canonical" href="{site}{new}" />
  <script>location.replace("{rel}" + location.hash);</script>
  <meta http-equiv="refresh" content="0; url={rel}" />
</head>
<body>
  <p><a href="{rel}">{title}</a></p>
</body>
</html>
""".format(lang=lang, mark=sitefiles.MOVED_MARK, new=new, title=html.escape(title), site=SITE, rel=rel)


def move(en):
    d, base = posixpath.split(en)
    stem = base[:-5]
    moved = []
    for lang in LANGS:
        old = "{}/{}.{}.html".format(d, stem, lang)
        new = "{}/{}/{}.html".format(lang, d, stem)
        if not os.path.exists(old) or is_stub(old):
            continue
        text = read(old)
        # Write the new page first, so links between pages of this batch already resolve to it.
        write(new, text)
        moved.append((old, new, lang, text))
    for old, new, lang, text in moved:
        text = rewrite_links(text, d, posixpath.dirname(new), lang)
        text = text.replace('<html lang="{}">'.format(lang), '<html lang="{0}" data-lang-url="{0}">'.format(lang), 1)
        assert 'data-lang-url="{}"'.format(lang) in text, new + ": html tag"
        depth = "../" * new.count("/")
        text, n = re.subn(r'window\.CONTENT_BASE = "[^"]*"', 'window.CONTENT_BASE = "{}"'.format(depth), text, count=1)
        write(new, text)
        title = re.search(r"<title>(.*?)</title>", text, re.S).group(1)
        write(old, stub(old, new, lang, html.unescape(title)))
    fix_group_meta(group_files(en))
    return [(o, n) for o, n, _, _ in moved]


def relink_site(pairs):
    """Point links elsewhere on the site at the new addresses instead of the forwarding pages."""
    old_to_new = dict(pairs)
    pages = [p for p in glob.glob("**/*.html", recursive=True)
             if not p.startswith(("tools/", "drafts/", "_preview/", ".superpowers/")) and not is_stub(p)]
    for p in pages:
        text = read(p)
        here = posixpath.dirname(p)

        def fix(m):
            name, url = m.group(1), m.group(2)
            if re.match(r"^(?:[a-z]+:|#|/)", url):
                return m.group(0)
            path, sep, rest = re.match(r"^([^#?]*)([#?]?)(.*)$", url).groups()
            target = posixpath.normpath(posixpath.join(here, path)) if path else None
            if target in old_to_new:
                return '{}="{}{}{}"'.format(name, posixpath.relpath(old_to_new[target], here or "."), sep, rest)
            return m.group(0)
        new_text = ATTR.sub(fix, text)
        if new_text != text:
            write(p, new_text)
    # Cards name pages from the site root.
    js = read("assets/content.js")
    # The notes sidebar builds addresses from LANG_FOLDER, so every moved page goes on that list.
    m = re.search(r"var LANG_FOLDER = (\[.*?\]);", js, re.S)
    assert m, "LANG_FOLDER not found in content.js"
    folder = set(json.loads(m.group(1)))
    folder |= {re.sub(r"\.(ko|ja)\.html$", "", old) for old in old_to_new}
    listed = json.dumps(sorted(folder), ensure_ascii=False)
    js = js[:m.start(1)] + listed + js[m.end(1):]
    for old, new in old_to_new.items():
        js = js.replace('"{}"'.format(old), '"{}"'.format(new))
    write("assets/content.js", js)


def main():
    pairs = []
    for en in sys.argv[1:]:
        assert os.path.exists(en) and not re.search(r"\.(ko|ja)\.html$", en), en
        pairs += move(en)
    relink_site(pairs)
    for o, n in pairs:
        print(o, "->", n)


if __name__ == "__main__":
    main()
