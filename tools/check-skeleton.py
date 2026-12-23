# -*- coding: utf-8 -*-
"""규약 3·7 — 발행 글에는 도입부와 「마치며」가 있어야 한다.

2026-12-23 사용자 지시(「Who this is for 제거」)로 「예상 독자」 절은 요구하지 않고, 있으면 실패다.

이 뼈대가 없으면 독자가 **무엇에 관한 글인지 모른 채** 본문으로 들어간다. 실제로 2026-09-11 에
사용자 지적이 「제목도 내용도 문맥이 안 잡힌다」였고, 그때 6 편에 이 절들이 통째로 없었다.

세 언어를 같이 본다. 절 이름은 언어마다 다르므로 **id** 로 본다 — 본문 글자는 손질하면서 바뀌지만
id 는 링크가 걸려 있어 안 바뀐다.
"""
import glob
import os
import io
import re
import sys
import sitefiles  # old x.ko.html names read the page that moved under ko/ (see tools/sitefiles.py)
sitefiles.install()

# ⚠️ 같은 절의 id 가 언어판·발행 시기마다 다르다(`what-is-in-here` · `どんな内容` · `Closing`).
# id 를 통일하면 이미 걸린 링크가 깨지므로, **검사기가 별명을 안다.**
WANT = {
    "ko": (("예상-독자",),
           ("무슨-내용", "어떤-화면", "어떤-서비스", "무슨-내용인가요"),
           ("마치며",)),
    "en": (("who-this-is-for",),
           ("what-this-is-about", "what-is-in-here", "what-this-is", "which-screen"),
           ("wrapping-up", "closing", "Closing")),
    "ja": (("想定読者",),
           ("この記事の内容", "どんな内容", "どの画面", "何の話", "内容"),
           ("おわりに",)),
}


def lang_of(path):
    if path.endswith(".ko.html"):
        return "ko"
    if path.endswith(".ja.html"):
        return "ja"
    return "en"


def main():
    fails = []
    n = 0
    for f in sorted(glob.glob("writing/*.html")):
        if f.endswith("index.html"):
            continue
        s = io.open(f, encoding="utf-8").read()
        m = re.search(r"<article\b.*?</article>", s, re.S)
        if not m:
            continue
        art = m.group(0)
        if art.count("<h2") < 4:          # 토막 글은 대상이 아니다
            continue
        n += 1
        ids = set(re.findall(r'<h2 id="([^"]+)"', art))
        auds, whats, wraps = WANT[lang_of(f)]
        missing = []
        if set(auds) & ids:
            missing.append("예상 독자 절이 남아 있음(2026-12-23 제거 결정)")
        # 규약 29(2026-09-12): 「무슨 내용인가요?」 절을 꼭 두지 않아도 된다.
        # **도입부 산문이 그 일을 하면** 된다 — 23편이 같은 절 제목으로 시작하면 뼈대가 아니라 틀이다.
        # 첫 <h2> 앞에 문단이 셋 이상이면 도입부가 맥락을 준 것으로 본다.
        lead = art[:art.find("<h2")] if "<h2" in art else ""
        if not (set(whats) & ids) and lead.count("<p>") < 3:
            missing.append(whats[0] + " (또는 도입부 문단 3개)")
        if not (set(wraps) & ids) or "wrapup" not in art:
            missing.append(wraps[0])
        if missing:
            fails.append("%s: 뼈대 없음 — %s" % (f, " · ".join(missing)))
    print("본문 있는 글 %d 편 검사" % n)
    fails += check_openings()

    if fails:
        print("결과: %d 건 실패" % len(fails))
        for x in fails:
            print("  -", x)
        return 1
    print("결과: OK")
    return 0


# ── 2026-09-12: 도입부는 장면으로 연다 ─────────────────────────────────────────
# 두 가지를 더 본다. 셋 다 세 언어에 같이 적용한다.
#   1) 「무슨 내용인가요?」/「What this is about」/「どんな内容」 절 — **결론을 미리 뱉는 스포일러다.**
#      23편에서 걷어냈다. 도입부 산문이 그 일을 하고, 유보는 「한계」 절이 받는다.
#   2) 「범위.」/「Scope.」/「範囲.」 로 시작하는 도입 — 면책부터 읽히면 장면이 안 선다.
#
# ⚠️ 이 목록은 id 를 **정확히 일치**로만 본다. 그래서 같은 절이 이름만 달라지면 그대로 통과했다.
# 2026-09-18 실측: 한국어 id(`무슨-내용인가요`)가 목록에 아예 없어 한국어판은 어떤 이름이든 통과했고,
# 영어 `what-this-is` 와 일본어 `内容` 는 목록의 `what-this-is-about`·`どんな内容` 을 한 글자 차이로
# 비껴가 있었다. 그 상태로 세 편 × 세 언어 9개가 남아 있었고, 새 글만 걸렸다.
# 규약이 세 언어에 같이 적용된다면 검사도 세 언어를 같이 봐야 한다 — 그래서 넷을 더 넣고 9개를 정리했다.
def check_openings():
    import glob as _g, os
    bad = []
    SPOIL = ("what-is-in-here", "what-this-is-about", "what-this-is",
             "どんな内容", "この記事の内容", "何の話", "内容",
             "무슨-내용", "무슨-내용인가요")
    for p in sorted(_g.glob("writing/*.html")):
        if os.path.basename(p) == "index.html":
            continue
        s = io.open(p, encoding="utf-8").read()
        m = re.search(r"<article.*?</article>", s, re.S)
        if not m:
            continue
        a = m.group(0)
        for sp in SPOIL:
            if 'id="%s"' % sp in a:
                bad.append("%s: 스포일러 절 「%s」" % (os.path.basename(p), sp))
        lead = re.sub(r"<[^>]+>", "", a[:a.find("<h2")]).strip()
        if lead.startswith(("Scope", "범위", "範囲")):
            bad.append("%s: 도입이 면책으로 시작 「%s…」" % (os.path.basename(p), lead[:14]))
    return bad


if __name__ == "__main__":
    sys.exit(main())
