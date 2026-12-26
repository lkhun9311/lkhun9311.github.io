from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga1'):
    F = Fig(P, tr)
    AWSG = v9lib.AWSG
    R1, R2, R3 = 68, 178, 288
    base = ''
    base += F.box(108, 1, 678, 548, 'AWS account', AWSG + 'AWS-Account_32.svg', color='#232f3e', logo='square')
    base += F.box(118, 34, 658, 372, 'Amazon EKS', ICONS['eks'], color='#ed7100', logo='square')
    base += F.box(1, 66, 98, 112, 'Tenants', 'profile-group')
    base += F.box(1, 292, 98, 252, 'GitHub', 'scm-branch')
    base += F.box(128, R1, 252, 212, 'Gateway', 'route', badge='EKS·GPU')
    base += F.box(388, R1, 170, 102, 'serve-a', 'cube')
    base += F.box(566, R1, 200, 102, 'Operator', 'cog')
    base += F.box(388, R2, 170, 102, 'control-api', 'db', badge='EKS·CPU')
    base += F.box(566, R2, 200, 102, 'billing', 'money', badge='LOCAL')
    base += F.box(128, R3, 120, 102, 'argocd', 'sync')
    base += F.box(256, R3, 170, 102, 'kueue-system', 'layers')
    base += F.box(434, R3, 170, 102, 'train-a', 'gpu-sync', badge='EKS·GPU')
    base += F.box(612, R3, 154, 102, 'Node groups', 'cpu')
    base += F.box(118, 416, 658, 112, 'Managed services and cost safety', 'cloud')
    N = F.node
    y = lambda r: r + 32
    g = spread(128, 252, 3); s = spread(388, 170, 2); o = spread(566, 200, 2)
    nodes = N('tenant', 50, 100, 'client', 'Tenant')
    nodes += N('key', g[0], y(R1), 'key', 'API key', fx=fx_pulse(1, 0))
    nodes += N('pol', g[1], y(R1), 'bucket', 'Tenant policy', fx=fx_pulse(1, 300))
    nodes += N('hold', g[2], y(R1), 'holdcap', 'HoldCap', fx=fx_pulse(1, 600))
    nodes += N('ledger', g[2], y(R2), 'ledger', 'Usage ledger', fx=fx_pulse(2, 0))
    nodes += N('secrets', g[0], y(R2), 'secret', 'API keys')
    nodes += N('prices', g[1], y(R2), 'cm', 'usage-prices')
    nodes += N('esvc', s[0], y(R1), 'svc', 'Engine Service')
    nodes += N('vllm', s[1], y(R1), 'vllm', 'vLLM', fx=fx_pulse(1, 1000))
    nodes += N('oper', o[0], y(R1), 'deploy', 'Operator', fx=fx_pulse(4, 0))
    nodes += N('crds', o[1], y(R1), 'crd', 'CRDs')
    c = spread(388, 170, 2); b = spread(566, 200, 2)
    nodes += N('capi', c[0], y(R2), 'deploy', 'Control API', fx=fx_pulse(2, 700))
    nodes += N('pg', c[1], y(R2), 'postgres', 'PostgreSQL')
    nodes += N('bill', b[0], y(R2), 'kotlin', 'Billing', fx=fx_pulse(3, 700))
    nodes += N('gate', b[1], y(R2), 'invoice', 'Invoice gate', fx=fx_pulse(3, 1300))
    nodes += N('argo', spread(128, 120, 1)[0], y(R3), 'argo', 'Argo CD', fx=fx_pulse(5, 900))
    k = spread(256, 170, 2); t = spread(434, 170, 2); ng = spread(612, 154, 2)
    nodes += N('cq', k[0], y(R3), 'quota', 'ClusterQueue')
    nodes += N('kueue', k[1], y(R3), 'kueue', 'Kueue', fx=fx_pulse(4, 500))
    nodes += N('job', t[0], y(R3), 'job', 'Indexed Job', fx=fx_pulse(4, 900))
    nodes += N('pvc', t[1], y(R3), 'pvc', 'PVC', fx=fx_pulse(4, 1300))
    nodes += N('cpu', ng[0], y(R3), 't3', 'CPU nodes', fade=True)
    nodes += N('gpu', ng[1], y(R3), 'g5', 'GPU nodes')
    nodes += N('repo', 50, 320, 'github', 'Repository')
    nodes += N('actions', 50, 450, 'gha', 'GitHub Actions', fx=fx_pulse(5, 0))
    by = 450
    xs = [118 + 10 + 53 + 106 * i for i in range(6)]
    nodes += N('ecr', xs[0], by, 'ecr', 'ECR', fx=fx_pulse(5, 600))
    nodes += N('evb', xs[1], by, 'evrule', 'EventBridge', fx=fx_pulse(6, 0))
    nodes += N('lam', xs[2], by, 'lambda', 'Lambda', fx=fx_pulse(6, 300))
    nodes += N('ssm', xs[3], by, 'ssm', 'Parameter Store', fx=fx_pulse(6, 600))
    nodes += N('efs', xs[4], by, 'efs', 'EFS', fx=fx_pulse(4, 1700))
    nodes += N('sch', xs[5], by, 'scheduler', 'Scheduler', fx=fx_pulse(6, 900))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a, b, dy=-14, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    s1 = (C('tenant', 'key', color=REQ, fx=fx_draw(1, 0), dashed=True) + C('key', 'secrets', 'b', 't', color=REQ, fx=fx_draw(1, 100), dashed=True) + C('key', 'pol', color=REQ, fx=fx_draw(1, 250))
          + C('pol', 'hold', color=REQ, fx=fx_draw(1, 500)) + C('hold', 'esvc', color=REQ, fx=fx_draw(1, 750))
          + C('esvc', 'vllm', color=REQ, fx=fx_draw(1, 1000)) + F.num(*mid('key', 'pol'), 1))
    s2 = (C('hold', 'ledger', 'b', 't', color=USAGE, fx=fx_draw(2, 0)) + C('prices', 'ledger', color=USAGE, fx=fx_draw(2, 0), dashed=True) + C('ledger', 'capi', color=USAGE, fx=fx_draw(2, 300)) + F.num(*mid('ledger', 'capi', dx=-18), 2))
    s3 = (C('capi', 'pg', color=USAGE, fx=fx_draw(3, 0)) + C('pg', 'bill', color=USAGE, fx=fx_draw(3, 450))
          + C('bill', 'gate', color=USAGE, fx=fx_draw(3, 900)) + F.num(*mid('bill', 'gate'), 3))
    s4 = (C('oper', 'vllm', 'l', 'r', color=CTRL, fx=fx_draw(4, 0))
          + C('kueue', 'job', 'r', 'l', color=CTRL, fx=fx_draw(4, 500)) + C('job', 'pvc', color=STATE, fx=fx_draw(4, 1000))
          + C('pvc', 'efs', 'r', 't', color=STATE, fx=fx_draw(4, 1400), via=[(P_['pvc'][0] + 38, P_['pvc'][1]), (P_['pvc'][0] + 38, 436), (P_['efs'][0], 436)])
          + F.num(*mid('oper', 'vllm', dx=-8), 4))
    s5 = (C('repo', 'actions', 'l', 'l', color=CTRL, fx=fx_draw(5, 0), via=[(14, P_['repo'][1]), (14, P_['actions'][1])])
          + C('actions', 'ecr', color=CTRL, fx=fx_draw(5, 500)) + C('argo', 'repo', 'l', 'r', color=CTRL, fx=fx_draw(5, 900))
          + F.num(*mid('actions', 'ecr', dx=-14), 5))
    s6 = (C('evb', 'lam', color=CTRL, fx=fx_draw(6, 0)) + C('lam', 'ssm', color=CTRL, fx=fx_draw(6, 400))
          + C('sch', 'gpu', 'r', 'r', color=CTRL, fx=fx_draw(6, 800), via=[(771, P_['sch'][1]), (771, P_['gpu'][1])])
          + F.num(*mid('evb', 'lam'), 6))
    return F.svg('-2 -2 792 552', title, desc, [s1, s2, s3, s4, s5, s6], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
