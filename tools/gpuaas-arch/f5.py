from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga5'):
    F = Fig(P, tr)
    base = ''
    R1, R2, R3, R4 = 1, 113, 225, 397
    base += F.box(1, R1, 490, 104, 'Build and publish from main', 'scm-branch')
    base += F.box(498, R1, 289, 104, 'Digest record and sync', 'argo', badge='DESIGN')
    base += F.box(1, R2, 296, 104, 'Rollback commit', 'undo', badge='LOCAL')
    base += F.box(303, R2, 180, 104, 'Sync back', 'argo', badge='DESIGN')
    base += F.box(491, R2, 296, 104, 'Terraform roots', 'layers', fade=True)
    base += F.box(1, R3, 445, 164, 'Session guards: before GPU work', 'timer', badge='EKS·GPU')
    base += F.box(454, R3, 333, 164, 'Session guards: after GPU work', 'timer')
    base += F.box(1, R4, 786, 104, 'Independent stops in AWS', 'power')
    N = F.node
    ny = lambda r: r + 34
    a = spread(1, 786, 8)
    nodes = N('dev', a[0], ny(R1), 'user', 'Developer', fx=fx_pulse(1, 0))
    nodes += N('gh', a[1], ny(R1), 'github', 'GitHub', fx=fx_pulse(1, 300))
    nodes += N('gha', a[2], ny(R1), 'gha', 'GitHub Actions', fx=fx_pulse(1, 700))
    nodes += N('role', a[3], ny(R1), 'iamrole', 'Push role', fx=fx_pulse(1, 1000))
    nodes += N('ecr', a[4], ny(R1), 'ecr', 'ECR', fx=fx_pulse(1, 1300))
    nodes += N('pin', a[5], ny(R1), 'commit', 'Digest pin', fx=fx_pulse(2, 0))
    nodes += N('argo', a[6], ny(R1), 'argo', 'Argo CD', fx=fx_pulse(2, 500))
    nodes += N('eks', a[7], ny(R1), 'eks', 'EKS cluster', fx=fx_pulse(2, 1000))
    r = spread(1, 482, 5)
    nodes += N('ca', r[0], ny(R2), 'commit', 'Commit A\ndigest X')
    nodes += N('cb', r[1], ny(R2), 'commit', 'Commit B\ndigest Y', fx=fx_pulse(3, 0))
    nodes += N('rev', r[2], ny(R2), 'revert', 'git revert\n(digest X again)', fx=fx_pulse(3, 400))
    nodes += N('ar2', r[3], ny(R2), 'argo', 'Argo CD', fx=fx_pulse(3, 800))
    nodes += N('pod', r[4], ny(R2), 'pod', 'Running Pod', fx=fx_pulse(3, 1200))
    t = spread(491, 296, 3)
    nodes += N('t1', t[0], ny(R2), 'terraform', 'bootstrap', fade=True)
    nodes += N('t2', t[1], ny(R2), 'terraform', 'cluster', fade=True)
    nodes += N('t3', t[2], ny(R2), 'terraform', 'argo-bootstrap', fade=True)
    s = spread(1, 786, 7)
    top, bot = ny(R3), ny(R3) + 70
    nodes += N('ls', s[0], top, 'ssm', 'Session lease', fx=fx_pulse(4, 0))
    nodes += N('ks', s[1], top, 'timer', 'Kill switch', fx=fx_pulse(4, 400))
    nodes += N('dl', s[2], top, 'scheduler', 'GPU deadline', fx=fx_pulse(4, 800))
    nodes += N('gw', s[3], top, 'g5', 'GPU work', fx=fx_pulse(4, 1200))
    nodes += N('des', s[4], top, 'terraform', 'Destroy', fx=fx_pulse(5, 0))
    nodes += N('cen', s[5], top, 'search', 'Residue census', fx=fx_pulse(5, 500))
    nodes += N('dis', s[6], top, 'checklist', 'Disarm', fx=fx_pulse(5, 1000))
    nodes += N('arm', s[6], bot, 'warning', 'Stays armed', fx=fx_pulse(5, 1300))
    nodes += N('rl', s[0], bot, 'trash', 'Lease removed', fade=True)
    nodes += N('lam', s[1], bot, 'lambda', 'Destroy at TTL', fade=True)
    i = spread(1, 786, 7)
    iy = ny(R4)
    nodes += N('evb', i[0], iy, 'evrule', 'EventBridge', fx=fx_pulse(6, 0))
    nodes += N('rea', i[1], iy, 'lambda', 'Session reaper', fx=fx_pulse(6, 400))
    nodes += N('lea', i[2], iy, 'leases', 'Leases expired', fx=fx_pulse(6, 800))
    nodes += N('bud', i[3], iy, 'budgets', 'AWS Budgets\n(notify only)', fx=fx_pulse(6, 1200))
    nodes += N('sch', i[4], iy, 'scheduler', 'Scheduler', fx=fx_pulse(6, 0))
    nodes += N('iam', i[5], iy, 'iamrole', 'IAM role', fx=fx_pulse(6, 400))
    nodes += N('ngz', i[6], iy, 'ng', 'GPU group to zero', fx=fx_pulse(6, 800))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a, b, dy=-14, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    D = CTRL
    s1 = (C('dev', 'gh', color=D, fx=fx_draw(1, 0)) + C('gh', 'gha', color=D, fx=fx_draw(1, 300)) + C('gha', 'role', color=D, fx=fx_draw(1, 700))
          + C('role', 'ecr', color=D, fx=fx_draw(1, 1000)) + F.num(*mid('dev', 'gh'), 1))
    s2 = (C('ecr', 'pin', color=D, fx=fx_draw(2, 0)) + C('pin', 'argo', color=D, fx=fx_draw(2, 400)) + C('argo', 'eks', color=D, fx=fx_draw(2, 800))
          + F.num(P_['ecr'][0] + 30, P_['ecr'][1] - 14, 2))
    s3 = (C('ca', 'cb', color=D, fx=fx_draw(3, 0)) + C('cb', 'rev', color=BLOCK, fx=fx_draw(3, 400)) + C('rev', 'ar2', color=D, fx=fx_draw(3, 800))
          + C('ar2', 'pod', color=D, fx=fx_draw(3, 1200)) + F.num(*mid('cb', 'rev'), 3))
    s4 = (C('ls', 'ks', color=D, fx=fx_draw(4, 0)) + C('ks', 'dl', color=D, fx=fx_draw(4, 400)) + C('dl', 'gw', color=D, fx=fx_draw(4, 800))
          + F.num(*mid('ls', 'ks'), 4))
    s5 = (C('gw', 'des', color=D, fx=fx_draw(5, 0)) + C('des', 'cen', color=D, fx=fx_draw(5, 400)) + C('cen', 'dis', color=D, fx=fx_draw(5, 800))
          + C('cen', 'arm', 'r', 'r', color=BLOCK, fx=fx_draw(5, 1200), via=[(P_['cen'][0] + 58, P_['cen'][1]), (P_['cen'][0] + 58, P_['arm'][1])]) if False else
          C('cen', 'arm', 'r', 'l', color=BLOCK, fx=fx_draw(5, 1200), via=[(P_['cen'][0] + 52, P_['cen'][1]), (P_['cen'][0] + 52, P_['arm'][1])])
          + C('gw', 'des', color=D, fx=fx_draw(5, 0)) + C('des', 'cen', color=D, fx=fx_draw(5, 400)) + C('cen', 'dis', color=D, fx=fx_draw(5, 800))
          + F.num(P_['gw'][0] + 30, P_['gw'][1] - 14, 5))
    s6 = (C('evb', 'rea', color=D, fx=fx_draw(6, 0)) + C('rea', 'lea', color=D, fx=fx_draw(6, 400)) + C('sch', 'iam', color=D, fx=fx_draw(6, 800))
          + C('iam', 'ngz', color=D, fx=fx_draw(6, 1200)) + F.num(*mid('evb', 'rea'), 6))
    return F.svg('-8 -8 800 520', title, desc, [s1, s2, s3, s4, s5, s6], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
