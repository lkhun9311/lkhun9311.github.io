# English source text of the article. Figures are inserted by build.py.
SLUG = 'gpuaas-platform-architecture'
REPO = 'https://github.com/lkhun9311/gpu-platform-control-plane/blob/main/'

TITLE = 'How Is the GPUaaS Control Plane Put Together? 5 Views, Each Marked by Where It Ran'
DESC = ('GPUaaS Platform Control Plane is a Kubernetes control plane that treats GPUs as Tenant resources. '
        'Five architecture drawings from its repository cover the overall layout, inference and tenancy, GPU workload recovery, usage and invoice integrity, and GitOps delivery with cost safety. '
        'The drawings are a composite of separately tested paths, and a badge on each path says where it ran.')
H2 = {
 'badges': 'Badges and scope',
 'overview': 'Platform overview',
 'inference': 'Inference and tenancy',
 'recovery': 'GPU workload recovery',
 'usage': 'Usage and invoice integrity',
 'gitops': 'GitOps delivery and cost safety',
 'results': 'Test setup of the cited results',
 'wrapping-up': 'Remaining issues and limitations',
}
TOC_TITLE = {k: v for k, v in H2.items()}

SUMMARY = [
 ('Target', ['GPUaaS Platform Control Plane on Amazon EKS', 'Five architecture drawings of one platform']),
 ('Symptom', ['One composite picture that can be read as a single configuration tested end to end', 'Paths with different evidence levels drawn side by side']),
 ('Cause analysis', ['Paths were tested separately on EKS with a GPU, on EKS with CPU nodes only or on kind on one machine, while some were only designed']),
 ('Fix', [('Five drawings, one per concern', ['Overview', 'Inference and tenancy', 'GPU workload recovery', 'Usage and invoice integrity', 'GitOps delivery and cost safety']),
          'A badge on each path lane that indicates its test environment or design-only status']),
 ('Result', [('Each concern readable on its own', ['Decisions, rejected alternatives and costs recorded per section']),
             ('Billing and the invoice gate marked <code>LOCAL</code>', ['No claim that they ran on EKS'])]),
]

LEAD = [
 '''GPUaaS Platform Control Plane is a Kubernetes control plane that treats GPUs as Tenant resources.
        A Tenant gets a GPU ceiling from a <code>GPUQuotaPolicy</code>, serves models through <code>InferenceDeployment</code> objects and runs training as <code>MLTrainingJob</code> objects admitted through Kueue.''',
 '''The repository describes the platform in five architecture drawings, A to E.
        This article takes them one concern at a time and redraws each as a figure with numbered steps.
        One decision shapes all five: no drawing presents the entire platform as a configuration tested end to end.
        The overview combines separately tested and design-only paths.
        Each badge indicates the test environment or design-only status of the marked path.''',
 '''The drawings carry components and their roles only.
        Measured results live in the pages linked from each section and in the <a href="{R}results/INDEX.md" target="_blank" rel="noopener noreferrer">results index</a> of the repository.''',
]

