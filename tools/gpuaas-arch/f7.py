from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga7'):
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 106, 252, 'Gateway', 'route', badge=None)
    base += F.box(115, 1, 672, 122, 'Lost streams against a monthly budget', 'bell', badge='DESIGN')
    base += F.box(115, 131, 672, 122, 'Exported trace spans', 'trace')
    N = F.node
    nodes = N('gw', 54, 100, 'deploy', 'Gateway', fx=fx_pulse(1, 0))
    a = spread(115, 672, 5)
    y1, y2 = 38, 168
    nodes += N('ser', a[0], y1, 'ledger', 'stream_\noutcomes_total', mono=True, fx=fx_pulse(1, 300))
    nodes += N('pr', a[1], y1, 'prom', 'Prometheus', fx=fx_pulse(1, 600))
    nodes += N('o1', a[2], y1, 'checklist', 'Completion\nobjective', fx=fx_pulse(2, 0))
    nodes += N('o2', a[3], y1, 'timer', 'First-content\nobjective', fx=fx_pulse(2, 300))
    nodes += N('al1', a[4], y1, 'bell', 'Budget burn\nalert', fx=fx_pulse(2, 700))
    nodes += N('cnt', a[0], y2, 'pulse', 'Span counters', fx=fx_pulse(3, 0))
    nodes += N('otc', a[1], y2, 'otel', 'OTel collector', fx=fx_pulse(3, 300))
    nodes += N('al2', a[4], y2, 'bell', 'Span export\nalerts', fx=fx_pulse(4, 0))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a_, b_, dy=-14, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    s1 = (C('gw', 'ser', 'r', 'l', color=USAGE, fx=fx_draw(1, 0), via=[(111, P_['gw'][1]), (111, P_['ser'][1])]) + C('ser', 'pr', color=USAGE, fx=fx_draw(1, 400))
          + F.num(*mid('ser', 'pr'), 1))
    s2 = (C('pr', 'o1', color=USAGE, fx=fx_draw(2, 0)) + C('o1', 'o2', color=USAGE, fx=fx_draw(2, 300)) + C('o2', 'al1', color=BLOCK, fx=fx_draw(2, 600))
          + F.num(*mid('o1', 'o2'), 2))
    s3 = (C('gw', 'cnt', 'r', 'l', color=CTRL, fx=fx_draw(3, 0), via=[(111, P_['gw'][1]), (111, P_['cnt'][1])]) + C('cnt', 'otc', color=CTRL, fx=fx_draw(3, 400)) + F.num(*mid('cnt', 'otc'), 3))
    s4 = C('cnt', 'al2', 't', 't', color=BLOCK, fx=fx_draw(4, 0), via=[(P_['cnt'][0], 160), (P_['al2'][0], 160)]) + F.num(P_['al2'][0] - 60, 160, 4)
    return F.svg('-8 -8 800 270', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
