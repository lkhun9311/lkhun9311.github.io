# GPUaaS architecture article pipeline

Generates `writing/gpuaas-platform-architecture.html` and its five figures from Python.
`tools/` is listed under `exclude` in `_config.yml`, so none of this is published.

## Files

- `build.py` assembles the English page from `content_en.py` and `f1.py` to `f5.py`.
- `f1.py` to `f5.py` draw drawings A to E of `gpu-platform-control-plane/docs/architecture`.
- `lib.py` and `v9lib.py` hold the icon nodes, frames, badges and connectors of the v9 figure style.
- `source.json` records the repository commit and the blob SHAs of the drawings the figures follow.
- `sync.py` compares that record with the current main branch.
- `shot.py` and `page.py` render a page or one figure to a PNG with headless Chrome.

## Rebuild

```
python3 tools/gpuaas-arch/build.py
```

It reads the page template `writing/tenant-isolation-contract-eks.html` and overwrites the article.
Icons come from the storage checkout (`~/workspace/storage`, override with `GPUAAS_ARCH_STORAGE`) and from `GPUAAS_ARCH_ICONS` for the repository icon folder.
Preview at http://127.0.0.1:26475/writing/gpuaas-platform-architecture.html, then screenshot with `shot.py URL OUT.png WIDTH HEIGHT`.

## Update after the repository changes

```
python3 tools/gpuaas-arch/sync.py
```

It lists the drawings whose blob changed and the other `docs/` files changed since the recorded commit.
A `*` marks a page the article links to.
Only the figures of changed drawings need redrawing, and only the sections that cite changed pages need a text check.
Exit status is 1 on any API failure with the gh error printed, and 10 with `--check` when something changed.
After the update, copy the new commit and blob SHAs into `source.json`.

## Update one figure

1. Open the drawing PNG from `docs/architecture/<name>.png` on main and the matching `fN.py`.
2. Edit the node list and the `sN` connector groups in `fN.py`.
   Step numbers follow reading order, a badge sits on the edge it describes, and `data-s` order is the list order passed to `F.svg`.
3. Edit the matching `*_STEPS` and `*_CAP` in `content_en.py` so each step caption matches a figure step one to one.
4. Rebuild and render.

## Add ko and ja label maps

Each `fN.build` takes `tr`, a function that maps an English label to its translation.
Pass `tr=lambda s: MAP.get(s, s)` with a `MAP` dictionary of the node and frame labels per language, and keep a `content_ko.py` or `content_ja.py` with the same names as `content_en.py`.
Call `lib.reset_shared()` before building a language so the icon sprite is rebuilt, and use a distinct prefix `P` per language page.
`build.py` currently builds English only, so a language build needs a small `build_ko` or `build_ja` that reuses `build_en` with the translated content module.

## Figures added after the first five

`f6.py` draws model release, delegated routing, model download and the Triton declaration.
`f7.py` draws the stream outcome objectives and the trace export counters.
Neither has a repository drawing, so their sources are the pull requests and documents linked in each section.

## Korean and Japanese editions

`langs.py` builds `ko/writing/` and `ja/writing/` from `content_en.py` and the translation memories `tm_ko.json` and `tm_ja.json`.
`python3 tools/gpuaas-arch/langs.py missing ko` lists the strings with no translation yet.
Translate those through ChatGPT, merge them into the memory and run `langs.py build ko`.

## Update flow when the repository changes

1. Run `python3 tools/gpuaas-arch/update.py`.
   It runs `sync.py`, lists every changed file under `docs/` (including `docs/architecture/walkthrough`) and maps each one through `manifest.json` to figures, article sections and project-page slots.
   A mapping with `"guess": true` is inferred and needs a look at the drawing; a changed file with no entry is listed so that one can be added.
2. Redraw only the affected `fN.py` and edit the matching text in `content_en.py`.
   The same run prints the paragraphs and labels that changed since `parahash_cache.json`, so only those go to ChatGPT for translation and review.
   `parahash.py --strict` exits 3 while a figure label is missing from `tm_ko.json` or `tm_ja.json`.
3. Merge the translations into `tm_ko.json` and `tm_ja.json`, then run `update.py --build` (use `--dry-run` to build the figures and write no page).
   `--shots` takes one screenshot per affected section through `shot.py` and needs the preview server and Chrome.
4. Copy the new commit and blob SHAs into `source.json`, and run `update.py --update-cache` to record the hashes.

`update.py` exits non-zero when `sync.py` or any child step fails, and prints the cause on stderr.
`GPUAAS_ARCH_REPO=owner/bad-name python3 tools/gpuaas-arch/update.py` forces a failure to confirm that.
