"""Small figures that zoom into one part of a large figure (owner 2026-12-28: show one large figure, then explain it in smaller figures).

Each zoom redraws only the nodes that one long step describes, with the details that used to sit in the step text.
zooms(key, tr) returns the SVGs that follow the large figure with that prefix, in step order.
"""
from lib import *

GREY = '#545B64'


def card(F, x, y, w, lines, color=SITE, dash=False, bold_first=True):
    """A white card with left-aligned lines; a line that starts with ` is code in the monospace face."""
    n = len(lines)
    h = 14 + 17 * n
    d = ' stroke-dasharray="5 4"' if dash else ''
    out = f'<g><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="#ffffff" stroke="{color}" stroke-width="1.4"{d}/>'
    for i, t in enumerate(lines):
        mono = t.startswith('`')
        t = F.tr(t[1:] if mono else t)
        fam = f' font-family="{MONO}" font-size="12.5"' if mono else ' font-size="13"'
        wgt = ' font-weight="600"' if (i == 0 and bold_first) else ''
        out += f'<text x="{x + 10}" y="{y + 20 + 17 * i}"{fam}{wgt} fill="{INK}">{html.escape(t, quote=False)}</text>'
    return out + '</g>'


def arrow(F, pts, color, dashed=False):
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    mk = {REQ: 'req', USAGE: 'use', CTRL: 'ctl', BLOCK: 'blk', STATE: 'sta'}[color]
    dd = ' stroke-dasharray="5 4"' if dashed else ''
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.6" marker-end="url(#{F.P}-{mk})"{dd}/>'


def tie(pts):
    """A thin grey line from a card to the thing it describes."""
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    return f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="1.2"/>'


def text(F, x, y, s, color=INK, anchor='middle', weight=''):
    w = f' font-weight="{weight}"' if weight else ''
    return f'<text x="{x}" y="{y}" font-size="13" fill="{color}" text-anchor="{anchor}"{w}>{html.escape(F.tr(s), quote=False)}</text>'


def below(F, k, lines):
    """The y just under the label of node k with the given number of label lines."""
    cx, cy, sz = F.pos[k]
    return cy + sz / 2 + 16 + 15.5 * (lines - 1) + 6


def done(F, w, h, base, title, desc=''):
    return F.svg(f'-8 -8 {w + 16} {h + 16}', title, desc, [], F.allmarkers(), base=base)


# ---- model release (ga6a) -------------------------------------------------------------------------

def z6a1(tr):
    F = Fig('gz6a1', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 264, 'TLS gRPC port of the Release API', 'lock', badge='LOCAL')
    b += N('cl', 80, 40, 'client', 'Caller')
    b += N('tok', 250, 40, 'key', 'Signed token\nbound to one\nknown caller')
    b += N('port', 450, 40, 'lock', 'TLS only,\nno plaintext\nfallback')
    b += N('rapi', 666, 40, 'grpc', 'Release API')
    b += card(F, 345, 150, 210, ['Plaintext connection', 'refused'], color=BLOCK)
    b += card(F, 556, 136, 220, ['`UNAUTHENTICATED', 'missing, unsigned,', 'altered or expired token', 'untrusted signing key,', 'issuer or audience', 'failed check not named'], color=BLOCK)
    b += C('cl', 'tok', color=CTRL) + C('tok', 'port', color=CTRL) + C('port', 'rapi', color=CTRL)
    b += arrow(F, [(450, below(F, 'port', 3)), (450, 146)], BLOCK)
    b += arrow(F, [(666, below(F, 'rapi', 1)), (666, 132)], BLOCK)
    return done(F, 786, 266, b, tr('The TLS gRPC port of the Release API and its two refusals'))


def z6a2(tr):
    F = Fig('gz6a2', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 240, 'Release API checks before the write', 'checklist', badge='LOCAL')
    b += N('req', 70, 40, 'checklist', 'Request with\nexpected UID\nand generation')
    b += N('rapi', 250, 40, 'grpc', 'Release API')
    b += N('int', 515, 40, 'ledger', 'release.intent', mono=True)
    b += N('upd', 693, 40, 'crd', 'Update sent')
    b += C('req', 'rapi', color=CTRL) + C('rapi', 'int', color=CTRL) + C('int', 'upd', color=STATE)
    b += text(F, 385, 50, 'recorded first')
    b += card(F, 24, 148, 190, ['`ABORTED', 'concurrent edit', 'nothing written'], color=BLOCK)
    b += card(F, 224, 148, 196, ['`FAILED_PRECONDITION', 'tracked by Argo CD', 'or scaled to zero'], color=BLOCK)
    b += card(F, 430, 148, 170, ['Same operation ID', 'retried call', 'no additional write'], color=STATE)
    b += card(F, 610, 148, 166, ['Writes only objects', 'labelled', '`release-owner=', '`control-api'], color=SITE)
    y0 = below(F, 'rapi', 1)
    b += arrow(F, [(244, y0), (244, 134), (119, 134), (119, 144)], BLOCK)
    b += arrow(F, [(256, y0), (256, 134), (322, 134), (322, 144)], BLOCK)
    b += arrow(F, [(515, below(F, 'int', 1)), (515, 144)], STATE, dashed=True)
    b += tie([(693, below(F, 'upd', 1)), (693, 148)])
    return done(F, 786, 242, b, tr('The checks of the Release API before it writes'))


def z6a3(tr):
    F = Fig('gz6a3', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 236, 'Admission policy, outcome and reconciler', 'shield')
    b += N('api', 80, 40, 'grpc', 'Release API')
    b += N('pol', 290, 40, 'shield', 'Admission\npolicy')
    b += N('dep', 500, 40, 'crd', 'Release fields of a\nmarked deployment')
    b += N('out', 700, 40, 'ledger', 'release.outcome', mono=True)
    b += N('wr', 80, 150, 'client', 'Other writer')
    b += N('den', 290, 150, 'warning', 'Write denied')
    b += N('rec', 500, 150, 'reconcile', 'Reconciler')
    b += card(F, 580, 140, 196, ['Lost answer settled as', '`APPLIED', '`NOT_APPLIED', '`UNDECIDABLE'], color=STATE)
    b += C('api', 'pol', color=CTRL) + C('pol', 'dep', color=STATE) + C('dep', 'out', color=STATE)
    b += C('wr', 'den', color=BLOCK) + text(F, 185, 158, 'release fields')
    b += arrow(F, [(523, 167), (576, 167)], STATE)
    return done(F, 786, 238, b, tr('The admission policy, the outcome record and the reconciler'))


# ---- delegated routing, model download and Triton (ga6b) -------------------------------------------

def z6b1(tr):
    F = Fig('gz6b1', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 250, 'Endpoint picker and InferencePool', 'route', badge='DESIGN')
    b += N('gw', 70, 40, 'deploy', 'Gateway')
    b += N('pod', 250, 40, 'pod', 'Picked\nEngine Pod')
    b += card(F, 14, 140, 200, ['No usable pick', '400 or 503', 'no Service fallback'], color=BLOCK)
    b += C('gw', 'pod', color=REQ) + text(F, 160, 50, 'dials the pick') + text(F, 160, 78, 'for each request')
    b += arrow(F, [(70, below(F, 'gw', 1)), (70, 136)], BLOCK, dashed=True)
    b += N('op', 400, 95, 'deploy', 'Operator')
    b += N('ip', 580, 40, 'crd', 'InferencePool\nselects the\nserving Pods')
    b += N('epp', 580, 160, 'ep', 'One llm-d\nendpoint picker\nbound to it')
    b += N('adm', 708, 40, 'shield', 'Admission\npolicy')
    b += card(F, 640, 140, 136, ['Admits only', 'the pool of the', 'deployment it is', 'named after'], color=STATE)
    b += C('op', 'ip', 'r', 'l', color=CTRL, via=[(480, 112), (480, 57)])
    b += C('op', 'epp', 'r', 'l', color=CTRL, via=[(480, 112), (480, 177)])
    b += C('adm', 'ip', 'l', 'r', color=STATE)
    b += tie([(708, below(F, 'adm', 2)), (708, 140)])
    return done(F, 786, 252, b, tr('The endpoint picker and the InferencePool that the Operator renders'))


def z6b2(tr):
    F = Fig('gz6b2', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 214, 'Model download with a store credential', 's3')
    b += N('s3', 330, 34, 's3', 'Tenant\nobject store')
    b += N('cred', 470, 34, 'secret', 'Store credential,\nmodel-fetch only')
    b += N('spec', 80, 130, 'crd', 'manifestSHA256 set\non an s3:// address')
    b += N('op', 230, 130, 'deploy', 'Operator')
    b += N('mf', 400, 130, 'pod', 'model-fetch init container\nfrom a platform image')
    b += N('eng', 690, 130, 'vllm', 'Engine\nno credential')
    b += C('spec', 'op', color=CTRL) + C('op', 'mf', color=CTRL)
    b += C('mf', 'eng', color=USAGE) + text(F, 560, 140, 'read-only files')
    ys = below(F, 's3', 2)
    b += arrow(F, [(330, ys), (330, 112), (392, 112), (392, 126)], USAGE)
    b += arrow(F, [(470, ys), (470, 112), (408, 112), (408, 126)], USAGE)
    return done(F, 786, 216, b, tr('The model-fetch init container that holds the store credential'))


def z6b3(tr):
    F = Fig('gz6b3', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 202, 'Triton engine', 'cube', badge='DESIGN')
    b += N('spec', 80, 40, 'crd', 'engine: triton', mono=True)
    b += N('ctl', 250, 40, 'deploy', 'Controller')
    b += N('dep', 430, 40, 'deploy', 'Deployment')
    b += text(F, 430, 114, 'not yet run on a GPU', color=BLOCK, weight='700')
    b += N('roll', 630, 40, 'refresh', 'Pod rollout\nfor a new model')
    b += card(F, 520, 126, 230, ['No spare GPU', '`CapacityBlocked', 'says why the release waits'], color=CTRL, dash=True)
    b += C('spec', 'ctl', color=CTRL) + C('ctl', 'dep', color=CTRL) + C('dep', 'roll', color=CTRL)
    b += arrow(F, [(630, below(F, 'roll', 2)), (630, 122)], CTRL, dashed=True)
    return done(F, 786, 204, b, tr('The Triton engine rendered as a Deployment'))


# ---- serving lane (ga3) ---------------------------------------------------------------------------

def z3a1(tr):
    F = Fig('gz3a1', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 146, 'Fault signal and quarantine', 'eye', badge='LOCAL')
    b += N('sig', 75, 40, 'warning', 'Xid 79 or a\nnonzero double-bit\nECC count')
    b += N('dc', 240, 40, 'ds', 'DCGM exporter')
    b += N('nh', 405, 40, 'deploy', 'NodeHealth\nlatches it')
    b += N('nd', 570, 40, 'node', 'Node\ntainted')
    b += N('pd', 725, 40, 'pod', 'Pod without\na toleration')
    b += C('sig', 'dc', color=BLOCK) + C('dc', 'nh', color=BLOCK) + C('nh', 'nd', color=BLOCK)
    b += C('pd', 'nd', 'l', 'r', color=BLOCK, dashed=True) + text(F, 648, 48, 'not scheduled', color=BLOCK)
    return done(F, 786, 148, b, tr('A GPU fault signal that NodeHealth latches before it taints the node'))


def z3a2(tr):
    F = Fig('gz3a2', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 250, 'Serving: one branch per Deployment', 'cube', badge='EKS·GPU', note='NOT PASS')
    b += N('nh', 60, 85, 'deploy', 'NodeHealth')
    b += N('fl', 200, 85, 'filter', '--gpu-fault-\nevict-serving', mono=True)
    b += N('one', 380, 36, 'deploy', '1 replica, adds\nbefore removing')
    b += N('roll', 550, 36, 'refresh', 'Roll')
    b += N('new', 705, 36, 'pod', 'Additional\nreplacement Pod')
    b += N('oth', 380, 150, 'deploy', 'Any other\nDeployment')
    b += N('ev', 550, 150, 'api', 'Eviction API')
    b += N('gone', 705, 150, 'pod', 'Faulted Pod\nevicted')
    b += card(F, 14, 180, 250, ['No free healthy card', 'behaviour not described'], color=GREY, dash=True)
    b += C('nh', 'fl', color=CTRL) + text(F, 130, 92, 'opt-in')
    b += C('fl', 'one', 'r', 'l', color=CTRL, dashed=True, via=[(290, 102), (290, 53)])
    b += C('fl', 'oth', 'r', 'l', color=CTRL, dashed=True, via=[(290, 102), (290, 167)])
    b += C('one', 'roll', color=CTRL) + C('roll', 'new', color=CTRL)
    b += C('oth', 'ev', color=CTRL) + C('ev', 'gone', color=CTRL)
    return done(F, 786, 252, b, tr('The two branches of the serving lane'))


# ---- invoice gate (ga4b) --------------------------------------------------------------------------

def z4b1(tr):
    F = Fig('gz4b1', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 262, 'Invoice gate: five checks in order', 'checklist', badge='EKS·GPU')
    xs = [82, 238, 394, 550, 706]
    ck = [('w', 'invoice', 'Window\nclosed'), ('cu', 'timer', 'Ingest complete\nthrough the\nwatermark'),
          ('cr', 'calc', 'Engine token\ncounts for\nserved requests'), ('bm', 'reconcile', 'Billed total =\nmetered total'),
          ('fr', 'money', 'FX rate\nfresh')]
    for x, (k, ic, nm) in zip(xs, ck):
        b += N(k, x, 40, ic, nm)
    for a, c in zip(ck, ck[1:]):
        b += C(a[0], c[0], color=USAGE)
    b += N('rc', 706, 160, 'reconcile', 'Reconciled')
    b += N('pin', 550, 160, 'lock', 'Every figure\npinned')
    b += N('fin', 394, 160, 'invoice', 'FINAL invoice\nimmutable')
    b += arrow(F, [(724, 57), (770, 57), (770, 177), (729, 177)], STATE)
    b += C('rc', 'pin', 'l', 'r', color=STATE) + C('pin', 'fin', 'l', 'r', color=STATE)
    b += card(F, 14, 150, 270, ['Passed after a re-score', 'on 2026-12-26', 'after four HARNESS_ERROR', 'repetitions'], color=SITE)
    return done(F, 786, 264, b, tr('The five checks of the invoice gate and the way to a final invoice'))


def z4b2(tr):
    F = Fig('gz4b2', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 214, 'Relaunch a FAILED job instance', 'refresh', note='Run not confirmed')
    b += N('fa', 75, 40, 'warning', 'FAILED\nexecution')
    b += N('rl', 235, 40, 'refresh', 'Launch again,\nsame parameters')
    b += N('rr', 400, 40, 'calc', 'Re-rate the\nwhole window')
    b += N('rc', 560, 40, 'reconcile', 'Reconcile\nagain')
    b += N('irc', 705, 40, 'ledger', 'invoice_\nreconciliations', mono=True)
    b += C('fa', 'rl', color=BLOCK) + C('rl', 'rr', color=CTRL) + C('rr', 'rc', color=CTRL) + C('rc', 'irc', color=STATE)
    b += card(F, 426, 132, 350, ['One row per attempt', 'both totals in its own transaction', 'MISMATCH kept when the job fails'], color=STATE)
    b += tie([(705, below(F, 'irc', 2)), (705, 132)])
    return done(F, 786, 216, b, tr('Relaunching a failed job instance and recording each attempt'))


# ---- delivery (ga5) -------------------------------------------------------------------------------

def z5a1(tr):
    F = Fig('gz5a1', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 128, 'Build and publish from main', 'github')
    b += N('mg', 75, 40, 'commit', 'Merge to main')
    b += N('gha', 235, 40, 'gha', 'GitHub Actions')
    b += N('bs', 400, 40, 'search', 'Build and\nscan the image')
    b += N('role', 560, 40, 'iamrole', 'GitHub OIDC\npush role')
    b += N('ecr', 715, 40, 'ecr', 'ECR\nlast main build')
    b += C('mg', 'gha', color=CTRL) + C('gha', 'bs', color=CTRL) + C('bs', 'role', color=CTRL) + C('role', 'ecr', color=CTRL)
    return done(F, 786, 130, b, tr('The image build from main to ECR'))


def z5a2(tr):
    F = Fig('gz5a2', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 786, 248, 'Digest record and sync', 'argo', badge='DESIGN')
    b += N('ci', 75, 40, 'gha', 'CI')
    b += N('pin', 290, 40, 'commit', 'One commit on\nthe deploy branch')
    b += N('ar', 500, 40, 'argo', 'Argo CD')
    b += N('eks', 700, 40, 'eks', 'EKS cluster')
    b += C('ci', 'pin', color=CTRL) + text(F, 182, 50, 'main needs a PR')
    b += C('pin', 'ar', color=CTRL) + C('ar', 'eks', color=CTRL, dashed=True)
    b += card(F, 14, 140, 236, ['Push from GitHub Actions', 'to the deploy branch', 'not run', 'no cluster involved'], color=GREY, dash=True)
    b += card(F, 380, 140, 210, ['Earlier cycles', 'Argo CD synced from', 'main on EKS'], color=SITE)
    b += card(F, 594, 140, 182, ['Sync from deploy', 'not run'], color=GREY, dash=True)
    b += tie([(182, 62), (182, 140)])
    b += tie([(500, below(F, 'ar', 1)), (500, 140)])
    b += tie([(650, 62), (650, 140)])
    return done(F, 786, 250, b, tr('The digest pin on the deploy branch and what of it has run'))


def z5a3(tr):
    F = Fig('gz5a3', tr); N = F.node; C = F.conn
    b = F.box(1, 1, 516, 210, 'Rollback commit', 'revert', badge='LOCAL')
    b += F.box(524, 1, 262, 210, 'Not carried out', 'argo', badge='DESIGN')
    b += N('ca', 70, 40, 'commit', 'Commit A\ndigest X')
    b += N('cb', 235, 40, 'commit', 'Commit B\ndigest Y')
    b += N('rv', 410, 40, 'revert', 'git revert of B\ndigest X again')
    b += N('ar', 590, 40, 'argo', 'Argo CD\nresync')
    b += N('pd', 720, 40, 'pod', 'X running\nin the Pod')
    b += C('ca', 'cb', color=CTRL) + C('cb', 'rv', color=CTRL)
    b += C('rv', 'ar', color=CTRL, dashed=True) + C('ar', 'pd', color=CTRL, dashed=True)
    b += card(F, 236, 132, 270, ['The revert does not roll back', 'persistent state', 'database migrations'], color=GREY)
    b += tie([(410, below(F, 'rv', 2)), (410, 132)])
    return done(F, 786, 212, b, tr('Rollback by git revert and the steps after it that did not run'))


ZOOMS = {
    'ga6a': [((1,), z6a1), ((2,), z6a2), ((3,), z6a3)],
    'ga6b': [((1, 2), z6b1), ((3,), z6b2), ((4,), z6b3)],
    'ga3': [((1,), z3a1), ((2, 3), z3a2)],
    'ga4b': [((1, 2), z4b1), ((3,), z4b2)],
    'ga5': [((1,), z5a1), ((2,), z5a2), ((3,), z5a3)],
}


def zooms(key, tr=lambda s: s):
    """(step numbers, svg) for each zoom figure after the large figure with this prefix."""
    return [(ns, f(tr)) for ns, f in ZOOMS.get(key, [])]