BADGE_TABLE_CAPTION = 'The four architecture badges and the paths in this article that carry each.'
BADGE_ROWS = [
 ('<code>EKS·GPU</code>', 'The path was exercised on EKS with a physical GPU', 'Gateway request path with HoldCap or routing, fault signal, training recovery, delivery from main, session guards'),
 ('<code>EKS·CPU</code>', 'The path ran on EKS with CPU nodes only', 'Gateway usage ledger and its ingest, Tenant boundary'),
 ('<code>LOCAL</code>', 'The path ran on kind on one machine', 'Billing and the invoice gate, Gateway HA profile, release through Git, rollback by revert'),
 ('<code>DESIGN</code>', 'The path is implemented or registered and has not run end to end', 'Serving replacement on a healthy card, co-hosting two engines, the failure cases of the ledger'),
]
BADGE_P = [
 '''A badge sits on a path lane, never on a single component.
        HoldCap and the Redis HA profile are alternative Gateway profiles with separate badges, because the Gateway refuses to run them together (<a href="{R}cmd/gateway/main.go" target="_blank" rel="noopener noreferrer"><code>cmd/gateway/main.go</code></a>).''',
 '''The sections below follow the drawings: <a href="{R}docs/architecture/A-platform-overview.svg" target="_blank" rel="noopener noreferrer">A</a> platform overview, <a href="{R}docs/architecture/B-inference-tenancy-release.svg" target="_blank" rel="noopener noreferrer">B</a> inference and tenancy, <a href="{R}docs/architecture/C-gpu-workload-recovery.svg" target="_blank" rel="noopener noreferrer">C</a> GPU workload recovery, <a href="{R}docs/architecture/D-usage-and-invoice-integrity.svg" target="_blank" rel="noopener noreferrer">D</a> usage and invoice integrity and <a href="{R}docs/architecture/E-gitops-delivery-and-cost-safety.svg" target="_blank" rel="noopener noreferrer">E</a> GitOps delivery and cost safety.
        In each figure here the parts that take no part in the section are faded, and the numbers are the steps of the animation, not the numbers printed on the original drawings.''',
]

