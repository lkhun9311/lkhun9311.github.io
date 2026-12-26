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
