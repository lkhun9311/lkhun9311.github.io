import re, sys, html, importlib
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import f1, f2, f2b, f3, f3b, f4, f4b, f4c, f5, f5b, f6, f6b, f7, f7b, f8, f8b
import fz

WT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
ICON = {k: open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'icon_{k}.svg')).read() for k in ('note', 'warning', 'decision')}

UI = {
 'en': dict(pause='Pause', play='Play', restart='Restart', hint='Scroll sideways to see the rest', aria='Scrollable table: scroll sideways to see the rest', anchor='Link to this section', decision='Decision', warning='Caution', summary='Summary', toc='Contents'),
 'ko': dict(pause='멈춤', play='재생', restart='처음부터', hint='가로로 스크롤하면 나머지가 보입니다', aria='스크롤 가능한 표: 가로로 스크롤하면 나머지가 보입니다', anchor='이 절로 가는 링크', decision='결정', warning='주의', summary='요약', toc='Contents'),
 'ja': dict(pause='一時停止', play='再生', restart='最初から', hint='横にスクロールすると残りが見えます', aria='スクロールできる表: 横にスクロールすると残りが見えます', anchor='このセクションへのリンク', decision='決定', warning='注意', summary='概要', toc='Contents'),
}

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

def zoom_html(key, C, ztr=lambda s: s):
    """The zoom figures after a large figure: for each, the step numbers and one or two sentences, then the small figure."""
    if key not in getattr(C, 'ZOOM_TEXT', {}):
        return ''
    out = f'<!-- fz:{key} -->'
    for (ns, svg), t in zip(fz.zooms(key, ztr), C.ZOOM_TEXT[key]):
        # The zoom names the steps of the large figure it enlarges in words, so a bare coloured number is not left to explain itself (user question, 2026-12-29).
        ns = [str(n) for n in ns]
        lab = ztr('Step {n}').format(n=ns[0]) if len(ns) == 1 else ztr('Steps {a} and {b}').format(a=', '.join(ns[:-1]), b=ns[-1])
        out += f'\n        <p class="fs-text"><span class="fs-step">{lab}</span><span>{t}</span></p>\n        <figure class="diagram fs-frame">\n{svg}\n        </figure>'
    return out + f'\n        <!-- /fz:{key} -->'

def table(caption, head, rows, hot=None):
    out = ('<div class="table-scroll" data-setup>\n          <p class="table-scroll-hint">{hint}</p>\n'
           '          <div class="table-scroll-viewport" tabindex="0" role="region" aria-label="{aria}">\n          <table>\n            <caption class="sr-only">' + caption + '</caption>\n')
    out += '            <thead><tr>' + ''.join(f'<th>{h}</th>' for h in head) + '</tr></thead>\n            <tbody>'
    for r in rows:
        out += '<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>'
    return out + '</tbody>\n          </table>\n          </div>\n        </div>'

# Notes pages linked from the first paragraph that uses each term (beginner links, 2026-12-29).
# One row per note: slug, then the term as it is written in en, ko and ja.
# A fifth item is a lookbehind for the English page that picks the use to link when the first one is part of another word.
NOTES = [
 ('custom-resource', 'custom resources', 'Custom Resource', 'Custom Resource'),
 ('prefill-decode', 'prefill', 'Prefill', 'Prefill'),
 ('streaming-responses', 'streaming', 'Streaming', 'Streaming'),
 ('ttft-throughput', 'TTFT', 'TTFT', 'TTFT'),
 ('percentile', 'p99', 'p99', 'p99'),
 ('labels-annotations', 'annotation', 'Annotation', 'Annotation'),
 ('stub', 'stub', 'Stub', 'Stub'),
 ('prefix-cache', 'prefix caching', 'Prefix Cache', 'Prefix Cache'),
 ('pod-node-namespace', 'Pod', 'Pod', 'Pod', r'(?<=Engine )'),
 ('inference-routing', 'endpoint picker', 'Endpoint Picker', 'Endpoint Picker'),
 ('gpu-faults', 'DCGM', 'DCGM', 'DCGM'),
 ('taint-toleration', 'taint', 'Taint', 'Taint'),
 ('training-checkpoint', 'checkpoint', 'Checkpoint', 'Checkpoint'),
 ('fencing', 'fencing', 'Fencing', 'Fencing'),
 ('gitops', 'GitOps', 'GitOps', 'GitOps'),
 ('ttl', 'TTL', 'TTL', 'TTL'),
 ('spot-instance', 'Spot', 'Spot', 'Spot'),
 ('time-series-metrics', 'Prometheus', 'Prometheus', 'Prometheus'),
]

