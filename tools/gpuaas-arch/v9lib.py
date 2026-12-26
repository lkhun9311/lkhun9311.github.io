"""Shared parts for blog figures drawn in the gpuaas v9 style (icon nodes, group frames, number badges, opt-in motion)."""
import os, re
STORAGE = os.environ.get('GPUAAS_ARCH_STORAGE', os.path.expanduser('~/workspace/storage'))
# Icon library and v9 symbols live outside this repository.
# Set GPUAAS_ARCH_STORAGE when the storage checkout is elsewhere.
NV = os.path.join(STORAGE, 'blog/icon-library/vendor/nvidia/x/package/assets/line/')
V7 = os.path.join(STORAGE, 'gpuaas/architecture/2026-12-13-v9/src/sym/')
INK, BLUE, GRAY, PINK, LINE, BADGE = '#3a3340', '#4f5bd5', '#8a8a8a', '#d62976', '#8f86a0', '#5b2a86'
MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'

AWSG = os.path.join(STORAGE, 'blog/icon-library/vendor/aws/x2026/Architecture-Group-Icons_07312026/')
AWSR = os.path.join(STORAGE, 'blog/icon-library/vendor/aws/x2026/Resource-Icons_07312026/')

def load_file(path, sid):
    """An SVG file as a symbol, with its ids and classes prefixed so several can share one page."""
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<\?xml.*?\?>|<!--.*?-->', '', s, flags=re.S)
    m = re.search(r'<svg\b([^>]*)>(.*)</svg>', s, flags=re.S)
    attrs, body = m.group(1), m.group(2)
    vb = re.search(r'viewBox="([^"]+)"', attrs).group(1)
    body = re.sub(r'<title>.*?</title>', '', body, flags=re.S)
    for i in sorted(set(re.findall(r'\bid="([^"]+)"', body)), key=len, reverse=True):
        body = body.replace(f'id="{i}"', f'id="{sid}-{i}"').replace(f'url(#{i})', f'url(#{sid}-{i})').replace(f'href="#{i}"', f'href="#{sid}-{i}"')
    classes = set()
    for c in re.findall(r'class="([^"]+)"', body):
        classes.update(c.split())
    for c in sorted(classes, key=len, reverse=True):
        body = re.sub(r'\.' + re.escape(c) + r'(?=[\s{,:.])', f'.{sid}-{c}', body)
    body = re.sub(r'class="([^"]+)"', lambda mm: 'class="' + ' '.join(f'{sid}-{c}' for c in mm.group(1).split()) + '"', body)
    return f'<symbol id="{sid}" viewBox="{vb}">{body}</symbol>'

class Fig:
    def __init__(self, prefix):
        self.P = prefix
        self.syms = {}

    def sym(self, name, color=INK):
        """An NVIDIA line icon painted one colour, or a v9 symbol by hash with the prefix v7:."""
        key = (name, color)
        if key in self.syms:
            return self.syms[key][0]
        sid = f'{self.P}-i{len(self.syms)}'
        if name.startswith('/'):
            body = load_file(name, sid)
        elif name.startswith('v7:'):
            body = open(V7 + name[3:] + '.sym').read()
            body = body.replace('id="X"', f'id="{sid}"').replace('"X-', f'"{sid}-').replace('#X-', f'#{sid}-').replace('.X-', f'.{sid}-').replace(' X-', f' {sid}-')
        else:
            s = open(NV + name + '.svg').read()
            m = re.search(r'<symbol id="[^"]+" viewBox="([^"]+)">(.*?)</symbol>', s, re.S)
            body = f'<symbol id="{sid}" viewBox="{m.group(1)}">{m.group(2).replace("currentColor", color)}</symbol>'
        self.syms[key] = (sid, body)
        return sid

    def node(self, cx, y, icon, color, name, sub='', mono=False, fx='', size=36):
        fam = f' font-family="{MONO}" font-size="12"' if mono else ' font-size="13"'
        out = f'<g><use href="#{self.sym(icon, color)}" x="{cx-size/2}" y="{y}" width="{size}" height="{size}"{fx}/>'
        out += f'<text x="{cx}" y="{y+size+18}"{fam} fill="{INK}" text-anchor="middle">{name}</text>'
        if sub:
            out += f'<text x="{cx}" y="{y+size+34}" font-size="11.5" fill="{GRAY}" text-anchor="middle">{sub}</text>'
        return out + '</g>'

    def line(self, d, color=LINE, fx='', marker='a', width=1.6):
        mk = f' marker-end="url(#{self.P}-{marker})"' if marker else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}"{mk}{fx}/>'

    def badge(self, x, y, n):
        return (f'<g data-badge="{n}"><circle cx="{x}" cy="{y}" r="9" fill="{BADGE}"/>'
                f'<text x="{x}" y="{y+4}" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">{n}</text></g>')

    def frame(self, x, y, w, h, color, icon, title, sub='', dash=False, logo=False):
        """A group frame: a coloured corner square holding a white icon, or a full-colour logo when logo is set."""
        d = ' stroke-dasharray="6 4"' if dash else ''
        out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="none" stroke="{color}" stroke-width="1.4"{d}/>'
        if logo == 'square':
            out += f'<use href="#{self.sym(icon)}" x="{x}" y="{y}" width="26" height="26"/>'
        elif logo:
            out += f'<use href="#{self.sym(icon)}" x="{x+4}" y="{y+3}" width="20" height="20"/>'
        elif title in ('AS-IS', 'TO-BE'):
            # AS-IS and TO-BE frames carry a red or bright green lamp instead of an icon (user request 2026-12-25).
            c = '#e0313f' if title == 'AS-IS' else '#1fbf5b'
            out += (f'<rect x="{x}" y="{y}" width="26" height="26" fill="{c}"/>'
                    f'<circle cx="{x+13}" cy="{y+13}" r="7.5" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.4"/>'
                    f'<circle cx="{x+13}" cy="{y+13}" r="4.5" fill="#ffffff"/>')
        else:
            out += f'<rect x="{x}" y="{y}" width="26" height="26" fill="{color}"/><use href="#{self.sym(icon, "#ffffff")}" x="{x+5}" y="{y+5}" width="16" height="16"/>'
        out += f'<text x="{x+34}" y="{y+18}" font-size="13" fill="{INK}"><tspan font-weight="600">{title}</tspan>'
        # The sub-label is no longer drawn (user request 2026-12-25).
        # Explanations go in the step list and caption below the figure, so sub is accepted and ignored.
        return out + '</text>'

    def markers(self, **cols):
        return ''.join(f'<marker id="{self.P}-{k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.4" markerHeight="5.4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="{c}"/></marker>' for k, c in cols.items())

    def svg(self, vb, title, desc, steps, extra_defs='', base=''):
        body = base + ''.join(f'<g data-s="{i+1}">{g}</g>' for i, g in enumerate(steps))
        return (f'<svg viewBox="{vb}" role="img" aria-labelledby="{self.P}-t {self.P}-d" class="figure-svg"><title id="{self.P}-t">{title}</title><desc id="{self.P}-d">{desc}</desc>'
                f'<defs>{extra_defs}{"".join(v[1] for v in self.syms.values())}</defs><g font-family="Inter, sans-serif">{body}</g></svg>')