# Section 1 overview
OV_P = [
 '''Drawing A places the platform in one AWS account.
        Tenants and GitHub are outside it.
        Inside, an EKS cluster holds a Gateway, an Operator with its custom resources, Kueue, a serving Engine, a training job, the Control API and Billing.
        Managed services and cost guards sit around the cluster.
        The platform defines six kinds of custom resources.''',
 '''The platform is built around vLLM and Kueue and does not replace them.
        The reference architecture lists a custom LLM serving Engine, a replacement for the Kubernetes scheduler, fractional-GPU virtualization of the Backend.AI kind and multi-cluster GPU federation as non-goals, because vLLM is the engine and this project is the control plane around it.
        It says that cutting these deliberately keeps the GPUaaS message sharp.''',
]
OV_STEPS = [
 'A Tenant request enters the Gateway.<br>The API key resolves to a Tenant against the hashed Secret, the Tenant\'s token bucket and the HoldCap prefill gate admit it and the shared vLLM Engine streams the answer back over SSE (drawing steps 1 to 4, <code>EKS·GPU</code>).<br>In the lab profile a Tenant reaches the Gateway by port-forward, drawn as a dashed line, because the platform has no load balancer.',
 'The Gateway writes one usage record per request to its ledger, priced from the <code>usage-prices</code> ConfigMap at the moment of writing.<br>The Control API pulls the records into its own database (drawing steps 5 and 6, <code>EKS·CPU</code>).',
 'The Control API serves totals to Billing over gRPC.<br>Billing rates the window and the invoice gate decides whether the invoice can be finalized (drawing steps 7 and 8, <code>LOCAL</code>).',
 'The Operator reconciles the Engine from its custom resource.<br>Kueue admits a training job whose ranks keep checkpoints on EFS (drawing steps 9 to 11, <code>EKS·GPU</code> for admission and checkpoints, no badge on the reconcile step).',
 'GitHub Actions builds an image and pushes it to ECR, and Argo CD pulls from the repository to sync the cluster, so that arrow points from Argo CD to the repository (drawing steps 12 and 13, <code>EKS·GPU</code> for the sync, no badge on the image publish).',
 'A Scheduler deadline scales the GPU node group down.<br>An EventBridge schedule runs a Lambda reaper over session leases (drawing step 14, <code>EKS·GPU</code>).',
]
OV_CAP = 'Drawing A as one figure. Frames carry the badge of the path that ran there. The CPU nodes are faded because no numbered path touches them.'
# Section 2 inference and tenancy
IN_P = [
 '''A request reaches the Gateway with an API key.
        The Gateway resolves the key to a Tenant, applies that Tenant\'s token bucket and in-flight cap and then serves the admitted request through one of two profiles.
        A shared Engine profile puts a HoldCap prefill gate in front of one vLLM process on one A10G.
        A multi-engine profile puts a routing policy in front of several Engines, each on its own A10G.''',
]
IN_STEPS = [
 'A request passes the API key lookup, the Tenant\'s token bucket and the per-Tenant in-flight cap (drawing steps 1 to 3).',
 'Shared Engine profile: HoldCap holds a Standard-tier request until no other Standard request on that Engine is in prefill (drawing step 4, <code>EKS·GPU</code>).',
 'Multi-engine profile: a routing policy picks one of several Engines, each on its own A10G (drawing step 5, <code>EKS·GPU</code>).',
 'Tenant boundary: every Tenant gets a Namespace, a default-deny NetworkPolicy, the Pod Security baseline standard, a ResourceQuota, an RBAC Role scoped to the Tenant and an admission policy (<code>EKS·CPU</code>).',
 'Gateway HA profile: three Gateway replicas share the Tenant buckets through one Redis instance (drawing step 6, <code>LOCAL</code>).',
 'Release through Git: a release commit reaches Argo CD, a canary split and an SLO gate, and the gate promotes it by commit or rejects it with a git revert (drawing steps 7 to 9, <code>LOCAL</code>).',
]
IN_CAP = 'Drawing B. The co-host lane is faded because its path is marked DESIGN and this article does not follow it.'
IN_DECISION1 = ('Two serving profiles instead of one', [
 ('Chosen', ['HoldCap on one shared Engine and a routing policy over several Engines, as alternatives per backend']),
 ('Why', ['HoldCap is designed to protect the Premium tail without an admission spacing tuned to the load', 'A routing policy chooses among the Engines that serve one model: <code>RoundRobin</code>, <code>LeastQueue</code> or <code>PrefixAffinity</code>']),
 ('Cost', ['HoldCap can raise Standard-tier latency and refuses a Standard request held longer than <code>maxHold</code>', 'A routing policy applies only when none of the deployments for the model is HoldCap']),
 ('Evidence', ['HoldCap on one g5.xlarge Spot A10G in EKS: Premium TTFT p99 was 0.280, 0.283 and 0.305 of Off\'s in three blocks, against a limit of 0.85', 'PrefixAffinity routing: verdict NOT MET, because in one block its TTFT p99 was not below both other arms']),
])
IN_P2 = [
 '''HoldCap was measured on one A10G, one Engine version, one model and one streaming load.
        Compared with the Off arm, which binds priority by tier, switching one <code>InferenceDeployment</code> from Off to HoldCap cut the Premium Tenant\'s TTFT p99 to <span class="em-hot hl-good">0.280, 0.283 and 0.305</span> of Off\'s in the three registered blocks (limit 0.85).
        The run recorded 0 refusals and 0 preemptions.
        <a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">The project record</a> calls this one observation, not a rate: 0 refusals and 0 preemptions are counts from this run only.
        The write-up is in <a href="../writing/shared-gpu-holdcap-admission.html">the HoldCap article</a>.''',
 '''Routing gave a mixed result.
        <code>PrefixAffinity</code> reached prefix-cache hit ratios of 0.819 to 0.831 against at most 0.554 in the other arms, and its TTFT p50 fell to about 80ms against 104.7 to 504.2ms.
        In the <code>shared-942</code> block its TTFT p99 was not below both other arms\', and one failed block decides the registered verdict.
        The verdict is <span class="em-hot hl-bad">NOT MET</span>, so the claim of a lower p99 without a hot backend is not made.''',
 '''The Tenant boundary is a bundle rendered from one template for each Tenant and committed to Git.
        <a href="{R}docs/superpowers/specs/2026-11-07-tenant-boundary-design.md" target="_blank" rel="noopener noreferrer">The design page</a> records the choice that a GitOps bundle is enough while Tenants are few and onboarding is a reviewed change, so a Tenant operator was not added.
        A tenant user may not write the fenced-nodes annotation on an <code>MLTrainingJob</code>, because the restart barrier trusts it as an operator\'s statement that a machine is off.
        An EKS run of this boundary is described in <a href="../writing/tenant-isolation-contract-eks.html">the isolation contract article</a>.''',
 '''Several Gateway replicas need shared bucket state for each Tenant to enforce one Tenant-wide limit.
        With a shared Redis store three replicas admitted 64 requests in each of three repetitions where per-Pod memory buckets admitted 192, against a one-bucket bound of 64.90.
        That run used a CPU stub on one kind node.
        The profile supports neither HoldCap nor <code>PrefixAffinity</code>: the Gateway answers 503 <code>single_gateway_required</code> for a HoldCap or <code>PrefixAffinity</code> backend, because that state lives in one Gateway process.
        The default profile therefore stays at one replica with <code>strategy: Recreate</code>, which avoids overlapping Gateway replicas during a rollout at the cost of a short period with no Gateway.''',
]
IN_P3 = [
 '''The serving capacity of one vLLM configuration on one A10G was measured separately, with vLLM v0.27.1, Qwen2.5-3B-Instruct, 512 tokens in and 128 out and prefix caching off, in two included sessions that are reported side by side.
        Both sessions sustained 8req/s in the pilot stage, and neither held that rate through the 150s saturation stage.
        The repository does not claim a maximum capacity of the A10G, and it makes no claim of high availability or zero downtime, because every warm restart window is an outage.''',
]

