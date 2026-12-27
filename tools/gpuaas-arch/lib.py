"""Helpers for the GPUaaS architecture article figures (v9 style) built on the shared v9lib."""
import sys, os, re, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import v9lib
from v9lib import Fig as _Fig, INK, GRAY, BADGE, MONO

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
SITE = '#1f5fa8'
FADE_INK = '#7d7589'
BADGES = {'EKS·GPU': ('#3F8624', '#FFFFFF', None), 'EKS·CPU': ('#ED7100', '#FFFFFF', None),
          'LOCAL': ('#1A73E8', '#FFFFFF', None), 'DESIGN': ('#FFFFFF', '#545B64', '3 2')}

SHARED = {}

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

    def ic(self, name):
        v = ICONS.get(name, name)
        if v.startswith('nv:'):
            return v[3:]
        return v

    def node(self, key, cx, y, icon, name, sub='', fade=False, fx='', size=34, fs=12, mono=False):
        """An icon node; the centre of its icon is kept under key so lines can join it."""
        self.pos[key] = (cx, y + size / 2, size)
        v = self.ic(icon)
        col = INK
        use = f'<use href="#{self.sym(v, col)}" x="{cx-size/2}" y="{y}" width="{size}" height="{size}"{fx}/>'
        fam = f' font-family="{MONO}" font-size="{fs-0.5}"' if mono else f' font-size="{fs}"'
        tcol = FADE_INK if fade else INK
        lines = self.tr(name).split('\n')
        txt = ''
        for i, ln in enumerate(lines):
            txt += f'<text x="{cx}" y="{y+size+15+i*14}"{fam} fill="{tcol}" text-anchor="middle">{html.escape(ln, quote=False)}</text>'
        g = f'<g>{use}{txt}</g>'
        return f'<g opacity="0.5">{g}</g>' if fade else g

    def box(self, x, y, w, h, title, icon, color=SITE, fade=False, dash=False, logo=False, badge=None):
        out = self.frame(x, y, w, h, color, self.ic(icon), self.tr(title), dash=dash, logo=logo)
        if badge:
            out += self.pill(x + w - 8, y + 5, badge)
        return f'<g opacity="0.5">{out}</g>' if fade else out

    def pill(self, xr, y, kind):
        fill, ink, dash = BADGES[kind]
        w, h = 56, 16
        x = xr - w
        d = f' stroke="#545B64" stroke-width="1" stroke-dasharray="{dash}"' if dash else ''
        return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{fill}"{d}/>'
                f'<text x="{x+w/2}" y="{y+11.2}" font-size="9.5" font-weight="700" fill="{ink}" text-anchor="middle" letter-spacing="0.2">{kind}</text>')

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
        mk = {REQ: 'req', USAGE: 'use', CTRL: 'ctl', BLOCK: 'blk', STATE: 'sta'}[color]
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" marker-end="url(#{self.P}-{mk})"{dd}{fx}/>'

    def allmarkers(self):
        return self.markers(req=REQ, use=USAGE, ctl=CTRL, blk=BLOCK, sta=STATE)

    def num(self, x, y, n):
        return self.badge(x, y, n)

def fx_draw(k, d=0):
    return f' data-draw="{k}:{d}"'

def fx_pulse(k, d=0):
    return f' data-pulse="{k}:{d}"'

LEGEND = [(REQ, 'Request'), (USAGE, 'Data or usage record'), (CTRL, 'Control or recovery action'),
          (BLOCK, 'Fault or refusal'), (STATE, 'Recorded state')]

def _legend(self, vb, body):
    """A one-row legend of the connector colours the figure uses, drawn below it."""
    used = [(c, t) for c, t in LEGEND if f'stroke="{c}"' in body]
    x0, y0, w, h = [float(v) for v in vb.split()]
    y = y0 + h + 4
    out = f'<g font-size="11" fill="{INK}" opacity="0.9">'
    x = 4
    for c, t in used:
        lab = self.tr(t)
        out += f'<path d="M{x} {y+6} L{x+22} {y+6}" stroke="{c}" stroke-width="1.8" fill="none" marker-end="url(#{self.P}-{ {REQ:"req",USAGE:"use",CTRL:"ctl",BLOCK:"blk",STATE:"sta"}[c] })"/>'
        out += f'<text x="{x+28}" y="{y+10}">{html.escape(lab, quote=False)}</text>'
        x += 28 + sum(11.5 if ord(ch) > 0x2e80 else 6.2 for ch in lab) + 16
    out += '</g>'
    return out, f'{x0:g} {y0:g} {w:g} {h+26:g}'

def _svg(self, vb, title, desc, steps, extra_defs='', base=''):
    body = base + ''.join(f'<g data-s="{i+1}">{g}</g>' for i, g in enumerate(steps))
    leg, vb = _legend(self, vb, body)
    body += leg
    return (f'<svg viewBox="{vb}" role="img" aria-labelledby="{self.P}-t {self.P}-d" class="figure-svg"><title id="{self.P}-t">{title}</title><desc id="{self.P}-d">{desc}</desc>'
            f'<defs>{extra_defs}</defs><g font-family="Inter, sans-serif">{body}</g></svg>')
Fig.svg = _svg
