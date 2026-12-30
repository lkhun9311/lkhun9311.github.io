from lib import *
import fz

# The quota view carries no step numbers: it shows the whole resource model of one Tenant's GPU ceiling.
# Its four stories play in turn: the serving ceiling, the training ceiling, the request rate and the admission webhooks.

def build(tr=lambda s: s, title='', desc='', P='ga8'):
    F = Fig(P, tr)
    N = F.node
    C = F.conn
    T = tr
    def raw(pts, color, story=0, delay=0, dashed=False):
        d = 'M' + ' L'.join(f'{x:g} {y:g}' for x, y in pts)
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        fx = fx_draw(story, delay) if story else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.6" marker-end="url(#{F.P}-{MK[color]})"{dd}{fx}/>'
    y1, y2a, y2b, y3 = 36, 155, 240, 358
    base = ''
    base += F.box(245, 1, 541, 110, 'Serving ceiling when trainingQuota is false', 'quota', badge='EKS·GPU')
    base += F.box(245, 119, 541, 196, 'Training ceiling when trainingQuota is true', 'kueue', badge='EKS·GPU')
    base += F.box(245, 323, 541, 110, 'Request rate from rateLimit', 'bucket', badge='EKS·GPU')
    base += F.box(1, 270, 204, 163, 'Submit time', 'shield', badge='LOCAL')
    # The two Kueue queues that one policy owns.
    base += (f'<rect x="284" y="{y2a - 10}" width="214" height="74" rx="6" fill="none" stroke="{SITE}" stroke-width="1.2" stroke-dasharray="6 4"/>')
    nodes = N('gqp', 100, 40, 'crd', 'GPUQuotaPolicy\nper Tenant')
    nodes += N('rq', 330, y1, 'quota', 'ResourceQuota\nGPU requests', fx=fx_pulse(1, 300))
    nodes += N('pods', 510, y1, 'pod', 'Engine Pods', fx=fx_pulse(1, 700))
    nodes += N('infd', 690, y1, 'crd', 'InferenceDeployment', fx=fx_pulse(1, 500))
    nodes += N('cq', 330, y2a, 'quota', 'ClusterQueue', fx=fx_pulse(2, 300))
    nodes += N('lq', 450, y2a, 'crd', 'LocalQueue', fx=fx_pulse(2, 300))
    nodes += N('wl', 580, y2a, 'crd', 'Workload', fx=fx_pulse(2, 900))
    nodes += N('ranks', 710, y2a, 'pod', 'Rank Pods', fx=fx_pulse(2, 1400))
    nodes += N('rf', 330, y2b, 'tag', 'ResourceFlavor\nGPU node label', fx=fx_pulse(2, 600))
    nodes += N('job', 580, y2b, 'job', 'Job', fx=fx_pulse(2, 700))
    nodes += N('mltj', 710, y2b, 'crd', 'MLTrainingJob', fx=fx_pulse(2, 500))
    nodes += N('tb', 330, y3, 'bucket', 'Gateway\ntoken bucket', fx=fx_pulse(3, 300))
    nodes += N('rqs', 600, y3, 'client', 'Tenant\nrequests', fx=fx_pulse(3, 0))
    nodes += N('wh', 56, 304, 'shield', 'Admission\nwebhooks', fx=fx_pulse(4, 0))
    nodes += N('ref', 152, 304, 'warning', 'GPU Pod\nor Job\nrefused', fx=fx_pulse(4, 500))
    base += nodes
    base += fz.card(F, 14, 136, 180, ['Key fields', '`tenant', '`targetNamespace', '`limits.gpuCount', '`rateLimit', '`trainingQuota'])
    P_ = F.pos
    bus = 220
    g = P_['gqp'][1]
    s1 = (raw([(121, g - 4), (330 - 21, g - 4)], CTRL, 1, 0)
          + C('rq', 'pods', color=CTRL, fx=fx_draw(1, 400)) + C('infd', 'pods', 'l', 'r', color=CTRL, fx=fx_draw(1, 400))
          + f'<text x="{(330 + 510) / 2}" y="{P_["rq"][1] - 8}" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("caps"), quote=False)}</text>'
          + f'<text x="{(510 + 690) / 2}" y="{P_["rq"][1] - 8}" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("owns"), quote=False)}</text>')
    cya, cyb = y2a + 17, y2b + 17
    s2 = (raw([(121, g + 6), (bus, g + 6), (bus, cya), (284 - 4, cya)], CTRL, 2, 0)
          + C('lq', 'cq', 'l', 'r', color=CTRL, fx=fx_draw(2, 400))
          + raw([(330, y2a + 51 + 4), (330, y2b - 4)], CTRL, 2, 600)
          + C('mltj', 'job', 'l', 'r', color=CTRL, fx=fx_draw(2, 600))
          + raw([(580, y2b - 4), (580, y2a + 51 + 4)], CTRL, 2, 800)
          + C('wl', 'lq', 'l', 'r', color=CTRL, fx=fx_draw(2, 1000))
          + C('wl', 'ranks', color=CTRL, fx=fx_draw(2, 1300))
          + f'<text x="{(580 + 710) / 2}" y="{cya - 8}" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("admitted"), quote=False)}</text>'
          + f'<text x="{(450 + 580) / 2 + 12}" y="{cya - 8}" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("queue"), quote=False)}</text>')
    cy3 = y3 + 17
    s3 = (raw([(bus, cya), (bus, cy3), (330 - 21, cy3)], CTRL, 3, 0)
          + C('rqs', 'tb', 'l', 'r', color=REQ, fx=fx_draw(3, 300))
          + f'<text x="{(330 + 600) / 2}" y="{cy3 - 8}" font-size="13" fill="{BLOCK}" text-anchor="middle">{html.escape(T("HTTP 429 past the rate"), quote=False)}</text>')
    s4 = (C('wh', 'ref', color=BLOCK, fx=fx_draw(4, 200))
          + f'<text x="103" y="404" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("neither a queue label"), quote=False)}</text>'
          + f'<text x="103" y="421" font-size="13" fill="{INK}" text-anchor="middle">{html.escape(T("nor a ResourceQuota"), quote=False)}</text>')
    return F.svg('-8 -8 800 451', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
