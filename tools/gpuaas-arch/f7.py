from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga7'):
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 106, 356, 'Gateway', 'route', badge=None)
    base += F.box(115, 1, 672, 170, 'Lost streams against a monthly budget', 'bell', badge='DESIGN')
    base += F.box(115, 179, 672, 178, 'Exported trace spans', 'trace')
    N = F.node
    nodes = N('gw', 54, 150, 'deploy', 'Gateway', fx=fx_pulse(1, 0))
    a = spread(115, 672, 4)
    ym, yt, yb = 65, 30, 100
    nodes += N('ser', a[0], ym, 'ledger', 'stream_\noutcomes_total', mono=True, fx=fx_pulse(1, 300))
    nodes += N('pr', a[1], ym, 'prom', 'Prometheus', fx=fx_pulse(1, 600))
    nodes += N('o1', a[2], yt, 'checklist', 'Completion\nobjective', fx=fx_pulse(2, 0))
    nodes += N('o2', a[2], yb, 'timer', 'First-content\nobjective', fx=fx_pulse(2, 300))
    nodes += N('al1', a[3], ym, 'bell', 'Budget burn\nalert', fx=fx_pulse(2, 700))
    z1, z2 = 212, 282
    nodes += N('otc', a[0], z1, 'otel', 'OTel collector', fx=fx_pulse(3, 0))
    nodes += N('cnt', a[0], z2, 'pulse', 'Span counters', fx=fx_pulse(3, 300))
    nodes += N('al2', a[3], z2, 'bell', 'Span export\nalerts', fx=fx_pulse(4, 0))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a_, b_, dy=-14, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    xs = 111
    s1 = (C('gw', 'ser', 'r', 'l', color=USAGE, fx=fx_draw(1, 0), via=[(xs, P_['gw'][1]), (xs, P_['ser'][1])]) + C('ser', 'pr', color=USAGE, fx=fx_draw(1, 400))
          + F.num(*mid('ser', 'pr'), 1))
    xb = (P_['pr'][0] + P_['o1'][0]) / 2
    xc = (P_['o1'][0] + P_['al1'][0]) / 2
    s2 = (C('pr', 'o1', 'r', 'l', color=USAGE, fx=fx_draw(2, 0), via=[(xb, P_['pr'][1]), (xb, P_['o1'][1])])
          + C('pr', 'o2', 'r', 'l', color=USAGE, fx=fx_draw(2, 0), via=[(xb, P_['pr'][1]), (xb, P_['o2'][1])])
          + C('o1', 'al1', 'r', 'l', color=BLOCK, fx=fx_draw(2, 500), via=[(xc, P_['o1'][1]), (xc, P_['al1'][1])])
          + C('o2', 'al1', 'r', 'l', color=BLOCK, fx=fx_draw(2, 500), via=[(xc, P_['o2'][1]), (xc, P_['al1'][1])])
          + F.num(xb + 14, P_['o1'][1] - 14, 2))
    s3 = (C('gw', 'otc', 'r', 'l', color=USAGE, fx=fx_draw(3, 0), via=[(xs, P_['gw'][1]), (xs, P_['otc'][1])])
          + C('gw', 'cnt', 'r', 'l', color=USAGE, fx=fx_draw(3, 300), via=[(xs, P_['gw'][1]), (xs, P_['cnt'][1])])
          + F.num(xs + 22, P_['otc'][1] - 14, 3))
    s4 = C('cnt', 'al2', color=BLOCK, fx=fx_draw(4, 0)) + F.num(*mid('cnt', 'al2', dx=40), 4)
    return F.svg('-8 -8 800 380', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
