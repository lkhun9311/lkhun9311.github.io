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
        nodes += N('rapi', a[2] - 6, ya, 'grpc', 'Release API', fx=fx_pulse(1, 600))
        nodes += N('chk', a[3] + 4, ya, 'checklist', 'Expected object\nand owner', fx=fx_pulse(2, 0))
        nodes += N('int', a[4], ya, 'ledger', 'Intent\nrecord', fx=fx_pulse(2, 400))
        nodes += N('idp', a[5], ya, 'crd', 'Inference\nDeployment', fx=fx_pulse(2, 800))
        nodes += N('adm', a[6], ya, 'shield', 'Admission\npolicy', fx=fx_pulse(2, 1200))
        nodes += N('out', a[7], ya, 'ledger', 'Outcome\nrecord', fx=fx_pulse(3, 0))
        yd = ya + 96
        nodes += N('d1', a[1], yd, 'warning', 'Plaintext or\ninvalid token', fx=fx_pulse(3, 300))
        nodes += N('d2', a[3] + 4, yd, 'warning', 'Stale or\nrefused release', fx=fx_pulse(3, 600))
        nodes += N('d3', a[6], yd, 'warning', 'Admission\ndenied', fx=fx_pulse(3, 900))
    else:
        Cc = 288
        base += F.box(1, B, 786, 278, 'Delegated routing through an endpoint picker', 'route', badge='DESIGN')
        base += F.box(1, Cc, 520, 138, 'Model download with a store credential', 's3', badge='LOCAL')
        base += F.box(529, Cc, 258, 138, 'Triton engine', 'cube', badge='DESIGN')
        # The pool is a group of Pods, so it is a solid frame with its name rather than a node.
        base += (f'<rect x="450" y="40" width="326" height="118" rx="6" fill="none" stroke="{SITE}" stroke-width="1.2"/>'
                 f'<text x="460" y="58" font-size="13" font-weight="600" fill="{INK}">InferencePool</text>')
        r1 = 86
        nodes += N('ten', 50, r1, 'client', 'Tenant', fx=fx_pulse(1, 0))
        nodes += N('gw', 170, r1, 'deploy', 'Gateway', fx=fx_pulse(1, 300))
        nodes += N('pod', 520, r1, 'pod', 'Engine Pod', fx=fx_pulse(1, 1200))
        nodes += N('pod2', 613, r1, 'pod', 'Engine Pod')
        nodes += N('pod3', 706, r1, 'pod', 'Engine Pod')
        nodes += N('epp', 170, 170, 'ep', 'Endpoint picker\nbound to the pool', fx=fx_pulse(1, 600))
        nodes += N('op', 50, 170, 'deploy', 'Operator', fx=fx_pulse(2, 0))
        nodes += N('pol', 600, 204, 'shield', 'Pool must match\nits deployment', fx=fx_pulse(2, 800))
        nodes += N('prf', 724, 204, 'warning', 'Pool crossing\nTenants refused', fx=fx_pulse(2, 1100))
        nodes += N('rf', 330, 186, 'warning', '400 or 503,\nno fallback', fx=fx_pulse(1, 1500))
        m = spread(1, 520, 5)
        yc = Cc + 52
        nodes += N('mop', m[0] + 5, yc, 'deploy', 'Operator\ns3:// + SHA256', fx=fx_pulse(3, 0))
        nodes += N('mf', m[1] + 7, yc, 'pod', 'model-fetch\ninit container', fx=fx_pulse(3, 300))
        nodes += N('cred', m[2] + 15, yc, 'secret', 'Credential,\nmodel-fetch only', fx=fx_pulse(3, 600))
        nodes += N('s3', m[3] + 15, yc, 's3', 'Object store', fx=fx_pulse(3, 900))
        nodes += N('eng', m[4] + 3, yc, 'vllm', 'Engine\nread-only files', fx=fx_pulse(3, 1500))
        t = spread(529, 258, 3)
        nodes += N('spec', t[0], yc, 'crd', 'engine:\ntriton', fx=fx_pulse(4, 0))
        nodes += N('pin', t[1], yc, 'deploy', 'Controller', fx=fx_pulse(4, 300))
        nodes += N('deg', t[2], yc, 'deploy', 'Deployment,\nPod rollout', fx=fx_pulse(4, 700))
    base += nodes
    P_ = F.pos
    C = F.conn
    def mid(a_, b_, dy=0, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    nl = lambda s: len(F.tr(s).split('\n'))
    def drop(a_, b_, lines, k, d):
        x = P_[a_][0]
        y1 = P_[a_][1] + 17 + 15 + LH * (lines - 1) + 6
        y2 = P_[b_][1] - 17 - 3
        return (f'<path d="M{x:.1f} {y1:.1f} L{x:.1f} {y2:.1f}" fill="none" stroke="{BLOCK}" stroke-width="1.6" marker-end="url(#{F.P}-blk)"' + fx_draw(k, d) + '/>')
    if part == 'a':
        s1 = C('cl', 'tok', color=CTRL, fx=fx_draw(1, 0)) + C('tok', 'rapi', color=CTRL, fx=fx_draw(1, 300)) + F.num(*mid('cl', 'tok'), 1)
        s2 = (C('rapi', 'chk', color=CTRL, fx=fx_draw(2, 0)) + C('chk', 'int', color=CTRL, fx=fx_draw(2, 300)) + C('int', 'idp', color=CTRL, fx=fx_draw(2, 600))
              + C('idp', 'adm', color=STATE, fx=fx_draw(2, 900)) + F.num(*mid('chk', 'int'), 2))
        s3 = (C('adm', 'out', color=STATE, fx=fx_draw(3, 0)) + F.num(*mid('adm', 'out'), 3)
              + drop('tok', 'd1', nl('Signed token'), 3, 300) + drop('chk', 'd2', nl('Expected object\nand owner'), 3, 600) + drop('adm', 'd3', nl('Admission\npolicy'), 3, 900))
        return F.svg('-8 -8 800 224', title, desc, [s1, s2, s3], F.allmarkers(), base=base)
    yc = Cc + 52
    F.pos['poolf'] = (613, 150, 30)
    s1 = (C('ten', 'gw', color=REQ, fx=fx_draw(1, 0))
          + f'<path d="M162 {r1 + 34 + 16 + 6} L162 {170 - 4}" fill="none" stroke="{REQ}" stroke-width="1.6" marker-end="url(#{F.P}-req)"{fx_draw(1, 300)}/>'
          + f'<path d="M178 {170 - 2} L178 {r1 + 34 + 16 + 8}" fill="none" stroke="{CTRL}" stroke-width="1.6" marker-end="url(#{F.P}-ctl)"{fx_draw(1, 600)}/>'
          + f'<text x="190" y="150" font-size="13" fill="{INK}">{html.escape(F.tr("names a Pod"), quote=False)}</text>'
          + C('gw', 'pod', color=REQ, fx=fx_draw(1, 900))
          + f'<text x="262" y="{r1 + 38}" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(F.tr("dials it"), quote=False)}</text>'
          + f'<path d="M{170 + 19} {r1 + 2} L{330} {r1 + 2} L330 {186 - 4}" fill="none" stroke="{BLOCK}" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#{F.P}-blk)"{fx_draw(1, 1300)}/>'
          + f'<text x="{336}" y="{r1 + 60}" font-size="13" fill="{BLOCK}">{html.escape(F.tr("no usable pick"), quote=False)}</text>'
          + F.num(400, r1 + 17, 1))
    s2 = (C('op', 'epp', color=CTRL, fx=fx_draw(2, 0))
          + f'<path d="M50 {170 + 34 + 16 + 4} L50 262 L460 262 L460 {158 + 4}" fill="none" stroke="{CTRL}" stroke-width="1.6" marker-end="url(#{F.P}-ctl)"{fx_draw(2, 300)}/>'
          + f'<path d="M600 {204 - 4} L600 {158 + 4}" fill="none" stroke="{CTRL}" stroke-width="1.6" marker-end="url(#{F.P}-ctl)"{fx_draw(2, 600)}/>'
          + C('pol', 'prf', color=BLOCK, dashed=True, fx=fx_draw(2, 900))
          + F.num(110, 187, 2))
    s3 = (C('mop', 'mf', color=CTRL, dashed=True, fx=fx_draw(3, 0)) + C('cred', 'mf', 'l', 'r', color=USAGE, fx=fx_draw(3, 300))
          + f'<path d="M{P_["s3"][0]} {yc-4} L{P_["s3"][0]} {yc-12} L{P_["mf"][0]+8} {yc-12} L{P_["mf"][0]+8} {yc-5}" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"' + fx_draw(3, 600) + '/>'
          + f'<path d="M{P_["mf"][0]-8} {yc-4} L{P_["mf"][0]-8} {yc-22} L{P_["eng"][0]} {yc-22} L{P_["eng"][0]} {yc-5}" fill="none" stroke="{USAGE}" stroke-width="1.6" marker-end="url(#{F.P}-use)"' + fx_draw(3, 1000) + '/>'
          + F.num(*mid('mop', 'mf'), 3))
    s4 = C('spec', 'pin', color=CTRL, fx=fx_draw(4, 0)) + C('pin', 'deg', color=CTRL, fx=fx_draw(4, 300)) + F.num(*mid('spec', 'pin'), 4)
    return F.svg('-8 -8 800 434', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)

def build(tr=lambda s: s, title='', desc='', P='ga6a'):
    return build_part('a', tr, title, desc, P)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
