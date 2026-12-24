"""Let the article checkers keep reading `x.ko.html` after the page moved to `ko/.../x.html`.

The checkers find translations by name: `glob("notes/*.ko.html")`, baselines keyed by that name, and so on.
When a page moves under /ko/ or /ja/, its old name stays as a small page that sends the reader on.
Without this module every checker would read that small page, find nothing wrong, and pass in silence.

`install()` makes `open()` on an old name read the moved page instead.
So a checker sees the same files under the same names as before the move, and its output can be compared line for line.
Only reads are redirected; writing to an old name still writes that file.

The old pages were deleted on 2026-12-24 (user request), so the old names exist only here.
`install()` also makes `glob.glob`, `glob.iglob`, `os.path.exists`, `os.path.isfile` and `os.listdir` list and find them.
Without that a checker that globs `writing/*.ko.html` would find no page and pass in silence.
"""
import builtins
import fnmatch
import glob as _globmod
import io
import os
import re

MOVED_MARK = '<meta name="moved-to" content="'
_LEGACY = re.compile(r"^(?:\./)?(?P<dir>[^/]+)/(?P<stem>[^/]+)\.(?P<lang>ko|ja)\.html$")


def moved_target(path):
    """The page an old name moved to, or None when it did not move.

    Two kinds of move exist.
    An old `dir/x.ko.html` moved to `ko/dir/x.html` by name.
    An open source case study moved from `writing/` to `open-source/`, and its old page names the new one in MOVED_MARK.
    """
    m = _LEGACY.match(str(path).replace(os.sep, "/"))
    if not m:
        return _marked_target(path)
    new = "{}/{}/{}.html".format(m.group("lang"), m.group("dir"), m.group("stem"))
    return new if _real_exists(new) else None


def _marked_target(path):
    """The page a small redirect page names in MOVED_MARK, or None."""
    p = os.fspath(path)
    if not p.endswith(".html") or not _real_isfile(p):
        return None
    with _real_open(p, encoding="utf-8") as fh:
        head = fh.read(600)
    i = head.find(MOVED_MARK)
    if i < 0:
        return None
    target = head[i + len(MOVED_MARK):].split('"', 1)[0]
    return target if _real_exists(target) else None


def legacy_name(path):
    """`ko/notes/x.html` written the old way, `notes/x.ko.html`; any other path is returned as it is."""
    m = re.match(r"^(?:\./)?(ko|ja)/([^/]+)/([^/]+)\.html$", str(path).replace(os.sep, "/"))
    if not m or m.group(3) == "index":
        return path
    return "{}/{}.{}.html".format(m.group(2), m.group(3), m.group(1))


_real_open = builtins.open
_real_iglob = _globmod.iglob


def _real_glob(*args, **kwargs):
    # glob.glob calls the module's iglob, which install() replaces, so the real list comes from the saved iglob.
    return list(_real_iglob(*args, **kwargs))


_real_exists = os.path.exists
_real_isfile = os.path.isfile
_real_listdir = os.listdir
_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def legacy_names():
    """Every old name `dir/x.ko.html` whose page now lives at `ko/dir/x.html`, relative to the site root."""
    out = []
    for lang in ("ko", "ja"):
        for p in _real_glob(os.path.join(_ROOT, lang, "*", "*.html")):
            rel = os.path.relpath(p, _ROOT).replace(os.sep, "/")
            name = legacy_name(rel)
            if name != rel and not _real_exists(os.path.join(_ROOT, name)):
                out.append(name)
    return sorted(out)


def _rel(path):
    """`path` relative to the site root with forward slashes, or None when it is outside the site."""
    a = os.path.abspath(os.fspath(path))
    if a != _ROOT and not a.startswith(_ROOT + os.sep):
        return None
    return os.path.relpath(a, _ROOT).replace(os.sep, "/")


def _glob(pattern, *args, **kwargs):
    found = _real_glob(pattern, *args, **kwargs)
    pat = os.fspath(pattern)
    root_dir = kwargs.get("root_dir")
    base = os.path.abspath(os.fspath(root_dir)) if root_dir else os.getcwd()
    absolute = os.path.isabs(pat)
    full = pat if absolute else os.path.join(base, pat)
    rel_pat = _rel(full)
    if rel_pat is None:
        return found
    extra = []
    for name in legacy_names():
        if fnmatch.fnmatchcase(name, rel_pat) or (rel_pat.startswith("**/") and fnmatch.fnmatchcase(name, rel_pat[3:])):
            target = os.path.join(_ROOT, name)
            if absolute:
                extra.append(target)
            else:
                extra.append(os.path.relpath(target, base))
    seen = set(found)
    return sorted(found + [e for e in extra if e not in seen])


def _iglob(pattern, *args, **kwargs):
    return iter(_glob(pattern, *args, **kwargs))


def _legacy_exists(path):
    try:
        return moved_target(os.fspath(path)) is not None
    except (TypeError, ValueError):
        return False


def _exists(path):
    return _real_exists(path) or _legacy_exists(path)


def _isfile(path):
    return _real_isfile(path) or _legacy_exists(path)


def _listdir(path="."):
    names = _real_listdir(path)
    rel = _rel(path)
    if rel is None:
        return names
    prefix = "" if rel == "." else rel + "/"
    have = set(names)
    for name in legacy_names():
        if name.startswith(prefix) and "/" not in name[len(prefix):] and name[len(prefix):] not in have:
            names.append(name[len(prefix):])
    return names


def _open(file, mode="r", *args, **kwargs):
    if isinstance(file, (str, os.PathLike)) and not any(c in mode for c in "wax+"):
        target = moved_target(os.fspath(file))
        if target:
            file = target
    return _real_open(file, mode, *args, **kwargs)


def install():
    builtins.open = _open
    io.open = _open
    _globmod.glob = _glob
    _globmod.iglob = _iglob
    os.path.exists = _exists
    os.path.isfile = _isfile
    os.listdir = _listdir
