# English source text of the article. Figures are inserted by build.py.
SLUG = 'gpuaas-platform-architecture'
REPO = 'https://github.com/lkhun9311/gpu-platform-control-plane/blob/main/'
PIN = 'https://github.com/lkhun9311/gpu-platform-control-plane/blob/7772e79d08cdecbc5cb5477b95ceb53589ba2685/'

TITLE = 'The architecture of a GPUaaS control plane that manages GPUs as tenant resources'
DESC = ('GPUaaS Platform Control Plane is a Kubernetes control plane that treats GPUs as Tenant resources. '
        'Eight views follow its repository: the overall layout, inference and tenancy, quota and admission, model release and routing, GPU workload recovery, usage and invoice integrity, GitOps delivery with cost safety, and stream and trace signals. '
        'The drawings are a composite of separately tested paths. A badge on each path says where it ran.')
H2 = {
 'badges': 'Badges and scope',
 'overview': 'Platform overview',
 'inference': 'Inference and tenancy',
 'quota': 'Quota and admission',
 'delivery': 'Model release and delegated routing',
 'recovery': 'GPU workload recovery',
 'usage': 'Usage and invoice integrity',
 'gitops': 'GitOps delivery and cost safety',
 'observability': 'Stream objectives and trace export',
 'results': 'Test setup of the cited results',
 'wrapping-up': 'Remaining issues and limitations',
}
TOC_TITLE = {k: v for k, v in H2.items()}

SUMMARY = [
 ('Target', ['GPUaaS Platform Control Plane on Amazon EKS', 'Eight views of one platform: six that follow repository drawings and two for paths that no drawing shows']),
 ('Symptom', ['One composite picture that can be read as a single configuration tested end to end', 'Paths with different evidence levels drawn side by side']),
 ('Cause analysis', ['Paths were tested separately on EKS with a GPU, on EKS with CPU nodes only or on kind on one machine', 'Other paths designed only']),
 ('Fix', [('Eight views, one per concern', ['Overview', 'Inference and tenancy', 'Quota and admission', 'Model release and delegated routing', 'GPU workload recovery', 'Usage and invoice integrity', 'GitOps delivery and cost safety', 'Stream objectives and trace export']),
          'A badge on each path lane that indicates its test environment or design-only status']),
 ('Result', [('Each concern readable on its own', ['Decisions, rejected alternatives and costs recorded per section']),
             ('Invoice gate marked <code>EKS·GPU</code>', ['Passed only after a re-score on 2026-12-26 that followed four <code>HARNESS_ERROR</code> repetitions']),
             ('TLS gRPC port of the Control API marked <code>LOCAL</code>', ['Run on kind only'])]),
]

LEAD = [
 '''GPUaaS Platform Control Plane is a Kubernetes control plane that treats GPUs as Tenant resources.
        A Tenant gets a GPU ceiling from a <code>GPUQuotaPolicy</code>, serves models through <code>InferenceDeployment</code> objects and runs training as <code>MLTrainingJob</code> objects admitted through Kueue.''',
 '''The repository describes the platform in eleven architecture drawings (A to K) on main as of 2026-12-28.
        This article follows drawings A to E one concern at a time and takes its quota and admission view from drawings H and I.
        Each view is redrawn as figures with numbered steps.
        Two more sections are drawn from pull requests on main and not from one of these drawings.
        One decision shapes all of them: no figure presents the entire platform as a configuration tested end to end.
        The overview combines separately tested and design-only paths.
        Each badge indicates the test environment or design-only status of the marked path.''',
 '''The drawings show components, roles and interactions without measured results.
        Measured results live in the pages linked from each section and in the <a href="{R}results/INDEX.md" target="_blank" rel="noopener noreferrer">results index</a> of the repository.''',
]

BADGE_TABLE_CAPTION = 'The four architecture badges and the paths marked with each badge in this article.'
BADGE_HEAD = ['Badge', 'Meaning', 'Paths in this article']
BADGE_ROWS = [
 ('<code>EKS·GPU</code>', 'The path was exercised on EKS with a physical GPU', 'Gateway request path with HoldCap or routing, the Tenant boundary contract run (PASS, 116), the usage ledger and the invoice gate on one session, serving replacement (NOT PASS, simulated Xid 79), training recovery, delivery from main, session guards'),
 ('<code>EKS·CPU</code>', 'The path ran on EKS with CPU nodes only', 'Tenant boundary attack suite on CPU nodes, which failed 88 of 92'),
 ('<code>LOCAL</code>', 'The path ran on kind on one machine', 'The TLS signed-token gRPC port and the release API of Billing, Gateway HA profile, release through Git, rollback by revert, the fault-reaction run on a real A10G (kind on EC2), the model release through the Control API, the model download, the cut-short and ingest-gap cases of the ledger, gRPC TLS and tokens'),
 ('<code>DESIGN</code>', 'The path is implemented or registered and has not run end to end', 'Co-hosting two engines, delegated routing through the endpoint picker, the lost-record case of the ledger, the lost-stream budget alert, the Triton engine'),
]
BADGE_P = [
 '''A badge sits on a path lane and never on a single component.
        HoldCap and the Redis HA profile are alternative Gateway profiles with separate badges because the Gateway refuses to run them together (<a href="{R}cmd/gateway/main.go" target="_blank" rel="noopener noreferrer"><code>cmd/gateway/main.go</code></a>).''',
 '''The sections below follow the drawings: <a href="{R}docs/architecture/A-platform-overview.svg" target="_blank" rel="noopener noreferrer">A</a> platform overview, <a href="{R}docs/architecture/B-inference-tenancy-release.svg" target="_blank" rel="noopener noreferrer">B</a> inference and tenancy, <a href="{R}docs/architecture/H-crd-model.svg" target="_blank" rel="noopener noreferrer">H</a> and <a href="{R}docs/architecture/I-gpu-provisioning.svg" target="_blank" rel="noopener noreferrer">I</a> quota and admission, <a href="{R}docs/architecture/C-gpu-workload-recovery.svg" target="_blank" rel="noopener noreferrer">C</a> GPU workload recovery, <a href="{R}docs/architecture/D-usage-and-invoice-integrity.svg" target="_blank" rel="noopener noreferrer">D</a> usage and invoice integrity and <a href="{R}docs/architecture/E-gitops-delivery-and-cost-safety.svg" target="_blank" rel="noopener noreferrer">E</a> GitOps delivery and cost safety.
        In each figure here the parts unrelated to the section are faded. In the figures below the numbers are animation steps. The platform overview carries no numbers.''',
]

