#!/usr/bin/env python3
"""단계 목차(toc-tree)의 라벨 규칙을 검사한다.

좁은 레일에 적는 라벨 규칙이다(사용자 지시, 2026-12-07).
  1) 이름만 읽어도 무엇을 다루는 절인지 알 수 있어야 한다.
     「분석」, 「결과」, 「한계」처럼 대상이 빠진 이름은 실패다.
     단계 이름 7개만 쓰던 제한은 없앴다(사용자 결정, 2027-01-02).
     「개요」, 「마치며」, 「정리」처럼 글의 처음과 끝을 가리키는 이름은 허용한다.
     이 규칙은 목차가 있는 모든 쪽에 적용하고 나머지 규칙은 writing 에만 적용한다.
  2) 세부 라벨은 표시 폭 15 이하다.
     한국어 1자를 1, 로마자와 숫자를 0.6, 공백을 0.3 으로 센다.
  3) 세부 라벨에는 전후 화살표(→)와 「~습니다」를 쓰지 않는다.
     전후 값은 본문 제목에만 둔다.
  4) 모든 링크는 본문 제목 전체를 title 속성에 둔다.
     title 과 본문 제목이 같은지는 check-langs.py 가 본다.
"""
import glob
import html
import re
import sys

# 대상이 빠져 내용을 알 수 없는 이름이다.
# 이름 전체가 이 낱말과 같을 때만 실패로 본다.
EMPTY = set("""
분석|숫자|수치|현상|증상|측정|개선|결과|실험|원인|원인 가설|가설|문제|문제 상황|해결|해결 방안|배경
검증|확인|한계|남은 문제|남은 문제와 한계|구성|설정|환경|재현|비교|수정|변경|변경 사항|설명|내용|방법|과정|이유|대안|기타
analysis|numbers|symptom|symptoms|measurement|measurements|improvement|improvements|result|results
experiment|experiments|cause|causes|hypothesis|problem|problems|solution|solutions|background|verification|validation
check|checks|limit|limits|limitation|limitations|setup|environment|reproduction|comparison|fix|change|changes
what changed|details|method|process|reason|reasons|alternatives|controls|other|misc
分析|数字|数値|現象|症状|測定|計測|改善|結果|実験|原因|原因の仮説|仮説|問題|解決|解決策|背景
検証|確認|限界|残る問題|残る問題と限界|構成|設定|環境|再現|比較|修正|変更|変更点|変更内容|説明|内容|方法|過程|理由|代替案|その他
""".strip().replace("\n", "|").split("|"))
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


def is_empty(label):
    """번호와 끝의 콜론을 떼고 이름 전체가 빈 이름인지 본다."""
    name = re.sub(r"^[0-9]+[.)]\s*", "", html.unescape(label).strip())
    return name.rstrip(":： ").lower() in EMPTY


def check(path, s):
    bad = []
    in_writing = "writing/" in path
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
        if is_empty(label):
            bad.append("%s: 이름 %r 만으로는 무엇을 다루는지 알 수 없다" % (path, label))
        if not in_writing:
            continue
        if not title:
            bad.append("%s: #%s 링크에 본문 제목(title)이 없다" % (path, anchor))
        if depth == 1:
            continue
        if width(label) > LIMIT:
            bad.append("%s: 세부 라벨 %r 표시 폭 %.1f > %.0f" % (path, label, width(label), LIMIT))
        if "→" in label:
            bad.append("%s: 세부 라벨 %r 에 전후 화살표가 있다" % (path, label))
        if label.endswith("습니다") or label.endswith("니다"):
            bad.append("%s: 세부 라벨 %r 이 문장으로 끝난다" % (path, label))
    return bad


def main():
    files = sorted(glob.glob("**/*.html", recursive=True))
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
    if n == 0:
        print("결과: 실패 — 단계 목차가 있는 쪽을 하나도 찾지 못했다")
        return 1
    if bad:
        print("결과: 실패 — %d건 (단계 목차 %d쪽)" % (len(bad), n))
        return 1
    print("통과 — 단계 목차 %d쪽" % n)
    return 0


if __name__ == "__main__":
    sys.exit(main())
