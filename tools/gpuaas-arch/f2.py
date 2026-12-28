from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga2'):
    """part 'a' draws the two serving profiles, 'b' the Tenant boundary, the release path and the Gateway HA profile."""
    F = Fig(P, tr)
    N = F.node
    C = F.conn
    base = ''
    nodes = ''
    my = 103
    if part == 'a':
        base += F.box(1, 1, 786, 272, 'Two serving profiles behind one gateway', 'route', badge='EKS·GPU')
        nodes += N('tenant', 70, my, 'client', 'Tenant', fx=fx_pulse(1, 0))
        nodes += N('key', 175, my, 'key', 'API key', fx=fx_pulse(1, 300))
        nodes += N('pol', 280, my, 'bucket', 'Tenant policy', fx=fx_pulse(1, 600))
        nodes += N('cap', 385, my, 'filter', 'In-flight cap', fx=fx_pulse(1, 900))
        nodes += N('hold', 500, 45, 'holdcap', 'HoldCap\nprofile', fx=fx_pulse(2, 0))
        nodes += N('svc1', 600, 45, 'svc', 'Shared Engine\nService')
        nodes += N('vl1', 700, 45, 'vllm', 'vLLM', fx=fx_pulse(2, 900))
        nodes += N('rte', 500, 175, 'route', 'Routing\nprofile', fx=fx_pulse(3, 0))
        nodes += N('svcA', 600, 150, 'svc', 'Engine A')
        nodes += N('vlA', 700, 150, 'vllm', 'vLLM A', fx=fx_pulse(3, 900))
        nodes += N('svcB', 600, 215, 'svc', 'Engine B')
        nodes += N('vlB', 700, 215, 'vllm', 'vLLM B', fx=fx_pulse(3, 1100))
        base += nodes
        P_ = F.pos
        def mid(a, b, dy=0, dx=0):
            return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
        cyc = P_['cap'][1]
        s1 = (C('tenant', 'key', fx=fx_draw(1, 0)) + C('key', 'pol', fx=fx_draw(1, 300)) + C('pol', 'cap', fx=fx_draw(1, 600))
              + F.num(*mid('tenant', 'key'), 1))
        s2 = (C('cap', 'hold', 'r', 'l', fx=fx_draw(2, 0), via=[(450, cyc), (450, P_['hold'][1])]) + C('hold', 'svc1', fx=fx_draw(2, 500))
              + C('svc1', 'vl1', fx=fx_draw(2, 900)) + F.num(*mid('hold', 'svc1'), 2))
        s3 = (C('cap', 'rte', 'r', 'l', fx=fx_draw(3, 0), via=[(450, cyc), (450, P_['rte'][1])])
              + C('rte', 'svcA', 'r', 'l', fx=fx_draw(3, 500), via=[(550, P_['rte'][1]), (550, P_['svcA'][1])])
              + C('rte', 'svcB', 'r', 'l', fx=fx_draw(3, 500), via=[(550, P_['rte'][1]), (550, P_['svcB'][1])])
              + C('svcA', 'vlA', fx=fx_draw(3, 900)) + C('svcB', 'vlB', fx=fx_draw(3, 900)) + F.num(*mid('rte', 'svcA', dx=-16, dy=-18), 3))
        return F.svg('-8 -8 800 288', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    from f7 import card
    # The Tenant boundary: the same bundle in every Tenant Namespace, with the two scored runs below it.
    base += F.box(1, 1, 786, 236, 'Tenant boundary', 'lock-closed')
    D0 = 126
    base += F.box(1, 121 + D0, 520, 184, 'Release through Git', 'scm-branch', badge='LOCAL')
    base += F.box(529, 121 + D0, 258, 184, 'Gateway HA profile', 'network', badge='LOCAL')
    bundle = [('np', 'netpol', 'Network\nPolicy\ndefault deny'), ('psp', 'psp', 'Pod\nSecurity\nbaseline'), ('rq', 'quota', 'Resource\nQuota'),
              ('rl', 'role', 'RBAC\nRole'), ('ad', 'checklist', 'Admission\npolicy')]
    ty = 70
    for t, (x0, name) in enumerate([(12, 'Namespace of Tenant A'), (400, 'Namespace of Tenant B')]):
        w = 376
        base += (f'<rect x="{x0}" y="36" width="{w}" height="126" rx="6" fill="none" stroke="{SITE}" stroke-width="1.2" stroke-dasharray="6 4"/>'
                 f'<text x="{x0 + 10}" y="54" font-size="13" font-weight="600" fill="{INK}">{html.escape(tr(name), quote=False)}</text>')
        # Uneven columns: the three-line Network Policy label needs the widest column.
        xs = [x0 + d for d in (50, 130, 204, 268, 332)]
        for i, (k, ic, nm) in enumerate(bundle):
            nodes += N(k + str(t), xs[i], ty, ic, nm, fx=fx_pulse(1, 250 * i))
    res = (card(132, 176, 316, 48, [tr('Contract run'), tr('2026-12-13, PASS, 116')], color='#3F8624')
           + F.pill(132 + 316 - 8, 180, 'EKS·GPU', steps='1')
           + card(460, 176, 316, 48, [tr('Attack suite'), tr('2026-12-11, FAIL, 88 of 92 passed')], color=BLOCK)
           + F.pill(460 + 316 - 8, 180, 'EKS·CPU', steps='1')
           + f'<text x="14" y="197" font-size="13" font-weight="600" fill="{INK}">{html.escape(tr("Boundary runs"), quote=False)}</text>')
    ry = 155 + D0
    rl = spread(1, 520, 5)
    for i, (k, ic, nm) in enumerate([('rc', 'commit', 'Release commit'), ('ar', 'argo', 'Argo CD'), ('cs', 'svc', 'Canary split'),
                                     ('slo', 'timer', 'SLO gate')]):
        nodes += N(k, rl[i], ry, ic, nm, fx=fx_pulse(2, 250 * i))
    nodes += N('pr', rl[4], ry, 'commit', 'Promote\nby commit', fx=fx_pulse(2, 1100))
    nodes += N('rj', rl[4], ry + 72, 'revert', 'Reject by\ngit revert', fx=fx_pulse(2, 1400))
    nodes += N('g1', 590, ry - 2, 'deploy', '', size=30, fx=fx_pulse(3, 0))
    nodes += N('g2', 590, ry + 34, 'deploy', '', size=30, fx=fx_pulse(3, 0))
    nodes += N('g3', 590, ry + 70, 'deploy', 'Gateway x3', size=30, fx=fx_pulse(3, 0))
    nodes += N('rds', 728, ry + 20, 'redis', 'Redis\n(Tenant buckets)', fx=fx_pulse(3, 500))
    base += nodes
    P_ = F.pos
    def mid(a, b, dy=0, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    s1 = res.replace('data-fz="s:1"', 'data-f="1"') + F.num(184, 14, 1)
    s2 = (C('rc', 'ar', color=CTRL, fx=fx_draw(2, 0)) + C('ar', 'cs', color=CTRL, fx=fx_draw(2, 300)) + C('cs', 'slo', color=CTRL, fx=fx_draw(2, 600))
          + C('slo', 'rj', 'r', 'l', color=BLOCK, dashed=True, fx=fx_draw(2, 1300), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['rj'][1])])
          + C('slo', 'pr', 'r', 'l', color=CTRL, dashed=True, fx=fx_draw(2, 900), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['pr'][1])])
          + F.num(*mid('rc', 'ar'), 2))
    s3 = (''.join(C(g, 'rds', 'r', 'l', color=CTRL, fx=fx_draw(3, 0), via=[(660, P_[g][1]), (660, P_['rds'][1])]) for g in ('g1', 'g2', 'g3'))
          + F.num(682, P_['rds'][1], 3))
    return F.svg('-8 -8 800 450', title, desc, [s1, s2, s3], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga2'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
