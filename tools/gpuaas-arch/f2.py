from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga2'):
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 786, 272, 'Two serving profiles behind one gateway', 'route', badge='EKS·GPU')
    base += F.box(1, 281, 520, 104, 'Tenant boundary', 'lock-closed', color='#c0392b', badge='EKS·CPU')
    base += F.box(529, 281, 258, 104, 'Gateway HA profile', 'network', badge='LOCAL')
    base += F.box(1, 393, 520, 164, 'Release through Git', 'scm-branch', badge='LOCAL')
    base += F.box(529, 393, 258, 164, 'Co-host on one A10G', 'gpu-card', fade=True, badge='DESIGN')
    N = F.node
    nodes = ''
    my = 103
    nodes += N('tenant', 70, my, 'client', 'Tenant', fx=fx_pulse(1, 0))
    nodes += N('key', 175, my, 'key', 'API key', fx=fx_pulse(1, 300))
    nodes += N('pol', 280, my, 'bucket', 'Tenant policy', fx=fx_pulse(1, 600))
    nodes += N('cap', 385, my, 'filter', 'In-flight cap', fx=fx_pulse(1, 900))
    nodes += N('hold', 500, 45, 'holdcap', 'HoldCap profile', fx=fx_pulse(2, 0))
    nodes += N('svc1', 600, 45, 'svc', 'Engine Service')
    nodes += N('vl1', 700, 45, 'vllm', 'vLLM', fx=fx_pulse(2, 900))
    nodes += N('rte', 500, 175, 'route', 'Routing profile', fx=fx_pulse(3, 0))
    nodes += N('svcA', 600, 150, 'svc', 'Engine A')
    nodes += N('vlA', 700, 150, 'vllm', 'vLLM A', fx=fx_pulse(3, 900))
    nodes += N('svcB', 600, 215, 'svc', 'Engine B')
    nodes += N('vlB', 700, 215, 'vllm', 'vLLM B', fx=fx_pulse(3, 1100))
    tb = spread(1, 520, 6)
    ty = 315
    for i, (k, ic, nm) in enumerate([('ns', 'ns', 'Namespace'), ('np', 'netpol', 'NetworkPolicy'), ('psp', 'psp', 'Pod Security'),
                                     ('rq', 'quota', 'ResourceQuota'), ('rl', 'role', 'RBAC Role'), ('ad', 'checklist', 'Admission\npolicy')]):
        nodes += N(k, tb[i], ty, ic, nm, fx=fx_pulse(4, 250 * i))
    ha = spread(529, 258, 2)
    nodes += N('gw3', ha[0], ty, 'deploy', 'Gateway x3', fx=fx_pulse(6, 0))
    nodes += N('rds', ha[1], ty, 'redis', 'Redis', fx=fx_pulse(6, 500))
    rl = spread(1, 520, 5)
    ry = 427
    for i, (k, ic, nm) in enumerate([('rc', 'commit', 'Release commit'), ('ar', 'argo', 'Argo CD'), ('cs', 'svc', 'Canary split'),
                                     ('slo', 'timer', 'SLO gate')]):
        nodes += N(k, rl[i], ry, ic, nm, fx=fx_pulse(5, 250 * i))
    nodes += N('pr', rl[4], ry, 'commit', 'Pass: Promote', fx=fx_pulse(5, 1100))
    nodes += N('rj', rl[4], ry + 66, 'revert', 'Fail: Reject', fx=fx_pulse(5, 1400))
    co = spread(529, 258, 3)
    nodes += N('c1', co[0], ry, 'vllm', 'vLLM stable', fade=True)
    nodes += N('c2', co[1], ry, 'vllm', 'vLLM canary', fade=True)
    nodes += N('c3', co[2], ry, 'checklist', 'Co-host judge', fade=True)
    base += nodes
    P_ = F.pos
    C = F.conn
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
    s4 = F.num(tb[0] - 30, ty + 8, 4)
    s5 = (C('rc', 'ar', color=CTRL, fx=fx_draw(5, 0)) + C('ar', 'cs', color=CTRL, fx=fx_draw(5, 300)) + C('cs', 'slo', color=CTRL, fx=fx_draw(5, 600))
          + C('slo', 'rj', 'r', 'l', color=BLOCK, fx=fx_draw(5, 1300), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['rj'][1])])
          + C('slo', 'pr', 'r', 'l', color=CTRL, fx=fx_draw(5, 900), via=[(P_['slo'][0] + 52, P_['slo'][1]), (P_['slo'][0] + 52, P_['pr'][1])])
          + F.num(*mid('rc', 'ar'), 5))
    s6 = (C('gw3', 'rds', color=CTRL, fx=fx_draw(6, 0)) + F.num(*mid('gw3', 'rds'), 6))
    return F.svg('-8 -8 800 578', title, desc, [s1, s2, s3, s4, s5, s6], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