# Section 1 overview
OV_P = [
 '''Drawing A places the platform in one AWS account, with one cluster per session.
        GitHub and a local workstation are outside it.
        Inside the account a group of services is kept between sessions and an EKS cluster is built for each session.
        The session lease sits outside the kept group because each session writes its own.
        The IAM roles for GitHub OIDC and AWS Budgets belong to the account and to no Region.
        The cluster runs in a VPC with a zone for the CPU nodes and a zone for the GPU nodes.
        The CPU nodes hold the Gateway, the Control API, Billing, the Operator, Kueue, Argo CD, Prometheus, an OpenTelemetry Collector and Jaeger.
        The GPU nodes hold the serving Engine, the training ranks, the device plugin and the DCGM exporter.
        The cluster has no load balancer, ingress or public DNS because the load clients are Pods in the cluster.
        The figure leaves out the Gateway Service, the Engine Service and the EFS mount target of the drawing.
        Namespaces are not drawn because they are not network borders.
        The platform defines six kinds of custom resources.''',
 '''The platform is built around vLLM and Kueue and does not replace them.
        The reference architecture lists a custom LLM serving Engine, a replacement for the Kubernetes scheduler, fractional-GPU virtualization of the Backend.AI kind and multi-cluster GPU federation as non-goals because vLLM is the engine and this project is the control plane around it.
        It says that cutting these deliberately keeps the GPUaaS message sharp.''',
]
OV_STEPS = [
 'A Tenant request enters the Gateway.<br>The API key resolves to a Tenant, the Tenant\'s token bucket and the HoldCap prefill gate admit it and the shared vLLM Engine streams the answer back over SSE (<code>EKS·GPU</code>: the 2026-12-13 contract run on a GPU node passed 116 checks, while the 2026-12-11 attack suite on EKS CPU nodes failed, 88 of 92).',
 'The Gateway writes one usage record per request of an identified Tenant to its ledger.<br>The Control API pulls the records into its own database (<code>EKS·GPU</code>, one session on 2026-12-13).',
 'The Control API serves totals to Billing over gRPC through its UsageService.<br>The service accepts only TLS connections and signed tokens.<br>Billing rates the window and the invoice gate decides whether the invoice can be finalized (the TLS gRPC port between the Control API and Billing is <code>LOCAL</code>, kind only, and the invoice gate is <code>EKS·GPU</code>, passing only after a re-score on 2026-12-26 that followed four HARNESS_ERROR repetitions).',
 'The Operator reconciles the Engine from its custom resource (no badge: the sources checked record no run of the reconcile on EKS with a GPU).<br>Kueue admits a training job whose ranks keep checkpoints on EFS (<code>EKS·GPU</code> for the training restart path: the 2026-11 study ran a two-rank job on EKS with one A10G per node and resumed from EFS checkpoints after all eight fault cases).',
 'GitHub Actions builds an image and pushes it to ECR.<br>Argo CD is set to sync the cluster from the digests recorded on the deploy branch, and it reaches the repository through the NAT gateway (no badge: the push to the deploy branch and the sync from it have not run, and no recorded run checks the egress).',
 'An EventBridge deadline scales the GPU node group down.<br>An EventBridge schedule runs a Lambda reaper over session leases (no badge).',
]
OV_CAP = 'Drawing A as one figure. Because the zones group paths that ran in different environments the figure is a composite rather than a single cluster run. The badges show the test environment of the Gateway request path and of the training restart path. The two badges over the usage path show where the rating call and the invoice gate ran. The figure carries no step numbers because it shows the whole platform rather than one flow. Its six stories play in turn: the Gateway request path, usage ingest, rating and the invoice gate, the Operator and training admission, image publish with GitOps sync and NAT egress, and the GPU deadline.'
# Section 2 inference and tenancy
IN_P = [
 '''A request reaches the Gateway with an API key.
        The Gateway resolves the key to a Tenant, applies that Tenant\'s token bucket and serves the request through one of two profiles.
        The per-Tenant in-flight cap is the last check before an Engine and has run on kind only (<code>LOCAL</code>).
        A shared Engine profile puts a HoldCap prefill gate in front of one vLLM process on one A10G.
        A multi-engine profile puts a routing policy in front of several Engines, each on its own A10G.''',
]
IN_STEPS = [
 'A request passes the API key lookup and the Tenant\'s token bucket (drawing steps 1 and 2).',
 'Shared Engine profile: HoldCap holds a Standard-tier request while another Standard request on that Engine is in prefill and refuses it if the hold exceeds <code>maxHold</code> (drawing step 4; <code>EKS·GPU</code>).',
 'Multi-engine profile: a routing policy picks one of several Engines, each on its own A10G (drawing step 5; <code>EKS·GPU</code>).',
 'Tenant boundary: every Tenant gets a Namespace with the Pod Security baseline standard, default-deny NetworkPolicies, a LimitRange, a ResourceQuota and an RBAC Role scoped to the Tenant.<br>Cluster-wide admission policies sit outside the bundle.<br>One template in Git renders the same bundle for each Tenant.<br>The default-deny policy refuses traffic from another Tenant\'s Namespace (<code>EKS·GPU</code> for the 2026-12-13 contract run, PASS 116; <code>EKS·CPU</code> for the 2026-12-11 attack suite, FAIL, 88 of 92 passed).',
 'Release through Git: a release commit reaches Argo CD, a canary split and an SLO gate.<br>The gate promotes it by commit or rejects it with a git revert (drawing steps 7 to 9; <code>LOCAL</code>).',
 'Gateway HA profile: three Gateway replicas share the Tenant buckets through one Redis instance (drawing step 6; <code>LOCAL</code>).<br>A HoldCap, <code>PrefixAffinity</code> or <code>PendingPrefill</code> backend is answered with 503 <code>single_gateway_required</code> in this profile.',
]
IN_CAP = 'Drawing B. The panels of the drawing for model download, the endpoint picker, release through the Control API and stream objectives are drawn in later sections of this article.'
IN_DECISION1 = ('Two serving profiles instead of one', [
 ('Chosen', ['HoldCap on one shared Engine and a routing policy over several Engines as alternatives per backend']),
 ('Why', ['HoldCap is designed to protect the Premium tail without an admission spacing tuned to the load', 'A routing policy chooses among the Engines that serve one model: <code>RoundRobin</code>, <code>LeastQueue</code> or <code>PrefixAffinity</code>']),
 ('Cost', ['HoldCap can raise Standard-tier latency and refuses a Standard request held longer than <code>maxHold</code>', 'A routing policy applies only when none of the deployments for the model is HoldCap']),
 ('Evidence', ['HoldCap on one g5.xlarge Spot A10G in EKS: Premium TTFT p99 was 0.280, 0.283 and 0.305 of Off\'s in three blocks (limit 0.85)', 'PrefixAffinity routing: verdict NOT MET because in one block its TTFT p99 was not below both other arms']),
])
IN_P2 = [
 '''HoldCap was measured on one A10G, one Engine version, one model and one streaming load.
        The Off arm binds priority by tier. Switching one <code>InferenceDeployment</code> from Off to HoldCap cut the Premium Tenant\'s TTFT p99 to <span class="em-hot hl-good">0.280, 0.283 and 0.305</span> of Off\'s in the three registered blocks (limit 0.85).
        <a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">The project record</a> calls this one observation: 0 refusals and 0 preemptions are counts from this run only.
        The write-up is in <a href="../writing/shared-gpu-holdcap-admission.html">the HoldCap article</a>.''',
 '''Routing gave a mixed result.
        <code>PrefixAffinity</code> reached prefix-cache hit ratios of 0.819 to 0.831 against at most 0.554 in the other arms. Its TTFT p50 fell to about 80ms against 104.7 to 504.2ms.
        In the <code>shared-942</code> block its TTFT p99 was not below both other arms. One failed block decides the registered verdict.
        The verdict is <span class="em-hot hl-bad">NOT MET</span>. The claim of a lower p99 without a hot backend is not made.''',
 '''The Tenant boundary is a bundle rendered from one template for each Tenant and committed to Git.
        <a href="{R}docs/superpowers/specs/2026-11-07-tenant-boundary-design.md" target="_blank" rel="noopener noreferrer">The design page</a> records the choice that a GitOps bundle is enough while Tenants are few and onboarding is a reviewed change. A Tenant operator was therefore not added.
        A Tenant user may not write the fenced-nodes annotation on an <code>MLTrainingJob</code> because the restart barrier trusts it as an operator\'s statement that a machine is off.
        An EKS run of this boundary is described in <a href="../writing/tenant-isolation-contract-eks.html">the isolation contract article</a>.''',
 '''Several Gateway replicas need shared bucket state for each Tenant to enforce one Tenant-wide limit.
        With a shared Redis store three replicas admitted 64 requests in each of three repetitions.
        With per-Pod memory buckets they admitted 192 requests.
        The single-bucket bound was 64.90.
        That run used a CPU stub on one kind node.
        The profile supports none of HoldCap, <code>PrefixAffinity</code> and <code>PendingPrefill</code>: the Gateway answers 503 <code>single_gateway_required</code> for such a backend because that state lives in one Gateway process.
        The default profile therefore stays at one replica with <code>strategy: Recreate</code>.
        This avoids overlapping Gateway replicas during a rollout at the cost of a period with no available Gateway replica.''',
]
IN_P3 = [
 '''The serving capacity of one vLLM configuration on one A10G was measured separately in two sessions reported side by side. The configuration used vLLM v0.27.1, Qwen2.5-3B-Instruct, 512 input tokens and 128 output tokens with prefix caching disabled.
        Both sessions sustained 8req/s in the pilot stage but neither held that rate through the 150s saturation stage.
        The repository does not claim a maximum capacity of the A10G. It also makes no claim of high availability or zero downtime because restarting the single serving Engine interrupts service until it is ready again.''',
]

