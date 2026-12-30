"""Helpers for the GPUaaS architecture article figures (v9 style) built on the shared v9lib."""
import sys, os, re, html, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v9lib
from v9lib import Fig as _Fig, INK, GRAY, BADGE, MONO, LINE

STORAGE = v9lib.STORAGE
ARCH = os.path.join(STORAGE, 'gpuaas/architecture/2026-12-13-v9/src/arch.py')
_t = open(ARCH).read()
_i = _t.index('ICONS = {'); _j = _t.index('\n}\n', _i) + 3
_ns = {'os': os, 'HERE': '.', 'LIB': os.path.join(STORAGE, 'blog/icon-library')}
_ns['NV'] = _ns['LIB'] + '/vendor/nvidia/x/package/assets/line/'
_ns['WT'] = os.environ.get('GPUAAS_ARCH_ICONS', os.path.expanduser('~/workspace/temp/wt-arch/docs/architecture/icons/'))
_ns['AWSG'] = _ns['LIB'] + '/vendor/aws/x2026/Architecture-Group-Icons_07312026/'
_ns['AWSR'] = _ns['LIB'] + '/vendor/aws/x2026/Resource-Icons_07312026/'
_ns['K8SR'] = _ns['LIB'] + '/vendor/k8s/icons/svg/resources/labeled/'
exec(_t[_i:_j], _ns)
ICONS = _ns['ICONS']
ICONS['kotlin'] = os.path.join(STORAGE, 'gpuaas/architecture/2026-12-13-v9/src/kotlin.svg')

REQ, USAGE, CTRL, BLOCK, STATE = '#1A73E8', '#ED7100', '#8C4FFF', '#D13212', '#01A88D'
# Telemetry lines (spans and metric scrapes) have a colour of their own, as in repository drawing A.
TELE = '#5F6B7A'
MK = {REQ: 'req', USAGE: 'use', CTRL: 'ctl', BLOCK: 'blk', STATE: 'sta', TELE: 'tel'}
SITE = '#326ce5'
HALO = '#fdf9f3'
FADE_INK = '#7d7589'
BADGES = {'EKS·GPU': ('#3F8624', '#FFFFFF', None), 'EKS·CPU': ('#ED7100', '#FFFFFF', None),
          'LOCAL': ('#1A73E8', '#FFFFFF', None), 'DESIGN': ('#FFFFFF', '#545B64', '3 2')}

SHARED = {}

# Pill widths at the floor size: the text plus about 9 units each side.
PILLW = {'EKS·GPU': 82, 'EKS·CPU': 82, 'LOCAL': 64, 'DESIGN': 74}

# Text floor: 12.5px at the 715px column the figures render in, so 14 units in an 800 wide viewBox (owner rule 12.5).
COL = 715
LH = 16.5  # line pitch of a two line node label at the floor size

def floor_for(vbw):
    return math.ceil(12.5 * vbw / COL * 10 - 1e-6) / 10

def _floor(svg):
    vbw = float(re.search(r'viewBox="[^"]*?\s[^\s"]+\s([\d.]+)', svg).group(1))
    fl = floor_for(vbw)
    return re.sub(r'font-size="([\d.]+)"', lambda m: f'font-size="{max(float(m.group(1)), fl):g}"', svg)

def reset_shared():
    SHARED.clear()

def sprite():
    return ('<svg class="fig-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
            + ''.join(v[1] for v in SHARED.values()) + '</defs></svg>')

