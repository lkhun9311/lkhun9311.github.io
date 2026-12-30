from lib import *

# A training job from an empty GPU node group to an admitted Pod, after repository drawings I, H and C.

def build(tr=lambda s: s, title='', desc='', P='ga8b'):
    F = Fig(P, tr)
    N = F.node
    C = F.conn
    T = tr
    def raw(pts, color, story=0, delay=0, dashed=False):
        d = 'M' + ' L'.join(f'{x:g} {y:g}' for x, y in pts)
        dd = ' stroke-dasharray="5 4"' if dashed else ''
        fx = fx_draw(story, delay) if story else ''
        return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="1.6" marker-end="url(#{F.P}-{MK[color]})"{dd}{fx}/>'
    lab = lambda n: 51 + LH * (n - 1)
    R1, R2, R3 = 1, 137, 273
    y1, y2, y3 = R1 + 34, R2 + 34, R3 + 34
    x = [70, 215, 360, 505, 660]
    base = ''
    base += F.box(1, R1, 786, 112, 'Provisioning', 'terraform', badge='EKS·GPU')
    base += F.box(1, R2, 786, 112, 'GPU node', 'node', color='#ed7100', badge='EKS·GPU')
    base += F.box(1, R3, 786, 144, 'Admission', 'kueue', badge='EKS·GPU')
    nodes = N('tf', x[0], y1, 'terraform', 'Terraform\ncluster root', fx=fx_pulse(1, 0))
    nodes += N('chk', x[1], y1, 'checklist', 'Quota and\nzone checks', fx=fx_pulse(1, 300))
    nodes += N('ng', x[2], y1, 'ng', 'GPU node group\ncreated empty', fx=fx_pulse(1, 600))
    nodes += N('ks', x[3], y1, 'cronjob', 'Session script\nscales it up', fx=fx_pulse(1, 900))
    nodes += N('ec', x[4], y1, 'g5', 'GPU instance\ng5.xlarge', fx=fx_pulse(1, 1200))
    nodes += N('dp', x[1], y2, 'ds', 'Device plugin', fx=fx_pulse(2, 0))
    nodes += N('kl', x[2], y2, 'node', 'Kubelet\nnvidia.com/gpu', fx=fx_pulse(2, 400))
    nodes += N('pod', x[3], y2, 'pod', 'Training Pod', fx=fx_pulse(4, 800))
    nodes += N('lb', x[4], y2, 'tag', 'Node labels\nand GPU taint', fx=fx_pulse(4, 400))
    nodes += N('mltj', x[0], y3, 'crd', 'MLTrainingJob', fx=fx_pulse(3, 0))
    nodes += N('wh', x[1], y3, 'shield', 'Admission\nwebhooks', fx=fx_pulse(3, 300))
    nodes += N('job', x[2], y3, 'job', 'Job and\nWorkload', fx=fx_pulse(3, 700))
    nodes += N('cq', x[3], y3, 'quota', 'ClusterQueue\nGPU ceiling', fx=fx_pulse(4, 0))
    nodes += N('rf', x[4], y3, 'tag', 'ResourceFlavor', fx=fx_pulse(4, 200))
    base += nodes
    P_ = F.pos
    def mid(a_, b_, dy=-16, dx=0):
        return ((P_[a_][0] + P_[b_][0]) / 2 + dx, P_[a_][1] + dy)
    txt = lambda xx, yy, t, col=INK, anchor='middle': f'<text x="{xx}" y="{yy}" font-size="13" fill="{col}" text-anchor="{anchor}">{html.escape(T(t), quote=False)}</text>'
    s1 = (C('tf', 'chk', color=CTRL, fx=fx_draw(1, 0)) + C('chk', 'ng', color=CTRL, fx=fx_draw(1, 300)) + C('ng', 'ks', color=CTRL, fx=fx_draw(1, 600))
          + C('ks', 'ec', color=CTRL, fx=fx_draw(1, 900))
          + raw([(x[4], y1 + lab(2) + 4), (x[4], R2 - 3)], CTRL, 1, 1200) + txt(x[4] + 8, R2 - 9, 'joins', anchor='start')
          + F.num(*mid('tf', 'chk'), 1))
    s2 = C('dp', 'kl', color=CTRL, fx=fx_draw(2, 0)) + txt((x[1] + x[2]) / 2, y2 + 9, 'advertises') + F.num((x[1] + x[2]) / 2, y2 + 36, 2)
    s3 = (C('mltj', 'wh', color=CTRL, fx=fx_draw(3, 0)) + C('wh', 'job', color=CTRL, fx=fx_draw(3, 400))
          + raw([(x[1], y3 + lab(2) + 4), (x[1], y3 + lab(2) + 20)], BLOCK, 3, 600, dashed=True)
          + txt(x[1], R3 + 136, 'unaccounted GPU Pod or Job refused', BLOCK)
          + F.pill(86, R3 + 120, 'LOCAL', steps='3').replace('data-fz="s:3"', 'data-f="3"')
          + F.num(*mid('mltj', 'wh'), 3))
    s4 = (C('job', 'cq', color=CTRL, fx=fx_draw(4, 0)) + C('cq', 'rf', color=CTRL, fx=fx_draw(4, 200))
          + raw([(x[3], y3 - 4), (x[3], y2 + lab(1) + 4)], CTRL, 4, 500) + txt(x[3] + 8, R3 - 9, 'admits', anchor='start')
          + raw([(x[4], y3 - 4), (x[4], y2 + lab(2) + 4)], CTRL, 4, 400) + txt(x[4] + 8, R3 - 9, 'selects', anchor='start')
          + C('kl', 'pod', color=CTRL, fx=fx_draw(4, 800)) + txt((x[2] + x[3]) / 2, y2 + 9, 'starts')
          + txt(706, R3 + 136, 'cohort borrowing and reclaim', anchor='end')
          + F.pill(778, R3 + 120, 'LOCAL', steps='4').replace('data-fz="s:4"', 'data-f="4"')
          + F.num(*mid('job', 'cq'), 4))
    return F.svg('-8 -8 800 435', title, desc, [s1, s2, s3, s4], F.allmarkers(), base=base)

if __name__ == '__main__':
    print(build(title='t', desc='d'))