# Section 3 recovery
RC_P = [
 '''Drawing C starts from one fault signal and follows two lanes.
        The NodeHealth controller reads the DCGM exporter of each GPU node.
        With the opt-in flag <code>--gpu-fault-source=dcgm</code> it latches a qualifying Xid or double-bit ECC fault into <code>GPUHealthy=False</code> and a taint. It reports a failed or absent scrape as <code>GPUSignal=False</code> and does not treat missing telemetry as health.
        In the run recorded as kind on EC2 with a real A10G card the Xid 79 and ECC double-bit arms each reacted in 5 of 5 repetitions and the controls stayed quiet in 5 of 5.
        The faults were values injected into the DCGM cache of that card.''',
]
RC_STEPS = [
 'The DCGM exporter reports a qualifying fault signal such as Xid 79 or a nonzero double-bit ECC count.<br>NodeHealth latches it (drawing step 1; the repository drawing marks it <code>EKS·GPU</code> and this figure marks it <code>LOCAL</code> because the run that recorded 5 of 5 reactions used kind on EC2).',
 'NodeHealth taints the node so that Pods without a matching toleration are no longer scheduled there (drawing step 2).',
 'Serving lane: behind the opt-in <code>--gpu-fault-evict-serving</code> flag NodeHealth moves a Deployment-owned serving Engine off the node.<br>The choice is made per Deployment and only one branch runs.<br>A single-replica Deployment that adds a Pod before removing one is rolled.<br>The roll creates an additional replacement Pod.<br>Any other Deployment has the faulted Pod evicted through the Eviction API (drawing step 3; <code>EKS·GPU</code>, NOT PASS).<br>The failover study ran once on EKS on 2026-12-13 with a simulated Xid 79 on two A10G Spot nodes.<br>The arm that recreates the Engine failed 3 of 3 runs and serving resumed 172.9 to 193.1 s after the fault.<br>The arm that adds a replacement first passed with no failed request and moved the Engine in 184.3 to 195.1 s.',
 'Once the new Engine is ready the intended path sends requests from the Gateway through the Engine Service to it (drawing step 4).<br>The pull request does not describe what happens when no healthy card is free.',
 'Training lane: a training attempt ends in response to either of two independent inputs.<br>A rank can fail by itself as in the rank-kill case.<br>Behind the opt-in <code>--gpu-fault-evict-workloads</code> flag NodeHealth deactivates the Kueue Workloads of the GPU Pods on the faulted node.<br>NodeHealth does not cause a rank fault.<br>A stop barrier then waits until every rank has stopped (drawing steps 5 to 7; <code>EKS·GPU</code>).<br>The state row shows the attempt record in the job status and the finalizer held on each rank.',
 'External fencing records that the machine is off.<br>The record is an annotation that a Tenant identity may not write.<br>Kueue re-admits the job and the new attempt resumes from the latest checkpoint on EFS (drawing steps 8 to 10).',
]
RC_CAP = 'Drawing C. The serving and training lanes are independent recovery paths rather than consecutive steps. The purple arrows of the serving lane show recovery actions and the blue arrows show the direction of requests once the new Engine is ready. The GPUSignal and taint-cleared nodes are faded: they belong to signal freshness and node recovery rather than to the two lanes.'
RC_P2 = [
 '''The training lane has the stronger evidence.
        A 2-rank NCCL job on three g5.xlarge Instances with EFS resumed from its checkpoint in all eight fault cases. Every run ended with the final parameters of the reference run within the reported tolerance.
        The recovery medians were <span class="em-hot">47.2s</span> for a rank kill, <span class="em-hot">37.7s</span> for a DCGM fault, <span class="em-hot">346.3s</span> with a spare node and <span class="em-hot">411.2s</span> when the job waited for a replacement node.
        The write-up is in <a href="../writing/eks-distributed-training-restart.html">the training restart article</a>.''',
 '''External fencing is a prerequisite for starting a new attempt safely.
        The restart barrier waits for an external record that a machine is off. A Tenant identity may not write that record.''',
 '''Two alternatives for a faulty node were rejected.
        A cordon would mark the whole node unschedulable. That is broader than the chosen quarantine policy. NodeHealth therefore applies a GPU-fault <code>NoSchedule</code> taint that keeps off only the new Pods that do not tolerate it.
        An automatic drain was deferred because of its operational risk: the platform identifies the affected workloads and reports them. It deactivates the Kueue Workloads of GPU Pods only behind the opt-in <code>--gpu-fault-evict-workloads</code> flag.''',
]
# Section 4 usage
US_P = [
 '''Drawing D follows request-level usage records through metering and invoice generation.
        The Gateway writes a record for each request of an identified Tenant. The record contains a request outcome of <code>completed</code>, <code>cut_short</code>, <code>incomplete</code>, <code>refused</code> or <code>failed</code>, along with any token counts the Engine reported.
        With the opt-in spool enabled the durable spool receives the record first. A SQLite ledger holds it for export.
        The Control API pulls the export with a watermark and keeps its own copy in PostgreSQL.
        Billing reads that copy only over gRPC and rates one closed window at a time with versioned prices.''',
 '''The ledger is a metering record. A record can still be lost.
        The invoice gate exists for that reason.
        Matching totals are necessary but not sufficient: an invoice is finalized only when the ledger completeness checks pass through the end of the window.
        Both sides of the comparison read the same ledger. Matching totals alone cannot establish completeness.''',
]
US_STEPS = [
 'Usage record: the Gateway writes one record per request of an identified Tenant with its outcome and any reported token counts through an optional disk spool and into a SQLite ledger (drawing steps 1 and 2; <code>EKS·GPU</code>, one session on 2026-12-13).',
 'The ledger is exported with a watermark.<br>The Control API pulls it, stores the records in PostgreSQL and keeps a cursor per source (drawing steps 3 and 4).',
 'The Control API serves totals over gRPC using TLS and signed tokens only (<a href="{P}1098" target="_blank" rel="noopener noreferrer">#1098</a> and <a href="{P}1104" target="_blank" rel="noopener noreferrer">#1104</a>).<br>The billing job rates one closed window at a versioned price and writes invoice lines and an invoice (drawing steps 5 and 6; the TLS gRPC port is <code>LOCAL</code> on kind only and rating on the usage to invoice path is <code>EKS·GPU</code>, one session on 2026-12-13).',
 'The invoice gate checks the following in order: window closure, ingest completion through the watermark, the presence of engine token counts for served requests, agreement between billed and metered totals and the freshness of the FX rate (drawing step 7; <code>EKS·GPU</code>, passing only after a re-score on 2026-12-26 that followed four HARNESS_ERROR repetitions).',
 'A failed check leaves the invoice OPEN, fails the run with a MISMATCH or leaves it reconciled but not final.<br>Only a reconciled invoice with every figure pinned becomes final.<br>A final invoice is immutable (drawing step 8).',
 'The design keeps three failure cases apart: a cut-short request keeps its outcome and engine count (<code>LOCAL</code>, kind, 2026-12-13), a detected record loss is counted in <code>ledger_losses</code> (<code>DESIGN</code>) and a replaced ledger opens an ingest gap that keeps the invoice open (<code>EKS·GPU</code>, one cell of the 2026-12-13 session).',
 'A job instance with a FAILED execution can be restarted: launching it again with the same parameters re-rates the whole window and reconciles again.<br>Every attempt is recorded in <code>invoice_reconciliations</code> with both totals in its own transaction.<br>This ensures that a MISMATCH survives the failure of the job (not in the repository drawing; run not confirmed).',
 'A Tenant reads its own invoice through the read-only REST endpoint <code>GET /invoices/{tenant}</code>.<br>An administrator can read invoices for every Tenant.<br>A request by a Tenant for another Tenant\'s invoice returns 403; the red line shows that refusal as the billing design states it (not in the repository drawing; run not confirmed).',
]
US_CAP = 'Drawing D with two lanes added from main. The Trace link lane of the original is left out of this figure. The rating inputs are the versioned prices and rates that the rating job reads. The two added lanes carry no badge because their pull requests and documents do not say where they ran.'
US_DECISION = ('Where rating runs', [
 ('Chosen', ['A separate Billing service: Spring Batch with a gRPC reader of the Control API']),
 ('Why', ['The gRPC port already exists and its stream is paged by a keyset cursor', 'The Spring Batch job repository supplies restart from the last committed chunk, protection against rerunning a completed job instance and a record of every attempt', 'Monetary records live in a separate database. This decouples Control API schema migrations from stored invoices']),
 ('Cost', ['A second service and a separate PostgreSQL database', 'A gRPC client to keep compatible with the Control API contract', 'Network overhead on every paged read over gRPC']),
 ('Rejected', ['A Go CronJob that exports a priced CSV', 'Spring Batch inside the Control API reading its own database', 'An <code>@Scheduled</code> method in the Control API']),
 ('Why rejected', ['The CronJob would require custom restart handling, run records and prevention of completed-job reruns. A CSV alone keeps no persistent invoice state', 'The two Control API options put money into the database that holds keys and the ledger. A rating step could draw on the database connection pool of a service on the control path']),
])
US_P2 = [
 '''The gate is deliberately strict about what it calls final.
        A line with no engine token count on a served request keeps the invoice OPEN. An <code>engine_partial</code> line is priced as the lower bound it is.
        Once an invoice is final database triggers reject changes to it and its lines.
        The design and the alternatives are in <a href="{R}docs/superpowers/specs/2026-12-12-billing-service-design.md" target="_blank" rel="noopener noreferrer">the billing design page</a>. The services are described in the <a href="{R}services/billing/README.md" target="_blank" rel="noopener noreferrer">Billing</a> and <a href="{R}services/control-api/README.md" target="_blank" rel="noopener noreferrer">Control API</a> pages.''',
]

