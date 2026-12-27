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
        nodes += N('hold', 500, 45, 'holdcap', 'HoldCap profile', fx=fx_pulse(2, 0))
        nodes += N('svc1', 600, 45, 'svc', 'Shared Engine\nService')
        nodes += N('vl1', 700, 45, 'vllm', 'vLLM', fx=fx_pulse(2, 900))
        nodes += N('rte', 500, 175, 'route', 'Routing profile', fx=fx_pulse(3, 0))
        nodes += N('svcA', 600, 150, 'svc', 'Engine A')
        nodes += N('vlA', 700, 150, 'vllm', 'vLLM A', fx=fx_pulse(3, 900))
        nodes += N('svcB', 600, 215, 'svc', 'Engine B')
        nodes += N('vlB', 700, 215, 'vllm', 'vLLM B', fx=fx_pulse(3, 1100))
        base += nodes
        P_ = F.pos
        def mid(a, b, dy=-14, dx=0):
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
    base += F.box(1, 1, 786, 112, 'Tenant boundary', 'lock-closed', badge='EKS·CPU')
    base += F.box(1, 121, 520, 164, 'Release through Git', 'scm-branch', badge='LOCAL')
    base += F.box(529, 121, 258, 164, 'Gateway HA profile', 'network', badge='LOCAL')
    ty = 35
    tb = spread(1, 786, 6)
    for i, (k, ic, nm) in enumerate([('ns', 'ns', 'Namespace'), ('np', 'netpol', 'NetworkPolicy'), ('psp', 'psp', 'Pod Security'),
                                     ('rq', 'quota', 'ResourceQuota'), ('rl', 'role', 'RBAC Role'), ('ad', 'checklist', 'Admission\npolicy')]):
        nodes += N(k, tb[i], ty, ic, nm, fx=fx_pulse(1, 250 * i))
    ry = 155
    rl = spread(1, 520, 5)
    for i, (k, ic, nm) in enumerate([('rc', 'commit', 'Release commit'), ('ar', 'argo', 'Argo CD'), ('cs', 'svc', 'Canary split'),
                                     ('slo', 'timer', 'SLO gate')]):
        nodes += N(k, rl[i], ry, ic, nm, fx=fx_pulse(2, 250 * i))
    nodes += N('pr', rl[4], ry, 'commit', 'Pass: Promote', fx=fx_pulse(2, 1100))
    nodes += N('rj', rl[4], ry + 66, 'revert', 'Fail: Reject', fx=fx_pulse(2, 1400))
    nodes += N('g1', 590, ry - 2, 'deploy', '', size=30, fx=fx_pulse(3, 0))
    nodes += N('g2', 590, ry + 34, 'deploy', '', size=30, fx=fx_pulse(3, 0))
    nodes += N('g3', 590, ry + 70, 'deploy', 'Gateway x3', size=30, fx=fx_pulse(3, 0))
    nodes += N('rds', 718, ry + 20, 'redis', 'Redis\n(shared bucket)', fx=fx_pulse(3, 500))
    base += nodes
    P_ = F.pos
    def mid(a, b, dy=-14, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    s1 = F.num(tb[0] - 30, ty + 8, 1)
    s2 = (C('rc', 'ar', color=CTRL, fx=fx_draw(2, 0)) + C('ar', 'cs', color=CTRL, fx=fx_draw(2, 300)) + C('cs', 'slo', color=CTRL, fx=fx_draw(2, 600))
          + C('slo', 'rj', 'r', 'l', color=BLOCK, fx=fx_draw(2, 1300), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['rj'][1])])
          + C('slo', 'pr', 'r', 'l', color=CTRL, fx=fx_draw(2, 900), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['pr'][1])])
          + F.num(*mid('rc', 'ar'), 2))
    s3 = (''.join(C(g, 'rds', 'r', 'l', color=CTRL, fx=fx_draw(3, 0), via=[(660, P_[g][1]), (660, P_['rds'][1])]) for g in ('g1', 'g2', 'g3'))
          + F.num(634, P_['g2'][1] - 14, 3))
    return F.svg('-8 -8 800 304', title, desc, [s1, s2, s3], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga2'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
