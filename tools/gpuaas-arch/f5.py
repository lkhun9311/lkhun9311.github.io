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
        R1, R2 = 1, 119
        base += F.box(1, R1, 490, 110, 'Build and publish from main', 'scm-branch')
        base += F.box(498, R1, 289, 110, 'Digest record and sync', 'argo', badge='DESIGN')
        base += F.box(1, R2, 490, 110, 'Rollback commit', 'undo', badge='LOCAL')
        base += F.box(498, R2, 289, 110, 'Sync back', 'argo', badge='DESIGN')
        a = spread(1, 786, 8)
        nodes = N('dev', a[0], ny(R1), 'user', 'Developer', fx=fx_pulse(1, 0))
        nodes += N('gh', a[1], ny(R1), 'github', 'GitHub', fx=fx_pulse(1, 300))
        nodes += N('gha', a[2], ny(R1), 'gha', 'GitHub Actions', fx=fx_pulse(1, 700))
        nodes += N('role', a[3], ny(R1), 'iamrole', 'Push role', fx=fx_pulse(1, 1000))
        nodes += N('ecr', a[4], ny(R1), 'ecr', 'ECR', fx=fx_pulse(1, 1300))
        nodes += N('pin', a[5] + 26, ny(R1), 'commit', 'Digests\n(deploy branch)', fx=fx_pulse(2, 0))
        nodes += N('argo', a[6] + 10, ny(R1), 'argo', 'Argo CD', fx=fx_pulse(2, 500))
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
        def mid(a_, b_, dy=0, dx=0):
            return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
        s1 = (C('dev', 'gh', color=D, fx=fx_draw(1, 0)) + C('gh', 'gha', color=D, fx=fx_draw(1, 300)) + C('gha', 'role', color=D, fx=fx_draw(1, 700))
              + C('role', 'ecr', color=D, fx=fx_draw(1, 1000)) + F.num(*mid('dev', 'gh'), 1))
        s2 = (C('ecr', 'pin', color=D, fx=fx_draw(2, 0)) + C('pin', 'argo', color=D, fx=fx_draw(2, 400)) + C('argo', 'eks', color=D, fx=fx_draw(2, 800))
              + F.num(*mid('pin', 'argo'), 2))
        s3 = (C('ca', 'cb', color=D, fx=fx_draw(3, 0)) + C('cb', 'rev', color=D, fx=fx_draw(3, 400)) + C('rev', 'ar2', color=D, fx=fx_draw(3, 800))
              + C('ar2', 'pod', color=D, fx=fx_draw(3, 1200)) + F.num(*mid('cb', 'rev'), 3))
        return F.svg('-8 -8 800 248', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    # Part b: the guards of one session around its paid GPU time, then three stops in AWS that work without the session.
    from f7 import card
    T = tr
    base += F.box(0, 0, 784, 206, 'Session script', 'cronjob')
    base += F.box(10, 36, 280, 160, 'Before GPU work', 'timer', badge='EKS·GPU')
    base += F.box(424, 36, 350, 160, 'After GPU work', 'timer')
    top = 92
    nodes = N('ls', 60, top, 'ssm', 'Session lease', fx=fx_pulse(1, 0))
    nodes += N('ks', 150, top, 'timer', 'TTL kill\nswitch', fx=fx_pulse(1, 400))
    nodes += N('dl', 240, top, 'scheduler', 'GPU deadline', fx=fx_pulse(1, 800))
    nodes += N('gw', 357, top, 'gpucard', 'Paid GPU\nwork', fx=fx_pulse(1, 1200))
    nodes += N('des', 472, top, 'terraform', 'Destroy\ncluster root', fx=fx_pulse(2, 0))
    nodes += N('cen', 556, top, 'search', 'Residue\ncensus', fx=fx_pulse(2, 400))
    nodes += N('dis', 742, 48, 'checklist', 'Disarm', fx=fx_pulse(2, 800))
    nodes += N('arm', 742, 108, 'warning', 'Stays\narmed', fx=fx_pulse(2, 1100))
    # Three independent stops, one per row, each ending in what it does.
    R = 222
    base += F.box(0, R, 784, 196, 'Independent stops in AWS', 'power')
    base += F.box(0, R + 208, 784, 96, 'Notification only', 'bell')
    xs = [80, 340, 600]
    ya, yb, yc = R + 40, R + 122, R + 242
    nodes += N('evb', xs[0], ya, 'evrule', 'EventBridge', fx=fx_pulse(3, 0))
    nodes += N('rea', xs[1], ya, 'lambda', 'Session reaper', fx=fx_pulse(3, 200))
    nodes += N('lea', xs[2], ya, 'leases', 'Expired leases', fx=fx_pulse(3, 400))
    nodes += N('sch', xs[0], yb, 'scheduler', 'Scheduler\ndeadline', fx=fx_pulse(3, 600))
    nodes += N('iam', xs[1], yb, 'iamrole', 'IAM role', fx=fx_pulse(3, 800))
    nodes += N('ngz', xs[2], yb, 'ng', 'GPU group\nto zero', fx=fx_pulse(3, 1000))
    nodes += N('bud', xs[0], yc, 'budgets', 'AWS Budgets', fx=fx_pulse(3, 1200))
    base += nodes
    P_ = F.pos
    def mid(a_, b_, dy=0, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    # Outcome text sits to the right of each row, where the row says what it stops.
    out = lambda y, t: f'<text x="420" y="{y}" font-size="13" fill="{INK}">{html.escape(T(t), quote=False)}</text>'
    F.pos['bcard'] = (430, yc + 17, 40)
    yd = (P_['dis'][1] + P_['arm'][1]) / 2
    fork = P_['cen'][0] + 40
    s1 = (C('ls', 'ks', color=D, fx=fx_draw(1, 0)) + C('ks', 'dl', color=D, fx=fx_draw(1, 400)) + C('dl', 'gw', color=D, fx=fx_draw(1, 800))
          + F.num(*mid('ls', 'ks'), 1))
    s2 = (C('gw', 'des', color=D, fx=fx_draw(2, 0)) + C('des', 'cen', color=D, fx=fx_draw(2, 300))
          + f'<path d="M{P_["cen"][0] + 21} {P_["cen"][1]} L{fork} {P_["cen"][1]} L{fork} {P_["dis"][1]} L{P_["dis"][0] - 25} {P_["dis"][1]}" fill="none" stroke="{D}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-ctl)"{fx_draw(2, 600)}/>'
          + f'<path d="M{fork} {P_["cen"][1]} L{fork} {P_["arm"][1]} L{P_["arm"][0] - 25} {P_["arm"][1]}" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(2, 900)}/>'
          + f'<text x="{fork + 8}" y="{P_["dis"][1] + 15}" font-size="13" fill="{INK}">{html.escape(T("every check done,"), quote=False)}</text>'
          + f'<text x="{fork + 8}" y="{P_["dis"][1] + 31}" font-size="13" fill="{INK}">{html.escape(T("nothing left"), quote=False)}</text>'
          + f'<text x="{fork + 8}" y="{P_["arm"][1] + 17}" font-size="13" fill="{BLOCK}">{html.escape(T("otherwise"), quote=False)}</text>'
          + F.num(*mid('des', 'cen'), 2))
    s3 = (C('evb', 'rea', color=D, fx=fx_draw(3, 0)) + C('rea', 'lea', color=D, fx=fx_draw(3, 200))
          + C('sch', 'iam', color=D, fx=fx_draw(3, 600)) + C('iam', 'ngz', color=D, fx=fx_draw(3, 800))
          + f'<path d="M{xs[0] + 25} {P_["bud"][1]} L{250 - 4} {P_["bud"][1]}" fill="none" stroke="{D}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-ctl)"{fx_draw(3, 1200)}/>'
          + card(250, P_['bud'][1] - 25, 330, 50, [T('Alerts at 10, 80 and 100%'), T('of $30 a month')], color=D, dash=True)
          + F.num(*mid('evb', 'rea'), 3) + F.num(*mid('sch', 'iam'), 3))
    return F.svg('-8 -8 800 542', title, desc, [s1, s2, s3], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga5'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
