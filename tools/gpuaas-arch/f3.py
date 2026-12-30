from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga3'):
    """part 'a' draws the fault signal and the serving lane, 'b' the fault signal and the training lane."""
    F = Fig(P, tr)
    N = F.node
    C = F.conn
    T = tr
    base = ''
    def raw(pts, color, story=0, delay=0, dashed=False):
        d = 'M' + ' L'.join(f'{x:g} {y:g}' for x, y in pts)
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        fx = fx_draw(story, delay) if story else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.6" marker-end="url(#{F.P}-{MK[color]})"{dd}{fx}/>'
    lab = lambda n: 51 + LH * (n - 1)
    if part == 'a':
        from f7 import card
        # Top: what the Operator does.
        # Middle: the two GPU nodes and the request path.
        # Bottom: the failover study.
        ya, yb, yn = 36, 118, 250
        base += F.box(1, 1, 208, 196, 'Fault signal', 'eye', badge='EKS·GPU')
        base += F.box(216, 1, 370, 196, 'Serving lane', 'cube', badge='EKS·GPU', note='NOT PASS')
        # The two node frames carry their names at the bottom, because lines enter them through the top edge.
        def nodeframe(x, w, name, color):
            return (F.box(x, 210, w, 142, '', 'node', color=color)
                    + f'<text x="{x + 10}" y="343" font-size="13" font-weight="600" fill="{INK}">{html.escape(T(name), quote=False)}</text>')
        base += nodeframe(1, 318, 'GPU node, quarantined', BLOCK)
        base += nodeframe(380, 190, 'GPU node, healthy', '#ed7100')
        nodes = N('nh', 70, ya, 'deploy', 'NodeHealth\ncontroller', fx=fx_pulse(1, 400))
        nodes += N('dis', 372, ya, 'filter', 'Displace\n(opt-in flag)', fx=fx_pulse(2, 0))
        nodes += N('evi', 268, yb, 'api', 'Eviction API\n(any other)', fx=fx_pulse(2, 500))
        nodes += N('sur', 476, yb, 'refresh', 'Roll, 1 replica,\nsurge first', fx=fx_pulse(2, 500))
        nodes += N('dcgm', 70, yn, 'ds', 'DCGM\nexporter', fx=fx_pulse(1, 0))
        nodes += N('taint', 164, yn, 'tag', 'Fault\ntaint', fx=fx_pulse(1, 800))
        nodes += N('old', 268, yn, 'vllm', 'Old Engine\nPod', fx=fx_pulse(2, 900))
        nodes += N('new', 476, yn, 'vllm', 'New Engine\nPod', fx=fx_pulse(2, 1100))
        nodes += N('gw', 700, ya, 'deploy', 'Gateway', fx=fx_pulse(3, 0))
        nodes += N('es', 700, yn, 'svc', 'Engine\nService', fx=fx_pulse(3, 400))
        base += nodes
        P_ = F.pos
        cyn = yn + 17
        # The failover study: the two arms side by side with the numbers the text reports.
        R = 364
        res = (F.box(1, R, 785, 112, 'Failover study on EKS, 2026-12-13, simulated Xid 79', 'search')
               + card(14, R + 36, 372, 64, [T('Recreate the Engine'), T('failed 3 of 3 runs'), T('serving back 172.9 to 193.1 s after the fault')], color=BLOCK)
               + card(400, R + 36, 372, 64, [T('Add a replacement first'), T('passed, no failed request'), T('Engine moved in 184.3 to 195.1 s')], color=SITE))
        F.pos['res'] = (392, R + 68, 60)
        s1 = (raw([(70, yn - 4), (70, ya + lab(2) + 4)], BLOCK, 1, 0)
              + raw([(91, ya + 26), (164, ya + 26), (164, yn - 4)], BLOCK, 1, 500)
              + F.num(70, 178, 1))
        fy = yb + 17
        s2 = (raw([(91, ya + 10), (372 - 21, ya + 10)], CTRL, 2, 0, dashed=True)
              + raw([(372, ya + lab(2) + 4), (372, fy), (268 + 21, fy)], CTRL, 2, 300, dashed=True)
              + raw([(372, fy), (476 - 21, fy)], CTRL, 2, 300, dashed=True)
              + raw([(268, yb + lab(2) + 4), (268, yn - 4)], CTRL, 2, 700)
              + raw([(476, yb + lab(2) + 4), (476, yn - 4)], CTRL, 2, 700)
              + res + F.num(250, ya + 10, 2))
        s3 = (raw([(700, ya + lab(1) + 4), (700, yn - 4)], REQ, 3, 0)
              + raw([(700 - 21, cyn), (476 + 21, cyn)], REQ, 3, 500)
              + F.num(700, 160, 3))
        return F.svg('-8 -8 800 492', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    # Part b: the two inputs that end an attempt, the barrier before a new one, and the state each step leaves behind.
    ym, yt, yb2, ys = 65, 30, 100, 160
    base += F.box(1, 1, 208, 238, 'Fault signal', 'eye', badge='EKS·GPU')
    base += F.box(216, 1, 571, 238, 'Training lane', 'gpu-sync', badge='EKS·GPU')
    nodes = N('dcgm', 56, ym, 'ds', 'DCGM\nexporter')
    nodes += N('nh', 150, ym, 'deploy', 'NodeHealth')
    nodes += N('nd', 150, ys, 'node', 'GPU node\ntainted')
    c = spread(216, 571, 6)
    nodes += N('rf', c[0], yt, 'warning', 'Rank fault', fx=fx_pulse(1, 0))
    nodes += N('dw', c[0], yb2, 'warning', 'Workload\ndeactivated', fx=fx_pulse(1, 300))
    nodes += N('ret', c[1], ym, 'job', 'Retire\nattempt', fx=fx_pulse(1, 500))
    nodes += N('stop', c[2], ym, 'hourglass', 'Stop barrier', fx=fx_pulse(1, 1000))
    nodes += N('fen', c[3], ym, 'shield', 'Fencing\nrecord', fx=fx_pulse(2, 0))
    nodes += N('rea', c[4], ym, 'kueue', 'Kueue\nre-admits', fx=fx_pulse(2, 500))
    nodes += N('res', c[5], ym, 'pod', 'New\nattempt', fx=fx_pulse(2, 1000))
    # The state row: what each step writes or waits for.
    nodes += N('att', c[1], ys, 'ledger', 'Attempt\nrecord', fx=fx_pulse(1, 700))
    nodes += N('fin', c[2], ys, 'lock', 'Finalizers\nheld', fx=fx_pulse(1, 1200))
    nodes += N('ann', c[3], ys, 'tag', 'Fenced-nodes\nannotation', fx=fx_pulse(2, 200))
    nodes += N('efs', c[5], ys, 'efs', 'Checkpoint\non EFS', fx=fx_pulse(2, 1200))
    base += nodes
    P_ = F.pos
    def mid(a, d, dy=0, dx=0):
        return ((P_[a][0] + P_[d][0]) / 2 + dx, P_[a][1] + dy)
    base += C('dcgm', 'nh', color=BLOCK)
    base += raw([(150, ym + lab(1) + 4), (150, ys - 4)], BLOCK)
    xm = (P_['rf'][0] + P_['ret'][0]) / 2
    down = lambda k, n, col, st, d: raw([(P_[k][0], ym + lab(n) + 4), (P_[k][0], ys - 4)], col, st, d)
    s1 = (C('nh', 'dw', 'r', 'l', color=CTRL, fx=fx_draw(1, 0), dashed=True, via=[(212, P_['nh'][1]), (212, P_['dw'][1])])
          + C('rf', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(1, 600), via=[(xm, P_['rf'][1]), (xm, P_['ret'][1])])
          + C('dw', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(1, 600), via=[(xm, P_['dw'][1]), (xm, P_['ret'][1])])
          + C('ret', 'stop', color=CTRL, fx=fx_draw(1, 1000)) + down('ret', 2, STATE, 1, 800) + down('stop', 1, STATE, 1, 1200)
          + F.num(*mid('ret', 'stop', dy=-16), 1))
    ax = P_['ann'][0]
    s2 = (C('stop', 'fen', color=CTRL, fx=fx_draw(2, 0)) + C('fen', 'rea', color=CTRL, fx=fx_draw(2, 400)) + C('rea', 'res', color=CTRL, fx=fx_draw(2, 800))
          + raw([(ax, ys - 4), (ax, ym + lab(2) + 4)], STATE, 2, 200)
          + raw([(P_['efs'][0], ys - 4), (P_['efs'][0], ym + lab(2) + 4)], STATE, 2, 1200)
          + f'<text x="{c[4]}" y="{ys + 14}" font-size="13" fill="{BLOCK}" text-anchor="middle">{html.escape(T("Tenant write"), quote=False)}</text>'
          + f'<text x="{c[4]}" y="{ys + 30}" font-size="13" fill="{BLOCK}" text-anchor="middle">{html.escape(T("refused"), quote=False)}</text>'
          + raw([(c[4] - 44, ys + 17), (ax + 46, ys + 17)], BLOCK, 2, 600, dashed=True)
          + F.num(*mid('fen', 'rea', dy=-16), 2))
    return F.svg('-8 -8 800 256', title, desc, [s1, s2], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga3'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
