#!/usr/bin/env python3
"""One command for the update flow after the repository changes.

    python3 tools/gpuaas-arch/update.py [--build] [--dry-run] [--shots] [--update-cache]

1. Runs sync.py, so its report is printed as it is.
2. Lists every file under docs/ that changed since the commit in source.json, including docs/architecture/walkthrough.
3. Maps each file through manifest.json to figures, article sections and project-page slots (guesses are marked).
4. Runs parahash.py to list the paragraphs and labels that changed since the cache.
5. With --build, rebuilds the affected figures and then the pages (--dry-run builds the figures and writes no page).
6. With --shots, screenshots the affected sections with shot.py (needs the preview server and Chrome).
Exit status: sync.py's status when it fails, 1 on any other failure, 0 otherwise.
"""
import fnmatch
import json
import os
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
PY = sys.executable
SLUG = 'gpuaas-platform-architecture'
PREVIEW = 'http://127.0.0.1:26475/'
FIGMOD = {f'f{i}': f'f{i}' for i in range(1, 8)}


def die(msg, code=1):
    print('update.py: ' + msg, file=sys.stderr)
    sys.exit(code)


def run(cmd, what):
    """Run a child process with its output shown; any non-zero exit ends the run with that exit code."""
    print(f'\n$ {" ".join(os.path.basename(c) if c == PY else c for c in cmd)}', flush=True)
    r = subprocess.run(cmd, cwd=HERE)
    if r.returncode != 0:
        die(f'{what} failed with exit {r.returncode}', r.returncode)


def changed_files():
    """Added, removed and modified files under docs/ between the recorded commit and main."""
    import sync
    with open(os.path.join(HERE, 'source.json'), encoding='utf-8') as f:
        src = json.load(f)
    repo = os.environ.get('GPUAAS_ARCH_REPO', src['repo'])
    head = sync.gh(f'repos/{repo}/commits/main').get('sha')
    if not head:
        die('no commit SHA in the main branch answer')
    old, new = sync.docs_blobs(repo, src['commit']), sync.docs_blobs(repo, head)
    return [(p, 'added' if p not in old else 'removed' if p not in new else 'modified')
            for p in sorted(set(old) | set(new)) if old.get(p) != new.get(p)]


def main():
    args = sys.argv[1:]
    for a in args:
        if a not in ('--build', '--dry-run', '--shots', '--update-cache'):
            die('unknown option ' + a)
    run([PY, os.path.join(HERE, 'sync.py')], 'sync.py')
    files = changed_files()
    with open(os.path.join(HERE, 'manifest.json'), encoding='utf-8') as f:
        man = json.load(f)
    figs, secs, unmapped = set(), set(), []
    print(f'\nChanged files under docs/: {len(files)}')
    for path, status in files:
        hits = [e for e in man['entries'] if fnmatch.fnmatch(path, e['match'])]
        if not hits:
            unmapped.append(path)
            continue
        for e in hits:
            g = ' (guess)' if e['guess'] else ''
            print(f'  {status:8} {path}{g}')
            print(f'           figures {", ".join(e["figures"])}  sections {", ".join("#" + s for s in e["sections"])}')
            for sl in e['slots']:
                print(f'           slot {sl["page"]}: {sl["slot"]}')
            figs.update(e['figures'])
            secs.update(e['sections'])
    if unmapped:
        print(f'\nChanged files with no manifest entry ({len(unmapped)}; add one if the article or project page depends on it):')
        for p in unmapped:
            print('  ' + p)
    print(f'\nAffected figures: {", ".join(sorted(figs)) or "none"}')
    print(f'Affected sections: {", ".join("#" + s for s in sorted(secs)) or "none"}')
    cmd = [PY, os.path.join(HERE, 'parahash.py')] + (['--update'] if '--update-cache' in args else [])
    run(cmd, 'parahash.py')
    if '--build' in args:
        print('\nRebuilding affected figures')
        import lib
        import build
        meta = {m.__name__: (m, p, ti, de) for m, p, ti, de in build.FIGMETA}
        lib.reset_shared()
        for fid in sorted(figs):
            m, p, ti, de = meta[FIGMOD[fid]]
            m.build(title=ti, desc=de, P=p)
            print(f'  {fid}: built')
        if '--dry-run' in args:
            print('dry run: no page written')
        else:
            run([PY, os.path.join(HERE, 'build.py')], 'build.py')
            for lang in ('ko', 'ja'):
                run([PY, os.path.join(HERE, 'langs.py'), 'build', lang], f'langs.py build {lang}')
    if '--shots' in args:
        out = os.path.join(tempfile.gettempdir(), 'gpuaas-arch-shots')
        os.makedirs(out, exist_ok=True)
        for s in sorted(secs):
            png = os.path.join(out, f'{s}.png')
            run([PY, os.path.join(HERE, 'shot.py'), f'{PREVIEW}writing/{SLUG}.html#{s}', png, '1400', '1000'], f'shot of #{s}')
            print('  wrote ' + png)


if __name__ == '__main__':
    main()