# Section 3 recovery
RC_P = [
 '''Drawing C starts from one fault signal and follows two lanes.
        The NodeHealth controller reads the DCGM exporter of each GPU node.
        With the opt-in flag <code>--gpu-fault-source=dcgm</code> it latches a qualifying Xid or double-bit ECC fault into <code>GPUHealthy=False</code> and a taint, and it reports a failed or absent scrape as <code>GPUSignal=False</code> rather than treating missing telemetry as health.
        In the run on a real A10G card, which the project record lists as kind on EC2, the Xid 79 and ECC double-bit arms each reacted in 5 of 5 repetitions and the controls stayed quiet in 5 of 5.
        The faults were values injected into the DCGM cache of that card, not hardware failures.''',
]
RC_STEPS = [
 'The DCGM exporter reports a fatal signal such as Xid 79 or a double-bit ECC count.<br>NodeHealth latches it (drawing step 1, marked <code>EKS·GPU</code> in the drawing, while the 5 of 5 reaction run used kind on EC2).',
 'NodeHealth taints the node, so Pods without a matching toleration are no longer scheduled there (drawing step 2).',
 'Serving lane: the controller is designed to start a new Engine on a healthy A10G before it displaces the serving Pods (drawing step 3, the whole serving lane is <code>DESIGN</code>).',
 'Once the new Engine is ready, the intended path sends traffic to it through the Engine Service and the Gateway (drawing step 4).',
 'Training lane: a rank fault retires the attempt.<br>A stop barrier waits until every rank has stopped (drawing steps 5 to 7, <code>EKS·GPU</code>).',
 'External fencing records that the machine is off.<br>Kueue re-admits the job and the new attempt resumes from the latest checkpoint on EFS (drawing steps 8 to 10).',
]
RC_CAP = 'Drawing C. The GPUSignal and taint-cleared nodes are faded: they belong to signal freshness and node recovery, not to the two recovery lanes.'
RC_P2 = [
 '''The training lane has the stronger evidence.
        A 2-rank NCCL job on three g5.xlarge Instances with EFS resumed from its checkpoint in all eight fault cases, and every run ended with the final parameters of the reference run within the reported tolerance.
        The recovery medians were <span class="em-hot">47.2s</span> for a rank kill, <span class="em-hot">37.7s</span> for a DCGM fault, <span class="em-hot">346.3s</span> with a spare node and <span class="em-hot">411.2s</span> when the job waited for a replacement node.
        The write-up is in <a href="../writing/eks-distributed-training-restart.html">the training restart article</a>.''',
 '''External fencing is a prerequisite for starting a new attempt safely.
        The restart barrier waits for an external record that a machine is off, and a Tenant identity may not write that record.''',
 '''Two alternatives for a faulty node were rejected.
        A cordon would make the whole node unschedulable for every new Pod, which is a larger act than a GPU fault calls for, so NodeHealth applies a GPU-fault <code>NoSchedule</code> taint that keeps off only the new Pods that do not tolerate it.
        An automatic drain was deferred because of its operational risk: the platform identifies the affected workloads and reports them, and it deactivates the Kueue Workloads of GPU Pods only behind the opt-in <code>--gpu-fault-evict-workloads</code> flag.''',
]
# Section 4 usage
US_P = [
 '''Drawing D follows request-level usage records through metering and invoice generation.
        The Gateway writes a record for each request of an identified Tenant, with a request outcome of <code>completed</code>, <code>cut_short</code>, <code>incomplete</code>, <code>refused</code> or <code>failed</code>, along with any token counts the Engine reported.
        With the opt-in spool on, a durable spool takes the record first, and a SQLite ledger holds it for export.
        The Control API pulls the export with a watermark and keeps its own copy in PostgreSQL.
        Billing reads that copy only over gRPC and rates one closed window at a time with versioned prices.''',
 '''The ledger is metering, not a billing record, and a record can still be lost.
        The invoice gate exists for that reason.
        Matching totals are necessary but not sufficient: an invoice is finalized only when the Control API vouches that its ledger is complete through the end of the window, because both sides of the comparison read the same ledger and a match alone cannot show it was whole.''',
]
US_STEPS = [
 'Usage record: the Gateway writes one record per request with its outcome and tokens, through a disk spool and into a SQLite ledger (drawing steps 1 and 2, <code>EKS·CPU</code>).',
 'The ledger is exported with a watermark.<br>The Control API pulls it, stores the records in PostgreSQL and keeps a cursor per source (drawing steps 3 and 4).',
 'The Control API serves totals over gRPC.<br>The billing job rates one closed window at a versioned price and writes invoice lines and an invoice (drawing steps 5 and 6, rating is <code>LOCAL</code>).',
 'The invoice gate checks in order: window closed, caught up to the watermark, engine counts present, billed equals metered and a fresh FX rate (drawing step 7, <code>LOCAL</code>).',
 'A failed check leaves the invoice OPEN, fails the run with a MISMATCH or leaves it reconciled but not final.<br>Only a reconciled invoice with every figure pinned becomes final, and a final invoice is immutable (drawing step 8).',
 'The design keeps three failure cases apart: a cut-short request keeps its outcome and engine count, a detected record loss is counted in <code>ledger_losses</code> and a replaced ledger opens an ingest gap (all <code>DESIGN</code>).',
]
US_CAP = 'Drawing D. The Trace link lane of the original is left out of this figure. The token_prices and fx_rates inputs are faded because the drawing draws no line from them to the rating job.'
US_DECISION = ('Where rating runs', [
 ('Chosen', ['A separate Billing service: Spring Batch with a gRPC reader of the Control API']),
 ('Why', ['The gRPC port already exists and its stream is paged by a keyset cursor', 'The Spring Batch job repository supplies restart from the last committed chunk, protection against rerunning a completed job instance and a record of every attempt', 'Money lives in its own database, which decouples Control API schema migrations from stored invoices']),
 ('Cost', ['A second service and a second PostgreSQL', 'A gRPC client to keep compatible with the Control API contract', 'Network overhead on every paged read over gRPC']),
 ('Rejected', ['A Go CronJob that exports a priced CSV', 'Spring Batch inside the Control API reading its own database', 'A <code>@Scheduled</code> method in the Control API']),
 ('Why rejected', ['The CronJob would hand-write restart, run records and rerun refusal, and a CSV is not a queryable invoice', 'The two Control API options put money into the database that holds keys and the ledger, and a rating step could draw on the database connection pool of a service on the control path']),
])
US_P2 = [
 '''The gate is deliberately strict about what it calls final.
        A line with no engine token count on a served request keeps the invoice OPEN, and an <code>engine_partial</code> line is priced as the lower bound it is.
        Once an invoice is final, database triggers reject changes to it and its lines.
        The design and the alternatives are in <a href="{R}docs/superpowers/specs/2026-12-12-billing-service-design.md" target="_blank" rel="noopener noreferrer">the billing design page</a>, and the services are described in the <a href="{R}services/billing/README.md" target="_blank" rel="noopener noreferrer">Billing</a> and <a href="{R}services/control-api/README.md" target="_blank" rel="noopener noreferrer">Control API</a> pages.''',
]

