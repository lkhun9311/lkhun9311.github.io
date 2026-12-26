import os, re, sys, html
HERE0 = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE0)
import f1, f2, f3, f4, f5

HERE = os.path.dirname(os.path.abspath(__file__))
WT = os.path.dirname(os.path.dirname(HERE)) + '/'
ICON = {k: open(os.path.join(HERE0, f'icon_{k}.svg')).read() for k in ('note', 'warning', 'decision')}

def ul(items):
    out = '<ul>'
    for it in items:
        if isinstance(it, tuple):
            out += f'<li>{it[0]}{ul(it[1])}</li>'
        else:
            out += f'<li>{it}</li>'
    return out + '</ul>'

def panel(kind, aria, title, rows):
    out = f'<div class="cf-panel cf-panel--{kind}" aria-label="{aria}">{ICON[kind]}<p class="co-title">{title}</p><dl>'
    for dt, items in rows:
        out += f'<dt>{dt}</dt><dd>{ul(items)}</dd>'
    return out + '</dl></div>'

def summary(rows, label='Summary'):
    out = f'<details class="summary-panel" aria-label="{label}">\n      <summary class="sp-head"><span class="sp-title">{label}</span></summary>\n      <dl>'
    for dt, items in rows:
        out += f'<div class="sp-row"><dt>{dt}</dt><dd>{ul(items)}</dd></div>'
    return out + '</dl>\n    </details>'

def figure(svg, steps, cap, labels):
    lis = ''.join(f'<li><span>{s}</span></li>' for s in steps)
    return (f'<figure class="diagram fig-play fp-trail">\n{svg}\n'
            f'<div class="fp-bar"><button type="button" class="fp-toggle" hidden data-pause="{labels[0]}" data-play="{labels[1]}" aria-pressed="true">{labels[0]}</button><button type="button" class="fp-reset" hidden>{labels[2]}</button></div>\n'
            f'<ol class="fp-steps">{lis}</ol>\n<figcaption>{cap}</figcaption>\n        </figure>')

def table(caption, head, rows, hot=None):
    out = ('<div class="table-scroll" data-setup>\n          <p class="table-scroll-hint">{hint}</p>\n'
           '          <div class="table-scroll-viewport" tabindex="0" role="region" aria-label="{aria}">\n          <table>\n            <caption class="sr-only">' + caption + '</caption>\n')
    out += '            <thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead>\n            <tbody>'
    for r in rows:
        out += '<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>'
    return out + '</tbody>\n          </table>\n          </div>\n        </div>'

def paras(ps, R):
    return '\n\n'.join(f'        <p>{p.replace("{R}", R)}</p>' for p in ps)

def build_en(figs):
    import content_en as C
    R = C.REPO
    L = ('Pause', 'Play', 'Restart')
    hint, aria = 'Scroll sideways to see the rest', 'Scrollable table: scroll sideways to see the rest'
    def sec(id_, text):
        return f'        <h2 id="{id_}">{text}<a class="anchor" href="#{id_}" aria-label="Link to this section">#</a></h2>'
    b = []
    b.append(paras(C.LEAD, R))
    b.append(sec('badges', C.H2['badges']))
    b.append(paras(C.BADGE_P[:1], R))
    b.append(table(C.BADGE_TABLE_CAPTION, ['Badge', 'Meaning', 'Paths in this article'], C.BADGE_ROWS).replace('{hint}', hint).replace('{aria}', aria))
    b.append(paras(C.BADGE_P[1:], R))
    b.append(sec('overview', C.H2['overview']))
    b.append(paras(C.OV_P, R))
    b.append(figure(figs[0], C.OV_STEPS, C.OV_CAP, L))
    b.append(sec('inference', C.H2['inference']))
    b.append(paras(C.IN_P, R))
    b.append(figure(figs[1], C.IN_STEPS, C.IN_CAP, L))
    b.append('        ' + panel('decision', 'Decision', *C.IN_DECISION1))
    b.append(paras(C.IN_P2, R))
    b.append(paras(C.IN_P3, R))
    b.append(sec('recovery', C.H2['recovery']))
    b.append(paras(C.RC_P, R))
    b.append(figure(figs[2], C.RC_STEPS, C.RC_CAP, L))
    b.append(paras(C.RC_P2, R))
    b.append(sec('usage', C.H2['usage']))
    b.append(paras(C.US_P, R))
    b.append(figure(figs[3], C.US_STEPS, C.US_CAP, L))
    b.append('        ' + panel('decision', 'Decision', *C.US_DECISION))
    b.append(paras(C.US_P2, R))
    b.append(sec('gitops', C.H2['gitops']))
    b.append(paras(C.GO_P, R))
    b.append(figure(figs[4], C.GO_STEPS, C.GO_CAP, L))
    b.append('        ' + panel('decision', 'Decision', *C.GO_DECISION1))
    b.append(paras(C.GO_P2, R))
    b.append(sec('results', C.H2['results']))
    b.append(table(C.RES_CAPTION, C.RES_HEAD, [[c.replace('{R}', R) for c in r] for r in C.RES_ROWS]).replace('{hint}', hint).replace('{aria}', aria))
    b.append('        <div class="wrapup">\n\n' + sec('wrapping-up', C.H2['wrapping-up']) + '\n\n        ' + panel('warning', 'Caution', *C.WRAP) + '\n\n        </div>')
    return '\n\n'.join(b)

