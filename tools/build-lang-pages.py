#!/usr/bin/env python3
"""Build the /ko/ and /ja/ copies of pages whose text lives in assets/i18n.js.

The English page stays the one source.
This script copies it into ko/ and ja/, writes the translated strings into the HTML, and fixes the paths.
Run it after editing the English page or the DICT, then run check-cachebust.py --fix.

Usage: python3 tools/build-lang-pages.py [--check]
"""
import html
import json
import posixpath
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://lkhun9311.github.io/"
LANGS = ["ko", "ja"]
LOCALE = {"en": "en_US", "ko": "ko_KR", "ja": "ja_JP"}

# Pages built so far: (English source, folder under the language root).
# The migration goes one step at a time, so this list grows with each step.
PAGES = [
    ("index.html", ""),
    ("open-source/index.html", "open-source/"),
    ("projects/index.html", "projects/"),
    ("writing/index.html", "writing/"),
    ("notes/index.html", "notes/"),
    ("news/index.html", "news/"),
]
BUILT = {name for name, _ in PAGES}


def load_dict():
    js = "const I=require(process.argv[1]);process.stdout.write(JSON.stringify(I.DICT));"
    out = subprocess.run(["node", "-e", js, str(ROOT / "assets/i18n.js")],
                         check=True, capture_output=True, text=True).stdout
    return json.loads(out)


def page_url(lang, folder):
    prefix = "" if lang == "en" else lang + "/"
    return SITE + prefix + folder


def alternates(folder):
    lines = ['  <link rel="canonical" href="{}" />'.format("{canonical}")]
    for lang in ["en"] + LANGS:
        lines.append('  <link rel="alternate" hreflang="{}" href="{}" />'.format(lang, page_url(lang, folder)))
    lines.append('  <link rel="alternate" hreflang="x-default" href="{}" />'.format(page_url("en", folder)))
    return "\n".join(lines)


ALT_START = "  <!-- lang:start -->\n"
ALT_END = "  <!-- lang:end -->\n"


def put_alternates(text, lang, folder):
    """Write the canonical and hreflang block, replacing an earlier one."""
    block = ALT_START + alternates(folder).replace("{canonical}", page_url(lang, folder)) + "\n" + ALT_END
    if ALT_START in text:
        return re.sub(re.escape(ALT_START) + r".*?" + re.escape(ALT_END), lambda m: block, text, flags=re.S)
    return text.replace("  <!-- og:start -->\n", block + "  <!-- og:start -->\n", 1)


def authored_map(lang, folder):
    """Picker targets, relative to the page in `lang`."""
    root = ("" if lang == "en" else "../") + "../" * folder.count("/")
    m = {}
    for other in ["en"] + LANGS:
        m[other] = "./" if other == lang else (root + ("" if other == "en" else other + "/") + folder) or "./"
    return json.dumps(m, ensure_ascii=False)


def set_authored(text, lang, folder):
    text = re.sub(r" data-authored='[^']*'", "", text, count=1)
    return text.replace('<select id="langPicker"',
                        "<select id=\"langPicker\" data-authored='{}'".format(authored_map(lang, folder)), 1)


ATTR = re.compile(r'\b(href|src)="([^"]*)"')


def shift_paths(text, folder):
    """Fix relative URLs for a copy that sits one folder deeper.

    A link to a page that also exists in this language stays as written, so the reader stays in the language.
    Every other relative URL gains one ../ and keeps pointing at the shared file.
    """
    def fix(m):
        name, url = m.group(1), m.group(2)
        if url == "" or re.match(r"^(?:[a-z]+:|#|/)", url):
            return m.group(0)
        path = url.split("#")[0].split("?")[0]
        target = posixpath.normpath(posixpath.join(folder, path or "index.html"))
        if path.endswith("/") or path in ("", "."):
            target = posixpath.join(target, "index.html")
        if target in BUILT:
            return m.group(0)
        return '{}="../{}"'.format(name, url[2:] if url.startswith("./") else url)
    return ATTR.sub(fix, text)


def bake(text, table):
    """Write the DICT strings into the HTML, so the page reads right before any script runs."""
    text = re.sub(r'(<(\w+)[^>]*\bdata-i18n="([^"]+)"[^>]*>)(?:.*?)(</\2>)',
                  lambda m: (m.group(1) + html.escape(table[m.group(3)], quote=False) + m.group(4))
                  if m.group(3) in table else m.group(0), text, flags=re.S)

    def attr_el(m):
        tag = m.group(0)
        for spec in m.group(1).split(";"):
            if ":" not in spec:
                continue
            name, key = [s.strip() for s in spec.split(":", 1)]
            if key in table:
                tag = re.sub(r'\b{}="[^"]*"'.format(re.escape(name)),
                             '{}="{}"'.format(name, html.escape(table[key])), tag, count=1)
        return tag
    return re.sub(r'<[^>]*\bdata-i18n-attr="([^"]+)"[^>]*>', attr_el, text)


def build(src, folder, table, lang):
    text = src
    text = text.replace('<html lang="en" data-i18n-full="ko ja">',
                        '<html lang="{0}" data-lang-url="{0}">'.format(lang), 1)
    assert 'data-lang-url="{}"'.format(lang) in text, "html tag not found"
    text = shift_paths(text, folder)
    text = bake(text, table)
    # Cards build their links from CONTENT_BASE, which is one folder deeper here.
    if "window.CONTENT_BASE" in text:
        text = re.sub(r'window\.CONTENT_BASE = "([^"]*)"', lambda m: 'window.CONTENT_BASE = "../{}"'.format(m.group(1)), text, count=1)
    else:
        text = re.sub(r'(  <script src="\.\./assets/content\.js)',
                      lambda m: '  <script>window.CONTENT_BASE = "../";</script>\n' + m.group(1), text, count=1)
    assert "window.CONTENT_BASE" in text, "content.js tag not found"
    text = text.replace('content="{}"'.format(page_url("en", folder)), 'content="{}"'.format(page_url(lang, folder)))
    text = text.replace('content="en_US"', 'content="{}"'.format(LOCALE[lang]))
    text = put_alternates(text, lang, folder)
    text = set_authored(text, lang, folder)
    note = "<!-- Built by tools/build-lang-pages.py from /{}index.html. Edit that page or assets/i18n.js, then rebuild. -->\n".format(folder)
    return text.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + note, 1)


def main():
    check = "--check" in sys.argv
    table = load_dict()
    stale = []
    for name, folder in PAGES:
        src_path = ROOT / name
        src = src_path.read_text()
        english = set_authored(put_alternates(src, "en", folder), "en", folder)
        outputs = {src_path: english}
        for lang in LANGS:
            outputs[ROOT / lang / folder / "index.html"] = build(english, folder, table[lang], lang)
        for path, text in outputs.items():
            old = path.read_text() if path.exists() else None
            if old != text:
                stale.append(str(path.relative_to(ROOT)))
                if not check:
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_text(text)
    if check and stale:
        print("stale, run tools/build-lang-pages.py:", *stale)
        sys.exit(1)
    print("built" if stale else "up to date", *stale)


if __name__ == "__main__":
    main()
