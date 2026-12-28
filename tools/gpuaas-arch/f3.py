from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga3'):
    """part 'a' draws the fault signal and the serving lane, 'b' the fault signal and the training lane."""
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 300 if part == 'a' else 196, 214 if part == 'a' else 176, 'Fault signal', 'eye', badge='LOCAL')
    N = F.node
    C = F.conn
    ym, yt, yb = 65, 30, 100
    if part == 'a':
        nodes = N('dcgm', 55, ym, 'ds', 'DCGM exporter', fx=fx_pulse(1, 0))
    else:
        # The narrow training-side frame stacks the exporter name on two lines and keeps both labels off the exit line.
        nodes = N('dcgm', 52, ym, 'ds', 'DCGM\nexporter')
    nodes += N('nh', 148 if part == 'a' else 138, ym, 'deploy', 'NodeHealth', fx=fx_pulse(1, 500) if part == 'a' else '')
    if part == 'a':
        from f7 import card
        base += F.box(309, 1, 475, 214, 'Serving: move the Engine', 'cube', badge='EKS·GPU', note='NOT PASS')
        ym2, yt2, yb2 = 88, 30, 142
        nodes = N('dcgm', 55, ym2, 'ds', 'DCGM\nexporter', fx=fx_pulse(1, 0))
        nodes += N('nh', 148, ym2, 'deploy', 'NodeHealth', fx=fx_pulse(1, 500))
        b = [250, 362, 470, 584, 686]
        nodes += N('q', b[0], ym2, 'tag', 'Quarantine\n(taint)', fx=fx_pulse(1, 900))
        nodes += N('dis', b[1], ym2, 'pod', 'Displace\n(opt-in flag)', fx=fx_pulse(2, 0))
        nodes += N('sur', b[2], yt2, 'refresh', 'Roll\n(1 replica,\nsurge first)', fx=fx_pulse(2, 500))
        nodes += N('evi', b[2], yb2, 'api', 'Eviction API\n(otherwise)', fx=fx_pulse(2, 500))
        nodes += N('vl', b[3], ym2, 'vllm', 'vLLM on a\nhealthy A10G', fx=fx_pulse(2, 1000))
        nodes += N('es', b[4], ym2 + 40, 'svc', 'Engine\nService')
        nodes += N('gw', 748, ym2 - 48, 'deploy', 'Gateway', fx=fx_pulse(3, 900))
        base += nodes
        P_ = F.pos
        def mid(a, c, dy=0, dx=0):
            return ((P_[a][0] + P_[c][0]) / 2 + dx, P_[a][1] + dy)
        bx = lambda a, c: (P_[a][0] + P_[c][0]) / 2
        # The failover study: the two arms side by side with the numbers the text reports.
        R = 230
        res = (F.box(1, R, 783, 112, 'Failover study on EKS, 2026-12-13, simulated Xid 79', 'search')
               + card(14, R + 36, 372, 64, [tr('Recreate the Engine'), tr('failed 3 of 3 runs'), tr('serving back 172.9 to 193.1 s after the fault')], color=BLOCK)
               + card(400, R + 36, 372, 64, [tr('Add a replacement first'), tr('passed, no failed request'), tr('Engine moved in 184.3 to 195.1 s')], color=SITE))
        F.pos['res'] = (392, R + 68, 60)
        s1 = (C('dcgm', 'nh', color=BLOCK, fx=fx_draw(1, 0))
              + C('nh', 'q', 'r', 'l', color=BLOCK, fx=fx_draw(1, 500)) + F.num(*mid('dcgm', 'nh'), 1))
        s2 = (C('q', 'dis', color=CTRL, dashed=True, fx=fx_draw(2, 0))
              + C('dis', 'sur', 'r', 'l', color=CTRL, dashed=True, fx=fx_draw(2, 400), via=[(bx('dis', 'sur'), P_['dis'][1]), (bx('dis', 'sur'), P_['sur'][1])])
              + C('dis', 'evi', 'r', 'l', color=CTRL, dashed=True, fx=fx_draw(2, 400), via=[(bx('dis', 'evi'), P_['dis'][1]), (bx('dis', 'evi'), P_['evi'][1])])
              + C('sur', 'vl', 'r', 'l', color=CTRL, fx=fx_draw(2, 800), via=[(bx('sur', 'vl'), P_['sur'][1]), (bx('sur', 'vl'), P_['vl'][1])])
              + C('evi', 'vl', 'r', 'l', color=CTRL, fx=fx_draw(2, 800), via=[(bx('evi', 'vl'), P_['evi'][1]), (bx('evi', 'vl'), P_['vl'][1])])
              + res + F.num(327, P_['dis'][1], 2))
        s3 = (C('gw', 'es', 'l', 't', color=REQ, fx=fx_draw(3, 0), via=[(P_['es'][0], P_['gw'][1])])
              + C('es', 'vl', 'l', 'r', color=REQ, fx=fx_draw(3, 500), via=[(P_['vl'][0] + 50, P_['es'][1]), (P_['vl'][0] + 50, P_['vl'][1])])
              + F.num(P_['es'][0], (P_['gw'][1] + P_['es'][1] - 34) / 2, 3))
        return F.svg('-8 -8 800 358', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    base += F.box(205, 1, 582, 176, 'Training: retire and re-admit', 'gpu-sync', badge='EKS·GPU')
    c = spread(205, 582, 6)
    nodes += N('rf', c[0], yt, 'warning', 'Rank fault', fx=fx_pulse(1, 0))
    nodes += N('dw', c[0], yb, 'warning', 'Workload\nevicted', fx=fx_pulse(1, 300))
    nodes += N('ret', c[1], ym, 'job', 'Retire\nattempt', fx=fx_pulse(1, 500))
    nodes += N('stop', c[2], ym, 'hourglass', 'Stop barrier', fx=fx_pulse(1, 1000))
    nodes += N('fen', c[3], ym, 'shield', 'Fencing', fx=fx_pulse(2, 0))
    nodes += N('rea', c[4], ym, 'kueue', 'Re-admit', fx=fx_pulse(2, 500))
    nodes += N('res', c[5], ym, 'efs', 'Resume from\ncheckpoint', fx=fx_pulse(2, 1000))
    base += nodes
    P_ = F.pos
    def mid(a, d, dy=0, dx=0):
        return ((P_[a][0] + P_[d][0]) / 2 + dx, P_[a][1] + dy)
    base += C('dcgm', 'nh', color=BLOCK)
    xm = (P_['rf'][0] + P_['ret'][0]) / 2
    s1 = (C('nh', 'dw', 'r', 'l', color=CTRL, fx=fx_draw(1, 0), via=[(201, P_['nh'][1]), (201, P_['dw'][1])])
          + C('rf', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(1, 600), via=[(xm, P_['rf'][1]), (xm, P_['ret'][1])])
          + C('dw', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(1, 600), via=[(xm, P_['dw'][1]), (xm, P_['ret'][1])])
          + C('ret', 'stop', color=CTRL, fx=fx_draw(1, 1000)) + F.num(*mid('ret', 'stop'), 1))
    s2 = (C('stop', 'fen', color=CTRL, fx=fx_draw(2, 0)) + C('fen', 'rea', color=CTRL, fx=fx_draw(2, 400)) + C('rea', 'res', color=STATE, fx=fx_draw(2, 800))
          + F.num(*mid('fen', 'rea'), 2))
    return F.svg('-8 -8 800 196', title, desc, [s1, s2], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga3'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