# Section 5 gitops
GO_P = [
 '''Drawing E treats Git as the source of truth and adds safeguards designed to limit how long a paid GPU runs.
        A merge to main triggers an image build and scan. CI pushes the image to ECR through a GitHub OIDC role. The image workflow therefore needs no long-lived AWS access key.
        CI then records the image digests in one commit on the <code>deploy</code> branch. Argo CD deploys what that branch says.
        Argo CD reads the public repository anonymously and needs no repository credentials for read access.''',
 '''The cost side has two layers.
        A session script writes a lease, arms a TTL kill switch and sets a GPU deadline before any GPU work. A residue census after the destroy decides whether the guards disarm.
        Independent stops in AWS back it up: an EventBridge schedule runs a Lambda reaper over expired leases. A Scheduler deadline assumes an IAM role that scales the GPU group to zero.
        An AWS Budget alerts at 10, 80 and 100 percent of $30 a month. These alerts only notify.''',
]
GO_STEPS = [
 'A merge to main starts GitHub Actions.<br>CI builds and scans the image and pushes it to ECR through the GitHub OIDC push role (drawing steps 1 and 2).<br>Pull request #1003 records that the images from the last <code>main</code> build are in ECR; the drawing carries no badge because it names no cluster.',
 'CI is configured to record the image digests as one commit on the <code>deploy</code> branch because <code>main</code> now requires a pull request (<a href="{P}1003" target="_blank" rel="noopener noreferrer">#1003</a>).<br>Argo CD is set to sync the cluster from that digest pin (drawing steps 3 and 4; <code>DESIGN</code>).<br>The pull request states that the push from GitHub Actions was not run and that no cluster was involved.<br>Argo CD had synced from <code>main</code> on EKS in the earlier cycles but the sync from the <code>deploy</code> branch has not run.',
 'Rollback is a git revert of the deployment commit.<br>Reverting commit B returns the digest to X (drawing step 5; <code>LOCAL</code>: the recording and rollback scripts ran against local repositories).<br>Neither the Argo CD resync nor the execution of X in the Pod was carried out (<code>DESIGN</code>).<br>The revert does not roll back persistent state or database migrations.',
 'Before any GPU work the session writes a lease, arms a TTL kill switch and sets a GPU deadline (drawing step 7; <code>EKS·GPU</code>).<br>The right half of the frame carries no badge because the repository records a destroy and a teardown check on EKS without a GPU card and because the census check had not yet run against a live teardown at the time of writing.',
 'After GPU work the cluster root is destroyed and a residue census queries every resource kind it covers.<br>The guards disarm only when every required check completes and finds nothing left.<br>Otherwise they stay armed (drawing steps 8 and 9).',
 'Independent stops sit in AWS apart from the session script.<br>A reaper handles expired leases and a Scheduler deadline scales the GPU group to zero (drawing step 10).<br>In this design AWS Budgets only sends notifications and does not stop any resources.',
]
GO_CAP = 'Drawing E with the badges split by what ran. The Terraform roots are faded: they define the infrastructure rather than the application delivery path. The independent stops carry no badge: the reaper is unit tested against fake clients and no run in AWS is stated.'
GO_DECISION1 = ('No required reviewer on the apply environment', [
 ('Chosen', ['A branch policy of main only on the <code>infra-apply</code> environment without a required reviewer']),
 ('Why', ['The nightly <code>destroy.yml</code> workflow uses the same environment. A required reviewer would block the unattended teardown while a GPU node keeps incurring charges', 'With one contributor a required reviewer cannot provide independent approval and would therefore slow the apply without separating duties']),
 ('Rejected', ['A required reviewer on <code>infra-apply</code>']),
 ('Change when', ['A second contributor exists: add a separate <code>infra-destroy</code> environment with its own role and put the reviewer back on <code>infra-apply</code>']),
])
GO_P2 = [
 '''The estimated idle cost of a cluster that stays up is $0.263 an hour before other charges: the EKS control plane at $0.100, a <code>t3.large</code> at $0.104 and a NAT gateway at $0.059.
        Those are the ap-northeast-2 prices the repository recorded on 2026-08-27.
        A nightly destroy at 03:00 Asia/Seoul attempts to remove what a session left behind. Its residue check fails the job on any surviving EC2 Instance, EBS volume, NAT gateway, unassociated address, load balancer or network interface.
        It does not look at ECR, CloudWatch or orphaned Terraform state.''',
 '''The GPU groups use Spot for two experiments and On-Demand for the third.
        A <code>g5.xlarge</code> costs $0.357 to $0.424 an hour on Spot against $1.237 On-Demand. At these prices the same instance budget buys about three times the hours.
        The queuelab group stays On-Demand because it measures preemption: a Spot interruption could terminate the node, shorten the measurement window and possibly understate the hold time.''',
]