# Section 5 gitops
GO_P = [
 '''Drawing E treats Git as the source of truth and adds safeguards that limit how long a paid GPU runs.
        A merge to main builds and scans an image, and CI pushes it to ECR through a GitHub OIDC role, so the image workflow needs no long-lived AWS access key.
        CI then records the image digests in one commit on the <code>deploy</code> branch, and Argo CD deploys what that branch says.
        The repository is public, so Argo CD reads it anonymously and Argo CD needs no repository credential for read access.''',
 '''The cost side has two layers.
        A session script writes a lease, arms a TTL kill switch and sets a GPU deadline before any GPU work, and a residue census after the destroy decides whether the guards disarm.
        Independent stops in AWS back it up: an EventBridge schedule runs a Lambda reaper over expired leases, and a Scheduler deadline assumes an IAM role that scales the GPU group to zero.
        An AWS Budget alerts at 10, 80 and 100 percent of $30 a month, which is a notification and not enforcement.''',
]
GO_STEPS = [
 'A merge to main starts GitHub Actions.<br>The build and scan push an image to ECR through the GitHub OIDC push role (drawing steps 1 and 2, <code>EKS·GPU</code>).',
 'CI records the image digests as one commit on the <code>deploy</code> branch.<br>Argo CD syncs the cluster from that digest pin (drawing steps 3 and 4).',
 'Rollback is a git revert of the deployment commit.<br>Reverting commit B returns the digest to X, and Argo CD syncs it back (drawing step 5, <code>LOCAL</code>), and the revert does not roll back persistent state or database migrations.',
 'Before any GPU work the session writes a lease, arms a TTL kill switch and sets a GPU deadline (drawing step 7, <code>EKS·GPU</code>).',
 'After GPU work the cluster root is destroyed and a residue census queries every resource kind.<br>If all are empty the guards disarm, and if anything is unasked or found they stay armed (drawing steps 8 and 9).',
 'Independent stops sit in AWS apart from the session script.<br>A reaper handles expired leases and a Scheduler deadline scales the GPU group to zero (drawing step 10).',
]
GO_CAP = 'Drawing E. The Terraform roots are faded: they define the infrastructure rather than the application delivery path. The independent stops carry no badge in the drawing. Lease removal, destroy at TTL and AWS Budgets are faded because the drawing draws no line to or from them.'
GO_DECISION1 = ('No required reviewer on the apply environment', [
 ('Chosen', ['A branch policy of main only on the <code>infra-apply</code> environment, with no required reviewer']),
 ('Why', ['The nightly <code>destroy.yml</code> deploys to the same environment, and a reviewer would hold the unattended teardown while a GPU node bills by the hour', 'With one contributor a required reviewer cannot give an independent approval, so it would slow the apply without separating duties']),
 ('Rejected', ['A required reviewer on <code>infra-apply</code>']),
 ('Change when', ['A second contributor exists: add a separate <code>infra-destroy</code> environment with its own role, and put the reviewer back on <code>infra-apply</code>']),
])
GO_P2 = [
 '''The estimated idle cost of a cluster that stays up is $0.263 an hour before other charges: the EKS control plane at $0.100, a <code>t3.large</code> at $0.104 and a NAT gateway at $0.059.
        Those are the ap-northeast-2 prices the repository recorded on 2026-08-27.
        A nightly destroy at 03:00 Asia/Seoul attempts to remove what a session left behind, and its residue check fails the job on any surviving EC2 Instance, EBS volume, NAT gateway, unassociated address, load balancer or network interface.
        It does not look at ECR, CloudWatch or orphaned Terraform state.''',
 '''The GPU groups use Spot for two experiments and On-Demand for the third.
        A <code>g5.xlarge</code> costs $0.357 to $0.424 an hour on Spot against $1.237 On-Demand, and at these prices the same instance budget buys about three times the hours.
        The queuelab group stays On-Demand because it measures preemption: a Spot reclaim drains the node and shortens the window the held time is computed over, so a run could read better than it was.''',
]

