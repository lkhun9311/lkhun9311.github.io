from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build(tr=lambda s: s, title='', desc='', P='ga3'):
    F = Fig(P, tr)
    base = ''
    base += F.box(1, 1, 196, 224, 'Fault signal', 'eye', badge='EKS·GPU')
    base += F.box(205, 1, 582, 108, 'Serving: quarantine and replace', 'cube', badge='DESIGN')
    base += F.box(205, 117, 582, 108, 'Training: retire and re-admit', 'gpu-sync', badge='EKS·GPU')
    N = F.node
    y1, y2 = 36, 152
    nodes = N('dcgm', 55, y1, 'ds', 'DCGM exporter', fx=fx_pulse(1, 0))
    nodes += N('nh', 148, y1, 'deploy', 'NodeHealth', fx=fx_pulse(1, 500))
    nodes += N('sig', 55, y2, 'pulse', 'GPUSignal', fade=True)
    nodes += N('clr', 148, y2, 'refresh', 'Taint cleared', fade=True)
    b = spread(205, 582, 6)
    nodes += N('q', b[0], y1, 'tag', 'Quarantine', fx=fx_pulse(2, 0))
    nodes += N('dis', b[1], y1, 'pod', 'Displace', fx=fx_pulse(3, 0))
    nodes += N('sur', b[2], y1, 'refresh', 'Surge', fx=fx_pulse(3, 500))
    nodes += N('vl', b[3], y1, 'vllm', 'vLLM', fx=fx_pulse(3, 1000))
    nodes += N('es', b[4], y1, 'svc', 'Engine Service')
    nodes += N('gw', b[5], y1, 'deploy', 'Gateway', fx=fx_pulse(4, 900))
    c = spread(205, 582, 6)
    nodes += N('rf', c[0], y2, 'warning', 'Rank fault', fx=fx_pulse(5, 0))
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
    s3 = (C('q', 'dis', color=CTRL, fx=fx_draw(3, 0)) + C('dis', 'sur', color=CTRL, fx=fx_draw(3, 400)) + C('sur', 'vl', color=CTRL, fx=fx_draw(3, 800))
          + F.num(*mid('dis', 'sur'), 3))
    s4 = C('vl', 'es', color=REQ, fx=fx_draw(4, 0)) + C('es', 'gw', color=REQ, fx=fx_draw(4, 500)) + F.num(*mid('vl', 'es'), 4)
    s5 = (C('nh', 'rf', 'r', 'l', color=BLOCK, fx=fx_draw(5, 0), via=[(201, P_['nh'][1]), (201, P_['rf'][1])])
          + C('rf', 'ret', color=CTRL, fx=fx_draw(5, 600)) + C('ret', 'stop', color=CTRL, fx=fx_draw(5, 1000)) + F.num(*mid('ret', 'stop'), 5))
    s6 = (C('stop', 'fen', color=CTRL, fx=fx_draw(6, 0)) + C('fen', 'rea', color=CTRL, fx=fx_draw(6, 400)) + C('rea', 'res', color=STATE, fx=fx_draw(6, 800))
          + F.num(*mid('fen', 'rea'), 6))
    return F.svg('-2 -2 792 230', title, desc, [s1, s2, s3, s4, s5, s6], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
