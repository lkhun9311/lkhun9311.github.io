#!/usr/bin/env python3
"""Make the English or Japanese page of an article that so far exists in one language.

The new page copies the source page's head, header, footer and scripts, takes a translated body,
and switches every per-language string around it (html lang, og:locale, hreflang, picker, labels, date).
Run tools/move-to-lang-folder.py on the English page afterwards to put ko and ja under their folders.

Usage: python3 tools/make-variant.py SOURCE.ko.html LANG BODY.html "DESCRIPTION"
BODY holds everything from <nav class="article-toc"> to </article>.
"""
import json
import re
import sys

SITE = "https://lkhun9311.github.io/"
LOCALE = {"en": "en_US", "ko": "ko_KR", "ja": "ja_JP"}
NAMES = {"en": "English", "ko": "한국어", "ja": "日本語"}
SOURCE_TAG = {
    "회사 업무": {"en": "Company work", "ja": "会社の仕事"},
    "개인 프로젝트": {"en": "Personal project", "ja": "個人プロジェクト"},
}
PROJECT_TAG = {"백엔드": {"en": "Backend", "ja": "バックエンド"}}
BACK = {"en": "Back", "ko": "Back", "ja": "Back"}


def date_label(ko_label, lang):
    m = re.match(r"(\d{4})년 (\d{1,2})월", ko_label)
    if not m:
        raise SystemExit("unknown date label: " + ko_label)
    y, mo = int(m.group(1)), int(m.group(2))
    if lang == "en":
        return ["January", "February", "March", "April", "May", "June", "July", "August",
                "September", "October", "November", "December"][mo - 1] + " %d" % y
    if lang == "ja":
        return "%d年 %02d月" % (y, mo)
    return ko_label


def page_name(src, lang):
    base = re.sub(r"\.(ko|ja)\.html$|\.html$", "", src)
    return base + (".html" if lang == "en" else ".%s.html" % lang)


def make(src, lang, body, desc):
    t = open(src, encoding="utf-8").read()
    names = {l: page_name(src, l) for l in ("en", "ko", "ja")}
    t = re.sub(r'<html lang="[a-z]+"', '<html lang="%s"' % lang, t, count=1)

    # hreflang: the full set, every time.
    t = re.sub(r'  <link rel="alternate" hreflang="[^"]+" href="[^"]*" />\n', "", t)
    block = "".join('  <link rel="alternate" hreflang="%s" href="%s%s" />\n' % (l, SITE, names[l]) for l in ("en", "ko", "ja"))
    block += '  <link rel="alternate" hreflang="x-default" href="%s%s" />\n' % (SITE, names["en"])
    t = t.replace("  <!-- og:start -->", block + "  <!-- og:start -->", 1)

    # og:locale and its alternates.
    t = re.sub(r'<meta property="og:locale:alternate" content="[^"]*" />\s*', "", t)
    alts = "".join('<meta property="og:locale:alternate" content="%s" />' % LOCALE[l] for l in ("en", "ko", "ja") if l != lang)
    t = re.sub(r'<meta property="og:locale" content="[^"]*" />',
               '<meta property="og:locale" content="%s" />%s' % (LOCALE[lang], alts), t, count=1)
    t = re.sub(r'(og:url" content=")[^"]*', lambda m: m.group(1) + SITE + names[lang], t, count=1)
    for k in ("og:description", "twitter:description"):
        t = re.sub(r'(%s" content=")[^"]*' % k, lambda m: m.group(1) + desc, t, count=1)
    t = re.sub(r'(name="description" content=")[^"]*', lambda m: m.group(1) + desc, t, count=1)

    # The picker: this page's language first, every version listed.
    here = {l: names[l].split("/")[-1] for l in names}
    t = re.sub(r" data-authored='[^']*'", "", t, count=1)
    t = t.replace('<select id="langPicker"', "<select id=\"langPicker\" data-authored='%s'" % json.dumps(here, separators=(",", ":")), 1)
    order = [lang] + [l for l in ("en", "ko", "ja") if l != lang]
    opts = "".join('<option value="%s"%s>%s</option>' % (l, " selected" if l == lang else "", NAMES[l]) for l in order)
    t, n = re.subn(r'(<select id="langPicker"[^>]*>\s*)(?:<option value="(?:en|ko|ja)"[^>]*>[^<]*</option>\s*)+', lambda m: m.group(1) + opts, t, count=1)
    assert n == 1, "picker options"

    if lang != "ko":
        for ko, tr in SOURCE_TAG.items():
            t = t.replace('notranslate">%s</span>' % ko, 'notranslate">%s</span>' % tr[lang])
        for ko, tr in PROJECT_TAG.items():
            t = re.sub(r'(class="project-tag notranslate"[^>]*>#[^<]*?)%s' % ko, lambda m: m.group(1) + tr[lang], t)
    t = re.sub(r"(</svg>)(Back|목록|List|一覧)(</a>)", lambda m: m.group(1) + BACK[lang] + m.group(3), t, count=1)
    t = re.sub(r'(<p class="article-date">)([^<]*)', lambda m: m.group(1) + date_label(m.group(2), lang), t, count=1)

    s = t.index('    <nav class="article-toc"')
    e = t.index("</article>", s) + len("</article>")
    t = t[:s] + body.strip("\n").rstrip() + t[e:]
    out = names[lang]
    open(out, "w", encoding="utf-8").write(t)
    return out


if __name__ == "__main__":
    src, lang, body_file, desc = sys.argv[1:5]
    print(make(src, lang, open(body_file, encoding="utf-8").read(), desc))
