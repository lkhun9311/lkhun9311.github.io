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
    GX = 674
    # Icon tops of the node group rows.
    r1, r2, r3, r4 = 584, 708, 822, 924
    base = ''
    # Frames, outermost first, so every line drawn later stays on top of them.
    base += F.box(96, 0, 404, 110, 'GitHub', 'scm-branch')
    base += F.box(508, 0, W - 508, 110, 'Local PC', 'laptop')
    base += F.box(0, 120, W, 900, 'AWS account', AWSG + 'AWS-Account_32.svg', color='#232f3e', logo='square')
    base += F.box(8, 152, W - 16, 860, 'ap-northeast-2', AWSG + 'Region_32.svg', color=TEAL, dash=True, logo='square')
    base += F.box(208, 186, 284, 186, 'Kept between sessions', 'bucket', dash=True)
    base += F.box(516, 186, W - 532, 186, 'Built for a session', 'cloud', dash=True)
    base += F.box(16, 388, W - 32, 616, 'VPC', AWSG + 'Virtual-private-cloud-VPC_32.svg', color=PURP, logo='square')
    base += F.box(24, 482, 536, 514, 'CPU node zone', 'region', color=TEAL, dash=True)
    base += F.box(32, 512, 180, 150, 'Public subnet', AWSG + 'Public-subnet_32.svg', color=GREENF, logo='square')
    base += F.box(220, 512, 332, 476, 'Private subnet', AWSG + 'Private-subnet_32.svg', color=TEAL, logo='square')
    base += F.box(228, 544, 316, 436, 'CPU node group', 'cpu', color=ORANGE)
    base += F.box(c[1] - 40, 670, 233, 116, 'Gateway (Go)', 'network', badge='EKS·GPU')
    base += F.box(584, 482, 176, 514, 'GPU node zone', 'region', color=TEAL, dash=True)
    base += F.box(592, 512, 160, 476, 'Private subnet', AWSG + 'Private-subnet_32.svg', color=TEAL, logo='square')
    base += F.box(600, 544, 148, 436, 'GPU nodes', 'gpu-sync', color=ORANGE)
    N = F.node
    # Outside the account.
    base += N('repo', 180, 34, 'github', 'Repository\ndeploy branch')
    base += N('actions', 262, 34, 'gha', 'GitHub\nActions')
    base += N('kubectl', 556, 34, 'k8s', 'kubectl')
    base += N('script', 648, 34, 'cronjob', 'Session\nscript')
    base += N('tf', 740, 34, 'terraform', 'Terraform')
    # Kept between sessions: two rows of three.
    k = [258, 350, 442]
    ka, kb = 218, 296
    base += N('ecr', k[0], ka, 'ecr', 'Amazon ECR')
    base += N('evb', k[1], ka, 'evrule', 'EventBridge')
    base += N('reap', k[2], ka, 'lambda', 'Session\nreaper')
    base += N('kms', k[0], kb, 'kms', 'AWS KMS')
    base += N('s3', k[1], kb, 's3', 'Amazon S3')
    base += N('lease', k[2], kb, 'lease', 'Session lease')
    # Built for a session.
    bt = 250
    base += N('eks', 566, bt, 'eks', 'Amazon EKS\ncontrol plane')
    base += N('efs', 654, bt, 'efs', 'Amazon EFS')
    base += N('dead', 736, bt, 'scheduler', 'GPU\ndeadline')
    # VPC edge and endpoint.
    base += N('igw', 180, 412, IGW, 'Internet gateway')
    base += N('vpce', k[1], 412, 'vpce', 'S3 endpoint')
    base += N('nat', 180, r1, 'nat', 'NAT\ngateway')
    # CPU node group.
    base += N('argo', c[0], r1, 'argo', 'Argo CD')
    base += N('kueue', c[3], r1, 'kueue', 'Kueue')
    base += N('client', c[0], r2, 'client', 'Tenant\nclients')
    base += N('key', c[1], r2, 'key', 'API key')
    base += N('pol', c[2], r2, 'bucket', 'Tenant\npolicy')
    base += N('hold', c[3], r2, 'holdcap', 'HoldCap')
    base += N('ledger', c[0], r3, 'ledger', 'Usage\nledger')
    base += N('capi', c[1], r3, 'deploy', 'Control\nAPI')
    base += N('bill', c[2], r3, 'kotlin', 'Billing')
    base += N('gate', c[3], r3, 'invoice', 'Invoice\ngate')
    base += N('oper', c[2], r1, 'deploy', 'Operator')
    base += N('pg1', c[1] - 5, r4, 'postgres', 'PostgreSQL')
    base += N('pg2', c[2] + 5, r4, 'postgres', 'PostgreSQL')
    # GPU nodes.
    base += N('ranks', GX, r1, 'pod', 'Training\nranks')
    base += N('vllm', GX, r2, 'vllm', 'vLLM\nengine')
    base += N('dp', GX, r3, 'ds', 'Device\nplugin')
    P_ = F.pos
    C = F.conn
    def cy(key):
        return P_[key][1]
    def raw(pts, color, marker, story=0, delay=0, dashed=False, width=1.6):
        d = 'M' + ' L'.join(f'{x:g} {y:g}' for x, y in pts)
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        fx = fx_draw(story, delay) if story else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}" marker-end="url(#{F.P}-{marker})"{dd}{fx}/>'
    lab = lambda n: 51 + LH * (n - 1)  # distance from an icon top to the bottom of its label
    # Static paths: they belong to no story and stay faded while a story plays.
    base += C('s3', 'kms', 'l', 'r', color=CTRL)
    base += C('script', 'kubectl', 'l', 'r', color=CTRL)
    base += C('script', 'tf', color=CTRL)
    base += raw([(740, 34 + lab(1) + 4), (740, 117)], CTRL, 'ctl')
    base += raw([(556, 34 + lab(1) + 4), (556, 140), (504, 140), (504, cy('eks')), (566 - 21, cy('eks'))], CTRL, 'ctl')
    base += raw([(566, bt + lab(2) + 4), (566, 474), (466, 474), (466, 541)], CTRL, 'ctl')
    base += raw([(k[1], 479), (k[1], 412 + lab(1) + 4)], CTRL, 'ctl')
    base += raw([(k[1], 412 - 4), (k[1], kb + lab(1) + 4)], CTRL, 'ctl')
    base += raw([(c[1], r3 + lab(2) + 4), (c[1], r4 - 4)], USAGE, 'use')
    base += raw([(c[2], r3 + lab(1) + 4), (c[2], r4 - 4)], USAGE, 'use')
    # Story 1: the Gateway request path.
    sse = (raw([(GX - 21, cy('vllm') + 10), (546, cy('vllm') + 10)], REQ, 'req', 1, 1200)
           + f'<text x="624" y="{cy("vllm") + 28}" font-size="13" fill="{INK}" text-anchor="middle">SSE</text>')
    s1 = (C('client', 'key', color=REQ, fx=fx_draw(1, 0)) + C('key', 'pol', color=REQ, fx=fx_draw(1, 300))
          + C('pol', 'hold', color=REQ, fx=fx_draw(1, 600), dashed=True) + C('hold', 'vllm', color=REQ, fx=fx_draw(1, 900)) + sse)
    # Story 2: usage records into the ledger and the Control API.
    gx = c[1] - 32
    s2 = (raw([(gx, 786), (gx, 806), (c[0], 806), (c[0], r3 - 4)], USAGE, 'use', 2, 0)
          + C('ledger', 'capi', color=USAGE, fx=fx_draw(2, 400)))
    # Story 3: rating over gRPC and the invoice gate.
    s3 = C('capi', 'bill', color=USAGE, fx=fx_draw(3, 0)) + C('bill', 'gate', color=USAGE, fx=fx_draw(3, 400))
    # Story 4: engine reconcile and training admission with checkpoints on EFS.
    ox = 572
    s4 = (raw([(c[2], r1 + lab(1) + 4), (c[2], 656), (ox, 656), (ox, cy('vllm') - 10), (GX - 21, cy('vllm') - 10)], CTRL, 'ctl', 4, 0)
          + C('kueue', 'ranks', color=CTRL, fx=fx_draw(4, 400))
          + raw([(GX + 21, cy('ranks')), (722, cy('ranks')), (722, 468), (654, 468), (654, bt + lab(1) + 4)], STATE, 'sta', 4, 800))
    # Story 5: image publish, the digest record and the GitOps sync out through NAT.
    s5 = (raw([(262, 34 + lab(2) + 4), (262, 140), (204, 140), (204, cy('ecr')), (258 - 21, cy('ecr'))], CTRL, 'ctl', 5, 0)
          + C('actions', 'repo', 'l', 'r', color=CTRL, fx=fx_draw(5, 300))
          + C('argo', 'nat', 'l', 'r', color=CTRL, fx=fx_draw(5, 600))
          + raw([(180, r1 - 4), (180, 412 + lab(1) + 4)], CTRL, 'ctl', 5, 800)
          + raw([(180, 408), (180, 34 + lab(2) + 4)], CTRL, 'ctl', 5, 1000))
    # Story 6: the GPU deadline and the session reaper.
    s6 = (raw([(736, bt + lab(2) + 4), (736, 541)], CTRL, 'ctl', 6, 0)
          + C('evb', 'reap', color=CTRL, fx=fx_draw(6, 300))
          + raw([(k[2], ka + lab(2) + 4), (k[2], kb - 4)], CTRL, 'ctl', 6, 600))
    # Badges of the usage path sit above the arrow they describe, joined by a short stem.
    ya = cy('capi')
    m7, m8 = (c[1] + c[2]) / 2, (c[2] + c[3]) / 2
    pills = (F.pill(m7 + 26, 794, 'LOCAL', steps='3') + F.pill(m8 + 47, 794, 'EKS·GPU', steps='3')
             + ''.join(f'<path data-f="3" d="M{x} 814 L{x} {ya - 3}" stroke="#545B64" stroke-width="1" fill="none"/>' for x in (m7, m8)))
    base += pills
    # The two lines run only 82 apart, so each label sits on its own line in that line's colour.
    # They are drawn after the lines so the halo hides the line behind the letters.
    F.titles.append(f'<text data-f="4" x="654" y="452" font-size="13" fill="{STATE}" text-anchor="middle" stroke="{HALO}" stroke-width="8" paint-order="stroke">{html.escape(tr("Checkpoints"), quote=False)}</text>'
                    + f'<text data-f="6" y="342" font-size="13" fill="{CTRL}" text-anchor="middle" stroke="{HALO}" stroke-width="8" paint-order="stroke">'
                    + ''.join(f'<tspan x="736" dy="{0 if i == 0 else 16}">{html.escape(w, quote=False)}</tspan>' for i, w in enumerate(tr("Scale down").split(' ')))
                    + '</text>')
    # The training badge sits on the checkpoint lane and is drawn after the lines so the lane runs under it.
    F.titles.append(F.pill(654 + 41, 400, 'EKS·GPU', steps='4').replace('data-fz="s:4"', 'data-f="4"'))
    steps = [s1, s2, s3, s4, s5, s6]
    return F.svg(f'-8 -8 800 {1020 + 16}', title, desc, steps, F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
