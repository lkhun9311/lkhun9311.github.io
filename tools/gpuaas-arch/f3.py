from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga3'):
    """part 'a' draws the fault signal and the serving lane, 'b' the fault signal and the training lane."""
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 196, 170, 'Fault signal', 'eye', badge='LOCAL')
    N = F.node
    C = F.conn
    ym, yt, yb = 65, 30, 100
    nodes = N('dcgm', 55, ym, 'ds', 'DCGM exporter', fx=fx_pulse(1, 0) if part == 'a' else '')
    nodes += N('nh', 148, ym, 'deploy', 'NodeHealth', fx=fx_pulse(1, 500) if part == 'a' else '')
    if part == 'a':
        base += F.box(205, 1, 582, 170, 'Serving: quarantine and replace', 'cube', badge='DESIGN')
        b = spread(205, 582, 7)
        nodes += N('q', b[0], ym, 'tag', 'Quarantine\n(taint)', fx=fx_pulse(1, 900))
        nodes += N('dis', b[1], ym, 'pod', 'Displace\n(opt-in flag)', fx=fx_pulse(2, 0))
        nodes += N('sur', b[2], yt, 'refresh', 'Surge\n(1 replica)', fx=fx_pulse(2, 500))
        nodes += N('evi', b[2], yb, 'api', 'Eviction API\n(otherwise)', fx=fx_pulse(2, 500))
        nodes += N('a10', b[3], ym, 'g5', 'Healthy A10G', fx=fx_pulse(2, 1000))
        nodes += N('vl', b[4], ym, 'vllm', 'vLLM', fx=fx_pulse(2, 1300))
        nodes += N('es', b[5], ym, 'svc', 'Engine Service')
        nodes += N('gw', b[6], ym, 'deploy', 'Gateway', fx=fx_pulse(3, 900))
        base += nodes
        P_ = F.pos
        def mid(a, c, dy=-14, dx=0):
            return ((P_[a][0] + P_[c][0]) / 2 + dx, P_[a][1] + dy)
        bx = lambda a, c: (P_[a][0] + P_[c][0]) / 2
        s1 = (C('dcgm', 'nh', color=BLOCK, fx=fx_draw(1, 0))
              + C('nh', 'q', 'r', 'l', color=BLOCK, fx=fx_draw(1, 500), via=[(201, P_['nh'][1])]) + F.num(*mid('dcgm', 'nh'), 1))
        s2 = (C('q', 'dis', color=CTRL, fx=fx_draw(2, 0))
              + C('dis', 'sur', 'r', 'l', color=CTRL, fx=fx_draw(2, 400), via=[(bx('dis', 'sur'), P_['dis'][1]), (bx('dis', 'sur'), P_['sur'][1])])
              + C('dis', 'evi', 'r', 'l', color=CTRL, fx=fx_draw(2, 400), via=[(bx('dis', 'evi'), P_['dis'][1]), (bx('dis', 'evi'), P_['evi'][1])])
              + C('sur', 'a10', 'r', 'l', color=CTRL, fx=fx_draw(2, 800), via=[(bx('sur', 'a10'), P_['sur'][1]), (bx('sur', 'a10'), P_['a10'][1])])
              + C('evi', 'a10', 'r', 'l', color=CTRL, fx=fx_draw(2, 800), via=[(bx('evi', 'a10'), P_['evi'][1]), (bx('evi', 'a10'), P_['a10'][1])])
              + C('a10', 'vl', color=CTRL, fx=fx_draw(2, 1200))
              + F.num(*mid('q', 'dis'), 2))
        s3 = C('gw', 'es', 'l', 'r', color=REQ, fx=fx_draw(3, 0)) + C('es', 'vl', 'l', 'r', color=REQ, fx=fx_draw(3, 500)) + F.num(*mid('es', 'gw'), 3)
        return F.svg('-8 -8 800 190', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    base += F.box(205, 1, 582, 170, 'Training: retire and re-admit', 'gpu-sync', badge='EKS·GPU')
    c = spread(205, 582, 6)
    nodes += N('rf', c[0], yt, 'warning', 'Rank fault', fx=fx_pulse(1, 0))
    nodes += N('dw', c[0], yb, 'warning', 'Workload\ndeactivated', fx=fx_pulse(1, 300))
    nodes += N('ret', c[1], ym, 'job', 'Retire attempt', fx=fx_pulse(1, 500))
    nodes += N('stop', c[2], ym, 'hourglass', 'Stop barrier', fx=fx_pulse(1, 1000))
    nodes += N('fen', c[3], ym, 'shield', 'Fencing', fx=fx_pulse(2, 0))
    nodes += N('rea', c[4], ym, 'kueue', 'Re-admit', fx=fx_pulse(2, 500))
    nodes += N('res', c[5], ym, 'efs', 'Resume from\ncheckpoint', fx=fx_pulse(2, 1000))
    base += nodes
    P_ = F.pos
    def mid(a, d, dy=-14, dx=0):
        return ((P_[a][0] + P_[d][0]) / 2 + dx, P_[a][1] + dy)
    base += C('dcgm', 'nh', color=BLOCK)
    xm = (P_['rf'][0] + P_['ret'][0]) / 2
    s1 = (C('nh', 'dw', 'r', 'l', color=CTRL, fx=fx_draw(1, 0), via=[(186, P_['nh'][1]), (186, P_['dw'][1])])
          + C('rf', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(1, 600), via=[(xm, P_['rf'][1]), (xm, P_['ret'][1])])
          + C('dw', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(1, 600), via=[(xm, P_['dw'][1]), (xm, P_['ret'][1])])
          + C('ret', 'stop', color=CTRL, fx=fx_draw(1, 1000)) + F.num(*mid('ret', 'stop'), 1))
    s2 = (C('stop', 'fen', color=CTRL, fx=fx_draw(2, 0)) + C('fen', 'rea', color=CTRL, fx=fx_draw(2, 400)) + C('rea', 'res', color=STATE, fx=fx_draw(2, 800))
          + F.num(*mid('fen', 'rea'), 2))
    return F.svg('-8 -8 800 190', title, desc, [s1, s2], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga3'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