# Wrap-up
WRAP = ('What the five drawings do not establish', [
 ('One configuration', ['The overview is a composite of separately tested paths, not one cluster run with every part together']),
 ('Designed only', ['Serving replacement on a healthy card, co-hosting two Engines and the three ledger failure cases carry the <code>DESIGN</code> badge', 'The independent stops of the cost guards carry no badge in the drawing']),
 ('Billing', ['Rating and the invoice gate ran on kind, not on EKS']),
 ('High availability', ['The default Gateway profile is one replica', 'HoldCap and <code>PrefixAffinity</code> do not run with several replicas', 'High availability of the Redis behind the shared bucket is not verified']),
 ('Measured results', ['The drawings show components and roles only', 'Every number in this article comes from a linked repository page and carries that page\'s limits']),
])

RES_CAPTION = 'Measured results cited in this article, each with its test setup and the repository page that holds its limits.'
RES_HEAD = ['Result', 'Test setup', 'Record']
RES_ROWS = [
 ('HoldCap cut the Premium TTFT p99 to <span class="em-hot hl-good">0.280, 0.283 and 0.305</span> of Off\'s', 'EKS, one g5.xlarge Spot A10G', '<a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">Project record</a>'),
 ('PrefixAffinity routing: verdict <span class="em-hot hl-bad">NOT MET</span>', 'Two A10Gs', '<a href="{R}docs/05_LLM_SERVING_GATEWAY.md" target="_blank" rel="noopener noreferrer">Serving Gateway</a>'),
 ('Shared Redis bucket admitted 64 requests where memory buckets admitted 192', 'kind, CPU stub', '<a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">Project record</a>'),
 ('Injected Xid 79 and ECC double-bit signals detected in <span class="em-hot hl-good">5 of 5</span> repetitions each', 'A real A10G card (kind on EC2)', '<a href="{R}docs/03_GPU_NODE_LIFECYCLE.md" target="_blank" rel="noopener noreferrer">GPU node lifecycle</a>'),
 ('Training resumed from the same checkpoint in <span class="em-hot hl-good">8 of 8</span> fault cases', 'EKS, three g5.xlarge with EFS', '<a href="{R}docs/19_PROJECT_RECORD.md" target="_blank" rel="noopener noreferrer">Project record</a>'),
 ('Highest stable pilot rate of 8req/s, and the 150s saturation stage <span class="em-hot hl-bad">did not hold</span>', 'EKS, one g5.xlarge Spot A10G', '<a href="{R}docs/17_SERVING_RELEASE_AND_CAPACITY.md" target="_blank" rel="noopener noreferrer">Serving release and capacity</a>'),
]