# Wrap-up
WRAP = ('What these figures do not establish', [
 ('One configuration', ['The overview is a composite of separately tested and design-only paths', 'No cluster run had every part together', 'The overview leaves out the Gateway Service, the Engine Service and the EFS mount target of drawing A']),
 ('Designed only', ['The digest record on the <code>deploy</code> branch with the sync from it, the lost-record case of the ledger, the endpoint picker, the lost-stream budget alert and the Triton engine carry the <code>DESIGN</code> badge', 'The relaunch of a failed invoice job, the invoice read endpoint and the trace export alerts have no run stated in their pull requests or documents', 'The independent stops of the cost guards carry no badge in this article']),
 ('Quota and admission', ['The admission webhooks and the cohort borrowing between two Tenants ran on kind only', 'The webhooks do not check that the queue a Job names is the one its policy derives']),
 ('Billing', ['The invoice gate passed on EKS only after a re-score on 2026-12-26 that followed four HARNESS_ERROR repetitions', 'The TLS gRPC port of the Control API ran on kind only']),
 ('Serving replacement', ['Serving replacement ran on EKS on 2026-12-13 with a simulated Xid 79 and its verdict is NOT PASS: the arm that recreates the Engine failed 3 of 3 runs']),
 ('High availability', ['The default Gateway profile is one replica', 'HoldCap and <code>PrefixAffinity</code> do not run with several replicas', 'High availability of the Redis behind the shared bucket is not verified']),
 ('Measured results', ['The drawings show components, roles and interactions without measured results', 'All cited numbers come from linked repository pages and remain subject to the limits documented there']),
])

RES_CAPTION = 'Measured results cited in this article with their respective test setups and repository pages documenting their limitations.'
RES_HEAD = ['Result', 'Test setup', 'Record']
RES_ROWS = [
 ('HoldCap cut the Premium TTFT p99 to <span class="em-hot hl-good">0.280, 0.283 and 0.305</span> of Off\'s', 'EKS, one g5.xlarge Spot A10G', '<a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">Project record</a>'),
 ('PrefixAffinity routing: verdict <span class="em-hot hl-bad">NOT MET</span>', 'Two A10Gs', '<a href="{R}docs/05_LLM_SERVING_GATEWAY.md" target="_blank" rel="noopener noreferrer">Serving Gateway</a>'),
 ('Shared Redis bucket admitted 64 requests where memory buckets admitted 192', 'kind, CPU stub', '<a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">Project record</a>'),
 ('Injected Xid 79 and ECC double-bit signals detected in <span class="em-hot hl-good">5 of 5</span> repetitions each', 'A real A10G card (kind on EC2)', '<a href="{R}docs/03_GPU_NODE_LIFECYCLE.md" target="_blank" rel="noopener noreferrer">GPU node lifecycle</a>'),
 ('Training resumed from its checkpoint in <span class="em-hot hl-good">8 of 8</span> fault cases', 'EKS, three g5.xlarge with EFS', '<a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">Project record</a>'),
 ('Highest stable pilot rate of <span class="em-hot hl-bad">8req/s that neither session sustained</span> through the 150s saturation stage', 'EKS, one g5.xlarge Spot A10G', '<a href="{R}docs/17_SERVING_RELEASE_AND_CAPACITY.md" target="_blank" rel="noopener noreferrer">Serving release and capacity</a>'),
]

# Repository sources of each architecture section: drawing letter, drawing file and explanation page.
SRC_TPL = 'Repository drawing {L} (as of 2026-12-28): {D}.\n        Explanation: {E}.'
SRC = {
 'overview': ('A', 'docs/architecture/A-platform-overview.svg', 'docs/architecture/README.md'),
 'inference': ('B', 'docs/architecture/B-inference-tenancy-release.svg', 'docs/05_LLM_SERVING_GATEWAY.md'),
 'recovery': ('C', 'docs/architecture/C-gpu-workload-recovery.svg', 'docs/03_GPU_NODE_LIFECYCLE.md'),
 'usage': ('D', 'docs/architecture/D-usage-and-invoice-integrity.svg', 'docs/superpowers/specs/2026-12-12-billing-service-design.md'),
 'gitops': ('E', 'docs/architecture/E-gitops-delivery-and-cost-safety.svg', 'docs/09_AWS_INFRA_ARCHITECTURE.md'),
}

LKA = '<a href="{P}1098" target="_blank" rel="noopener noreferrer">#1098</a> and <a href="{P}1104" target="_blank" rel="noopener noreferrer">#1104</a>'
LKB = '<a href="{P}999" target="_blank" rel="noopener noreferrer">#999</a>, <a href="{P}1005" target="_blank" rel="noopener noreferrer">#1005</a> and <a href="{P}1006" target="_blank" rel="noopener noreferrer">#1006</a>'
LKC = '<a href="{P}1099" target="_blank" rel="noopener noreferrer">#1099</a>'
LKD = '<a href="{P}1004" target="_blank" rel="noopener noreferrer">#1004</a>'
LKE = '<a href="{P}1000" target="_blank" rel="noopener noreferrer">#1000</a>'
LKF = '<a href="{P}1002" target="_blank" rel="noopener noreferrer">#1002</a>'
LKG = '<a href="{P}1103" target="_blank" rel="noopener noreferrer">#1103</a>'
LKH = '<a href="{P}1101" target="_blank" rel="noopener noreferrer">#1101</a>'
LKI = '<a href="{P}1102" target="_blank" rel="noopener noreferrer">#1102</a>'
LKJ = '<a href="{P}982" target="_blank" rel="noopener noreferrer">#982</a>'
LKT = '<a href="{P}1116" target="_blank" rel="noopener noreferrer">#1116</a>'
LKR = '<a href="{P}1114" target="_blank" rel="noopener noreferrer">#1114</a>'

