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
    T = tr
    from f7 import card
    def raw(pts, color, story=0, delay=0, dashed=False):
        d = 'M' + ' L'.join(f'{x:g} {y:g}' for x, y in pts)
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        fx = fx_draw(story, delay) if story else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.6" marker-end="url(#{F.P}-{MK[color]})"{dd}{fx}/>'
    lab = lambda n: 51 + LH * (n - 1)
    def txt(x, y, t, color=INK, anchor='start'):
        return f'<text x="{x}" y="{y}" font-size="13" fill="{color}" text-anchor="{anchor}">{html.escape(T(t), quote=False)}</text>'
    if part == 'a':
        R1, R2, R3 = 1, 137, 259
        base += F.box(1, R1, 596, 112, 'Build and publish from main', 'scm-branch')
        base += F.box(1, R2, 596, 112, 'Digest record and sync', 'argo', badge='DESIGN')
        base += F.box(604, R1, 183, 248, 'Earlier sessions', 'argo')
        base += F.box(1, R3, 490, 110, 'Rollback commit', 'undo', badge='LOCAL')
        base += F.box(498, R3, 289, 110, 'Sync back', 'argo', badge='DESIGN')
        nodes = N('dev', 60, ny(R1), 'user', 'Developer', fx=fx_pulse(1, 0))
        nodes += N('gh', 165, ny(R1), 'github', 'GitHub main', fx=fx_pulse(1, 300))
        nodes += N('gha', 270, ny(R1), 'gha', 'GitHub Actions\nbuild and scan', fx=fx_pulse(1, 700))
        nodes += N('role', 375, ny(R1), 'iamrole', 'Push role\nGitHub OIDC', fx=fx_pulse(1, 1000))
        nodes += N('ecr', 470, ny(R1), 'ecr', 'Amazon ECR', fx=fx_pulse(1, 1300))
        nodes += N('pin', 270, ny(R2), 'commit', 'Digests on the\ndeploy branch', fx=fx_pulse(2, 300))
        nodes += N('argo', 375, ny(R2), 'argo', 'Argo CD', fx=fx_pulse(2, 700))
        nodes += N('eks', 470, ny(R2), 'eks', 'EKS cluster', fx=fx_pulse(2, 1100))
        # What did run: Argo CD synced the session clusters from main in the earlier sessions.
        nodes += N('ar0', 695, 66, 'argo', 'Argo CD synced\nfrom main')
        nodes += N('ek0', 695, 166, 'eks', 'Session cluster')
        r = spread(1, 490, 3)
        nodes += N('ca', r[0], ny(R3), 'commit', 'Commit A\ndigest X')
        nodes += N('cb', r[1], ny(R3), 'commit', 'Commit B\ndigest Y', fx=fx_pulse(3, 0))
        nodes += N('rev', r[2], ny(R3), 'revert', 'git revert\n(digest X again)', fx=fx_pulse(3, 400))
        q = spread(498, 289, 2)
        nodes += N('ar2', q[0], ny(R3), 'argo', 'Argo CD', fx=fx_pulse(3, 800))
        nodes += N('pod', q[1], ny(R3), 'pod', 'Running Pod', fx=fx_pulse(3, 1200))
        base += nodes
        base += card(12, ny(R2) + 2, 200, 52, [T('main requires a pull request.'), T('CI records digests here.')], color=D, bold_first=False, dash=True)
        base += raw([(695, 66 + lab(2) + 4), (695, 162)], D)
        base += F.pill(778, 32, 'EKS·GPU', steps='')
        P_ = F.pos
        def mid(a_, b_, dy=0, dx=0):
            return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
        s1 = (C('dev', 'gh', color=D, fx=fx_draw(1, 0)) + C('gh', 'gha', color=D, fx=fx_draw(1, 300)) + C('gha', 'role', color=D, fx=fx_draw(1, 700))
              + C('role', 'ecr', color=D, fx=fx_draw(1, 1000)) + F.num(*mid('dev', 'gh', dy=-16), 1))
        # The digest commit comes from CI, and the cluster pulls the image from ECR by that digest.
        s2 = (raw([(270, ny(R1) + lab(2) + 4), (270, ny(R2) - 4)], D, 2, 0)
              + C('pin', 'argo', color=D, fx=fx_draw(2, 400)) + C('argo', 'eks', color=D, fx=fx_draw(2, 800))
              + raw([(470, ny(R2) - 4), (470, ny(R1) + lab(1) + 4)], D, 2, 1200)
              + txt(478, R2 - 8, 'pulls by digest')
              + F.num(254, R2 - 12, 2))
        s3 = (C('ca', 'cb', color=D, fx=fx_draw(3, 0)) + C('cb', 'rev', color=D, fx=fx_draw(3, 400)) + C('rev', 'ar2', color=D, fx=fx_draw(3, 800))
              + C('ar2', 'pod', color=D, fx=fx_draw(3, 1200)) + F.num(*mid('cb', 'rev', dy=-16), 3))
        return F.svg('-8 -8 800 386', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    # Part b: the session script on top, the three guards it arms, and under each guard the stop in AWS that reads the same record.
    base += F.box(0, 0, 784, 178, 'Session script', 'cronjob', badge='EKS·GPU')
    base += F.box(0, 188, 784, 150, 'Armed before GPU work', 'timer', badge='EKS·GPU')
    base += F.box(0, 348, 784, 118, 'Independent stops in AWS', 'power')
    base += F.box(0, 476, 784, 96, 'Notification only', 'bell')
    ys, yg, yi, yn = 62, 222, 382, 510
    nodes = N('arm3', 70, ys, 'timer', 'Arm three\nguards', fx=fx_pulse(1, 0))
    nodes += N('gw', 215, ys, 'gpucard', 'Paid GPU\nwork', fx=fx_pulse(1, 1200))
    nodes += N('des', 360, ys, 'terraform', 'Destroy\ncluster root', fx=fx_pulse(2, 0))
    nodes += N('cen', 505, ys, 'search', 'Residue\ncensus', fx=fx_pulse(2, 400))
    nodes += N('dis', 720, 34, 'checklist', 'Disarm', fx=fx_pulse(2, 800))
    nodes += N('arm', 720, 100, 'warning', 'Stays\narmed', fx=fx_pulse(2, 1100))
    nodes += N('ls', 70, yg, 'ssm', 'Session lease', fx=fx_pulse(1, 300))
    nodes += N('rm', 200, yg, 'trash', 'Removed on\nverified end', fx=fx_pulse(2, 1300))
    nodes += N('ks', 332, yg, 'timer', 'TTL kill\nswitch', fx=fx_pulse(1, 600))
    nodes += N('dt', 462, yg, 'terraform', 'Destroy at TTL\nif still armed', fx=fx_pulse(2, 1500))
    nodes += N('dl', 594, yg, 'scheduler', 'GPU deadline', fx=fx_pulse(1, 900))
    nodes += N('rea', 70, yi, 'lambda', 'Session reaper\n(Lambda)', fx=fx_pulse(3, 200))
    nodes += N('evb', 200, yi, 'evrule', 'EventBridge\nschedule', fx=fx_pulse(3, 0))
    nodes += N('nd', 332, yi, 'gha', 'Nightly destroy\n(when enabled)', fx=fx_pulse(3, 400))
    nodes += N('rc', 462, yi, 'search', 'Residue\ncheck', fx=fx_pulse(3, 600))
    nodes += N('iam', 594, yi, 'iamrole', 'IAM role\nscale-down', fx=fx_pulse(3, 800))
    nodes += N('ngz', 714, yi, 'ng', 'GPU group\nto zero', fx=fx_pulse(3, 1000))
    nodes += N('bud', 80, yn, 'budgets', 'AWS Budgets', fx=fx_pulse(3, 1200))
    base += nodes
    P_ = F.pos
    def mid(a_, b_, dy=0, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    F.pos['bcard'] = (430, yn + 17, 40)
    fork = 560
    cyd, cya, cyc = P_['dis'][1], P_['arm'][1], P_['cen'][1]
    s1 = (raw([(70, ys + lab(2) + 4), (70, 185)], D, 1, 0) + C('arm3', 'gw', color=D, fx=fx_draw(1, 1000))
          + F.num(54, 160, 1))
    s2 = (C('gw', 'des', color=D, fx=fx_draw(2, 0)) + C('des', 'cen', color=D, fx=fx_draw(2, 300))
          + raw([(505 + 21, cyc), (fork, cyc), (fork, cyd), (720 - 25, cyd)], D, 2, 600, dashed=True)
          + raw([(fork, cyc), (fork, cya), (720 - 25, cya)], BLOCK, 2, 900, dashed=True)
          + txt(fork + 8, cyd - 7, 'every check done,') + txt(fork + 8, cyd + 23, 'nothing left')
          + txt(fork + 8, cya + 17, 'otherwise', BLOCK)
          + C('ls', 'rm', color=D, fx=fx_draw(2, 1300), dashed=True) + C('ks', 'dt', color=D, fx=fx_draw(2, 1500), dashed=True)
          + F.num(*mid('des', 'cen', dy=-16), 2))
    s3 = (raw([(70, yg + lab(1) + 4), (70, yi - 4)], D, 3, 0) + txt(78, 322, 'cleans up past its deadline')
          + C('evb', 'rea', 'l', 'r', color=D, fx=fx_draw(3, 200))
          + C('nd', 'rc', color=D, fx=fx_draw(3, 400))
          + raw([(594, yg + lab(1) + 4), (594, yi - 4)], D, 3, 600) + txt(586, 322, 'scales down at the deadline', anchor='end')
          + C('iam', 'ngz', color=D, fx=fx_draw(3, 800))
          + f'<path d="M{80 + 25} {P_["bud"][1]} L{250 - 4} {P_["bud"][1]}" fill="none" stroke="{D}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-ctl)"{fx_draw(3, 1200)}/>'
          + card(250, P_['bud'][1] - 25, 330, 50, [T('Alerts at 10, 80 and 100%'), T('of $30 a month')], color=D, dash=True)
          + F.num(*mid('evb', 'rea', dy=-16), 3) + F.num(*mid('iam', 'ngz', dy=-16), 3))
    return F.svg('-8 -8 800 588', title, desc, [s1, s2, s3], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga5'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
