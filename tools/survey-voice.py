#!/usr/bin/env python3
"""Count the patterns that make an article read as machine-written, for every article in every language.

The patterns come from storage/blog/HUMAN-VOICE-KO.md and career/job/_reference/06.
A count is a pointer for a reader, not a verdict: the article still has to be read.

Usage: python3 tools/survey-voice.py [--csv out.csv]
"""
import glob
import html
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sitefiles  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

PATTERNS = {
    "ko": {
        "not_but": r"아니라",
        "summary": r"정리하면|결론부터|마지막으로 한 줄|한 줄로 말하면|요약하면",
        "faceless": r"드러났|나왔습니다|확인됐|확인되었|밝혀졌",
        "connective": r"(?:^|[.\s])(?:또한|이를 통해|나아가|더불어),?\s",
        "boiler_sections": r"예상 독자|무슨 내용인가요|마치며",
    },
    "en": {
        "not_but": r"\bnot (?:a |an |the )?\w+(?: \w+)?, but\b|\bisn't [^.]{0,40}; it's\b|\bnot just\b|\brather than\b",
        "summary": r"\bIn short\b|\bIn summary\b|\bTo sum up\b|\bThe bottom line\b|\bIn a nutshell\b|\bKey takeaway",
        "faceless": r"\bit turned out\b|\bit was found\b|\bwas revealed\b|\bit became clear\b",
        "connective": r"\b(?:Moreover|Furthermore|Additionally|In addition|Notably|Importantly),",
        "boiler_sections": r"\bWho this is for\b|\bWhat this covers\b|\bWrapping up\b|\bConclusion\b",
    },
    "ja": {
        "not_but": r"ではなく",
        "summary": r"まとめると|結論から|要するに|一言で言えば",
        "faceless": r"判明し|明らかにな|分かりました",
        "connective": r"(?:また|さらに|加えて|そのうえ)、",
        "boiler_sections": r"想定読者|この記事の内容|おわりに|まとめ",
    },
}


def lang_of(path):
    if path.startswith(("ko/", "ja/")):
        return path[:2]
    m = re.search(r"\.(ko|ja)\.html$", path)
    return m.group(1) if m else "en"


def article_body(src):
    m = re.search(r"<article\b.*?</article>", src, re.S)
    body = m.group(0) if m else ""
    body = re.sub(r"<pre\b.*?</pre>|<code\b.*?</code>|<table\b.*?</table>|<figure\b.*?</figure>", " ", body, flags=re.S)
    return body


def text_of(fragment):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", fragment))).strip()


def sentences(text, lang):
    if lang == "en":
        return [s for s in re.split(r"(?<=[.!?])\s+", text) if len(s) > 3]
    return [s for s in re.split(r"(?<=[.!?。])\s*", text) if len(s) > 3]


def survey(path):
    lang = lang_of(path)
    src = open(path, encoding="utf-8").read()
    if sitefiles.MOVED_MARK in src:
        return None
    body = article_body(src)
    if not body:
        return None
    text = text_of(body)
    sents = sentences(text, lang)
    n = max(1, len(sents))
    bold = len(re.findall(r"<strong\b", body))
    bullets = re.findall(r"<li\b[^>]*>(.*?)</li>", body, re.S)
    long_bullets = sum(1 for b in bullets if len(sentences(text_of(b), lang)) >= 2)
    middot = text.count("·")
    dash = text.count("—")
    warn = text.count("⚠")
    row = {"path": path, "lang": lang, "sentences": len(sents),
           "bold_per_10": round(10 * bold / n, 1), "long_bullets": long_bullets,
           "middot": middot, "dash": dash, "warn": warn}
    for k, pat in PATTERNS[lang].items():
        row[k] = len(re.findall(pat, text, re.M))
    # One weighted score so the list can be read from the top.
    row["score"] = round(row["bold_per_10"] * 2 + row["not_but"] * 50 / n
                         + row["summary"] * 3 + row["faceless"] + row["connective"]
                         + row["boiler_sections"] * 2 + long_bullets * 0.5
                         + (middot + dash) * 0.3 + warn, 1)
    return row


def main():
    files = sorted(set(glob.glob("writing/*.html") + glob.glob("notes/*.html")
                       + glob.glob("ko/*/*.html") + glob.glob("ja/*/*.html")))
    rows = [r for r in (survey(f) for f in files if not f.endswith(("index.html", "tags.html"))) if r]
    rows.sort(key=lambda r: -r["score"])
    cols = ["score", "lang", "sentences", "bold_per_10", "not_but", "summary", "faceless", "connective",
            "boiler_sections", "long_bullets", "middot", "dash", "warn", "path"]
    if "--csv" in sys.argv:
        out = sys.argv[sys.argv.index("--csv") + 1]
        with open(out, "w", encoding="utf-8") as f:
            f.write(",".join(cols) + "\n")
            for r in rows:
                f.write(",".join(str(r[c]) for c in cols) + "\n")
    print("\t".join(cols))
    for r in rows:
        print("\t".join(str(r[c]) for c in cols))
    print("articles: %d (en %d, ko %d, ja %d)" % (len(rows), *[sum(r["lang"] == l for r in rows) for l in ("en", "ko", "ja")]))


if __name__ == "__main__":
    main()
