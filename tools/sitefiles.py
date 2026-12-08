"""Let the article checkers keep reading `x.ko.html` after the page moved to `ko/.../x.html`.

The checkers find translations by name: `glob("notes/*.ko.html")`, baselines keyed by that name, and so on.
When a page moves under /ko/ or /ja/, its old name stays as a small page that sends the reader on.
Without this module every checker would read that small page, find nothing wrong, and pass in silence.

`install()` makes `open()` on an old name read the moved page instead.
So a checker sees the same files under the same names as before the move, and its output can be compared line for line.
Only reads are redirected; writing to an old name still writes that file.
"""
import builtins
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
    return new if os.path.exists(new) else None


def _marked_target(path):
    """The page a small redirect page names in MOVED_MARK, or None."""
    p = os.fspath(path)
    if not p.endswith(".html") or not os.path.isfile(p):
        return None
    with _real_open(p, encoding="utf-8") as fh:
        head = fh.read(600)
    i = head.find(MOVED_MARK)
    if i < 0:
        return None
    target = head[i + len(MOVED_MARK):].split('"', 1)[0]
    return target if os.path.exists(target) else None


def legacy_name(path):
    """`ko/notes/x.html` written the old way, `notes/x.ko.html`; any other path is returned as it is."""
    m = re.match(r"^(?:\./)?(ko|ja)/([^/]+)/([^/]+)\.html$", str(path).replace(os.sep, "/"))
    if not m or m.group(3) == "index":
        return path
    return "{}/{}.{}.html".format(m.group(2), m.group(3), m.group(1))


_real_open = builtins.open


def _open(file, mode="r", *args, **kwargs):
    if isinstance(file, (str, os.PathLike)) and not any(c in mode for c in "wax+"):
        target = moved_target(os.fspath(file))
        if target:
            file = target
    return _real_open(file, mode, *args, **kwargs)


def install():
    builtins.open = _open
    io.open = _open