def link_notes(body, lang):
    """Link each note term once, at its first use in a body paragraph outside tags, links and code."""
    col = {'en': 1, 'ko': 2, 'ja': 3}[lang]
    pieces = re.split(r'(<p>.*?</p>)', body, flags=re.S)
    for row in NOTES:
        slug, term = row[0], row[col]
        pat = re.compile((row[4] if len(row) > 4 and lang == 'en' else '') + r'(?<![A-Za-z0-9])' + re.escape(term) + r'(?![A-Za-z0-9])')
        done = False
        for i in range(1, len(pieces), 2):
            toks = re.split(r'(<a\b.*?</a>|<code\b.*?</code>|<[^>]+>)', pieces[i], flags=re.S)
            for j in range(0, len(toks), 2):
                m = pat.search(toks[j])
                if m:
                    toks[j] = toks[j][:m.start()] + f'<a href="../notes/{slug}.html">{m.group(0)}</a>' + toks[j][m.end():]
                    done = True
                    break
            if done:
                pieces[i] = ''.join(toks)
                break
    return ''.join(pieces)

def paras(ps, R):
    return '\n\n'.join(f'        <p>{p.replace("{R}", R)}</p>' for p in ps)

def build_en(figs, C=None, U=None, ztr=lambda s: s, lang='en', notes=True):
    if C is None:
        import content_en as C
    U = U or UI['en']
    R = C.REPO
    L = (U['pause'], U['play'], U['restart'])
    hint, aria = U['hint'], U['aria']
    def sec(id_, text):
        return f'        <h2 id="{id_}">{text}<a class="anchor" href="#{id_}" aria-label="{U["anchor"]}">#</a></h2>'
    def prs(ns):
        return ', '.join(f'<a href="{C.PRURL}{n}" target="_blank" rel="noopener noreferrer">#{n}</a>' for n in ns)
    def src(key):
        if key in C.SRC_NEW:
            ns, es = C.SRC_NEW[key]
            lk2 = lambda p: f'<a href="{C.REPO}{p}" target="_blank" rel="noopener noreferrer">{p.rsplit("/", 1)[-1]}</a>'
            return paras([C.NEW_TPL.format(P=prs(ns), E=', '.join(lk2(e) for e in es))], R)
        L, d, e = C.SRC[key]
        lk = lambda p, base=C.REPO: f'<a href="{base}{p}" target="_blank" rel="noopener noreferrer">{p.rsplit("/", 1)[-1]}</a>'
        t = C.SRC_TPL.format(L=L, D=lk(d, C.PIN), E=lk(e))
        if key in C.SRC_PR:
            t += '\n        ' + C.PR_TPL.format(P=prs(C.SRC_PR[key]))
        return paras([t], R)
    b = []
    b.append(paras(C.LEAD, R))
    b.append(sec('badges', C.H2['badges']))
    b.append(paras(C.BADGE_P[:1], R))
    b.append(table(C.BADGE_TABLE_CAPTION, C.BADGE_HEAD, C.BADGE_ROWS).replace('{hint}', hint).replace('{aria}', aria))
    b.append(paras(C.BADGE_P[1:], R))
    b.append(sec('overview', C.H2['overview']))
    b.append(src('overview'))
    b.append(paras(C.OV_P, R))
    b.append(figure(figs[0], C.OV_STEPS, C.OV_CAP, L))
    b.append(sec('inference', C.H2['inference']))
    b.append(src('inference'))
    b.append(paras(C.IN_P, R))
    b.append(figure(figs[1], C.IN_STEPS_A, C.IN_CAP_A, L))
    b.append(figure(figs[10], C.IN_STEPS_B, C.IN_CAP_B, L))
    b.append('        ' + panel('decision', U['decision'], *C.IN_DECISION1))
    b.append(paras(C.IN_P2, R))
    b.append(paras(C.IN_P3, R))
    b.append(sec('quota', C.H2['quota']))
    lkp = lambda p, base: f'<a href="{base}{p}" target="_blank" rel="noopener noreferrer">{p.rsplit("/", 1)[-1]}</a>'
    b.append(paras([C.QA_SRC_TPL.format(D=', '.join(lkp(d, C.PIN) for d in C.QA_SRC[0]), E=', '.join(lkp(e, C.REPO) for e in C.QA_SRC[1]))], R))
    b.append(paras(C.QA_P, R))
    b.append(figure(figs[14], C.QA_STEPS_A, C.QA_CAP_A, L))
    b.append(paras(C.QA_P2, R))
    b.append(figure(figs[15], C.QA_STEPS_B, C.QA_CAP_B, L))
    b.append(sec('delivery', C.H2['delivery']))
    b.append(src('delivery'))
    b.append(paras(C.DL_P, R))
    b.append(figure(figs[7], C.DL_STEPS_A, C.DL_CAP_A, L))
    b.append(zoom_html('ga6a', C, ztr))
    b.append(figure(figs[8], C.DL_STEPS_B, C.DL_CAP_B, L))
    b.append(zoom_html('ga6b', C, ztr))
    b.append(paras(C.DL_P2, R))
    b.append(sec('recovery', C.H2['recovery']))
    b.append(src('recovery'))
    b.append(paras(C.RC_P, R))
    b.append(figure(figs[2], C.RC_STEPS_A, C.RC_CAP_A, L))
    b.append(zoom_html('ga3', C, ztr))
    b.append(figure(figs[11], C.RC_STEPS_B, C.RC_CAP_B, L))
    b.append(paras(C.RC_P2, R))
    b.append(sec('usage', C.H2['usage']))
    b.append(src('usage'))
    b.append(paras(C.US_P[:1], R))
    b.append(figure(figs[3], C.US_STEPS_A, C.US_CAP_A, L))
    b.append(paras(C.US_P[1:], R))
    b.append(figure(figs[4], C.US_STEPS_B, C.US_CAP_B, L))
    b.append(zoom_html('ga4b', C, ztr))
    b.append(figure(figs[5], C.US_STEPS_C, C.US_CAP_C, L))
    b.append('        ' + panel('decision', U['decision'], *C.US_DECISION))
    b.append(paras(C.US_P2, R))
    b.append(sec('gitops', C.H2['gitops']))
    b.append(src('gitops'))
    b.append(paras(C.GO_P[:1], R))
    b.append(figure(figs[6], C.GO_STEPS_A, C.GO_CAP_A, L))
    b.append(zoom_html('ga5', C, ztr))
    b.append(paras(C.GO_P[1:], R))
    b.append(figure(figs[12], C.GO_STEPS_B, C.GO_CAP_B, L))
    b.append('        ' + panel('decision', U['decision'], *C.GO_DECISION1))
    b.append(paras(C.GO_P2, R))
    b.append(sec('observability', C.H2['observability']))
    b.append(src('observability'))
    b.append(paras(C.OB_P, R))
    b.append(figure(figs[9], C.OB_STEPS_A, C.OB_CAP_A, L))
    b.append(figure(figs[13], C.OB_STEPS_B, C.OB_CAP_B, L))
    b.append(paras(C.OB_P2, R))
    b.append(sec('results', C.H2['results']))
    b.append(table(C.RES_CAPTION, C.RES_HEAD, [[c.replace('{R}', R) for c in r] for r in C.RES_ROWS]).replace('{hint}', hint).replace('{aria}', aria))
    b.append('        <div class="wrapup">\n\n' + sec('wrapping-up', C.H2['wrapping-up']) + '\n\n        ' + panel('warning', U['warning'], *C.WRAP) + '\n\n        </div>')
    out = '\n\n'.join(x for x in b if x).replace('{P}', C.PRURL)
    out = out.replace('\n\n<!-- fz:', '\n        <!-- fz:')
    return link_notes(out, lang) if notes else out

