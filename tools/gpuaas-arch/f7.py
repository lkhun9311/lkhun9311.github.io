from lib import *
from v9lib import LINE

def card(x, y, w, h, lines, color=SITE, fs=13, bold_first=True, fx='', dash=False):
    """A rounded card with centred lines of text; the first line is the name, the rest are values."""
    d = ' stroke-dasharray="5 4"' if dash else ''
    out = f'<g{fx}><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#ffffff" stroke="{color}" stroke-width="1.4"{d}/>'
    n = len(lines)
    top = y + h / 2 - (n - 1) * 8.5 + 4.5
    for i, t in enumerate(lines):
        wgt = ' font-weight="600"' if (i == 0 and bold_first) else ''
        out += f'<text x="{x + w / 2}" y="{top + i * 17}" font-size="{fs}"{wgt} fill="{INK}" text-anchor="middle">{html.escape(t, quote=False)}</text>'
    return out + '</g>'

def build_part(part, tr=lambda s: s, title='', desc='', P='ga7'):
    """part 'a' draws the stream outcomes against two 30-day objectives, 'b' the exported trace spans and their alerts."""
    F = Fig(P, tr)
    base = ''
    N = F.node
    C = F.conn
    T = lambda s: tr(s)
    if part == 'a':
        base += F.box(0, 0, 330, 236, 'Gateway', 'route')
        base += F.box(346, 0, 438, 236, 'Prometheus rules', 'bell', badge='DESIGN')
        base += N('gw', 56, 46, 'deploy', 'Gateway')
        base += N('ser', 228, 46, 'ledger', 'gpuaas_gateway_\nstream_outcomes_total', mono=True, fs=12.8)
        base += N('pr', 404, 96, 'prom', 'Prometheus')
        # Outcome chips: a stream cut after its first token is now a lost stream.
        oy = 150
        chips = (card(110, oy, 92, 34, [T('completed')], color=SITE, bold_first=False)
                 + card(218, oy, 92, 34, [T('lost stream')], color=BLOCK, bold_first=False)
                 + f'<text x="264" y="{oy + 54}" font-size="13" fill="{BLOCK}" text-anchor="middle">{html.escape(T("200 sent, then cut"), quote=False)}</text>'
                 + f'<text x="264" y="{oy + 70}" font-size="13" fill="{BLOCK}" text-anchor="middle">{html.escape(T("after the first token"), quote=False)}</text>')
        # Two objectives over the same 30-day window, shown by one bracket.
        cx0, cw = 476, 196
        objs = (card(cx0, 36, cw, 50, [T('Completion'), T('99% target')])
                + card(cx0, 106, cw, 50, [T('First content'), T('within 1.5s')]))
        by = 172
        brk = (f'<path d="M{cx0} {by - 6} L{cx0} {by} L{cx0 + cw} {by} L{cx0 + cw} {by - 6}" fill="none" stroke="#6b4a94" stroke-width="1.2"/>'
               f'<text x="{cx0 + cw / 2}" y="{by + 18}" font-size="13" fill="#6b4a94" text-anchor="middle">{html.escape(T("over 30 days"), quote=False)}</text>')
        base += N('al', 728, 78, 'bell', 'Budget burn\nalert', color=BLOCK)
        P_ = F.pos
        # The chips and objectives join the focus map through invisible anchors at their centres.
        F.pos['chips'] = (210, oy + 17, 34)
        F.pos['obj'] = (cx0 + cw / 2, 96, 40)
        s1 = (f'<path d="M{56 + 21} 63 L{228 - 21} 63" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 0)}/>'
              + f'<path d="M228 {46 + 34 + 31 + 6} L228 {oy - 14} L156 {oy - 14} L156 {oy - 4}" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 300)}/>'
              + f'<path d="M228 {oy - 14} L264 {oy - 14} L264 {oy - 4}" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 300)}/>'
              + f'<path d="M{228 + 21} 63 L{360} 63 L{360} 113 L{404 - 25} 113" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 600)}/>'
              + chips + F.num(142, 63, 1))
        s2 = (f'<path d="M{404 + 21} 113 L{452} 113 L{452} 61 L{cx0 - 4} 61" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(2, 0)}/>'
              + f'<path d="M{452} 113 L{452} 131 L{cx0 - 4} 131" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(2, 0)}/>'
              + objs + brk
              + f'<path d="M{cx0 + cw + 4} 61 L{690} 61 L{690} 95 L{728 - 25} 95" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(2, 500)}/>'
              + f'<text x="728" y="170" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("if lost streams"), quote=False)}</text>'
              + f'<text x="728" y="187" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("spend the"), quote=False)}</text>'
              + f'<text x="728" y="204" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("budget too fast"), quote=False)}</text>'
              + F.num(438, 113, 2))
        return F.svg('-8 -8 800 252', title, desc, [s1, s2], F.allmarkers(), base=base)
    base += F.box(0, 0, 330, 236, 'Gateway', 'route')
    base += F.box(346, 0, 438, 236, 'Collector and configured alerts', 'trace')
    base += N('gw', 56, 52, 'deploy', 'Gateway')
    base += N('otc', 420, 52, 'otel', 'OTel collector')
    # Three span counters: ended, exported and failed to export.
    cy0 = 150
    ctr = (f'<rect x="96" y="{cy0 - 30}" width="226" height="88" rx="8" fill="none" stroke="{LINE}" stroke-width="1.2"/>'
           + card(102, cy0 - 18, 64, 36, [T('ended')], bold_first=False)
           + card(172, cy0 - 18, 78, 36, [T('exported')], bold_first=False)
           + card(256, cy0 - 18, 60, 36, [T('failed')], bold_first=False, color=BLOCK)
           + f'<text x="212" y="{cy0 + 44}" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("span counters"), quote=False)}</text>')
    ax = 548
    rules = (card(ax, 96, 236 - 8, 46, [T('failed > 0'), T('over 5 minutes')], color=BLOCK, dash=True)
             + card(ax, 156, 236 - 8, 62, [T('ended − (exported + failed)'), T('> 2,560'), T('over 10 minutes')], color=BLOCK, dash=True))
    F.pos['ctr'] = (212, cy0, 40)
    s1 = (f'<path d="M{56 + 21} 69 L{420 - 25} 69" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 0)}/>'
          + f'<path d="M56 {52 + 34 + 22} L56 {cy0} L{96 - 4} {cy0}" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 300)}/>'
          + f'<text x="150" y="60" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("exported spans"), quote=False)}</text>'
          + ctr + F.num(236, 69, 1))
    tx = ax - 40
    s2 = (f'<path d="M{322 + 4} {cy0 + 14} L{tx} {cy0 + 14} L{tx} 119 L{ax - 4} 119" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(2, 0)}/>'
          + f'<path d="M{tx} {cy0 + 14} L{tx} 187 L{ax - 4} 187" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(2, 300)}/>'
          + rules + F.num((322 + tx) / 2, cy0 + 14, 2))
    return F.svg('-8 -8 800 252', title, desc, [s1, s2], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga7'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
