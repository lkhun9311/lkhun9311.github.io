from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga4'):
    F = Fig(P, tr)
    base = ''
    R1, R2, R3, R4, R5 = 1, 113, 225, 429, 541
    base += F.box(1, R1, 390, 104, 'Gateway', 'route', badge='EKS·CPU')
    base += F.box(399, R1, 388, 104, 'control-api', 'db', badge='EKS·CPU')
    base += F.box(1, R2, 290, 104, 'Rating inputs', 'tag')
    base += F.box(299, R2, 488, 104, 'billing', 'money', badge='LOCAL')
    base += F.box(1, R3, 786, 196, 'Invoice gate: checks in order', 'checklist', badge='LOCAL')
    N = F.node
    ny = lambda r: r + 34
    g = spread(1, 390, 4); c = spread(399, 388, 4); p = spread(1, 290, 3); b = spread(299, 488, 4)
    nodes = N('rec', g[0], ny(R1), 'ledger', 'Usage record', fx=fx_pulse(1, 0))
    nodes += N('spool', g[1], ny(R1), 'spool', 'Disk spool\n(optional)', fx=fx_pulse(1, 400))
    nodes += N('sql', g[2], ny(R1), 'db', 'SQLite ledger', fx=fx_pulse(1, 800))
    nodes += N('exp', g[3], ny(R1), 'watermark', 'Export', fx=fx_pulse(2, 0))
    nodes += N('pull', c[0], ny(R1), 'sync', 'UsagePuller', fx=fx_pulse(2, 500))
    nodes += N('api', c[1], ny(R1), 'deploy', 'Control API', fx=fx_pulse(2, 900))
    nodes += N('pgl', c[2], ny(R1), 'postgres', 'PostgreSQL', fx=fx_pulse(2, 1300))
    nodes += N('us', c[3], ny(R1), 'grpc', 'UsageService', fx=fx_pulse(3, 0))
    nodes += N('tp', p[0], ny(R2), 'tag', 'token_prices')
    nodes += N('fx', p[1], ny(R2), 'money', 'fx_rates')
    nodes += N('cj', p[2], ny(R2), 'cronjob', 'billing-rate')
    nodes += N('job', b[0], ny(R2), 'kotlin', 'rateUsageJob', fx=fx_pulse(3, 700))
    nodes += N('pgi', b[1], ny(R2), 'postgres', 'PostgreSQL', fx=fx_pulse(3, 1100))
    nodes += N('inv', b[2], ny(R2), 'invoice', 'Invoice', fx=fx_pulse(3, 1500))
    nodes += N('pay', b[3], ny(R2), 'money', 'USD then KRW')
    gx = spread(1, 786, 6)
    top, bot = ny(R3), ny(R3) + 92
    checks = [('w', 'invoice', 'Window closed'), ('cu', 'timer', 'Caught up'), ('cr', 'calc', 'Counts resolved'),
              ('bm', 'reconcile', 'Billed = metered'), ('fr', 'money', 'FX rate fresh'), ('fin', 'checklist', 'FINAL')]
    for i, (k, ic, nm) in enumerate(checks):
        nodes += N(k, gx[i], top, ic, nm, fx=fx_pulse(4 if i < 5 else 5, 400 * i if i < 5 else 0))
    nodes += N('o1', gx[1], bot, 'warning', 'OPEN\nledger behind')
    nodes += N('o2', gx[2], bot, 'warning', 'OPEN\ncounts missing')
    nodes += N('mm', gx[3], bot, 'warning', 'MISMATCH')
    nodes += N('rn', gx[4], bot, 'warning', 'Not final')
    nodes += N('fi', gx[5], bot, 'lock', 'Final invoice')
    base2 = ''
    base += F.box(1, R4, 257, 104, 'Cut short', 'scissors', badge='DESIGN')
    base += F.box(265, R4, 257, 104, 'Lost record', 'warning', badge='DESIGN')
    base += F.box(529, R4, 258, 104, 'Ingest gap', 'watermark', badge='DESIGN')
    base += F.box(1, R5, 440, 186, 'Relaunch and record', 'refresh')
    base += F.box(449, R5, 338, 186, 'Invoice read', 'api')
    f1 = spread(1, 257, 2); f2 = spread(265, 257, 2); f3 = spread(529, 258, 2)
    y4 = ny(R4)
    nodes += N('f1a', f1[0], y4, 'scissors', 'Cut short', fx=fx_pulse(6, 0))
    nodes += N('f1b', f1[1], y4, 'ledger', 'Record kept', fx=fx_pulse(6, 500))
    nodes += N('f2a', f2[0], y4, 'power', 'Detected loss', fx=fx_pulse(6, 0))
    nodes += N('f2b', f2[1], y4, 'warning', 'ledger_losses', mono=True, fx=fx_pulse(6, 500))
    nodes += N('f3a', f3[0], y4, 'db', 'Ledger replaced', fx=fx_pulse(6, 0))
    nodes += N('f3b', f3[1], y4, 'warning', 'ingest_gaps', mono=True, fx=fx_pulse(6, 500))
    y5 = ny(R5)
    r5 = [50, 132, 214, 296, 378]
    nodes += N('ro', r5[0], y5, 'warning', 'FAILED\nexecution', fx=fx_pulse(7, 0))
    nodes += N('rl', r5[1], y5, 'refresh', 'Relaunch', fx=fx_pulse(7, 400))
    nodes += N('rr', r5[2], y5, 'calc', 'Re-rate\nthe window', fx=fx_pulse(7, 800))
    nodes += N('rc2', r5[3], y5, 'reconcile', 'Reconcile\nagain', fx=fx_pulse(7, 1200))
    nodes += N('irc', r5[4], y5, 'ledger', 'invoice_\nreconciliations', mono=True, fx=fx_pulse(7, 1600))
    v5 = spread(449, 338, 3)
    nodes += N('tn', v5[0], y5, 'client', 'Tenant', fx=fx_pulse(8, 0))
    nodes += N('iap', v5[1], y5, 'api', 'Invoice API', fx=fx_pulse(8, 400))
    nodes += N('tiv', v5[2], y5, 'invoice', 'Own invoice', fx=fx_pulse(8, 800))
    nodes += N('dn', v5[2], y5 + 78, 'warning', 'Other Tenant\n403', fx=fx_pulse(8, 1200))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a, b, dy=-14, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    U = USAGE
    s1 = C('rec', 'spool', color=U, fx=fx_draw(1, 0)) + C('spool', 'sql', color=U, fx=fx_draw(1, 400)) + F.num(*mid('rec', 'spool'), 1)
    s2 = (C('sql', 'exp', color=U, fx=fx_draw(2, 0)) + C('exp', 'pull', color=U, fx=fx_draw(2, 400)) + C('pull', 'api', color=U, fx=fx_draw(2, 800))
          + C('api', 'pgl', color=U, fx=fx_draw(2, 1200)) + F.num(*mid('sql', 'exp'), 2))
    s3 = (C('pgl', 'us', color=U, fx=fx_draw(3, 0))
          + C('us', 'job', 'r', 't', color=U, fx=fx_draw(3, 400), via=[(778, P_['us'][1]), (778, 109), (P_['job'][0] + 18, 109), (P_['job'][0] + 18, P_['job'][1] - 21)]) .replace(f'L{P_["job"][0]:.1f} {P_["job"][1]-21:.1f}"', '"')
          + C('job', 'pgi', color=U, fx=fx_draw(3, 900)) + C('pgi', 'inv', color=U, fx=fx_draw(3, 1300)) + C('inv', 'pay', color=U, fx=fx_draw(3, 1700))
          + C('cj', 'job', color=CTRL, fx=fx_draw(3, 300)) + F.num(*mid('pgl', 'us'), 3))
    s4 = ''
    keys = ['w', 'cu', 'cr', 'bm', 'fr', 'fin']
    for i in range(5):
        s4 += C(keys[i], keys[i + 1], color=U, fx=fx_draw(4, 350 * i))
    s4 += F.num(*mid('w', 'cu'), 4)
    s5 = ''
    def branch(k, o, col, d):
        xm = P_[k][0] + 58
        x0 = P_[k][0] + 21 if k == 'fin' else xm
        return (f'<path d="M{x0} {P_[k][1]} L{xm} {P_[k][1]} L{xm} {P_[o][1]} L{P_[o][0] + 21:.1f} {P_[o][1]}" fill="none" stroke="{col}" stroke-width="1.6" '
                f'marker-end="url(#{F.P}-{"blk" if col == BLOCK else "sta"})"{fx_draw(5, d)}/>')
    for i, (k, o) in enumerate([('cu', 'o1'), ('cr', 'o2'), ('bm', 'mm'), ('fr', 'rn')]):
        s5 += branch(k, o, BLOCK, 300 * i)
    s5 += branch('fin', 'fi', STATE, 1300)
    s5 += F.num(P_['o1'][0] - 34, P_['o1'][1] - 14, 5)
    s6 = (C('f1a', 'f1b', color=BLOCK, fx=fx_draw(6, 0)) + C('f2a', 'f2b', color=BLOCK, fx=fx_draw(6, 0)) + C('f3a', 'f3b', color=BLOCK, fx=fx_draw(6, 0))
          + F.num(*mid('f1a', 'f1b'), 6))
    s7 = (C('ro', 'rl', color=BLOCK, fx=fx_draw(7, 0)) + C('rl', 'rr', color=CTRL, fx=fx_draw(7, 400)) + C('rr', 'rc2', color=CTRL, fx=fx_draw(7, 800))
          + C('rc2', 'irc', color=STATE, fx=fx_draw(7, 1200)) + F.num(*mid('rl', 'rr'), 7))
    s8 = (C('tn', 'iap', color=REQ, fx=fx_draw(8, 0)) + C('iap', 'tiv', color=REQ, fx=fx_draw(8, 400)) + f'<path d="M{(P_["iap"][0] + P_["tiv"][0]) / 2} {P_["iap"][1]} L{(P_["iap"][0] + P_["tiv"][0]) / 2} {P_["dn"][1]} L{P_["dn"][0] - 21:.1f} {P_["dn"][1]}" fill="none" stroke="{BLOCK}" stroke-width="1.6" marker-end="url(#{F.P}-blk)"{fx_draw(8, 800)}/>'
          + F.num(*mid('tn', 'iap'), 8))
    return F.svg('-8 -8 800 744', title, desc, [s1, s2, s3, s4, s5, s6, s7, s8], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