PRURL = 'https://github.com/lkhun9311/gpu-platform-control-plane/pull/'
# Section 3 model release and delegated routing (changes on main since the drawings of 2026-12-13)
DL_P = [
 '''Three paths reached main after the drawings of 2026-12-13.
        A model release goes through the Control API. The Control API writes an <code>InferenceDeployment</code> only for a caller it can name and only when the object's current UID and generation match those expected by the caller.
        A request can go to the Engine Pod that an endpoint picker names instead of the Engine Service.
        A Tenant's model files are downloaded by a container that alone holds the Tenant's store credential.''',
]
DL_STEPS = [
 'A caller presents a signed token.<br>The gRPC port serves TLS with no plaintext fallback and takes only signed tokens that are individually bound to a known caller (<code>LOCAL</code>: ' + LKA + ').<br>A plaintext connection is refused.<br>A missing, unsigned, altered or expired token or a token with an untrusted signing key, issuer or audience ends the call with <code>UNAUTHENTICATED</code> without saying which check failed (drawing step 3).',
 'The Release API refuses a stale release: the request carries the expected UID and generation.<br>A concurrent edit ends the call with <code>ABORTED</code> with nothing written.<br>A deployment that Argo CD tracks or that is scaled to zero is refused with <code>FAILED_PRECONDITION</code> (drawing step 3).<br>It writes only an object labelled <code>release-owner=control-api</code> and records <code>release.intent</code> before the update is sent.<br>A retry with the same operation ID performs no additional write (' + LKB + '; <code>LOCAL</code> on kind; the crash between intent and update is tested with Testcontainers and not on kind).',
 'An admission policy lets only the release API change the release fields of a marked deployment and denies writes by any other writer (' + LKC + '; drawing step 3).<br><code>release.outcome</code> completes the record.<br>A reconciler settles a call whose answer was lost as <code>APPLIED</code>, <code>NOT_APPLIED</code> or <code>UNDECIDABLE</code>.',
 'With <code>endpointSelection: Delegated</code> the Gateway asks the endpoint picker for each request and dials the Pod it names.<br>A request with no usable pick is refused with a 400 or 503 and does not fall back to the Service (' + LKD + ', <code>DESIGN</code>: no recorded run sends platform traffic through the endpoint picker).',
 'The Operator renders an <code>InferencePool</code> that selects the deployment\'s serving Pods and one llm-d endpoint picker bound to it (' + LKE + ').<br>An admission policy admits an <code>InferencePool</code> only as the pool of the deployment it is named after (' + LKF + ', <code>DESIGN</code>: no recorded run sends platform traffic through the endpoint picker).',
 'Setting <code>spec.model.manifestSHA256</code> on an <code>s3://</code> model address makes the Operator add an init container named model-fetch from an image the platform chooses.<br>Only that container holds the Tenant\'s store credential.<br>The Engine gets the files read-only (' + LKG + '; a run on a cluster is not confirmed).',
 'The controller renders a Triton engine as a Deployment and deploys a new model through a Pod rollout (' + LKT + ', <code>DESIGN</code>).<br>No engine it rendered has run on a GPU.<br>With no spare GPU the <code>CapacityBlocked</code> condition says why a release waits.',
]
DL_CAP = 'Model release, delegated routing, model download and the Triton engine. The figure is drawn from pull requests and documents on main and not from a repository drawing. Red lines are refusals: an untrusted token, a stale or refused release, a write denied by admission and a pool that crosses Tenants. The refusal nodes show the documented branches rather than evidence that each branch was exercised.'
DL_P2 = [
 '''The release path and the model download ran on kind. Delegated routing carries <code>DESIGN</code> because no recorded run sends platform traffic through the endpoint picker.
        The delegated mode is refused with <code>admission.mode: HoldCap</code> and with a KServe backend. A deployment without it is served exactly as before.
        The pull request for the Triton engine records no cluster run. No Triton engine that the controller rendered has run on a GPU.
        A release reaches <code>READY</code> only when every serving replica answers with the release's revision through the Gateway (''' + LKR + '''). The rehearsal of that check on kind has not been run.
        A deployment with no manifest for its directory or <code>s3://</code> model address never reaches <code>READY</code>.
        A Triton replica stays <code>UNVERIFIED</code>.''',
]
# Section 7 observability
OB_P = [
 '''The Gateway reports two signals about itself that the drawings of 2026-12-13 do not show.
        A streamed answer cut after its first token used to count as a success because its 200 had already been sent. It now counts as a lost stream.
        Two objectives over 30 days and a burn alert follow from that count.
        The Gateway also counts the trace spans it exports and defines alert rules for failed or missing exports.''',
]
OB_STEPS = [
 'The Gateway counts every stream by outcome in <code>gpuaas_gateway_stream_outcomes_total</code> (' + LKI + ').<br>A stream cut after its first token counts as a lost stream.',
 'Two objectives apply over 30 days: completion and first content within 1.5s.<br>An alert rule is configured to fire when lost streams spend the month\'s budget too fast (' + LKI + ', <code>DESIGN</code>: the rules ran under promtool against stub engines and not on a cluster).',
 'The Gateway counts the trace spans it ends, exports and fails to export.<br>It sends them to an OpenTelemetry collector (' + LKJ + ').',
 'One alert rule is configured to fire on any failed span export over five minutes.<br>Another is configured for cases when the number of ended spans exceeds the sum of successfully exported spans and spans that failed to export by more than 2,560 over ten minutes (' + LKJ + '; a run on a cluster is not confirmed).',
]
OB_CAP = 'Stream outcomes and trace export of the Gateway. The figure is drawn from pull requests on main and not from a repository drawing. The collector fault cell of the observe study is registered but its run is not stated.'
OB_P2 = [
 '''The 99% completion objective is a choice with no measurement behind it. The 1.5s first-content bar is the figure the Control API page has advertised since August.
        The rules were not evaluated in a live Prometheus deployment and no notification was delivered. The budget alert is designed and not shown to fire.
        The span counters show that the Gateway exported or failed to export spans. They do not establish that a trace reached the collector end to end.''',
]

# Pull requests and documents added to the repository sources of each section.
PR_TPL = 'Added on main since then: {P}.'
SRC_PR = {
 'overview': [1003, 1098, 1104],
 'recovery': [980],
 'usage': [1098, 1104],
 'gitops': [1003],
}
NEW_TPL = 'Drawn from main as of 2026-12-26 and not from a repository drawing.\n        Pull requests: {P}.\n        Documents: {E}.'
SRC_NEW = {
 'delivery': ([1000, 1004, 1002, 999, 1005, 1006, 1099, 1098, 1104, 1103, 1101],
              ['docs/superpowers/specs/2026-12-22-delegated-routing-design.md', 'docs/superpowers/specs/2026-12-16-grpc-model-release-design.md', 'docs/22_MODEL_ARTIFACT_ACCESS.md']),
 'observability': ([1102, 982], ['docs/superpowers/specs/2026-12-25-streaming-objectives-design.md']),
}


# Figure splits (2026-12-27): drawing D into three figures and the model section into two.
US_STEPS_A = US_STEPS[0:3]
US_STEPS_B = [US_STEPS[3], US_STEPS[4], US_STEPS[6]]
US_STEPS_C = [US_STEPS[7], US_STEPS[5]]
US_CAP_A = 'Drawing D, first part: the usage path from the Gateway to the billing job. The Trace link lane of the original is left out of this figure. The rating inputs are the versioned prices and rates that the rating job reads.'
US_CAP_B = 'Drawing D, second part: the invoice gate and the restart of a failed job instance. The restart lane was added from main and carries no badge because its pull request and documents do not say where it ran.'
US_CAP_C = 'Drawing D, third part: a Tenant reading its invoice and the three failure cases that the design keeps apart. The invoice read lane was added from main and carries no badge for the same reason. Each failure case carries the badge of its own run.'
DL_STEPS_A = DL_STEPS[0:3]
DL_STEPS_B = DL_STEPS[3:7]
DL_CAP_A = 'Model release through the Control API. The figure is drawn from pull requests and documents on main and not from a repository drawing. Red lines are refusals: an untrusted token, a stale or refused release and a write denied by admission. The refusal nodes show the documented branches rather than evidence that each branch was exercised.'
DL_CAP_B = 'Delegated routing, model download and the Triton engine. The figure is drawn from pull requests and documents on main and not from a repository drawing. The red arrow from the ownership policy is the refusal of a pool that crosses Tenants. The refusal node shows the documented branch rather than evidence that it was exercised.'

# The split figures renumbered their badges, so step texts no longer cite the numbers of the unsplit drawing.
import re as _re
def _strip_drawing_steps(s):
    n = r'\d+(?: (?:and|to) \d+)?'
    s = _re.sub(r'\(drawing steps? ' + n + r'; ', '(', s)
    s = _re.sub(r' \(drawing steps? ' + n + r'\)', '', s)
    s = _re.sub(r'; drawing steps? ' + n + r'\)', ')', s)
    return s
US_STEPS_A = [_strip_drawing_steps(s) for s in US_STEPS_A]
US_STEPS_B = [_strip_drawing_steps(s) for s in US_STEPS_B]
DL_STEPS_A = [_strip_drawing_steps(s) for s in DL_STEPS_A]
DL_STEPS_B = [_strip_drawing_steps(s) for s in DL_STEPS_B]
OV_STEPS = [_strip_drawing_steps(s) for s in OV_STEPS]
OV_CAP = OV_CAP.replace(' Faded parts belong to no numbered path.', '')

