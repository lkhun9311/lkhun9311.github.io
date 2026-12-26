from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga3'):
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 196, 346, 'Fault signal', 'eye', badge='LOCAL')
    base += F.box(205, 1, 582, 170, 'Serving: quarantine and replace', 'cube', badge='DESIGN')
    base += F.box(205, 179, 582, 168, 'Training: retire and re-admit', 'gpu-sync', badge='EKS·GPU')
    N = F.node
    ym, yt, yb, y2 = 65, 30, 100, 238
    nodes = N('dcgm', 55, ym, 'ds', 'DCGM exporter', fx=fx_pulse(1, 0))
    nodes += N('nh', 148, ym, 'deploy', 'NodeHealth', fx=fx_pulse(1, 500))
    nodes += N('sig', 55, y2, 'pulse', 'GPUSignal', fade=True)
    nodes += N('clr', 148, y2, 'refresh', 'Taint cleared', fade=True)
    b = spread(205, 582, 7)
    nodes += N('q', b[0], ym, 'tag', 'Quarantine', fx=fx_pulse(2, 0))
    nodes += N('dis', b[1], ym, 'pod', 'Displace\n(opt-in flag)', fx=fx_pulse(3, 0))
    nodes += N('sur', b[2], yt, 'refresh', 'Surge\n(single replica)', fx=fx_pulse(3, 500))
    nodes += N('evi', b[2], yb, 'api', 'Eviction API\n(otherwise)', fx=fx_pulse(3, 500))
    nodes += N('a10', b[3], ym, 'g5', 'Healthy A10G', fx=fx_pulse(3, 1000))
    nodes += N('vl', b[4], ym, 'vllm', 'vLLM', fx=fx_pulse(3, 1300))
    nodes += N('es', b[5], ym, 'svc', 'Engine Service')
    nodes += N('gw', b[6], ym, 'deploy', 'Gateway', fx=fx_pulse(4, 900))
    c = spread(205, 582, 6)
    nodes += N('rf', c[0], 205, 'warning', 'Rank fault', fx=fx_pulse(5, 0))
    nodes += N('dw', c[0], 272, 'warning', 'Workload\ndeactivated', fx=fx_pulse(5, 300))
    nodes += N('ret', c[1], y2, 'job', 'Retire attempt', fx=fx_pulse(5, 500))
    nodes += N('stop', c[2], y2, 'hourglass', 'Stop barrier', fx=fx_pulse(5, 1000))
    nodes += N('fen', c[3], y2, 'shield', 'Fencing', fx=fx_pulse(6, 0))
    nodes += N('rea', c[4], y2, 'kueue', 'Re-admit', fx=fx_pulse(6, 500))
    nodes += N('res', c[5], y2, 'efs', 'Resume from\ncheckpoint', fx=fx_pulse(6, 1000))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a, b, dy=-14, dx=0):
        return ((P_[a][0] + P_[b][0]) / 2 + dx, P_[a][1] + dy)
    s1 = C('dcgm', 'nh', color=BLOCK, fx=fx_draw(1, 0)) + F.num(*mid('dcgm', 'nh'), 1)
    s2 = C('nh', 'q', 'r', 'l', color=BLOCK, fx=fx_draw(2, 0), via=[(201, P_['nh'][1])]) + F.num(P_['q'][0] - 36, P_['q'][1] - 14, 2)
    bx = lambda a, b: (P_[a][0] + P_[b][0]) / 2
    s3 = (C('q', 'dis', color=CTRL, fx=fx_draw(3, 0))
          + C('dis', 'sur', 'r', 'l', color=CTRL, fx=fx_draw(3, 400), via=[(bx('dis', 'sur'), P_['dis'][1]), (bx('dis', 'sur'), P_['sur'][1])])
          + C('dis', 'evi', 'r', 'l', color=CTRL, fx=fx_draw(3, 400), via=[(bx('dis', 'evi'), P_['dis'][1]), (bx('dis', 'evi'), P_['evi'][1])])
          + C('sur', 'a10', 'r', 'l', color=CTRL, fx=fx_draw(3, 800), via=[(bx('sur', 'a10'), P_['sur'][1]), (bx('sur', 'a10'), P_['a10'][1])])
          + C('evi', 'a10', 'r', 'l', color=CTRL, fx=fx_draw(3, 800), via=[(bx('evi', 'a10'), P_['evi'][1]), (bx('evi', 'a10'), P_['a10'][1])])
          + C('a10', 'vl', color=CTRL, fx=fx_draw(3, 1200))
          + F.num(*mid('q', 'dis'), 3))
    s4 = C('gw', 'es', 'l', 'r', color=REQ, fx=fx_draw(4, 0)) + C('es', 'vl', 'l', 'r', color=REQ, fx=fx_draw(4, 500)) + F.num(*mid('es', 'gw'), 4)
    xm = (P_['rf'][0] + P_['ret'][0]) / 2
    s5 = (C('nh', 'dw', 'r', 'l', color=CTRL, fx=fx_draw(5, 0), via=[(201, P_['nh'][1]), (201, P_['dw'][1])])
          + C('rf', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(5, 600), via=[(xm, P_['rf'][1]), (xm, P_['ret'][1])])
          + C('dw', 'ret', 'r', 'l', color=CTRL, fx=fx_draw(5, 600), via=[(xm, P_['dw'][1]), (xm, P_['ret'][1])])
          + C('ret', 'stop', color=CTRL, fx=fx_draw(5, 1000)) + F.num(*mid('ret', 'stop'), 5))
    s6 = (C('stop', 'fen', color=CTRL, fx=fx_draw(6, 0)) + C('fen', 'rea', color=CTRL, fx=fx_draw(6, 400)) + C('rea', 'res', color=STATE, fx=fx_draw(6, 800))
          + F.num(*mid('fen', 'rea'), 6))
    return F.svg('-8 -8 800 362', title, desc, [s1, s2, s3, s4, s5, s6], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
