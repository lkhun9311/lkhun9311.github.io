# Translating a post: English first, then Korean and Japanese

Decided by the owner on 2026-12-22.
A post is reviewed in ChatGPT, written in English, then translated into Korean and then Japanese.
The English page `writing/<slug>.html` is the source.
The Korean and Japanese pages are translations of it.

## Steps

1. Ask ChatGPT (web, Sol tier) to review the English draft.
2. Write the English page `writing/<slug>.html`.
3. Ask ChatGPT to translate it into Korean with `prompt-ko.md`.
   Paste the `<article>` HTML, not the whole page.
4. Put the result into the Korean page and run the check below.
5. Ask ChatGPT to translate the English page into Japanese with `prompt-ja.md`.
   Translate from English, not from Korean, so one mistake is not carried into both.
6. Run the checks below, then read both translations against the English page.
7. Update `assets/content.js` (`title_ko`, `title_ja`, `desc_ko`, `desc_ja`).

## Checks

```
python3 tools/check-translation.py <slug>
python3 tools/check-punct.py
python3 tools/check-langs.py
```

`check-translation.py` compares each translation with the English page.
It looks at section, table, figure, code block and footnote counts, numbers written in digits, inline code, link targets and the fixed glossary terms.
It does not judge meaning.
A translation can pass it and still say something else, so a reading against the English page is still required.
`python3 tools/check-translation.py --self-test` breaks a copy on purpose to show that each check can fail.

Posts written before this order (Korean first) were not made this way.
Many of them fail `check-translation.py` because the editions drifted apart.
The checker is for posts made in this order.

## Glossary

`glossary.tsv` has one row per term.

| status | meaning |
|---|---|
| fixed | decided; `check-translation.py` fails on the form in `ko_avoid` or `ja_avoid` |
| observed | the form most posts already use; not enforced |
| decide | the posts disagree and the owner has not decided |

The Korean column follows rule 2 of the title rules in `CLAUDE.md`: a technical loanword is written in English (Node, Cache, Timeout), and a Korean general word stays in Hangul (복구, 요청).
The Japanese column records what the Japanese posts use today.
No written rule for Japanese exists yet.

## Other people's articles

Translating someone else's article and publishing it on this blog needs the author's permission or a license that allows it (for example CC BY).
"Unofficial translation" written on the page does not replace that.
Check figures and code separately.
