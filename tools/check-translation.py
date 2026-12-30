#!/usr/bin/env python3
"""Check that the Korean and Japanese editions of one post carry what the English source carries.

    python3 tools/check-translation.py <slug> [<slug> ...]
    python3 tools/check-translation.py --self-test

The English page `writing/<slug>.html` is the source.
The Korean and Japanese pages are translations of it, made after it (see tools/translation/README.md).
A translation that drops a number, a code name, a link or a section is a loss, not a style choice.

For each translation this compares with the source:
  - the count of h2, h3, tables, figures, code blocks and footnotes,
  - every number written in digits,
  - every inline code span,
  - every link target,
  - the glossary terms marked fixed in tools/translation/glossary.tsv.

Exit 1 on any difference, on a missing page and on an empty slug list.
A check that ran on nothing must not look like a pass.
"""
import csv
import io
import os
import re
import sys
import tempfile
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import sitefiles  # old x.ko.html names read the page that moved under ko/ (see tools/sitefiles.py)

sitefiles.install()

GLOSSARY = os.path.join(ROOT, "tools", "translation", "glossary.tsv")
NUM = re.compile(r"(?<![\w.])\d[\d,]*(?:\.\d+)?")


def article(path):
    """The <article> of a page with scripts and styles removed, or None when the page has none."""
    with io.open(path, encoding="utf-8") as fh:
        s = fh.read()
    m = re.search(r"<article\b.*?</article>", s, re.S)
    if not m:
        return None
    return re.sub(r"<(script|style)\b.*?</\1>", " ", m.group(0), flags=re.S)


def text_only(a):
    """Visible text with code and markup removed, for the number and glossary checks."""
    a = re.sub(r"<(pre|code|svg)\b.*?</\1>", " ", a, flags=re.S)
    return re.sub(r"<[^>]+>", " ", a)


def shape(a):
    return {
        "h2": len(re.findall(r"<h2\b", a)),
        "h3": len(re.findall(r"<h3\b", a)),
        "table": len(re.findall(r"<table\b", a)),
        "figure": len(re.findall(r"<figure\b", a)),
        "pre": len(re.findall(r"<pre\b", a)),
        "footnote": len(re.findall(r'<li id="fn-', a)),
    }


def numbers(a):
    """Numbers written in digits, with thousands separators removed."""
    return Counter(n.replace(",", "") for n in NUM.findall(text_only(a)))


def codes(a):
    """Inline code spans outside code blocks.
    Comments inside a code block may be translated, so blocks are only counted in shape()."""
    a = re.sub(r"<pre\b.*?</pre>", " ", a, flags=re.S)
    return Counter(re.sub(r"<[^>]+>", "", c).strip() for c in re.findall(r"<code\b[^>]*>(.*?)</code>", a, re.S))


def links(a):
    """Link targets; links to the other language editions of the site differ by design and are left out."""
    out = Counter()
    for h in re.findall(r'<a\b[^>]*\bhref="([^"]+)"', a):
        if h.startswith("#"):
            continue
        h = re.sub(r"^(\.\./)*(ko/|ja/)", "", h)
        h = re.sub(r"\.(ko|ja)\.html", ".html", h)
        out[h] += 1
    return out


def fixed_terms():
    """(lang, forbidden form, required form) for every glossary row marked fixed."""
    rules = []
    if not os.path.exists(GLOSSARY):
        return rules
    with io.open(GLOSSARY, encoding="utf-8") as fh:
        for row in csv.DictReader(fh, delimiter="\t"):
            if row.get("status") != "fixed":
                continue
            for lang in ("ko", "ja"):
                for bad in filter(None, (row.get(lang + "_avoid") or "").split("|")):
                    rules.append((lang, bad.strip(), row[lang]))
    return rules


def diff(label, src, dst):
    """Lines for items the source has more often than the translation, and the reverse."""
    out = []
    lost = src - dst
    added = dst - src
    if lost:
        out.append("%s missing: %s" % (label, ", ".join(sorted(lost))[:300]))
    if added:
        out.append("%s added: %s" % (label, ", ".join(sorted(added))[:300]))
    return out


