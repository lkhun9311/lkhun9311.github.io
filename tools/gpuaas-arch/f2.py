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
        nodes += N('tenant', 52, my, 'client', 'Tenant', fx=fx_pulse(1, 0))
        nodes += N('key', 138, my, 'key', 'API key', fx=fx_pulse(1, 300))
        nodes += N('pol', 228, my, 'bucket', 'Tenant policy', fx=fx_pulse(1, 600))
        nodes += N('hold', 340, 45, 'holdcap', 'HoldCap\nprofile', fx=fx_pulse(2, 0))
        nodes += N('rte', 340, 175, 'route', 'Routing\nprofile', fx=fx_pulse(3, 0))
        # The in-flight cap is the last check before an Engine, after admission and routing.
        nodes += N('cap', 462, my, 'filter', 'In-flight cap', fx=fx_pulse(4, 0))
        nodes += N('svc1', 600, 45, 'svc', 'Shared Engine\nService')
        nodes += N('vl1', 710, 45, 'vllm', 'vLLM', fx=fx_pulse(2, 900))
        nodes += N('svcA', 600, 150, 'svc', 'Engine A')
        nodes += N('vlA', 710, 150, 'vllm', 'vLLM A', fx=fx_pulse(3, 900))
        nodes += N('svcB', 600, 215, 'svc', 'Engine B')
        nodes += N('vlB', 710, 215, 'vllm', 'vLLM B', fx=fx_pulse(3, 1100))
        base += nodes
        base += F.pill(462 + PILLW['LOCAL'] / 2, my + 86, 'LOCAL', steps='4')
        P_ = F.pos
        def mid(a, b, dy=0, dx=0):
            return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
        cyc = P_['cap'][1]
        xi, xo = 404, 524
        s1 = (C('tenant', 'key', fx=fx_draw(1, 0)) + C('key', 'pol', fx=fx_draw(1, 300)) + F.num(*mid('tenant', 'key', dy=-16), 1))
        s2 = (C('pol', 'hold', 'r', 'l', fx=fx_draw(2, 0), via=[(284, cyc), (284, P_['hold'][1])])
              + C('hold', 'cap', 'r', 'l', fx=fx_draw(2, 300), via=[(xi, P_['hold'][1]), (xi, cyc)])
              + C('cap', 'svc1', 'r', 'l', fx=fx_draw(2, 600), via=[(xo, cyc), (xo, P_['svc1'][1])])
              + C('svc1', 'vl1', fx=fx_draw(2, 900)) + F.num(284, 74, 2))
        s3 = (C('pol', 'rte', 'r', 'l', fx=fx_draw(3, 0), via=[(284, cyc), (284, P_['rte'][1])])
              + C('rte', 'cap', 'r', 'l', fx=fx_draw(3, 300), via=[(xi, P_['rte'][1]), (xi, cyc)])
              + C('cap', 'svcA', 'r', 'l', fx=fx_draw(3, 600), via=[(xo, cyc), (xo, P_['svcA'][1])])
              + C('cap', 'svcB', 'r', 'l', fx=fx_draw(3, 600), via=[(xo, cyc), (xo, P_['svcB'][1])])
              + C('svcA', 'vlA', fx=fx_draw(3, 900)) + C('svcB', 'vlB', fx=fx_draw(3, 900)) + F.num(284, 166, 3))
        s4 = F.num(462, my - 22, 4)
        return F.svg('-8 -8 800 288', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)
    from f7 import card
    # The Tenant boundary: one template rendered into the same bundle for every Tenant Namespace, with the two scored runs below it.
    base += F.box(1, 1, 786, 250, 'Tenant boundary', 'lock-closed')
    D0 = 258
    base += F.box(1, D0, 520, 238, 'Release through Git', 'scm-branch', badge='LOCAL')
    base += F.box(529, D0, 258, 238, 'Gateway HA profile', 'network', badge='LOCAL')
    bundle = [('np', 'netpol', 'Network\nPolicy\ndefault deny'), ('psp', 'psp', 'Pod\nSecurity\nbaseline'), ('rq', 'quota', 'Resource\nQuota'),
              ('rl', 'role', 'RBAC\nRole'), ('lr', 'limits', 'Limit\nRange')]
    ty = 70
    ax, aw, bx, bw = 122, 400, 590, 186
    for x0, w, name in [(ax, aw, 'Namespace of Tenant A'), (bx, bw, 'Namespace of Tenant B')]:
        base += (f'<rect x="{x0}" y="36" width="{w}" height="126" rx="6" fill="none" stroke="{SITE}" stroke-width="1.2" stroke-dasharray="6 4"/>'
                 f'<text x="{x0 + 10}" y="54" font-size="13" font-weight="600" fill="{INK}">{html.escape(tr(name), quote=False)}</text>')
    nodes += N('tpl', 60, ty, 'commit', 'Bundle\ntemplate\nin Git', fx=fx_pulse(1, 0))
    # Uneven columns: the three-line Network Policy label needs the widest column.
    xs = [ax + d for d in (50, 130, 206, 280, 354)]
    for i, (k, ic, nm) in enumerate(bundle):
        nodes += N(k, xs[i], ty, ic, nm, fx=fx_pulse(1, 250 * i))
    nodes += N('same', bx + bw / 2, ty, 'checklist', 'Same five\nobjects', fx=fx_pulse(1, 1000))
    cyb = ty + 17
    render = (f'<path d="M81 {cyb} L{ax - 4} {cyb}" fill="none" stroke="{CTRL}" stroke-width="1.6" marker-end="url(#{F.P}-ctl)"{fx_draw(1, 0)}/>'
              f'<path d="M60 {ty + 88} L60 172 L{bx + bw / 2} 172 L{bx + bw / 2} 165" fill="none" stroke="{CTRL}" stroke-width="1.6" marker-end="url(#{F.P}-ctl)"{fx_draw(1, 300)}/>'
              f'<path d="M{ax + aw} {cyb + 14} L{bx - 4} {cyb + 14}" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(1, 900)}/>'
              f'<text x="{(ax + aw + bx) / 2}" y="{cyb + 6}" font-size="13" fill="{BLOCK}" text-anchor="middle">{html.escape(tr("denied"), quote=False)}</text>')
    res = (card(132, 190, 316, 48, [tr('Contract run'), tr('2026-12-13, PASS, 116')], color='#3F8624')
           + F.pill(132 + 316 - 8, 194, 'EKS·GPU', steps='1')
           + card(460, 190, 316, 48, [tr('Attack suite'), tr('2026-12-11, FAIL, 88 of 92 passed')], color=BLOCK)
           + F.pill(460 + 316 - 8, 194, 'EKS·CPU', steps='1')
           + f'<text x="14" y="211" font-size="13" font-weight="600" fill="{INK}">{html.escape(tr("Boundary runs"), quote=False)}</text>')
    ry = 34 + D0
    rl = spread(1, 520, 5)
    for i, (k, ic, nm) in enumerate([('rc', 'commit', 'Release commit'), ('ar', 'argo', 'Argo CD'), ('cs', 'svc', 'Canary split'),
                                     ('slo', 'timer', 'SLO gate')]):
        nodes += N(k, rl[i], ry, ic, nm, fx=fx_pulse(2, 250 * i))
    nodes += N('pr', rl[4], ry, 'commit', 'Promote\nby commit', fx=fx_pulse(2, 1100))
    nodes += N('rj', rl[4], ry + 84, 'revert', 'Reject by\ngit revert', fx=fx_pulse(2, 1400))
    nodes += N('g1', 590, ry - 2, 'deploy', '', size=30, fx=fx_pulse(3, 0))
    nodes += N('g2', 590, ry + 34, 'deploy', '', size=30, fx=fx_pulse(3, 0))
    nodes += N('g3', 590, ry + 70, 'deploy', 'Gateway x3', size=30, fx=fx_pulse(3, 0))
    nodes += N('rds', 728, ry + 20, 'redis', 'Redis\n(Tenant buckets)', fx=fx_pulse(3, 500))
    base += nodes
    P_ = F.pos
    def mid(a, b, dy=0, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    s1 = render + res.replace('data-fz="s:1"', 'data-f="1"') + F.num((81 + ax - 4) / 2, cyb - 16, 1)
    s2 = (C('rc', 'ar', color=CTRL, fx=fx_draw(2, 0)) + C('ar', 'cs', color=CTRL, fx=fx_draw(2, 300)) + C('cs', 'slo', color=CTRL, fx=fx_draw(2, 600))
          + C('slo', 'rj', 'r', 'l', color=BLOCK, dashed=True, fx=fx_draw(2, 1300), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['rj'][1])])
          + C('slo', 'pr', 'r', 'l', color=CTRL, dashed=True, fx=fx_draw(2, 900), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['pr'][1])])
          + F.num(*mid('rc', 'ar', dy=-16), 2))
    # A HoldCap, PrefixAffinity or PendingPrefill backend is refused in this profile, because that state lives in one Gateway process.
    cy0 = ry + 70 + 30 + 15 + 6
    s3 = (''.join(C(g, 'rds', 'r', 'l', color=CTRL, fx=fx_draw(3, 0), via=[(660, P_[g][1]), (660, P_['rds'][1])]) for g in ('g1', 'g2', 'g3'))
          + f'<path d="M590 {cy0} L590 {cy0 + 20}" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(3, 600)}/>'
          + card(537, cy0 + 24, 242, 60, [tr('HoldCap, PrefixAffinity or'), tr('PendingPrefill backend'), '503 single_gateway_required'], color=BLOCK, bold_first=False, fs=12.8)
          + F.num(682, P_['rds'][1] - 16, 3))
    return F.svg('-8 -8 800 514', title, desc, [s1, s2, s3], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga2'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
