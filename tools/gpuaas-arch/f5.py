from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga5'):
    """part 'a' draws delivery from main through Git and the rollback, 'b' the stops on every paid GPU."""
    F = Fig(P, tr)
    N = F.node
    C = F.conn
    D = CTRL
    base = ''
    ny = lambda r: r + 34
    if part == 'a':
        R1, R2 = 1, 113
        base += F.box(1, R1, 490, 104, 'Build and publish from main', 'scm-branch')
        base += F.box(498, R1, 289, 104, 'Digest record and sync', 'argo', badge='DESIGN')
        base += F.box(1, R2, 490, 104, 'Rollback commit', 'undo', badge='LOCAL')
        base += F.box(498, R2, 289, 104, 'Sync back', 'argo', badge='DESIGN')
        a = spread(1, 786, 8)
        nodes = N('dev', a[0], ny(R1), 'user', 'Developer', fx=fx_pulse(1, 0))
        nodes += N('gh', a[1], ny(R1), 'github', 'GitHub', fx=fx_pulse(1, 300))
        nodes += N('gha', a[2], ny(R1), 'gha', 'GitHub Actions', fx=fx_pulse(1, 700))
        nodes += N('role', a[3], ny(R1), 'iamrole', 'Push role', fx=fx_pulse(1, 1000))
        nodes += N('ecr', a[4], ny(R1), 'ecr', 'ECR', fx=fx_pulse(1, 1300))
        nodes += N('pin', a[5] + 14, ny(R1), 'commit', 'Digest pin\n(deploy branch)', fx=fx_pulse(2, 0))
        nodes += N('argo', a[6], ny(R1), 'argo', 'Argo CD', fx=fx_pulse(2, 500))
        nodes += N('eks', a[7], ny(R1), 'eks', 'EKS cluster', fx=fx_pulse(2, 1000))
        r = spread(1, 490, 3)
        nodes += N('ca', r[0], ny(R2), 'commit', 'Commit A\ndigest X')
        nodes += N('cb', r[1], ny(R2), 'commit', 'Commit B\ndigest Y', fx=fx_pulse(3, 0))
        nodes += N('rev', r[2], ny(R2), 'revert', 'git revert\n(digest X again)', fx=fx_pulse(3, 400))
        q = spread(498, 289, 2)
        nodes += N('ar2', q[0], ny(R2), 'argo', 'Argo CD', fx=fx_pulse(3, 800))
        nodes += N('pod', q[1], ny(R2), 'pod', 'Running Pod', fx=fx_pulse(3, 1200))
        base += nodes
        P_ = F.pos
        def mid(a_, b_, dy=-14, dx=0):
            return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
        s1 = (C('dev', 'gh', color=D, fx=fx_draw(1, 0)) + C('gh', 'gha', color=D, fx=fx_draw(1, 300)) + C('gha', 'role', color=D, fx=fx_draw(1, 700))
              + C('role', 'ecr', color=D, fx=fx_draw(1, 1000)) + F.num(*mid('dev', 'gh'), 1))
        s2 = (C('ecr', 'pin', color=D, fx=fx_draw(2, 0)) + C('pin', 'argo', color=D, fx=fx_draw(2, 400)) + C('argo', 'eks', color=D, fx=fx_draw(2, 800))
              + F.num(*mid('pin', 'argo'), 2))
        s3 = (C('ca', 'cb', color=D, fx=fx_draw(3, 0)) + C('cb', 'rev', color=D, fx=fx_draw(3, 400)) + C('rev', 'ar2', color=D, fx=fx_draw(3, 800))
              + C('ar2', 'pod', color=D, fx=fx_draw(3, 1200)) + F.num(*mid('cb', 'rev'), 3))
        return F.svg('-8 -8 800 236', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    R3, R4 = 1, 173
    base += F.box(1, R3, 400, 104, 'Session guards: before GPU work', 'timer', badge='EKS·GPU')
    base += F.box(408, R3, 379, 164, 'Session guards: after GPU work', 'timer')
    base += F.box(1, R4, 786, 104, 'Independent safeguards in AWS', 'power')
    s = spread(1, 400, 4)
    top = ny(R3)
    nodes = N('ls', s[0], top, 'ssm', 'Session lease', fx=fx_pulse(1, 0))
    nodes += N('ks', s[1], top, 'timer', 'Kill switch', fx=fx_pulse(1, 400))
    nodes += N('dl', s[2], top, 'scheduler', 'GPU deadline', fx=fx_pulse(1, 800))
    nodes += N('gw', s[3], top, 'g5', 'GPU work', fx=fx_pulse(1, 1200))
    u = spread(408, 379, 3)
    nodes += N('des', u[0], top, 'terraform', 'Destroy', fx=fx_pulse(2, 0))
    nodes += N('cen', u[1], top, 'search', 'Residue census', fx=fx_pulse(2, 500))
    nodes += N('dis', u[2], top, 'checklist', 'Pass: Disarm', fx=fx_pulse(2, 1000))
    nodes += N('arm', u[2], top + 70, 'warning', 'Fail: Stays armed', fx=fx_pulse(2, 1300))
    i = spread(1, 786, 7)
    iy = ny(R4)
    nodes += N('evb', i[0], iy, 'evrule', 'EventBridge', fx=fx_pulse(3, 0))
    nodes += N('rea', i[1], iy, 'lambda', 'Session reaper', fx=fx_pulse(3, 400))
    nodes += N('lea', i[2], iy, 'leases', 'Leases expired', fx=fx_pulse(3, 800))
    nodes += N('bud', i[3], iy, 'budgets', 'AWS Budgets\n(notify only)', fx=fx_pulse(3, 1200))
    nodes += N('sch', i[4], iy, 'scheduler', 'Scheduler', fx=fx_pulse(3, 0))
    nodes += N('iam', i[5], iy, 'iamrole', 'IAM role', fx=fx_pulse(3, 400))
    nodes += N('ngz', i[6], iy, 'ng', 'GPU group to zero', fx=fx_pulse(3, 800))
    base += nodes
    P_ = F.pos
    def mid(a_, b_, dy=-14, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    s1 = (C('ls', 'ks', color=D, fx=fx_draw(1, 0)) + C('ks', 'dl', color=D, fx=fx_draw(1, 400)) + C('dl', 'gw', color=D, fx=fx_draw(1, 800))
          + F.num(*mid('ls', 'ks'), 1))
    s2 = (C('gw', 'des', color=D, fx=fx_draw(2, 0)) + C('des', 'cen', color=D, fx=fx_draw(2, 400)) + C('cen', 'dis', color=D, fx=fx_draw(2, 800))
          + f'<path d="M{(P_["cen"][0] + P_["dis"][0]) / 2} {P_["cen"][1]} L{(P_["cen"][0] + P_["dis"][0]) / 2} {P_["arm"][1]} L{P_["arm"][0] - 25} {P_["arm"][1]}" fill="none" stroke="{BLOCK}" stroke-width="1.6" marker-end="url(#{F.P}-blk)"{fx_draw(2, 1200)}/>'
          + F.num(*mid('des', 'cen'), 2))
    s3 = (C('evb', 'rea', color=D, fx=fx_draw(3, 0)) + C('rea', 'lea', color=D, fx=fx_draw(3, 400)) + C('sch', 'iam', color=D, fx=fx_draw(3, 800))
          + C('iam', 'ngz', color=D, fx=fx_draw(3, 1200)) + F.num(*mid('evb', 'rea'), 3))
    return F.svg('-8 -8 800 296', title, desc, [s1, s2, s3], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga5'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
