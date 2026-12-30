from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga4'):
    """part 'a' draws the usage path, 'b' the invoice gate and the restart, 'c' the Tenant invoice read and the design-only cases."""
    F = Fig(P, tr)
    N = F.node
    base = ''
    nodes = ''
    ny = lambda r: r + 34
    U = USAGE
    if part == 'a':
        R1, R2 = 1, 163
        base += F.box(1, R1, 390, 146, 'Gateway', 'route', badge='EKS·GPU')
        base += F.box(399, R1, 388, 146, 'control-api', 'db', badge='EKS·GPU')
        base += F.box(1, R2, 290, 128, 'Rating inputs', 'tag')
        base += F.box(299, R2, 488, 128, 'billing', 'money', badge='EKS·GPU')
        g = spread(1, 390, 4); c = spread(399, 388, 4); p = spread(1, 290, 3); b = spread(299, 488, 4)
        nodes += N('rec', g[0], ny(R1), 'ledger', 'Usage record', fx=fx_pulse(1, 0))
        nodes += N('spool', g[1], ny(R1), 'spool', 'Disk spool\n(optional)', fx=fx_pulse(1, 400))
        nodes += N('sql', g[2], ny(R1), 'db', 'SQLite ledger', fx=fx_pulse(1, 800))
        nodes += N('exp', g[3], ny(R1), 'watermark', 'Export with\nwatermark', fx=fx_pulse(2, 0))
        nodes += N('pull', c[0], ny(R1), 'sync', 'UsagePuller', fx=fx_pulse(2, 500))
        nodes += N('api', c[1] - 4, ny(R1), 'deploy', 'Control API\ncursor per\nsource', fx=fx_pulse(2, 900))
        nodes += N('pgl', c[2] - 8, ny(R1), 'postgres', 'PostgreSQL', fx=fx_pulse(2, 1300))
        nodes += N('us', c[3] - 8, ny(R1), 'grpc', 'UsageService\nTLS, signed\ntokens', fx=fx_pulse(3, 0))
        nodes += N('tp', p[0] + 6, ny(R2) + 8, 'tag', 'token_prices\n(versioned)')
        nodes += N('fx', p[1] + 14, ny(R2) + 8, 'money', 'fx_rates')
        nodes += N('cj', p[2], ny(R2), 'cronjob', 'billing-rate')
        nodes += N('job', b[0], ny(R2), 'kotlin', 'rateUsageJob\none closed\nwindow', fx=fx_pulse(3, 700))
        nodes += N('pgi', b[1], ny(R2), 'postgres', 'PostgreSQL', fx=fx_pulse(3, 1100))
        nodes += N('inv', b[2], ny(R2), 'invoice', 'Invoice lines\nand invoice', fx=fx_pulse(3, 1500))
        nodes += N('pay', b[3], ny(R2), 'money', 'USD then KRW')
    elif part == 'b':
        R3, R5 = 1, 211
        base += F.box(1, R3, 786, 202, 'Invoice gate: checks in order', 'checklist', badge='EKS·GPU', note='Re-scored 2026-12-26')
        base += F.box(1, R5, 786, 110, 'Relaunch and record', 'refresh')
        gx = spread(1, 786, 6)
        top, bot = ny(R3), ny(R3) + 92
        checks = [('w', 'invoice', 'Window closed'), ('cu', 'timer', 'Caught up'), ('cr', 'calc', 'Counts resolved'),
                  ('bm', 'reconcile', 'Billed = metered'), ('fr', 'money', 'FX rate fresh'), ('fin', 'checklist', 'FINAL')]
        for i, (k, ic, nm) in enumerate(checks):
            nodes += N(k, gx[i], top, ic, nm, fx=fx_pulse(1 if i < 5 else 2, 400 * i if i < 5 else 0))
        nodes += N('w0', gx[0], bot, 'job', 'One closed\nwindow per run')
        nodes += N('o1', gx[1], bot, 'warning', 'OPEN\nledger behind')
        nodes += N('o2', gx[2], bot, 'warning', 'OPEN\ncounts missing')
        nodes += N('mm', gx[3], bot, 'warning', 'MISMATCH')
        nodes += N('rn', gx[4], bot, 'warning', 'Not final')
        nodes += N('fi', gx[5], bot, 'lock', 'Final invoice')
        y5 = ny(R5)
        r5 = spread(1, 786, 5)
        nodes += N('ro', r5[0], y5, 'warning', 'FAILED\nexecution', fx=fx_pulse(3, 0))
        nodes += N('rl', r5[1], y5, 'refresh', 'Relaunch', fx=fx_pulse(3, 400))
        nodes += N('rr', r5[2], y5, 'calc', 'Re-rate\nthe window', fx=fx_pulse(3, 800))
        nodes += N('rc2', r5[3], y5, 'reconcile', 'Reconcile\nagain', fx=fx_pulse(3, 1200))
        nodes += N('irc', r5[4], y5, 'ledger', 'invoice_\nreconciliations', mono=True, fx=fx_pulse(3, 1600))
    else:
        R5, R4 = 1, 181
        base += F.box(1, R5, 786, 170, 'Invoice read', 'api')
        base += F.box(1, R4, 257, 110, 'Cut short', 'scissors', badge='LOCAL')
        base += F.box(265, R4, 257, 110, 'Lost record', 'warning', badge='DESIGN')
        base += F.box(529, R4, 258, 110, 'Ingest gap', 'watermark', badge='EKS·GPU')
        y5 = ny(R5)
        v5 = spread(1, 786, 3)
        nodes += N('tn', v5[0], y5 + 34, 'client', 'Tenant', fx=fx_pulse(1, 0))
        nodes += N('iap', v5[1], y5 + 34, 'api', 'Invoice API', fx=fx_pulse(1, 400))
        nodes += N('tiv', v5[2], y5, 'invoice', 'Own invoice', fx=fx_pulse(1, 800))
        nodes += N('dn', v5[2], y5 + 62, 'warning', 'Another Tenant\'s\ninvoice: 403', fx=fx_pulse(1, 1200))
        f1 = spread(1, 257, 2); f2 = spread(265, 257, 2); f3 = spread(529, 258, 2)
        y4 = ny(R4)
        nodes += N('f1a', f1[0], y4, 'scissors', 'Cut short', fx=fx_pulse(2, 0))
        nodes += N('f1b', f1[1], y4, 'ledger', 'Outcome and\nengine count kept', fx=fx_pulse(2, 500))
        nodes += N('f2a', f2[0], y4, 'power', 'Detected loss', fx=fx_pulse(2, 0))
        nodes += N('f2b', f2[1], y4, 'warning', 'ledger_losses', mono=True, fx=fx_pulse(2, 500))
        nodes += N('f3a', f3[0], y4, 'db', 'Ledger replaced', fx=fx_pulse(2, 0))
        nodes += N('f3b', f3[1], y4, 'warning', 'ingest_gaps', mono=True, fx=fx_pulse(2, 500))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a, b, dy=0, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    if part == 'a':
        s1 = f'<path d="M{P_["rec"][0]} {P_["rec"][1] + 40} L{P_["rec"][0]} 128 L{P_["sql"][0]} 128 L{P_["sql"][0]} {P_["sql"][1] + 42}" fill="none" stroke="{U}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 0)}/>' + C('rec', 'spool', color=U, dashed=True, fx=fx_draw(1, 0)) + C('spool', 'sql', color=U, dashed=True, fx=fx_draw(1, 400)) + F.num(*mid('rec', 'spool'), 1)
        s2 = (C('sql', 'exp', color=U, fx=fx_draw(2, 0)) + C('exp', 'pull', color=U, fx=fx_draw(2, 400)) + C('pull', 'api', color=U, fx=fx_draw(2, 800))
              + C('api', 'pgl', color=U, fx=fx_draw(2, 1200)) + F.num(*mid('sql', 'exp'), 2))
        s3 = (C('pgl', 'us', color=U, fx=fx_draw(3, 0))
              + C('us', 'job', 'r', 't', color=U, fx=fx_draw(3, 400), via=[(778, P_['us'][1]), (778, R2 - 8), (P_['job'][0] + 18, R2 - 8), (P_['job'][0] + 18, P_['job'][1] - 21)]).replace(f'L{P_["job"][0]:.1f} {P_["job"][1]-21:.1f}"', '"')
              + C('job', 'pgi', color=U, fx=fx_draw(3, 900)) + C('pgi', 'inv', color=U, fx=fx_draw(3, 1300)) + C('inv', 'pay', color=U, fx=fx_draw(3, 1700))
              + C('cj', 'job', color=CTRL, fx=fx_draw(3, 300)) + F.num(*mid('pgl', 'us'), 3)
              + F.pill(P_['us'][0] + 32, 122, 'LOCAL', steps='3'))
        lane = R2 + 27
        s3 += (f'<path d="M{P_["tp"][0]} {P_["tp"][1] - 21} L{P_["tp"][0]} {lane} L{P_["job"][0] - 12} {lane} L{P_["job"][0] - 12} {P_["job"][1] - 21}" fill="none" stroke="{U}" stroke-width="1.6" marker-end="url(#{F.P}-use)"' + fx_draw(3, 300) + '/>'
               + f'<path d="M{P_["fx"][0]} {P_["fx"][1] - 21} L{P_["fx"][0]} {lane}" fill="none" stroke="{U}" stroke-width="1.6"' + fx_draw(3, 300) + '/>')
        return F.svg('-8 -8 800 300', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    if part == 'b':
        def branch(k, o, col, d):
            # A failed check drops straight to its own outcome, so the branch leaves the check and not the line after it.
            x = P_[k][0]
            return (f'<path d="M{x} {P_[k][1] + 38} L{x} {P_[o][1] - 21}" fill="none" stroke="{col}" stroke-width="1.6" '
                    f'marker-end="url(#{F.P}-{"blk" if col == BLOCK else "sta"})"{fx_draw(2, d)}/>')
        keys = ['w', 'cu', 'cr', 'bm', 'fr', 'fin']
        s1 = ''
        for i in range(5):
            s1 += C(keys[i], keys[i + 1], color=U, fx=fx_draw(1, 350 * i))
        s1 += F.num(*mid('w', 'cu', dy=-16), 1)
        s2 = ''
        for i, (k, o) in enumerate([('cu', 'o1'), ('cr', 'o2'), ('bm', 'mm'), ('fr', 'rn')]):
            s2 += branch(k, o, BLOCK, 300 * i)
        s2 += branch('fin', 'fi', STATE, 1300)
        s1 = (f'<path d="M{P_["w0"][0]} {P_["w0"][1] - 21} L{P_["w0"][0]} {P_["w"][1] + 38}" fill="none" stroke="{U}" stroke-width="1.6" marker-end="url(#{F.P}-use)"{fx_draw(1, 0)}/>') + s1
        s2 += F.num(P_['o1'][0] - 16, (P_['cu'][1] + 38 + P_['o1'][1] - 21) / 2, 2)
        s3 = (C('ro', 'rl', color=BLOCK, fx=fx_draw(3, 0)) + C('rl', 'rr', color=CTRL, fx=fx_draw(3, 400)) + C('rr', 'rc2', color=CTRL, fx=fx_draw(3, 800))
              + C('rc2', 'irc', color=STATE, fx=fx_draw(3, 1200)) + F.num(*mid('rl', 'rr', dy=-16), 3))
        return F.svg('-8 -8 800 330', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    xm = P_['iap'][0] + 62  # near Invoice API so the red note has room before the warning icon
    s1 = (C('tn', 'iap', color=REQ, fx=fx_draw(1, 0)) + f'<path d="M{P_["iap"][0] + 21} {P_["iap"][1]} L{xm} {P_["iap"][1]} L{xm} {P_["tiv"][1]} L{P_["tiv"][0] - 21:.1f} {P_["tiv"][1]}" fill="none" stroke="{REQ}" stroke-width="1.6" marker-end="url(#{F.P}-req)"{fx_draw(1, 400)}/>'
          + f'<path d="M{xm} {P_["iap"][1]} L{xm} {P_["dn"][1]} L{P_["dn"][0] - 21:.1f} {P_["dn"][1]}" fill="none" stroke="{BLOCK}" stroke-width="1.6" marker-end="url(#{F.P}-blk)"{fx_draw(1, 800)}/>'
          + f'<text x="{(P_["tn"][0] + P_["iap"][0]) / 2}" y="{P_["iap"][1] - 16}" font-size="12.8" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" fill="{INK}" text-anchor="middle">GET /invoices/{{tenant}}</text>'
          + f'<text x="{P_["iap"][0]}" y="156" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(F.tr("An administrator can read every Tenant invoice"), quote=False)}</text>'
          + f'<text x="{xm + 8}" y="{P_["dn"][1] - 6}" font-size="13" fill="{BLOCK}">{html.escape(F.tr("run not confirmed"), quote=False)}</text>'
          + F.num(*mid('tn', 'iap'), 1))
    s2 = (C('f1a', 'f1b', color=STATE, fx=fx_draw(2, 0)) + C('f2a', 'f2b', color=BLOCK, fx=fx_draw(2, 0)) + C('f3a', 'f3b', color=BLOCK, fx=fx_draw(2, 0))
          + F.num(*mid('f1a', 'f1b'), 2) + F.num(*mid('f2a', 'f2b'), 2) + F.num(*mid('f3a', 'f3b'), 2))
    return F.svg('-8 -8 800 300', title, desc, [s1, s2], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga4a'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