# Second figure split (2026-12-27, third pass): inference into serving profiles and the three guards,
# recovery into the serving lane and the training lane, GitOps into delivery and the stops on a paid GPU,
# observability into stream outcomes and trace export.
IN_STEPS_A = [_strip_drawing_steps(s) for s in IN_STEPS[0:3]] + [
 'After either profile the per-Tenant in-flight cap is the last check before an Engine (<code>LOCAL</code>, kind only).',
]
IN_STEPS_B = [_strip_drawing_steps(s) for s in IN_STEPS[3:6]]
IN_CAP_A = 'Drawing B, first part: the two serving profiles behind one Gateway.'
IN_CAP_B = 'Drawing B, second part: the Tenant boundary, the release path through Git and the Gateway HA profile. The other panels of the drawing are drawn in later sections of this article, and the co-host panel has moved to a separate drawing that this article does not follow.'
RC_STEPS_A = [
 'The DCGM exporter reports a qualifying fault signal such as Xid 79 or a nonzero double-bit ECC count.<br>NodeHealth latches it and taints the node so that Pods without a matching toleration are no longer scheduled there (the repository drawing marks it <code>EKS·GPU</code> and this figure marks it <code>LOCAL</code> because the run that recorded 5 of 5 reactions used kind on EC2).',
 _strip_drawing_steps(RC_STEPS[2]),
 _strip_drawing_steps(RC_STEPS[3]),
]
RC_STEPS_B = [_strip_drawing_steps(RC_STEPS[4]), _strip_drawing_steps(RC_STEPS[5])]
RC_CAP_A = 'Drawing C, first part: the serving lane. The purple arrows show recovery actions and the blue arrows show the direction of requests once the new Engine is ready.'
RC_CAP_B = 'Drawing C, second part: the training lane. It is an independent recovery path rather than a step after the serving lane.'
GO_STEPS_A = [_strip_drawing_steps(s) for s in GO_STEPS[0:3]]
GO_STEPS_B = [
 'Before any GPU work the session script arms three guards: a session lease, a TTL kill switch and a GPU deadline (<code>EKS·GPU</code>).',
 'After GPU work the cluster root is destroyed and a residue census queries every resource kind it covers.<br>The guards disarm only when every required check completes and finds nothing left.<br>The lease is removed on that verified end.<br>Otherwise they stay armed and the kill switch destroys the cluster at its TTL.<br>The session script frame carries <code>EKS·GPU</code>: the 2026-11-04 session log records the destroy and the kill switch disarmed after every residue query came back empty.',
 'Independent stops sit in AWS apart from the session script.<br>An EventBridge schedule runs the Lambda reaper.<br>The reaper cleans up after a lease that is past its deadline.<br>At the GPU deadline a Scheduler entry assumes an IAM role that scales the GPU group to zero.<br>A nightly destroy workflow runs only when it is enabled and its residue check fails the job on leftovers.<br>In this design AWS Budgets only sends notifications and does not stop any resources.',
]
GO_CAP_A = 'Drawing E, first part: delivery from main through Git, with the badges split by what ran.'
GO_CAP_B = 'Drawing E, second part: the stops on every paid GPU. The independent stops carry no badge: the reaper is unit tested against fake clients and no run in AWS is stated.'
OB_STEPS_A = OB_STEPS[0:2]
OB_STEPS_B = OB_STEPS[2:4]
OB_CAP_A = 'Stream outcomes of the Gateway against a monthly budget. The figure is drawn from pull requests on main and not from a repository drawing.'
OB_CAP_B = 'Trace export of the Gateway. The figure is drawn from pull requests on main and not from a repository drawing. The collector fault cell of the observe study is registered but its run is not stated.'
del IN_STEPS, IN_CAP, RC_STEPS, RC_CAP, GO_STEPS, GO_CAP, OB_STEPS, OB_CAP


# Short captions (owner 2026-12-28: captions under the figures were too long).
# A caption says what the figure shows; the legend, the step list and the section source line carry the rest.
OV_CAP = 'Drawing A shows the whole platform. The sections below explain its six stories one by one.'
IN_CAP_B = 'Drawing B, second part: the Tenant boundary, the release path through Git and the Gateway HA profile.'
DL_CAP_A = 'Model release through the Control API with its refusals in red. Each refusal is a documented branch without evidence that it was exercised. The <code>LOCAL</code> badge covers the release call, its audit entry and the rollout. No source states a run of the admission policy or the reconciler of step 3.'
DL_CAP_B = 'Delegated routing, model download and the Triton engine. The red refusal of a pool that crosses Tenants is a documented branch without evidence that it was exercised.'
RC_CAP_A = 'Drawing C, first part: the serving lane.'
RC_CAP_B = 'Drawing C, second part: the training lane, a recovery path independent of the serving lane.'
US_CAP_A = 'Drawing D, first part: the usage path from the Gateway to the billing job.'
US_CAP_B = 'Drawing D, second part: the invoice gate and the restart of a failed job instance. The restart lane has no badge because no source says where it ran.'
US_CAP_C = 'Drawing D, third part: a Tenant reading its invoice and three failure cases kept apart. The invoice read lane has no badge for the same reason.'
GO_CAP_A = 'Drawing E, first part: delivery from main through Git.'
GO_CAP_B = 'Drawing E, second part: the stops on every paid GPU. The independent stops have no badge because the reaper is unit tested against fake clients and no run in AWS is stated.'
OB_CAP_A = 'Stream outcomes of the Gateway against a monthly budget.'
OB_CAP_B = 'Trace export of the Gateway. The collector fault cell of the observe study is registered without a stated run.'
# The overview steps name each story in one line and point to the section that explains it.
OV_STEPS = [
 'The Gateway request path from the API key through HoldCap to the shared vLLM Engine that streams over SSE (<code>EKS·GPU</code>).<br>Explained in <a href="#inference">Inference and tenancy</a>.',
 'Usage ingest from the ledger of the Gateway into the database of the Control API (<code>EKS·GPU</code>, one session on 2026-12-13).<br>Explained in <a href="#usage">Usage and invoice integrity</a>.',
 'Rating over the TLS gRPC port and the invoice gate (the port is <code>LOCAL</code> and the gate is <code>EKS·GPU</code> after a re-score on 2026-12-26).<br>Explained in <a href="#usage">Usage and invoice integrity</a>.',
 'Engine reconcile by the Operator and training admission by Kueue with EFS checkpoints (<code>EKS·GPU</code>: the HoldCap study switched one <code>InferenceDeployment</code> that the Operator reconciled and a two-rank job resumed after all eight fault cases in the 2026-11 study).<br>Explained in <a href="#quota">Quota and admission</a> and <a href="#recovery">GPU workload recovery</a>.',
 'Image publish to ECR through the GitHub OIDC role, GitOps sync through the NAT gateway and the image pull from ECR (<code>EKS·GPU</code> for the Argo CD sync from <code>main</code> in the session clusters; the digest record on the <code>deploy</code> branch and the sync from it are <code>DESIGN</code>).<br>Explained in <a href="#gitops">GitOps delivery and cost safety</a>.',
 'The GPU deadline that scales the GPU node group down and the Lambda reaper that reads the session lease (the session guards that arm the deadline are <code>EKS·GPU</code> and no source states a run of the reaper in AWS).<br>Explained in <a href="#gitops">GitOps delivery and cost safety</a>.',
]

# Badge table: one path per line in the third column (readability audit, 2026-12-28).
BADGE_ROWS = [(b.replace('<code>', '<code class="nw">'), m, '<ul>' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>') for (b, m, _), items in zip(BADGE_ROWS, [
 ['Gateway request path with HoldCap or routing', 'The Tenant boundary contract run (PASS, 116)', 'The usage ledger, the invoice gate and the ingest-gap case on one session', 'The GPU fault signal with values injected into DCGM', 'Serving replacement (NOT PASS, simulated Xid 79)', 'Training recovery', 'GPU provisioning, the <code>GPUQuotaPolicy</code> controller and training admission by Kueue', 'Argo CD sync of the session cluster from <code>main</code>', 'Session guards'],
 ['Tenant boundary attack suite on CPU nodes that ended FAIL with 88 of 92 records passing'],
 ['The TLS signed-token gRPC port and the Release API of the Control API', 'Gateway HA profile', 'Release through Git', 'Rollback by revert', 'The model download', 'The cut-short case of the ledger', 'The admission webhooks for GPU Pods and Jobs', 'Cohort borrowing and reclaim between two Tenants'],
 ['The digest record on the <code>deploy</code> branch and the sync from it', 'Delegated routing through the endpoint picker', 'The lost-record case of the ledger', 'The lost-stream budget alert', 'The Triton engine'],
])]