def check(slug, root=ROOT):
    """Problems for one slug, as a list of lines; an empty list means the editions agree."""
    # An open source page is given as open-source/<slug> and keeps its editions under ko/ and ja/.
    oss = slug.startswith("open-source/")
    src_rel = slug + ".html" if oss else os.path.join("writing", slug + ".html")
    src_path = os.path.join(root, src_rel)
    if not os.path.exists(src_path):
        return ["source missing: %s" % src_rel]
    src = article(src_path)
    if src is None:
        return ["no <article> in %s" % src_rel]
    problems = []
    rules = fixed_terms()
    for lang in ("ko", "ja"):
        if oss:
            path = os.path.join(root, lang, slug + ".html")
        else:
            path = os.path.join(root, lang, "writing", slug + ".html")
        if not os.path.exists(path) and not sitefiles.moved_target(os.path.relpath(path, root)):
            problems.append("%s: translation missing" % lang)
            continue
        dst = article(path)
        if dst is None:
            problems.append("%s: no <article>" % lang)
            continue
        s1, s2 = shape(src), shape(dst)
        for k in s1:
            if s1[k] != s2[k]:
                problems.append("%s: %s count %d in en, %d here" % (lang, k, s1[k], s2[k]))
        for line in diff("numbers", numbers(src), numbers(dst)):
            problems.append("%s: %s" % (lang, line))
        for line in diff("inline code", codes(src), codes(dst)):
            problems.append("%s: %s" % (lang, line))
        for line in diff("links", links(src), links(dst)):
            problems.append("%s: %s" % (lang, line))
        body = text_only(dst)
        for rule_lang, bad, good in rules:
            if rule_lang == lang and bad in body:
                problems.append("%s: glossary says %s, found %s" % (lang, good, bad))
    return problems


def self_test():
    """Break a copy on purpose and make sure each check reports it."""
    en = ('<article><h2 id="a">A</h2><p>P99 went from 42.6 s to 3,100 ms with '
          '<code>refreshAfterWrite</code>, see <a href="https://example.com/x">x</a>.</p>'
          '<table><tr><td>1</td></tr></table></article>')
    ko_ok = ('<article><h2 id="a">가</h2><p><code>refreshAfterWrite</code>로 P99가 42.6 s에서 3,100 ms로 '
             '줄었습니다. <a href="https://example.com/x">x</a> 참고.</p>'
             '<table><tr><td>1</td></tr></table></article>')
    broken = {
        "numbers": ko_ok.replace("3,100", "3,000"),
        "inline code": ko_ok.replace("refreshAfterWrite", "refresh"),
        "links": ko_ok.replace("example.com/x", "example.com/y"),
        "table count": ko_ok.replace("<table><tr><td>1</td></tr></table>", ""),
        "glossary": ko_ok.replace("줄었습니다.", "줄었습니다. 캐시."),
    }
    failures = []
    with tempfile.TemporaryDirectory() as d:
        for sub in ("writing", "ko/writing", "ja/writing"):
            os.makedirs(os.path.join(d, sub))

        def write(name, body):
            with io.open(os.path.join(d, name), "w", encoding="utf-8") as fh:
                fh.write(body)

        write("writing/t.html", en)
        write("ja/writing/t.html", ko_ok)
        write("ko/writing/t.html", ko_ok)
        if check("t", d):
            failures.append("clean copy reported problems: %s" % check("t", d))
        for name, body in broken.items():
            write("ko/writing/t.html", body)
            if not check("t", d):
                failures.append("%s break was not reported" % name)
        os.remove(os.path.join(d, "ko", "writing", "t.html"))
        if not any("translation missing" in p for p in check("t", d)):
            failures.append("missing translation was not reported")
    if failures:
        print("\n".join("  FAIL " + f for f in failures))
        return 1
    print("self-test OK: a clean copy passes and each of %d breaks fails" % (len(broken) + 1))
    return 0


def main(argv):
    if argv == ["--self-test"]:
        return self_test()
    if not argv:
        print(__doc__)
        print("No slug given: nothing was checked.")
        return 1
    bad = 0
    for slug in argv:
        problems = check(slug)
        if problems:
            bad += 1
            print("FAIL %s" % slug)
            print("\n".join("  " + p for p in problems))
        else:
            print("OK   %s" % slug)
    return 1 if bad else 0


if __name__ == "__main__":
    os.chdir(ROOT)
    sys.exit(main(sys.argv[1:]))