def toc(H2, ids):
    out = '<nav class="article-toc" aria-label="Contents">\n          <p class="toc-label">Contents</p>\n          <ul class="toc-tree">\n'
    for i in ids:
        out += f'            <li><a href="#{i}" title="{H2[i]}">{H2[i]}</a></li>\n'
    return out + '          </ul>\n        </nav>'

def assemble(lang, C, figs, body, out_path, tpl_path, old):
    t = open(tpl_path, encoding='utf-8').read()
    oslug = 'tenant-isolation-contract-eks'
    t = t.replace(oslug, C.SLUG)
    for a, b in ((old['title'], C.TITLE), (old['desc'], C.DESC)):
        assert a in t, a[:40]
        t = t.replace(a, html.escape(b, quote=False) if False else b)
    # summary panel
    t = re.sub(r'<details class="summary-panel".*?</details>', lambda m: summary(C.SUMMARY, C.SUMMARY_LABEL if hasattr(C, 'SUMMARY_LABEL') else 'Summary'), t, count=1, flags=re.S)
    t = re.sub(r'<nav class="article-toc".*?</nav>', lambda m: toc(C.H2, ['badges', 'overview', 'inference', 'recovery', 'usage', 'gitops', 'results', 'wrapping-up']), t, count=1, flags=re.S)
    t = re.sub(r'(<article class="article-body"[^>]*>).*?(</article>)', lambda m: m.group(1) + '\n\n' + body + '\n' + m.group(2), t, count=1, flags=re.S)
    open(out_path, 'w', encoding='utf-8').write(t)

if __name__ == '__main__':
    import content_en as C
    import lib
    lib.reset_shared()
    figs = [m.build(title=ti, desc=de, P=p) for m, p, ti, de in [
        (f1, 'ga1', 'The GPUaaS platform: tenants, the Gateway, the Control API, Billing, the Operator, Kueue and the managed services in one AWS account', 'Six numbered paths of the platform overview: the request path, usage ingest, rating and the invoice gate, engine reconcile and training admission, image publish and GitOps sync, and the GPU deadline.'),
        (f2, 'ga2', 'Two serving profiles behind one Gateway, the Tenant boundary, release through Git and the Gateway HA profile', 'A request passes the API key, token bucket and in-flight cap and then either a HoldCap prefill gate before one shared vLLM Engine or a routing policy over several Engines. A Tenant boundary bundle, a release path through Git with an SLO gate and a Redis shared bucket profile are drawn beside it.'),
        (f3, 'ga3', 'One GPU fault signal and two recovery lanes', 'A DCGM fatal signal is latched by NodeHealth, which taints the node. The serving lane displaces Pods and surges a new Engine on a healthy A10G before traffic returns. The training lane retires the attempt, waits at a stop barrier, fences, re-admits through Kueue and resumes from a checkpoint on EFS.'),
        (f4, 'ga4', 'From a usage record to a final or open invoice', 'The Gateway writes usage records through a spool into a SQLite ledger, the Control API pulls them into PostgreSQL, Billing rates a closed window and the invoice gate checks in order before an invoice becomes final. Three failure cases are kept apart.'),
        (f5, 'ga5', 'Delivery from main through Git and the stops on every paid GPU', 'A merge to main builds an image, pushes it to ECR and pins the digest on the deploy branch for Argo CD. Rollback is a git revert. Session guards arm before GPU work and a residue census follows the destroy. Independent stops in AWS back them up.'),
    ]]
    body = build_en(figs)
    import lib
    body = lib.sprite() + '\n\n' + body
    old = dict(title="Can a Tenant Reach Its Neighbour's Model or Secrets? All 116 Records of an EKS Isolation Contract Came Out as Expected",
               desc="Two tenants share one EKS cluster, and the boundary between them was scored at the Gateway, NetworkPolicy and RBAC with records that must pass and records that must be refused. In a 2026-12-13 run that recreated every Pod, overrode and restored the policies and added a real vLLM engine on one A10G, all 116 scored records came out as expected.")
    out = sys.argv[1] if len(sys.argv) > 1 else WT + 'writing/' + C.SLUG + '.html'
    assemble('en', C, figs, body, out, WT + 'writing/tenant-isolation-contract-eks.html', old)
    print('wrote', out)