class Fig(_Fig):
    def __init__(self, prefix, tr=lambda s: s):
        super().__init__(prefix)
        self.syms = SHARED
        self.pos = {}
        self.tr = tr
        self.titles = []

    def sym(self, name, color=SITE):
        """A symbol whose dark generic ink is repainted in the meaning colour (icons are never left dark)."""
        key = (name, color)
        if key in self.syms:
            return self.syms[key][0]
        sid = super().sym(name, color)
        body = self.syms[key][1]
        for ink in ('#232F3D', '#232F3E', '#242F3E', '#232f3e', '#3a3340', '#3A3340'):
            body = body.replace(ink, color)
        self.syms[key] = (sid, body)
        return sid

    def badge(self, x, y, n):
        return (f'<g data-badge="{n}"><circle cx="{x}" cy="{y}" r="11" fill="{BADGE}"/>'
                f'<text x="{x}" y="{y+4.6}" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">{n}</text></g>')

    def ic(self, name):
        v = ICONS.get(name, name)
        if v.startswith('nv:'):
            return v[3:]
        return v

    def node(self, key, cx, y, icon, name, sub='', fade=False, fx='', size=34, fs=13, mono=False, color=None):
        """An icon node; the centre of its icon is kept under key so lines can join it."""
        self.pos[key] = (cx, y + size / 2, size)
        v = self.ic(icon)
        col = color or (BLOCK if icon == 'warning' else SITE)
        use = f'<use href="#{self.sym(v, col)}" x="{cx-size/2}" y="{y}" width="{size}" height="{size}"{fx}/>'
        fam = f' font-family="{MONO}" font-size="{fs-0.5}"' if mono else f' font-size="{fs}"'
        tcol = FADE_INK if fade else INK
        lines = self.tr(name).split('\n')
        txt = ''
        for i, ln in enumerate(lines):
            txt += f'<text x="{cx}" y="{y+size+15+i*LH}"{fam} fill="{tcol}" text-anchor="middle">{html.escape(ln, quote=False)}</text>'
        g = f'<g data-fk="{key}">{use}{txt}</g>'
        return f'<g opacity="0.5">{g}</g>' if fade else g

    def box(self, x, y, w, h, title, icon, color=SITE, fade=False, dash=False, logo=False, badge=None, note=None):
        out = self.frame(x, y, w, h, color, self.ic(icon), self.tr(title), dash=dash, logo=logo)
        # The frame title is drawn last with a halo, so a line that passes behind it never runs through the letters.
        m = re.search(r'<text x="[^"]+" y="[^"]+" font-size="13" fill="[^"]+"><tspan font-weight="600">.*?</tspan></text>$', out)
        if m and not fade:
            self.titles.append(m.group(0).replace('<text ', f'<text stroke="{HALO}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" ', 1))
            out = out[:m.start()]
        # badge is one kind or a tuple of kinds drawn from the right; note is a short red text left of the pills.
        kinds = [badge] if isinstance(badge, str) else list(badge or [])
        xr = x + w - 8
        for kind in kinds:
            out += self.pill(xr, y + 4, kind, area=(x, y, w, h))
            xr -= PILLW[kind] + 6
        if note:
            out += (f'<text x="{xr}" y="{y + 18}" font-size="13" font-weight="700" fill="{BLOCK}" '
                    f'text-anchor="end">{html.escape(self.tr(note), quote=False)}</text>')
        return f'<g opacity="0.5">{out}</g>' if fade else out

    def pill(self, xr, y, kind, steps=None, area=None):
        """A badge pill; its focus steps are given by steps or taken from the nodes inside area."""
        fill, ink, dash = BADGES[kind]
        w, h = PILLW[kind], 21
        x = xr - w
        d = f' stroke="#545B64" stroke-width="1" stroke-dasharray="{dash}"' if dash else ''
        spec = f's:{steps}' if steps is not None else ('b:%g,%g,%g,%g' % area if area else 's:')
        return (f'<g data-fz="{spec}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{fill}"{d}/>'
                f'<text x="{x+w/2}" y="{y+15.2}" font-size="12.8" font-weight="700" fill="{ink}" text-anchor="middle" letter-spacing="0.2">{kind}</text></g>')

    def edge(self, a, b, side_a='r', side_b='l', gap=4):
        """Anchor points on two nodes for a connector."""
        def anchor(k, s):
            cx, cy, sz = self.pos[k]
            r = sz / 2 + gap
            return {'r': (cx + r, cy), 'l': (cx - r, cy), 't': (cx, cy - r), 'b': (cx, cy + r)}[s]
        return anchor(a, side_a), anchor(b, side_b)

    def conn(self, a, b, sa='r', sb='l', color=REQ, fx='', via=None, both=False, dashed=False, width=1.6):
        """A connector between two nodes; via is a list of intermediate points."""
        (x1, y1), (x2, y2) = self.edge(a, b, sa, sb)
        pts = [(x1, y1)] + (via or []) + [(x2, y2)]
        d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
        mk = MK[color]
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" marker-end="url(#{self.P}-{mk})"{dd}{fx}/>'

    def allmarkers(self):
        return self.markers(req=REQ, use=USAGE, ctl=CTRL, blk=BLOCK, sta=STATE, tel=TELE)

    def num(self, x, y, n):
        return self.badge(x, y, n)

def fx_draw(k, d=0):
    return f' data-draw="{k}:{d}"'

def fx_pulse(k, d=0):
    return f' data-pulse="{k}:{d}"'

LEGEND = [(REQ, 'Request'), (USAGE, 'Data or usage record'), (CTRL, 'Control or recovery action'),
          (BLOCK, 'Fault or refusal'), (STATE, 'Recorded state'), (TELE, 'Telemetry')]

BADGE_LEGEND = [('EKS·GPU', 'Ran on EKS with a GPU'), ('EKS·CPU', 'Ran on EKS with CPU nodes only'),
                ('LOCAL', 'Ran on kind on one machine'), ('DESIGN', 'Built or registered, not run end to end')]

def _legend(self, vb, body):
    """A legend below the figure in two columns: connector colours and the dashed arrow on the left, badges on the right.
    Two columns use the width under the figure instead of a tall single column with empty space beside it (user request, 2026-12-28)."""
    used = [(c, t) for c, t in LEGEND if f'stroke="{c}"' in body]
    kinds = [(k, t) for k, t in BADGE_LEGEND if f'>{k}</text>' in body]
    dashed = 'stroke-dasharray="5 4"' in body
    x0, y0, w, h = [float(v) for v in vb.split()]
    row = 21
    top = y0 + h + 8
    out = f'<g font-size="13" fill="{INK}">'
    mk = MK
    lines = len(used) + (1 if dashed else 0)
    # With only one kind of entry, split it over two columns too.
    x, y = 4, top
    xr = x0 + w / 2 + 4
    for i, (c, t) in enumerate(used):
        if not kinds and i == (lines + 1) // 2:
            x, y = xr, top
        out += f'<path d="M{x} {y+7} L{x+30} {y+7}" stroke="{c}" stroke-width="1.8" fill="none" marker-end="url(#{self.P}-{mk[c]})"/>'
        out += f'<text x="{x+42}" y="{y+11.5}">{html.escape(self.tr(t), quote=False)}</text>'
        y += row
    if dashed:
        if not kinds and len(used) == (lines + 1) // 2 and x != xr:
            x, y = xr, top
        out += (f'<path d="M{x} {y+7} L{x+24} {y+7}" stroke="{LINE}" stroke-width="1.8" stroke-dasharray="5 4" fill="none"/>'
                f'<path d="M{x+24} {y+3} L{x+31} {y+7} L{x+24} {y+11} Z" fill="{LINE}"/>')
        out += f'<text x="{x+42}" y="{y+11.5}">{html.escape(self.tr("Dashed arrow: conditional path"), quote=False)}</text>'
        y += row
    left_h = y - top
    x, y = (xr if lines else 4), top
    for i, (k, t) in enumerate(kinds):
        if not lines and i == (len(kinds) + 1) // 2:
            x, y = xr, top
        fill, ink, dash = BADGES[k]
        d = f' stroke="#545B64" stroke-width="1" stroke-dasharray="{dash}"' if dash else ''
        out += (f'<rect x="{x}" y="{y-2}" width="82" height="21" rx="8" fill="{fill}"{d}/>'
                f'<text x="{x+41}" y="{y+12.4}" font-size="12.8" font-weight="700" fill="{ink}" text-anchor="middle" letter-spacing="0.2">{k}</text>'
                f'<text x="{x+92}" y="{y+12.4}">{html.escape(self.tr(t), quote=False)}</text>')
        y += row + 2
    right_h = y - top if lines else 0
    if not lines:
        left_h = (row + 2) * ((len(kinds) + 1) // 2)
    if not kinds:
        left_h = row * ((lines + 1) // 2)
    out += '</g>'
    return out, f'{x0:g} {y0:g} {w:g} {h + 14 + max(left_h, right_h):g}'

def _path_ends(d):
    nums = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', d)]
    pts = list(zip(nums[0::2], nums[1::2]))
    return (pts[0], pts[-1]) if pts else ()

def _focus_map(self, steps):
    """For each node key, the steps whose arrows start or end at it (the arrow ends are matched against the node boxes)."""
    hit = {k: set() for k in self.pos}
    for i, g in enumerate(steps):
        for d in re.findall(r'<path d="([^"]+)"[^>]*marker-end', g):
            for px, py in _path_ends(d):
                for k, (cx, cy, sz) in self.pos.items():
                    if abs(px - cx) <= sz / 2 + 10 and abs(py - cy) <= sz / 2 + 10:
                        hit[k].add(i + 1)
    return hit

def _tag_focus(self, base, steps):
    """Marks every static node, label, pill and connector with data-f so that figplay dims them except while their steps play."""
    hit = _focus_map(self, steps)
    fmt = lambda st: ' '.join(str(v) for v in sorted(st)) or ''
    base = re.sub(r'data-fk="([^"]+)"', lambda m: f'data-f="{fmt(hit.get(m.group(1), set()))}"', base)
    def pill(m):
        spec = m.group(1)
        if spec.startswith('s:'):
            return f'data-f="{spec[2:].strip()}"'
        x, y, w, h = [float(v) for v in spec[2:].split(',')]
        st = set()
        for k, (cx, cy, sz) in self.pos.items():
            if x <= cx <= x + w and y <= cy <= y + h:
                st |= hit[k]
        return f'data-f="{fmt(st)}"'
    base = re.sub(r'data-fz="([^"]+)"', pill, base)
    # A connector with no step belongs to no story and dims with the unused nodes.
    base = re.sub(r'<path (?![^>]*data-f)(?![^>]*data-draw)([^>]*marker-end)', r'<path data-f="" \1', base)
    return base

def _svg(self, vb, title, desc, steps, extra_defs='', base=''):
    base = _tag_focus(self, base, steps)
    body = base + ''.join(f'<g data-s="{i+1}">{g}</g>' for i, g in enumerate(steps)) + ''.join(self.titles)
    leg, vb = _legend(self, vb, body)
    body += leg
    return _place_badges(_floor(f'<svg viewBox="{vb}" role="img" aria-labelledby="{self.P}-t {self.P}-d" class="figure-svg"><title id="{self.P}-t">{title}</title><desc id="{self.P}-d">{desc}</desc>'
            f'<defs>{extra_defs}</defs><g font-family="Inter, sans-serif">{body}</g></svg>'), self.P, title)
Fig.svg = _svg

# Step badges sit next to the label they number or on the step's line (owner 2026-12-28).
# badgepos.json holds the measured badge centres per figure and language, keyed by prefix and title.
# It also holds the x of a label that moved sideways to make room for its badge.
_BADGEPOS = None
def _place_badges(svg, P, title):
    global _BADGEPOS
    if _BADGEPOS is None:
        p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'badgepos.json')
        _BADGEPOS = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
    ent = _BADGEPOS.get(f'{P}|{title}')
    if not ent:
        return svg
    it = iter(ent['badge'])
    def bsub(m):
        cx, cy, tx, ty = next(it)
        c = re.sub(r' cx="[^"]*" cy="[^"]*"', f' cx="{cx}" cy="{cy}"', m.group(1), count=1)
        t = re.sub(r' x="[^"]*" y="[^"]*"', f' x="{tx}" y="{ty}"', m.group(2), count=1)
        return c + t
    svg = re.sub(r'(<circle [^>]*fill="#5b2a86"[^>]*/>)(<text [^>]*>)', bsub, svg)
    k = [-1]
    def tsub(m):
        k[0] += 1
        v = ent['textx'].get(str(k[0]))
        return re.sub(r' x="[^"]*"', f' x="{v}"', m.group(0), count=1) if v is not None else m.group(0)
    return re.sub(r'<text [^>]*>', tsub, svg)
