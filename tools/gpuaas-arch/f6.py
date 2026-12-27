from lib import *

def spread(x, w, n, pad=10):
    inner = w - 2 * pad
    return [x + pad + inner / n * (i + 0.5) for i in range(n)]

def build_part(part, tr=lambda s: s, title='', desc='', P='ga6'):
    """part 'a' draws the model release lane, part 'b' draws delegated routing, model download and the Triton engine."""
    F = Fig(P, tr)
    N = F.node
    base = ''
    nodes = ''
    k0 = 0 if part == 'a' else 3
    kk = lambda n: n - k0
    A, B, Cc = 1, 1, 209
    if part == 'a':
        base += F.box(1, A, 786, 214, 'Model release through the Control API', 'commit', badge='LOCAL')
        a = spread(1, 786, 8)
        ya = A + 36
        nodes += N('cl', a[0], ya, 'client', 'Caller', fx=fx_pulse(1, 0))
        nodes += N('tok', a[1], ya, 'key', 'Signed token', fx=fx_pulse(1, 300))
        nodes += N('rapi', a[2], ya, 'grpc', 'Release API', fx=fx_pulse(1, 600))
        nodes += N('chk', a[3], ya, 'checklist', 'Expected object\nand owner', fx=fx_pulse(2, 0))
        nodes += N('int', a[4], ya, 'ledger', 'Intent\nrecord', fx=fx_pulse(2, 400))
        nodes += N('idp', a[5], ya, 'crd', 'Inference\nDeployment', fx=fx_pulse(2, 800))
        nodes += N('adm', a[6], ya, 'shield', 'Admission\npolicy', fx=fx_pulse(2, 1200))
        nodes += N('out', a[7], ya, 'ledger', 'Outcome\nrecord', fx=fx_pulse(3, 0))
        yd = ya + 96
        nodes += N('d1', a[1], yd, 'warning', 'Plaintext or\ninvalid token', fx=fx_pulse(3, 300))
        nodes += N('d2', a[3], yd, 'warning', 'Stale or\nrefused release', fx=fx_pulse(3, 600))
        nodes += N('d3', a[6], yd, 'warning', 'Admission\ndenied', fx=fx_pulse(3, 900))
    else:
        base += F.box(1, B, 786, 200, 'Delegated routing through an endpoint picker', 'route', badge='LOCAL')
        base += F.box(1, Cc, 520, 138, 'Model download with a store credential', 's3')
        base += F.box(529, Cc, 258, 138, 'Triton engine', 'cube', badge='DESIGN')
        r1, r2 = B + 46, B + 128
        d = spread(1, 786, 6)
        nodes += N('ten', d[0], r1, 'client', 'Tenant', fx=fx_pulse(1, 0))
        nodes += N('gw', d[1], r1, 'deploy', 'Gateway', fx=fx_pulse(1, 300))
        nodes += N('epp', d[3], r1, 'ep', '', fx=fx_pulse(1, 600))
        nodes += f'<text x="{d[3]}" y="{r1 - 6}" font-size="12" fill="{INK}" text-anchor="middle">{F.tr("Endpoint picker")}</text>'
        nodes += N('pod', d[5], r1, 'pod', 'Engine Pod', fx=fx_pulse(1, 1200))
        nodes += N('op', d[0], r2, 'deploy', 'Operator', fx=fx_pulse(2, 0))
        nodes += N('pool', d[2], r2, 'svc', 'InferencePool', fx=fx_pulse(2, 400))
        nodes += N('pol', d[4], r2, 'shield', 'Pool ownership\npolicy', fx=fx_pulse(2, 800))
        m = spread(1, 520, 5)
        yc = Cc + 52
        nodes += N('mop', m[0], yc, 'deploy', 'Operator', fx=fx_pulse(3, 0))
        nodes += N('mf', m[1], yc, 'job', 'model-fetch', mono=True, fx=fx_pulse(3, 300))
        nodes += N('cred', m[2], yc, 'secret', 'Tenant store\ncredential', fx=fx_pulse(3, 600))
        nodes += N('s3', m[3], yc, 's3', 'Object store', fx=fx_pulse(3, 900))
        nodes += N('eng', m[4], yc, 'vllm', 'vLLM\nread-only files', fx=fx_pulse(3, 1500))
        t = spread(529, 258, 3)
        nodes += N('spec', t[0], yc, 'crd', 'engine:\ntriton', fx=fx_pulse(4, 0))
        nodes += N('pin', t[1], yc, 'deploy', 'Controller', fx=fx_pulse(4, 300))
        nodes += N('deg', t[2], yc, 'deploy', 'Deployment\nno GPU run yet', fx=fx_pulse(4, 700))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a_, b_, dy=-14, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    def drop(a_, b_, lines, k, d):
        x = P_[a_][0]
        y1 = P_[a_][1] + 17 + 15 + 14 * (lines - 1) + 3
        y2 = P_[b_][1] - 17 - 3
        return (f'<path d="M{x:.1f} {y1:.1f} L{x:.1f} {y2:.1f}" fill="none" stroke="{BLOCK}" stroke-width="1.6" marker-end="url(#{F.P}-blk)"' + fx_draw(k, d) + '/>')
    if part == 'a':
        s1 = C('cl', 'tok', color=CTRL, fx=fx_draw(1, 0)) + C('tok', 'rapi', color=CTRL, fx=fx_draw(1, 300)) + F.num(*mid('cl', 'tok'), 1)
        s2 = (C('rapi', 'chk', color=CTRL, fx=fx_draw(2, 0)) + C('chk', 'int', color=CTRL, fx=fx_draw(2, 300)) + C('int', 'idp', color=CTRL, fx=fx_draw(2, 600))
              + C('idp', 'adm', color=STATE, fx=fx_draw(2, 900)) + F.num(*mid('chk', 'int'), 2))
        s3 = (C('adm', 'out', color=STATE, fx=fx_draw(3, 0)) + F.num(*mid('adm', 'out'), 3)
              + drop('tok', 'd1', 1, 3, 300) + drop('chk', 'd2', 2, 3, 600) + drop('adm', 'd3', 2, 3, 900))
        return F.svg('-8 -8 800 224', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    yy = P_['gw'][1] - 38
    yc = Cc + 52
    s1 = (C('ten', 'gw', color=REQ, fx=fx_draw(1, 0)) + C('gw', 'epp', color=CTRL, fx=fx_draw(1, 300))
          + C('epp', 'pod', color=CTRL, fx=fx_draw(1, 600))
          + C('gw', 'pod', 't', 't', color=REQ, fx=fx_draw(1, 900), via=[(P_['gw'][0], yy), (P_['pod'][0], yy)])
          + F.num(*mid('ten', 'gw'), 1))
    s2 = (C('op', 'pool', color=CTRL, fx=fx_draw(2, 0))
          + f'<path d="M{P_["op"][0] + 21} {P_["op"][1] - 9} L{P_["pool"][0] - 50} {P_["op"][1] - 9} L{P_["pool"][0] - 50} {P_["op"][1] - 24} L{P_["epp"][0]} {P_["op"][1] - 24} L{P_["epp"][0]} {P_["epp"][1] + 21}" fill="none" stroke="{CTRL}" stroke-width="1.6" marker-end="url(#{F.P}-ctl)"' + fx_draw(2, 300) + '/>'
          + C('pol', 'pool', 'l', 'r', color=BLOCK, fx=fx_draw(2, 700)) + F.num(*mid('op', 'pool', dy=-27), 2))
    s3 = (C('mop', 'mf', color=CTRL, fx=fx_draw(3, 0)) + C('cred', 'mf', 'l', 'r', color=STATE, fx=fx_draw(3, 300))
          + f'<path d="M{P_["s3"][0]} {yc-4} L{P_["s3"][0]} {yc-12} L{P_["mf"][0]+8} {yc-12} L{P_["mf"][0]+8} {yc-5}" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"' + fx_draw(3, 600) + '/>'
          + f'<path d="M{P_["mf"][0]-8} {yc-4} L{P_["mf"][0]-8} {yc-22} L{P_["eng"][0]} {yc-22} L{P_["eng"][0]} {yc-5}" fill="none" stroke="{STATE}" stroke-width="1.6" marker-end="url(#{F.P}-sta)"' + fx_draw(3, 1000) + '/>'
          + F.num(*mid('mop', 'mf'), 3))
    s4 = C('spec', 'pin', color=CTRL, fx=fx_draw(4, 0)) + C('pin', 'deg', color=CTRL, fx=fx_draw(4, 300)) + F.num(*mid('spec', 'pin'), 4)
    return F.svg('-8 -8 800 356', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga6a'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