def toc(H2, ids, label='Contents'):
    out = f'<nav class="article-toc" aria-label="{label}">\n          <p class="toc-label">{label}</p>\n          <ul class="toc-tree">\n'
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
    t = re.sub(r'<nav class="article-toc".*?</nav>', lambda m: toc(C.H2, TOC_IDS), t, count=1, flags=re.S)
    t = re.sub(r'(<article class="article-body"[^>]*>).*?(</article>)', lambda m: m.group(1) + '\n\n' + body + '\n' + m.group(2), t, count=1, flags=re.S)
    open(out_path, 'w', encoding='utf-8').write(t)

TOC_IDS = ['badges', 'overview', 'inference', 'quota', 'delivery', 'recovery', 'usage', 'gitops', 'observability', 'results', 'wrapping-up']

FIGMETA = [
    (f1, 'ga1', 'The GPUaaS platform in one AWS account: one cluster per session, the CPU and GPU node zones, and the services kept between sessions', 'Six stories in turn: the Gateway request path, usage ingest, rating and the invoice gate, engine reconcile and training admission, image publish with GitOps sync and NAT egress, and the GPU deadline.'),
    (f2, 'ga2', 'Two serving profiles behind one Gateway', 'A request passes the API key, token bucket and in-flight cap and then either a HoldCap prefill gate before one shared vLLM Engine or a routing policy over several Engines.'),
    (f3, 'ga3', 'A GPU fault signal and the serving lane that quarantines the node and replaces the Engine', 'NodeHealth latches a DCGM fatal signal and taints the node. The serving lane displaces Pods and surges a new Engine on a healthy A10G before traffic returns.'),
    (f4, 'ga4a', 'From a usage record to the billing job and its invoice', 'The Gateway writes usage records through a spool into a SQLite ledger, the Control API pulls them into PostgreSQL and Billing rates a closed window with the versioned prices and writes an invoice.'),
    (f4b, 'ga4b', 'The invoice gate and the restart of a failed job', 'The invoice gate checks in order that the window is closed, that ingest has caught up, that engine token counts are resolved, that billed equals metered and that the FX rate is fresh. A failed check leaves the invoice open, mismatched or not final. A failed job instance is relaunched, the window is rated again and every attempt is recorded.'),
    (f4c, 'ga4c', 'A Tenant reading its invoice and three failure cases kept apart in the design', 'A Tenant reads its own invoice through the Invoice API and a request for another Tenant\'s invoice returns 403. Three failure cases are kept apart in the design: a cut-short request, a detected record loss and a replaced ledger.'),
    (f5, 'ga5', 'Delivery from main through Git and rollback', 'A merge to main builds an image, pushes it to ECR and pins the digest on the deploy branch for Argo CD. Rollback is a git revert.'),
    (f6, 'ga6a', 'Model release through the Control API', 'A caller with a signed token releases a model through the Release API. The Release API checks the expected object and owner and records an intent before the write and an outcome after it. An admission policy keeps other writers off the release fields.'),
    (f6b, 'ga6b', 'Delegated routing through an endpoint picker, model download and a Triton engine', 'A Gateway asks an endpoint picker that the Operator manages for the Engine Pod to dial. A model-fetch container downloads a Tenant model with a credential the Engine never holds. The controller renders a Triton engine as a Deployment. No such engine has run on a GPU.'),
    (f7, 'ga7', 'Gateway stream outcomes with a monthly budget alert', 'The Gateway counts streams by outcome against two objectives and a burn alert.'),
 (f2b, 'ga2b', 'The Tenant boundary, release through Git and the Gateway HA profile', 'A Tenant boundary bundle, a release path through Git with a canary split and an SLO gate that promotes or rejects, and a Redis shared bucket profile for three Gateway replicas.'),
 (f3b, 'ga3b', 'A GPU fault signal and the training lane that retires and re-admits the job', 'A training attempt retires on a rank fault or on Workloads that NodeHealth evicted. A stop barrier waits for every rank, external fencing records that the machine is off, Kueue re-admits the job and it resumes from a checkpoint on EFS.'),
 (f5b, 'ga5b', 'The stops on every paid GPU', 'Session guards arm before GPU work and a residue census follows the destroy. Independent stops in AWS back them up.'),
 (f7b, 'ga7b', 'Exported trace spans with export alerts', 'The Gateway counts the trace spans it exports to an OpenTelemetry collector with two alerts on failed or missing exports.'),
 (f8, 'ga8', 'One GPUQuotaPolicy and the objects that hold a Tenant GPU ceiling', 'A GPUQuotaPolicy owns a ResourceQuota for serving or a Kueue ClusterQueue and LocalQueue for training and feeds the Gateway token bucket. Admission webhooks refuse unaccounted GPU Pods and Jobs.'),
 (f8b, 'ga8b', 'A training job from an empty GPU node group to an admitted Pod', 'Terraform creates the GPU node group empty and the session script scales it up. The device plugin advertises the card. An MLTrainingJob passes the admission webhooks and the ClusterQueue admits its Workload to the labelled GPU nodes.'),
]

if __name__ == '__main__':
    import content_en as C
    import lib
    lib.reset_shared()
    figs = [m.build(title=ti, desc=de, P=p) for m, p, ti, de in FIGMETA]
    body = build_en(figs)
    import lib
    body = lib.sprite() + '\n\n' + body
    old = dict(title="116 tenant isolation records on EKS scored across three layers",
               desc="Two tenants share one EKS cluster, and the boundary between them was scored at the Gateway, NetworkPolicy and RBAC with records that must pass and records that must be refused. In a 2026-12-13 run that recreated every Pod, overrode and restored the policies and added a real vLLM engine on one A10G, all 116 scored records came out as expected.")
    out = sys.argv[1] if len(sys.argv) > 1 else WT + 'writing/' + C.SLUG + '.html'
    assemble('en', C, figs, body, out, WT + 'writing/tenant-isolation-contract-eks.html', old)
    print('wrote', out)
