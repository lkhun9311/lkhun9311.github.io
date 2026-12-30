from lib import *
import os

# The overview carries no step numbers.
# Its six stories still play in turn: each story only brings its own paths to full strength and fades the rest.
IGW = os.path.join(v9lib.AWSR, 'Res_Networking-Content-Delivery/Res_Amazon-VPC_Internet-Gateway_48.svg')

def build(tr=lambda s: s, title='', desc='', P='ga1'):
    F = Fig(P, tr)
    AWSG = v9lib.AWSG
    TEAL, PURP, GREENF, ORANGE = '#00a4a6', '#8c4fff', '#7aa116', '#ed7100'
    W = 784
    # Columns of the CPU node group and the GPU column.
    c = [268 + 79 * i for i in range(4)]
    GX = 659
    # The lane right of the GPU nodes that carries the checkpoints up to EFS.
    LX = 735
    # Icon tops of the node group rows: telemetry, controllers, the Gateway, usage and billing, databases.
    r0, r1, r2, r3, r4 = 660, 762, 886, 1000, 1102
    base = ''
    # Frames, outermost first, so every line drawn later stays on top of them.
    base += F.box(96, 0, 404, 110, 'GitHub', 'scm-branch')
    base += F.box(508, 0, W - 508, 110, 'Local PC', 'laptop')
    base += F.box(0, 120, W, 1087, 'AWS account', AWSG + 'AWS-Account_32.svg', color='#232f3e', logo='square')
    base += F.box(8, 228, W - 16, 971, 'ap-northeast-2', AWSG + 'Region_32.svg', color=TEAL, dash=True, logo='square')
    # The kept group leaves a notch at its lower right: the session lease sits there, outside the group.
    kept = F.box(208, 262, 284, 186, 'Kept between sessions', 'bucket', dash=True)
    base += kept.replace('<rect x="208" y="262" width="284" height="186" rx="4" ', '<path d="M208 262 H492 V357 H400 V448 H208 Z" ', 1)
    assert 'M208 262 H492' in base
    base += F.box(516, 262, W - 532, 186, 'Built for a session', 'cloud', dash=True)
    base += F.box(16, 464, W - 32, 727, 'VPC', AWSG + 'Virtual-private-cloud-VPC_32.svg', color=PURP, logo='square')
    base += F.box(24, 558, 536, 625, 'CPU node zone', 'region', color=TEAL, dash=True)
    base += F.box(32, 588, 180, 250, 'Public subnet', AWSG + 'Public-subnet_32.svg', color=GREENF, logo='square')
    base += F.box(220, 588, 332, 587, 'Private subnet', AWSG + 'Private-subnet_32.svg', color=TEAL, logo='square')
    base += F.box(228, 620, 316, 547, 'CPU node group', 'cpu', color=ORANGE)
    base += F.box(c[1] - 40, r2 - 38, 233, 116, 'Gateway (Go)', 'network', badge='EKS·GPU')
    base += F.box(584, 558, 176, 625, 'GPU node zone', 'region', color=TEAL, dash=True)
    base += F.box(592, 588, 160, 587, 'Private subnet', AWSG + 'Private-subnet_32.svg', color=TEAL, logo='square')
    base += F.box(600, 620, 118, 547, 'GPU nodes', 'gpu-sync', color=ORANGE)
    N = F.node
    # Outside the account.
    base += N('repo', 180, 34, 'github', 'Repository\ndeploy branch')
    base += N('actions', 262, 34, 'gha', 'GitHub\nActions')
    base += N('kubectl', 556, 34, 'k8s', 'kubectl')
    base += N('script', 648, 34, 'cronjob', 'Session\nscript')
    base += N('tf', 740, 34, 'terraform', 'Terraform')
    # In the account and in no Region.
    base += N('budget', 76, 146, 'budgets', 'AWS Budgets')
    base += N('iam', 262, 146, 'iamrole', 'IAM roles\nGitHub OIDC')
    # Kept between sessions: two rows, and the session lease in the notch.
    k = [262, 350, 442]
    ka, kb = 284, 374
    base += N('ecr', k[0], ka, 'ecr', 'Amazon ECR')
    base += N('evb', k[1], ka, 'evrule', 'EventBridge')
    base += N('reap', k[2], ka, 'lambda', 'Session\nreaper')
    base += N('kms', k[0], kb, 'kms', 'AWS KMS')
    base += N('s3', k[1], kb, 's3', 'Amazon S3')
    base += N('lease', k[2] + 14, kb, 'lease', 'Session lease')
    # Built for a session.
    bt = 326
    base += N('eks', 566, bt, 'eks', 'Amazon EKS\ncontrol plane')
    base += N('dead', 654, bt, 'scheduler', 'GPU\ndeadline')
    base += N('efs', LX, bt, 'efs', 'Amazon\nEFS')
    # VPC edge and endpoint.
    base += N('igw', 180, 488, IGW, 'Internet gateway')
    base += N('vpce', k[1], 488, 'vpce', 'S3 endpoint')
    base += N('nat', 180, r1, 'nat', 'NAT\ngateway')
    # CPU node group.
    base += N('jaeger', c[0], r0, 'jaeger', 'Jaeger')
    base += N('coll', c[1], r0, 'otel', 'OTel\nCollector')
    base += N('prom', c[3], r0, 'prom', 'Prometheus')
    base += N('argo', c[0], r1, 'argo', 'Argo CD')
    base += N('oper', c[2], r1, 'deploy', 'Operator')
    base += N('kueue', c[3], r1, 'kueue', 'Kueue')
    base += N('client', c[0], r2, 'client', 'Tenant\nclients')
    base += N('key', c[1], r2, 'key', 'API key')
    base += N('pol', c[2], r2, 'bucket', 'Tenant\npolicy')
    base += N('hold', c[3], r2, 'holdcap', 'HoldCap')
    base += N('ledger', c[0], r3, 'ledger', 'Usage\nledger')
    base += N('capi', c[1], r3, 'deploy', 'Control\nAPI')
    base += N('bill', c[2], r3, 'kotlin', 'Billing')
    base += N('gate', c[3], r3, 'invoice', 'Invoice\ngate')
    base += N('pg1', c[1] - 5, r4, 'postgres', 'PostgreSQL')
    base += N('pg2', c[2] + 5, r4, 'postgres', 'PostgreSQL')
    # GPU nodes.
    base += N('dcgm', GX, r0, 'ds', 'DCGM\nexporter')
    base += N('ranks', GX, r1, 'pod', 'Training\nranks')
    base += N('vllm', GX, r2, 'vllm', 'vLLM\nengine')
    base += N('dp', GX, r3, 'ds', 'Device\nplugin')
    P_ = F.pos
    C = F.conn
    def cy(key):
        return P_[key][1]
    def raw(pts, color, story=0, delay=0, dashed=False, width=1.6):
        d = 'M' + ' L'.join(f'{x:g} {y:g}' for x, y in pts)
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        fx = fx_draw(story, delay) if story else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" marker-end="url(#{F.P}-{MK[color]})"{dd}{fx}/>'
    lab = lambda n: 51 + LH * (n - 1)  # distance from an icon top to the bottom of its label
    # Static paths: they belong to no story and stay faded while a story plays.
    base += C('s3', 'kms', 'l', 'r', color=CTRL)
    base += C('script', 'kubectl', 'l', 'r', color=CTRL)
    base += C('script', 'tf', color=CTRL)
    base += raw([(740, 34 + lab(1) + 4), (740, 117)], CTRL)
    base += raw([(556, 34 + lab(1) + 4), (556, 134), (504, 134), (504, cy('eks')), (566 - 21, cy('eks'))], CTRL)
    base += raw([(566, bt + lab(2) + 4), (566, 550), (466, 550), (466, 617)], CTRL)
    # The private subnet reaches S3 through the gateway endpoint: the arrow starts on the subnet frame.
    base += raw([(k[1], 588), (k[1], 488 + lab(1) + 4)], CTRL)
    base += raw([(k[1], 488 - 4), (k[1], kb + lab(1) + 4)], CTRL)
    base += raw([(c[1], r3 + lab(2) + 4), (c[1], r4 - 4)], USAGE)
    base += raw([(c[2], r3 + lab(1) + 4), (c[2], r4 - 4)], USAGE)
    # The device plugin advertises the card that the Engine Pod requests.
    base += raw([(GX, r3 - 4), (GX, r2 + lab(2) + 4)], CTRL)
    # Telemetry: spans from the Gateway to the collector and on to Jaeger, and the Prometheus scrape of the DCGM exporter.
    base += raw([(c[1], r2 - 38), (c[1], r0 + lab(2) + 4)], TELE)
    base += C('coll', 'jaeger', 'l', 'r', color=TELE)
    base += C('prom', 'dcgm', color=TELE)
    # Story 1: the Gateway request path.
    sse = (raw([(GX - 21, cy('vllm') + 10), (546, cy('vllm') + 10)], REQ, 1, 1200)
           + f'<text x="{(546 + GX - 21) / 2:g}" y="{cy("vllm") + 28}" font-size="13" fill="{INK}" text-anchor="middle" stroke="{HALO}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">SSE</text>')
    s1 = (C('client', 'key', color=REQ, fx=fx_draw(1, 0)) + C('key', 'pol', color=REQ, fx=fx_draw(1, 300))
          + C('pol', 'hold', color=REQ, fx=fx_draw(1, 600), dashed=True) + C('hold', 'vllm', color=REQ, fx=fx_draw(1, 900)) + sse)
    # Story 2: usage records into the ledger and the Control API.
    gx = c[1] - 32
    s2 = (raw([(gx, r2 + 78), (gx, r3 - 16), (c[0], r3 - 16), (c[0], r3 - 4)], USAGE, 2, 0)
          + C('ledger', 'capi', color=USAGE, fx=fx_draw(2, 400)))
    # Story 3: rating over gRPC and the invoice gate.
    s3 = C('capi', 'bill', color=USAGE, fx=fx_draw(3, 0)) + C('bill', 'gate', color=USAGE, fx=fx_draw(3, 400))
    # Story 4: engine reconcile and training admission with checkpoints on EFS.
    ox = 572
    s4 = (raw([(c[2], r1 + lab(1) + 4), (c[2], r2 - 52), (ox, r2 - 52), (ox, cy('vllm') - 10), (GX - 21, cy('vllm') - 10)], CTRL, 4, 0)
          + C('kueue', 'ranks', color=CTRL, fx=fx_draw(4, 400))
          + raw([(GX + 21, cy('ranks')), (LX, cy('ranks')), (LX, bt + lab(2) + 4)], STATE, 4, 800))
    # Story 5: image publish through the OIDC role, the digest record, the GitOps sync out through NAT and the image pull.
    s5 = (raw([(262, 34 + lab(2) + 4), (262, 142)], CTRL, 5, 0)
          + raw([(262, 146 + lab(2) + 4), (262, 240), (196, 240), (196, cy('ecr') - 6), (k[0] - 21, cy('ecr') - 6)], CTRL, 5, 200)
          + C('actions', 'repo', 'l', 'r', color=CTRL, fx=fx_draw(5, 400))
          + C('argo', 'nat', 'l', 'r', color=CTRL, fx=fx_draw(5, 600))
          + raw([(180, r1 - 4), (180, 488 + lab(1) + 4)], CTRL, 5, 800)
          + raw([(180, 484), (180, 34 + lab(2) + 4)], CTRL, 5, 1000)
          + raw([(180, cy('ecr') + 8), (k[0] - 21, cy('ecr') + 8)], CTRL, 5, 1200))
    # Story 6: the GPU deadline and the session reaper.
    s6 = (raw([(654, bt + lab(2) + 4), (654, 555)], CTRL, 6, 0)
          + C('evb', 'reap', color=CTRL, fx=fx_draw(6, 300))
          + raw([(k[2], ka + lab(2) + 4), (k[2], kb - 4)], CTRL, 6, 600))
    # Badges of the usage path sit above the arrow they describe, joined by a short stem.
    ya = cy('capi')
    m7, m8 = (c[1] + c[2]) / 2, (c[2] + c[3]) / 2
    py = r3 - 28
    pills = (F.pill(m7 + 26, py, 'LOCAL', steps='3') + F.pill(m8 + 47, py, 'EKS·GPU', steps='3')
             + ''.join(f'<path data-f="3" d="M{x} {py + 20} L{x} {ya - 3}" stroke="#545B64" stroke-width="1" fill="none"/>' for x in (m7, m8)))
    base += pills
    # Each label sits beside its own line in that line's colour.
    # They are drawn after the lines so the halo hides the line behind the letters.
    F.titles.append(f'<text data-f="4" x="720" y="540" font-size="13" fill="{STATE}" text-anchor="middle" stroke="{HALO}" stroke-width="8" paint-order="stroke">{html.escape(tr("Checkpoints"), quote=False)}</text>'
                    + f'<text data-f="6" y="496" font-size="13" fill="{CTRL}" stroke="{HALO}" stroke-width="8" paint-order="stroke">'
                    + ''.join(f'<tspan x="662" dy="{0 if i == 0 else 16}">{html.escape(w, quote=False)}</tspan>' for i, w in enumerate(tr("Scale down").split(' ')))
                    + '</text>')
    # The training badge sits on the checkpoint lane and is drawn after the lines so the lane runs under it.
    F.titles.append(F.pill(764, 410, 'EKS·GPU', steps='4').replace('data-fz="s:4"', 'data-f="4"'))
    steps = [s1, s2, s3, s4, s5, s6]
    return F.svg(f'-8 -8 800 {1207 + 16}', title, desc, steps, F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
