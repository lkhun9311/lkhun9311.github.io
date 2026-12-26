#!/usr/bin/env python3
"""Compare docs/architecture on the repository main branch with the commit that source.json records.

Prints which drawings changed (blob SHA differs), then every other file under docs/ that changed since that commit.
Only the figures of changed drawings need redrawing or review.
Exit status: 0 when the comparison ran, 1 when the GitHub API failed or returned unusable data.
GPUAAS_ARCH_REPO overrides the repository name from source.json, which is how a failure is forced in a test.
With --check the exit status is 10 when anything under docs/ changed, so a script can branch on it.
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ARCH = 'docs/architecture/'


def fail(msg):
    print('sync.py: ' + msg, file=sys.stderr)
    sys.exit(1)


def gh(path):
    """Return parsed JSON of a GitHub API path; any failure ends the run with the gh error text."""
    try:
        r = subprocess.run(['gh', 'api', path], capture_output=True, text=True, timeout=60)
    except FileNotFoundError:
        fail('the gh CLI is not installed')
    except subprocess.TimeoutExpired:
        fail('gh api timed out for ' + path)
    if r.returncode != 0:
        fail(f'gh api {path} failed with exit {r.returncode}: {r.stderr.strip() or r.stdout.strip()}')
    try:
        return json.loads(r.stdout)
    except ValueError as e:
        fail(f'gh api {path} returned invalid JSON: {e}')


def docs_blobs(repo, ref):
    """Map of path to blob SHA for every file under docs/ at a commit, from the recursive git tree."""
    d = gh(f'repos/{repo}/git/trees/{ref}:docs?recursive=1')
    if d.get('truncated'):
        fail(f'the docs tree at {ref[:9]} is truncated by the API')
    return {'docs/' + x['path']: x['sha'] for x in d.get('tree', []) if x['type'] == 'blob'}


def cited_docs():
    """docs/*.md pages that the article text links to, so changes to them are flagged."""
    out = set()
    with open(os.path.join(HERE, 'content_en.py'), encoding='utf-8') as f:
        for m in re.finditer(r'\{R\}(docs/[A-Za-z0-9_./-]+\.md)', f.read()):
            out.add(m.group(1))
    return out


def main():
    check = '--check' in sys.argv[1:]
    with open(os.path.join(HERE, 'source.json'), encoding='utf-8') as f:
        src = json.load(f)
    repo, base = os.environ.get('GPUAAS_ARCH_REPO', src['repo']), src['commit']
    head = gh(f'repos/{repo}/commits/main').get('sha')
    if not head:
        fail('no commit SHA in the main branch answer')
    print(f'recorded {base[:9]}  main {head[:9]}')
    old, new = docs_blobs(repo, base), docs_blobs(repo, head)
    files = []
    for p in sorted(set(old) | set(new)):
        if old.get(p) != new.get(p):
            files.append({'filename': p, 'status': 'added' if p not in old else 'removed' if p not in new else 'modified'})
    tree = gh(f'repos/{repo}/contents/docs/architecture?ref={head}')
    now = {x['name']: x['sha'] for x in tree}
    changed_drawings = []
    for name, rec in src['drawings'].items():
        for ext in ('svg', 'png'):
            cur = now.get(f'{name}.{ext}')
            if cur is None:
                fail(f'{name}.{ext} is missing on main (renamed or removed?)')
            if cur != rec[ext]:
                changed_drawings.append((name, ext, rec['figure']))
    known = {f'{n}.{e}' for n in src['drawings'] for e in ('svg', 'png')}
    new_drawings = sorted(n for n in now if n not in known and n.endswith(('.svg', '.png')))
    print()
    if changed_drawings:
        print('Drawings changed (redraw or review the figure module):')
        for name, ext, fig in changed_drawings:
            print(f'  {name}.{ext} -> tools/gpuaas-arch/{fig}')
    else:
        print('Drawings changed: none')
    if new_drawings:
        print('Drawings on main that source.json does not track:')
        for n in new_drawings:
            print('  ' + n)
    cited = cited_docs()
    others = [x for x in files if not x['filename'].startswith(ARCH) or not x['filename'].endswith(('.svg', '.png'))]
    print()
    if others:
        print('Other docs files changed since the recorded commit (* is linked from the article):')
        for x in others:
            star = '*' if x['filename'] in cited else ' '
            print(f"  {star} {x['status']:9} {x['filename']}")
    else:
        print('Other docs files changed: none')
    print()
    print(f'After redrawing, set "commit" in source.json to {head} and update the blob SHAs.')
    if check and (files or changed_drawings or new_drawings):
        sys.exit(10)


if __name__ == '__main__':
    main()