# One large figure, then small zoom figures (owner 2026-12-28: 하나의 큰 그림 보여주고 쪼개서 설명).
# Each long step is cut to one line under the large figure.
# What the step used to say now sits in a zoom figure (fz.py) or in the one or two sentences above it.
LKK = '<a href="{P}1003" target="_blank" rel="noopener noreferrer">#1003</a>'
DL_STEPS_A = [
 'A caller presents a signed token to the TLS gRPC port of the Release API (<code>LOCAL</code>).',
 'The Release API refuses a stale release and records an intent before the update (<code>LOCAL</code> on kind).',
 'An admission policy keeps other writers off the release fields and <code>release.outcome</code> completes the record.',
]
DL_STEPS_B = [
 'With <code>endpointSelection: Delegated</code> the Gateway dials the Pod that the endpoint picker names (' + LKD + ').',
 'The Operator renders an <code>InferencePool</code> with one endpoint picker bound to it (' + LKE + ' and ' + LKF + ').',
 'A model-fetch init container downloads the Tenant model with a credential that the Engine never holds (' + LKG + ', <code>LOCAL</code>).',
 'The controller renders a Triton engine as a Deployment (' + LKT + ', <code>DESIGN</code>).',
]
RC_STEPS_A = [
 'NodeHealth latches a DCGM fault signal and taints the node (<code>EKS·GPU</code> with fault values injected into DCGM).',
 'Behind the opt-in <code>--gpu-fault-evict-serving</code> flag NodeHealth moves a Deployment-owned serving Engine off the quarantined node by a roll that adds the new Pod first or through the Eviction API (<code>EKS·GPU</code>, NOT PASS).',
 'Once the new Engine is ready the intended path sends requests from the Gateway through the Engine Service to it.',
]
US_STEPS_B = [
 'Each run takes one closed window and the invoice gate checks five conditions in order (<code>EKS·GPU</code>).',
 'A failed check leaves the invoice OPEN, fails the run with a MISMATCH or leaves it reconciled but not final.',
 'A job instance with a FAILED execution can be launched again with the same parameters.',
]
GO_STEPS_A = [
 'A merge to main makes CI build and scan the image and push it to ECR through the GitHub OIDC push role.',
 'CI records the image digests on the <code>deploy</code> branch.<br>Argo CD is set to sync from that pin and the cluster pulls each image from ECR by digest (<code>DESIGN</code>).<br>In the earlier sessions Argo CD synced the session cluster from <code>main</code> (<code>EKS·GPU</code>).',
 'Rollback is a git revert of the deployment commit (<code>LOCAL</code>).',
]
# The sentences above each zoom figure, in the order of fz.ZOOMS.
ZOOM_TEXT = {
 'ga6a': [
  'The port takes only signed tokens bound to a known caller (' + LKA + '). Every token failure ends with the same code.',
  'The Release API writes only after these checks (' + LKB + '). The crash between intent and update is tested with Testcontainers and not on kind.',
  'Only the release API may change the release fields of a marked deployment (' + LKC + '). A reconciler settles a call whose answer was lost as one of three results.',
 ],
 'ga6b': [
  'Both parts are <code>DESIGN</code> because no recorded run sends platform traffic through the endpoint picker.',
  'Setting <code>spec.model.manifestSHA256</code> on an <code>s3://</code> model address adds the init container. The download ran on kind (<code>LOCAL</code>).',
  'The controller deploys a new model through a Pod rollout. No engine it rendered has run on a GPU.',
 ],
 'ga3': [
  'The path ran on EKS with a physical GPU and fault values injected into DCGM (<code>EKS·GPU</code>). The run that recorded 5 of 5 reactions used kind on EC2 with a real A10G card.',
  'Each Deployment takes only one of the two branches. The failover study in the result cards ran once on two A10G Spot nodes.',
 ],
 'ga4b': [
  'The gate passed only after a re-score on 2026-12-26 that followed four HARNESS_ERROR repetitions. Only a reconciled invoice with every figure pinned becomes final.',
  'Each attempt is recorded in its own transaction so that a MISMATCH survives the failure of the job. This lane is not in the repository drawing.',
 ],
 'ga5': [
  'Pull request #1003 records that the images from the last <code>main</code> build are in ECR. This frame carries no badge because the build names no cluster.',
  'CI records the digests on a branch because <code>main</code> now requires a pull request (' + LKK + '). Argo CD had synced from <code>main</code> on EKS in the earlier cycles.',
  'The recording and rollback scripts ran against local repositories. The revert does not roll back persistent state or database migrations.',
 ],
}

# Quota and admission (2026-12-30): the resource model of drawing H and the provisioning path of drawing I.
QA_SRC_TPL = 'Repository drawings H and I (as of 2026-12-28): {D}.\n        Explanation: {E}.'
QA_SRC = (['docs/architecture/H-crd-model.svg', 'docs/architecture/I-gpu-provisioning.svg'], ['docs/02_CONTROL_PLANE_API.md', 'docs/03_GPU_NODE_LIFECYCLE.md'])
QA_P = [
 '''Drawing H shows the six custom resources and the objects that their controllers own.
        One <code>GPUQuotaPolicy</code> for each Tenant holds the GPU ceiling.
        When <code>trainingQuota</code> is false the controller keeps a ResourceQuota on <code>requests.nvidia.com/gpu</code> in the Tenant Namespace.
        When it is true the controller deletes that ResourceQuota and owns a Kueue ClusterQueue and a LocalQueue. Kueue then makes the admission decision for training.
        The field is immutable because switching it in place would move the ceiling between the two ledgers and leave running GPU Pods counted by neither.
        The <code>rateLimit</code> field of the same policy feeds the token bucket of the Gateway.''',
]
QA_STEPS_A = [
 'Serving ceiling: a ResourceQuota caps the GPU requests of the Engine Pods that an <code>InferenceDeployment</code> owns (<code>EKS·GPU</code>).',
 'Training ceiling: the policy owns a ClusterQueue and a LocalQueue.<br>The ClusterQueue uses a ResourceFlavor that the controller does not create and an <code>MLTrainingJob</code> is admitted as a Kueue Workload (<code>EKS·GPU</code>).',
 'Request rate: the token bucket of the Gateway answers 429 past the rate set in <code>rateLimit</code> (<code>EKS·GPU</code>).',
 'Submit time: in a Namespace labelled for quota enforcement the admission webhooks refuse the creation of a GPU Pod or Job that has neither a Kueue queue label nor a ResourceQuota over it (<code>LOCAL</code>).',
]
QA_CAP_A = 'Drawing H reduced to the quota objects: one policy, two alternative ceilings, the request rate and the admission webhooks.'
QA_P2 = [
 '''Drawing I follows a GPU node from Terraform to its first Pod.
        Terraform creates the GPU node group empty and the session script scales it up.
        The node takes work once the device plugin has advertised its card and Kueue has admitted a job to its label.
        The recorded sessions wrote their <code>NodeHealth</code> objects themselves. The provisioner that would create them is not drawn.''',
]
QA_STEPS_B = [
 'Terraform checks the GPU quota and the zone and creates the GPU node group empty.<br>The session script scales it up and the instance joins the cluster (<code>EKS·GPU</code>).',
 'On the node the device plugin advertises the card to the kubelet as <code>nvidia.com/gpu</code>.',
 'An <code>MLTrainingJob</code> passes the admission webhooks and the Operator renders a Job that Kueue tracks as a Workload.<br>An unaccounted GPU Pod or Job is refused on creation (<code>LOCAL</code>).',
 'The ClusterQueue admits the Workload within the GPU ceiling and the ResourceFlavor selects the GPU nodes by label.<br>The kubelet then starts the training Pod (<code>EKS·GPU</code>).<br>Borrowing unused quota in a cohort and reclaiming it ran with two Tenants on kind (<code>LOCAL</code>).',
]
QA_CAP_B = 'Drawings I and H: a training job from an empty GPU node group to an admitted Pod.'

# The unsplit step lists and captions are not rendered any more, so they are not kept for translation.
del DL_STEPS, DL_CAP, US_STEPS, US_CAP
