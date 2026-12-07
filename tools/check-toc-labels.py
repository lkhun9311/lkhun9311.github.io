#!/usr/bin/env python3
"""단계 목차(toc-tree)의 라벨 규칙을 검사한다.

좁은 레일에 적는 라벨 규칙이다(사용자 지시, 2026-12-07).
  1) 단계 라벨은 정해진 단계 이름 7개 가운데 하나다.
  2) 세부 라벨은 표시 폭 15 이하다.
     한국어 1자를 1, 로마자와 숫자를 0.6, 공백을 0.3 으로 센다.
  3) 세부 라벨에는 전후 화살표(→)와 「~습니다」를 쓰지 않는다.
     전후 값은 본문 제목에만 둔다.
  4) 모든 링크는 본문 제목 전체를 title 속성에 둔다.
     title 과 본문 제목이 같은지는 check-langs.py 가 본다.
"""
import glob
import re
import sys

STAGES = {"현상", "측정", "분석", "원인 가설", "개선", "결과", "남은 문제와 한계"}
LIMIT = 15.0


def width(text):
    total = 0.0
    for ch in text:
        if ord(ch) > 0x3000:
            total += 1.0
        elif ch == " ":
            total += 0.3
        else:
            total += 0.6
    return total


def check(path, s):
    bad = []
    start = s.find('<ul class="toc-tree">')
    if start < 0:
        return bad
    end = s.find("</nav>", start)
    toc = s[start:end]
    # 단계 항목은 바깥 ul 의 li 에 바로 붙은 링크다.
    # 세부 항목은 안쪽 ul 에 있다.
    depth = 0
    for m in re.finditer(r'<ul[^>]*>|</ul>|<a href="#([^"]+)"( title="[^"]*")?>([^<]*)</a>', toc):
        tok = m.group(0)
        if tok.startswith("<ul"):
            depth += 1
            continue
        if tok == "</ul>":
            depth -= 1
            continue
        anchor, title, label = m.group(1), m.group(2), m.group(3).strip()
        if not title:
            bad.append("%s: #%s 링크에 본문 제목(title)이 없다" % (path, anchor))
        if depth == 1:
            if label not in STAGES:
                bad.append("%s: 단계 라벨 %r 은 정해진 단계 이름이 아니다" % (path, label))
            continue
        if width(label) > LIMIT:
            bad.append("%s: 세부 라벨 %r 표시 폭 %.1f > %.0f" % (path, label, width(label), LIMIT))
        if "→" in label:
            bad.append("%s: 세부 라벨 %r 에 전후 화살표가 있다" % (path, label))
        if label.endswith("습니다") or label.endswith("니다"):
            bad.append("%s: 세부 라벨 %r 이 문장으로 끝난다" % (path, label))
    return bad


def main():
    files = sorted(glob.glob("writing/*.html") + glob.glob("ko/writing/*.html") + glob.glob("ja/writing/*.html"))
    bad = []
    n = 0
    for path in files:
        s = open(path, encoding="utf-8").read()
        if 'class="toc-tree"' not in s:
            continue
        n += 1
        bad += check(path, s)
    for line in bad:
        print("  - " + line)
    if bad:
        print("결과: 실패 — %d건 (단계 목차 %d쪽)" % (len(bad), n))
        return 1
    print("통과 — 단계 목차 %d쪽" % n)
    return 0


if __name__ == "__main__":
    sys.exit(main())
