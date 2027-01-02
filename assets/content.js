/* ============================================================
   Single source of truth for News, Projects, Writing & Notes.

   ► Add an entry to the relevant section below and it shows up on
     the Home page (capped at 5) and on that section's own index
     page (full list), kept in sync automatically.

   ► Tags are derived from each item's `tags` array (sorted by name).
     Adding a #keyword to an item auto-adds its filter button.

   Sorting: newest first (by `date`); ties broken by name (A→Z).
   ============================================================ */
(function () {
  "use strict";

  var BASE = window.CONTENT_BASE || ""; // "" on home, "../" on subpages

  /* Pages whose Korean and Japanese versions moved from `x.ko.html` to `ko/.../x.html`.
     tools/move-to-lang-folder.py adds to this list as it moves them. */
  var LANG_FOLDER = ["notes/mutex-deadlock", "notes/jit-compilation", "notes/admission-control", "notes/backpressure-flow-control", "notes/kueue-workload-lifecycle", "notes/apdex", "notes/arm", "notes/bin-lock", "notes/cache-stampede", "notes/preemption", "notes/cohort-borrowing", "notes/connection-pool", "notes/connection-pooler", "notes/fail-closed", "notes/fencing", "notes/gang-scheduling", "notes/grace-period", "notes/kv-cache", "notes/kv-offloading", "notes/kv-transfer", "notes/hybrid-model-state", "notes/sliding-window-attention", "notes/list-watch", "notes/load-test-harness", "notes/mutation-testing", "notes/percentile", "notes/percentile-average", "notes/percentile-calc", "notes/percentile-where", "notes/prefill-decode", "notes/batching", "notes/scheduler-token-budget", "notes/inference-scheduling-fairness", "notes/async-inference-scheduling", "notes/utilisation-and-queueing", "notes/model-rollout-revisions", "notes/autoscaling-signals", "notes/kv-load-recovery", "notes/cuda-graphs-and-kernel-compilation", "notes/collective-communication", "notes/prefix-cache", "notes/quorum", "notes/soft-delete", "notes/sse", "notes/stub", "notes/swap", "notes/taint-toleration", "notes/test-oracle", "notes/retry-backoff", "notes/timeout", "notes/transaction-pooling", "notes/ttl", "notes/trajectory", "notes/vpc-subnet", "notes/snapshot", "notes/quantization", "notes/terraform", "notes/slo", "notes/event-loop", "notes/device-plugin-dra", "notes/nat-dns", "notes/dto", "notes/speculative-decoding", "notes/fuzzing-seed", "notes/rest-grpc", "notes/kubernetes-workloads", "notes/polling-webhook-sse", "notes/regression-test", "notes/tokenizer", "notes/hash-checksum", "notes/ros2-control", "notes/can-canopen", "notes/lease-leader-election", "notes/warmup", "open-source/llm-d-batch-gateway-request-numbers", "open-source/model-serving-signals-sglang-priority-total", "open-source/vllm-gptq-moe-marlin-layout-copies", "projects/gpuaas-control-plane", "projects/iaas-backend", "writing/a-schedule-that-failed-in-silence", "writing/bugs-that-return-exit-code-zero", "writing/cold-cache-hid-the-boxes", "writing/eks-distributed-training-restart", "writing/every-guarantee-ends-at-a-writable-field", "writing/every-rejection-opened-a-new-connection", "writing/four-fixes-that-were-not-there", "writing/gpu-input-length-in-characters", "writing/gpu-node-readiness", "writing/gpu-quota-control-plane", "writing/gpuaas-platform-architecture", "writing/iaas-backend-performance", "writing/instance-ha-2-what-each-signal-can-say", "writing/instance-ha-4-no-fencing-no-recovery", "writing/instance-ha-5-quorum-does-not-cut-power", "writing/instance-ha-6-100-seconds-is-a-service-decision", "writing/it-deleted-the-tenant", "writing/monitoring-empty-is-not-zero", "writing/monitoring-one-shared-cache", "writing/monitoring-the-screen-i-said-not-to-fix", "writing/monitoring-three-races-in-one-cache", "writing/monitoring-two-gates-one-screen", "writing/paid-gpu-run-staged-checks", "writing/parallelism-made-the-tail-worse", "writing/recovery-host-must-have-the-device", "writing/refusal-paths-exercised-for-real", "writing/robotics-system-architecture", "writing/permit-bound-drive-commands", "writing/canopen-two-way-interop", "writing/self-heal-is-not-a-fixed-number", "writing/seven-of-eight-should-not-recover", "writing/shared-gpu-holdcap-admission", "writing/slow-screens-1-volume-list", "writing/slow-screens-2-instance-list", "writing/slow-screens-3-role-lookup", "writing/slow-screens-4-client-per-loop", "writing/slow-screens-6-polling-pileup", "writing/slow-screens-7-nothing-to-fix", "writing/slow-screens-8-load-test-harness", "writing/snapshot-history-outlives-schedule", "writing/snapshot-history-result-model", "writing/snapshot-root-volume-identity", "writing/snapshot-scheduler-observability", "writing/tenant-isolation-contract-eks", "writing/gpu-utilisation-hid-the-queue", "writing/the-40-gib-that-did-not-move", "writing/the-dependency-only-the-tests-installed", "writing/the-hard-part-of-ha-was-not-recovery", "writing/the-history-tab-that-had-a-hole", "writing/the-ladder-that-could-not-be-climbed", "writing/the-only-control-that-caught-something", "writing/three-documents-on-a-false-premise", "writing/triton-vs-vllm-a10g-rollback", "writing/weighted-release-failing-candidate", "writing/wrong-model-after-ready", "writing/twenty-three-runs-one-condition", "writing/two-lines-that-asked-nothing", "writing/validation-failed-is-not-invalid", "writing/what-recovery-leaves-behind"];

  /* Which pages exist in Korean and Japanese, keyed by the English address from the site root.
     The digits are Korean then Japanese: 0 none, 1 under ko/ or ja/, 2 as x.ko.html or x.ja.html.
     tools/localize-links.py writes this line, and its check fails when the line is out of date. */
  /* editions:begin */ var EDITIONS = {"index.html":"11","news/index.html":"11","notes/admission-control.html":"11","notes/admission-webhook.html":"11","notes/apdex.html":"11","notes/api-gateway.html":"11","notes/arm.html":"11","notes/async-inference-scheduling.html":"11","notes/autoscaling-signals.html":"11","notes/backpressure-flow-control.html":"11","notes/batching.html":"11","notes/bin-lock.html":"11","notes/cache-stampede.html":"11","notes/can-canopen.html":"11","notes/cohort-borrowing.html":"11","notes/collective-communication.html":"11","notes/connection-pool.html":"11","notes/connection-pooler.html":"11","notes/controller-reconcile.html":"11","notes/cuda-graphs-and-kernel-compilation.html":"11","notes/custom-resource.html":"11","notes/device-plugin-dra.html":"11","notes/dto.html":"11","notes/event-loop.html":"11","notes/fail-closed.html":"11","notes/fencing.html":"11","notes/finalizer.html":"11","notes/fuzzing-seed.html":"11","notes/gang-scheduling.html":"11","notes/gitops.html":"11","notes/gpu-faults.html":"11","notes/gpu-in-kubernetes.html":"11","notes/gpu-sharing.html":"11","notes/grace-period.html":"11","notes/hash-checksum.html":"11","notes/heartbeat-health-check.html":"11","notes/hybrid-model-state.html":"11","notes/idempotency.html":"11","notes/index.html":"11","notes/inference-routing.html":"11","notes/inference-scheduling-fairness.html":"11","notes/jit-compilation.html":"11","notes/kubelet-runtime.html":"11","notes/kubernetes-scheduling.html":"11","notes/kubernetes-workloads.html":"11","notes/kueue-workload-lifecycle.html":"11","notes/kv-cache.html":"11","notes/kv-load-recovery.html":"11","notes/kv-offloading.html":"11","notes/kv-transfer.html":"11","notes/labels-annotations.html":"11","notes/lease-leader-election.html":"11","notes/list-watch.html":"11","notes/llm-serving-basics.html":"11","notes/load-test-harness.html":"11","notes/lora-and-parallelism.html":"11","notes/model-rollout-revisions.html":"11","notes/multi-tenancy.html":"11","notes/mutation-testing.html":"11","notes/mutex-deadlock.html":"11","notes/nat-dns.html":"11","notes/open-closed-loop.html":"11","notes/openstack-services.html":"11","notes/percentile-average.html":"11","notes/percentile-calc.html":"11","notes/percentile-where.html":"11","notes/percentile.html":"11","notes/pod-node-namespace.html":"11","notes/polling-webhook-sse.html":"11","notes/preemption.html":"11","notes/prefill-decode.html":"11","notes/prefix-cache.html":"11","notes/quantization.html":"11","notes/quorum.html":"11","notes/race-condition.html":"11","notes/rbac-networkpolicy.html":"11","notes/regression-test.html":"11","notes/rest-grpc.html":"11","notes/retry-backoff.html":"11","notes/ros2-control.html":"11","notes/scheduler-token-budget.html":"11","notes/serve-stale.html":"11","notes/sliding-window-attention.html":"11","notes/slo.html":"11","notes/snapshot.html":"11","notes/soft-delete.html":"11","notes/speculative-decoding.html":"11","notes/split-brain.html":"11","notes/spot-instance.html":"11","notes/sse.html":"11","notes/streaming-responses.html":"11","notes/stub.html":"11","notes/swap.html":"11","notes/taint-toleration.html":"11","notes/terraform.html":"11","notes/test-clusters.html":"11","notes/test-oracle.html":"11","notes/thread-pool.html":"11","notes/time-series-metrics.html":"11","notes/timeout.html":"11","notes/tokenizer.html":"11","notes/training-checkpoint.html":"11","notes/trajectory.html":"11","notes/transaction-pooling.html":"11","notes/ttft-throughput.html":"11","notes/ttl.html":"11","notes/unix-signals.html":"11","notes/utilisation-and-queueing.html":"11","notes/vpc-subnet.html":"11","notes/warmup.html":"11","open-source/aibrix-failed-metric-scale-down-replay.html":"11","open-source/aibrix-metric-failure-hold-kind-replay.html":"11","open-source/dra-gpu-stale-checkpoint-no-repro-a10g.html":"11","open-source/dynamo-lws-rank-expansion-review.html":"11","open-source/dynamo-planner-heartbeat-idle-scale-down.html":"11","open-source/dynamo-ray-leader-sh-c-executor-flag.html":"11","open-source/dynamo-silent-probe-deadline.html":"11","open-source/index.html":"11","open-source/inference-perf-collector-sentinel-wait.html":"11","open-source/inference-perf-sglang-tpot-metric-name.html":"11","open-source/inference-perf-timer-early-wake.html":"11","open-source/inference-perf-wait-one-timer.html":"11","open-source/inference-perf-worker-death-counters.html":"11","open-source/inference-perf-worker-exit-wait-log.html":"11","open-source/inference-sim-exit-non-zero.html":"11","open-source/inference-sim-started-requests-only.html":"11","open-source/jobset-elastic-coordinator-scale-down.html":"11","open-source/kserve-named-storage-container-review.html":"11","open-source/kubernetes-basic-podgroup-gated-sibling.html":"11","open-source/kubernetes-swap-limit-decrease-two-outcomes.html":"11","open-source/kueue-cohort-requeue-cycle-tests.html":"11","open-source/kueue-elastic-partial-scaleup-suspended-job.html":"11","open-source/kueue-inactive-clusterqueue-reclaim.html":"11","open-source/kueue-non-tas-node-failure-readmission.html":"11","open-source/kueue-rayjob-partial-readmission-tests.html":"11","open-source/kueue-reactivated-slice-scale-up-order.html":"11","open-source/kwok-cumulative-usage-per-resource.html":"11","open-source/lerobot-compile-warmup-unbounded-retry.html":"11","open-source/llm-d-batch-gateway-request-numbers.html":"11","open-source/llm-d-router-api-routing-open-points.html":"11","open-source/llm-d-router-burst-pilot-inconclusive.html":"11","open-source/llm-d-router-capacity-scorer-trace-recalc.html":"11","open-source/llm-d-router-empty-extra-args-null.html":"11","open-source/llm-d-router-extra-args-split.html":"11","open-source/llm-d-router-flow-control-release-reject-repro.html":"11","open-source/llm-d-router-kv-tier-issue-covered.html":"11","open-source/llm-d-router-no-usage-prompt-charge-cases.html":"11","open-source/llm-d-router-nonblocking-stdout-logs.html":"11","open-source/llm-d-router-passthrough-streaming.html":"11","open-source/llm-d-router-prefill-cached-tokens.html":"11","open-source/llm-d-router-prefix-cache-block-size-check.html":"11","open-source/llm-d-router-pull-mode-kv-events.html":"11","open-source/llm-d-router-push-mode-kv-event-gaps.html":"11","open-source/llm-d-router-saturation-429.html":"11","open-source/llm-d-router-shared-session-table.html":"11","open-source/llm-d-router-sieve-eviction.html":"11","open-source/llm-d-router-subset-saturation-scopes.html":"11","open-source/lmcache-gdn-boundary-block-race-a10g.html":"11","open-source/lws-rollback-reuses-revision.html":"11","open-source/model-serving-signals-sglang-priority-total.html":"11","open-source/model-serving-signals-vllm-tpot-note.html":"11","open-source/mooncake-tcp-burst-admission-limits.html":"11","open-source/node-readiness-bootstrap-annotation-retry.html":"11","open-source/node-readiness-controller-silent-taint-failure-events.html":"11","open-source/pytorch-grouped-mm-cudagraph-group-count.html":"11","open-source/ros2-canopen-robot-system-init-checks.html":"11","open-source/ros2-canopen-uninitialised-controlword-repro.html":"11","open-source/ros2-cartesian-trajectory-any-joint-order.html":"11","open-source/ros2-control-flaky-spawner-test-ci-count.html":"11","open-source/ros2-control-int64-handles.html":"11","open-source/scheduler-plugins-podgroup-namespace.html":"11","open-source/sglang-bootstrap-room-binding-review.html":"11","open-source/sglang-bootstrap-room-commit-repro.html":"11","open-source/sglang-lpm-gate-vectorize.html":"11","open-source/sglang-mamba2-precompile-a10g.html":"11","open-source/sglang-mamba2-serving-compile-repro.html":"11","open-source/vllm-adaptive-prefill-a10g-stall.html":"11","open-source/vllm-empty-sequence-chunk-index-a10g.html":"11","open-source/vllm-encoder-deferral-cpu-async-hold.html":"11","open-source/vllm-gptq-moe-marlin-layout-copies.html":"11","open-source/vllm-hf3fs-failed-load-tests.html":"11","open-source/vllm-hf3fs-load-failure-review-fixes.html":"11","open-source/vllm-hf3fs-preempted-save-fence.html":"11","open-source/vllm-kv-load-failure-fuzzing.html":"11","open-source/vllm-long-prefill-threshold-inflight-limit.html":"11","open-source/vllm-mamba-admission-three-live-states.html":"11","open-source/vllm-nixl-pull-get-zcopy-a10g.html":"11","open-source/vllm-nixl-queued-heartbeat-test.html":"11","open-source/vllm-offload-rswa-stale-ids-fence.html":"11","open-source/vllm-offload-swa-reset-block-ids.html":"11","open-source/vllm-offload-window-extra-keys-alignment.html":"11","open-source/vllm-one-token-prompt-spec-decode-repro.html":"11","open-source/vllm-priority-eviction-decode-stalls.html":"11","open-source/vllm-priority-prefill-hold-budget-boundary.html":"11","open-source/vllm-render-size-only-generate-ttft.html":"11","open-source/vllm-srpf-a10g-threshold-sweep.html":"11","open-source/vllm-swa-admission-cap-test-port.html":"11","open-source/vllm-swa-backoff-reverse-pull-cap.html":"11","open-source/vllm-top-p-underflow-three-states.html":"11","open-source/volcano-subgroup-policy-without-match-labels.html":"11","projects/gpuaas-control-plane.html":"11","projects/iaas-backend.html":"11","projects/index.html":"11","projects/robotics.html":"11","writing/a-schedule-that-failed-in-silence.html":"11","writing/bugs-that-return-exit-code-zero.html":"11","writing/canopen-two-way-interop.html":"11","writing/cold-cache-hid-the-boxes.html":"11","writing/eks-distributed-training-restart.html":"11","writing/every-guarantee-ends-at-a-writable-field.html":"11","writing/every-rejection-opened-a-new-connection.html":"11","writing/four-fixes-that-were-not-there.html":"11","writing/gpu-input-length-in-characters.html":"11","writing/gpu-node-readiness.html":"11","writing/gpu-quota-control-plane.html":"11","writing/gpu-utilisation-hid-the-queue.html":"11","writing/gpuaas-platform-architecture.html":"11","writing/iaas-backend-performance.html":"11","writing/index.html":"11","writing/instance-ha-2-what-each-signal-can-say.html":"11","writing/instance-ha-4-no-fencing-no-recovery.html":"11","writing/instance-ha-5-quorum-does-not-cut-power.html":"11","writing/instance-ha-6-100-seconds-is-a-service-decision.html":"11","writing/it-deleted-the-tenant.html":"11","writing/monitoring-empty-is-not-zero.html":"11","writing/monitoring-one-shared-cache.html":"11","writing/monitoring-the-screen-i-said-not-to-fix.html":"11","writing/monitoring-three-races-in-one-cache.html":"11","writing/monitoring-two-gates-one-screen.html":"11","writing/paid-gpu-run-staged-checks.html":"11","writing/parallelism-made-the-tail-worse.html":"11","writing/permit-bound-drive-commands.html":"11","writing/recovery-host-must-have-the-device.html":"11","writing/refusal-paths-exercised-for-real.html":"11","writing/robotics-system-architecture.html":"11","writing/self-heal-is-not-a-fixed-number.html":"11","writing/seven-of-eight-should-not-recover.html":"11","writing/shared-gpu-holdcap-admission.html":"11","writing/slow-screens-1-volume-list.html":"11","writing/slow-screens-2-instance-list.html":"11","writing/slow-screens-3-role-lookup.html":"11","writing/slow-screens-4-client-per-loop.html":"11","writing/slow-screens-6-polling-pileup.html":"11","writing/slow-screens-7-nothing-to-fix.html":"11","writing/slow-screens-8-load-test-harness.html":"11","writing/snapshot-history-outlives-schedule.html":"11","writing/snapshot-history-result-model.html":"11","writing/snapshot-root-volume-identity.html":"11","writing/snapshot-scheduler-observability.html":"11","writing/tenant-isolation-contract-eks.html":"11","writing/the-40-gib-that-did-not-move.html":"11","writing/the-dependency-only-the-tests-installed.html":"11","writing/the-hard-part-of-ha-was-not-recovery.html":"11","writing/the-history-tab-that-had-a-hole.html":"11","writing/the-ladder-that-could-not-be-climbed.html":"11","writing/the-only-control-that-caught-something.html":"11","writing/three-documents-on-a-false-premise.html":"11","writing/triton-vs-vllm-a10g-rollback.html":"11","writing/twenty-three-runs-one-condition.html":"11","writing/two-lines-that-asked-nothing.html":"11","writing/validation-failed-is-not-invalid.html":"11","writing/volume-list-stalled-every-minute.html":"11","writing/weighted-release-failing-candidate.html":"11","writing/what-recovery-leaves-behind.html":"11","writing/wrong-model-after-ready.html":"11"}; /* editions:end */

  /* The address a reader in the current language should open for `url`, an address from the site root.
     A reader on a Korean page stays on Korean pages (user request, 2026-12-23).
     Without a Korean edition the English address stays, and lang.js translates it there. */
  function loc(url) {
    if (!url || /^(?:[a-z]+:|#|\/)/.test(url) || (LANG !== "ko" && LANG !== "ja")) return url;
    var m = /^([^?#]*)(.*)$/.exec(url), path = m[1], rest = m[2];
    if (/\/$/.test(path) || path === "") path += "index.html";
    var code = EDITIONS[path];
    var style = code ? code.charAt(LANG === "ko" ? 0 : 1) : "0";
    if (style === "1") return LANG + "/" + path + rest;
    if (style === "2") return path.replace(/\.html$/, "." + LANG + ".html") + rest;
    return url;
  }

  // The address of `path` (no extension, from the site root) in `lang`.
  function langPage(path, lang) {
    if (lang !== "ko" && lang !== "ja") return path + ".html";
    if (LANG_FOLDER.indexOf(path) >= 0) return lang + "/" + path + ".html";
    return path + "." + lang + ".html";
  }

  /* 카드의 언어. `i18n.js` 가 먼저 실려서 이번 로드의 언어를 정해 둔다(없으면 영어).
     ⚠️ 카드 제목에는 `notranslate` 가 붙어 있다 — 고유명사가 뭉개지지 말라고 붙인 것인데,
     그 탓에 **한국어 독자에게 제목만 영어로 남아 있었다.** 위젯으로는 고칠 수 없고
     항목마다 `title_ko`·`desc_ja` 를 두어야 고쳐진다. */
  var LANG = (window.I18N && window.I18N.lang) || null;

  function tr(key, fallback) {
    var v = window.I18N ? window.I18N.t(key, LANG) : null;
    return v === null || v === undefined ? fallback : v;
  }

  /* 항목의 필드를 언어에 맞게 고른다. 번역이 없으면 영어가 남는다 — 카드가 비는 것보다 낫다. */
  function f(it, field) {
    return window.I18N ? window.I18N.pick(it, field, LANG) : (it[field] || "");
  }

  /* Chip words stay in English in every language (user request, 2026-11-28).
     Each word starts with a capital letter, as in "Company Work" (user request, 2026-12-07).
     Only the text around them is translated. */

  /* 날짜는 항목에 적지 않고 **만든다.** `dateLabel` 을 언어마다 손으로 적으면 20개가 넘고
     그중 하나만 안 고쳐진 날이 반드시 온다. `date` 는 이미 `2026-09` 또는 `2026-09-05` 형식이다. */
  var MONTH_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* monthOnly: Writing and Notes cards show year and month only, so a day-dated item reads like the rest. */
  function dateLabel(it, monthOnly, noYear) {
    var parts = String(it.date || "").split("-");
    var y = +parts[0], m = +parts[1], d = parts.length > 2 && !monthOnly ? +parts[2] : 0;
    /* Under a year heading the year is not repeated in each date (user decision, 2026-12-11). */
    if (noYear && y && m && d) {
      var m2 = (m < 10 ? "0" : "") + m, d2 = (d < 10 ? "0" : "") + d;
      if (LANG === "ko") return m2 + "월 " + d2 + "일";
      if (LANG === "ja") return m2 + "月 " + d2 + "日";
      return MONTH_EN[m - 1] + " " + d;
    }
    if (monthOnly && y && m && LANG !== "ko" && LANG !== "ja") return MONTH_EN[m - 1] + " " + y;
    if (!y || !m) return it.dateLabel || "";
    /* Korean and Japanese dates pad the month and day to two digits, as in 02월 03일.
       Japanese dates keep a space after each unit like Korean, as in 2026年 02月 03日 (user decision, 2026-12-10). */
    var mm = (m < 10 ? "0" : "") + m, dd = (d < 10 ? "0" : "") + d;
    if (LANG === "ko") return d ? y + "년 " + mm + "월 " + dd + "일" : y + "년 " + mm + "월";
    if (LANG === "ja") return d ? y + "年 " + mm + "月 " + dd + "日" : y + "年 " + mm + "月";
    return it.dateLabel || (MONTH_EN[m - 1] + (d ? " " + d + "," : "") + " " + y);
  }

  /* 용어 노트의 절 목록. **손으로 고치지 않는다** —
     `python3 tools/build-notes-nav.py` 가 파일에서 구워 넣고,
     `--check` 가 어긋남을 잡는다. */
  var NOTES_NAV = {
    "admission-control": {ko:{t:"Admission Control",s:[["자리","개요",0],["decisions","요청 수락과 보류 및 거절",0],["where","두 단계의 Admission Control",0],["metric","성공 요청만 집계한 지연 시간",0],["세기","거절 0건 Report의 신뢰성",0],["약속","Admission Control의 보호 범위",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Admission Control",s:[["자리","Overview",0],["decisions","Request acceptance and holding and rejection",0],["where","Two-stage admission control",0],["metric","Latency of successful requests only",0],["세기","Reliability of zero-rejection reports",0],["약속","Protection scope of admission control",0],["used","Where it is used",0]]}, ja:{t:"Admission Control",s:[["자리","概要",0],["decisions","Request の受け入れと保留および拒否",0],["where","二段階の Admission Control",0],["metric","成功した Request のみの遅延時間",0],["세기","拒否 0 件の Report の信頼性",0],["약속","Admission Control の保護範囲",0],["used","この概念が使われた記事",0]]}},
    "admission-webhook": {ko:{t:"Admission Webhook",s:[["overview","개요",0],["path","API Server의 쓰기 요청 처리",0],["kinds","Mutating Webhook과 Validating Webhook",0],["failure","Webhook 호출 실패 처리",0],["misconception","흔한 오해",0]]}, en:{t:"Admission Webhook",s:[["overview","Overview",0],["path","API server write request processing",0],["kinds","Mutating and validating webhooks",0],["failure","Webhook call failure handling",0],["misconception","Common misconceptions",0]]}, ja:{t:"Admission Webhook",s:[["overview","概要",0],["path","API Server の書き込み Request 処理",0],["kinds","Mutating Webhook と Validating Webhook",0],["failure","Webhook 呼び出し失敗時の処理",0],["misconception","よくある誤解",0]]}},
    "apdex": {ko:{t:"Apdex",s:[["계산","개요",0],["읽는법","Apdex 점수의 의미",0],["함정","기준 시간 T와 Apdex 비교",0]]}, en:{t:"Apdex",s:[["계산","Overview",0],["읽는법","Interpretation of the Apdex score",0],["함정","Threshold T and Apdex comparison",0]]}, ja:{t:"Apdex",s:[["계산","概要",0],["읽는법","Apdex の点数の意味",0],["함정","基準時間 T と Apdex の比較",0]]}},
    "api-gateway": {ko:{t:"API Gateway, 429, 503",s:[["overview","개요",0],["jobs","Gateway의 주요 기능",0],["codes","HTTP 429와 503의 차이",0],["llm","LLM Gateway의 추가 기능",0],["misconception","흔한 오해",0]]}, en:{t:"API Gateway, 429 and 503",s:[["overview","Overview",0],["jobs","Core gateway functions",0],["codes","Difference between HTTP 429 and 503",0],["llm","Additional LLM gateway functions",0],["misconception","Common misconceptions",0]]}, ja:{t:"API Gateway、429、503",s:[["overview","概要",0],["jobs","Gateway の主な機能",0],["codes","HTTP 429 と 503 の違い",0],["llm","LLM Gateway の追加機能",0],["misconception","よくある誤解",0]]}},
    "arm": {ko:{t:"Arm",s:[["어원","개요",0],["단일변수","Arm 간 변경 변수 1개",0],["패치","Arm 간 Code 차이의 Patch 관리",0]]}, en:{t:"Arm",s:[["어원","Overview",0],["단일변수","One changed variable between arms",0],["패치","Patch management of code differences",0]]}, ja:{t:"Arm",s:[["어원","概要",0],["단일변수","Arm 間の変更変数 1 個",0],["패치","Arm 間の Code 差分の Patch 管理",0]]}},
    "async-inference-scheduling": {ko:{t:"Async Scheduling",s:[["overview","개요",0],["loops","Sync Loop와 Async Loop",0],["placeholders","Scheduler에 반영되지 않은 Token",0],["held","자원 해제 지연과 재사용 조건",0],["tests","Sync Test의 Async Bug 검출 한계",0],["misconception","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Async Scheduling",s:[["overview","Overview",0],["loops","Sync and async loops",0],["placeholders","Tokens not yet visible to the scheduler",0],["held","Delayed resource release and reuse conditions",0],["tests","Sync test limitations for async bugs",0],["misconception","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"Async Scheduling",s:[["overview","概要",0],["loops","Sync LoopとAsync Loop",0],["placeholders","Scheduler に未反映の Token",0],["held","Resource 解放の遅延と再利用条件",0],["tests","Sync Test の Async Bug 検出限界",0],["misconception","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "autoscaling-signals": {ko:{t:"Replica Autoscaling과 끊긴 Metric",s:[["overview","개요",0],["loop","Autoscaling 제어 Loop",0],["sources","여러 Metric Source",0],["missing","Metric Source 장애",0],["cooldown","안정화와 Cooldown",0],["idle","처리 중인 요청의 Metric 누락",0],["removal","Scale-down 시 Pod 종료",0],["misconceptions","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Replica Autoscaling and Missing Metrics",s:[["overview","Overview",0],["loop","Autoscaling control loop",0],["sources","Several metric sources",0],["missing","Metric source failures",0],["cooldown","Stabilization and cooldown",0],["idle","Missing metrics for active requests",0],["removal","Pod termination during scale-down",0],["misconceptions","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"Replica Autoscaling と途切れた Metric",s:[["overview","概要",0],["loop","Autoscaling の制御 Loop",0],["sources","複数の Metric Source",0],["missing","Metric Source の障害",0],["cooldown","安定化と Cooldown",0],["idle","処理中の Request の Metric 欠落",0],["removal","Scale-down 時の Pod 終了",0],["misconceptions","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "backpressure-flow-control": {ko:{t:"포화, Flow Control, Backpressure",s:[["overview","개요",0],["saturation","포화 감지 기준",0],["choices","Pool 포화 시 요청 처리 방식",0],["flow-control","Flow Control",0],["backpressure","Backpressure",0],["misconceptions","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Saturation, Flow Control and Backpressure",s:[["overview","Overview",0],["saturation","Saturation detection criteria",0],["choices","Request handling under pool saturation",0],["flow-control","Flow control",0],["backpressure","Backpressure",0],["misconceptions","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"飽和、Flow Control、Backpressure",s:[["overview","概要",0],["saturation","飽和の検出基準",0],["choices","Pool 飽和時の Request 処理方式",0],["flow-control","Flow Control",0],["backpressure","Backpressure",0],["misconceptions","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "batching": {ko:{t:"Batch와 Continuous Batching",s:[["overview","개요",0],["problem","Batch의 효율 향상 원리",0],["static","Static Batch",0],["continuous","Continuous Batch",0],["limits","Batch 크기의 제약과 성능",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Batch and Continuous Batching",s:[["overview","Overview",0],["problem","Efficiency gains from batching",0],["static","Static batch",0],["continuous","Continuous batch",0],["limits","Batch size constraints and performance",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"BatchとContinuous Batching",s:[["overview","概要",0],["problem","Batch による効率向上の原理",0],["static","Static Batch",0],["continuous","Continuous Batch",0],["limits","Batch Size の制約と性能",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "bin-lock": {ko:{t:"Bin Lock",s:[["무엇","개요",0],["외부-조회","computeIfAbsent 안의 외부 API 호출",0],["밖으로","Lock 외부에서의 조회",0]]}, en:{t:"Bin Lock",s:[["무엇","Overview",0],["시간","External API calls inside computeIfAbsent",0],["고치기","External lookups outside the lock",0]]}, ja:{t:"Bin Lock",s:[["무엇","概要",0],["시간","computeIfAbsent 内の外部 API 呼び出し",0],["고치기","Lock 外での外部参照",0]]}},
    "cache-stampede": {ko:{t:"Cache Stampede",s:[["무엇","개요",0],["없음","빈 조회 결과의 Cache 누락",0],["막기","Load 결과 공유와 빈 결과의 Cache",0]]}, en:{t:"Cache Stampede",s:[["무엇","Overview",0],["없음","Missing cache entries for empty results",0],["막기","Shared load results and cached empty results",0]]}, ja:{t:"Cache Stampede",s:[["무엇","概要",0],["없음","空の検索結果の Cache 漏れ",0],["막기","Load 結果の共有と空の結果の Cache",0]]}},
    "can-canopen": {ko:{t:"CAN과 CANopen",s:[["overview","개요",0],["can","CAN의 Message",0],["canopen","CANopen의 장치 제어 기능",0],["vcan","Linux의 Virtual CAN",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"CAN and CANopen",s:[["overview","Overview",0],["can","Messages on CAN",0],["canopen","CANopen device control functions",0],["vcan","Virtual CAN on Linux",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"CAN と CANopen",s:[["overview","概要",0],["can","CAN の Message",0],["canopen","CANopen の装置制御機能",0],["vcan","Linux の Virtual CAN",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "cohort-borrowing": {ko:{t:"Cohort Borrowing과 Reclaim",s:[["무엇","개요",0],["장치","Quota 반환과 GPU 자원 반환의 차이",0],["오해","Quota 반환 후 Service 복구",0]]}, en:{t:"Cohort Borrowing and Reclaim",s:[["무엇","Overview",0],["장치","Quota reclaim versus GPU resource release",0],["오해","Service recovery after quota reclaim",0]]}, ja:{t:"Cohort BorrowingとReclaim",s:[["무엇","概要",0],["장치","Quota 返却と GPU Resource 解放の違い",0],["오해","Quota 返却後の Service 復旧",0]]}},
    "collective-communication": {ko:{t:"Multi-GPU Job의 Rank와 Collective와 Rendezvous",s:[["overview","개요",0],["ranks","Rank와 World Size",0],["rendezvous","Rendezvous",0],["collectives","Collective 연산",0],["failure","Rank 실패",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Ranks, Collectives and Rendezvous in Multi-GPU Jobs",s:[["overview","Overview",0],["ranks","Ranks and world size",0],["rendezvous","Rendezvous",0],["collectives","Collective operations",0],["failure","Rank failure",0],["used","Where it is used",0]]}, ja:{t:"Multi-GPU Job の Rank と Collective と Rendezvous",s:[["overview","概要",0],["ranks","Rank と World Size",0],["rendezvous","Rendezvous",0],["collectives","Collective 演算",0],["failure","Rank の失敗",0],["used","この概念が使われた記事",0]]}},
    "connection-pool": {ko:{t:"Connection Pool",s:[["왜","개요",0],["상한","Blocking JDBC의 동시성 상한",0],["불변식","App 전체 Connection Pool 크기 제한",0]]}, en:{t:"Connection Pool",s:[["왜","Overview",0],["상한","Concurrency limit on blocking JDBC",0],["불변식","Aggregate application connection pool limit",0]]}, ja:{t:"Connection Pool",s:[["왜","概要",0],["상한","Blocking JDBC の同時実行上限",0],["불변식","全AppのConnection Pool Size上限",0]]}},
    "connection-pooler": {ko:{t:"Connection Pooler",s:[["왜","개요",0],["구별","Connection Pool과의 차이",0],["한계","Transaction Pooling의 한계",0]]}, en:{t:"Connection Pooler",s:[["왜","Overview",0],["구별","Difference from a connection pool",0],["한계","Transaction pooling limitations",0]]}, ja:{t:"Connection Pooler",s:[["왜","概要",0],["구별","Connection Pool との違い",0],["한계","Transaction Pooling の限界",0]]}},
    "controller-reconcile": {ko:{t:"Controller와 Reconcile",s:[["무엇","개요",0],["루프","Reconcile 처리 순서",0],["소유","Owner Reference와 Revision",0],["멱등","Reconcile의 멱등성",0],["오해","Watch Event와 Reconcile의 관계",0]]}, en:{t:"Controller and Reconcile",s:[["무엇","Overview",0],["루프","Reconcile processing sequence",0],["소유","Owner references and revisions",0],["멱등","Idempotence of a reconcile pass",0],["오해","Relationship between watch events and reconcile",0]]}, ja:{t:"Controller と Reconcile",s:[["무엇","概要",0],["루프","Reconcile の処理手順",0],["소유","Owner Reference と Revision",0],["멱등","Reconcile の冪等性",0],["오해","Watch Event と Reconcile の関係",0]]}},
    "cuda-graphs-and-kernel-compilation": {ko:{t:"CUDA Graph와 Kernel Compile과 Autotuning",s:[["overview","개요",0],["launch","Kernel Launch Overhead",0],["graphs","CUDA Graph",0],["jit","Kernel 최초 실행 시 Compile",0],["startup","Compile이 시작 시간과 초기 부하에 미치는 영향",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"CUDA Graphs, Kernel Compilation and Autotuning",s:[["overview","Overview",0],["launch","Kernel launch overhead",0],["graphs","CUDA graphs",0],["jit","Kernel compilation on first execution",0],["startup","Compilation impact on startup and initial load",0],["used","Where it is used",0]]}, ja:{t:"CUDA Graph と Kernel の Compile と Autotuning",s:[["overview","概要",0],["launch","Kernel Launch の Overhead",0],["graphs","CUDA Graph",0],["jit","Kernel の初回実行時の Compile",0],["startup","Compile による起動時間と初期負荷への影響",0],["used","この概念が使われた記事",0]]}},
    "custom-resource": {ko:{t:"Custom Resource와 Operator",s:[["overview","개요",0],["crd","CRD를 통한 API 종류 등록",0],["spec-status","spec과 status",0],["operator","Operator의 Custom Resource 관리",0],["misconception","흔한 오해",0]]}, en:{t:"Custom Resources and Operators",s:[["overview","Overview",0],["crd","API kind registration through CRDs",0],["spec-status","Spec and status",0],["operator","Custom resource management by operators",0],["misconception","Common misconceptions",0]]}, ja:{t:"Custom ResourceとOperator",s:[["overview","概要",0],["crd","CRD による API 種別の登録",0],["spec-status","spec と status",0],["operator","Operator による Custom Resource 管理",0],["misconception","よくある誤解",0]]}},
    "device-plugin-dra": {ko:{t:"Device Plugin과 DRA",s:[["overview","개요",0],["plugin","Device Plugin",0],["dra","Dynamic Resource Allocation",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Device Plugin and DRA",s:[["overview","Overview",0],["plugin","The device plugin",0],["dra","Dynamic Resource Allocation",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Device Plugin と DRA",s:[["overview","概要",0],["plugin","Device Plugin",0],["dra","Dynamic Resource Allocation",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "dto": {ko:{t:"DTO(Data Transfer Object)",s:[["overview","개요",0],["assembly","API 응답을 이용한 DTO 생성",0],["calls","DTO 목록 생성 시 API 호출 횟수",0],["our-case","OpenStack Volume 목록 구현 사례",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"DTO (Data Transfer Object)",s:[["overview","Overview",0],["assembly","DTO construction from API responses",0],["calls","API call counts for DTO lists",0],["our-case","OpenStack volume list implementation",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"DTO(Data Transfer Object)",s:[["overview","概要",0],["assembly","API Response からの DTO 生成",0],["calls","DTO 一覧生成時の API 呼び出し回数",0],["our-case","OpenStack Volume 一覧の実装事例",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "event-loop": {ko:{t:"Event Loop",s:[["overview","개요",0],["switch","await에 의한 Task 전환",0],["timer","Timer와 시계",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Event Loop",s:[["overview","Overview",0],["switch","Task switching through await",0],["timer","Timers and the clock",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Event Loop",s:[["overview","概要",0],["switch","await による Task 切り替え",0],["timer","Timer と時計",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "fail-closed": {ko:{t:"Fail-closed",s:[["방향","개요",0],["대가","Fail-closed가 가용성에 미치는 영향",0],["조용함","의도하지 않은 Fail-open의 위험",0]]}, en:{t:"Fail-closed",s:[["방향","Overview",0],["대가","Availability impact of fail-closed",0],["조용함","Risk of unintended fail-open behavior",0]]}, ja:{t:"Fail-closed",s:[["방향","概要",0],["대가","Fail-closed が可用性に与える影響",0],["조용함","意図しないFail-openの危険性",0]]}},
    "fencing": {ko:{t:"Fencing",s:[["왜","개요",0],["어떻게","Fencing 방법",0],["없으면","Fencing 경로와 복구 허용 조건",0]]}, en:{t:"Fencing",s:[["왜","Overview",0],["어떻게","Fencing methods",0],["없으면","Fencing paths and recovery prerequisites",0]]}, ja:{t:"Fencing",s:[["왜","概要",0],["어떻게","Fencing の方法",0],["없으면","Fencing 経路と復旧の許可条件",0]]}},
    "finalizer": {ko:{t:"Finalizer",s:[["overview","개요",0],["two-phase","두 단계로 나뉘는 삭제",0],["why","Controller의 삭제 전 정리 작업",0],["stuck","Terminating에 멈춘 객체",0],["misconception","흔한 오해",0]]}, en:{t:"Finalizer",s:[["overview","Overview",0],["two-phase","Deletion in two phases",0],["why","Controller cleanup before deletion",0],["stuck","Objects stuck in Terminating",0],["misconception","Common misconceptions",0]]}, ja:{t:"Finalizer",s:[["overview","概要",0],["two-phase","二段階に分かれる削除",0],["why","Controller による削除前の Cleanup",0],["stuck","Terminating で止まったObject",0],["misconception","よくある誤解",0]]}},
    "fuzzing-seed": {ko:{t:"Fuzzing과 Seed",s:[["overview","개요",0],["find","연산 순서에 따른 Bug",0],["seed","동일 Seed를 이용한 실패 재현",0],["practice","Fuzzing 실패의 회귀 Test 전환",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Fuzzing and Seed",s:[["fuzzing-seed","Overview",1],["test-oracle","Test Oracle",1]]}, ja:{t:"Fuzzing と Seed",s:[["overview","概要",0],["find","演算順序に依存する Bug",0],["seed","同一 Seed による失敗の再現",0],["practice","Fuzzing の失敗から回帰 Test への移行",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "gang-scheduling": {ko:{t:"Gang Scheduling",s:[["무엇","개요",0],["최소","PodGroup과 하위 Group의 최소 Pod 수",0],["자리","Group 조건 미충족에 따른 Pending",0],["오해","흔한 오해",0]]}, en:{t:"Gang Scheduling",s:[["무엇","Overview",0],["최소","Minimum pod counts for groups and subgroups",0],["자리","Group pending due to unmet conditions",0],["오해","Common misconceptions",0]]}, ja:{t:"Gang Scheduling",s:[["무엇","概要",0],["최소","PodGroup と Subgroup の最小 Pod 数",0],["자리","Group 条件の未充足による Pending",0],["오해","よくある誤解",0]]}},
    "gitops": {ko:{t:"GitOps와 Argo CD",s:[["overview","개요",0],["principles","GitOps의 네 가지 원칙",0],["argocd","Argo CD의 Application과 Sync",0],["drift","Drift와 Self-heal",0],["practice","Rollback과 Secret 및 다중 Cluster 관리",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"GitOps and Argo CD",s:[["overview","Overview",0],["principles","Four GitOps principles",0],["argocd","Argo CD Application and sync",0],["drift","Drift and self-heal",0],["practice","Rollback and secret and multicluster management",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"GitOps と Argo CD",s:[["overview","概要",0],["principles","GitOps の四つの原則",0],["argocd","Argo CD の Application と Sync",0],["drift","Drift と Self-heal",0],["practice","Rollback と Secret および複数 Cluster の管理",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "gpu-faults": {ko:{t:"DCGM과 Xid GPU 오류",s:[["overview","개요",0],["xid","Xid 오류",0],["dcgm","DCGM과 dcgm-exporter",0],["kubernetes","Kubernetes의 GPU 장애 처리",0],["utilisation","GPU 사용률 Metric의 의미",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"DCGM and Xid GPU Errors",s:[["overview","Overview",0],["xid","Xid errors",0],["dcgm","DCGM and dcgm-exporter",0],["kubernetes","GPU failure handling in Kubernetes",0],["utilisation","Meaning of the GPU utilisation metric",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"DCGM と Xid の GPU Error",s:[["overview","概要",0],["xid","Xid Error",0],["dcgm","DCGM と dcgm-exporter",0],["kubernetes","Kubernetes における GPU 障害処理",0],["utilisation","GPU 使用率 Metric の意味",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "gpu-in-kubernetes": {ko:{t:"Kubernetes의 GPU",s:[["gpu-in-kubernetes","개요",1],["admission-control","Admission Control",1]]}, en:{t:"GPUs in Kubernetes",s:[["overview","Overview",0],["resource","GPU registration through device plugins",0],["ready","Node Ready versus GPU readiness",0],["quota","Roles of GPU quotas and queues",0],["elastic","Slice-based growth of elastic jobs",0],["misconception","Common misconceptions",0]]}, ja:{t:"KubernetesのGPU",s:[["overview","概要",0],["resource","Device Plugin による GPU 登録",0],["ready","Node の Ready 状態と GPU の準備状態の違い",0],["quota","GPU Quota と Queue の役割",0],["elastic","Elastic JobのSlice単位の拡張",0],["misconception","よくある誤解",0]]}},
    "gpu-sharing": {ko:{t:"GPU 공유: Time-slicing, MPS, MIG",s:[["overview","개요",0],["timeslicing","Time-slicing",0],["mps","MPS",0],["mig","MIG",0],["choose","GPU 공유 방식의 선택 기준",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"GPU Sharing: Time-slicing, MPS and MIG",s:[["overview","Overview",0],["timeslicing","Time-slicing",0],["mps","MPS",0],["mig","MIG",0],["choose","GPU sharing method selection criteria",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"GPU の共有: Time-slicing と MPS と MIG",s:[["overview","概要",0],["timeslicing","Time-slicing",0],["mps","MPS",0],["mig","MIG",0],["choose","GPU 共有方式の選定基準",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "grace-period": {ko:{t:"Grace Period",s:[["무엇","개요",0],["누가","대상 Pod의 Grace Period 설정",0],["상한","Grace Period 설정값의 상한",0]]}, en:{t:"Grace Period",s:[["무엇","Overview",0],["누가","Grace period set by the target Pod",0],["상한","A cap on the configurable grace period",0]]}, ja:{t:"Grace Period",s:[["무엇","概要",0],["누가","対象 Pod の Grace Period 設定",0],["상한","Grace Period の設定値に対する上限",0]]}},
    "hash-checksum": {ko:{t:"Hash와 Checksum",s:[["overview","개요",0],["properties","Hash의 성질",0],["change","Hash 기반 Data 식별",0],["choice","Server나 Shard 선택",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Hash and Checksum",s:[["overview","Overview",0],["properties","Properties of a hash",0],["change","Hash-based data identification",0],["choice","Choice of a server or a shard",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Hash と Checksum",s:[["overview","概要",0],["properties","Hash の性質",0],["change","Hash による Data の識別",0],["choice","Server や Shard の選択",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "heartbeat-health-check": {ko:{t:"Heartbeat와 Health Check",s:[["overview","개요",0],["heartbeat","Kubernetes Node의 Heartbeat",0],["probes","Liveness, Readiness, Startup Probe",0],["silence","Heartbeat 누락의 판단 한계",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Heartbeats and Health Checks",s:[["overview","Overview",0],["heartbeat","Heartbeat of a Kubernetes Node",0],["probes","Liveness, readiness and startup probes",0],["silence","Limits of missing heartbeat detection",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"Heartbeat と Health Check",s:[["overview","概要",0],["heartbeat","Kubernetes Node の Heartbeat",0],["probes","Liveness と Readiness と Startup の Probe",0],["silence","Heartbeat 未受信時の判断の限界",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "hybrid-model-state": {ko:{t:"Hybrid Model과 Recurrent State",s:[["무엇","개요",0],["stack","Attention과 Recurrent Layer의 결합",0],["chunks","Chunk 경계의 State",0],["live","비동기 Scheduling의 State 수명",0],["rewind","이전 State 복원",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Hybrid Models and Recurrent State",s:[["무엇","Overview",0],["stack","Attention and recurrent layers in one model",0],["chunks","State at chunk boundaries",0],["live","State lifetime during asynchronous scheduling",0],["rewind","Restoring an earlier state",0],["used","Where it is used",0]]}, ja:{t:"Hybrid Model と Recurrent State",s:[["무엇","概要",0],["stack","Attention Layer と Recurrent Layer の組み合わせ",0],["chunks","Chunk の境界の State",0],["live","非同期 Scheduling における State の寿命",0],["rewind","以前の State の復元",0],["used","この概念が使われた記事",0]]}},
    "idempotency": {ko:{t:"멱등성",s:[["overview","개요",0],["why","안전한 재시도를 위한 멱등성",0],["http","멱등성을 갖는 HTTP Method",0],["key","Idempotency Key",0],["kubernetes","Kubernetes의 멱등성",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Idempotency",s:[["overview","Overview",0],["why","Idempotency for safe retries",0],["http","Idempotent HTTP methods",0],["key","Idempotency keys",0],["kubernetes","Idempotency in Kubernetes",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"冪等性",s:[["overview","概要",0],["why","安全な再試行のための冪等性",0],["http","冪等な HTTP Method",0],["key","Idempotency Key",0],["kubernetes","Kubernetes の冪等性",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "inference-routing": {ko:{t:"Inference Routing",s:[["무엇","개요",0],["왜","Round Robin의 한계",0],["흐름","요청 Routing 흐름",0],["신호","Pod별 Cache 추적 방식",0],["거절","후보 Pod 부재 시 429와 503",0],["분리","Prefill과 Decode의 분리 Routing",0],["오해","Prefix 점수 0의 해석 한계",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Inference Routing",s:[["무엇","Overview",0],["왜","Limitations of round robin",0],["흐름","Request routing flow",0],["신호","Cache tracking methods per Pod",0],["거절","429 or 503 without eligible Pods",0],["분리","Separate routing for prefill and decode",0],["오해","Limits of a zero prefix score",0],["used","Where it is used",0]]}, ja:{t:"Inference Routing",s:[["무엇","概要",0],["왜","Round Robin の限界",0],["흐름","Request Routing の流れ",0],["신호","Pod ごとの Cache 追跡方式",0],["거절","候補 Pod 不在時の 429 または 503",0],["분리","Prefill と Decode の個別 Routing",0],["오해","Prefix Score 0 の解釈の限界",0],["used","この概念が使われた記事",0]]}},
    "inference-scheduling-fairness": {ko:{t:"요청 순서와 Starvation",s:[["overview","개요",0],["rules","대표적인 요청 Scheduling 정책 3가지",0],["hol","FCFS에서 생기는 Head-of-line Blocking",0],["aging","Starvation과 Aging",0],["cost","요청 순서 변경과 대기 시간의 상충",0],["misconception","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Request Ordering and Starvation",s:[["overview","Overview",0],["rules","Three common request scheduling policies",0],["hol","Head-of-line blocking under FCFS",0],["aging","Starvation and aging",0],["cost","Waiting time tradeoffs in request scheduling",0],["misconception","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"要求の順序とStarvation",s:[["overview","概要",0],["rules","代表的な3つの Request Scheduling Policy",0],["hol","FCFSで起きるHead-of-line Blocking",0],["aging","StarvationとAging",0],["cost","Request Scheduling における待機時間の Tradeoff",0],["misconception","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "jit-compilation": {ko:{t:"JIT Compilation",s:[["overview","개요",0],["how","JIT의 동작 순서",0],["slow-start","JIT의 초기 요청 지연",0],["where","JIT를 쓰는 곳",0],["confusions","JIT의 성능과 Compile 관련 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"JIT Compilation",s:[["overview","Overview",0],["how","How JIT works",0],["slow-start","Initial request latency from JIT",0],["where","Where JIT is used",0],["confusions","Misconceptions about JIT and compilation",0],["used","Where it is used",0]]}, ja:{t:"JIT Compilation",s:[["overview","概要",0],["how","JITの動作の順序",0],["slow-start","JIT による初期 Request の遅延",0],["where","JITを使う場所",0],["confusions","JIT の性能と Compile に関する誤解",0],["used","この概念が使われた記事",0]]}},
    "kubelet-runtime": {ko:{t:"kubelet과 Container Runtime",s:[["overview","개요",0],["path","Pod 배정부터 Process 실행까지",0],["kubelet","kubelet의 Node 및 Container 관리",0],["runtime","Container Runtime과 CRI",0],["skew","kubelet Version 호환성과 Debugging",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Kubelet and Container Runtime",s:[["overview","Overview",0],["path","From Pod scheduling to process execution",0],["kubelet","Node and container management by kubelet",0],["runtime","Container runtime and CRI",0],["skew","kubelet version compatibility and debugging",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"kubelet と Container Runtime",s:[["overview","概要",0],["path","Pod の割り当てから Process の実行まで",0],["kubelet","kubelet による Node と Container の管理",0],["runtime","Container Runtime と CRI",0],["skew","kubelet の Version 互換性と Debugging",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "kubernetes-scheduling": {ko:{t:"Kubernetes Scheduling",s:[["무엇","개요",0],["단계","Filter, Score, Bind",0],["플러그인","Scheduling Framework와 복수 Scheduler",0],["묶음","Pod Group 배치와 Job 실행 허용",0],["오해","자원이 충분할 때도 발생하는 Pending",0]]}, en:{t:"Kubernetes Scheduling",s:[["무엇","Overview",0],["단계","Filter, score and bind",0],["플러그인","Scheduling framework and multiple schedulers",0],["묶음","Group scheduling and job admission",0],["오해","Pending Pods despite available resources",0]]}, ja:{t:"Kubernetes Scheduling",s:[["무엇","概要",0],["단계","Filter、Score、Bind",0],["플러그인","Scheduling Framework と複数の Scheduler",0],["묶음","Pod Group の配置と Job の Admission",0],["오해","Resource が十分な場合の Pending",0]]}},
    "kubernetes-workloads": {ko:{t:"Deployment, StatefulSet, DaemonSet",s:[["overview","개요",0],["replacement","Deployment의 Pod 관리 방식",0],["comparison","Controller별 Pod 유지 방식 비교",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Deployment, StatefulSet and DaemonSet",s:[["overview","Overview",0],["replacement","Pod management by Deployments",0],["comparison","Comparison of Pod management by controller",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Deployment、StatefulSet、DaemonSet",s:[["overview","概要",0],["replacement","Deployment による Pod の管理方式",0],["comparison","Controller ごとの Pod 管理方式の比較",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "kueue-workload-lifecycle": {ko:{t:"Kueue Workload의 Admission, Eviction, Requeue",s:[["overview","개요",0],["job","Job과 Workload",0],["admission","Admission",0],["eviction","Eviction",0],["requeue","Requeue",0],["elastic","Elastic Job과 Workload Slice",0],["misconceptions","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Kueue Workload Admission, Eviction and Requeue",s:[["overview","Overview",0],["job","The Job and its Workload",0],["admission","Admission",0],["eviction","Eviction",0],["requeue","Requeue",0],["elastic","Elastic jobs and Workload slices",0],["misconceptions","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"Kueue Workload の Admission、Eviction、Requeue",s:[["overview","概要",0],["job","Job と Workload",0],["admission","Admission",0],["eviction","Eviction",0],["requeue","Requeue",0],["elastic","Elastic Job と Workload Slice",0],["misconceptions","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "kv-cache": {ko:{t:"KV Cache",s:[["무엇","개요",0],["세-가지","KV Data와 Block ID 및 외부 사본",0],["재사용","저장 및 Load 중 Block ID 재할당",0],["오해","Block ID 재사용",0]]}, en:{t:"KV Cache",s:[["무엇","Overview",0],["세-가지","KV data and block ID mapping",0],["재사용","Block ID reassignment during store or load",0],["오해","Block ID reuse",0]]}, ja:{t:"KV Cache",s:[["무엇","概要",0],["세-가지","KV Data と Block ID および外部 Copy",0],["재사용","保存または Load 中の Block ID 再割り当て",0],["오해","Block ID の再利用",0]]}},
    "kv-load-recovery": {ko:{t:"실패한 KV Load 복구",s:[["overview","개요",0],["partial","KV Load의 부분 실패",0],["report","Scheduler의 KV Load 실패 감지",0],["policy","KV Load 실패 처리 정책",0],["shared","공유 Prefix Block",0],["progress","요청 처리의 종료 보장",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Recovering from Failed KV Loads",s:[["overview","Overview",0],["partial","Partial KV load failures",0],["report","KV load failure detection by scheduler",0],["policy","KV load failure handling policies",0],["shared","Shared prefix blocks",0],["progress","Forward progress guarantees for requests",0],["used","Where it is used",0]]}, ja:{t:"失敗した KV Load の復旧",s:[["overview","概要",0],["partial","KV Load の部分的な失敗",0],["report","Scheduler による KV Load 失敗の検知",0],["policy","KV Load 失敗時の処理 Policy",0],["shared","共有された Prefix Block",0],["progress","Request 処理の終了保証",0],["used","この概念が使われた記事",0]]}},
    "kv-offloading": {ko:{t:"KV Cache Offloading",s:[["무엇","개요",0],["tiers","Memory 계층",0],["lifecycle","저장과 Load",0],["owner","저장 대기 중 Block 소유권",0],["fence","Block ID 무효화와 저장 Fence",0],["load-fail","Load 실패",0],["routing","저장 계층에 따른 Routing",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"KV Cache Offloading",s:[["무엇","Overview",0],["tiers","Memory tiers",0],["lifecycle","Store and load",0],["owner","Block ownership during a pending store",0],["fence","Block ID invalidation and store fencing",0],["load-fail","Failed loads",0],["routing","Routing by storage tier",0],["used","Where it is used",0]]}, ja:{t:"KV Cache Offloading",s:[["무엇","概要",0],["tiers","Memory の階層",0],["lifecycle","保存と Load",0],["owner","保存待機中の Block 所有権",0],["fence","Block ID の無効化と保存 Fence",0],["load-fail","Load の失敗",0],["routing","保存階層による Routing",0],["used","この概念が使われた記事",0]]}},
    "kv-transfer": {ko:{t:"Prefill과 Decode 사이의 KV 전송",s:[["무엇","개요",0],["layers","Connector와 NIXL 및 UCX의 역할",0],["pull-push","Pull과 Push",0],["lease","Lease와 Heartbeat",0],["transport","Transport 설정과 한도",0],["room","KV 전송과 요청의 대응 관계",0],["boundary","마지막 Prompt Token",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"KV Transfer Between Prefill and Decode",s:[["무엇","Overview",0],["layers","Roles of connectors and NIXL and UCX",0],["pull-push","Pull and push",0],["lease","Lease and heartbeat",0],["transport","Transport settings and limits",0],["room","Mapping KV transfers to requests",0],["boundary","The last prompt token",0],["used","Where it is used",0]]}, ja:{t:"Prefill と Decode の間の KV 転送",s:[["무엇","概要",0],["layers","Connector と NIXL と UCX の役割",0],["pull-push","Pull と Push",0],["lease","Lease と Heartbeat",0],["transport","Transport の設定と上限",0],["room","KV 転送と Request の対応関係",0],["boundary","最後の Prompt Token",0],["used","この概念が使われた記事",0]]}},
    "labels-annotations": {ko:{t:"Label, Selector, Annotation",s:[["overview","개요",0],["selectors","Label과 Selector",0],["syntax","Key, Value, Selector 형식",0],["annotations","Annotation",0],["pitfalls","Selector 불일치와 Endpoint 누락",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Labels, Selectors and Annotations",s:[["overview","Overview",0],["selectors","Labels and selectors",0],["syntax","Keys, values and selector forms",0],["annotations","Annotations",0],["pitfalls","Selector mismatches and missing endpoints",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"Label と Selector と Annotation",s:[["overview","概要",0],["selectors","Label と Selector",0],["syntax","Key と Value と Selector の形式",0],["annotations","Annotation",0],["pitfalls","Selector の不一致と Endpoint の欠落",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "lease-leader-election": {ko:{t:"Lease와 Leader 선출",s:[["overview","개요",0],["renewal","갱신과 만료",0],["election","Leader 선출",0],["limits","Lease 만료 후 기존 보유자의 실행",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Lease and Leader Election",s:[["overview","Overview",0],["renewal","Renewal and expiry",0],["election","Leader election",0],["limits","Continued execution by expired lease holders",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Lease と Leader の選出",s:[["overview","概要",0],["renewal","更新と期限切れ",0],["election","Leader の選出",0],["limits","Lease 失効後の旧保持者の実行",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "list-watch": {ko:{t:"List와 Watch",s:[["무엇","개요",0],["기준","기준 List 없는 Watch",0],["두-시점","상태 비교만으로 놓치는 변경",0],["오해","흔한 오해",0]]}, en:{t:"List and Watch",s:[["무엇","Overview",0],["기준","Watch without an initial list",0],["두-시점","Changes missed by checkpoint comparisons",0],["오해","Common misconceptions",0]]}, ja:{t:"ListとWatch",s:[["무엇","概要",0],["기준","初回 List なしの Watch",0],["두-시점","状態比較だけでは検出できない変更",0],["오해","よくある誤解",0]]}},
    "llm-serving-basics": {ko:{t:"LLM Serving 기초",s:[["llm-serving-basics","개요",1],["prefill-decode","Prefill과 Decode",1],["kv-cache","KV Cache",1]]}, en:{t:"LLM Serving Basics",s:[["llm-serving-basics","Overview",1],["prefill-decode","Prefill and Decode",1],["kv-cache","KV Cache",1]]}, ja:{t:"LLM Serving の基礎",s:[["llm-serving-basics","概要",1],["prefill-decode","PrefillとDecode",1],["kv-cache","KV Cache",1]]}},
    "load-test-harness": {ko:{t:"Harness",s:[["뜻","개요",0],["조건","Harness 설계 요구 사항",0],["흐름","Harness 실행 절차",0],["오해","흔한 오해",0]]}, en:{t:"Harness",s:[["뜻","Overview",0],["조건","Harness design requirements",0],["흐름","Harness execution workflow",0],["오해","Common misconceptions",0]]}, ja:{t:"Harness",s:[["뜻","概要",0],["조건","Harness の設計要件",0],["흐름","Harness の実行手順",0],["오해","よくある誤解",0]]}},
    "lora-and-parallelism": {ko:{t:"LoRA와 병렬화",s:[["무엇","개요",0],["lora","Base Model 1개를 공유하는 LoRA Adapter",0],["병렬","Data Parallel과 Tensor Parallel과 Pipeline Parallel",0],["memory","GPU당 Memory 계산 예시",0],["failure","Rank 하나의 장애",0],["오해","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"LoRA and Parallelism",s:[["무엇","Overview",0],["lora","LoRA adapters on one base model",0],["병렬","Data, tensor and pipeline parallelism",0],["memory","Memory per GPU in a worked example",0],["failure","Failure of one rank",0],["오해","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"LoRA と並列化",s:[["무엇","概要",0],["lora","Base Model 1 つを共有する LoRA Adapter",0],["병렬","Data Parallel と Tensor Parallel と Pipeline Parallel",0],["memory","GPU あたりの Memory の計算例",0],["failure","1 つの Rank の障害",0],["오해","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "model-rollout-revisions": {ko:{t:"단계적 Model Rollout과 Rollback",s:[["overview","개요",0],["parts","Rollout의 구성 요소",0],["steps","Traffic 가중치와 관찰 시간",0],["verdict","Rollout 단계별 판정 기준",0],["rollback","검증된 Revision으로의 Rollback",0],["identity","Workload Revision 이력",0],["sessions","Revision 간 Session 이동",0],["misconceptions","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Progressive Model Rollout and Rollback",s:[["overview","Overview",0],["parts","Parts of a rollout",0],["steps","Traffic weights and observation periods",0],["verdict","Rollout stage evaluation criteria",0],["rollback","Rollback to a proven revision",0],["identity","Workload revision history",0],["sessions","Sessions across revisions",0],["misconceptions","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"段階的な Model Rollout と Rollback",s:[["overview","概要",0],["parts","Rollout の構成要素",0],["steps","Traffic の重みと観測時間",0],["verdict","Rollout の段階ごとの判定基準",0],["rollback","検証済みの Revision への Rollback",0],["identity","Workload の Revision 履歴",0],["sessions","Revision 間の Session 移動",0],["misconceptions","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "multi-tenancy": {ko:{t:"Multi-tenancy와 Noisy Neighbour",s:[["overview","개요",0],["layers","공유 자원별 Tenant 격리",0],["noisy","Noisy Neighbour",0],["soft-hard","Soft Multi-tenancy와 Hard Multi-tenancy",0],["misconception","흔한 오해",0]]}, en:{t:"Multi-tenancy and Noisy Neighbours",s:[["overview","Overview",0],["layers","Tenant isolation across shared resources",0],["noisy","Noisy neighbours",0],["soft-hard","Soft and hard multi-tenancy",0],["misconception","Common misconceptions",0]]}, ja:{t:"Multi-tenancyとNoisy Neighbour",s:[["overview","概要",0],["layers","共有 Resource ごとの Tenant 分離",0],["noisy","Noisy Neighbour",0],["soft-hard","Soft Multi-tenancy と Hard Multi-tenancy",0],["misconception","よくある誤解",0]]}},
    "mutation-testing": {ko:{t:"Mutation Testing",s:[["왜","개요",0],["방법","Mutation 적용과 Test 실행 절차",0],["경로","Mutation의 개별 적용",0]]}, en:{t:"Mutation Testing",s:[["왜","Overview",0],["방법","Mutation application and test execution",0],["경로","Individual mutation application",0]]}, ja:{t:"Mutation Testing",s:[["왜","概要",0],["방법","Mutation の適用と Test の実行手順",0],["경로","Mutation の個別適用",0]]}},
    "mutex-deadlock": {ko:{t:"Mutex와 Deadlock",s:[["overview","개요",0],["problem","공유 Data의 동시 접근 제어",0],["waiting","Lock 대기에 따른 비용",0],["deadlock","Deadlock",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Mutex and Deadlock",s:[["overview","Overview",0],["problem","Concurrent access control for shared data",0],["waiting","Cost of waiting for locks",0],["deadlock","Deadlock",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"MutexとDeadlock",s:[["overview","概要",0],["problem","共有 Data への同時 Access 制御",0],["waiting","Lock 待機の Cost",0],["deadlock","Deadlock",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "nat-dns": {ko:{t:"NAT와 DNS",s:[["overview","개요",0],["path","DNS 조회와 외부 연결",0],["table","NAT의 응답 전달",0],["cost","NAT Gateway 비용",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"NAT and DNS",s:[["overview","Overview",0],["path","DNS lookup and outbound connections",0],["table","Response forwarding through NAT",0],["cost","NAT gateway costs",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"NAT と DNS",s:[["overview","概要",0],["path","DNS Lookup と外部接続",0],["table","NAT による応答転送",0],["cost","NAT Gateway の費用",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "open-closed-loop": {ko:{t:"Open-loop 부하와 Closed-loop 부하",s:[["overview","개요",0],["closed","Closed-loop 부하",0],["open","Open-loop 부하",0],["omission","Coordinated Omission",0],["choose","부하 Model 선택 기준",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Open-loop and Closed-loop Load",s:[["overview","Overview",0],["closed","Closed-loop load",0],["open","Open-loop load",0],["omission","Coordinated omission",0],["choose","Load model selection criteria",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"Open-loop 負荷と Closed-loop 負荷",s:[["overview","概要",0],["closed","Closed-loop 負荷",0],["open","Open-loop 負荷",0],["omission","Coordinated Omission",0],["choose","負荷 Model の選択基準",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "openstack-services": {ko:{t:"OpenStack Nova, Cinder, Keystone",s:[["overview","개요",0],["keystone","Keystone의 인증과 Project",0],["nova","Nova의 Instance 관리",0],["cinder","Cinder의 Volume과 Snapshot",0],["api","여러 Service의 API 호출",0],["misconception","흔한 오해",0]]}, en:{t:"OpenStack Nova, Cinder and Keystone",s:[["overview","Overview",0],["keystone","Keystone authentication and projects",0],["nova","Instance management in Nova",0],["cinder","Volumes and snapshots in Cinder",0],["api","API calls across multiple services",0],["misconception","Common misconceptions",0]]}, ja:{t:"OpenStack Nova、Cinder、Keystone",s:[["overview","概要",0],["keystone","Keystone の認証と Project",0],["nova","Nova の Instance 管理",0],["cinder","Cinder の Volume と Snapshot",0],["api","複数の Service への API 呼び出し",0],["misconception","よくある誤解",0]]}},
    "percentile": {ko:{t:"Percentile",s:[["percentile","개요",1],["percentile-average","Why not the average",1],["percentile-calc","There are two ways to compute it",1],["percentile-where","Which one to read",1]]}, en:{t:"Percentile",s:[["percentile","Overview",1],["percentile-average","Why not the average",1],["percentile-calc","There are two ways to compute it",1],["percentile-where","Which one to read",1]]}, ja:{t:"Percentile",s:[["percentile","概要",1],["percentile-average","Why not the average",1],["percentile-calc","There are two ways to compute it",1],["percentile-where","Which one to read",1]]}},
    "pod-node-namespace": {ko:{t:"Pod, Node, Namespace",s:[["overview","개요",0],["pod","Pod의 Container 구성",0],["node","Node의 구성과 역할",0],["namespace","Namespace의 이름 범위",0],["misconception","흔한 오해",0]]}, en:{t:"Pods, Nodes and Namespaces",s:[["overview","Overview",0],["pod","Container grouping within a pod",0],["node","Node structure and role",0],["namespace","Namespace naming scope",0],["misconception","Common misconceptions",0]]}, ja:{t:"Pod、Node、Namespace",s:[["overview","概要",0],["pod","Pod の Container 構成",0],["node","Node の構成と役割",0],["namespace","Namespace の名前の範囲",0],["misconception","よくある誤解",0]]}},
    "polling-webhook-sse": {ko:{t:"Polling, Webhook, SSE",s:[["overview","개요",0],["roles","방식별 상태 전달 구조",0],["time","방식별 상태 반영 시점 비교",0],["choice","전달 방식 선택 기준",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Polling, Webhook and SSE",s:[["overview","Overview",0],["roles","State delivery mechanisms",0],["time","Comparison of state update timing",0],["choice","Delivery mechanism selection criteria",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Polling, Webhook, SSE",s:[["overview","概要",0],["roles","方式別の状態通知の仕組み",0],["time","方式別の状態反映時点の比較",0],["choice","通知方式の選択基準",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "preemption": {ko:{t:"선점(Preemption)",s:[["overview","개요",0],["problem","선점의 필요성",0],["kubernetes","Job과 Pod의 선점",0],["progress","선점으로 인한 작업 진행분 손실",0],["vllm","vLLM의 요청 선점",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Preemption",s:[["overview","Overview",0],["problem","Need for preemption",0],["kubernetes","Job and pod preemption",0],["progress","Loss of work due to preemption",0],["vllm","Request preemption in vLLM",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Preemption",s:[["overview","概要",0],["problem","Preemption の必要性",0],["kubernetes","Job と Pod の Preemption",0],["progress","Preemption による作業進捗の損失",0],["vllm","vLLM の Request Preemption",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "prefill-decode": {ko:{t:"Prefill과 Decode",s:[["무엇","개요",0],["한-engine","긴 Prefill과 짧은 요청의 자원 경쟁",0],["상한-오해","384 Token 상한의 적용 범위",0],["분리","Prefill과 Decode Worker 분리",0]]}, en:{t:"Prefill and Decode",s:[["무엇","Overview",0],["한-engine","Resource contention between prefill and short requests",0],["상한-오해","Scope of the 384 token limit",0],["분리","Separate prefill and decode workers",0]]}, ja:{t:"PrefillとDecode",s:[["무엇","概要",0],["한-engine","長い Prefill と短い Request の資源競合",0],["상한-오해","384 Token 上限の適用範囲",0],["분리","Prefill と Decode の Worker 分離",0]]}},
    "prefix-cache": {ko:{t:"Prefix Cache",s:[["무엇","개요",0],["세-숫자","Prompt Cache 관련 지표 3개",0],["블록","Block 크기 차이와 Cache 예측 오차",0],["오해","흔한 오해",0]]}, en:{t:"Prefix Cache",s:[["무엇","Overview",0],["세-숫자","Three prompt cache metrics",0],["블록","Cache prediction discrepancies from block sizes",0],["오해","Common misconceptions",0]]}, ja:{t:"Prefix Cache",s:[["무엇","概要",0],["세-숫자","Prompt Cache に関する 3 つの指標",0],["블록","Block Size の違いによる Cache 予測誤差",0],["오해","よくある誤解",0]]}},
    "quantization": {ko:{t:"양자화(Quantization)",s:[["overview","개요",0],["problem","Weight의 GPU Memory 사용량",0],["rounding","공유 Scale 기반 양자화",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Quantization",s:[["overview","Overview",0],["problem","GPU memory usage of model weights",0],["rounding","Quantization with a shared scale",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"量子化(Quantization)",s:[["overview","概要",0],["problem","Weight の GPU Memory 使用量",0],["rounding","共有 Scale による量子化",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "quorum": {ko:{t:"Quorum",s:[["증언","개요",0],["고립","Quorum 상실과 Volume 이중 점유",0],["두-질문","장애 감지와 안전한 복구의 조건",0]]}, en:{t:"Quorum",s:[["증언","Overview",0],["고립","Quorum loss and concurrent volume access",0],["두-질문","Failure detection and safe recovery conditions",0]]}, ja:{t:"Quorum",s:[["증언","概要",0],["고립","Quorum 喪失と Volume の二重利用",0],["두-질문","障害検知と安全な復旧の条件",0]]}},
    "race-condition": {ko:{t:"Race Condition",s:[["overview","개요",0],["lost","Lost Update",0],["check","조건 확인과 실행 사이의 경쟁",0],["fixes","동시 수정 충돌 방지",0],["kubernetes","Kubernetes의 낙관적 동시성 제어",0],["finding","Race Condition 검출",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Race Conditions",s:[["overview","Overview",0],["lost","Lost update",0],["check","Race between checking and acting",0],["fixes","Prevention of concurrent update conflicts",0],["kubernetes","Optimistic concurrency in Kubernetes",0],["finding","Race condition detection",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"Race Condition",s:[["overview","概要",0],["lost","Lost Update",0],["check","条件確認と実行の間の Race Condition",0],["fixes","同時更新の競合防止",0],["kubernetes","Kubernetes の楽観的並行制御",0],["finding","Race Condition の検出",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "rbac-networkpolicy": {ko:{t:"RBAC와 NetworkPolicy",s:[["overview","개요",0],["rbac","RBAC의 Role, RoleBinding, Subject",0],["rbacpit","RBAC 권한 설정의 위험",0],["netpol","NetworkPolicy",0],["netpolpit","CNI의 NetworkPolicy 적용 여부",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"RBAC and NetworkPolicy",s:[["overview","Overview",0],["rbac","RBAC: Role, RoleBinding and subjects",0],["rbacpit","RBAC permission configuration risks",0],["netpol","NetworkPolicy",0],["netpolpit","NetworkPolicy enforcement by CNI",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"RBAC と NetworkPolicy",s:[["overview","概要",0],["rbac","RBAC の Role と RoleBinding と Subject",0],["rbacpit","RBAC の権限設定に伴う Risk",0],["netpol","NetworkPolicy",0],["netpolpit","CNI による NetworkPolicy の適用",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "regression-test": {ko:{t:"Regression과 Regression Test",s:[["overview","개요",0],["regression","Regression의 유형과 예시",0],["test","Regression Test",0],["limits","Regression Test의 검증 범위와 한계",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Regression and Regression Test",s:[["overview","Overview",0],["regression","Regression types and examples",0],["test","The regression test",0],["limits","Coverage and limits of regression tests",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Regression と Regression Test",s:[["overview","概要",0],["regression","Regression の種類と例",0],["test","Regression Test",0],["limits","Regression Test の検証範囲と限界",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "rest-grpc": {ko:{t:"REST와 gRPC",s:[["overview","개요",0],["rest","REST 통신 구조",0],["grpc","gRPC 통신 구조",0],["streaming","Unary와 Streaming 호출",0],["choice","REST와 gRPC 선택 기준",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"REST and gRPC",s:[["overview","Overview",0],["rest","REST communication structure",0],["grpc","gRPC communication structure",0],["streaming","Unary and streaming calls",0],["choice","REST and gRPC selection criteria",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"REST と gRPC",s:[["overview","概要",0],["rest","REST の通信構造",0],["grpc","gRPC の通信構造",0],["streaming","Unary と Streaming の呼び出し",0],["choice","REST と gRPC の選択基準",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "retry-backoff": {ko:{t:"Retry와 Backoff",s:[["overview","개요",0],["problem","재시도로 인한 장애 확대",0],["backoff","Exponential Backoff",0],["jitter","Jitter",0],["limit","재시도의 한계 설정",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Retry and Backoff",s:[["overview","Overview",0],["problem","Failure amplification through retries",0],["backoff","Exponential backoff",0],["jitter","Jitter",0],["limit","Limits on retries",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"RetryとBackoff",s:[["overview","概要",0],["problem","Retry による障害の拡大",0],["backoff","Exponential Backoff",0],["jitter","Jitter",0],["limit","再試行の制限",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "ros2-control": {ko:{t:"ROS 2와 ros2_control",s:[["overview","개요",0],["ros2","Node와 Topic",0],["parts","ros2_control의 구성",0],["loop","제어 Loop",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"ROS 2 and ros2_control",s:[["overview","Overview",0],["ros2","Nodes and topics",0],["parts","Parts of ros2_control",0],["loop","The control loop",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"ROS 2 と ros2_control",s:[["overview","概要",0],["ros2","Node と Topic",0],["parts","ros2_control の構成",0],["loop","制御 Loop",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "scheduler-token-budget": {ko:{t:"Step Token Budget과 Chunked Prefill",s:[["overview","개요",0],["step","Step별 Token 할당 순서",0],["chunk","여러 Step에 걸친 Chunked Prefill",0],["threshold","긴 Prompt의 Token 할당 상한",0],["full","낮은 Priority 요청의 Budget 점유",0],["time","Token Budget과 실제 Step 시간",0],["misconception","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Step Token Budget and Chunked Prefill",s:[["overview","Overview",0],["step","Token allocation order within a step",0],["chunk","Chunked prefill across steps",0],["threshold","Token allocation cap for long prompts",0],["full","Budget consumed by lower priority requests",0],["time","Token budget and actual step duration",0],["misconception","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"Step Token BudgetとChunked Prefill",s:[["overview","概要",0],["step","Step ごとの Token 割り当て順序",0],["chunk","複数のStepにまたがるChunked Prefill",0],["threshold","長い Prompt の Token 割り当て上限",0],["full","Priority の低い Request による Budget 消費",0],["time","Token Budget と実際の Step 時間",0],["misconception","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "serve-stale": {ko:{t:"Serve-stale Cache",s:[["overview","개요",0],["compare","Cache 만료 후 갱신 방식 비교",0],["cost","Cache Data의 최신성",0],["where","Serve-stale 적용 환경",0],["misconception","흔한 오해",0]]}, en:{t:"Serve-stale Cache",s:[["overview","Overview",0],["compare","Cache refresh strategies after expiration",0],["cost","Freshness of cached data",0],["where","Serve-stale use cases",0],["misconception","Common misconceptions",0]]}, ja:{t:"Serve-stale Cache",s:[["overview","概要",0],["compare","Cache 有効期限後の更新方式比較",0],["cost","Cache Data の最新性",0],["where","Serve-stale の適用場面",0],["misconception","よくある誤解",0]]}},
    "sliding-window-attention": {ko:{t:"Sliding Window Attention과 해제되는 KV Block",s:[["무엇","개요",0],["window","Sequence 내 Attention Window 범위",0],["blocks","해제된 Block과 null Block ID",0],["rswa","R-SWA의 Prompt와 Decode Window",0],["effects","KV Block 해제에 따른 ID 변화",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Sliding-Window Attention and Freed KV Blocks",s:[["무엇","Overview",0],["window","Attention window range within a sequence",0],["blocks","Freed blocks and null block IDs",0],["rswa","Prompt and decode windows in R-SWA",0],["effects","Block ID changes after KV release",0],["used","Where it is used",0]]}, ja:{t:"Sliding Window Attention と解放される KV Block",s:[["무엇","概要",0],["window","Sequence 内の Attention Window の範囲",0],["blocks","解放された Block と null Block ID",0],["rswa","R-SWA の Prompt と Decode Window",0],["effects","KV Block 解放に伴う ID の変化",0],["used","この概念が使われた記事",0]]}},
    "slo": {ko:{t:"SLO와 Error Budget",s:[["overview","개요",0],["problem","실패 0건 목표와 Release 제약",0],["budget","Error Budget",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"SLO and Error Budget",s:[["overview","Overview",0],["problem","Release constraints under zero failure targets",0],["budget","The error budget",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"SLO と Error Budget",s:[["overview","概要",0],["problem","失敗 0 件の目標と Release 制約",0],["budget","Error Budget",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "snapshot": {ko:{t:"Snapshot",s:[["overview","개요",0],["problem","Disk 전체 복사의 시간 비용",0],["sharing","Snapshot의 Block 공유",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Snapshot",s:[["overview","Overview",0],["problem","Time cost of full disk copies",0],["sharing","Block sharing in snapshots",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Snapshot",s:[["overview","概要",0],["problem","Disk 全体の Copy にかかる時間",0],["sharing","Snapshot の Block 共有",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "soft-delete": {ko:{t:"Soft Delete",s:[["무엇","개요",0],["표시","Nova의 행별 deleted 값",0],["지우기","참조 관계가 있는 Table의 삭제",0]]}, en:{t:"Soft Delete",s:[["무엇","Overview",0],["표시","Row specific deleted values in Nova",0],["지우기","Deletion across tables with references",0]]}, ja:{t:"Soft Delete",s:[["무엇","概要",0],["표시","Nova の行ごとの deleted 値",0],["지우기","参照関係のある Table の削除",0]]}},
    "speculative-decoding": {ko:{t:"Speculative Decoding",s:[["overview","개요",0],["steps","Token 일괄 예측과 검증",0],["reject","예측 불일치 이후의 Token 처리",0],["drafts","Token 예측 방식",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Speculative Decoding",s:[["overview","Overview",0],["steps","Batch token prediction and verification",0],["reject","Token handling after prediction mismatch",0],["drafts","Token prediction methods",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Speculative Decoding",s:[["overview","概要",0],["steps","Token の一括予測と検証",0],["reject","予測不一致後の Token 処理",0],["drafts","Token の予測方式",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "split-brain": {ko:{t:"Split Brain과 Network Partition",s:[["overview","개요",0],["partition","Network Partition",0],["splitbrain","Split Brain",0],["quorum","Quorum과 Leader 선출",0],["fencing","Fencing Token",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Split Brain and Network Partitions",s:[["overview","Overview",0],["partition","Network partition",0],["splitbrain","Split brain",0],["quorum","Quorum and leader election",0],["fencing","Fencing tokens",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"Split Brain と Network Partition",s:[["overview","概要",0],["partition","Network Partition",0],["splitbrain","Split Brain",0],["quorum","Quorum と Leader 選出",0],["fencing","Fencing Token",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "spot-instance": {ko:{t:"Spot Instance",s:[["overview","개요",0],["notice","중단 예고",0],["design","중단 후 작업 복구 설계",0],["cost","중단과 복구를 포함한 실행 비용",0],["misconception","흔한 오해",0]]}, en:{t:"Spot Instances",s:[["overview","Overview",0],["notice","The interruption notice",0],["design","Workload recovery design after interruptions",0],["cost","Execution costs including interruption and recovery",0],["misconception","Common misconceptions",0]]}, ja:{t:"Spot Instance",s:[["overview","概要",0],["notice","中断の予告",0],["design","中断後の作業復旧設計",0],["cost","中断と復旧を含む実行費用",0],["misconception","よくある誤解",0]]}},
    "sse": {ko:{t:"SSE",s:[["무엇","개요",0],["첫값","SSE 연결 수립과 첫 Data 지연",0],["느린소비자","느린 Client로 인한 전체 전송 지연",0]]}, en:{t:"SSE",s:[["무엇","Overview",0],["첫값","SSE connection and initial data latency",0],["느린소비자","Transmission blocking by one slow client",0]]}, ja:{t:"SSE",s:[["무엇","概要",0],["첫값","SSE 接続確立と初回 Data の遅延",0],["느린소비자","低速な Client による全体の送信遅延",0]]}},
    "streaming-responses": {ko:{t:"Streaming Responses",s:[["무엇","개요",0],["통로","대표적인 Streaming 방식 2가지",0],["프록시","중간 Proxy의 역할",0],["사용량","usage Block",0],["오해","Streaming과 Model 생성 속도의 차이",0]]}, en:{t:"Streaming Responses",s:[["무엇","Overview",0],["통로","Two common ways to stream",0],["프록시","Role of an intermediate proxy",0],["사용량","The usage block",0],["오해","Streaming versus model generation speed",0]]}, ja:{t:"Streaming Responses",s:[["무엇","概要",0],["통로","代表的な2つのStreaming方式",0],["프록시","中間にあるProxyの役割",0],["사용량","usage Block",0],["오해","Streaming と Model の生成速度の違い",0]]}},
    "stub": {ko:{t:"Stub",s:[["왜","개요",0],["신원","측정 전 Stub 설정 검증",0],["한계","Stub과 Application의 처리량 상한",0]]}, en:{t:"Stub",s:[["왜","Overview",0],["신원","Stub configuration verification before measurement",0],["한계","Stub and application throughput limits",0]]}, ja:{t:"Stub",s:[["왜","概要",0],["신원","測定前の Stub 設定検証",0],["한계","Stub と Application の Throughput 上限",0]]}},
    "swap": {ko:{t:"Swap",s:[["무엇","개요",0],["점유","Swap 포화만으로 판단하기 어려운 원인",0],["끄기","Swap 비활성화 전 복원 절차",0]]}, en:{t:"Swap",s:[["무엇","Overview",0],["점유","Limits of diagnosis from swap saturation",0],["끄기","Rollback procedure before disabling swap",0]]}, ja:{t:"Swap",s:[["무엇","概要",0],["점유","Swap の飽和による原因判断の限界",0],["끄기","Swap 無効化前の復元手順",0]]}},
    "taint-toleration": {ko:{t:"Taint와 Toleration",s:[["무엇","개요",0],["새-배치","새 배치만 막는 NoSchedule",0],["해제","격리 Taint에 따른 해제 작업 제한",0],["오해","흔한 오해",0]]}, en:{t:"Taint and Toleration",s:[["무엇","Overview",0],["새-배치","NoSchedule restrictions limited to new placements",0],["해제","Isolation taints restricting their own removal",0],["오해","Common misconceptions",0]]}, ja:{t:"TaintとToleration",s:[["무엇","概要",0],["새-배치","新しい配置だけを止める NoSchedule",0],["해제","隔離 Taint による解除作業の制限",0],["오해","よくある誤解",0]]}},
    "terraform": {ko:{t:"Terraform과 State File",s:[["overview","개요",0],["problem","Cloud 자원의 수동 생성 한계",0],["state","State File",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Terraform and the State File",s:[["overview","Overview",0],["problem","Limits of manual cloud resource creation",0],["state","The state file",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Terraform と State File",s:[["overview","概要",0],["problem","Cloud Resource の手動作成の限界",0],["state","State File",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "test-clusters": {ko:{t:"Test Cluster: kind, KWOK, EKS",s:[["overview","개요",0],["kind","kind의 Container 기반 Cluster",0],["kwok","KWOK의 Node와 Pod 동작 모의",0],["eks","EKS의 EC2 Instance와 GPU",0],["proves","결함 재현의 검증 범위와 한계",0],["pr","Open Source 결함 수정과 Merge",0],["misconception","흔한 오해",0]]}, en:{t:"Test Clusters: kind, KWOK and EKS",s:[["overview","Overview",0],["kind","kind clusters running in containers",0],["kwok","Node and pod simulation in KWOK",0],["eks","EC2 instances and GPUs in EKS",0],["proves","Evidence and limits of bug reproduction",0],["pr","Open source bug fixes and merging",0],["misconception","Common misconceptions",0]]}, ja:{t:"Test Cluster: kind、KWOK、EKS",s:[["overview","概要",0],["kind","kindのContainerで動くCluster",0],["kwok","KWOK による Node と Pod の動作模擬",0],["eks","EKS の EC2 Instance と GPU",0],["proves","不具合再現の検証範囲と限界",0],["pr","Open Source の不具合修正と Merge",0],["misconception","よくある誤解",0]]}},
    "test-oracle": {ko:{t:"Test Oracle",s:[["무엇","개요",0],["구현","구현 출력 기반 기대값의 검증 한계",0],["경로","대상 Code가 실행되지 않은 Test 통과",0],["차이","Mutation Testing과의 차이",0]]}, en:{t:"Test Oracle",s:[["무엇","Overview",0],["구현","Limits of expected values derived from implementations",0],["경로","Passing tests without executing target code",0],["차이","Difference from mutation testing",0]]}, ja:{t:"Test Oracle",s:[["무엇","概要",0],["구현","実装出力に基づく期待値の検証限界",0],["경로","対象 Code の未実行による Test 通過",0],["차이","Mutation Testing との違い",0]]}},
    "thread-pool": {ko:{t:"Thread Pool 포화",s:[["overview","개요",0],["order","Thread Pool의 작업 할당 순서",0],["saturation","Queue 대기와 지연 시간 증가",0],["shared","공유 Thread Pool의 작업 간 간섭",0],["misconception","흔한 오해",0]]}, en:{t:"Thread Pool Saturation",s:[["overview","Overview",0],["order","Task allocation order in thread pools",0],["saturation","Queue waiting and increased latency",0],["shared","Task interference in shared thread pools",0],["misconception","Common misconceptions",0]]}, ja:{t:"Thread Pool の飽和",s:[["overview","概要",0],["order","Thread Pool の Task 割り当て順序",0],["saturation","Queue 待機と遅延時間の増加",0],["shared","共有 Thread Pool 内の Task 間干渉",0],["misconception","よくある誤解",0]]}},
    "time-series-metrics": {ko:{t:"시계열 Metric과 Prometheus",s:[["overview","개요",0],["types","Counter, Gauge, Histogram",0],["scrape","Prometheus의 Metric 수집",0],["query","PromQL을 이용한 Metric 조회",0],["histogram","Bucket과 백분위",0],["reset","Counter 초기화와 rate",0],["missing","없는 Series와 0인 값",0],["misconception","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Time-series Metrics and Prometheus",s:[["overview","Overview",0],["types","Counter, gauge and histogram",0],["scrape","Prometheus metric collection",0],["query","Metric queries with PromQL",0],["histogram","Buckets and percentiles",0],["reset","Counter resets and rate",0],["missing","A missing series and a value of zero",0],["misconception","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"時系列Metricsと Prometheus",s:[["overview","概要",0],["types","Counter、Gauge、Histogram",0],["scrape","Prometheus の Metric 収集",0],["query","PromQL による Metric の取得",0],["histogram","Bucket と Percentile",0],["reset","Counter の初期化と rate",0],["missing","存在しない Series と 0 の値",0],["misconception","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "timeout": {ko:{t:"Timeout",s:[["두-종류","개요",0],["설정값","Timeout 설정값과 실제 지연 시간",0],["상한","Timeout 종료 시간과 정상 완료 시간",0]]}, en:{t:"Timeout",s:[["두-종류","Overview",0],["설정값","Configured timeout and measured latency",0],["상한","Timeout duration versus successful completion time",0]]}, ja:{t:"Timeout",s:[["두-종류","概要",0],["설정값","Timeout 設定値と実測遅延時間",0],["상한","Timeout 終了時間と正常完了時間",0]]}},
    "tokenizer": {ko:{t:"Token과 Tokenizer",s:[["overview","개요",0],["steps","문자열의 Token ID 변환",0],["count","글자 수와 Token 수",0],["why","Token 기반 처리량 측정",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Token and Tokenizer",s:[["overview","Overview",0],["steps","Text conversion to token IDs",0],["count","Characters and token counts",0],["why","Token based throughput measurement",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Token と Tokenizer",s:[["overview","概要",0],["steps","文字列から Token ID への変換",0],["count","文字数と Token 数",0],["why","Token 数による Throughput の測定",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "training-checkpoint": {ko:{t:"학습 Checkpoint",s:[["overview","개요",0],["contents","Checkpoint에 담기는 것",0],["interval","저장 간격과 학습 작업 손실",0],["safe","저장 중단 시 Checkpoint 보호",0],["distributed","분산 학습의 Checkpoint",0],["misconception","흔한 오해",0],["reading","더 읽을거리",0]]}, en:{t:"Training Checkpoints",s:[["overview","Overview",0],["contents","Contents of a checkpoint",0],["interval","Checkpoint intervals and lost training progress",0],["safe","Checkpoint protection against interrupted writes",0],["distributed","Checkpoints in distributed training",0],["misconception","Common misconceptions",0],["reading","Further reading",0]]}, ja:{t:"学習の Checkpoint",s:[["overview","概要",0],["contents","Checkpoint に入るもの",0],["interval","保存間隔と学習進捗の損失",0],["safe","書き込み中断時の Checkpoint 保護",0],["distributed","分散学習の Checkpoint",0],["misconception","よくある誤解",0],["reading","参考資料",0]]}},
    "trajectory": {ko:{t:"Path와 Trajectory",s:[["overview","개요",0],["problem","위치 정보만으로 정할 수 없는 속도",0],["between","Trajectory의 점 사이 보간",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Path and Trajectory",s:[["overview","Overview",0],["problem","Speed ambiguity without timing information",0],["between","Interpolation between trajectory points",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"Path と Trajectory",s:[["overview","概要",0],["problem","位置情報だけでは決まらない速度",0],["between","Trajectory の点間補間",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "transaction-pooling": {ko:{t:"Transaction Pooling",s:[["모드","개요",0],["성질","Transaction 동안의 Connection 고정",0],["핀","호환성 확인이 필요한 기능",0]]}, en:{t:"Transaction Pooling",s:[["모드","Overview",0],["성질","Connection pinning during a transaction",0],["핀","Features requiring compatibility checks",0]]}, ja:{t:"Transaction Pooling",s:[["모드","概要",0],["성질","Transaction 中の Connection 固定",0],["핀","互換性の確認が必要な機能",0]]}},
    "ttft-throughput": {ko:{t:"TTFT와 Token 처리량",s:[["overview","개요",0],["timeline","단일 요청의 처리 단계",0],["where","Client와 Engine의 TTFT 측정",0],["gaps","고르지 않은 Token 간격",0],["throughput","Server 전체의 처리량",0],["tradeoff","Throughput 증가에 따른 지연 위험",0],["misconception","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"TTFT and Token Throughput",s:[["overview","Overview",0],["timeline","Processing stages of a single request",0],["where","TTFT measurement on client and engine",0],["gaps","Uneven gaps between tokens",0],["throughput","Throughput for the whole server",0],["tradeoff","Latency risks of increasing throughput",0],["misconception","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"TTFTとToken Throughput",s:[["overview","概要",0],["timeline","単一 Request の処理段階",0],["where","Client と Engine の TTFT 測定",0],["gaps","不均等な Token の間隔",0],["throughput","Server全体のThroughput",0],["tradeoff","Throughput増加に伴う遅延の危険性",0],["misconception","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "ttl": {ko:{t:"TTL",s:[["세-곳","개요",0],["만료","Heartbeat TTL 만료와 Node 상태",0],["보안","공개 집계의 TTL과 성능 및 보안",0]]}, en:{t:"TTL",s:[["세-곳","Overview",0],["만료","Heartbeat TTL expiry and node status",0],["보안","Published aggregate TTL performance and security",0]]}, ja:{t:"TTL",s:[["세-곳","概要",0],["만료","Heartbeat TTL の期限切れと Node の状態",0],["보안","公開集計の TTL と性能および Security",0]]}},
    "unix-signals": {ko:{t:"SIGTERM, SIGKILL, Exit Code",s:[["overview","개요",0],["signals","SIGTERM과 SIGKILL",0],["exit","Exit Code",0],["kubernetes","Kubernetes의 Container 종료 절차",0],["misconception","흔한 오해",0]]}, en:{t:"SIGTERM, SIGKILL and Exit Codes",s:[["overview","Overview",0],["signals","SIGTERM and SIGKILL",0],["exit","Exit codes",0],["kubernetes","Container termination in Kubernetes",0],["misconception","Common misconceptions",0]]}, ja:{t:"SIGTERM、SIGKILL、終了Code",s:[["overview","概要",0],["signals","SIGTERM と SIGKILL",0],["exit","Exit Code",0],["kubernetes","Kubernetes の Container 終了手順",0],["misconception","よくある誤解",0]]}},
    "utilisation-and-queueing": {ko:{t:"GPU 사용률과 Queue",s:[["overview","개요",0],["rates","도착률과 처리율",0],["little","Little의 법칙",0],["measured","A10G 요청률 변화 실험",0],["capacity","지연 목표를 충족하는 처리 용량",0],["outside","Engine 밖의 Queue",0],["misconception","흔한 오해",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"GPU Utilisation and the Queue",s:[["overview","Overview",0],["rates","Arrival rate and service rate",0],["little","Little's law",0],["measured","Request rate experiment on A10G",0],["capacity","Capacity at a latency target",0],["outside","Queues outside the engine",0],["misconception","Common misconceptions",0],["used","Where it is used",0]]}, ja:{t:"GPU使用率とQueue",s:[["overview","概要",0],["rates","到着率と処理率",0],["little","Littleの法則",0],["measured","A10G での Request 率の変更実験",0],["capacity","遅延目標を満たす処理容量",0],["outside","Engineの外のQueue",0],["misconception","よくある誤解",0],["used","この概念が使われた記事",0]]}},
    "vpc-subnet": {ko:{t:"VPC와 Subnet",s:[["overview","개요",0],["problem","Web Server와 Database의 접근 권한 분리",0],["ranges","CIDR과 IP 주소 범위",0],["routes","Route Table의 경로 선택",0],["confusions","흔한 혼동",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"VPC and Subnet",s:[["overview","Overview",0],["problem","Separate web server and database access",0],["ranges","CIDR and IP address ranges",0],["routes","Route selection with route tables",0],["confusions","Common confusions",0],["used","Where it is used",0]]}, ja:{t:"VPC と Subnet",s:[["overview","概要",0],["problem","Web ServerとDatabaseのAccess権限の分離",0],["ranges","CIDR と IP Address の範囲",0],["routes","Route Table による経路選択",0],["confusions","よくある混同",0],["used","この概念が使われた記事",0]]}},
    "warmup": {ko:{t:"Warm-up",s:[["원인","개요",0],["gpu","GPU Serving의 Warm-up",0],["ready","Ready 상태와 실제 처리 준비 상태",0],["cost","시작 시간과 첫 요청 지연",0],["길이","성능 측정에서 제외할 Warm-up 구간",0],["used","이 개념이 쓰인 글",0]]}, en:{t:"Warm-up",s:[["원인","Overview",0],["gpu","Warm-up in GPU serving",0],["ready","Ready status versus serving readiness",0],["cost","Startup time and first request latency",0],["길이","Warm-up exclusion window for benchmarking",0],["used","Where it is used",0]]}, ja:{t:"Warm-up",s:[["원인","概要",0],["gpu","GPU Serving の Warm-up",0],["ready","Ready 状態と実際の処理準備状態",0],["cost","起動時間と最初の Request の遅延",0],["길이","性能測定から除外する Warm-up 区間",0],["used","この概念が使われた記事",0]]}}
  };

  var DATA = {
    /* 「무엇을 하고 있다」가 아니라 **무엇을 냈고 무엇을 고쳤는지** 적는다. 앞의 형태로는
       2월에 멈춘 세 줄이 9월의 발행과 정정을 하나도 보여 주지 못했다. */
    news: {
      /* Milestones only: joining a company, a role change, a project, an organization membership (user decision, 2026-12-10).
         A merged pull request joins here only when its value review scores above 9 out of 10; none does yet.
         Each line is a noun phrase, and the date column carries the date. */
      items: [
        { date: "2026-12-20",
          links: [["llm-d Organization", "https://github.com/llm-d/llm-d/issues/3199"]],
          status: ["member"],
          text: "llm-d Organization Member",
          text_ko: "llm-d Organization Member",
          text_ja: "llm-d Organization Member" },
        { date: "2026-11-30",
          links: [["Kubernetes Organization", "https://github.com/kubernetes/org/issues/6852"]],
          status: ["member"],
          text: "Kubernetes Organization Member",
          text_ko: "Kubernetes Organization Member",
          text_ja: "Kubernetes Organization Member" },
        { date: "2026-11-27",
          links: [["Kubernetes SIGs Organization", "https://github.com/kubernetes/org/issues/6848"]],
          status: ["member"],
          text: "Kubernetes SIGs Organization Member",
          text_ko: "Kubernetes SIGs Organization Member",
          text_ja: "Kubernetes SIGs Organization Member" },
        { date: "2026-06-01",
          links: [["Certified Kubernetes Administrator (CKA)", "assets/certifications/cka.png"]],
          status: ["cert"],
          text: "Certified Kubernetes Administrator (CKA)",
          text_ko: "Certified Kubernetes Administrator (CKA)",
          text_ja: "Certified Kubernetes Administrator (CKA)" },
        { date: "2026-04-05",
          links: [["HashiCorp Terraform Associate (004)", "assets/certifications/terraform-associate.png"]],
          status: ["cert"],
          text: "HashiCorp Terraform Associate (004)",
          text_ko: "HashiCorp Terraform Associate (004)",
          text_ja: "HashiCorp Terraform Associate (004)" },
        { date: "2026-03-26",
          links: [["NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)", "assets/certifications/nvidia-nca-aiio.png"]],
          status: ["cert"],
          text: "NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)",
          text_ko: "NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)",
          text_ja: "NVIDIA Certified Associate: AI Infrastructure and Operations (NCA-AIIO)" },
        { date: "2026-03-21",
          links: [["Kubernetes and Cloud Native Security Associate (KCSA)", "assets/certifications/kcsa.png"]],
          status: ["cert"],
          text: "Kubernetes and Cloud Native Security Associate (KCSA)",
          text_ko: "Kubernetes and Cloud Native Security Associate (KCSA)",
          text_ja: "Kubernetes and Cloud Native Security Associate (KCSA)" },
        { date: "2026-03-12",
          links: [["Kubernetes and Cloud Native Associate (KCNA)", "assets/certifications/kcna.png"]],
          status: ["cert"],
          text: "Kubernetes and Cloud Native Associate (KCNA)",
          text_ko: "Kubernetes and Cloud Native Associate (KCNA)",
          text_ja: "Kubernetes and Cloud Native Associate (KCNA)" },
        { date: "2026-02-06",
          links: [["GPUaaS Platform Control Plane", "projects/gpuaas-control-plane.html"]],
          status: ["ongoing"],
          text: "GPUaaS Platform Control Plane project",
          text_ko: "GPUaaS Platform Control Plane Project",
          text_ja: "GPUaaS Platform Control Plane Project" },
        /* The team move and the areas come from the work timeline in the storage repository (career/resume/innogrid/00-업무-연표.md).
           A point is a string, or a [label, sub-points] pair that renders one level deeper.
           The home page hides the points, and the News page lists them (user request, 2026-12-10). */
        { date: "2025-12-17",
          links: [["AWS Certified Solutions Architect - Associate (SAA-C03)", "assets/certifications/aws-solutions-architect-associate.png"]],
          status: ["cert"],
          text: "AWS Certified Solutions Architect - Associate (SAA-C03)",
          text_ko: "AWS Certified Solutions Architect - Associate (SAA-C03)",
          text_ja: "AWS Certified Solutions Architect - Associate (SAA-C03)" },
        { date: "2025-02-11",
          links: [["AWS Certified AI Practitioner (AIF-C01)", "assets/certifications/aws-ai-practitioner.png"]],
          status: ["cert"],
          text: "AWS Certified AI Practitioner (AIF-C01)",
          text_ko: "AWS Certified AI Practitioner (AIF-C01)",
          text_ja: "AWS Certified AI Practitioner (AIF-C01)" },
        { date: "2024-12-17",
          links: [["AWS Certified Cloud Practitioner (CLF-C02)", "assets/certifications/aws-cloud-practitioner.png"]],
          status: ["cert"],
          text: "AWS Certified Cloud Practitioner (CLF-C02)",
          text_ko: "AWS Certified Cloud Practitioner (CLF-C02)",
          text_ja: "AWS Certified Cloud Practitioner (CLF-C02)" },
        { date: "2024-05-27",
          links: [["Innogrid", "https://www.innogrid.com"]],
          status: ["current"],
          text: "Innogrid Cloud Platform Software Engineer",
          text_ko: "Innogrid Cloud Platform Software Engineer",
          text_ja: "Innogrid Cloud Platform Software Engineer",
          /* Probation-period work on the multi-cloud CMP; source career/resume/innogrid/06-멀티클라우드-CMP.md in storage.
             The project name and the internal service name are left generic. */
          points: [["Infra Platform", [
            ["Compute", [["Instance HA", [{"ko": "L2/L3 Switch 장애로 정상 Compute가 장애로 판정돼 Evacuate가 대량 실행된 현상 분석", "en": "Analysis of mass evacuations triggered by an L2/L3 switch failure that made healthy compute nodes appear down", "ja": "L2/L3 Switch 障害で正常な Compute が障害と判定されて Evacuate が大量に実行された現象の分析"}, {"ko": "Controller Quorum 상실로 관측자 고립을 Compute 장애로 오인한 원인과 Split-Brain 위험 규명", "en": "Identification of lost controller quorum as the cause of the false failure verdict and the resulting split-brain risk", "ja": "Controller Quorum の喪失で観測側の孤立を Compute 障害と誤認した原因と Split-Brain Riskの特定", "posts": ["writing/the-hard-part-of-ha-was-not-recovery"]}, {"ko": "Heartbeat와 Quorum의 신뢰도를 구분한 장애 감지와 복구 실행의 2단계 판정 설계", "en": "Design of a two-stage decision process that separates failure detection from recovery execution and weighs heartbeat and quorum signals by reliability", "ja": "Heartbeat と Quorum の信頼度を区別して障害検知と復旧実行を分ける二段階判定の設計", "posts": ["writing/instance-ha-2-what-each-signal-can-say"]}, {"ko": "8개 장애 조합 중 7개를 Hold로 두고 Fencing 확인 뒤에만 복구를 허용하는 정책 제안", "en": "Proposal to hold recovery in seven of eight failure scenarios and allow it only after fencing is confirmed", "ja": "障害の組み合わせ8通りのうち7通りを Hold として Fencing 確認後にのみ復旧を許可する方針の提案", "posts": ["writing/seven-of-eight-should-not-recover", "writing/instance-ha-4-no-fencing-no-recovery", "writing/instance-ha-5-quorum-does-not-cut-power"]}, {"ko": "관측자 자체 상태 확인과 복구 대상 선별 설계의 Team 구현 채택", "en": "Team adoption of the observer health check and recovery eligibility designs", "ja": "観測側の自己状態確認と復旧対象の選別設計のTeam実装への採用"}, {"ko": "감지, Fencing, Evacuate 단계별 복구 시간 산정", "en": "Recovery time estimate per detection, Fencing and Evacuate stage", "ja": "検知、Fencing、Evacuate の段階ごとの復旧時間の見積もり", "posts": ["writing/instance-ha-6-100-seconds-is-a-service-decision"]}, {"ko": "GPU, PCI 장치가 있는 Host로만 보내는 Evacuate 사전 검사 설계", "en": "Design of an Evacuate precheck that sends GPU and PCI instances only to hosts with the device", "ja": "GPU、PCI Deviceを持つ Host にだけ送る Evacuate 事前Checkの設計", "posts": ["writing/recovery-host-must-have-the-device"]}, {"ko": "복구 뒤 남은 자원 할당과 Service 상태 정리", "en": "Cleanup of allocations and service state left after recovery", "ja": "復旧後に残る割り当てとService状態の整理", "posts": ["writing/what-recovery-leaves-behind"]}]], ["Host Evacuation", [{"ko": "NAS 환경에서 Evacuate 후 Active Instance가 `ERROR`로 전환되는 현상 재현", "en": "Reproduction of active instances entering `ERROR` after evacuation in a NAS-backed environment", "ja": "NAS 環境で Evacuate 後に Active Instance が `ERROR` へ移行する現象の再現"}, {"ko": "Source Host의 QEMU Write Lock이 Target Host의 Volume 쓰기를 막는 원인 규명과 재시험 성공 확인", "en": "Identification of the source host’s QEMU write lock blocking writes on the target host and a successful evacuation retest that followed", "ja": "Source Host の QEMU Write Lock が Target Host の Volume 書き込みを妨げる原因の特定と再試験での成功確認"}]], ["AutoScale", [{"ko": "Policy 생성 실패와 중지 후 Worker 잔존 및 `ERROR` 상태 삭제 정체 분석", "en": "Analysis of policy creation failures, workers that kept running after a stop request, and stuck deletion of policies in `ERROR`", "ja": "Policy の作成失敗、停止後も残る Worker、`ERROR` 状態での削除停滞の分析"}, {"ko": "Policy 상태와 Worker 수명주기를 맞춘 종료와 재시작 및 `ERROR` 삭제 처리 구현", "en": "Implementation of stop, restart, and `ERROR`-state deletion behavior aligned with the worker lifecycle", "ja": "Policy の状態と Worker のLifecycleをそろえる終了と再起動の処理と `ERROR` 状態の削除処理の実装"}, {"ko": "Scale 동작 결함 조치와 Policy 생성 전 Flavor Validator 추가", "en": "Fixes for scaling failures and addition of a flavor validator before policy creation", "ja": "Scale 動作の不具合への対応と Policy 作成前の Flavor Validator の追加"}]], ["Instance Lifecycle", [{"ko": "누락된 DB Table 때문에 Instance 삭제가 실패한 경로 규명과 삭제 재시험 성공 확인", "en": "Identification of the missing database tables behind instance deletion failures and confirmation of a successful retest", "ja": "DB Table の不足で Instance の削除が失敗する経路の特定と再試験での成功確認"}, {"ko": "Volume Boot 신청에서 누락되던 Block Device Mapping의 변환 경로 수정", "en": "Correction of the conversion path that dropped block device mappings from volume boot requests", "ja": "Volume Boot の申請で Block Device Mapping が失われる変換経路の修正"}, {"ko": "Port만 지정할 때 빈 Network 객체가 전달되는 원인 규명과 Nova 객체 직접 전달 방식 적용", "en": "Identification of the empty network object sent on port-only requests and a fix that passes the Nova network object directly", "ja": "Port のみを指定した際に空の Network Objectが渡る原因の特定と Nova Objectの直接受け渡し方式の適用"}]], ["Placement", [{"ko": "Host 직접 지정 시 Availability Zone 분기 조건이 반대로 적용되던 결함 분석", "en": "Analysis of the inverted availability zone branch condition when a host was selected directly", "ja": "Host を直接指定した際に Availability Zone の分岐条件が逆に適用される不具合の分析"}, {"ko": "Boot 경로를 통합하고 Availability Zone 결정만 분기하는 방식으로 수정", "en": "Consolidation of boot handling into one path with a separate availability zone decision", "ja": "Boot 経路を一本化して Availability Zone の決定だけを分岐させる方式への修正"}]]]],
            ["GPU Resource Management", [["PCI Passthrough", [{"ko": "장치별 Flavor 예약 구조의 제약과 PCI Passthrough의 장치 선택 방식 비교", "en": "Comparison of device selection approaches for PCI passthrough and analysis of the constraints of per-device flavor reservations", "ja": "装置別 Flavor 予約の制約分析と PCI Passthrough の装置選択方式の比較"}, {"ko": "PCI 장치의 Resource Class와 Trait 기반 할당 방식 설계", "en": "Design of PCI device allocation using resource classes and traits", "ja": "Resource Class と Trait に基づく PCI Device割り当て方式の設計"}]], ["vGPU", [{"ko": "VF별 Trait을 Flavor에 고정해 같은 규격의 vGPU 제공이 제한되는 구조 분석", "en": "Analysis of how tying flavors to per-VF traits limited provisioning of vGPUs of the same profile", "ja": "VF ごとの Trait を Flavor に固定することで同じ規格の vGPU の提供が制限される構造の分析"}, {"ko": "mdev와 Profile별 Resource Class 및 공유 Trait을 이용한 vGPU 할당 설계", "en": "Design of vGPU allocation using mdev, per-profile resource classes, and shared traits", "ja": "mdev と Profile 別 Resource Class および共有 Trait を用いた vGPU 割り当ての設計"}]], ["MIG Design", [{"ko": "GPU Model별 MIG 지원 제약과 Slice 단위 재고 관리 조건 분석", "en": "Analysis of model-specific MIG support constraints and the conditions for slice-level inventory", "ja": "GPU Modelごとの MIG 対応制約と Slice 単位の在庫管理条件の分析"}, {"ko": "MIG 전용 mdev Type과 Resource Class로 일반 vGPU 재고와 분리하는 Slice 할당 설계", "en": "Design of slice allocation using dedicated MIG mdev types and resource classes to separate MIG inventory from standard vGPUs", "ja": "MIG 専用の mdev Type と Resource Class で通常の vGPU 在庫と分ける Slice 割り当ての設計"}]], ["GPU Allocation Model", [{"ko": "Compute 사양과 GPU 장치 예약이 한 Flavor에 결합된 구조의 할당 제약 분석", "en": "Analysis of allocation constraints from combining compute sizing and GPU reservation in a single flavor", "ja": "Compute のSpecと GPU Device予約を一つの Flavor に結合した構造の割り当て制約の分析"}, {"ko": "Compute Flavor와 GPU Profile의 분리 설계 및 Resource Class 방식 공동 설계", "en": "Design separating compute flavors from GPU profiles and joint design of the resource class model", "ja": "Compute Flavor と GPU Profile を分離する設計および Resource Class 方式の共同設計"}, {"ko": "배정, Quota, 과금 경계를 맡는 GPU Pool 제안과 사용률 기반 자동 재배치 설계", "en": "Proposal for GPU pools to handle assignment, quota, and billing boundaries and the design of utilization-based automatic relocation", "ja": "Quota、課金、割り当ての境界を担う GPU Pool の提案と使用率に基づく自動再配置の設計"}]], ["Cyborg Feasibility", [{"ko": "GPU 제공 방식별 Cyborg 호환성과 Lifecycle 및 Nova와 Placement 연계 분석 보고서 8편 작성", "en": "Authorship of eight reports on Cyborg feasibility covering GPU delivery modes, lifecycle, and Nova and Placement integration", "ja": "GPU 提供方式別の Cyborg 互換性、Lifecycle、Nova と Placement の連携を扱う調査報告書8本の執筆"}, {"ko": "기존 Nova 방식 유지와 OpenStack Version 및 이기종 가속기 요구에 따른 재검토 권고", "en": "Recommendation to retain Nova-native allocation and revisit Cyborg when version and heterogeneous accelerator requirements warrant it", "ja": "既存の Nova 方式の維持と OpenStack のVersionおよび異種Accelerator要件に応じた再検討の提言"}]]]],
            ["Performance Optimization", [["Volume", [{"ko": "전체 Volume 조회 Timeout과 자원별 반복 OpenStack API 호출 분석", "en": "Analysis of volume list timeouts and repeated per-resource OpenStack API calls", "ja": "Volume 全件参照の Timeout とResourceごとの OpenStack API 重複呼び出しの分析"}, {"ko": "병렬 처리 조건 비교로 Cache 경합과 빈 결과 재조회 원인 규명", "en": "Identification of cache contention and repeated loads of empty results through comparison of parallel processing configurations", "ja": "並列処理条件の比較による Cache 競合と空結果の再取得原因の特定", "posts": ["writing/parallelism-made-the-tail-worse"]}, {"ko": "빈 결과도 보관하는 Caffeine Cache와 Background 갱신 설계 및 적용", "en": "Design and application of a Caffeine cache that retains empty results and refreshes in the background", "ja": "空結果も保持する Caffeine Cache とBackground更新の設計と適用", "posts": ["writing/slow-screens-1-volume-list"]}]], ["Snapshot Query", [{"ko": "Snapshot 목록 지연을 유발한 Cinder 직접 호출과 Volume과 Project 정보 중복 조회 분석", "en": "Analysis of direct Cinder calls and duplicate volume and project lookups behind snapshot list delays", "ja": "Snapshot 一覧の遅延を招いた Cinder の直接呼び出しと Volume と Project の情報の重複参照の分析"}, {"ko": "Caffeine `LoadingCache` 재사용과 Background 갱신 적용 후 관리와 Project 조회 지연 개선 확인", "en": "Verification of faster admin and project queries after reusing Caffeine `LoadingCache` data and adding background refresh", "ja": "Caffeine `LoadingCache` の再利用とBackground更新の適用後に管理と Project の参照遅延が改善したことの確認"}]], ["Volume Creation", [{"ko": "생성 Modal 사전 조회와 반복 Polling이 겹쳐 요청이 적체되는 현상 분석", "en": "Analysis of request buildup when volume creation prefetching overlapped with recurring polling", "ja": "作成 Modal の事前取得と反復 Polling が重なってRequestが滞留する現象の分析"}, {"ko": "선택 시점에만 조회하고 Modal이 열린 동안 Polling을 중지하는 방식 구현과 즉시 열림 확인", "en": "Implementation of on-selection loading and suspension of polling while the modal is open and verification of immediate opening", "ja": "選択時にのみDataを取得して Modal 表示中は Polling を停止する方式の実装と即時表示の確認", "posts": ["writing/slow-screens-6-polling-pileup"]}]], ["Query Load Testing", [{"ko": "Volume과 Snapshot 조회 개선안을 비교하기 위한 동일 부하 조건과 Endpoint별 측정 설계", "en": "Design of fixed load conditions and per-endpoint measurements for comparing volume and snapshot query changes", "ja": "Volume と Snapshot の参照改善案を比較するための同一負荷条件と Endpoint 別計測の設計"}, {"ko": "JMeter 설정 생성과 회차별 Report 보존을 자동화한 Harness 구축", "en": "Construction of a harness that automates JMeter configuration generation and preserves reports per run", "ja": "JMeter 設定の生成と実行回ごとの Report 保存を自動化する Harness の構築", "posts": ["writing/slow-screens-8-load-test-harness"]}]], ["Instance List", [{"ko": "Instance 목록 Timeout을 Nova CLI에서도 재현해 지연 범위 확인", "en": "Reproduction of the instance list timeout through the Nova CLI to isolate the source of delay", "ja": "Instance 一覧の Timeout を Nova CLI でも再現して遅延範囲を確認"}, {"ko": "Swap 포화와 Nova DB의 Soft Delete 누적 분석 및 정기 Archive와 Purge 제안", "en": "Analysis of swap saturation and accumulated soft-deleted Nova rows and a proposal for periodic archival and purging", "ja": "Swap の逼迫と Nova DB の Soft Delete 行の蓄積の分析および定期的な Archive と Purge の提案", "posts": ["writing/slow-screens-2-instance-list"]}, {"ko": "QA에서 Swap과 삭제 행 정리 후 CLI 조회 54초에서 약 1초로 회복 확인", "en": "Verification in QA that CLI query time recovered from 54 seconds to about one second after swap and deleted-row cleanup", "ja": "QA で Swap と削除済み行を整理した後に CLI 参照時間が54秒から約1秒に回復したことの確認"}]], ["User Role Lookup Cache", [{"ko": "Role 조회에서 Project Cache Miss마다 전체 Project 목록을 재호출하는 원인 규명", "en": "Identification of full project list reloads on every project cache miss during role lookup", "ja": "Role 参照で Project Cache Miss のたびに全 Project 一覧を再取得する原因の特定"}, {"ko": "Cache Miss와 만료를 구분해 만료 시에만 전체 목록을 갱신하도록 수정", "en": "Change to distinguish cache misses from expiration and refresh the full list only on expiration", "ja": "Cache Miss と期限切れを区別して期限切れ時にのみ全一覧を更新するよう修正", "posts": ["writing/slow-screens-3-role-lookup"]}]], ["Integrated Monitoring Cache", [{"ko": "화면별 Metric 중복 수집과 가변 DTO 공유로 SSE 직렬화가 경합하는 문제 분석", "en": "Analysis of duplicate metric collection across views and SSE serialization races over shared mutable DTOs", "ja": "画面ごとの Metric 重複収集と可変 DTO の共有による SSE Serialize競合の分析"}, {"ko": "단일 Producer가 만든 불변 Snapshot을 여러 화면에서 공유하는 Cache 설계와 구현", "en": "Design and implementation of a shared cache in which one producer creates immutable snapshots for multiple views", "ja": "単一 Producer が生成した不変 Snapshot を複数画面で共有する Cache の設計と実装", "posts": ["writing/monitoring-one-shared-cache"]}, {"ko": "공유 Cache 추가로 생긴 경합 3가지 정리", "en": "Resolving three races introduced by the shared cache", "ja": "共有 Cache の追加で生じた競合 3 つの整理", "posts": ["writing/monitoring-three-races-in-one-cache"]}, {"ko": "REST와 SSE 첫 Render 경로의 병목 분리 및 가상 자원 Quota N+1 제거 후 재측정", "en": "Isolation of first-render bottlenecks across REST and SSE and remeasurement after removing N+1 virtual-resource quota lookups", "ja": "REST と SSE の初回描画経路のBottleneck切り分けと仮想Resourceの Quota N+1 解消後の再計測", "posts": ["writing/monitoring-two-gates-one-screen"]}]]]],
            ["Storage", [["Volume", [{"ko": "Cinder Volume의 `DELETING`과 `ERROR_DELETING` 상태 갱신 실패 분석", "en": "Analysis of failed Cinder volume state updates to `DELETING` and `ERROR_DELETING`", "ja": "Cinder Volume の `DELETING` と `ERROR_DELETING` への状態更新失敗の分析"}, {"ko": "Horizon 대조로 미지원 상태를 확인하고 선택지 제거와 API 상태값 표기 수정", "en": "Confirmation of the unsupported state through comparison with Horizon, removal of that option, and correction of the API state spelling", "ja": "Horizon との比較による未対応状態の確認と選択肢の削除および API 状態値の表記修正"}]], ["Volume Transfer", [{"ko": "Transfer 수락 시 Volume이 Service Project에 귀속돼 수신자가 조회하지 못하는 현상 분석", "en": "Analysis of accepted transfers assigning volumes to the service project and leaving them invisible to recipients", "ja": "Transfer の承認時に Volume が Service Project に帰属して受領者から見えなくなる現象の分析"}, {"ko": "공용 Client 호출의 Project 누락을 확인하고 수신 Project 범위로 수락 경로 수정", "en": "Identification of missing project scope on the shared client call and correction of transfer acceptance to use the recipient project", "ja": "共用 Client 呼び出しでの Project 指定漏れの特定と受領側の Project を使う承認経路への修正"}, {"ko": "Transfer 취소 후 삭제 실패를 Snapshot 의존성으로 좁히고 삭제 조건 재검증", "en": "Isolation of post-cancellation deletion failures to snapshot dependencies and verification of the deletion precondition", "ja": "Transfer 取り消し後の削除失敗を Snapshot 依存関係に絞り込んで削除条件を再検証"}]], ["Snapshot", [{"ko": "Instance Snapshot과 Volume Snapshot의 Download 경로 및 Glance 변환 필요 조건 분석", "en": "Analysis of instance and volume snapshot download paths and when a Glance image conversion is required", "ja": "Instance Snapshot と Volume Snapshot のDownload経路および Glance への変換が必要な条件の分析"}, {"ko": "Glance Binary Stream 기반 Image와 Snapshot Download 설계와 Backend 구현 및 Local 검증", "en": "Design and backend implementation of image and snapshot downloads via Glance binary streams and local verification", "ja": "Glance の Binary Stream を使う Image と Snapshot のDownloadの設計と Backend 実装およびLocal検証"}, {"ko": "Ceph Snapshot 지연 재현과 실제 전송량 및 Network 병목 실측", "en": "Reproduction of Ceph snapshot latency and measurement of actual transfer volume and the network bottleneck", "ja": "Ceph Snapshot の遅延再現と実転送量および Network Bottleneckの実測", "posts": ["writing/the-40-gib-that-did-not-move"]}]], ["Snapshot Scheduler", [{"ko": "Snapshot Schedule Policy의 등록, 수정, 조회, 삭제 API 설계와 Backend 구현", "en": "Design and backend implementation of APIs to create, update, read, and delete snapshot schedule policies", "ja": "Snapshot Schedule Policy の登録、更新、参照、削除 API の設計と Backend 実装"}, {"ko": "Controller 다중화에서 Batch가 중복 실행되는 문제에 대한 Quartz 단일 Trigger 획득 방식 적용", "en": "Use of single-node Quartz trigger acquisition to prevent duplicate batch runs across controllers", "ja": "Controller の多重化で Batch が重複実行される問題に対する Quartz の単一 Node による Trigger 取得方式の適用"}, {"ko": "묵은 Quartz 설정과 DB Column 누락 분석 및 재등록과 Schema 보완 후 Snapshot 생성 검증", "en": "Diagnosis of stale Quartz settings and missing database columns and verification of snapshot creation after job re-registration and a schema fix", "ja": "古い Quartz 設定と DB Column 不足の分析および再登録と Schema 補完後の Snapshot 作成の検証"}, {"ko": "동명 Schedule의 전역 `JobKey` 충돌로 인한 실행 누락 규명과 UUID 기반 식별자 제안", "en": "Identification of silent scheduling failures caused by global `JobKey` collisions and proposal for UUID-based identifiers", "ja": "同名 Schedule のGlobalな `JobKey` 衝突による実行漏れの特定と UUID ベースの識別子の提案"}, {"ko": "매번 실패하는데도 `STARTED`로 표시되던 Schedule의 원인 추적", "en": "Tracing a schedule that failed on every run while showing `STARTED`", "ja": "毎回失敗しているのに `STARTED` と表示されていた Schedule の原因の追跡", "posts": ["writing/a-schedule-that-failed-in-silence"]}, {"ko": "Quota가 보관 개수와 같을 때 Snapshot Rotation이 멈추는 원인 분석", "en": "Analysis of why snapshot rotation stops when the quota equals the retention count", "ja": "Quota が保管数と同じときに Snapshot Rotation が止まる原因の分析", "posts": ["writing/self-heal-is-not-a-fixed-number"]}]], ["Snapshot Scheduler Execution History", [{"ko": "Snapshot 미생성 사유가 Log에만 남아 운영자가 화면에서 실행 결과를 확인하기 어려웠던 문제 분석", "en": "Analysis of the operator visibility gap when missing snapshots could only be explained from logs", "ja": "Snapshot が作成されない理由が Log にしか残らず運用者が画面で実行結果を確認しにくい問題の分析", "posts": ["writing/snapshot-scheduler-observability"]}, {"ko": "실행당 1행과 성공, 일부 실패, 실패 결과 및 사유를 남기는 Append-only 이력 설계", "en": "Design of an append-only history with one row per run, three outcome states, and failure reasons", "ja": "実行ごとに1行を記録して成功、一部失敗、失敗の結果と理由を残す Append-only 履歴の設計", "posts": ["writing/snapshot-history-result-model"]}, {"ko": "Schedule 삭제 후에도 이력을 보존하는 조회 API와 실행 이력 Tab 제안, 구현, 배포", "en": "Proposal, implementation, and deployment of a history API and tab that retain records after schedule deletion", "ja": "Schedule 削除後も履歴を保持する参照 API と実行履歴 Tab の提案、実装、Deploy", "posts": ["writing/snapshot-history-outlives-schedule"]}, {"ko": "이력이 남지 않던 실행 경로 보완", "en": "Closing execution paths that left no history", "ja": "履歴が残らなかった実行経路の補完", "posts": ["writing/the-history-tab-that-had-a-hole"]}, {"ko": "Bootable Mount Volume 오분류를 막는 Nova Root Device 우선 판정 구현과 생성 이력 검증", "en": "Implementation of Nova root device precedence to avoid misclassifying bootable mounted volumes and verification of the resulting history", "ja": "Bootable な Mount Volume の誤分類を防ぐ Nova Root Device 優先判定の実装と作成履歴の検証", "posts": ["writing/snapshot-root-volume-identity"]}]], ["Backup", [{"ko": "Cinder Backup 미배포와 Ceph 설정 누락으로 인한 Volume Backup 생성과 삭제 실패 분석", "en": "Analysis of volume backup creation and deletion failures caused by an undeployed Cinder Backup service and missing Ceph configuration", "ja": "Cinder Backup の未Deployと Ceph 設定の不足による Volume Backup の作成と削除の失敗の分析"}, {"ko": "Cinder Backup 배포와 NFS 환경에서 생성과 삭제 성공 확인", "en": "Deployment of Cinder Backup and confirmation of successful creation and deletion in an NFS environment", "ja": "Cinder Backup のDeployと NFS 環境での作成と削除の成功の確認"}, {"ko": "OpenStack Snapshot 생성 결과와 Local 저장 실패를 분리하는 자동 Backup 구현", "en": "Implementation of automatic local backup with a separate outcome for local storage failures", "ja": "OpenStack Snapshot の作成結果とLocal保存の失敗を分けて扱う自動 Backup の実装"}]]]],
            ["Monitoring", [["Integrated Monitoring", [{"ko": "빈 조회 결과를 0대로 보내지 않는 자원 상태 분류 설계", "en": "Design of resource status rules that do not publish an empty result as zero", "ja": "空の結果を 0 台として出さないResource状態の分類の設計", "posts": ["writing/monitoring-empty-is-not-zero"]}, {"ko": "Cold Cache에서 SSE Data 일부와 REST Fallback이 어긋나 Project Box가 사라진 원인 규명", "en": "Identification of partial SSE data and a broken REST fallback as the cause of missing project tiles on a cold cache", "ja": "Cold Cache 時に SSE Dataの一部と REST Fallback がかみ合わず Project Box が消える原因の特定", "posts": ["writing/cold-cache-hid-the-boxes"]}, {"ko": "현재 Topology를 재조립하고 이전 실측값만 제한적으로 승계하는 화면 Data 처리 구현", "en": "Implementation of a view model that rebuilds the current topology and carries forward prior measurements within limits", "ja": "現在の Topology を再構成して過去の実測値のみを制限付きで引き継ぐ画面Data処理の実装"}, {"ko": "단일 Bucket 선택으로 가상 자원 Chart의 표본이 중복되거나 누락되는 원인 실측", "en": "Measurement of duplicate and skipped virtual-resource chart samples caused by selecting a single bucket per cycle", "ja": "単一 Bucket の選択によって仮想Resource Chart のSampleの重複や欠落が生じる原因の実測"}, {"ko": "조회 창의 전체 표본과 Server 시각 격자를 쓰고 미수집 값을 공백으로 유지하는 물리와 가상 Chart 재설계와 적용", "en": "Redesign and rollout of physical and virtual charts using full-window samples, a server-time grid, and gaps preserved for missing measurements", "ja": "参照窓の全SampleとServer時刻の Grid を使って未収集値を空白に保つ物理と仮想の Chart の再設計と適用"}]], ["Monitoring SSE", [{"ko": "SSE 정상 종료를 오류 응답으로 처리해 예외가 연쇄 발생하는 경로 규명", "en": "Identification of the exception cascade caused by treating normal SSE disconnections as error responses", "ja": "SSE の正常終了をError応答として扱ったことで例外が連鎖する経路の特定"}, {"ko": "끊긴 SSE 연결을 목록에서 제거하고 종료를 기록하는 방식으로 수정", "en": "Change to remove disconnected SSE clients from the registry and log the closure", "ja": "切断済み SSE 接続を一覧から除外して終了を記録する方式への修正"}]]]],
            ["Alerting", [["Node Alarm", [{"ko": "Disk 쓰기 Alarm이 읽기 Metric을 참조하고 주 경계를 넘긴 Schedule에서 평가가 누락되는 원인 규명", "en": "Identification of disk-write alarms reading the wrong metric and evaluations being skipped when schedules crossed a week boundary", "ja": "Disk 書き込み Alarm が読み取り Metric を参照して週境界をまたぐ Schedule で評価が漏れる原因の特定"}, {"ko": "Measurement와 Field를 함께 Mapping하고 요일을 순환 범위로 판정하는 설계와 회귀 검증", "en": "Design of paired measurement and field mapping and wraparound weekday checks and regression verification", "ja": "Measurement と Field を一組で対応付けて曜日を循環範囲として判定する設計と回帰検証"}]], ["GPU Alarm", [{"ko": "GPU Alarm이 첫 발송 뒤 멈추거나 매분 반복 발송되는 현상의 원인 규명", "en": "Identification of why GPU alarms went silent after the first notification or repeated every minute", "ja": "GPU Alarm が初回送信後に停止したり毎分繰り返し送信されたりする現象の原因特定"}, {"ko": "운영자 활성화 설정과 발송 억제 상태를 분리하고 전원 발송 실패에만 재시도하도록 구현", "en": "Implementation of separate operator enablement and delivery suppression states and retries only when every recipient fails", "ja": "運用者の有効化設定と送信抑止状態を分離して全受信者への送信が失敗した場合のみ Retry する処理の実装"}, {"ko": "Metric 판정 구간 단위 교정과 변경된 설정의 하위 발송기와 수집기 재적재 및 회귀 검증", "en": "Correction of metric window units and propagation of updated settings to the sender and collector and regression verification", "ja": "Metric 判定区間の単位修正、変更設定の送信Componentと収集Componentへの再読み込み、回帰検証"}]], ["Kakao AlimTalk Notification", [{"ko": "Email을 AlimTalk으로 전환하면서 사용자 Session 없는 Batch의 인증 요구 분석", "en": "Analysis of authentication requirements for sessionless batch jobs during the switch from email to AlimTalk", "ja": "Emailから AlimTalk への切り替えに伴うUser Session のない Batch の認証要件の分析"}, {"ko": "Server-to-Server Token Cache와 수신자별 발송 실패 격리 설계 및 구현", "en": "Design and implementation of server-to-server token caching and per-recipient delivery failure isolation", "ja": "Server-to-Server Token Cache と受信者単位の送信失敗の分離の設計と実装"}]], ["Alarm Trigger History Analysis", [{"ko": "VM, Node, GPU Alarm의 기존 Trigger 기록 범위와 발송 결과 누락 분석", "en": "Analysis of existing trigger coverage for VM, node, and GPU alarms and the missing delivery outcomes", "ja": "VM、Node、GPU Alarm の既存 Trigger 記録範囲と送信結果の欠落の分析"}, {"ko": "발송 이후 Channel과 수신자별 결과를 별도 저장하는 공통 이력 구조 제안", "en": "Proposal for a shared history model that stores the channel and per-recipient outcomes after sending", "ja": "送信後にChannelと受信者別の結果を別途保存する共通履歴構造の提案"}]], ["Alarm History", [{"ko": "Alarm 1회에 여러 수신자가 연결되는 발송 묶음과 수신자별 결과 저장 구조 설계", "en": "Design of a delivery record with separate recipient outcomes for each alarm notification", "ja": "Alarm 1回の送信記録に複数の受信者別結果をひも付ける保存構造の設計"}, {"ko": "VM, Node, GPU 발송 이력의 적재와 검색 화면 및 Excel 내보내기 구현", "en": "Implementation of delivery history recording, search, and Excel export for VM, node, and GPU alarms", "ja": "VM、Node、GPU の送信履歴の記録と検索画面および Excel Exportの実装"}, {"ko": "Test 환경에서 실제 Alarm 발화 후 발송 이력 적재 확인", "en": "Verification that a triggered alarm produced a delivery history record in the test environment", "ja": "Test環境で実際の Alarm 発火後に送信履歴が保存されることの確認"}]]]],
            ["Network", [["Neutron Network", [{"ko": "Network 생성에서 Cinder Availability Zone을 조회하던 오류 분석과 Neutron 조회로 수정", "en": "Identification of the Cinder availability zone lookup in network creation and a fix to query Neutron", "ja": "Network 作成時に Cinder の Availability Zone を参照していた誤りの特定と Neutron 参照への修正"}, {"ko": "고정 Availability Zone Hint가 환경과 맞지 않아 Router 생성이 실패하는 조건 규명", "en": "Identification of the fixed availability zone hint that caused router creation to fail in an incompatible environment", "ja": "固定の Availability Zone Hint が環境に合わず Router の作成が失敗する条件の特定"}]], ["Floating IP", [{"ko": "추가 Floating IP 연결 실패 재현과 Horizon 대조를 통한 연결 정책 확인", "en": "Reproduction of a failed additional floating IP association and confirmation of the association policy in Horizon", "ja": "追加の Floating IP 接続失敗の再現と Horizon との比較による接続Policyの確認"}, {"ko": "중복 연결과 Routing 부재 사유를 전달하는 HTTP `409` 응답 처리 개선", "en": "Improvement of HTTP `409` responses to convey duplicate association and missing route errors", "ja": "重複接続と Routing 不足の理由を伝える HTTP `409` 応答処理の改善"}]]]],
            ["Load Balancer", [["Octavia Load Balancer", [{"ko": "Listener와 Pool의 허용 Protocol 조합 조사 및 Pool 설정 수정", "en": "Investigation of supported listener and pool protocol combinations and correction of pool configuration", "ja": "Listener と Pool で許容される Protocol の組み合わせの調査と Pool 設定の修正"}, {"ko": "Listener 삭제 또는 생성 Timeout 뒤 Listener를 다시 추가할 수 없는 경로 분석", "en": "Analysis of the missing listener recovery path after deletion or a creation timeout", "ja": "Listener の削除または作成 Timeout 後に再追加できなくなる経路の分析"}, {"ko": "Listener 조회와 Button의 판단 기준 통일 및 Server의 Listener 1개 정책 검증 구현", "en": "Use of a common data source for the listener list and creation button and server-side enforcement of the single-listener policy", "ja": "Listener 一覧と作成Buttonの判定元の統一および Server 側での Listener 1件制限の検証実装"}, {"ko": "중복 VIP가 생성 단계에서 거절되는 동작 재현과 Neutron Port 기반 사전 검사 제안", "en": "Reproduction of duplicate VIP rejection during creation and proposal for a Neutron port precheck", "ja": "重複 VIP が作成時に拒否される動作の再現と Neutron Port に基づく事前検査の提案"}]], ["Octavia Monitoring PoC", [{"ko": "Amphora HAProxy Stats Socket의 지표 조사와 Telegraf와 InfluxDB 수집 경로 구성", "en": "Investigation of Amphora HAProxy stats socket metrics and setup of collection through Telegraf and InfluxDB", "ja": "Amphora HAProxy Stats Socket の指標調査と Telegraf と InfluxDB による収集経路の構成"}, {"ko": "Load Balancer 통계 API 6종 공동 설계와 조회 Logic 공동 구현 및 PoC 응답 확인", "en": "Joint design of six load balancer statistics APIs and joint implementation of their query logic and verification of PoC responses", "ja": "Load Balancer 統計 API 6種の共同設計と取得Logicの共同実装および PoC 応答の確認"}]]]],
            ["Authentication", [["Keycloak OIDC SSO", [{"ko": "Keystone 결합을 줄인 제품 인증 경로에서 Keycloak 연동 PoC와 API 검증", "en": "Keycloak integration PoC and API verification on a product authentication path with reduced Keystone coupling", "ja": "Keystone との結合を減らした製品認証経路での Keycloak 連携 PoC と API 検証"}, {"ko": "미가입 사용자의 가입 전환과 OIDC Logout 및 Token Revocation 흐름 설계", "en": "Design of the registration handoff for unregistered users and the combined OIDC logout and token revocation flow", "ja": "未登録Userを登録へ案内する経路と OIDC Logout および Token Revocation のFlow設計"}, {"ko": "설정으로 전환 가능한 Login, Logout, 가입 연동 구현과 제품 Branch 검증", "en": "Implementation of configurable login, logout, and registration integration and verification on a product branch", "ja": "設定で切り替えられるLogin、Logout、登録の連携の実装と製品 Branch での検証"}]], ["LDAP Login", [{"ko": "제품의 Login API가 Spring Security Filter Chain을 경유하지 않는 인증 경로 분석", "en": "Analysis of the product login API path that bypassed the Spring Security filter chain", "ja": "製品の Login API が Spring Security Filter Chain を通らない認証経路の分析"}, {"ko": "Filter Chain과 LDAP Template PoC 비교를 통한 Service 계층 직접 인증안 채택", "en": "Selection of direct service-layer authentication after comparing filter chain and LDAP Template PoCs", "ja": "Filter Chain と LDAP Template の PoC 比較による Service 層での直接認証案の選定"}]], ["Shibboleth SAML SSO", [{"ko": "Shibboleth IdP 구축과 Apache, Spring Security, Keystone 기반 SP 3안 비교 시험", "en": "Setup of a Shibboleth IdP and comparative testing of Apache, Spring Security, and Keystone service provider approaches", "ja": "Shibboleth IdP の構築と Apache、Spring Security、Keystone ベースの SP 3方式の比較試験"}, {"ko": "기존 인증 구성에 맞춘 Keystone Federation 채택과 Portal과 Horizon Login 및 Logout 검증", "en": "Selection of Keystone Federation to match the existing authentication setup and verification of Portal and Horizon login and logout", "ja": "既存認証構成に合わせた Keystone Federation の採用と Portal と Horizon のLoginおよびLogoutの検証"}]], ["Authentication Access History", [{"ko": "새 SSO Login 경로의 성공과 실패를 기존 Audit Service에 연결", "en": "Integration of successful and failed logins from the new SSO flow with the existing audit service", "ja": "新しい SSO Login経路の成功と失敗の記録と既存 Audit Service の連携"}, {"ko": "SSE Logout 시 Refresh Token 삭제 전에 Session별 종료 시각을 남기는 이력 연동", "en": "Audit integration that records each session’s end time before refresh token deletion during SSE logout", "ja": "SSE Logout時に Refresh Token を削除する前にSessionごとの終了時刻を残す履歴連携"}]], ["SSO Session Validation", [{"ko": "상위 Portal의 검증 장애와 만료 통보가 작업 중 무경고 Logout으로 이어진 경로 분석", "en": "Analysis of how an upstream portal validation outage and expiry notification caused a silent logout during active work", "ja": "上位 Portal の検証障害と期限切れ通知が作業中の予告なしLogoutにつながる経路の分析"}, {"ko": "사용자 확인 후 화면을 이동시키고 장애 흔적으로 안내 문구를 고르는 강제 Logout 흐름 설계", "en": "Design of a forced logout flow that waits for user acknowledgment and uses recent failure signals to select the message", "ja": "Userの確認後に画面を遷移させて障害の兆候から案内文を選ぶ強制Logout Flowの設計", "posts": ["writing/validation-failed-is-not-invalid"]}]]]],
            ["Authorization", [["Project Authorization", [{"ko": "Realm과 Client 단위 Keycloak Role과 고정 JWT Claim이 Project 전환을 표현하지 못하는 한계 분석", "en": "Analysis of why realm- or client-level Keycloak roles and fixed JWT claims cannot represent project switching", "ja": "Realm と Client 単位の Keycloak Role と固定された JWT Claim では Project 切り替えを表現できないという制約の分析"}, {"ko": "Keycloak JWT는 인증에 쓰고 제품 JWT는 Project별 인가에 쓰는 이중 Token 구조 설계", "en": "Design of a two-token model using the Keycloak JWT for authentication and the product JWT for project-level authorization", "ja": "Keycloak JWT を認証に使って製品 JWT を Project 単位の認可に使う二重 Token 構造の設計"}]]]],
            ["RBAC", [["Project RBAC", [{"ko": "첫 Role만 적용한 Blocklist로 화면에서 허용한 동작을 API가 차단하는 원인 규명", "en": "Identification of first-role-only blocklist evaluation as the reason the API blocked actions enabled in the UI", "ja": "先頭の Role だけを適用する Blocklist により画面で許可された操作を API が拒否する原因の特定"}, {"ko": "현재 Project의 Role별 Blocklist 교집합으로 화면과 Server 판정 일치", "en": "Alignment of UI and server decisions using the intersection of role blocklists in the current project", "ja": "現在の Project における Role 別 Blocklist の積集合による画面と Server の判定の統一"}, {"ko": "SSO로 다시 Login할 때 이전 Role이 남는 Cache 원인 확인과 사용자 단위 무효화 구현", "en": "Identification of stale cached roles at SSO re-login and implementation of per-user invalidation", "ja": "SSO 再Login時に以前の Role が残る Cache の原因特定とUser単位の無効化の実装"}]], ["Keystone Application Credential RBAC", [{"ko": "제품 밖에서 사용되는 Application Credential의 권한 경계와 공유 계정 소유 Model 분석", "en": "Analysis of the permission boundary for application credentials used outside the product and of the shared-account ownership model", "ja": "製品外で使われる Application Credential の権限境界と共用Accountの所有Modelの分析"}, {"ko": "Portal Role 상한과 Keystone 등록 Role의 교차 검증 및 Project와 소유자 검사 설계와 구현", "en": "Design and implementation of role validation against portal role ceilings and Keystone’s role catalog and of project and ownership checks", "ja": "Portal Role の上限と Keystone 登録 Role の突き合わせおよび Project と所有者の検査の設計と実装"}, {"ko": "Unrestricted 정책의 잔여 권한 위험 문서화와 완화안 제안", "en": "Documentation of residual permission risks under the unrestricted policy and proposal of mitigations", "ja": "Unrestricted Policyに残る権限Riskの文書化と緩和策の提案"}]]]],
            ["Security", [["Tenant Isolation", [{"ko": "다른 Project의 비공개 Flavor가 조회되던 경로 분석과 현재 Project 기준 접근 Filter 구현", "en": "Analysis of private flavors appearing across projects and implementation of a current-project access filter", "ja": "他 Project の非公開 Flavor が参照できた経路の分析と現在の Project に基づくAccess Filterの実装"}, {"ko": "Snapshot Scheduler 단건 API의 Project 소유권 확인과 동일한 `404` 응답 설계 및 구현", "en": "Design and implementation of project ownership checks on individual snapshot schedule APIs and a uniform `404` response", "ja": "Snapshot Scheduler の単件 API における Project 所有権検査と統一した `404` 応答の設計と実装"}]], ["TLS", [{"ko": "인증서 등록 후에도 Service 계정 인증이 실패해 조회가 막히는 TLS 경로 분석", "en": "Analysis of the TLS path blocking queries when service account authentication still failed after certificate registration", "ja": "証明書登録後もService Account認証が失敗して参照が止まる TLS 経路の分析"}, {"ko": "JDK 배포판 변경과 TLS 1.2 지정 적용 후 인증 실패 해소 확인", "en": "Verification of restored authentication after changing the JDK distribution and setting TLS 1.2", "ja": "JDK Distributionの変更と TLS 1.2 の指定後に認証失敗が解消したことの確認"}]], ["Browser Security", [{"ko": "CSP의 `form-action`이 SSO Logout 뒤 Cross-Origin Redirect를 차단하는 경로 규명", "en": "Identification of the CSP `form-action` check blocking a cross-origin redirect after SSO logout", "ja": "CSP の `form-action` が SSO Logout後の Cross-Origin Redirect を遮断する経路の特定"}, {"ko": "CSP를 유지하며 JSON 응답과 Browser Navigation으로 Logout 이동 경로 재설계 및 구현", "en": "Redesign and implementation of logout navigation using a JSON response and browser navigation while preserving the CSP", "ja": "CSP を維持しながら JSON 応答と Browser Navigation を使うLogout遷移経路の再設計と実装"}]], ["Security Conformance Testing", [{"ko": "OpenStack 시험 환경 구축과 VM 운용, Networking, File 보호를 포함한 통제 영역 5개 시험", "en": "Setup of an OpenStack test environment and testing of five control areas including VM operations, networking, and file protection", "ja": "OpenStack の試験環境構築と VM 運用、Network、File保護を含む5領域の統制試験"}, {"ko": "VM 삭제와 Network Port 조회와 생성 실패의 수정 및 재시험 통과", "en": "Correction and successful retest of VM deletion and network port listing and creation failures", "ja": "VM 削除と Network Port の一覧取得と作成の失敗への修正および再試験の合格"}]]]],
            ["Release", [["Release Build", [{"ko": "v3.1, v3.2, v4.0 제품 Branch 병행 Build와 Version별 산출물 관리", "en": "Parallel builds of the v3.1, v3.2, and v4.0 product branches and management of versioned artifacts", "ja": "v3.1、v3.2、v4.0 製品 Branch の並行 Build とVersion別成果物の管理"}, {"ko": "출시 전 Instance, Volume, Network 실패 경로의 원인 분석과 결함 수정", "en": "Diagnosis and correction of release defects in instance, volume, and network failure paths", "ja": "Release前の Instance、Volume、Network の失敗経路の原因分析と不具合修正"}]], ["Deployment", [{"ko": "Version별 제품 Build의 시험 환경 배포와 Release Note 전달", "en": "Deployment of versioned product builds to test environments and handoff of release notes", "ja": "Version別製品 Build の試験環境へのDeployと Release Note の引き渡し"}, {"ko": "장기 배포 Branch의 전용 기능과 공통 변경을 보존하는 File별 Merge 방식 수립과 충돌 해결", "en": "Definition of a per-file merge approach and resolution of conflicts to preserve deployment-specific behavior and shared changes", "ja": "長期Deploy Branch 固有の機能と共通変更を保持するFile単位の Merge 方針の策定と競合解消"}, {"ko": "Merge 뒤 Login, 권한, SSE 등 회귀 7건의 원인 추적과 수정과 검증", "en": "Diagnosis, correction, and verification of seven post-merge regressions across login, permissions, SSE, and related flows", "ja": "Merge 後のLogin、権限、SSE などの回帰7件の原因追跡と修正と検証"}]]]],
            ["Migration", [["Upgrade", [{"ko": "v3.2 계열 Guide와 v3.1.2 기준 Schema 차이 및 선행 변경 사항 분석", "en": "Analysis of gaps between the v3.2 upgrade guide and the v3.1.2 baseline schema and prerequisite changes", "ja": "v3.2 系のGuideと v3.1.2 時点の Schema の差分および前提変更の分析"}, {"ko": "v3.1.2에서 v3.4.0으로 전환하는 격리 재현 Harness 설계와 구축", "en": "Design and construction of an isolated upgrade rehearsal harness for v3.1.2 to v3.4.0", "ja": "v3.1.2 から v3.4.0 への移行を隔離環境で再現する Harness の設計と構築"}, {"ko": "DB 배치 방식별 설치 및 Rollback Runbook 개정", "en": "Revision of installation and rollback runbooks for different database deployment models", "ja": "DB の配置方式別のInstallおよび Rollback Runbook の改訂"}]], ["Database Migration", [{"ko": "Schema 통합과 기존 설정 호환성 분석을 통한 Backup, 재구축, 이관 경로 정리", "en": "Definition of a backup, rebuild, and migration path after analyzing schema consolidation and legacy configuration compatibility", "ja": "Schema 統合と既存設定の互換性を分析してBackup、再構築、移行の手順を整理"}, {"ko": "공통 Column 복사와 설정 전용 처리를 분리한 Local 이관 검증 설계 및 재현 성공 확인", "en": "Design and successful local verification of migration using shared-column copies and separate handling for settings", "ja": "共通 Column のCopyと設定専用処理を分けたLocal移行検証の設計と再現成功の確認"}]], ["Audit", [{"ko": "초기화로 사라질 작업과 인증 이력의 보존 범위 분석과 Audit Table 8개 식별", "en": "Analysis of activity and authentication history at risk during reinitialization and identification of eight audit tables to preserve", "ja": "初期化で失われる作業と認証の履歴の保全範囲の分析と Audit Table 8件の特定"}, {"ko": "Audit Table의 Column 호환성 대조와 Backup본 이력 복사 검증", "en": "Verification of audit table column compatibility and successful history copying from backup", "ja": "Audit Table の Column 互換性の比較とBackupからの履歴Copyの検証"}]], ["Usage History Migration", [{"ko": "Metering과 Billing 이력이 통합 Schema로 이동하는 경로와 보존 대상 Table 40개 분석", "en": "Analysis of migration to the consolidated schema and identification of 40 metering and billing tables to preserve", "ja": "Metering と Billing の履歴が統合 Schema に移る経路と保全対象 Table 40件の分析"}, {"ko": "Column 구조 비교와 Backup 기반 Metering과 Billing 이관의 Local 검증", "en": "Column structure comparison and local verification of metering and billing migration from backup", "ja": "Column 構造の比較とBackupに基づく Metering と Billing 移行のLocal検証"}]]]]
          ]], ["Hybrid Platform", [["Public Cloud API", [{"ko": "Multi-cloud CMP 연동을 위한 KT Cloud, NHN Cloud Open API 분석과 명세서 작성", "en": "Analysis and specification of the KT Cloud and NHN Cloud Open APIs for multi-cloud CMP integration", "ja": "Multi-cloud CMP 連携のための KT Cloud、NHN Cloud Open API の分析と仕様書の作成"}, {"ko": "Postman으로 실제 요청과 응답 검증", "en": "Real requests and responses verified with Postman", "ja": "Postman による実際のRequestとResponseの検証"}, {"ko": "VMware Table 정의서 작성", "en": "VMware table definitions", "ja": "VMware Table 定義書の作成"}]], ["Access Control", [{"ko": "기획 문서가 없던 접속 허용 IP 기능의 의도를 이전 담당자 확인과 회의로 파악", "en": "Intent of the undocumented allowed-IP feature recovered from the previous owner and a meeting", "ja": "企画文書がなかった接続許可 IP 機能の意図を前任者の確認と会議で把握"}, {"ko": "User Scope와 Global Scope 2계층 규칙과 미설정 시 허용 기본값 설계", "en": "Two-level rules for user and global scope with allow as the default when unset", "ja": "User Scope と Global Scope の 2 階層Ruleと未設定時は許可とする既定値の設計"}, {"ko": "관리자가 허용한 대역에서도 개인 설정 때문에 접속이 막히던 순차 AND 결함 규명", "en": "Finding that two checks chained with AND blocked users inside a range the admin had allowed", "ja": "管理者が許可した帯域でも個人設定のせいで接続が遮断されていた順次 AND の欠陥の究明"}]], ["System Management", [{"ko": "공통 Code를 삭제한 뒤 같은 이름으로 다시 만들면 과거 행위 Log가 붙어 조회되는 현상 재현", "en": "Reproduction of old action logs reappearing on a common code recreated with a deleted code's name", "ja": "共通Codeを削除して同じ名前で作り直すと過去の行為Logが紐づいて表示される現象の再現"}, {"ko": "이름 기반 식별이 원인임을 규명하고 Refactoring 방향 제안", "en": "Name-based identification found as the cause with a refactoring proposal", "ja": "名前ベースの識別が原因であることの究明とRefactoring方針の提案"}, {"ko": "행위 Log 상태 Column 추가", "en": "Status column added to the action log", "ja": "行為Logの状態 Column の追加"}]], ["CI/CD", [{"ko": "AI 교육 Platform Project의 Backend, Frontend, Frontend SSL, Airflow Backend Jenkins Pipeline 4종 구축과 운영", "en": "Four Jenkins pipelines built and run for an AI education platform project: backend, frontend, frontend SSL and Airflow backend", "ja": "AI 教育Platform Projectの Backend、Frontend、Frontend SSL、Airflow Backend 向け Jenkins Pipeline 4 種の構築と運用"}, {"ko": "API Gateway 설정 방식 변경으로 생긴 배포 실패의 원인 규명과 설정 저장소 반영", "en": "Deployment failure traced to a changed API gateway configuration method and fixed in the configuration repository", "ja": "API Gateway の設定方式変更で起きたDeploy失敗の原因究明と設定Repositoryへの反映"}]], ["Prediction Service", [{"ko": "VM 자원 예측 Service v0.5 → v0.7 고도화", "en": "VM resource prediction service upgraded from v0.5 to v0.7", "ja": "VM Resource予測Serviceの v0.5 → v0.7 高度化"}, {"ko": "InfluxDB 과거 Data와 MariaDB 예측 Data 조회 기간을 고정값에서 설정값으로 전환", "en": "InfluxDB history and MariaDB prediction query ranges moved from fixed values to settings", "ja": "InfluxDB の過去Dataと MariaDB の予測Dataの照会期間を固定値から設定値へ転換"}, {"ko": "Graph 임계선을 설정값으로 전환해 배포 없이 기준 변경 가능", "en": "Graph threshold lines moved to settings so the limits change without a deployment", "ja": "Graphのしきい値線を設定値へ転換してDeployなしで基準を変更可能に"}]]]]] },
        /* The KOSA record gives the same dates for the two earlier jobs, and a join has its matching leave (user request, 2026-12-10). */
        { date: "2023-07-19",
          links: [["Megazone Cloud", "https://www.megazone.com"]],
          status: ["leave"],
          text: "Megazone Cloud AWS Solutions Architect",
          text_ko: "Megazone Cloud AWS Solutions Architect",
          text_ja: "Megazone Cloud AWS Solutions Architect" },
        { date: "2023-03-20",
          links: [["Megazone Cloud", "https://www.megazone.com"]],
          status: ["join"],
          text: "Megazone Cloud AWS Solutions Architect",
          text_ko: "Megazone Cloud AWS Solutions Architect",
          text_ja: "Megazone Cloud AWS Solutions Architect",
          /* Onboarding simulation training with a fictional customer; source career/resume/megazonecloud/README.md in storage. */
          points: [["Architecture Design", [{"ko": "IDC Server 1대가 연 4회 Event마다 멈추던 가상 E-Commerce 고객을 AWS 3 Tier로 재설계", "en": "Redesign on AWS three tiers for a fictional e-commerce customer whose single IDC server went down at each of four yearly events", "ja": "IDC のServer 1 台が年 4 回のEventごとに止まっていた架空の E-Commerce 顧客を AWS 3 Tier で再設計", "figs": [{"src": "assets/figures/megazone/idc-as-is.png", "ko": "AS-IS 구성도", "en": "AS-IS diagram", "ja": "AS-IS 構成図"}, {"src": "assets/figures/megazone/aws-3tier-to-be.png", "ko": "TO-BE 구성도", "en": "TO-BE diagram", "ja": "TO-BE 構成図"}]}, {"ko": "요구 7건을 Multi-AZ, Auto Scaling, CloudFront, Bastion, CI/CD, NAT Gateway, RDS 결정으로 Mapping", "en": "Seven requirements mapped to Multi-AZ, Auto Scaling, CloudFront, Bastion, CI/CD, NAT Gateway and RDS decisions", "ja": "要件 7 件を Multi-AZ、Auto Scaling、CloudFront、Bastion、CI/CD、NAT Gateway、RDS の決定に対応付け"}, {"ko": "Aurora보다 17% 저렴한 RDS Multi-AZ와 단일 구성 개발 VPC로 비용 절감", "en": "Cost kept down with RDS Multi-AZ at 17% below Aurora and a single-instance development VPC", "ja": "Aurora より 17% 安い RDS Multi-AZ と単一構成の開発 VPC によるCost削減"}]], ["Migration Strategy", [{"ko": "TTL을 먼저 내리는 Domain 이관과 Binary Log 복제로 Downtime을 줄이는 DB 이관 설계", "en": "Domain migration that lowers the TTL first and a database migration that shortens downtime with binary log replication", "ja": "TTL を先に下げるDomain移行と Binary Log Replicationで Downtime を短くする DB 移行の設計"}]], ["Implementation", [{"ko": "Java 11, Spring Boot Backend의 S3 Upload와 Redis Cache 구현", "en": "S3 upload and Redis cache in a Java 11 Spring Boot backend", "ja": "Java 11、Spring Boot の Backend における S3 Upload と Redis Cache の実装", "repo": "lkhun9311/st_plumm_commerce"}, {"ko": "GitHub Actions, S3, CodeDeploy로 Blue/Green 배포 구축", "en": "Blue/Green deployment built with GitHub Actions, S3 and CodeDeploy", "ja": "GitHub Actions、S3、CodeDeploy による Blue/Green Deployの構築", "figs": [{"src": "assets/figures/megazone/aws-3tier-demo.png", "ko": "구축 구성도", "en": "Built diagram", "ja": "構築構成図"}]}, {"ko": "부하 시험으로 Auto Scaling Scale-out 확인과 WAF 국가 차단 확인", "en": "Auto Scaling scale-out confirmed under a load test and the WAF country block confirmed", "ja": "負荷試験による Auto Scaling の Scale-out 確認と WAF の国別Block確認"}]]] },
        { date: "2023-03-03",
          links: [["I2MAX", "https://www.i2max.co.kr"]],
          status: ["leave"],
          text: "I2MAX Salesforce Commerce Cloud Software Engineer",
          text_ko: "I2MAX Salesforce Commerce Cloud Software Engineer",
          text_ja: "I2MAX Salesforce Commerce Cloud Software Engineer" },
        { date: "2022-11-21",
          links: [["I2MAX", "https://www.i2max.co.kr"]],
          status: ["join"],
          text: "I2MAX Salesforce Commerce Cloud Software Engineer",
          text_ko: "I2MAX Salesforce Commerce Cloud Software Engineer",
          text_ja: "I2MAX Salesforce Commerce Cloud Software Engineer",
          /* New-hire OJT tasks; source career/resume/i2max/README.md in storage. */
          points: [["SFCC Extension", [{"ko": "신입 OJT 과제로 상품명 Click을 기록하는 Custom Object와 Service 정의", "en": "Custom Object and Service built as a new-hire OJT task to record product name clicks", "ja": "新人 OJT 課題として商品名のClickを記録する Custom Object と Service の定義"}, {"ko": "SFRA 기본 Cartridge를 덮어쓰는 별도 Cartridge 구성", "en": "Separate cartridge that overrides the base SFRA cartridge", "ja": "SFRA の基本 Cartridge を上書きする別 Cartridge の構成"}, {"ko": "ISML, Controller, Service 계층으로 상품 Click 이력 기능 구현", "en": "Product click history built through ISML, controller and service layers", "ja": "ISML、Controller、Service の各層による商品Click履歴機能の実装"}, {"ko": "Business Manager Attribute와 Code 요청의 `c_` 접두어 차이 발견", "en": "Finding that code requests need the `c_` prefix that Business Manager attributes omit", "ja": "Business Manager の Attribute とCodeのRequestにおける `c_` 接頭辞の違いの発見"}, {"ko": "Postman과 Business Manager로 저장 결과 검증", "en": "Stored results verified with Postman and Business Manager", "ja": "Postman と Business Manager による保存結果の検証"}]], ["Board REST API", [{"ko": "Node.js, Express Server의 Account Manager Token 발급과 OCAPI Data API 연동", "en": "Account Manager token issuance and OCAPI Data API calls from a Node.js Express server", "ja": "Node.js、Express Serverの Account Manager Token 発行と OCAPI Data API 連携"}, {"ko": "게시글 생성, 수정, 삭제 Route 구현과 Business Manager 확인", "en": "Create, update and delete routes for posts and checked in Business Manager", "ja": "投稿の作成、更新、削除 Route の実装と Business Manager での確認"}, {"ko": "제목 대신 UUID를 Key로 써야 하는 한계 기록", "en": "Limitation noted: records should be keyed by UUID and not title", "ja": "Titleの代わりに UUID を Key にすべきという限界の記録"}, {"ko": "개발 환경 구성 절차 문서화", "en": "Development environment setup documented", "ja": "開発環境の構成手順の文書化"}]], ["Demo", [{"ko": "SFCC Demo Site 설계 참여", "en": "Contribution to the SFCC demo site design", "ja": "SFCC Demo Site の設計への参加"}]]] }
      ]
    },

    /* Merged pull requests the author opened in projects maintained by others (user decision, 2026-12-08).
       Each line was read from GitHub with `gh pr view`: author lkhun9311, state MERGED, title as merged.
       `rank` marks the featured five shown on the home page, in that order, by value to an AI infrastructure hiring reader (user request, 2026-12-11).
       `post` links a case study under Writing when one exists. */
    /* Tests and reproductions run on pull requests opened by others (user decision, 2026-12-08).
       A row with no outcome, such as an unanswered review on a pull request that replaced my own closed one, is left out (user decision, 2026-12-11).
       The row links my own comment; the pull request, its change and its numbers stay its author's.
       A Feedback list joins here once a comment with concrete code evidence exists. */
    osstesting: {
      items: [
        {"repo": "vllm-project/vllm", "number": 78274, "post": "open-source/vllm-mamba-admission-three-live-states.html", "date": "2026-12-28", "github": "https://github.com/vllm-project/vllm/pull/78274", "author": "cyliu0407", "evidence": "https://github.com/vllm-project/vllm/pull/78274#pullrequestreview-6524736756", "links": [{"k": "review", "url": "https://github.com/vllm-project/vllm/pull/78274#pullrequestreview-6524736756"}], "title": "Measured three live Mamba states where the new admission bound counts two", "title_ko": "새 Admission 상한이 2개로 세는 Mamba 상태가 실제로는 3개 살아 있음을 측정함", "title_ja": "新しい Admission 上限が 2 つと数える Mamba 状態が実際には 3 つ生きていることを測定", "desc": "With async scheduling and two prefill steps in flight a hybrid request holds three Mamba states because old states are freed after the in-flight tokens are subtracted. I measured this on main with a 60-token prefix-cached request and 16-token chunks: with six usable blocks the request preempted itself once and with seven it did not. By my reading the PR's bound admits it at six. I proposed a test for that case and did not run the PR branch.", "desc_ko": "Async Scheduling에서 Prefill Step 2개가 진행 중이면 Hybrid 요청은 Mamba 상태 3개를 쥡니다. 진행 중인 Token을 뺀 뒤에야 옛 상태가 해제되기 때문입니다. main에서 Prefix Cache를 쓰는 60 Token 요청과 16 Token Chunk로 측정했더니 쓸 수 있는 Block이 6개면 요청이 자기 자신을 한 번 선점했고 7개면 선점하지 않았습니다. 제가 읽기로는 이 PR의 상한은 6개에서 요청을 받아들입니다. 그 경우의 Test를 제안했고 PR Branch는 실행하지 않았습니다.", "desc_ja": "Async Scheduling で Prefill Step が 2 つ進行中だと Hybrid Requestは Mamba 状態を 3 つ持ちます。進行中の Token を引いた後にしか古い状態が解放されないためです。main で Prefix Cache を使う 60 Token のRequestと 16 Token の Chunk で測ると使える Block が 6 つならRequestが自分自身を 1 回Preemptし 7 つならPreemptしませんでした。私の読みではこの PR の上限は 6 つでRequestを受け入れます。そのCaseの Test を提案し PR Branch は実行していません。"},
        {"repo": "vllm-project/vllm", "number": 65786, "post": "open-source/vllm-offload-window-extra-keys-alignment.html", "date": "2026-12-23", "github": "https://github.com/vllm-project/vllm/pull/65786", "author": "dada2623", "evidence": "https://github.com/vllm-project/vllm/pull/65786#pullrequestreview-6479438539", "links": [{"k": "review", "url": "https://github.com/vllm-project/vllm/pull/65786#pullrequestreview-6479438539"}, {"label": "Issue #77190", "url": "https://github.com/vllm-project/vllm/issues/77190"}], "title": "Found a misaligned extra_keys cut in sliding-window KV offload events that 814 passing tests missed", "title_ko": "814개 Test가 통과한 상태에서 Sliding Window KV Offload Event의 extra_keys 어긋남을 찾음", "title_ja": "814 個の Test が通る状態で Sliding Window の KV Offload Event の extra_keys のずれを発見", "desc": "I ran the PR on CPU and confirmed that it also fixes #77190: the offload event now carries the salt as the GPU event does. After a local merge with main I found that the window cut from #76556 trims block_hashes but not extra_keys so a salted four-block chunk with two null pages published two hashes and four extra_keys and the salt of block 0 lined up with block 2. The 814 event, scheduler and config tests still passed in that state. The author added the alignment and a CUDA test for salted sliding-window stores.", "desc_ko": "PR을 CPU에서 실행해 #77190도 고친다는 것을 확인했습니다. 이제 Offload Event가 GPU Event처럼 Salt를 싣습니다. main과 Local로 병합해 보니 #76556이 넣은 Window 컷이 block_hashes만 자르고 extra_keys는 자르지 않았습니다. 그래서 Null Page 2개가 있는 Salt 4 Block Chunk가 Hash 2개와 extra_keys 4개를 내보냈고 Block 0의 Salt가 Block 2에 붙었습니다. 이 상태에서도 Event, Scheduler, Config Test 814개는 모두 통과했습니다. 작성자가 정렬 수정과 Salt를 쓰는 Sliding Window 저장의 CUDA Test를 추가했습니다.", "desc_ja": "PR を CPU で実行し #77190 も直すことを確認しました。Offload Event が GPU Event と同じく Salt を運ぶようになります。main とLocalで合わせると #76556 が入れた Window の切り詰めは block_hashes だけを切り extra_keys は切っていませんでした。そのため Null Page が 2 つある Salt 付き 4 Block の Chunk が Hash 2 つと extra_keys 4 つを出し Block 0 の Salt が Block 2 に付きました。この状態でも Event、Scheduler、Config の Test 814 個はすべて通りました。作成者が揃える修正と Salt 付き Sliding Window 保存の CUDA Test を追加しました。"},
        {"repo": "ai-dynamo/dynamo", "number": 21409, "post": "open-source/dynamo-silent-probe-deadline.html", "date": "2026-12-23", "github": "https://github.com/ai-dynamo/dynamo/pull/21409", "author": "susheelg1197", "evidence": "https://github.com/ai-dynamo/dynamo/pull/21409#pullrequestreview-6475603230", "links": [{"k": "review", "url": "https://github.com/ai-dynamo/dynamo/pull/21409#pullrequestreview-6475603230"}, {"k": "retest", "url": "https://github.com/ai-dynamo/dynamo/pull/21409#issuecomment-7988644758"}], "title": "Reproduced a silent recovery probe that kept a worker out of round-robin routing", "title_ko": "응답 없는 복구 Probe가 Worker를 Round-robin Routing에서 빼 두는 현상을 재현함", "title_ja": "応答のない復旧 Probe が Worker を Round-robin Routing から外し続ける現象を再現", "desc": "The PR inhibits a failed worker and then probes it but the probing state had no deadline. Using the author's flaky_pair helper I held a probe stream silent: after 5s the worker got 0 of 100 new requests while another worker was available. The author tied each probe to its claim and bounded it in time in 8de0db0ce4. I reran the case on that commit and the next request after each deadline started a fresh probe.", "desc_ko": "이 PR은 실패한 Worker를 잠시 막은 뒤 Probe로 확인하는데 Probe 중 상태에는 Deadline이 없었습니다. 작성자의 flaky_pair Helper로 Probe Stream이 응답하지 않게 두었더니 다른 Worker가 있는데도 5s 뒤 그 Worker는 새 요청 100건 중 0건을 받았습니다. 작성자가 8de0db0ce4에서 Probe마다 Claim을 묶고 시간 상한을 두었습니다. 그 Commit에서 다시 돌리자 Deadline이 지날 때마다 다음 요청이 새 Probe를 시작했습니다.", "desc_ja": "この PR は失敗した Worker をしばらく止めてから Probe で確かめますが Probe 中の状態に Deadline がありませんでした。作成者の flaky_pair Helper で Probe Stream が応答しないようにすると別の Worker があるのに 5s 後その Worker は新しいRequest 100 件のうち 0 件しか受けませんでした。作成者が 8de0db0ce4 で Probe ごとに Claim を結び付け時間の上限を設けました。その Commit で再実行すると Deadline が過ぎるたびに次のRequestが新しい Probe を始めました。"},
        {"repo": "vllm-project/vllm", "number": 52607, "post": "open-source/vllm-nixl-pull-get-zcopy-a10g.html", "date": "2026-12-09", "github": "https://github.com/vllm-project/vllm/issues/52607", "author": "m4r1k", "evidence": "https://github.com/vllm-project/vllm/issues/52607#issuecomment-7538182131", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/52607#issuecomment-7538182131"}], "title": "Measured NIXL pull transfers on an A10G with the UCX zero-copy get flag on", "title_ko": "A10G에서 UCX Zero-copy Get 설정을 켠 NIXL Pull 전송을 측정함", "title_ja": "A10G で UCX の Zero-copy Get 設定を有効にした NIXL Pull 転送を測定", "desc": "NIXL v1.5.0 turns UCX_CUDA_IPC_ENABLE_GET_ZCOPY on but v1.5.1 and v1.5.2 do not and vLLM pins v1.5.2. On one A10G with prefill and decode as two processes and the same 6.96GB moved in every run the median response for a 4000-token prompt fell from 1.798s to 0.199s with the flag on. Push mode took 0.197s. The NIXL transfer time of all 24 transfers fell from 23.9s to 0.164s. This covers two processes on one GPU only and I asked the reporter to try the flag on the original two-GPU setup.", "desc_ko": "NIXL v1.5.0은 UCX_CUDA_IPC_ENABLE_GET_ZCOPY를 켜지만 v1.5.1과 v1.5.2는 켜지 않고 vLLM은 v1.5.2를 씁니다. A10G 1장에서 Prefill과 Decode를 Process 2개로 띄우고 실행마다 같은 6.96GB를 옮겼을 때 4000 Token Prompt의 응답 시간 중앙값은 설정을 켜자 1.798s에서 0.199s로 줄었습니다. Push 방식은 0.197s였습니다. 24번 전송의 NIXL 전송 시간 합은 23.9s에서 0.164s로 줄었습니다. GPU 1장 위 Process 2개에서만 본 결과라 보고자에게 원래의 GPU 2장 환경에서 시험해 달라고 요청했습니다.", "desc_ja": "NIXL v1.5.0 は UCX_CUDA_IPC_ENABLE_GET_ZCOPY を有効にしますが v1.5.1 と v1.5.2 は有効にせず vLLM は v1.5.2 を使います。A10G 1 枚で Prefill と Decode を 2 つの Process として動かし毎回同じ 6.96GB を転送したところ 4000 Token の Prompt の応答時間の中央値は設定を有効にすると 1.798s から 0.199s に減りました。Push 方式は 0.197s でした。24 回の転送の NIXL 転送時間の合計は 23.9s から 0.164s に減りました。GPU 1 枚上の 2 Process だけの結果なので報告者に元の GPU 2 枚の環境で試すよう頼みました。"},
        {"repo": "vllm-project/vllm", "number": 72888, "post": "open-source/vllm-nixl-queued-heartbeat-test.html", "date": "2026-12-09", "github": "https://github.com/vllm-project/vllm/pull/72888", "author": "cipheraxat", "evidence": "https://github.com/vllm-project/vllm/pull/72888#issuecomment-7539925013", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/72888#issuecomment-7539925013"}, {"label": "437d734a", "url": "https://github.com/vllm-project/vllm/pull/72888/commits/437d734acb"}, {"label": "Issue #72865", "url": "https://github.com/vllm-project/vllm/issues/72865"}], "coauthored": true, "title": "Wrote the regression test for the queued NIXL heartbeat bug I reported in #72865", "title_ko": "#72865에서 보고한 NIXL Heartbeat 처리 순서 문제의 Regression Test를 작성함", "title_ja": "#72865 で報告した NIXL Heartbeat の処理順の問題の Regression Test を作成", "desc": "I reported in #72865 that the NIXL pull producer reaped send leases before it handled heartbeats already queued for them. The PR author asked me to add my regression test to this fix. The test goes through start_load_kv and get_finished and checks that a queued heartbeat renews a lease due for reaping and that the later read is reported once. It passes on the PR branch and fails with base_worker.py from main. The author added it as a commit that credits me as co-author. The PR is still waiting for review.", "desc_ko": "NIXL Pull Producer가 이미 도착해 대기 중인 Heartbeat를 처리하기 전에 Send Lease를 회수하는 문제를 #72865로 보고했습니다. PR 작성자가 제 Regression Test를 이 수정에 넣자고 해서 Patch로 전달했습니다. Test는 start_load_kv와 get_finished를 거쳐 대기 중인 Heartbeat가 회수될 Lease를 연장하는지와 이후 읽기 완료가 한 번만 보고되는지를 봅니다. PR Branch에서는 통과하고 main의 base_worker.py로는 실패합니다. 작성자가 저를 공동 작성자로 올린 Commit으로 넣었고 PR은 아직 Review를 기다리고 있습니다.", "desc_ja": "NIXL の Pull Producer がすでに届いて待っている Heartbeat を処理する前に Send Lease を回収する問題を #72865 で報告しました。PR の作成者から私の Regression Test をこの修正に入れてほしいと言われ Patch で渡しました。Test は start_load_kv と get_finished を通り待機中の Heartbeat が回収予定の Lease を延長するかとその後の読み込み完了が 1 回だけ報告されるかを確かめます。PR の Branch では通り main の base_worker.py では失敗します。作成者が私を共同作成者にした Commit で取り込み PR はまだReview待ちです。"},
        {"repo": "vllm-project/vllm", "number": 69887, "post": "open-source/vllm-one-token-prompt-spec-decode-repro.html", "date": "2026-12-08", "github": "https://github.com/vllm-project/vllm/pull/69887", "author": "YaoleWu", "reporter": "tanpinsiang", "evidence": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7504240945", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7504240945"}, {"k": "report", "url": "https://github.com/vllm-project/vllm/pull/69887#issuecomment-7485144857"}, {"label": "PR #61625", "url": "https://github.com/vllm-project/vllm/pull/61625"}], "title": "Reproduced an output mismatch when a one-token prompt joins a running speculative decode", "title_ko": "한 Token Prompt가 진행 중인 Speculative Decoding에 합류할 때의 출력 불일치 재현", "title_ja": "1 TokenのPromptが実行中の Speculative Decoding に合流したときの出力不一致を再現", "desc": "Reproduced the mismatch: the top-2 check failed on main when a one-token prompt joined a running ngram speculative decode and passed in 3 of 3 runs with a local num_computed_tokens > 0 guard. A10G and Qwen3.5-0.8B (GDN). I did not run the PR branch itself.", "desc_ko": "불일치를 재현했습니다. Token 1개짜리 Prompt가 실행 중인 ngram Speculative Decode에 끼면 main에서는 top-2 검사가 실패했고 Local에서 num_computed_tokens > 0 조건을 더하면 3번 모두 통과했습니다. A10G와 Qwen3.5-0.8B(GDN)로 돌렸고 PR Branch 자체는 돌리지 않았습니다.", "desc_ja": "不一致を再現しました。1 Token の Prompt が実行中の ngram Speculative Decode に加わると main では top-2 の検査が失敗してLocalで num_computed_tokens > 0 の条件を足すと 3 回とも通りました。A10G と Qwen3.5-0.8B(GDN)で実行して PR の Branch 自体は実行していません。"},
        {"repo": "vllm-project/vllm", "number": 65159, "post": "open-source/vllm-kv-load-failure-fuzzing.html", "date": "2026-12-05", "github": "https://github.com/vllm-project/vllm/pull/65159", "author": "Aravind0403", "evidence": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7432493839", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7432493839"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/65159#issuecomment-7453340689"}], "title": "Fuzzed the KV load-failure paths before and after the stale-output drain", "title_ko": "KV Load 실패 경로를 Fuzzing해 Stale Output Drain 수정 전후를 비교함", "title_ja": "KV Load 失敗の経路を Fuzzing し、Stale Output Drain の修正前後を比較", "desc": "Fuzzed the scheduler's KV load-failure paths over 200 seeds: async recompute stalled in 65 on main and in none with the PR's first version. One seed still hung at the PR head. Adding one line from the planned follow-up brought hangs to 0 across 3 profiles × 200 seeds. The PR was merged.", "desc_ko": "Scheduler의 KV Load 실패 경로를 Seed 200개로 Fuzzing했습니다. main에서는 Async Recompute가 65개 Seed에서 멈췄고 PR 첫 Version에서는 하나도 멈추지 않았지만 PR 최신 Commit에서는 Seed 하나가 여전히 멈췄습니다. 예정된 후속 수정의 한 줄을 더하자 3개 Profile × 200 Seed에서 멈춤이 0이 됐습니다. PR은 병합됐습니다.", "desc_ja": "Scheduler の KV Load 失敗経路を 200 Seed で Fuzzing しました。main では Async Recompute が 65 Seed で止まって PR の最初の版では 1 つも止まりませんでしたが PR の最新 Commit では 1 Seed がまだ止まりました。予定された後続修正の 1 行を足すと 3 Profile × 200 Seed で止まりは 0 になりました。PR はMergeされました。"},
        {"repo": "sgl-project/sglang", "number": 51984, "post": "open-source/sglang-mamba2-precompile-a10g.html", "date": "2026-12-04", "github": "https://github.com/sgl-project/sglang/pull/51984", "author": "adiggo", "evidence": "https://github.com/sgl-project/sglang/pull/51984#issuecomment-7417489262", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/pull/51984#issuecomment-7417489262"}], "title": "Re-measured Mamba2 kernel precompilation on an A10G at the author's request", "title_ko": "작성자 요청으로 A10G에서 Mamba2 Kernel 사전 Compile 효과 재측정", "title_ja": "作成者の依頼で A10G 上の Mamba2 Kernel事前Compileの効果を再測定", "desc": "Re-measured at the author's request on an A10G with Nemotron-H-4B: Mamba2 compiles after ready fell from 48 to 0 and first-burst TTFT p99 from 76.3 s to 42.1 s. Launch to ready grew from 155.0 s to 172.3 s. Decode ITL was unchanged at 23.4 ms. The PR was merged.", "desc_ko": "작성자의 요청으로 A10G에서 Nemotron-H-4B로 다시 쟀습니다. Ready 이후 Mamba2 Compile은 48회에서 0회로 줄었습니다. 첫 Burst의 TTFT p99는 76.3 s에서 42.1 s로 줄었고 시작부터 Ready까지는 155.0 s에서 172.3 s로 늘었습니다. Decode ITL은 23.4 ms로 같았습니다. PR은 병합됐습니다.", "desc_ja": "作者の依頼で A10G と Nemotron-H-4B で測り直しました。Ready 後の Mamba2 Compile は 48 回から 0 回に減りました。最初の Burst の TTFT p99 は 76.3 s から 42.1 s に減りました。起動から Ready までは 155.0 s から 172.3 s に増えました。Decode の ITL は 23.4 ms で変わりませんでした。PR はMergeされました。"},
        {"repo": "ai-dynamo/dynamo", "number": 19131, "post": "open-source/dynamo-lws-rank-expansion-review.html", "date": "2026-12-02", "review": true, "github": "https://github.com/ai-dynamo/dynamo/pull/19131", "author": "Yuzu23", "evidence": "https://github.com/ai-dynamo/dynamo/pull/19131#pullrequestreview-6152034111", "links": [{"k": "review", "url": "https://github.com/ai-dynamo/dynamo/pull/19131#pullrequestreview-6152034111"}], "title": "Reviewed the LWS rank expansion fix and confirmed the tests fail without it", "title_ko": "LWS Rank 확장 수정을 Review하고 수정 없이는 Test가 실패함을 확인함", "title_ja": "LWS Rank 展開の修正をReviewし、修正がないとTestが失敗することを確認", "desc": "Confirmed that the tests guard the fix: reverting it made the four LWS cases fail with LWS_WORKER_INDEX not found and all five passed with it. Checked the other GetNodeRank() callers and found no other nested expansion like this one; Grove's index expression is unaffected.", "desc_ko": "Test가 이 수정을 지키는지 확인했습니다. 수정을 되돌리면 LWS Case 4개가 LWS_WORKER_INDEX not found로 실패했고 수정이 있으면 5개 모두 통과했습니다. GetNodeRank()를 부르는 다른 곳에서는 이런 중첩 확장을 찾지 못했고 Grove의 Index 식은 영향을 받지 않습니다.", "desc_ja": "Test がこの修正を守っているか確認しました。修正を戻すと LWS の 4 Case が LWS_WORKER_INDEX not found で失敗して修正があると 5 つとも通りました。GetNodeRank() のほかの呼び出し元にはこのような入れ子の展開は見つかりませんでした。Grove の Index 式は影響を受けません。"},
        {"repo": "ros-controls/ros2_control", "number": 3815, "post": "open-source/ros2-control-flaky-spawner-test-ci-count.html", "date": "2026-11-26", "github": "https://github.com/ros-controls/ros2_control/issues/3815", "author": "christophfroehlich", "evidence": "https://github.com/ros-controls/ros2_control/issues/3815#issuecomment-7185694562", "links": [{"k": "comment", "url": "https://github.com/ros-controls/ros2_control/issues/3815#issuecomment-7185694562"}], "title": "Counted the flaky spawner test's CI failures and ran it 644 times locally", "title_ko": "불안정한 Spawner Test의 CI 실패를 집계하고 Local에서 644회 실행함", "title_ja": "不安定な Spawner Testの CI 失敗を集計し、Localで 644 回実行", "desc": "Counted the flaky spawner test's CI record: 8 failures in about 85 runs of the lyrical, rolling and Debian jobs and none in about 115 runs on older Python. The failures came in two shapes. It did not fail in 644 local runs and the root cause is still unknown. Proposed PYTHONFAULTHANDLER=1 so the next failure prints the hung stack.", "desc_ko": "불안정한 Spawner Test의 CI 기록을 셌습니다. lyrical, rolling, Debian Job 약 85회 중 8회 실패했고 이전 Python 약 115회에서는 실패가 없었으며 실패 모양은 두 가지였습니다. Local 644회에서는 재현되지 않았고 원인은 아직 모릅니다. 다음 실패 때 멈춘 Stack이 찍히도록 PYTHONFAULTHANDLER=1을 제안했습니다.", "desc_ja": "不安定な Spawner Test の CI 記録を数えました。lyrical、rolling、Debian の Job 約 85 回中 8 回失敗しました。以前の Python 約 115 回では失敗がありませんでした。失敗の形は 2 種類でした。Localの 644 回では再現せず原因はまだ分かっていません。次の失敗で止まった Stack が出るよう PYTHONFAULTHANDLER=1 を提案しました。"},
        {"repo": "llm-d/llm-d-router", "number": 4525, "post": "open-source/llm-d-router-prefix-cache-block-size-check.html", "date": "2026-11-25", "review": true, "github": "https://github.com/llm-d/llm-d-router/pull/4525", "author": "dundysm", "evidence": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6050177928", "links": [{"k": "review", "url": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6050177928"}, {"k": "approve", "url": "https://github.com/llm-d/llm-d-router/pull/4525#pullrequestreview-6151889563"}], "title": "Checked a prefix-cache fix against my A10G measurements and found a block-size gap", "title_ko": "Prefix Cache 수정을 A10G 실측값과 대조해 Block 크기가 다를 때의 차이를 찾음", "title_ja": "Prefix Cache の修正を A10G の実測値と照らし、Block Sizeが違うときのずれを見つけた", "desc": "Found that the fix's prediction matched vLLM's cached tokens when router and engine block sizes were both 64 (448 and 512 tokens as in my A10G measurements). At the router's default block size of 16 the prediction was 496 against 448 served. Asked to scope the README and release note to equal block sizes and for more tests and then approved. The PR was merged.", "desc_ko": "Router와 Engine의 Block 크기가 모두 64일 때는 이 수정의 예측이 vLLM의 Cache Token 수와 같았지만(448과 512 Token으로 제 A10G 측정값과 같음) Router 기본 Block 크기 16에서는 실제 448에 대해 496을 예측한다는 것을 찾았습니다. README와 Release Note의 범위를 Block 크기가 같을 때로 좁히고 Test를 더해 달라고 요청한 뒤 승인했습니다. PR은 병합됐습니다.", "desc_ja": "Router と Engine の Block Sizeがどちらも 64 のときこの修正の予測は vLLM の Cache Token 数と一致しましたが(448 と 512 Token で私の A10G の実測値と同じ) Router の既定の Block Size 16 では実際の 448 に対して 496 と予測すると見つけました。README とRelease Noteの範囲を Block Sizeが同じ場合に絞って Test を足すよう頼んでから承認しました。PR はMergeされました。"},
        {"repo": "llm-d/llm-d-router", "number": 4491, "post": "open-source/llm-d-router-capacity-scorer-trace-recalc.html", "date": "2026-11-25", "github": "https://github.com/llm-d/llm-d-router/issues/4491", "author": "mfournioux", "evidence": "https://github.com/llm-d/llm-d-router/issues/4491#issuecomment-7362344959", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/4491#issuecomment-7149862713"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/4491#issuecomment-7362344959"}], "title": "Recalculated a throughput-ratio shift from published router traces and scoped a capacity scorer", "title_ko": "공개된 Router Trace로 처리량 비율 변화를 다시 계산하고 Capacity Scorer 범위를 정리함", "title_ja": "公開された Router Trace から処理量の比の変化を計算し直し、Capacity Scorer の範囲を整理した", "desc": "Recalculated from published per-request traces that the AWQ/INT8 throughput ratio fell from 1.41x to 1.17x and argued that a labelled GPU capacity should be a prior that measurements refine. Found that the scorer would also need a reservation at selection time because in-flight load counts a request only after the pick. No scorer code was run.", "desc_ko": "공개된 요청별 Trace로 AWQ/INT8 처리량 비율이 1.41x에서 1.17x로 바뀐 것을 다시 계산하고 Label로 적은 GPU Capacity는 측정으로 보정해 가는 초기 추정값이어야 한다고 제안했습니다. In-flight Load가 요청을 고른 뒤에야 세므로 Scorer에는 고르는 시점의 예약도 필요하다는 것을 찾았습니다. Scorer Code는 돌리지 않았습니다.", "desc_ja": "公開されたRequestごとの Trace から AWQ/INT8 の処理量の比が 1.41x から 1.17x に変わったことを計算し直して Label で書いた GPU Capacity は測定で補正していく初期推定値であるべきだと提案しました。In-flight Load は選んだ後にしかRequestを数えないため Scorer には選ぶ時点の予約も要ると見つけました。Scorer のCodeは実行していません。"},
        {"repo": "vllm-project/vllm", "number": 69095, "post": "open-source/vllm-hf3fs-load-failure-review-fixes.html", "date": "2026-11-22", "coauthored": true, "github": "https://github.com/vllm-project/vllm/pull/69095", "author": "ZYZ666-RGB", "evidence": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7072935553", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7072935553"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/69095#issuecomment-7120656858"}, {"label": "b44db52a", "url": "https://github.com/vllm-project/vllm/pull/69095/commits/b44db52a2eae816f7a038d263de6c09dc511b655"}, {"label": "c4b4fc6a", "url": "https://github.com/vllm-project/vllm/pull/69095/commits/c4b4fc6a1602c4ba029a9e0f4e8bb73b766746cf"}], "title": "Found three HF3FS load-failure cases with tests; the author took my fix and test commits", "title_ko": "HF3FS Load 실패 처리의 결함 세 가지를 Test로 찾음: 수정과 Test Commit이 PR에 반영됨", "title_ja": "HF3FS のLoad失敗処理の不具合 3 件をTestで見つけ、修正とTestの Commit が PR に取り込まれた", "desc": "My tests from #69058 found three HF3FS load-failure bugs in the PR: an assertion when a request finishes mid-load, a wrong save boundary when only a later batch fails, and a reused block id failing another request. The author added my two fix commits and all three cases then passed on CPU. Not run on a GPU.", "desc_ko": "#69058에서 만든 제 Test로 이 PR에서 HF3FS Load 실패 결함 세 가지를 찾았습니다. Load 중에 요청이 끝나면 Assertion이 나고 뒤쪽 Batch만 실패하면 저장 경계가 틀리고 재사용된 Block ID가 다른 요청을 실패로 만들었습니다. 작성자가 제 수정 Commit 2개를 PR에 넣었고 그 뒤 세 경우 모두 CPU에서 통과했습니다. GPU에서는 돌리지 않았습니다.", "desc_ja": "#69058 で作った私の Test でこの PR の HF3FS Load 失敗の不具合を 3 つ見つけました。Load 中にRequestが終わると Assertion になって後ろの Batch だけが失敗すると保存の境界がずれて再利用された Block ID が別のRequestを失敗にしていました。作者が私の修正 Commit 2 つを PR に入れました。その後 3 つとも CPU で通りました。GPU では実行していません。"},
        {"repo": "llm-d/llm-d-router", "number": 1598, "post": "open-source/llm-d-router-burst-pilot-inconclusive.html", "date": "2026-11-22", "github": "https://github.com/llm-d/llm-d-router/issues/1598", "author": "elevran", "evidence": "https://github.com/llm-d/llm-d-router/issues/1598#issuecomment-7179317697", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/1598#issuecomment-7076295278"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/1598#issuecomment-7179317697"}], "title": "Ran a single-seed pilot of #4313 on four A10Gs and reported it as inconclusive", "title_ko": "A10G 네 장에서 #4313의 단일 Seed Pilot을 돌리고 판단할 수 없는 결과로 보고함", "title_ja": "A10G 4 枚で #4313 の単一 Seed の Pilot を実行し、判断できない結果として報告", "desc": "Reported a single-seed pilot as inconclusive: the busiest engine on four A10Gs with one idle engine took 21.3 of 64 requests with the baseline profile, 21.0 with #4313 and 16.0 with round-robin. One seed cannot separate that shift from noise. The default profile and the planned main run were not done.", "desc_ko": "Seed 하나로 돌린 사전 실험을 결론 없음으로 보고했습니다. Engine 하나가 비어 있는 A10G 4장에서 가장 바쁜 Engine이 받은 요청은 64개 중 기준 Profile 21.3, #4313 21.0, Round-Robin 16.0이었고 Seed 하나로는 이 차이를 Noise와 구분할 수 없습니다. 기본 Profile과 예정했던 본 실험은 돌리지 않았습니다.", "desc_ja": "1 Seed で行った予備実験を結論なしとして報告しました。Engine が 1 つ空いている A10G 4 枚で最も忙しい Engine が受けたRequestは 64 中で基準 Profile は 21.3、#4313 は 21.0、Round-Robin は 16.0 でした。1 Seed ではこの差を Noise と区別できません。既定の Profile と予定していた本実験は行っていません。"},
        {"repo": "sgl-project/sglang", "number": 52056, "post": "open-source/sglang-bootstrap-room-binding-review.html", "date": "2026-11-21", "github": "https://github.com/sgl-project/sglang/pull/52056", "author": "QNan0513", "evidence": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7062499214", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7062499214"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/pull/52056#issuecomment-7072806729"}, {"label": "a20bc9df", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/a20bc9df735c01ee268e15559c5829f3f2e2cf1f"}, {"label": "060c4bc6", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/060c4bc64fdb169a1b95219ef1e95235f7b66417"}, {"label": "d4896bb7", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/d4896bb7eeab60c71b8374c833a52c9a248bc20f"}, {"label": "4b8d4f09", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/4b8d4f09b45f4608f00054be114f366e9112467d"}, {"label": "d7ed4c6c", "url": "https://github.com/sgl-project/sglang/pull/52056/commits/d7ed4c6c0066e6350377eac769b3231112326ec4"}, {"label": "#57717", "url": "https://github.com/sgl-project/sglang/pull/57717"}], "coauthored": true, "title": "Checked the bootstrap room binding on CPU and contributed five fix and test commits", "title_ko": "Bootstrap Room Binding을 CPU에서 검증하고 수정 및 Test Commit 5개를 기여함", "title_ja": "Bootstrap Room のBindingを CPU で検証し、修正とTestのCommit 5 件を提供", "desc": "Found four gaps in the bootstrap room binding with CPU tests. Examples are inputs missing from the transfer fingerprint and a duplicate sender failing the owner's room. Five of my commits are in the PR with fixes and tests for some of them. The disaggregation unit tests pass except 14 environment-only failures seen before; no GPU end-to-end run. My receiver patch from this review, which makes a second receiver for a live room fail alone, later went into sohom-cs's #57717 as a commit that credits me as co-author. That PR is still open.", "desc_ko": "CPU Test로 Bootstrap Room 연결에서 빈틈 네 가지를 찾았습니다. 전송 Fingerprint에 빠진 입력, 중복 Sender가 원래 주인의 Room을 실패로 만드는 문제 등입니다. 그중 일부의 수정과 Test를 담은 제 Commit 5개가 PR에 들어갔습니다. Disaggregation Unit Test는 전부터 있던 환경 관련 실패 14개를 빼면 통과하며 GPU End-to-End 검증은 하지 않았습니다. 이 Review에서 만든 Receiver Patch(살아 있는 Room에 두 번째 Receiver가 오면 그것만 실패)는 이후 sohom-cs의 #57717에 저를 공동 작성자로 올린 Commit으로 들어갔습니다. 그 PR은 아직 열려 있습니다.", "desc_ja": "CPU の Test で Bootstrap Room の結び付けに 4 つの抜けを見つけました。転送 Fingerprint に入っていない入力や重複した Sender が元の持ち主の Room を失敗にする問題などです。そのうち一部の修正と Test を含む私の Commit 5 つが PR に入りました。Disaggregation の Unit Test は以前からある環境由来の失敗 14 件を除いて通って GPU の End-to-End 検証はしていません。このReviewで作った Receiver の Patch (生きている Room に 2 つ目の Receiver が来るとそれだけが失敗) は後に sohom-cs の #57717 に私を共同作成者にした Commit として入りました。その PR はまだ開いています。"},
        {"repo": "sgl-project/sglang", "number": 51980, "post": "open-source/sglang-bootstrap-room-commit-repro.html", "date": "2026-11-21", "github": "https://github.com/sgl-project/sglang/issues/51980", "author": "guesswhoami-ship-it", "evidence": "https://github.com/sgl-project/sglang/issues/51980#issuecomment-7058682452", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/issues/51980#issuecomment-7058682452"}], "title": "Reproduced in a CPU unit test that the commit step checks only the room", "title_ko": "Commit 단계가 Room만 확인한다는 것을 CPU Unit Test로 재현함", "title_ja": "Commit の段階が Room しか確認しないことを CPU の Unit Test で再現した", "desc": "Reproduced on main with a CPU unit test that the commit step checks only the bootstrap room and so in the issue's order request B's decode commits request A's first token. Showed that a duplicate-live-room check cannot catch this order and proposed a per-request fingerprint. Work continued on #52056.", "desc_ko": "Commit 단계가 Bootstrap Room만 확인해서 Issue의 순서대로면 요청 B의 Decode가 요청 A의 첫 Token을 Commit한다는 것을 main에서 CPU Unit Test로 재현했습니다. 살아 있는 Room의 중복 검사만으로는 이 순서를 잡을 수 없음을 보이고 요청별 Fingerprint를 제안했습니다. 이후 작업은 #52056에서 이어졌습니다.", "desc_ja": "Commit の段階が Bootstrap Room しか確認しないため Issue の順ではRequest B の Decode がRequest A の最初の Token を Commit することを main で CPU の Unit Test により再現しました。生きている Room の重複検査だけではこの順を捕まえられないことを示してRequestごとの Fingerprint を提案しました。その後の作業は #52056 で続きました。"},
        {"repo": "vllm-project/vllm", "number": 69058, "post": "open-source/vllm-hf3fs-failed-load-tests.html", "date": "2026-11-21", "github": "https://github.com/vllm-project/vllm/issues/69058", "author": "guesswhoami-ship-it", "evidence": "https://github.com/vllm-project/vllm/issues/69058#issuecomment-7058626846", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/69058#issuecomment-7058541417"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/69058#issuecomment-7058626846"}], "title": "Ran new HF3FS failed-load tests against main and a local fix on CPU", "title_ko": "새 HF3FS Load 실패 Test를 CPU에서 main과 Local 수정본에 돌림", "title_ja": "HF3FS の Load 失敗に関する新しいTestを CPU 上で main とLocalの修正版に対して実行", "desc": "Found two more gaps in the HF3FS load path: a failure in any batch but the last was lost and the recompute policy retried a request with 0 computed tokens without end. On CPU the new tests failed on main and passed with a local fix. The CUDA-only first-batch case ran on CPU with a stub.", "desc_ko": "HF3FS Load 경로에서 빈틈 두 가지를 더 찾았습니다. 마지막이 아닌 Batch의 실패는 사라졌고 Recompute 정책은 계산된 Token이 0인 요청을 끝없이 다시 시도했습니다. CPU에서 새 Test는 main에서 실패하고 Local 수정으로 통과했습니다. CUDA 전용인 첫 Batch 실패 경우는 Stub을 넣어 CPU에서 돌렸습니다.", "desc_ja": "HF3FS の Load 経路でさらに 2 つの抜けを見つけました。最後以外の Batch の失敗は消えて Recompute Policyは計算済み Token が 0 のRequestを終わりなく再試行していました。CPU で新しい Test は main で失敗してLocalの修正で通りました。CUDA 専用の最初の Batch が失敗する場合は Stub を入れて CPU で実行しました。"},
        {"repo": "LMCache/LMCache", "number": 6778, "post": "open-source/lmcache-gdn-boundary-block-race-a10g.html", "date": "2026-11-21", "github": "https://github.com/LMCache/LMCache/issues/6778", "author": "cmartins88", "evidence": "https://github.com/LMCache/LMCache/issues/6778#issuecomment-7056258840", "links": [{"k": "comment", "url": "https://github.com/LMCache/LMCache/issues/6778#issuecomment-7056258840"}], "title": "Reproduced the GDN boundary block reuse race on upstream vLLM and LMCache with an A10G", "title_ko": "A10G에서 upstream vLLM과 LMCache로 GDN 경계 Block 재사용 경합을 재현함", "title_ja": "A10G 上で upstream の vLLM と LMCache を使い、GDN 境界 Block の再利用の競合を再現", "desc": "Reproduced the GDN boundary-block reuse race on an A10G: vLLM frees a boundary block and gives it back to the same request about 0.1 ms later while LMCache's store still lists it. 0 of 3 runs matched with a test-only 500 ms delay; the control matched 3 of 3. This shows the race exists but not how often it occurs or that it caused the reported failures.", "desc_ko": "GDN 경계 Block 재사용 경합을 A10G에서 재현했습니다. vLLM은 경계 Block을 풀고 약 0.1 ms 뒤 같은 요청에 다시 주는데 LMCache의 저장 목록에는 그 Block이 남아 있습니다. Test용 500 ms 지연을 넣으면 3번 중 0번 일치했고 대조군은 3번 모두 일치했습니다. 경합이 있다는 것을 보인 것이고 얼마나 자주 일어나는지나 보고된 실패의 원인인지는 아닙니다.", "desc_ja": "GDN の境界 Block 再利用の競合を A10G で再現しました。vLLM は境界 Block を解放して約 0.1 ms 後に同じRequestへ戻しますが LMCache の保存一覧にはその Block が残っています。Test 用の 500 ms の遅延を入れると 3 回中 0 回一致して対照は 3 回とも一致しました。競合があることを示したもので頻度や報告された失敗の原因かどうかではありません。"},
        {"repo": "huggingface/lerobot", "number": 4293, "post": "open-source/lerobot-compile-warmup-unbounded-retry.html", "date": "2026-11-20", "review": true, "github": "https://github.com/huggingface/lerobot/pull/4293", "author": "krmayn", "evidence": "https://github.com/huggingface/lerobot/pull/4293#pullrequestreview-5988184426", "links": [{"k": "review", "url": "https://github.com/huggingface/lerobot/pull/4293#pullrequestreview-5988184426"}], "title": "Reproduced a camera timeout during compile warmup without hardware and found an unbounded retry", "title_ko": "Hardware 없이 Compile Warm-up 중 Camera Timeout을 재현해 상한 없는 재시도를 찾음", "title_ja": "HardwareなしでCompileのWarm-up中のCamera Timeout を再現し、上限のない再試行を見つけた", "desc": "Simulated the compile-warmup stall without hardware: on main a 1.5 s stall timed out 3 of 3 times and the PR finished warmup 3 of 3. In the same simulation a camera that stops for good was still being retried after 240 attempts in 8 s and the moment right after ready flips crashed 5 of 5 times.", "desc_ko": "Hardware 없이 Compile Warmup 중의 멈춤을 Simulation했습니다. main에서는 1.5 s 멈춤이 3번 모두 Timeout났고 PR은 3번 모두 Warmup을 마쳤습니다. 같은 Simulation에서 아예 멈춘 Camera는 8 s 동안 240번을 시도한 뒤에도 계속 재시도됐고 Ready로 바뀐 직후에는 5번 모두 Crash가 났습니다.", "desc_ja": "Hardware なしで Compile Warmup 中の停止を Simulation しました。main では 1.5 s の停止が 3 回とも Timeout になって PR は 3 回とも Warmup を終えました。同じ Simulation で完全に止まった Camera は 8 s で 240 回試した後も再試行が続き Ready に変わった直後には 5 回とも Crash しました。"},
        {"repo": "sgl-project/sglang", "number": 51628, "post": "open-source/sglang-mamba2-serving-compile-repro.html", "date": "2026-11-20", "github": "https://github.com/sgl-project/sglang/issues/51628", "author": "leejnau", "evidence": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7058736716", "links": [{"k": "comment", "url": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7031388697"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7058736716"}, {"k": "retest", "url": "https://github.com/sgl-project/sglang/issues/51628#issuecomment-7088932607"}], "title": "Reproduced serving-time Mamba2 kernel compiles on an A10G after a first attempt on an L4 did not", "title_ko": "L4에서는 재현되지 않던 Serving 중 Mamba2 Kernel Compile을 A10G에서 재현함", "title_ja": "L4 では再現しなかったServing中の Mamba2 KernelのCompileを A10G で再現", "desc": "Reproduced on an A10G with Nemotron-H-4B what an earlier L4 attempt could not: 53 Mamba2 kernel compiles after ready and a first-burst TTFT p99 of 83.0 s. Traced a second autotune to three optional pointer arguments that were None at startup; a narrower prewarm cut compiles from 53 to 19. Testing moved to #51984. The issue was closed when #51984 merged.", "desc_ko": "앞서 L4에서는 재현되지 않던 현상을 A10G와 Nemotron-H-4B로 재현했습니다. Ready 이후 Mamba2 Kernel Compile이 53회였고 첫 Burst의 TTFT p99는 83.0 s였습니다. 두 번째 Autotune은 시작할 때 None이던 선택 Pointer 인자 3개 때문임을 찾았고 범위를 좁힌 Prewarm으로 Compile이 53회에서 19회로 줄었습니다. Test는 #51984로 옮겨 이어졌습니다. Issue는 #51984가 병합되면서 닫혔습니다.", "desc_ja": "先に L4 では再現しなかった現象を A10G と Nemotron-H-4B で再現しました。Ready 後の Mamba2 Kernel の Compile は 53 回で最初の Burst の TTFT p99 は 83.0 s でした。2 回目の Autotune は起動時に None だった省略可能な Pointer 引数 3 つが原因だと突き止めて範囲を絞った Prewarm で Compile は 53 回から 19 回に減りました。Test は #51984 に移って続きました。Issue は #51984 のMergeで閉じられました。"},
        {"repo": "ros-industrial/ros2_canopen", "number": 464, "post": "open-source/ros2-canopen-uninitialised-controlword-repro.html", "date": "2026-11-20", "github": "https://github.com/ros-industrial/ros2_canopen/issues/464", "author": "m5p3nc3r", "evidence": "https://github.com/ros-industrial/ros2_canopen/issues/464#issuecomment-7031560798", "links": [{"k": "comment", "url": "https://github.com/ros-industrial/ros2_canopen/issues/464#issuecomment-7031560798"}], "title": "Reproduced uninitialised CiA 402 driver state on a virtual CAN bus and traced it with valgrind", "title_ko": "가상 CAN Bus에서 초기화되지 않은 cia402 Driver 상태를 재현하고 valgrind로 추적함", "title_ja": "仮想 CAN Bus で未初期化の cia402 Driver状態を再現し、valgrind で追跡", "desc": "Reproduced on a virtual CAN bus that the CiA 402 driver sends an uninitialised control word until the init service is called (670 frames) and traced the bytes with valgrind from the Motor402 allocation to the CAN socket. Default member initialisers fixed it with 0 valgrind errors. No hardware was used. My PR #467 was closed in favour of #475 which sets the same initial values. #475 credits my candump and valgrind results in its description and its merge closed the issue on 2026-12-26.", "desc_ko": "가상 CAN Bus에서 CiA 402 Driver가 Init Service가 불리기 전까지 초기화되지 않은 Control Word를 보낸다는 것(670 Frame)을 재현하고 valgrind로 그 Byte를 Motor402 할당부터 CAN Socket까지 추적했습니다. Member 기본 초기값을 넣자 고쳐졌고 valgrind 오류는 0이었습니다. Hardware는 쓰지 않았습니다. 제 PR #467은 같은 초기값을 넣는 #475로 대신하기로 하고 닫았습니다. #475 설명에는 제 candump와 valgrind 결과가 제 이름과 함께 실렸고 2026-12-26 그 PR이 병합되며 Issue가 닫혔습니다.", "desc_ja": "仮想 CAN Bus で CiA 402 Driver が Init Service が呼ばれるまで初期化されていない Control Word を送ること(670 Frame)を再現して valgrind でその Byte を Motor402 の確保から CAN Socket まで追いました。Member の既定初期値を入れると直って valgrind のErrorは 0 でした。Hardware は使っていません。 私の PR #467 は同じ初期値を入れる #475 に任せることにして閉じました。#475 の説明には私の candump と valgrind の結果が私の名前とともに載り 2026-12-26 にその PR がMergeされて Issue が閉じました。"},
        {"repo": "vllm-project/vllm", "number": 68757, "post": "open-source/vllm-empty-sequence-chunk-index-a10g.html", "date": "2026-11-19", "github": "https://github.com/vllm-project/vllm/pull/68757", "author": "chessing234", "evidence": "https://github.com/vllm-project/vllm/pull/68757#issuecomment-7025189887", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/68757#issuecomment-7025189887"}], "title": "Ran the #68414 reproducer against the chunk numbering change on an A10G", "title_ko": "A10G에서 #68414 재현 Code로 Chunk 번호 수정을 Kernel 수준에서 확인함", "title_ja": "A10G で #68414 の再現Codeを使い Chunk 番号の修正をKernel単位で確認", "desc": "Ran the #68414 reproducer on an A10G: chunk_gated_delta_rule left 70 output tokens unwritten and returned a NaN state with an empty sequence in cu_seqlens. With the PR's chunk numbering change output and state matched the call without the empty sequence. I had prepared the same fix and left it to this PR.", "desc_ko": "A10G에서 #68414 재현 Code를 돌렸습니다. cu_seqlens에 빈 Sequence가 있으면 chunk_gated_delta_rule이 출력 Token 70개를 쓰지 않았고 State는 NaN이었습니다. PR의 Chunk 번호 변경을 넣으면 출력과 State가 빈 Sequence 없이 부른 결과와 같았습니다. 저도 같은 수정을 준비했지만 이 PR에 맡겼습니다.", "desc_ja": "A10G で #68414 の再現Codeを実行しました。cu_seqlens に空の Sequence があると chunk_gated_delta_rule は出力 Token 70 個を書かず State は NaN でした。PR の Chunk 番号の変更を入れると出力と State は空の Sequence なしで呼んだ結果と一致しました。同じ修正を用意していましたがこの PR に任せました。"},
        {"repo": "vllm-project/aibrix", "number": 3509, "post": "open-source/aibrix-metric-failure-hold-kind-replay.html", "date": "2026-11-19", "github": "https://github.com/vllm-project/aibrix/pull/3509", "author": "AarnavNoble", "evidence": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7004694414", "links": [{"k": "comment", "url": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7004694414"}, {"k": "retest", "url": "https://github.com/vllm-project/aibrix/pull/3509#issuecomment-7035421221"}], "title": "Replayed the metric-failure scale-down hold on kind for KPA and APA, twice", "title_ko": "kind에서 KPA와 APA의 Metric 장애 중 Scale-down 보류를 두 차례 검증함", "title_ja": "kind 上で KPA と APA の Metric 障害時の Scale-down 保留を 2 回検証", "desc": "Replayed the metric-failure scale-down on kind for KPA and APA: with the annotation scale-down was held at 4 pods in both. Reported five issues such as the new warning crowding out other events (27 of 54 reached the API server) and gauges not updating when every source fails. One run per case. The PR was merged.", "desc_ko": "Metric 실패로 인한 Scale-down을 kind에서 KPA와 APA로 다시 돌렸습니다. Annotation이 있으면 두 전략 모두 Pod 4개에서 Scale-down이 멈췄습니다. 새 경고가 다른 Event를 밀어내는 문제(54개 중 27개만 API Server에 도착)와 모든 Source가 실패하면 Gauge가 갱신되지 않는 문제 등 다섯 가지를 보고했습니다. 경우마다 한 번씩 돌렸습니다. PR은 병합됐습니다.", "desc_ja": "Metric の失敗による Scale-down を kind で KPA と APA について再現しました。Annotation があると両方の戦略で Pod 4 つのまま Scale-down が止まりました。新しい警告がほかの Event を押し出す問題(54 件中 27 件だけが API Server に届いた)やすべての Source が失敗すると Gauge が更新されない問題など 5 つを報告しました。各Case 1 回の実行です。PR はMergeされました。"},
        {"repo": "kubernetes/kubernetes", "number": 142885, "post": "open-source/kubernetes-swap-limit-decrease-two-outcomes.html", "date": "2026-11-19", "github": "https://github.com/kubernetes/kubernetes/pull/142885", "author": "ajaysundark", "evidence": "https://github.com/kubernetes/kubernetes/pull/142885#issuecomment-7009845573", "links": [{"k": "comment", "url": "https://github.com/kubernetes/kubernetes/pull/142885#issuecomment-7009845573"}], "title": "Tested swap limit decreases on a single-node cluster and found two failure outcomes", "title_ko": "단일 Node Cluster에서 Swap Limit 축소를 시험해 두 가지 실패 양상을 확인함", "title_ja": "単一 Node のClusterで Swap Limit の縮小を試し、2 種類の失敗を確認", "desc": "Found two failure outcomes when lowering limits.swap on a running pod: a resize sent after the workload settled stayed in error with swap usage unchanged (3 of 3); one sent right after allocation set swap.max below current usage (5 of 5). Single-node cluster with cgroup v2. The PR was merged.", "desc_ko": "실행 중인 Pod의 limits.swap을 낮출 때 두 가지 실패를 찾았습니다. Workload가 안정된 뒤 보내면 Resize가 오류 상태로 남고 Swap 사용량은 그대로였습니다(3번 모두). 할당 직후에 보내면 swap.max가 현재 사용량보다 낮게 설정됐습니다(5번 모두). cgroup v2 단일 Node Cluster에서 돌렸습니다. PR은 병합됐습니다.", "desc_ja": "実行中の Pod の limits.swap を下げるときの 2 種類の失敗を見つけました。Workload が落ち着いた後に送ると Resize がErrorのまま残って Swap の使用量は変わりませんでした(3 回とも)。割り当て直後に送ると swap.max が現在の使用量より低く設定されました(5 回とも)。cgroup v2 の単一 Node Cluster で実行しました。PR はMergeされました。"},
        {"repo": "llm-d/llm-d-router", "number": 2881, "post": "open-source/llm-d-router-flow-control-release-reject-repro.html", "date": "2026-11-19", "github": "https://github.com/llm-d/llm-d-router/issues/2881", "author": "jtechapps", "evidence": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7011245663", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7008278993"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7011245663"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7452023806"}, {"k": "retest", "url": "https://github.com/llm-d/llm-d-router/issues/2881#issuecomment-7453250780"}], "title": "Reproduced flow-control releases rejected by the filter on kind and measured a re-queue branch", "title_ko": "kind에서 Flow Control이 내보낸 요청을 Filter가 거절하는 현상을 재현하고 Re-queue Branch를 측정함", "title_ja": "kind 上で Flow Control が送り出したRequestを Filter が拒否する現象を再現し、Re-queue の Branch を測定", "desc": "Reproduced on kind that flow control released requests the filter then rejected: 1,803 and 1,313 of 2,880 in tokens and hybrid modes. Then implemented a re-queue step and measured it: 429s stayed about the same (1,810 → 1,802 and 1,311 → 1,369). Re-queue alone therefore does not help. Simulator and one EPP replica.", "desc_ko": "Flow Control이 내보낸 요청을 Filter가 다시 거부하는 현상을 kind에서 재현했습니다. Tokens Mode에서 2,880개 중 1,803개였고 Hybrid Mode에서는 1,313개였습니다. 이어 다시 Queue에 넣는 단계를 구현해 쟀지만 429는 거의 그대로였습니다(1,810 → 1,802, 1,311 → 1,369). 그 단계만으로는 줄지 않았습니다. Simulator와 EPP Replica 하나로 돌렸습니다.", "desc_ja": "Flow Control が送り出したRequestを Filter が改めて拒否する現象を kind で再現しました。Tokens Mode では 2,880 件中 1,803 件でした。Hybrid Mode では 1,313 件でした。続いて Queue に戻す段階を実装して測りましたが 429 はほぼ同じでした(1,810 → 1,802、1,311 → 1,369)。その段階だけでは減りませんでした。Simulator と EPP Replica 1 つで実行しました。"},
        {"repo": "vllm-project/vllm", "number": 56172, "post": "open-source/vllm-render-size-only-generate-ttft.html", "date": "2026-11-19", "github": "https://github.com/vllm-project/vllm/issues/56172", "author": "capri-xiyue", "evidence": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7155468499", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7010280059"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7089554516"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7155468499"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7162949139"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7169379034"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/56172#issuecomment-7219416550"}, {"label": "PR #70236", "url": "https://github.com/vllm-project/vllm/pull/70236"}], "title": "Measured size-only multimodal rendering on CPU and its effect on generate TTFT on an A10G", "title_ko": "크기 정보만 쓰는 Multimodal Render를 CPU에서 측정하고 A10G에서 Generate TTFT에 주는 영향을 측정함", "title_ja": "Size情報だけを使う Multimodal Render を CPU で測定し、A10G で Generate の TTFT への影響を測定", "desc": "Measured a size-only multimodal render path: server CPU per request fell from 195 to 80 ms for four 1080p images with identical render responses across 36 setups. On an A10G payload-less renders raised generate TTFT from about 1.4 s to 21.4–21.8 s while a metadata-only branch kept it at 1.4 s. Opened #70236.", "desc_ko": "크기만 계산하는 Multimodal Render 경로를 쟀습니다. 1080p Image 4장 기준 요청당 Server CPU가 195 ms에서 80 ms로 줄었고 36개 설정에서 Render 응답은 같았습니다. A10G에서는 Payload 없는 Render가 Generate TTFT를 약 1.4 s에서 21.4–21.8 s로 늘렸고 Metadata만 보내는 Branch는 1.4 s를 유지했습니다. #70236을 열었습니다.", "desc_ja": "Sizeだけを計算する Multimodal Render の経路を測りました。1080p 画像 4 枚でRequestあたりの Server CPU は 195 ms から 80 ms に減って 36 の設定で Render の応答は同じでした。A10G では Payload なしの Render が Generate の TTFT を約 1.4 s から 21.4–21.8 s に増やして Metadata だけを送る Branch は 1.4 s を保ちました。#70236 を出しました。"},
        {"repo": "kubernetes-sigs/node-readiness-controller", "number": 362, "post": "open-source/node-readiness-controller-silent-taint-failure-events.html", "date": "2026-11-19", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362", "author": "Sreejesh06", "evidence": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362#issuecomment-6997537729", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362#issuecomment-6997537729"}], "title": "Reproduced silent taint failures on kind and counted the Events the proposed fix emits", "title_ko": "kind에서 조용한 Taint 실패를 재현하고 제안된 수정이 남기는 Event 수를 셈", "title_ja": "kind 上で記録されない Taint の失敗を再現し、提案された修正が出す Event の数を集計", "desc": "Reproduced on kind that a failed taint patch leaves no Event on the rule and keeps the node schedulable for about 11 minutes. With the proposed fix 7 minutes of the same failure produced 17 reconciler errors but only 2 Events because client-go groups repeats into a series.", "desc_ko": "Taint Patch가 실패하면 Rule에 Event가 남지 않고 Node가 약 11분 동안 Scheduling 가능한 상태로 남는 것을 kind에서 재현했습니다. 제안된 수정을 넣고 같은 실패를 7분 동안 일으키자 Reconciler 오류는 17번인데 Event는 2개뿐이었습니다. client-go가 반복을 Series 하나로 묶기 때문입니다.", "desc_ja": "Taint の Patch が失敗すると Rule に Event が残らず Node が約 11 分間 Scheduling 可能なまま残ることを kind で再現しました。提案された修正を入れて同じ失敗を 7 分間起こすと Reconciler のErrorは 17 回なのに Event は 2 件だけでした。client-go が繰り返しを 1 つの Series にまとめるためです。"},
        {"repo": "kubernetes-sigs/dra-driver-nvidia-gpu", "number": 1278, "post": "open-source/dra-gpu-stale-checkpoint-no-repro-a10g.html", "date": "2026-11-19", "github": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278", "author": "gprocunier", "evidence": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278#issuecomment-7012582145", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278#issuecomment-7012582145"}], "title": "Ran the stale-checkpoint reproducer on an A10G and did not reproduce the leak", "title_ko": "A10G에서 남은 Checkpoint 재현 절차를 돌렸으나 누수가 재현되지 않음", "title_ja": "A10G で残存 Checkpoint の再現手順を実行し、Leakは再現しないことを確認", "desc": "Did not reproduce the leak on an A10G with kind: in 3 of 3 runs the kubelet retried unprepare while the plugin was down and the checkpoint entry was gone at the first read after it returned. Suggested that the original environment may lose the kubelet's record for example through a kubelet restart, node reboot or lost DRA checkpoint; those cases were not tested.", "desc_ko": "A10G와 kind로는 누수가 재현되지 않았습니다. 3번 모두 Plugin이 내려가 있는 동안 kubelet이 Unprepare를 다시 시도했고 Plugin이 돌아온 뒤 처음 읽었을 때 Checkpoint 항목은 없었습니다. 원래 환경에서 kubelet Restart, Node 재부팅, DRA Checkpoint 손실 같은 이유로 kubelet의 기록이 사라졌을 수 있다고 제시했지만 그 경우는 시험하지 않았습니다.", "desc_ja": "A10G と kind ではLeakは再現しませんでした。3 回とも Plugin が落ちている間 kubelet が Unprepare を再試行して Plugin が戻った後の最初の読み取りで Checkpoint の項目はありませんでした。元の環境では kubelet の Restart、Node の再起動、DRA Checkpoint の消失などで kubelet の記録が失われた可能性を示しましたがその場合は試していません。"},
        {"repo": "vllm-project/vllm", "number": 67811, "post": "open-source/vllm-adaptive-prefill-a10g-stall.html", "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/pull/67811", "author": "matrixarkai", "evidence": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967453629", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967453629"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6967700360"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-6968495394"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67811#issuecomment-7347763934"}], "title": "Benchmarked the adaptive prefill budget on an A10G and observed where it stalled", "title_ko": "A10G에서 Adaptive Prefill Budget을 Benchmark하고 멈추는 지점을 관찰함", "title_ja": "A10G で Adaptive Prefill Budget を Benchmark し、止まる箇所を観察した", "desc": "On an A10G the fixed 512 threshold cut short-request TTFT p95 from 1,501 to 836 ms against 1,024 but the adaptive budget did not finish warm-up within the 130 s timeout. A traced run showed the 4 long prompts advancing one token per step. A CPU simulation stalled with async scheduling but not with sync.", "desc_ko": "A10G에서 고정 512 Threshold는 1,024 대비 짧은 요청의 TTFT p95를 1,501 ms에서 836 ms로 줄였지만 Adaptive Budget은 130 s Timeout 안에 Warm-up을 끝내지 못했습니다. 추적한 실행에서는 긴 Prompt 4개가 Step마다 Token 하나씩만 나아갔습니다. CPU Simulation은 Async Scheduling에서 멈추고 Sync에서는 멈추지 않았습니다.", "desc_ja": "A10G で固定の 512 Threshold は 1,024 に比べ短いRequestの TTFT p95 を 1,501 ms から 836 ms に減らしましたが Adaptive Budget は 130 s の Timeout 内に Warm-up を終えられませんでした。追跡した実行では長い Prompt 4 つが Step ごとに 1 Token ずつしか進みませんでした。CPU の Simulation は Async Scheduling で止まって Sync では止まりませんでした。"},
        {"repo": "vllm-project/vllm", "number": 65584, "post": "open-source/vllm-swa-backoff-reverse-pull-cap.html", "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/pull/65584", "author": "Aravind0403", "evidence": "https://github.com/vllm-project/vllm/pull/65584#issuecomment-6972041093", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65584#issuecomment-6972041093"}], "title": "Found the sliding-window backoff patch fails on current main and the reverse pull still rewinds", "title_ko": "Sliding-Window Backoff Patch가 현재 main에서 실패하고 역방향 Pull은 여전히 되감긴다는 것을 찾음", "title_ja": "Sliding-Window Backoff のPatchが今の main で失敗し、逆方向の Pull はまだ巻き戻ることを見つけた", "desc": "On current main the patch made the NIXL connector fail at startup with AttributeError for every model. With a working sliding-window check the window test failed 3 times without the source change and passed 48 with it but the reverse pull still failed. Capping that load one token below the prompt left no failing N in the test and I shared it.", "desc_ko": "현재 main에서 이 Patch는 모든 Model에서 NIXL Connector가 시작할 때 AttributeError를 내게 했습니다. 동작하는 Sliding-Window 검사로 바꾸면 Window Test는 Source 변경 없이 3번 실패하고 변경이 있으면 48번 통과했지만 역방향 Pull은 여전히 실패했습니다. 그 Load를 Prompt보다 Token 하나 적게 제한하자 Test에서 실패하는 N이 없어졌고 이 Test를 공유했습니다.", "desc_ja": "今の main でこのPatchはすべての Model で NIXL Connector の起動時に AttributeError を起こしました。動く Sliding-Window の検査に替えると Window の Test は Source の変更なしで 3 回失敗して変更ありで 48 回通りましたが逆方向の Pull はまだ失敗しました。その Load を Prompt より 1 Token 少なく制限すると Test で失敗する N はなくなりました。その Test を共有しました。"},
        {"repo": "vllm-project/vllm", "number": 68411, "post": "open-source/vllm-top-p-underflow-three-states.html", "date": "2026-11-18", "github": "https://github.com/vllm-project/vllm/issues/68411", "author": "jeffchen006", "evidence": "https://github.com/vllm-project/vllm/issues/68411#issuecomment-7075445739", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/68411#issuecomment-6981421076"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/issues/68411#issuecomment-7075445739"}], "title": "Ran the top-p underflow reproducer under the Triton interpreter on three code states", "title_ko": "Top-p Underflow 재현 Code를 Triton Interpreter에서 세 가지 Code 상태로 돌림", "title_ja": "Top-p の Underflow 再現Codeを Triton Interpreter で 3 つのCode状態に対して実行", "desc": "Under the Triton interpreter main and #60104 kept all 8,192 tokens per row for top-p 0.5 while #66792 kept 1 and matched a float64 reference. #60104's guard never runs here because exp underflows to 0 before a block maximum can exceed its reference value. Offered the reproducer as a regression test for #66792.", "desc_ko": "Triton Interpreter에서 top-p 0.5일 때 main과 #60104는 행마다 8,192개 Token을 모두 남겼고 #66792는 float64 기준값과 같게 1개만 남겼습니다. 여기서는 Block 최댓값이 기준값을 넘기 전에 exp가 0으로 Underflow되므로 #60104의 Guard가 실행되지 않습니다. 재현 Code를 #66792의 Regression Test로 제안했습니다.", "desc_ja": "Triton Interpreter で top-p 0.5 のとき main と #60104 は行ごとに 8,192 Token をすべて残して #66792 は float64 の基準どおり 1 つだけ残しました。ここでは Block の最大値が基準値を超える前に exp が 0 に Underflow するため #60104 の Guard は動きません。再現Codeを #66792 の Regression Test として提案しました。"},
        {"repo": "kvcache-ai/Mooncake", "number": 5585, "post": "open-source/mooncake-tcp-burst-admission-limits.html", "date": "2026-11-18", "github": "https://github.com/kvcache-ai/Mooncake/issues/5585", "author": "AlanFokCo", "evidence": "https://github.com/kvcache-ai/Mooncake/issues/5585#issuecomment-6970700925", "links": [{"k": "comment", "url": "https://github.com/kvcache-ai/Mooncake/issues/5585#issuecomment-6970700925"}], "title": "Reproduced TCP transfer failures under a burst with a loopback stress test on CPU", "title_ko": "CPU Loopback 부하 Test로 Burst 중 TCP 전송 실패를 재현함", "title_ja": "CPU の Loopback 負荷 Test で Burst 中の TCP 転送失敗を再現した", "desc": "In a CPU loopback test of the TCP transfer path 181–238 of 256 burst calls failed with 0.3.13.post1 defaults and follow-up probes failed in 2 of 3 runs. Raising the per-peer limits or using 0.3.14 gave 0 burst failures. Traced those failures to the limits. Which change fixed the probes was not bisected. Not the reporter's two-node GPU setup.", "desc_ko": "TCP 전송 경로를 CPU Loopback으로 시험하자 0.3.13.post1 기본값에서 Burst 호출 256개 중 181–238개가 실패했고 뒤이은 Probe는 3번 중 2번 실패했습니다. Peer별 제한을 올리거나 0.3.14를 쓰면 Burst 실패가 0이었고 그 원인을 이 제한으로 추적했습니다. Probe 실패를 고친 변경은 가려내지 않았습니다. 보고자의 2-Node GPU 환경은 아닙니다.", "desc_ja": "TCP 転送の経路を CPU の Loopback で試すと 0.3.13.post1 の既定値で Burst の呼び出し 256 件中 181–238 件が失敗して続く Probe は 3 回中 2 回失敗しました。Peer ごとの制限を上げるか 0.3.14 を使うと Burst の失敗は 0 でした。その原因をこの制限まで追いました。Probe の失敗を直した変更は特定していません。報告者の 2 Node GPU 環境ではありません。"},
        {"repo": "vllm-project/vllm", "number": 66725, "post": "open-source/vllm-swa-admission-cap-test-port.html", "date": "2026-11-17", "github": "https://github.com/vllm-project/vllm/pull/66725", "author": "drago1234", "evidence": "https://github.com/vllm-project/vllm/pull/66725#issuecomment-6934395864", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/66725#issuecomment-6934395864"}, {"label": "b59c3b2e", "url": "https://github.com/vllm-project/vllm/pull/66725/commits/b59c3b2e9de286686b641541b3f3cb276133efeb"}], "title": "Found the new SWA admission-cap test could not run and ported its setup", "title_ko": "실행되지 않던 SWA Admission Cap Test의 Setup을 이식해 검증함", "title_ja": "実行できない SWA Admission Cap Testの Setup を移植して検証", "desc": "Found that the new SWA admission-cap test stopped with NameError and ported its setup the way the sibling test builds it: on CPU 4 of 4 cases failed at the merge base and passed at the head. Mutating the ref_cnt check failed only the two shared cases and so in this test only they cover ref_cnt > 1. The PR was closed without merging.", "desc_ko": "새 SWA Admission Cap Test가 NameError로 멈추는 것을 찾고 옆 Test가 만드는 방식대로 준비 Code를 옮겼습니다. CPU에서 4개 Case가 Merge Base에서는 모두 실패하고 최신 Commit에서는 모두 통과했습니다. ref_cnt 검사를 바꿔 보면 공유 Case 2개만 실패하므로 이 Test에서 ref_cnt > 1을 확인하는 것은 그 2개뿐입니다. PR은 병합되지 않고 닫혔습니다.", "desc_ja": "新しい SWA Admission Cap の Test が NameError で止まることを見つけて隣の Test と同じ作り方で準備Codeを移しました。CPU で 4 Case は Merge Base ですべて失敗して最新 Commit ですべて通りました。ref_cnt の検査を変えると共有の 2 Case だけが失敗するのでこの Test で ref_cnt > 1 を確かめているのはその 2 つだけです。PR はMergeされずに閉じられました。"},
        {"repo": "vllm-project/vllm", "number": 58420, "post": "open-source/vllm-srpf-a10g-threshold-sweep.html", "date": "2026-11-17", "github": "https://github.com/vllm-project/vllm/pull/58420", "author": "devtyagi3909", "evidence": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6939804174", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6939804174"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6979509406"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/58420#issuecomment-6987224085"}], "title": "Benchmarked SRPF scheduling against fcfs and priority on an A10G", "title_ko": "A10G에서 SRPF Scheduling을 fcfs, priority와 Benchmark로 비교함", "title_ja": "A10G で SRPF Scheduling を fcfs、priority と Benchmark で比較", "desc": "Replayed one trace on an A10G: against fcfs SRPF lowered short-request TTFT p99 from 5,967 to 1,939 ms while long-request completion p95 rose 14% and priority scheduling gave 1,480 ms. A threshold sweep went against the expected direction. One run per arm with async scheduling off.", "desc_ko": "A10G에서 Trace 하나를 다시 돌렸습니다. fcfs 대비 SRPF는 짧은 요청의 TTFT p99를 5,967 ms에서 1,939 ms로 줄였고 긴 요청의 완료 시간 p95는 14% 늘었습니다. Priority Scheduling은 1,480 ms였습니다. Threshold를 바꿔 본 결과는 예상과 반대 방향이었습니다. 조건마다 한 번씩 돌렸고 Async Scheduling은 꺼져 있었습니다.", "desc_ja": "A10G で Trace 1 つを再生しました。fcfs に比べ SRPF は短いRequestの TTFT p99 を 5,967 ms から 1,939 ms に減らして長いRequestの完了時間 p95 は 14% 増えました。Priority Scheduling は 1,480 ms でした。Threshold を変えた結果は予想と逆の向きでした。条件ごとに 1 回の実行で Async Scheduling はオフでした。"},
        {"repo": "ai-dynamo/dynamo", "number": 18726, "post": "open-source/dynamo-planner-heartbeat-idle-scale-down.html", "date": "2026-11-17", "github": "https://github.com/ai-dynamo/dynamo/issues/18726", "author": "tmonty12", "evidence": "https://github.com/ai-dynamo/dynamo/issues/18726#issuecomment-6935044279", "links": [{"k": "comment", "url": "https://github.com/ai-dynamo/dynamo/issues/18726#issuecomment-6935044279"}], "title": "Reproduced the Planner's idle scale-down on busy-worker heartbeats in its decision path, without a GPU", "title_ko": "바쁜 Worker의 Heartbeat로 Planner가 유휴 Scale-down을 하는 것을 결정 경로에서 GPU 없이 재현함", "title_ja": "忙しい Worker の Heartbeat で Planner がIdle Scale-down することを、判断の経路で GPU なしに再現した", "desc": "A pool of 4 workers was scaled to 3 in every mode in the Planner's scaling decision path (driven as its tests do) when each worker's latest frame was a v1.6-style heartbeat; one worker still sending work prevented it. Found that an empty heartbeat cannot tell idle from busy. No end-to-end run.", "desc_ko": "Planner의 Test와 같은 방식으로 Scaling 결정 경로를 돌리자 Worker마다 마지막 Frame이 v1.6 방식 Heartbeat이면 모든 Mode에서 Worker 4개를 3개로 줄이는 결정이 나왔습니다. 일을 보내는 Worker가 하나라도 있으면 줄이지 않았습니다. 빈 Heartbeat로는 유휴와 바쁨을 구분할 수 없다는 것을 찾았습니다. End-to-End 실행은 하지 않았습니다.", "desc_ja": "Planner の Test と同じやり方で Scaling の判断経路を動かすと Worker ごとの最後の Frame が v1.6 形式の Heartbeat ならすべての Mode で Worker 4 つを 3 つに減らす判断が出ました。仕事を送る Worker が 1 つでもあると減らしませんでした。空の Heartbeat ではIdleと忙しい状態を区別できないことを見つけました。End-to-End の実行はしていません。"},
        {"repo": "vllm-project/aibrix", "number": 3439, "post": "open-source/aibrix-failed-metric-scale-down-replay.html", "date": "2026-11-17", "github": "https://github.com/vllm-project/aibrix/issues/3439", "author": "AarnavNoble", "evidence": "https://github.com/vllm-project/aibrix/issues/3439#issuecomment-6980936845", "links": [{"k": "comment", "url": "https://github.com/vllm-project/aibrix/issues/3439#issuecomment-6934865719"}, {"k": "retest", "url": "https://github.com/vllm-project/aibrix/issues/3439#issuecomment-6980936845"}], "title": "Measured vLLM replica start-up on an A10G and replayed a failed metric source scaling a KPA down on kind", "title_ko": "A10G에서 vLLM Replica 기동 시간을 측정하고 kind에서 Metric Source 장애로 KPA가 축소되는 과정을 재현함", "title_ja": "A10G で vLLM Replica の起動時間を測り、kind で Metric Source の障害により KPA が縮小する過程を再現", "desc": "On kind a failed metric source scaled a KPA from 4 to 2 pods 13 s after it went away with a 0 s cooldown or about 5 minutes later with the default. Only the controller log recorded it. Separately measured vLLM start-up on an A10G: a fresh-node image pull took 282–576 s and a cold engine start 125–350 s. The fix #3509 added an opt-in annotation that holds a metric-driven scale-down while a source fails and its merge closed the issue on 2026-11-23.", "desc_ko": "kind에서 Metric Source 하나가 사라지면 KPA가 Pod 4개에서 2개로 줄었습니다. Cooldown 0 s일 때는 13 s 뒤였고 기본값일 때는 약 5분 뒤였으며 이를 남긴 기록은 Controller Log뿐이었습니다. 따로 A10G에서 vLLM 시작 시간도 쟀습니다. 새 Node의 Image Pull은 282–576 s였고 Cache 없는 Engine 시작은 125–350 s였습니다. 수정 PR #3509는 Metric Source가 실패하는 동안 Metric 기반 Scale-down을 보류하는 Opt-in Annotation을 넣었고 2026-11-23 병합되며 Issue가 닫혔습니다.", "desc_ja": "kind で Metric Source が 1 つ消えると KPA が Pod 4 つから 2 つに減りました。減るまでの時間は Cooldown 0 s で 13 s、既定値で約 5 分でした。それを残した記録は Controller の Log だけでした。別に A10G で vLLM の起動時間も測りました。新しい Node の Image Pull は 282–576 s で Cache なしの Engine 起動は 125–350 s でした。 修正 PR #3509 は Metric Source が失敗している間 Metric による Scale-down を保留する Opt-in Annotation を加え 2026-11-23 にMergeされて Issue が閉じました。"},
        {"repo": "kubernetes-sigs/kueue", "number": 18834, "post": "open-source/kueue-cohort-requeue-cycle-tests.html", "date": "2026-11-16", "github": "https://github.com/kubernetes-sigs/kueue/pull/18834", "author": "YevheniiOrlovEngineering", "evidence": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6912393815", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6912393815"}, {"k": "retest", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834#issuecomment-6914232846"}, {"label": "47abcb61", "url": "https://github.com/kubernetes-sigs/kueue/pull/18834/commits/47abcb61013e70684f02005b5334635f13bf4961"}], "coauthored": true, "title": "Verified the cohort requeue fix and wrote three cycle and reparenting test cases", "title_ko": "Cohort Requeue 수정을 검증하고 Cycle과 재배치 Test Case 세 개를 작성함", "title_ja": "Cohort Requeue の修正を検証し、Cycle と付け替えのTest Caseを 3 件作成", "desc": "Confirmed that the three new requeue test cases fail with the parent commit's queue manager and wrote three more: a ClusterQueue moving between cohorts, one moving into a cohort cycle, and a Cohort reparented under its own child. A PR commit credits me as co-author. The PR was merged.", "desc_ko": "새 Requeue Test Case 3개가 부모 Commit의 Queue Manager에서는 실패하는 것을 확인하고 Case 3개를 더 썼습니다. ClusterQueue가 Cohort 사이를 옮기는 경우, Cohort 순환 안으로 옮기는 경우, Cohort가 자기 자식 아래로 옮겨지는 경우입니다. PR의 Commit 하나에 제가 공동 작성자로 올라 있습니다. PR은 병합됐습니다.", "desc_ja": "新しい Requeue の Test Case 3 つが親 Commit の Queue Manager では失敗することを確かめました。さらに 3 Case を書きました。ClusterQueue が Cohort の間を移る場合、Cohort の循環の中へ移る場合、Cohort が自分の子の下に付け替えられる場合です。PR の Commit の 1 つに私が共同作成者として入っています。PR はMergeされました。"},
        {"repo": "llm-d/llm-d-router", "number": 4280, "post": "open-source/llm-d-router-no-usage-prompt-charge-cases.html", "date": "2026-11-16", "github": "https://github.com/llm-d/llm-d-router/pull/4280", "author": "satyamg1620", "evidence": "https://github.com/llm-d/llm-d-router/pull/4280#issuecomment-6912395319", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/pull/4280#issuecomment-6912395319"}], "title": "Ran the prompt-charging tests with and without the fix and tried three extra cases", "title_ko": "Usage가 없는 응답의 Prompt 과금 Test를 수정 전후로 돌리고 추가 Case 3개를 시험함", "title_ja": "Usage のない応答の Prompt 課金 Test を修正の前後で実行し、追加の 3 Case を試した", "desc": "Reverting the fix made both new tests fail (for example 200 charged against 1,650) and the package passed with it. Extra local cases found a body with no tokenized request charged for output only and usage with zero prompt tokens getting no fallback. I raised that as a question. The PR was merged.", "desc_ko": "수정을 되돌리면 새 Test 2개가 모두 실패했습니다(예: 1,650 대신 200 과금). 수정이 있으면 Package Test가 통과했습니다. Local에서 더 시험한 Case에서는 Tokenized Request가 없는 Body가 출력만 과금됐고 Prompt Token이 0인 Usage에는 Fallback이 없었으며 이것이 의도인지 질문했습니다. PR은 병합됐습니다.", "desc_ja": "修正を戻すと新しい Test 2 つがどちらも失敗しました(例: 1,650 の代わりに 200 を課金)。修正ありで Package の Test は通りました。Localで追加した Case では Tokenized Request のない Body が出力だけ課金されて Prompt Token が 0 の Usage には Fallback がありませんでした。それが意図かを質問しました。PR はMergeされました。"},
        {"repo": "vllm-project/vllm", "number": 67385, "post": "open-source/vllm-encoder-deferral-cpu-async-hold.html", "date": "2026-11-16", "github": "https://github.com/vllm-project/vllm/pull/67385", "author": "jjbuck", "evidence": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6912394514", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6912394514"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/67385#issuecomment-6933175724"}], "title": "Found the async tests skipped their path on CPU and reproduced a hold on embedding-free windows", "title_ko": "CPU에서 Async Test가 자기 경로를 타지 않는 것을 찾고 Embedding 없는 구간의 대기를 재현함", "title_ja": "CPU で Async の Test が自分の経路を通らないことを見つけ、Embedding のない区間での待ちを再現した", "desc": "Pointed out that the CPU test config turned async scheduling off so the new async tests skipped their path; restoring it gave 9 passed. In a synthetic LLaVA test a later request with no embeddings left in its window was held after an encoder deferral (baseline 288 tokens and the PR 0). The PR was merged.", "desc_ko": "CPU Test 설정이 Async Scheduling을 꺼서 새 Async Test가 자기 경로를 타지 않는다고 짚었고 다시 켜자 9개가 통과했습니다. 합성 LLaVA Test에서는 Encoder 처리가 미뤄진 뒤 남은 구간에 Embedding이 없는 뒤쪽 요청까지 붙잡혔습니다(기준 288 Token과 PR 0). PR은 병합됐습니다.", "desc_ja": "CPU の Test 設定が Async Scheduling をオフにしていて新しい Async の Test が自分の経路を通らないと指摘してオンに戻すと 9 件通りました。合成した LLaVA の Test では Encoder の先送りの後に残りの区間に Embedding のない後ろのRequestが止められました(基準 288 Token と PR 0)。PR はMergeされました。"},
        {"repo": "vllm-project/vllm", "number": 59963, "post": "open-source/vllm-priority-eviction-decode-stalls.html", "date": "2026-11-16", "github": "https://github.com/vllm-project/vllm/pull/59963", "author": "sudhanshu112233shukla", "evidence": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6909375881", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6909375881"}, {"k": "retest", "url": "https://github.com/vllm-project/vllm/pull/59963#issuecomment-6966397185"}], "title": "Measured decode stalls from same-step priority eviction at the scheduler level", "title_ko": "Scheduler 수준에서 같은 Step 우선순위 Eviction이 만드는 Decode 정체를 측정함", "title_ja": "Scheduler 単位で同一Stepの優先度 Eviction による Decode の停滞を測定", "desc": "With 8 low-priority decodes and priority-0 arrivals on a CPU scheduler test same-step priority eviction cut low-priority decode tokens from 600 to as few as 178 and up to 52 of 75 steps scheduled no low-priority request. At a later head all 24 cases matched the merge base and the stalls no longer appeared. The five repro tests still failed there and in three the higher-priority request was the one preempted.", "desc_ko": "CPU Scheduler Test에서 낮은 우선순위 Decode 8개에 우선순위 0 요청이 들어오면 같은 Step 안의 Priority Eviction이 낮은 우선순위 Decode Token을 600개에서 최소 178개까지 줄였고 75 Step 중 최대 52 Step에서 낮은 우선순위 요청이 하나도 Scheduling되지 않았습니다. 이후 Commit에서는 24개 Case가 모두 Merge Base와 같아 멈춤이 더는 나타나지 않았습니다. 그 Commit에서도 재현 Test 5개는 실패했고 그중 3개는 높은 우선순위 요청이 Preempt됐습니다.", "desc_ja": "CPU の Scheduler Test で低優先度の Decode 8 つに優先度 0 のRequestが来ると同じ Step 内の Priority Eviction が低優先度の Decode Token を 600 から最少 178 まで減らして 75 Step 中最大 52 Step で低優先度のRequestが 1 つも Scheduling されませんでした。後の Commit では 24 Case がすべて Merge Base と同じになり止まりは見られなくなりました。その Commit でも再現 Test 5 つは失敗しました。そのうち 3 つでは高優先度のRequestが Preempt されていました。"},
        {"repo": "kubernetes-sigs/kueue", "number": 12701, "post": "open-source/kueue-non-tas-node-failure-readmission.html", "date": "2026-11-16", "github": "https://github.com/kubernetes-sigs/kueue/issues/12701", "author": "kimminw00", "evidence": "https://github.com/kubernetes-sigs/kueue/issues/12701#issuecomment-6912393256", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/issues/12701#issuecomment-6912393256"}], "title": "Tested on kind how workloads without topology-aware scheduling recover from a node failure", "title_ko": "Topology-Aware Scheduling을 쓰지 않는 Workload가 Node 장애에서 복구되는지 kind에서 시험함", "title_ja": "Topology-Aware Scheduling を使わない Workload が Node 障害から復旧するかを kind で試した", "desc": "On kind a Workload whose node failed kept its quota for about 31 minutes until the 30-minute recovery timeout evicted it and its new Pods stayed Pending through the 40-minute run. Shorter timeouts did not help. Reducing the quota let it recover by preempting the batch Job. So did runs that also added Pod priorities and then hostname-level TAS.", "desc_ko": "kind에서 Node가 멈춘 Workload는 30분 복구 Timeout으로 약 31분 뒤 Eviction될 때까지 Quota를 쥐고 있었고 새 Pod는 40분 실행 내내 Pending이었습니다. Timeout을 줄여도 나아지지 않았습니다. Quota를 줄이자 Batch Job을 Preempt해 복구됐고 여기에 Pod Priority를 더한 실행과 이어서 Hostname 수준 TAS를 더한 실행에서도 복구됐습니다.", "desc_ja": "kind で Node が止まった Workload は 30 分の復旧 Timeout で約 31 分後に Eviction されるまで Quota を持ち続けて新しい Pod は 40 分の実行中ずっと Pending でした。Timeout を短くしても改善しませんでした。Quota を減らすと Batch Job を Preempt して復旧しました。そこに Pod の Priority を加えた実行とさらに Hostname 単位の TAS を加えた実行でも復旧しました。"},
        {"repo": "llm-d/llm-d-router", "number": 4105, "post": "open-source/llm-d-router-push-mode-kv-event-gaps.html", "date": "2026-11-15", "github": "https://github.com/llm-d/llm-d-router/issues/4105", "author": "ahg-g", "evidence": "https://github.com/llm-d/llm-d-router/issues/4105#issuecomment-6894756174", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/4105#issuecomment-6894756174"}], "title": "Measured KV event gaps in ZMQ push mode against pull mode on kind", "title_ko": "kind에서 ZMQ Push Mode의 KV Event 끊김을 Pull Mode와 비교해 측정함", "title_ja": "kind で ZMQ Push Mode の KV Event の途切れを Pull Mode と比べて測った", "desc": "In push mode deleting one simulator pod stopped every publisher's KV events for about 5 s. A prefix warmed then was predicted 0 of 5 times against 5 of 5 in pull mode. A new EPP also got no events until the old one exited. Traced the first case to one peer's EOF on the shared socket that the subscriber treats as fatal before a 5 s retry.", "desc_ko": "Push Mode에서 Simulator Pod 하나를 지우면 모든 Publisher의 KV Event가 약 5 s 끊겨서 그사이 데운 Prefix는 5번 중 0번 예측됐고 Pull Mode에서는 5번 모두 예측됐습니다. 새 EPP도 옛 EPP가 끝날 때까지 Event를 받지 못했습니다. 첫 번째 경우는 공유 Socket에서 Peer 하나의 EOF를 Subscriber가 치명적 오류로 보고 5 s 뒤 재시도하기 때문임을 찾았습니다.", "desc_ja": "Push Mode で Simulator の Pod を 1 つ消すとすべての Publisher の KV Event が約 5 s 途切れました。その間に温めた Prefix は 5 回中 0 回しか予測されず Pull Mode では 5 回とも予測されました。新しい EPP も古い EPP が終わるまで Event を受けませんでした。1 つ目の場合は共有 Socket での 1 つの Peer の EOF を Subscriber が致命的なErrorとみなして 5 s 後に再試行するためだと突き止めました。"},
        {"repo": "vllm-project/vllm", "number": 65283, "post": "open-source/vllm-priority-prefill-hold-budget-boundary.html", "date": "2026-11-15", "github": "https://github.com/vllm-project/vllm/pull/65283", "author": "StevenWang-CY", "evidence": "https://github.com/vllm-project/vllm/pull/65283#issuecomment-6895300847", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/pull/65283#issuecomment-6895300847"}], "title": "Measured when a priority-0 request is first scheduled while long low-priority prefills fill the budget", "title_ko": "긴 낮은 우선순위 Prefill이 Budget을 채울 때 우선순위 0 요청이 처음 Scheduling되는 Step을 측정함", "title_ja": "長い低優先度の Prefill が Budget を埋めるとき優先度 0 のRequestが最初に Scheduling される Step を測定", "desc": "Ran a scheduler-level CPU test with a 512-token budget and 1,800-token low-priority prefills. With four running prefills in 128-token chunks the priority-0 request was first scheduled at step 14 on main and at step 1 with the PR's cap. With one running prefill it was step 3 on main and step 1 with the PR. I shared the script as a possible extra test case. Not run on a GPU.", "desc_ko": "Budget 512 Token과 1,800 Token짜리 낮은 우선순위 Prefill로 Scheduler 수준 CPU Test를 돌렸습니다. 128 Token Chunk로 Prefill 4개가 돌 때 우선순위 0 요청이 처음 Scheduling된 Step은 main에서 14였고 PR의 Cap을 켜면 1이었습니다. Prefill이 1개일 때는 main에서 3이고 PR에서 1이었습니다. 추가 Test Case로 쓸 수 있게 Script를 공유했습니다. GPU에서는 돌리지 않았습니다.", "desc_ja": "Budget 512 Token と 1,800 Token の低優先度 Prefill で Scheduler Levelの CPU Test を回しました。128 Token の Chunk で Prefill が 4 つ動くとき優先度 0 のRequestが最初に Scheduling された Step は main で 14 で PR の Cap を有効にすると 1 でした。Prefill が 1 つのときは main で 3 で PR で 1 でした。追加の Test Case に使えるよう Script を共有しました。GPU では回していません。"},
        {"repo": "vllm-project/vllm", "number": 57413, "post": "open-source/vllm-long-prefill-threshold-inflight-limit.html", "date": "2026-11-15", "github": "https://github.com/vllm-project/vllm/issues/57413", "author": "javimp2003", "evidence": "https://github.com/vllm-project/vllm/issues/57413#issuecomment-6894756392", "links": [{"k": "comment", "url": "https://github.com/vllm-project/vllm/issues/57413#issuecomment-6894756392"}], "title": "Measured a long-prefill threshold and an in-flight prefill limit on an A10G, alone and together", "title_ko": "A10G에서 Long Prefill Threshold와 동시 Prefill 제한을 각각, 그리고 함께 측정함", "title_ja": "A10G で Long Prefill の Threshold と同時 Prefill の制限を、単独と併用で測定", "desc": "With priority scheduling on an A10G premium-tenant TTFT p99 fell to about 0.30 of the no-limit value (452 ms against 1,486 ms) only when a long-prefill threshold was combined with an in-flight prefill limit; the threshold alone gave 1.09–1.19. The in-flight limit was a gateway hold and not a scheduler setting.", "desc_ko": "A10G에서 Priority Scheduling을 쓸 때 긴 Prefill Threshold와 동시 Prefill 제한을 함께 둔 경우에만 Premium Tenant의 TTFT p99가 제한 없음의 약 0.30배(1,486 ms 대비 452 ms)로 줄었습니다. Threshold만 두면 1.09–1.19배였습니다. 동시 Prefill 제한은 Scheduler 설정이 아니라 Gateway에서 붙잡아 둔 것입니다.", "desc_ja": "A10G で Priority Scheduling を使うとき長い Prefill の Threshold と同時 Prefill の制限を一緒に置いた場合だけ Premium Tenant の TTFT p99 が制限なしの約 0.30 倍(1,486 ms に対し 452 ms)に減りました。Threshold だけだと 1.09–1.19 倍でした。同時 Prefill の制限は Scheduler の設定ではなく Gateway で止めたものです。"}
      ]
    },

    ossfeedback: {
      items: [
        {"repo": "pytorch/pytorch", "number": 210049, "post": "open-source/pytorch-grouped-mm-cudagraph-group-count.html", "date": "2026-12-17", "review": true, "github": "https://github.com/pytorch/pytorch/pull/210049", "author": "pengyanai", "evidence": "https://github.com/pytorch/pytorch/pull/210049#pullrequestreview-6390745743", "links": [{"k": "review", "url": "https://github.com/pytorch/pytorch/pull/210049#pullrequestreview-6390745743"}, {"k": "comment", "url": "https://github.com/pytorch/pytorch/pull/210049#issuecomment-7855799843"}], "title": "Found a cuBLASLt group-count gap in the CUDA graph safety check and a missing cache key", "title_ko": "CUDA Graph 안전 판정에서 cuBLASLt Group 수 빈틈과 빠진 Cache Key를 찾음", "title_ja": "CUDA Graph の安全判定で cuBLASLt の Group 数の抜けと欠けた Cache Key を発見", "desc": "The PR keeps _grouped_mm out of the CUDA graph only when ATen copies offs to the host. Comparing the new predicate with ATen's kernel selection I found that cuBLASLt is picked only for 1 to 1024 groups so fp16 with 1025 groups would be reported safe while ATen falls back and syncs during capture. A follow-up question pointed out that prefer_cublaslt_grouped_gemm was not in the FX graph cache key. The author fixed both in 0a8addc04f and b9efa0d5a4. This is from reading the code and I did not run it on a GPU.", "desc_ko": "이 PR은 ATen이 offs를 Host로 복사할 때만 _grouped_mm을 CUDA Graph 밖에 둡니다. 새 판정식을 ATen의 Kernel 선택과 비교해 보니 cuBLASLt는 Group 1~1024개에서만 선택되어 fp16 Group 1025개는 안전하다고 판정되지만 ATen은 Fallback으로 Capture 중 동기화합니다. 이어서 prefer_cublaslt_grouped_gemm이 FX Graph Cache Key에 없다는 점도 질문했습니다. 작성자가 0a8addc04f와 b9efa0d5a4에서 둘 다 고쳤습니다. Code를 읽고 찾은 것이며 GPU에서 실행하지는 않았습니다.", "desc_ja": "この PR は ATen が offs を Host にCopyするときだけ _grouped_mm を CUDA Graph の外に置きます。新しい判定式を ATen の Kernel 選択と比べると cuBLASLt は Group が 1 から 1024 のときしか選ばれず fp16 で Group 1025 は安全と判定されるのに ATen は Fallback して Capture 中に同期します。続けて prefer_cublaslt_grouped_gemm が FX Graph の Cache Key にないことも質問しました。作成者が 0a8addc04f と b9efa0d5a4 で両方を直しました。Codeを読んで見つけたもので GPU では実行していません。"},
        {"repo": "kubernetes-sigs/kueue", "number": 20249, "post": "open-source/kueue-reactivated-slice-scale-up-order.html", "date": "2026-12-03", "github": "https://github.com/kubernetes-sigs/kueue/pull/20249", "author": "reruno", "evidence": "https://github.com/kubernetes-sigs/kueue/pull/20249#issuecomment-7373161852", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/kueue/pull/20249#issuecomment-7373161852"}, {"label": "PR #19708", "url": "https://github.com/kubernetes-sigs/kueue/pull/19708"}], "title": "Asked which order the KEP allows when a reactivated workload slice scales up", "title_ko": "다시 활성화된 Workload Slice가 확장될 때 KEP가 어떤 순서를 허용하는지 질문함", "title_ja": "再び有効になった Workload Slice が拡張されるとき、KEP がどの順序を許すかを質問", "desc": "Found that the current code can either resize a reactivated workload slice before admission or admit it at its original count first and asked which order the KEP should require. I found it while writing the integration test for my kueue #19708 and offered a follow-up PR with regression tests. After the reply I agreed to keep the current behavior and dropped the follow-up.", "desc_ko": "다시 활성화된 Workload Slice를 현재 Code가 승인 전에 크기를 바꿀 수도 있고 원래 개수로 먼저 승인할 수도 있다는 것을 찾고 KEP가 어느 순서를 요구해야 하는지 물었습니다. 제 kueue #19708의 Integration Test를 쓰다가 찾았고 Regression Test를 담은 후속 PR을 제안했습니다. 답을 받은 뒤 현재 동작을 유지하기로 하고 후속 PR은 내지 않기로 했습니다.", "desc_ja": "再有効化された Workload Slice について今のCodeは承認前にSizeを変えることも元の数で先に承認することもあると見つけて KEP がどちらの順を求めるべきか尋ねました。私の kueue #19708 の Integration Test を書いていて見つけたもので Regression Test を含む後続 PR を提案しました。返信を受けて今の動作を保つことに同意し後続 PR は出さないことにしました。"},
        {"repo": "kubernetes/kubernetes", "number": 144537, "post": "open-source/kubernetes-basic-podgroup-gated-sibling.html", "date": "2026-12-02", "github": "https://github.com/kubernetes/kubernetes/issues/144537", "author": "apullo777", "evidence": "https://github.com/kubernetes/kubernetes/issues/144537#issuecomment-7332434632", "links": [{"k": "comment", "url": "https://github.com/kubernetes/kubernetes/issues/144537#issuecomment-7332434632"}], "title": "Reproduced the gated PodGroup member issue and asked which gating the KEP intends", "title_ko": "Gate가 풀린 PodGroup 구성원이 계속 막히는 현상을 재현하고 KEP가 의도한 동작을 질문함", "title_ja": "Gate が外れた PodGroup のMemberが止まり続ける現象を再現し KEP が意図する動作を質問", "desc": "Reproduced that an ungated Pod in a Basic PodGroup stays SchedulingGated while a sibling is still gated. The existing test TestUpdatePodGroupMember asserts this whole-group gating. KEP-5547 says a Job without spec.scheduling has no all-or-nothing gate. I asked the scheduler maintainers which behavior Basic groups should have.", "desc_ko": "Basic PodGroup에서 Gate가 풀린 Pod가 형제 Pod 하나가 아직 Gate에 걸려 있으면 계속 SchedulingGated로 남는 것을 재현했습니다. 기존 Test인 TestUpdatePodGroupMember는 이렇게 묶음 전체를 막는 동작을 기대값으로 둡니다. KEP-5547은 spec.scheduling이 없는 Job에는 전부 아니면 전무 방식의 Gate가 없다고 적습니다. Scheduler Maintainer에게 Basic 묶음이 어느 쪽으로 동작해야 하는지 물었습니다.", "desc_ja": "Basic PodGroup で Gate が外れた Pod が兄弟の Pod がまだ Gate にかかっていると SchedulingGated のまま残ることを再現しました。既存の Test の TestUpdatePodGroupMember はこのGroup全体を止める動作を期待値にしています。KEP-5547 は spec.scheduling のない Job には全部か無しかの Gate がないと書いています。Scheduler のMaintainerに Basic Groupがどちらで動くべきかを尋ねました。"},
        {"repo": "kserve/kserve", "number": 6041, "post": "open-source/kserve-named-storage-container-review.html", "date": "2026-11-25", "review": true, "github": "https://github.com/kserve/kserve/pull/6041", "author": "atharvamhaske", "evidence": "https://github.com/kserve/kserve/pull/6041#pullrequestreview-6050844456", "links": [{"k": "review", "url": "https://github.com/kserve/kserve/pull/6041#pullrequestreview-6050844456"}, {"label": "#6613", "url": "https://github.com/kserve/kserve/pull/6613"}], "title": "Reviewed the named ClusterStorageContainer PR and closed my overlapping one", "title_ko": "이름으로 고르는 ClusterStorageContainer PR을 Review하고 겹치는 제 PR을 닫음", "title_ja": "名前で選ぶ ClusterStorageContainer の PR をReviewし重なる自分の PR を閉じた", "desc": "I had built the same feature in #6613 and closed it because this PR came first. My review lists three gaps I found while building mine. storageContainerName is applied only to URIs other than hf:// and s3:// so the named container is silently ignored for those two schemes. The controller does not watch ClusterStorageContainer changes. With LoRA adapters several downloads can go to a container that does not declare multi-model support.", "desc_ko": "같은 기능을 #6613으로 만들었는데 이 PR이 먼저였기 때문에 제 PR을 닫았습니다. Review에는 직접 만들면서 찾은 빈틈 3가지를 적었습니다. storageContainerName은 hf://와 s3://가 아닌 URI에만 적용되어 두 Scheme에서는 지정한 Container가 조용히 무시됩니다. Controller가 ClusterStorageContainer 변경을 Watch하지 않습니다. LoRA Adapter가 있으면 Multi-model 지원을 밝히지 않은 Container에 Download 여러 개가 넘어갈 수 있습니다.", "desc_ja": "同じ機能を #6613 で作っていましたがこの PR が先だったので自分の PR を閉じました。Reviewには自分で作りながら見つけた 3 つの抜けを書きました。storageContainerName は hf:// と s3:// 以外の URI にしか適用されず 2 つの Scheme では指定した Container が黙って無視されます。Controller が ClusterStorageContainer の変更を Watch していません。LoRA Adapter があると Multi-model 対応を宣言していない Container に複数の Download が渡ることがあります。"},
        {"repo": "llm-d/llm-d-router", "number": 3091, "post": "open-source/llm-d-router-api-routing-open-points.html", "date": "2026-11-19", "github": "https://github.com/llm-d/llm-d-router/issues/3091", "author": "roytman", "evidence": "https://github.com/llm-d/llm-d-router/issues/3091#issuecomment-7011276224", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/3091#issuecomment-7011276224"}], "title": "Checked which parts of the API routing validation issue were still open on main", "title_ko": "API Routing 검증 Issue에서 main 기준으로 남은 부분을 확인함", "title_ja": "API Routing の検証 Issue で main 時点で残っている部分を確認", "desc": "Checked against main that #3109 covers most of the issue and listed three points still open. A non-POST request such as a CORS preflight gets 405 from the coordinator but reaches the engine through the sidecar. I argued against passing every non-POST method through because the bodyless fallback can pick a prefill or encode pod and suggested handling preflight at the gateway. The routing doc still describes the old error envelope on /v1/messages and some passthrough errors return an empty body. For DetectAPIType I suggested keeping it or matching a prefix on a path boundary.", "desc_ko": "main에 대고 #3109가 Issue 대부분을 해결했음을 확인하고 남은 3가지를 정리했습니다. CORS Preflight 같은 POST가 아닌 요청은 Coordinator에서는 405를 받지만 Sidecar를 거치면 Engine까지 갑니다. Body 없는 요청의 Fallback이 Prefill이나 Encode Pod를 고를 수 있어서 POST가 아닌 Method를 모두 통과시키는 것에는 반대했고 Preflight는 Gateway에서 처리하자고 제안했습니다. Routing 문서는 /v1/messages의 예전 오류 형식을 아직 설명하고 일부 Passthrough 오류는 빈 Body를 돌려줍니다. DetectAPIType은 그대로 두거나 Path 경계 기준 Prefix 비교로 좁히자고 제안했습니다.", "desc_ja": "main に照らして #3109 が Issue の大部分を解決していることを確かめ残る 3 点を整理しました。CORS Preflight のような POST 以外のRequestは Coordinator では 405 を受けますが Sidecar を通ると Engine まで届きます。Body のないRequestの Fallback が Prefill や Encode の Pod を選びうるので POST 以外の Method をすべて通すことには反対し Preflight は Gateway で扱うよう提案しました。Routing の文書は /v1/messages の古いError形式をまだ説明しており一部の Passthrough Errorは空の Body を返します。DetectAPIType はそのままにするか Path の境界での Prefix 一致に絞るよう提案しました。"},
        {"repo": "ai-dynamo/dynamo", "number": 17158, "post": "open-source/dynamo-ray-leader-sh-c-executor-flag.html", "date": "2026-11-19", "github": "https://github.com/ai-dynamo/dynamo/issues/17158", "author": "tmonty12", "evidence": "https://github.com/ai-dynamo/dynamo/issues/17158#issuecomment-7002887940", "links": [{"k": "comment", "url": "https://github.com/ai-dynamo/dynamo/issues/17158#issuecomment-7002887940"}], "title": "Showed from the rendered command that Ray leaders with an sh -c command drop the executor flag", "title_ko": "생성된 명령으로 sh -c를 쓰는 Ray Leader가 Executor Flag를 잃는 것을 보임", "title_ja": "生成されたCommandで、sh -c を使う Ray Leader が Executor Flag を失うことを示した", "desc": "The operator appends --distributed-executor-backend ray after the script when the container command is sh -c \"<script>\" and so under sh -c the flag becomes the inner shell's $0 rather than a vLLM argument. Shown from the rendered command and not from a vLLM run. Suggested that the 1.7 deprecation warning also cover this case.", "desc_ko": "Container 명령이 sh -c \"<script>\"이면 Operator가 --distributed-executor-backend ray를 Script 뒤에 붙여서 sh -c 규칙상 그 Flag는 vLLM 인자가 아니라 안쪽 Shell의 $0이 됩니다. vLLM 실행이 아니라 생성된 명령으로 보였습니다. 1.7의 지원 중단 경고가 이 경우도 다루도록 제안했습니다.", "desc_ja": "Container のCommandが sh -c \"<script>\" のとき Operator は --distributed-executor-backend ray を Script の後ろに付けるため sh -c の規則によりその Flag は vLLM の引数ではなく内側の Shell の $0 になります。vLLM の実行ではなく生成されたCommandで示しました。1.7 の非推奨警告がこの場合も扱うよう提案しました。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 669, "post": "open-source/inference-perf-sglang-tpot-metric-name.html", "date": "2026-11-17", "github": "https://github.com/kubernetes-sigs/inference-perf/issues/669", "author": "Bslabe123", "evidence": "https://github.com/kubernetes-sigs/inference-perf/issues/669#issuecomment-6936148162", "links": [{"k": "comment", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/669#issuecomment-6936148162"}], "title": "Traced the SGLang per-request TPOT metric name across releases for the metric drift check", "title_ko": "Metric 이름 Drift 검사를 위해 SGLang의 요청별 TPOT Metric 이름을 Version별로 추적함", "title_ja": "Metric 名の Drift 検査のために SGLang のRequest単位 TPOT Metric 名をVersionごとに追跡", "desc": "The drift check lists sglang:time_per_output_token_seconds as unresolved. Checking SGLang tags showed that v0.4.0 had that name and v0.4.6 through v0.5.21 had no per-request TPOT histogram. From v0.5.22 it is sglang:request_time_per_output_token_seconds. That name matches the per-request quantity vLLM exposes while the planned swap to inter_token_latency_seconds would weight by tokens. I offered a compatibility fix once it is scoped.", "desc_ko": "Drift 검사는 sglang:time_per_output_token_seconds를 미해결로 두고 있습니다. SGLang Tag를 확인해 보니 v0.4.0에는 그 이름이 있었고 v0.4.6부터 v0.5.21까지는 요청별 TPOT Histogram이 없었습니다. v0.5.22부터는 sglang:request_time_per_output_token_seconds입니다. 이 이름이 vLLM이 내는 요청별 값과 같은 뜻이고 계획된 inter_token_latency_seconds로 바꾸면 Token 기준 분포가 된다는 점을 짚었습니다. 범위가 정해지면 호환 수정을 맡겠다고 제안했습니다.", "desc_ja": "Drift 検査は sglang:time_per_output_token_seconds を未解決にしています。SGLang の Tag を確かめると v0.4.0 にはその名前があり v0.4.6 から v0.5.21 まではRequest単位の TPOT Histogram がありませんでした。v0.5.22 からは sglang:request_time_per_output_token_seconds です。この名前が vLLM の出すRequest単位の値と同じ意味であり予定されている inter_token_latency_seconds への置き換えでは Token 単位の分布になる点を指摘しました。範囲が決まれば互換の修正を引き受けると提案しました。"},
        {"repo": "llm-d/llm-d-router", "number": 1952, "post": "open-source/llm-d-router-kv-tier-issue-covered.html", "date": "2026-11-16", "github": "https://github.com/llm-d/llm-d-router/issues/1952", "author": "nilig", "evidence": "https://github.com/llm-d/llm-d-router/issues/1952#issuecomment-6909827776", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/1952#issuecomment-6909827776"}], "title": "Confirmed that the KV cache tier request was already covered on main", "title_ko": "KV Cache 위치 노출 요청이 main에서 이미 해결되었음을 확인함", "title_ja": "KV Cache の配置を公開する要望が main ですでに解決済みであることを確認", "desc": "Found that #1962 added cached block counts per tier which the precise producer fills and that #2321 ranks P2P sources by the CPU-tier count with a regression test. That covers the case that motivated the issue. I suggested closing it and filing the rest separately: tier data for the approximate producer (#1950) and servable tiers other than CPU.", "desc_ko": "#1962가 Tier별 Cache Block 수를 추가했고 Precise Producer가 이를 채운다는 것과 #2321이 P2P Source를 CPU Tier 수로 순위를 매기고 Regression Test도 갖췄다는 것을 확인했습니다. Issue를 낸 원래 사례는 이것으로 해결됩니다. Issue를 닫고 나머지는 따로 올리자고 제안했습니다. 나머지는 Approximate Producer의 Tier 정보(#1950)와 CPU 외 Tier입니다.", "desc_ja": "#1962 が Tier ごとの Cache Block 数を追加して Precise Producer がそれを埋めることと #2321 が P2P の Source を CPU Tier の数で順位付けし Regression Test もあることを確かめました。Issue の元の事例はこれで解決します。Issue を閉じて残りは別に起票するよう提案しました。残りは Approximate Producer の Tier 情報 (#1950) と CPU 以外の Tier です。"},
        {"repo": "llm-d/llm-d-router", "number": 3077, "post": "open-source/llm-d-router-subset-saturation-scopes.html", "date": "2026-11-14", "github": "https://github.com/llm-d/llm-d-router/issues/3077", "author": "elevran", "evidence": "https://github.com/llm-d/llm-d-router/issues/3077#issuecomment-6877307772", "links": [{"k": "comment", "url": "https://github.com/llm-d/llm-d-router/issues/3077#issuecomment-6877307772"}], "title": "Traced how flow control and legacy admission call Locate and proposed two scopes", "title_ko": "Flow Control과 기존 Admission의 Locate 호출을 추적하고 두 가지 범위를 제안함", "title_ja": "Flow Control と従来の Admission による Locate の呼び出しを追い、2 つの対応範囲を提案", "desc": "Proposed two scopes for the issue: pool-wide saturation gating under both strategies or deprecating endpoint subsetting. Based on reading main: flow control calls Locate without request metadata and checks one pool saturation value per priority band. Legacy admission and routing pass request metadata. The issue was closed.", "desc_ko": "이 Issue의 범위로 두 가지를 제안했습니다. 두 전략 모두에서 Pool 전체 Saturation으로 막는 것 또는 Endpoint Subsetting을 지원 중단하는 것입니다. main을 읽어 보니 Flow Control은 요청 Metadata 없이 Locate를 부르고 Priority Band마다 Pool Saturation 값 하나와 비교하며 기존 Admission과 Routing은 요청 Metadata를 넘깁니다. Issue는 닫혔습니다.", "desc_ja": "この Issue の範囲として 2 案を提案しました。両方の戦略で Pool 全体の Saturation で止める案と Endpoint Subsetting を非推奨にする案です。main を読むと Flow Control はRequestの Metadata なしで Locate を呼び Priority Band ごとに Pool の Saturation 値 1 つと比べて従来の Admission と Routing はRequestの Metadata を渡します。Issue は閉じられました。"}
      ]
    },

    opensource: {
      tagGroups: { "Project": ["vLLM", "SGLang", "llm-d", "Kubernetes SIGs", "Volcano", "ROS 2"] },
      items: [
        {"repo": "ros-industrial/ros2_canopen", "number": 466, "date": "2026-12-30", "title": "Check device_name and driver entry in RobotSystem::on_init", "github": "https://github.com/ros-industrial/ros2_canopen/pull/466", "tags": ["ROS 2"], "post": "open-source/ros2-canopen-robot-system-init-checks.html", "kind": "Fix", "labels": [], "issues": [{"label": "#241", "url": "https://github.com/ros-industrial/ros2_canopen/issues/241"}, {"label": "#242", "url": "https://github.com/ros-industrial/ros2_canopen/issues/242"}], "desc": "RobotSystem::on_init read each joint's driver with unchecked lookups. A joint without device_name or with an unreadable driver entry threw std::bad_optional_access and the error did not name the joint. on_init now checks both lookups and returns CallbackReturn::ERROR with a log line that names the joint. Seven new tests cover the cases and four of them failed on master.", "desc_ko": "RobotSystem::on_init은 각 Joint의 driver를 확인 없이 조회했습니다. device_name이 없거나 driver 항목을 읽을 수 없는 Joint에서는 std::bad_optional_access가 발생했고 오류에 Joint 이름이 없었습니다. 이제 on_init은 두 조회를 확인하고 Joint 이름을 Log에 남긴 뒤 CallbackReturn::ERROR를 반환합니다. 새 Test 7개가 이 경우를 다루고 그중 4개는 master에서 실패했습니다.", "desc_ja": "RobotSystem::on_initは各Jointのdriverを確認なしに参照していました。device_nameがないかdriver項目を読めないJointではstd::bad_optional_accessが送出されErrorにJoint名はありませんでした。今はon_initが2つの参照を確認しJoint名をLogに出してCallbackReturn::ERRORを返します。新しい7件のTestがこれらのCaseを扱います。そのうち4件はmasterで失敗していました。"},
        {"repo": "llm-d/llm-d-router", "number": 5496, "date": "2026-12-30", "title": "feat: add a session table that EPP replicas share for sticky rollout revisions", "github": "https://github.com/llm-d/llm-d-router/pull/5496", "tags": ["llm-d"], "post": "open-source/llm-d-router-shared-session-table.html", "kind": "Feature", "labels": [["kind/feature", "006b75"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/XXL", "ee0000"]], "issues": [{"label": "#5214", "url": "https://github.com/llm-d/llm-d-router/issues/5214"}], "desc": "Groundwork for keeping a live session on its rollout revision. The new stickytable package keeps a session-to-revision table that EPP replicas share through the CrossReplicaSyncer under 64 shards. A per-key merge that every replica computes the same way decides between copies and redis-syncer adds best-effort GetOrSet coordination. This PR does not change routing.", "desc_ko": "진행 중인 Session을 Rollout Revision에 묶어 두기 위한 기반 작업입니다. 새 stickytable Package는 EPP Replica가 CrossReplicaSyncer로 Shard 64개에 걸쳐 공유하는 Session-to-Revision Table을 둡니다. 모든 Replica가 같은 방식으로 계산하는 Key별 Merge가 사본 사이에서 결정하고 redis-syncer에서는 최선 노력 방식의 GetOrSet 조율이 더해집니다. 이 PR은 Routing을 바꾸지 않습니다.", "desc_ja": "進行中のSessionをRolloutのRevisionにとどめるための基盤作業です。新しいstickytable PackageはEPP ReplicaがCrossReplicaSyncerで64個のShardにわたって共有するSession-to-Revision Tableを持ちます。すべてのReplicaが同じ方法で計算するKeyごとのMergeがCopyの間で決めます。redis-syncerではBest-effortのGetOrSetによる調整が加わります。このPRはRoutingを変えません。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1323, "date": "2026-12-28", "title": "fix: drop the per-request wait log and its 60s chunking", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1323", "tags": ["Kubernetes SIGs"], "post": "open-source/inference-perf-wait-one-timer.html", "kind": "Cleanup", "labels": [["kind/cleanup", "c7def8"], ["size/L", "ee9900"]], "issues": [{"label": "#1130", "url": "https://github.com/kubernetes-sigs/inference-perf/pull/1130"}], "desc": "A follow-up to my #1130 that the reviewer asked for. With DEBUG on every prefetched request with more than 1 s left logged its remaining wait and long waits ran in chunks of up to 60 s only to repeat that line. I removed the line and the 60 s cap so each timer covers the whole remaining time. The clock re-check and the millisecond rounding from #1130 stay.", "desc_ko": "Reviewer가 요청한 제 #1130의 후속입니다. DEBUG를 켜면 1 s 넘게 남은 Prefetch 요청마다 남은 대기 시간을 Log로 남겼고 긴 대기는 그 Log를 반복하려고만 최대 60 s 조각으로 나뉘었습니다. Log와 60 s 상한을 지워 Timer 하나가 남은 시간 전체를 기다리게 했습니다. #1130의 시계 재확인과 ms 올림은 그대로입니다.", "desc_ja": "Reviewerが依頼した私の#1130の続きです。DEBUGを有効にすると1 sを超えて残るPrefetch Requestごとに残り待ち時間をLogに出しました。長い待ちはそのLogを繰り返すためだけに最大60 sのChunkに分かれていました。Logと60 sの上限を削除し1つのTimerが残り時間全体を待つようにしました。#1130の時計の見直しとmsへの切り上げはそのままです。"},
        {"repo": "kubernetes-sigs/kueue", "number": 21619, "date": "2026-12-28", "title": "Test that a preempted RayJob is unsuspended on its readmitted slice", "github": "https://github.com/kubernetes-sigs/kueue/pull/21619", "tags": ["Kubernetes SIGs"], "post": "open-source/kueue-rayjob-partial-readmission-tests.html", "kind": "Test", "labels": [["kind/cleanup", "c7def8"], ["area/testing", "0052cc"], ["size/L", "ee9900"]], "issues": [{"label": "#19219", "url": "https://github.com/kubernetes-sigs/kueue/pull/19219"}], "desc": "A follow-up to my #19219. Two RayJob integration specs cover elastic jobs with partial scale-up. In the first a partially admitted RayJob is preempted while its scale-up probe is pending and is unsuspended once the probe is admitted with 3 of 5 workers. In the second the RayCluster scales from 3 workers to 1 before preemption and the RayJob is readmitted with 1 worker and unsuspended while the probe for 3 workers stays pending. Without the #19219 fix both specs fail.", "desc_ko": "제 #19219의 후속입니다. Partial Scale-up을 쓰는 Elastic Job에 대해 RayJob Integration Spec 2개를 추가했습니다. 첫째는 일부만 승인된 RayJob이 Scale-up Probe가 대기 중일 때 선점되고 Probe가 Worker 5개 중 3개로 승인되면 다시 시작되는지 봅니다. 둘째는 선점 전에 RayCluster가 Worker 3개에서 1개로 줄어든 경우로 RayJob은 Worker 1개로 다시 승인되어 시작되고 Worker 3개짜리 Probe는 대기 상태로 남습니다. #19219 수정이 없으면 두 Spec 모두 실패합니다.", "desc_ja": "私の #19219 の続きです。Partial Scale-up を使う Elastic Job について RayJob の Integration Spec を 2 つ追加しました。1 つ目は一部だけ承認された RayJob が Scale-up Probe の待機中にPreemptされ Probe が Worker 5 つのうち 3 つで承認されると再開されるかを確かめます。2 つ目はPreemptionの前に RayCluster が Worker 3 つから 1 つに縮んだ場合で RayJob は Worker 1 つで再承認されて開始し Worker 3 つの Probe は待機のまま残ります。#19219 の修正がないと両方の Spec が失敗します。"},
        {"repo": "vllm-project/vllm", "number": 75932, "date": "2026-12-23", "title": "[Bugfix][KV Offload] Zero stale R-SWA block ids and fence their pending stores", "post": "open-source/vllm-offload-rswa-stale-ids-fence.html", "github": "https://github.com/vllm-project/vllm/pull/75932", "tags": ["vLLM"], "desc": "With decode KV offloading on, the offloading connector treated an R-SWA group like full attention although RSWAManager frees decode blocks while a request runs. A delayed store could raise KeyError and a pending transfer could copy reused KV under the old key. The fix gives R-SWA groups the sliding-window handling: stale ids zeroed, pending stores fenced and ids refreshed on reset. Checked with CPU scheduler tests.", "desc_ko": "Decode KV Offloading을 켜면 RSWAManager는 요청 처리 중에 decode Block을 해제하는데 Offloading Connector는 R-SWA Group을 Full Attention처럼 다뤘습니다. 늦은 저장은 KeyError를 낼 수 있었고 대기 중인 전송은 재사용된 KV를 옛 Key로 복사할 수 있었습니다. 수정은 R-SWA Group에도 sliding-window와 같은 처리를 적용합니다. 낡은 ID는 0으로 지우고 대기 중인 저장을 막으며 초기화 때 ID를 갱신합니다. CPU Scheduler Test로 확인했습니다.", "desc_ja": "Decode の KV Offloading を有効にすると RSWAManager はRequestの処理中に decode Block を解放しますが Offloading Connector は R-SWA Group を Full Attention と同じように扱っていました。遅れた保存は KeyError を起こすことがあり保留中の転送は再利用された KV を古い Key でCopyすることがありました。修正は R-SWA Group にも sliding-window と同じ処理を適用します。古い ID を0にし保留中の保存を止め Reset 時に ID を更新します。CPU の Scheduler Testで確認しました。", "kind": "Fix", "labels": [["bug", "d73a4a"], ["ready", "ededed"], ["kv-connector", "4417cb"]], "issues": [{"label": "#72341", "url": "https://github.com/vllm-project/vllm/issues/72341"}]},
        {"repo": "llm-d/llm-d-router", "number": 5632, "date": "2026-12-21", "title": "perf: evict InMemoryIndex with SIEVE instead of promoting under the exclusive lock", "github": "https://github.com/llm-d/llm-d-router/pull/5632", "tags": ["llm-d"], "kind": "Performance", "labels": [["kind/feature", "006b75"], ["area/kvcache", "ebd368"], ["size/XL", "ee5500"]], "issues": [{"label": "#5570", "url": "https://github.com/llm-d/llm-d-router/issues/5570"}], "desc": "Lookup and WalkKeys promoted every visited key under the store's exclusive lock so concurrent readers waited for each other. Following the reviewer ahg-g's proposal the store now keeps keys in a SIEVE list. A read only sets a visited bit under the shared lock and eviction uses a moving hand to select a key. In the PR's benchmark a walk with eight readers went from 75,952 to 4,464 ns/op and memory per key from 217.1 to 185.1 B. The hit ratio of hot keys fell slightly (0.9707 → 0.9579 with 25% hot keys).", "desc_ko": "Lookup과 WalkKeys가 방문한 Key를 매번 Store의 배타 Lock 아래에서 앞으로 옮겨서 동시에 읽는 요청이 서로를 기다렸습니다. Reviewer ahg-g의 제안에 따라 이제 Store는 Key를 SIEVE 목록에 둡니다. 읽기 시 공유 Lock 아래에서 Visited Bit만 설정하며 Eviction 시 움직이는 Hand로 제거할 Key를 선택합니다. PR의 Benchmark에서 Reader 8개의 Walk는 75,952 ns/op에서 4,464 ns/op로 줄었고 Key당 Memory는 217.1 B에서 185.1 B로 줄었습니다. 자주 쓰는 Key의 Hit 비율은 조금 낮아졌습니다(Hot Key 25%에서 0.9707 → 0.9579).", "desc_ja": "Lookup と WalkKeys が訪れた Key を毎回 Store の排他 Lock の下で前に移していたため同時に読むRequestが互いを待っていました。Reviewerの ahg-g の提案に従い Store は Key を SIEVE のListに保持するようになりました。読み取り時には共有 Lock の下で Visited Bit のみを設定し Eviction 時には移動する Hand で削除する Key を選択します。PR の Benchmark では Reader 8 個の Walk が 75,952 ns/op から 4,464 ns/op に減り Key あたりの Memory は 217.1 B から 185.1 B に減りました。よく使う Key の Hit 率は少し下がりました(Hot Key 25% で 0.9707 → 0.9579)。", "post": "open-source/llm-d-router-sieve-eviction.html"},
        {"repo": "vllm-project/vllm", "number": 68819, "date": "2026-12-16", "title": "[Perf][Quantization] Skip GPTQ MoE layout copies before Marlin repack", "github": "https://github.com/vllm-project/vllm/pull/68819", "tags": ["vLLM"], "desc": "Before the Marlin repack GPTQ MoE weights were copied to N-first and straight back to K-first. Both copies were alive at a layer's conversion peak. With the Marlin backend the converter now passes transpose views and the transpose back restores the checkpoint layout without a copy. On one A10G with Qwen3-30B-A3B-GPTQ-Int4 the conversion peak above the pre-conversion allocation fell from 0.877 GiB to 0.292 GiB. The converted weights had the same hash in all six completed loads.", "desc_ko": "Marlin Repack 전에 GPTQ MoE Weight를 N-first로 복사했다가 다시 K-first로 복사했습니다. 두 사본은 Layer 변환 Peak에 함께 있었습니다. 이제 Marlin Backend에는 Transpose View를 넘기고 다시 Transpose하면 복사 없이 Checkpoint Layout으로 돌아옵니다. A10G 한 장에서 Qwen3-30B-A3B-GPTQ-Int4의 Weight를 변환할 때 변환 직전보다 늘어난 Peak가 0.877 GiB에서 0.292 GiB로 줄었습니다. 변환된 Weight는 끝까지 마친 Load 6번에서 모두 같은 Hash였습니다.", "desc_ja": "Marlin Repack の前に GPTQ MoE の Weight を N-first にCopyしてから K-first に再びCopyしていました。2つのCopyは Layer の変換 Peak に同時に存在しました。Marlin Backend には Transpose View を渡すようにしました。もう一度 Transpose するとCopyなしで Checkpoint の Layout に戻ります。A10G 1枚で Qwen3-30B-A3B-GPTQ-Int4 の Weight を変換すると変換直前より増えた Peak は 0.877 GiB から 0.292 GiB に減りました。変換後の Weight は最後まで完了した Load 6回すべてで同じ Hash でした。", "kind": "Performance", "labels": [["ready", "ededed"], ["quantization", "62bfab"]], "post": "open-source/vllm-gptq-moe-marlin-layout-copies.html"},
        {"repo": "kubernetes-sigs/model-serving-signals", "number": 83, "date": "2026-12-16", "title": "fix: count sglang request gauges once under priority scheduling", "github": "https://github.com/kubernetes-sigs/model-serving-signals/pull/83", "tags": ["Kubernetes SIGs"], "desc": "With priority scheduling SGLang reports the queued and running gauges once as a total under priority=\"\" and once per priority. The SGLang profile mapped the bare metric name, so summing the exported signals counted every request twice. Both gauges now select {priority=\"\"}, which also matches the series without the label when priority scheduling is off.", "desc_ko": "Priority Scheduling을 켜면 SGLang은 queued와 running Gauge를 priority=\"\" 합계로 한 번 쓰고 Priority마다 한 번 더 씁니다. SGLang Profile이 Metric 이름만 Mapping해서 내보낸 Signal을 더하면 요청이 두 번 집계됐습니다. 이제 두 Gauge 모두 {priority=\"\"}를 고르며 이 Selector는 Priority Scheduling을 끈 경우의 Label 없는 Series에도 맞습니다.", "desc_ja": "Priority Scheduling を有効にすると SGLang は queued と running の Gauge を priority=\"\" の合計として1回書き Priority ごとにもう1回書きます。SGLang の Profile は Metric 名だけを対応づけていたので出力した Signal を足すとRequestが二重に数えられました。両方の Gauge で {priority=\"\"} を選ぶようにしました。この Selector は Priority Scheduling が無効なときの Label のない Series にも一致します。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "post": "open-source/model-serving-signals-sglang-priority-total.html"},
        {"repo": "kubernetes-sigs/scheduler-plugins", "number": 1034, "date": "2026-12-14", "title": "podgroup: count only Pods in the PodGroup's namespace", "github": "https://github.com/kubernetes-sigs/scheduler-plugins/pull/1034", "tags": ["Kubernetes SIGs"], "post": "open-source/scheduler-plugins-podgroup-namespace.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]], "issues": [{"label": "#1031", "url": "https://github.com/kubernetes-sigs/scheduler-plugins/issues/1031"}], "desc": "The PodGroup controller listed a PodGroup's Pods by the pod-group label alone and so counted Pods in other namespaces that use the same PodGroup name. A PodGroup could then be marked Failed by Pods it does not own and since Failed is terminal it stayed that way. The list is now scoped to the PodGroup's namespace like the ElasticQuota controller's. A new test fails on main with phase Failed and 2 failed Pods where Pending and 0 are expected.", "desc_ko": "PodGroup Controller는 pod-group Label만으로 PodGroup의 Pod를 찾아서 같은 PodGroup 이름을 쓰는 다른 Namespace의 Pod까지 셌습니다. 그래서 자기 것이 아닌 Pod 때문에 PodGroup이 Failed가 될 수 있었고 Failed는 최종 상태라 바로잡히지 않았습니다. 이제 ElasticQuota Controller처럼 PodGroup의 Namespace 안에서만 Pod를 찾습니다. 새 Test는 main에서 Pending과 실패 Pod 0개 대신 Failed와 실패 Pod 2개를 받아 실패합니다.", "desc_ja": "PodGroup Controller は pod-group Label だけで PodGroup の Pod を探していたので同じ PodGroup 名を使う別の Namespace の Pod まで数えていました。そのため自分のものではない Pod のせいで PodGroup が Failed になることがあり Failed は最終状態なので直りませんでした。今は ElasticQuota Controller と同じく PodGroup の Namespace の中だけで Pod を探します。新しい Test は main で Pending と失敗 Pod 0 個ではなく Failed と失敗 Pod 2 個を受けて失敗します。"},
        {"repo": "kubernetes-sigs/kueue", "number": 19068, "date": "2026-12-11", "title": "Reclaim quota borrowed by an inactive ClusterQueue", "github": "https://github.com/kubernetes-sigs/kueue/pull/19068", "tags": ["Kubernetes SIGs"], "post": "open-source/kueue-inactive-clusterqueue-reclaim.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/XL", "ee5500"]], "issues": [{"label": "#19064", "url": "https://github.com/kubernetes-sigs/kueue/issues/19064"}], "backports": [{"label": "#21048 release-0.20", "url": "https://github.com/kubernetes-sigs/kueue/pull/21048", "date": "2026-12-11"}], "desc": "A ClusterQueue that was inactive because it was on Hold or deleted and held by its finalizer was left out of the scheduler snapshot tree while its Workloads still counted in the Cohort's usage. Preemption searches only that tree and so a sibling with reclaimWithinCohort set to Any could not reclaim the quota those Workloads borrowed. The snapshot now keeps these ClusterQueues in the tree and still lists them as inactive so they cannot admit new Workloads. With the old snapshot code the new integration tests never preempt the borrower. My cherry-pick #21048 brought the same fix to release-0.20 and was merged as well.", "desc_ko": "Hold 상태이거나 삭제 중인 비활성 ClusterQueue는 Scheduler Snapshot Tree에서 빠졌지만 그 Workload는 Cohort 사용량에 계속 잡혀서 형제 ClusterQueue가 Preemption으로 빌려 간 Quota를 되찾지 못했습니다. 이제 이런 ClusterQueue를 Tree에 남기되 새 Workload는 승인하지 못하게 합니다. 수정 전 Code에서는 새 Integration Test의 빌린 쪽 Workload가 Preempt되지 않습니다. release-0.20에 옮긴 제 Cherry-pick #21048도 병합되었습니다.", "desc_ja": "Hold 状態か削除中で Finalizer に止められて非Activeな ClusterQueue は Scheduler Snapshot の Tree から外れていましたがその Workload は Cohort の使用量に数えられ続けていました。Preemption は Tree の中しか探さないため reclaimWithinCohort が Any の兄弟 ClusterQueue もその Workload が借りた Quota を取り戻せませんでした。Snapshot はこうした ClusterQueue を Tree に残しつつ非Activeの一覧にも載せ続け新しい Workload は承認できないようにしました。修正前の Snapshot Codeでは新しい Integration Test で借りた側の Workload が Preempt されません。同じ修正を release-0.20 に移した私の Cherry-pick #21048 もMergeされました。", "rank": 4},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1193, "date": "2026-12-11", "title": "fix: give back a killed worker's in-flight and streaming requests", "post": "open-source/inference-perf-worker-death-counters.html", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1193", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/XL", "ee5500"]], "issues": [{"label": "#1148", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/1148"}], "desc": "A worker killed mid-request never ran the finally that lowered the shared in-flight and streaming counters and so its requests stayed counted for the rest of the run. Each worker now counts its requests in its own slot and readers sum the slots. Respawning a dead worker clears only its slot. A new test fails on main with (1, 1) where (0, 0) is expected.", "desc_ko": "요청 처리 중에 죽은 Worker는 공유 In-flight Counter와 Streaming Counter를 내리는 finally를 실행하지 못해 그 요청이 실행이 끝날 때까지 계속 집계되었습니다. 이제 Worker마다 자기 Slot에 요청을 세고 읽는 쪽이 Slot을 더합니다. 죽은 Worker를 다시 띄우면 그 Worker의 Slot만 비웁니다. 새 Test는 main에서 (0, 0) 대신 (1, 1)을 받아 실패합니다.", "desc_ja": "Request処理中に落ちた Worker は共有の In-flight Counter と Streaming Counter を下げる finally を実行できないためそのRequestが実行終了まで数えられ続けていました。Worker ごとに自分の Slot で数えて読む側が Slot を合計するようにしました。落ちた Worker を再起動するとその Worker の Slot だけを空にします。新しい Test は main で (0, 0) ではなく (1, 1) を受けて失敗します。"},
        {"repo": "llm-d/llm-d-batch-gateway", "number": 861, "date": "2026-12-10", "title": "fix: keep request body numbers as written when the plan source decodes a line", "github": "https://github.com/llm-d/llm-d-batch-gateway/pull/861", "tags": ["llm-d"], "post": "open-source/llm-d-batch-gateway-request-numbers.html", "kind": "Fix", "labels": [["bug", "d73a4a"]], "issues": [{"label": "#857", "url": "https://github.com/llm-d/llm-d-batch-gateway/issues/857"}], "desc": "The plan source decoded every request-body number as float64. A value such as 1e400 that ingestion had accepted therefore failed to parse and stopped the job and integers above 2^53 were rounded. Lines are now decoded with UseNumber and numbers pass through as written.", "desc_ko": "Plan Source가 Request Body의 숫자를 모두 float64로 읽어서 Ingestion이 받아 준 1e400 같은 값에서 Parse 오류가 나 Job이 멈췄습니다. 2^53을 넘는 정수는 반올림됐습니다. 이제 UseNumber로 읽어 숫자를 적힌 그대로 넘깁니다.", "desc_ja": "Plan Source が Request Body の数値をすべて float64 で読んでいたため Ingestion が受け付けた 1e400 のような値で Parse が失敗して Job が止まっていました。2^53 を超える整数は丸められていました。UseNumber で読むようにして数値を書かれたとおりに渡します。"},
        {"repo": "vllm-project/vllm", "number": 69271, "date": "2026-12-08", "title": "[Bugfix][KV Connector] Finish HF3FS saves of preempted requests before reuse", "github": "https://github.com/vllm-project/vllm/pull/69271", "tags": ["vLLM"], "post": "open-source/vllm-hf3fs-preempted-save-fence.html", "desc": "Preemption freed a request's blocks while its HF3FS save was still queued on a background thread so the save could store another request's KV under the preempted request's hashes. handle_preemptions now waits for those saves first. On an A10G main stored the wrong KV in 14 of 15 pages; all 15 matched with the fix.", "desc_ko": "HF3FS 저장이 Background Thread에서 기다리는 동안 Preemption이 요청의 Block을 먼저 풀어서 다른 요청의 KV가 Preempt된 요청의 Hash로 저장될 수 있었습니다. 이제 handle_preemptions가 그 저장을 먼저 기다립니다. A10G에서 main은 15 Page 중 14개에 잘못된 KV를 저장했고 수정 후에는 15개 모두 맞았습니다.", "desc_ja": "HF3FS の保存が Background Thread で待っている間に Preemption がRequestの Block を先に解放するため別のRequestの KV が Preempt されたRequestの Hash で保存されることがありました。handle_preemptions がその保存を先に待つようにしました。A10G で main は 15 Page 中 14 に誤った KV を保存して修正後は 15 すべて一致しました。", "kind": "Fix", "labels": [["bug", "d73a4a"], ["ready", "ededed"], ["kv-connector", "4417cb"]], "issues": [{"label": "#69269", "url": "https://github.com/vllm-project/vllm/issues/69269"}], "rank": 1},
        {"repo": "sgl-project/sglang", "number": 51644, "date": "2026-12-08", "title": "[Perf] scheduler: Vectorize the bounded-LPM gate prefix comparison", "github": "https://github.com/sgl-project/sglang/pull/51644", "tags": ["SGLang"], "post": "open-source/sglang-lpm-gate-vectorize.html", "kind": "Performance", "labels": [], "desc": "The bounded-LPM gate compared prefixes token by token in Python with the LPM policy and more than 128 waiting requests. Long windows now use NumPy and every non-timing result matches the old code in the tested cases. On an L4 with a 32k-token shared prefix one gate call fell from 166–202 ms to 5.9–8.0 ms; no consistent end-to-end gain was shown.", "desc_ko": "LPM 정책에서 대기 요청이 128개를 넘으면 bounded-LPM Gate가 Prefix를 Python에서 Token 하나씩 비교했습니다. 이제 긴 구간은 NumPy로 비교하고 시험한 경우에서 시간을 뺀 모든 결과가 기존 Code와 같습니다. 32k Token 공유 Prefix로 L4에서 잰 Gate 한 번의 시간은 166–202 ms에서 5.9–8.0 ms로 줄었습니다. End-to-End 개선은 일관되게 보이지 않았습니다.", "desc_ja": "LPM Policyで待機Requestが 128 を超えると bounded-LPM Gate が Prefix を Python で 1 Token ずつ比較していました。長い区間は NumPy で比較するようにして試した範囲では時間以外のすべての結果が従来のCodeと同じです。32k Token の共有 Prefix で L4 で測った Gate 1 回の時間は 166–202 ms から 5.9–8.0 ms に減りました。End-to-End の改善は一貫しては見られませんでした。", "rank": 3},
        {"repo": "vllm-project/vllm", "number": 72220, "date": "2026-12-07", "title": "[Bugfix][KV Offload] Refresh sliding-window block ids from the scheduler on cache reset", "github": "https://github.com/vllm-project/vllm/pull/72220", "tags": ["vLLM"], "post": "open-source/vllm-offload-swa-reset-block-ids.html", "desc": "Resetting the prefix cache with a sliding-window attention group while requests ran let the KV offloading connector read block ids the scheduler had already freed. The fix copies the scheduler's block ids into the connector on reset. Checked with unit tests and on an A10G.", "desc_ko": "Sliding Window Attention Group이 있을 때 요청 처리 중에 Prefix Cache를 초기화하면 KV Offloading Connector가 Scheduler가 이미 해제한 Block ID를 읽을 수 있었습니다. 초기화할 때 Scheduler의 Block ID를 Connector로 복사하도록 고쳤습니다. Unit Test와 A10G에서 확인했습니다.", "desc_ja": "Sliding Window Attention のGroupがあるときRequest処理中に Prefix Cache を初期化すると KV Offloading Connector が Scheduler の解放済み Block ID を読む状態になっていました。初期化時に Scheduler の Block ID を Connector へCopyするよう直しました。単体Testと A10G で確認しました。", "kind": "Fix", "labels": [["bug", "d73a4a"], ["kv-connector", "4417cb"], ["kv-cache-manager", "d065a7"]], "issues": [{"label": "#72193", "url": "https://github.com/vllm-project/vllm/issues/72193"}], "rank": 5},
        {"repo": "llm-d/llm-d-router", "number": 4751, "date": "2026-12-05", "title": "fix: return 429 rejected-saturated when a saturation filter drains the candidates", "github": "https://github.com/llm-d/llm-d-router/pull/4751", "tags": ["llm-d"], "post": "open-source/llm-d-router-saturation-429.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["area/flowcontrol", "ebd368"], ["size/XL", "ee5500"]], "desc": "With failOpen false a request whose candidates were all removed by the saturation filter got 503 rejected-no-endpoints (the same answer as an empty pool). It now gets 429 rejected-saturated when every failed scheduling profile was emptied by the saturation filter. Unit and director tests return 503 on the base commit and 429 with the fix.", "desc_ko": "failOpen이 false일 때 Saturation Filter가 후보를 모두 걸러 낸 요청도 Pool이 빈 경우와 같은 503 rejected-no-endpoints를 받았습니다. 이제 실패한 Scheduling Profile이 모두 Saturation Filter 때문에 비었으면 429 rejected-saturated를 돌려줍니다. Unit Test와 Director Test는 기준 Commit에서 503을 돌려주고 수정 후에는 429를 돌려줍니다.", "desc_ja": "failOpen が false のとき Saturation Filter が候補をすべて外したRequestも Pool が空の場合と同じ 503 rejected-no-endpoints を受けていました。失敗した Scheduling Profile がすべて Saturation Filter で空になった場合は 429 rejected-saturated を返すようにしました。Unit Test と Director Test は基準 Commit では 503 を返し修正後は 429 を返します。"},
        {"repo": "llm-d/llm-d-router", "number": 4412, "date": "2026-12-05", "title": "handlers: forward passthrough response chunks as they arrive", "github": "https://github.com/llm-d/llm-d-router/pull/4412", "tags": ["llm-d"], "post": "open-source/llm-d-router-passthrough-streaming.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/XXL", "ee0000"]], "issues": [{"label": "llm-d/llm-d#3089", "url": "https://github.com/llm-d/llm-d/issues/3089", "repro": "https://github.com/llm-d/llm-d/issues/3089#issuecomment-7039736614"}], "desc": "A gRPC server-streaming response routed with passthrough-parser reached the client only after the backend finished because the router's Endpoint Picker (EPP) buffered every chunk. It now forwards each chunk as it arrives. On a CPU kind node p50 time to first message fell from 1454.0 ms to 83.2 ms.", "desc_ko": "passthrough-parser로 보낸 gRPC Server-Streaming 응답은 Backend가 끝난 뒤에야 Client에 도착했습니다. Router의 Endpoint Picker(EPP)가 Chunk를 모두 모아 두었기 때문입니다. 이제 Chunk가 오는 대로 넘깁니다. CPU kind Node에서 첫 Message까지의 p50은 1454.0 ms에서 83.2 ms로 줄었습니다.", "desc_ja": "passthrough-parser で送った gRPC Server-Streaming の応答は Backend が終わってから Client に届いていました。Router の Endpoint Picker(EPP)が Chunk をすべてためていたためです。Chunk を届いた順に転送するようにしました。CPU の kind Node で最初の Message までの p50 は 1454.0 ms から 83.2 ms に減りました。", "rank": 2},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1147, "post": "open-source/inference-perf-worker-exit-wait-log.html", "date": "2026-12-02", "title": "fix: log while waiting for workers to exit and test the wait on the preprocessing failure path", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1147", "tags": ["Kubernetes SIGs"], "kind": "Test", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1132", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/1132"}], "desc": "No test caught a missing worker-exit wait on the preprocessing failure path and a long wait printed nothing until its 60 s warning. A new test checks that no worker is alive after the run and the wait now logs one INFO line after 1 s. Both new tests fail without the change.", "desc_ko": "Preprocessing 실패 경로에서 Worker 종료를 기다리지 않아도 잡는 Test가 없었고 기다림이 길어져도 60초 경고 전까지 아무것도 출력되지 않았습니다. 이제 실행 뒤 살아 있는 Worker가 없는지 Test가 확인하고 기다림이 1초를 넘으면 INFO Log를 한 줄 남깁니다. 새 Test 2개는 모두 변경 없이는 실패합니다.", "desc_ja": "Preprocessing の失敗経路で Worker の終了を待たなくても検出する Test がなくて待ちが長くなっても 60 秒の警告まで何も出力されませんでした。実行後に生きている Worker がないことを Test で確認して待ちが 1 秒を超えると INFO Log を 1 行出すようにしました。新しい Test 2 つはどちらも変更なしでは失敗します。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1130, "post": "open-source/inference-perf-timer-early-wake.html", "date": "2026-12-02", "title": "fix: re-check the clock after each timer wake so requests never dispatch early", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1130", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/XL", "ee5500"]], "issues": [{"label": "#1104", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/1104"}], "desc": "Under uvloop a timer could wake early. Some requests were therefore sent before their scheduled time. Both dispatch paths now re-check the clock after each wake and wait again until the deadline. Checked with fake-clock tests that fail before the fix and one real uvloop test.", "desc_ko": "uvloop에서는 Timer가 일찍 깨어날 수 있어 일부 요청이 예정 시각보다 먼저 나갔습니다. 두 전송 경로 모두 깨어날 때마다 시각을 다시 보고 예정 시각까지 다시 기다리도록 고쳤습니다. 수정 전에 실패하는 가짜 시계 Test와 실제 uvloop Test 하나로 확인했습니다.", "desc_ja": "uvloop では Timer が早く起きることがあって一部のRequestが予定時刻より前に送られていました。2 つの送信経路とも起きるたびに時刻を確かめ直して予定時刻まで待ち直すよう直しました。修正前に失敗する偽の時計のTestと実際の uvloop のTest 1 つで確認しました。"},
        {"repo": "kubernetes-sigs/node-readiness-controller", "number": 508, "post": "open-source/node-readiness-bootstrap-annotation-retry.html", "date": "2026-12-01", "title": "fix: retry bootstrap completion when the annotation write fails", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/pull/508", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]], "issues": [{"label": "#507", "url": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/507"}], "desc": "For a bootstrap-only rule a failed write of the bootstrap-completed annotation was recorded as a success and not retried and so the node could later be tainted again. The error is now returned and so the node is recorded as failed and requeued with backoff. Checked with a unit test that fails without the change and on a kind cluster.", "desc_ko": "bootstrap-only Rule에서 bootstrap-completed Annotation 쓰기가 실패해도 성공으로 기록되고 재시도되지 않았습니다. 그래서 그 Node가 나중에 다시 Taint될 수 있었습니다. 이제 오류를 돌려주므로 Node가 실패로 기록되고 Backoff와 함께 다시 처리됩니다. 변경 없이는 실패하는 Unit Test와 kind Cluster에서 확인했습니다.", "desc_ja": "bootstrap-only Rule で bootstrap-completed Annotation の書き込みが失敗しても成功として記録されて再試行されませんでした。そのためその Node が後で再び Taint されることがありました。Errorを返すようにしたので Node は失敗として記録されて Backoff 付きで再処理されます。変更なしでは失敗する単体Testと kind Cluster で確認しました。"},
        {"repo": "ros-controls/ros2_controllers", "number": 2762, "post": "open-source/ros2-cartesian-trajectory-any-joint-order.html", "date": "2026-11-30", "title": "cartesian_trajectory_controller: accept joints in any order", "github": "https://github.com/ros-controls/ros2_controllers/pull/2762", "tags": ["ROS 2"], "kind": "Feature", "labels": [], "issues": [{"label": "#2759", "url": "https://github.com/ros-controls/ros2_controllers/issues/2759"}], "desc": "The Cartesian trajectory controller accepted joints only in base-to-tip order because the kinematics plugin works in chain order. It now maps the joints to chain order and back and so the joint list can be in any order. Tests permute the joints for both position and start velocity.", "desc_ko": "Cartesian Trajectory Controller는 Joint를 Base에서 Tip 순서로 적어야만 받았습니다. Kinematics Plugin이 Chain 순서로 계산하기 때문입니다. 이제 Joint를 Chain 순서로 바꿔 계산하고 다시 되돌리므로 Joint 목록을 어떤 순서로 적어도 됩니다. Test는 위치와 시작 속도 모두에서 Joint 순서를 바꿔 확인합니다.", "desc_ja": "Cartesian Trajectory Controller は Joint を Base から Tip の順に書いたときしか受け付けませんでした。Kinematics Plugin が Chain の順で計算するためです。Joint を Chain の順に並べ替えて計算して元に戻すようにしたので Joint の一覧はどの順でも書けます。Test は位置と開始速度の両方で Joint の順を入れ替えて確認します。"},
        {"repo": "kubernetes-sigs/inference-perf", "number": 1120, "post": "open-source/inference-perf-collector-sentinel-wait.html", "date": "2026-11-29", "title": "fix: wait for workers to exit before the collector sentinel", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1120", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#913", "url": "https://github.com/kubernetes-sigs/inference-perf/issues/913", "repro": "https://github.com/kubernetes-sigs/inference-perf/issues/913#issuecomment-6978977669"}], "desc": "A multi-worker run returned without waiting for its workers. Metrics still in a worker's queue could therefore land behind the collector's stop sentinel and be lost while the run exited 0. The run now waits up to 60s for its workers to exit. An integration test failed on main in 3 of 3 runs and passes with the change.", "desc_ko": "여러 Worker로 도는 실행이 Worker를 기다리지 않고 끝났습니다. 그래서 Worker의 Queue에 남은 Metric이 Collector의 종료 표시 뒤로 밀려 사라질 수 있었고 실행은 0으로 끝났습니다. 이제 Worker가 끝날 때까지 최대 60초를 기다립니다. Integration Test가 main에서는 3번 중 3번 실패했고 변경 후에는 통과합니다.", "desc_ja": "複数の Worker で動く実行が Worker を待たずに終わっていました。そのため Worker の Queue に残った Metric が Collector の終了の印の後ろに回って失われることがあって実行は 0 で終わっていました。Worker が終わるまで最大 60 秒待つようにしました。統合Testは main で 3 回中 3 回失敗して変更後は通ります。"},
        {"repo": "kubernetes-sigs/kueue", "number": 19219, "date": "2026-11-27", "title": "Elastic partial scale-up: Start a suspended job on the admitted slice its pending scale-up probe replaces", "github": "https://github.com/kubernetes-sigs/kueue/pull/19219", "tags": ["Kubernetes SIGs"], "post": "open-source/kueue-elastic-partial-scaleup-suspended-job.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/integrations", "0052cc"], ["size/L", "ee9900"]], "issues": [{"label": "#19524", "url": "https://github.com/kubernetes-sigs/kueue/issues/19524"}], "desc": "With the partial scale-up strategy a suspended elastic Job could stay suspended while its partially admitted Workload held quota for example after an eviction and a partial re-admission. The Job now starts on its admitted slice while the scale-up probe that will replace that slice is still pending unless the slice is being deleted.", "desc_ko": "Partial Scale-up 전략에서는 Eviction 뒤 일부만 다시 승인된 경우처럼 Workload가 Quota를 쥐고 있는데도 Elastic Job이 Suspend 상태로 남을 수 있었습니다. 이제 그 Slice를 대체할 Scale-up Probe가 아직 대기 중이어도 이미 승인된 Slice에서 Job을 시작합니다. 그 Slice가 삭제 중이면 시작하지 않습니다.", "desc_ja": "Partial Scale-up 戦略では Eviction の後に一部だけ再承認された場合のように Workload が Quota を持っているのに Elastic Job が Suspend のまま残ることがありました。その Slice を置き換える Scale-up Probe がまだ待機中でも承認済みの Slice で Job を開始するようにしました。その Slice が削除中なら開始しません。"},
        {"repo": "llm-d/llm-d-router", "number": 4592, "post": "open-source/llm-d-router-empty-extra-args-null.html", "date": "2026-11-26", "title": "fix: drop the null arg kind-dev-env.sh renders for an empty VLLM_EXTRA_ARGS_* value", "github": "https://github.com/llm-d/llm-d-router/pull/4592", "tags": ["llm-d"], "kind": "Fix", "labels": [["area/dev", "ebd368"], ["size/XS", "009900"]], "issues": [{"label": "#4257", "url": "https://github.com/llm-d/llm-d-router/issues/4257"}], "desc": "With an empty VLLM_EXTRA_ARGS_* value the dev kind script rendered a bare list item that YAML read as null and each model server container got a null argument. The script now drops such an item. Checked with script tests and by rendering all five dev overlays.", "desc_ko": "VLLM_EXTRA_ARGS_* 값이 비어 있으면 개발용 kind Script가 빈 목록 항목을 만들었고 YAML은 그것을 null로 읽었습니다. 그래서 Model Server Container마다 null 인자가 붙었습니다. 이제 Script가 그런 항목을 지웁니다. Script Test와 개발용 Overlay 다섯 개를 모두 Rendering해서 확인했습니다.", "desc_ja": "VLLM_EXTRA_ARGS_* の値が空だと開発用の kind Script が空のList項目を作って YAML はそれを null として読んでいました。そのため Model Server の Container ごとに null の引数が付いていました。Script がその項目を取り除くようにしました。Script のTestと開発用 Overlay 5 つすべての Rendering で確認しました。"},
        {"repo": "kubernetes-sigs/model-serving-signals", "number": 84, "post": "open-source/model-serving-signals-vllm-tpot-note.html", "date": "2026-11-25", "title": "docs: note vllm tpot zero samples for single-token requests", "github": "https://github.com/kubernetes-sigs/model-serving-signals/pull/84", "tags": ["Kubernetes SIGs"], "kind": "Docs", "labels": [["kind/documentation", "c7def8"], ["size/XS", "009900"]], "desc": "vLLM records 0 TPOT for requests with at most one output token while SGLang, TensorRT-LLM and TokenSpeed skip them. As agreed in the issue the shared metric definition stays unchanged and the vLLM profile gets a note that links the vLLM fix.", "desc_ko": "vLLM은 출력 Token이 1개 이하인 요청의 TPOT을 0으로 기록하고 SGLang, TensorRT-LLM, TokenSpeed는 그 요청을 건너뜁니다. Issue에서 합의한 대로 공통 Metric 정의는 그대로 두고 vLLM Profile에 vLLM 수정을 가리키는 설명을 붙였습니다.", "desc_ja": "vLLM は出力 Token が 1 以下のRequestの TPOT を 0 と記録して SGLang、TensorRT-LLM、TokenSpeed はそのRequestを飛ばします。Issue での合意どおり共通の Metric 定義はそのままにして vLLM の Profile に vLLM の修正を指す注記を加えました。"},
        {"repo": "llm-d/llm-d-router", "number": 4411, "date": "2026-11-24", "title": "epp: write logs to stdout without blocking request handlers", "post": "open-source/llm-d-router-nonblocking-stdout-logs.html", "github": "https://github.com/llm-d/llm-d-router/pull/4411", "tags": ["llm-d"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/telemetry", "ebd368"]], "issues": [{"label": "#4340", "url": "https://github.com/llm-d/llm-d-router/issues/4340", "repro": "https://github.com/llm-d/llm-d-router/issues/4340#issuecomment-7042879480"}], "desc": "The EPP wrote logs to stdout synchronously. One blocked write therefore stopped every logging goroutine when nothing read the pipe and the EPP stopped answering requests while its health check still passed. Logs now go through a bounded queue that counts dropped records. Checked on kind.", "desc_ko": "EPP는 stdout에 Log를 동기로 썼습니다. 그래서 Pipe를 읽는 쪽이 없으면 막힌 쓰기 하나가 Log를 쓰는 Goroutine을 모두 세웠고 Health Check는 통과하는데 EPP는 요청에 답하지 못했습니다. 이제 Log는 크기가 정해진 Queue를 거치고 버린 Record 수를 셉니다. kind에서 확인했습니다.", "desc_ja": "EPP は stdout に Log を同期で書いていました。そのため Pipe を読む側がいないと詰まった書き込み 1 つが Log を書く Goroutine をすべて止めて Health Check は通るのに EPP はRequestに応答しなくなりました。Log はSizeの決まった Queue を通して捨てた Record の数を数えるようにしました。kind で確認しました。"},
        {"repo": "volcano-sh/volcano", "number": 6364, "date": "2026-11-23", "title": "scheduler: assign pods to subgroup policies without matchLabelKeys", "github": "https://github.com/volcano-sh/volcano/pull/6364", "tags": ["Volcano"], "post": "open-source/volcano-subgroup-policy-without-match-labels.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/M", "eebb00"]], "issues": [{"label": "#6363", "url": "https://github.com/volcano-sh/volcano/issues/6363", "repro": "https://github.com/volcano-sh/volcano/issues/6363#issuecomment-6984140850"}], "desc": "A PodGroup whose subGroupPolicy used only a labelSelector was never scheduled when minSubGroups was above zero because its matching pods were assigned to the default subJob instead of the policy's. They now go to their policy's subJob. Unit tests cover both policy forms.", "desc_ko": "subGroupPolicy에 labelSelector만 있는 PodGroup은 minSubGroups가 0보다 크면 Scheduling되지 않았습니다. 조건에 맞는 Pod가 Policy의 subJob이 아니라 기본 subJob으로 들어갔기 때문입니다. 이제 Policy의 subJob으로 들어갑니다. Unit Test로 두 Policy 형태를 모두 확인했습니다.", "desc_ja": "subGroupPolicy に labelSelector だけがある PodGroup は minSubGroups が 0 より大きいと Scheduling されませんでした。条件に合う Pod が Policy の subJob ではなく既定の subJob に入っていたためです。Policy の subJob に入るようにしました。Unit Test で 2 つの Policy の形を確認しました。"},
        {"repo": "kubernetes-sigs/lws", "number": 1341, "date": "2026-11-23", "title": "fix: reuse the existing revision when a leaderworkerset rolls back during an update", "github": "https://github.com/kubernetes-sigs/lws/pull/1341", "tags": ["Kubernetes SIGs"], "post": "open-source/lws-rollback-reuses-revision.html", "desc": "Rolling a LeaderWorkerSet back to its previous template during a rolling update created a second ControllerRevision for the same template. The fix reuses the existing revision. Checked with unit tests, envtest and kind.", "desc_ko": "Rolling Update 중에 LeaderWorkerSet을 이전 Template으로 되돌리면 같은 Template의 ControllerRevision이 하나 더 생겼습니다. 기존 Revision을 다시 쓰도록 고쳤습니다. Unit Test, envtest, kind로 확인했습니다.", "desc_ja": "Rolling Update の途中で LeaderWorkerSet を前の Template に戻すと同じ Template の ControllerRevision がもう一つ作られていました。既存の Revision を再利用するよう直しました。単体Test、envtest、kind で確認しました。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1338", "url": "https://github.com/kubernetes-sigs/lws/issues/1338"}]},
        {"repo": "kubernetes-sigs/jobset", "number": 1411, "post": "open-source/jobset-elastic-coordinator-scale-down.html", "date": "2026-11-23", "title": "Validate the coordinator on elastic ReplicatedJob scale-down", "github": "https://github.com/kubernetes-sigs/jobset/pull/1411", "tags": ["Kubernetes SIGs"], "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1409", "url": "https://github.com/kubernetes-sigs/jobset/issues/1409"}], "desc": "With ElasticJobSet enabled an update could scale the coordinator's ReplicatedJob below the coordinator pod index and so deleted the coordinator that the other pods still pointed to. Such an update is now rejected. Checked with unit tests and on kind.", "desc_ko": "ElasticJobSet을 켜면 Coordinator가 속한 ReplicatedJob을 Coordinator Pod 번호보다 작게 줄이는 Update가 통과했습니다. 그 결과 다른 Pod가 여전히 가리키는 Coordinator가 지워졌습니다. 이제 그런 Update를 거부합니다. Unit Test와 kind에서 확인했습니다.", "desc_ja": "ElasticJobSet を有効にすると Coordinator が属する ReplicatedJob を Coordinator Pod の番号より小さく縮める Update が通っていました。そのため他の Pod がまだ指している Coordinator が削除されました。そうした Update を拒否するようにしました。単体Testと kind で確認しました。"},
        {"repo": "ros-controls/ros2_control", "number": 3814, "date": "2026-11-22", "title": "Add int64 and uint64 handle data types", "github": "https://github.com/ros-controls/ros2_control/pull/3814", "tags": ["ROS 2"], "post": "open-source/ros2-control-int64-handles.html", "kind": "Feature", "labels": [], "issues": [{"label": "#3806", "url": "https://github.com/ros-controls/ros2_control/issues/3806"}], "desc": "As agreed in the issue this adds uint64 and int64 handle data types to ros2_control. The unsigned parsers now also reject negative input that used to wrap into range. Covered by tests at the type limits.", "desc_ko": "Issue에서 합의한 대로 ros2_control에 uint64와 int64 Handle 자료형을 추가했습니다. 부호 없는 Parser가 범위 안으로 돌아 들어오던 음수 입력도 이제 거부합니다. 자료형 경계값 Test로 확인했습니다.", "desc_ja": "Issue で合意したとおり ros2_control に uint64 と int64 の Handle Data型を加えました。符号なしの Parser は範囲内に回り込んでいた負の入力も拒否するようになりました。型の境界値のTestで確認しました。"},
        {"repo": "kubernetes-sigs/kwok", "number": 1816, "date": "2026-11-19", "title": "Keep node cumulative usage separate per resource", "github": "https://github.com/kubernetes-sigs/kwok/pull/1816", "tags": ["Kubernetes SIGs"], "post": "open-source/kwok-cumulative-usage-per-resource.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["size/L", "ee9900"]], "issues": [{"label": "#1815", "url": "https://github.com/kubernetes-sigs/kwok/issues/1815"}], "desc": "kwok kept a node's cumulative usage under the node name alone. All resources of a node therefore shared one total and a GPU's cumulative usage grew at the CPU's rate. Each resource now keeps its own total. A new test fails on main and passes with the change.", "desc_ko": "kwok은 Node의 누적 사용량을 Node 이름 하나로만 저장해서 한 Node의 Resource가 모두 같은 합계를 나눠 썼습니다. 그래서 GPU 누적 사용량이 CPU 값과 같은 속도로 늘었습니다. 이제 Resource마다 따로 합계를 둡니다. 새 Test는 main에서 실패하고 변경 후 통과합니다.", "desc_ja": "kwok は Node の累積使用量を Node 名だけで保存していたため 1 つの Node のすべての Resource が同じ合計を共有していました。そのため GPU の累積使用量が CPU の値と同じ速さで増えていました。Resource ごとに合計を持つようにしました。新しい Test は main で失敗して変更後は通ります。"},
        {"repo": "llm-d/llm-d-router", "number": 4310, "date": "2026-11-18", "title": "sidecar: report the prefill cached tokens on the P2P connector", "github": "https://github.com/llm-d/llm-d-router/pull/4310", "tags": ["llm-d"], "post": "open-source/llm-d-router-prefill-cached-tokens.html", "desc": "With the P2P KV connector clients received the decode pod's cached token count that counts the pulled prompt as cached. The fix reports the prefill pod's count instead in JSON and SSE responses. Tested with fake backends.", "desc_ko": "P2P KV Connector를 쓰면 Client가 Decode Pod의 Cached Token 수를 받았는데 이 값은 Prefill에서 가져온 Prompt까지 Cache로 셉니다. JSON과 SSE 응답 모두 Prefill Pod의 값을 보내도록 고쳤습니다. 가짜 Backend로 확인했습니다.", "desc_ja": "P2P KV Connector を使うと Client は Decode Pod の Cached Token 数を受け取っていました。この値は Prefill から取り込んだ Prompt まで Cache として数えます。JSON と SSE の両方の応答で Prefill Pod の値を返すよう直しました。偽の Backend で確認しました。", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/sidecar", "ebd368"], ["area/docs", "ebd368"], ["size/L", "ee9900"]]},
        {"repo": "llm-d/llm-d-router", "number": 4259, "date": "2026-11-18", "title": "scripts: split unquoted VLLM_EXTRA_ARGS_* items into separate args", "github": "https://github.com/llm-d/llm-d-router/pull/4259", "tags": ["llm-d"], "post": "open-source/llm-d-router-extra-args-split.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/dev", "ebd368"], ["area/docs", "ebd368"], ["size/L", "ee9900"]], "desc": "The dev kind script passed a VLLM_EXTRA_ARGS_* value with several flags to the model server as one argument and so the simulator failed to start. The script now writes each plain flag as its own list item. Other values are substituted unchanged as before.", "desc_ko": "개발용 kind Script는 Flag 여러 개가 든 VLLM_EXTRA_ARGS_* 값을 Model Server에 인자 하나로 넘겼습니다. 그래서 Simulator가 시작하지 못했습니다. 이제 Script가 Flag마다 목록 항목을 하나씩 만듭니다. 그 밖의 값은 전처럼 그대로 넣습니다.", "desc_ja": "開発用の kind Script は Flag を複数含む VLLM_EXTRA_ARGS_* の値を Model Server に 1 つの引数として渡していました。そのため Simulator が起動できませんでした。Script が Flag ごとにList項目を 1 つずつ作るようにしました。それ以外の値は以前と同じくそのまま入れます。"},
        {"repo": "llm-d/llm-d-router", "number": 4258, "date": "2026-11-18", "title": "preciseprefixcache: register the endpoint-notification source in pull mode", "github": "https://github.com/llm-d/llm-d-router/pull/4258", "tags": ["llm-d"], "post": "open-source/llm-d-router-pull-mode-kv-events.html", "kind": "Fix", "labels": [["kind/bug", "e11d21"], ["area/epp", "ebd368"], ["area/scheduling", "ebd368"], ["size/L", "ee9900"]], "issues": [{"label": "#4256", "url": "https://github.com/llm-d/llm-d-router/issues/4256"}], "desc": "In pull mode the precise prefix cache producer could start without subscribing to any KV events and no log said so because it did not declare that it needs an endpoint-notification source. It now registers that source by default in pull mode as similar plugins already do.", "desc_ko": "Pull Mode에서 Precise Prefix Cache Producer는 KV Event를 하나도 구독하지 않은 채 시작할 수 있었고 이를 알리는 Log도 없었습니다. Endpoint 알림 Source가 필요하다고 선언하지 않았기 때문입니다. 이제 다른 비슷한 Plugin처럼 Pull Mode에서 그 Source를 기본으로 등록합니다.", "desc_ja": "Pull Mode で Precise Prefix Cache Producer は KV Event を 1 つも購読しないまま起動することがありました。それを知らせる Log もありませんでした。Endpoint 通知の Source が必要だと宣言していなかったためです。似た Plugin と同じく Pull Mode でその Source を既定で登録するようにしました。"},
        {"repo": "llm-d/llm-d-inference-sim", "number": 920, "date": "2026-11-17", "title": "Exit non-zero when the simulator or dataset tool fails to start", "github": "https://github.com/llm-d/llm-d-inference-sim/pull/920", "tags": ["llm-d"], "post": "open-source/inference-sim-exit-non-zero.html", "kind": "Fix", "labels": [], "issues": [{"label": "#919", "url": "https://github.com/llm-d/llm-d-inference-sim/issues/919"}], "desc": "The simulator and the dataset tool logged a startup error and still exited with status 0 and a failed rank left the other ranks serving. Both now exit with status 1 on an error and a failed rank shuts the others down. A requested stop of the simulator still exits 0.", "desc_ko": "Simulator와 Dataset Tool은 시작 오류를 Log로 남기고도 상태 0으로 끝났고 실패한 Rank가 있어도 다른 Rank는 계속 요청을 받았습니다. 이제 둘 다 오류가 나면 상태 1로 끝나고 실패한 Rank는 다른 Rank도 내립니다. Simulator를 요청으로 멈추면 여전히 0으로 끝납니다.", "desc_ja": "Simulator と Dataset Tool は起動Errorを Log に残しても状態 0 で終わって失敗した Rank があっても他の Rank は動き続けていました。どちらもError時は状態 1 で終わって失敗した Rank は他の Rank も止めるようにしました。Simulator を要求で止めた場合は引き続き 0 で終わります。"},
        {"repo": "llm-d/llm-d-inference-sim", "number": 915, "date": "2026-11-17", "title": "Count only started requests in the latency histograms and running gauge", "github": "https://github.com/llm-d/llm-d-inference-sim/pull/915", "tags": ["llm-d"], "post": "open-source/inference-sim-started-requests-only.html", "kind": "Fix", "labels": [], "issues": [{"label": "#896", "url": "https://github.com/llm-d/llm-d-inference-sim/issues/896"}], "desc": "A request rejected during tokenization or validation was still counted as started and so it appeared in the running gauge and the latency histograms. The start event now comes after those steps. The change also fixes a separate bug: a request taken directly by a worker no longer decrements a queued request's LoRA waiting count.", "desc_ko": "Tokenization이나 검증에서 거부된 요청도 시작된 요청으로 세어져 실행 중 Gauge와 지연 시간 Histogram에 들어갔습니다. 이제 시작 Event는 그 단계 뒤에 기록합니다. 별개의 결함도 함께 고쳤습니다. Worker가 바로 가져간 요청이 대기 중인 요청의 LoRA 대기 수를 줄이지 않습니다.", "desc_ja": "Tokenization や検証で拒否されたRequestも開始済みとして数えられて実行中の Gauge と遅延時間の Histogram に入っていました。開始 Event はそれらの段階の後に記録するようにしました。別の不具合も併せて直しました。Worker が直接取ったRequestが待機中のRequestの LoRA 待機数を減らさなくなりました。"}
      ]
    },

    /* Case studies of the merged pull requests above, moved from Writing (user decision, 2026-12-08).
       The key matches the folder, because the article rail builds its tag links from it. */
    "open-source": {
      items: [
        {"title": "A Kueue KEP line on scale-up order after reactivation that the code did not guarantee and the author removed", "title_ko": "재활성화 후 Scale-up 순서를 Code가 보장하지 않아 작성자가 삭제한 Kueue KEP의 한 문장", "title_ja": "再有効化後の Scale-up の順序を Code が保証しておらず作成者が削除した Kueue KEP の一文", "url": "open-source/kueue-reactivated-slice-scale-up-order.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/kueue/pull/20249", "date": "2026-12-03", "dateLabel": "Dec 3, 2026", "desc": "kubernetes-sigs/kueue #20249 by reruno (open) defines what happens to a pending replacement slice when its workload slice is deactivated. One draft line said scaling resumes after the slice is reactivated and admitted again. While writing an integration test for my own PR #19708 I saw that the code can also resize the slice before admission. I asked which order the KEP wants. The author kept the current behavior and removed the line.", "desc_ko": "kubernetes-sigs/kueue #20249(reruno 작성, 열림)는 Workload Slice가 비활성화될 때 대기 중인 Replacement Slice를 어떻게 처리할지 정합니다. 초안에는 Slice가 다시 활성화되고 다시 승인된 뒤 Scale-up이 재개된다는 문장이 있었습니다. 제 PR #19708의 Integration Test를 쓰다가 Code가 승인 전에 Slice 크기를 바꿀 수도 있다는 것을 봤습니다. KEP가 어느 순서를 원하는지 물었습니다. 작성자는 현재 동작을 유지하고 그 문장을 지웠습니다.", "desc_ja": "kubernetes-sigs/kueue #20249(reruno 作成で Open)は Workload Slice が無効になったときに待機中の Replacement Slice をどう扱うかを定めます。草案には Slice が再び有効になり再び Admission された後に Scale-up が再開するという一文がありました。自分の PR #19708 の Integration Test を書いているときに Code が Admission の前に Slice の Size を変えることもあると気づきました。KEP がどちらの順序を求めるのかを質問しました。作成者は現在の動作を維持してその一文を削除しました。", "tags": ["Kubernetes SIGs"]},
        {"title": "An ungated Pod held back by a gated sibling in a Kubernetes Basic PodGroup and a question on the intended gating", "title_ko": "Gate를 푼 Pod가 다른 Pod의 Gate 때문에 대기하는 Kubernetes Basic PodGroup과 의도한 동작에 대한 질문", "title_ja": "Gate を外した Pod が別の Pod の Gate で待たされる Kubernetes の Basic PodGroup と意図した動作への質問", "url": "open-source/kubernetes-basic-podgroup-gated-sibling.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes", "github": "https://github.com/kubernetes/kubernetes/issues/144537", "date": "2026-12-02", "dateLabel": "Dec 2, 2026", "desc": "kubernetes/kubernetes #144537 by apullo777 (open) reports that an ungated Pod in a Basic PodGroup stays SchedulingGated while a sibling Pod still has a gate. I reproduced it and found an existing unit test case that expects this group-wide gating. The issue had already pointed to the goals of KEP-5547 where a Job without spec.scheduling has no all-or-nothing gate. Following the question in the issue I asked the scheduler maintainers which behavior Basic groups should have. As of Dec 31, 2026 there is no answer yet.", "desc_ko": "kubernetes/kubernetes #144537(apullo777 작성, 열림)은 Basic PodGroup에서 다른 Pod에 Gate가 남아 있는 동안 Gate를 푼 Pod도 SchedulingGated로 남는 현상을 보고합니다. 저는 이를 재현하고 이렇게 묶음 전체를 막는 동작을 기대값으로 둔 기존 Unit Test Case를 찾았습니다. Issue는 이미 spec.scheduling 없는 Job에는 전부 아니면 전무 방식의 Gate가 없다는 KEP-5547의 목표를 가리키고 있었습니다. Issue에 이미 있던 질문을 이어받아 Scheduler Maintainer에게 Basic 묶음이 어느 쪽으로 동작해야 하는지 물었습니다. 2026년 12월 31일 기준 아직 답은 없습니다.", "desc_ja": "kubernetes/kubernetes #144537(apullo777 作成で Open)は Basic PodGroup で別の Pod に Gate が残っている間は Gate を外した Pod も SchedulingGated のまま残る現象を報告しています。私はこれを再現し Group 全体を止めるこの動作を期待値にしている既存の Unit Test の Case を見つけました。Issue はすでに spec.scheduling のない Job には全部か無しかの Gate がないという KEP-5547 の目標を示していました。Issue にすでにあった問いを引き継いで Scheduler の Maintainer に Basic Group がどちらの動作をするべきかを質問しました。2026年12月31日時点でまだ回答はありません。", "tags": ["Kubernetes"]},
        {"title": "Gaps in a KServe named ClusterStorageContainer PR that I reviewed before closing my own overlapping PR", "title_ko": "겹치는 제 PR을 닫기 전에 KServe의 ClusterStorageContainer 지정 PR에서 짚은 빈틈", "title_ja": "重なる自分の PR を閉じる前に KServe の ClusterStorageContainer 指定 PR で指摘した抜け", "url": "open-source/kserve-named-storage-container-review.html", "source": "oss", "sourceLabel": "Open Source", "project": "KServe", "github": "https://github.com/kserve/kserve/pull/6041", "date": "2026-11-25", "dateLabel": "Nov 25, 2026", "desc": "kserve/kserve #6041 by atharvamhaske (open) lets an LLMInferenceService pick a named ClusterStorageContainer. I had built the same feature in #6613 before I found this PR. I listed three gaps from my build in a review and then closed mine because this one came first. The named container is skipped for hf:// and s3:// URIs. The controller does not watch ClusterStorageContainer. LoRA adapters can send several downloads to a container that does not declare multi-model support. mwaykole had raised the scheme and LoRA points in October.", "desc_ko": "kserve/kserve #6041(atharvamhaske 작성, 열림)은 LLMInferenceService가 이름으로 ClusterStorageContainer를 고르게 합니다. 저는 이 PR을 찾기 전에 #6613으로 같은 기능을 만들었습니다. 만들면서 찾은 빈틈 3가지를 Review에 적은 뒤 이 PR이 먼저였기 때문에 제 PR을 닫았습니다. hf://와 s3:// URI에서는 지정한 Container가 무시됩니다. Controller가 ClusterStorageContainer를 Watch하지 않습니다. LoRA Adapter가 있으면 Multi-model 지원을 밝히지 않은 Container에 Download 여러 개가 넘어갈 수 있습니다. Scheme과 LoRA 문제는 mwaykole이 10월에 먼저 지적했습니다.", "desc_ja": "kserve/kserve #6041(atharvamhaske 作成で Open)は LLMInferenceService が名前で ClusterStorageContainer を選べるようにします。私はこの PR を見つける前に #6613 で同じ機能を作っていました。作る中で見つけた 3 つの抜けを Review にまとめた後でこの PR が先だったので自分の PR を閉じました。hf:// と s3:// の URI では指定した Container が無視されます。Controller は ClusterStorageContainer を Watch しません。LoRA Adapter があると Multi-model への対応を宣言していない Container に複数の Download が渡る可能性があります。Scheme と LoRA の問題は mwaykole が 10月に先に指摘していました。", "tags": ["KServe"]},
        {"title": "3 points still open in an llm-d router API routing issue after a merged fix covered most of it", "title_ko": "병합된 수정이 대부분 해결한 llm-d Router의 API Routing Issue에 남은 세 가지 과제", "title_ja": "Merge された修正で大半が解決した llm-d Router の API Routing の Issue に残った 3 つの課題", "url": "open-source/llm-d-router-api-routing-open-points.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/3091", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "llm-d/llm-d-router #3091 by roytman (open) asks which paths and methods the router serves, passes through or rejects. I checked main and found that #3109 by satyamg1620 covers most of it. I listed three open points. A CORS preflight to a served path gets 405 from the coordinator but reaches the engine through the sidecar. The routing doc and some passthrough errors do not match the error envelopes. DetectAPIType still uses a substring match. chethanuk later fixed the error envelope point in #5784.", "desc_ko": "llm-d/llm-d-router #3091(roytman 작성, 열림)은 Router가 어떤 Path와 Method를 처리하고 넘기고 거부할지 묻습니다. main을 확인해 보니 satyamg1620의 #3109가 대부분을 해결했습니다. 남은 3가지를 정리했습니다. 처리 대상 Path로 가는 CORS Preflight는 Coordinator에서 405를 받지만 Sidecar를 거치면 Engine까지 갑니다. Routing 문서와 일부 Passthrough 오류가 오류 형식과 맞지 않습니다. DetectAPIType은 아직 부분 문자열 비교를 씁니다. 이후 chethanuk이 #5784에서 오류 형식 문제를 고쳤습니다.", "desc_ja": "llm-d/llm-d-router #3091(roytman 作成で Open)は Router がどの Path と Method を処理し転送し拒否するかを問います。main を確認すると satyamg1620 の #3109 で大半が解決していました。残る 3 点を整理しました。処理対象の Path への CORS Preflight は Coordinator では 405 を受けますが Sidecar を通ると Engine まで届きます。Routing の文書と一部の Passthrough の Error が Error 形式と合っていません。DetectAPIType はまだ部分文字列の比較を使っています。その後 chethanuk が #5784 で Error 形式の問題を直しました。", "tags": ["llm-d"]},
        {"title": "A Dynamo Ray leader flag that becomes the shell's $0 with an sh -c command and never reaches vLLM", "title_ko": "sh -c 명령에서 Shell의 $0이 되어 vLLM에 닿지 않는 Dynamo Ray Leader의 Flag", "title_ja": "sh -c の命令で Shell の $0 になり vLLM に届かない Dynamo の Ray Leader の Flag", "url": "open-source/dynamo-ray-leader-sh-c-executor-flag.html", "source": "oss", "sourceLabel": "Open Source", "project": "Dynamo", "github": "https://github.com/ai-dynamo/dynamo/issues/17158", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "ai-dynamo/dynamo #17158 by tmonty12 (open) plans to deprecate the operator-generated Ray launch for multinode vLLM. I added one more case. With an sh -c script as the container command the generated Ray leader appends --distributed-executor-backend ray after the script. The inner shell takes it as $0 and vLLM never sees it. I showed the rendered command and suggested that the deprecation warning cover this case too.", "desc_ko": "ai-dynamo/dynamo #17158(tmonty12 작성, 열림)은 Multinode vLLM을 위해 Operator가 만드는 Ray 실행을 지원 중단할 계획을 다룹니다. 저는 Case 하나를 더했습니다. Container 명령이 sh -c Script이면 생성된 Ray Leader는 Script 뒤에 --distributed-executor-backend ray를 붙입니다. 안쪽 Shell이 이를 $0으로 받아 vLLM에는 전달되지 않습니다. 생성된 명령을 보여 주고 지원 중단 경고가 이 Case도 다루자고 제안했습니다.", "desc_ja": "ai-dynamo/dynamo #17158(tmonty12 作成で Open)は Multinode の vLLM 向けに Operator が生成する Ray の起動を非推奨にする計画を扱います。私は Case を 1 つ加えました。Container の命令が sh -c の Script だと生成された Ray Leader は Script の後ろに --distributed-executor-backend ray を付けます。内側の Shell がこれを $0 として受け取るので vLLM には届きません。生成された命令を示し非推奨の警告でこの Case も扱うよう提案しました。", "tags": ["Dynamo"]},
        {"title": "An SGLang TPOT metric listed as unresolved in inference-perf that is back in SGLang v0.5.22 under a new name", "title_ko": "inference-perf에서 미해결로 분류됐지만 SGLang v0.5.22에서 새 이름으로 돌아온 TPOT Metric", "title_ja": "inference-perf で未解決とされていたが SGLang v0.5.22 で新しい名前で戻った TPOT Metric", "url": "open-source/inference-perf-sglang-tpot-metric-name.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/inference-perf/issues/669", "date": "2026-11-17", "dateLabel": "Nov 17, 2026", "desc": "kubernetes-sigs/inference-perf #669 by Bslabe123 (open) tracks metric-name drift for vLLM, SGLang and TGI. Its SGLang check lists sglang:time_per_output_token_seconds as unresolved. I checked SGLang tags. v0.4.0 has that name. None of the tags I checked from v0.4.6 to v0.5.21 has a per-request TPOT histogram. v0.5.22 and the later tags I checked name it sglang:request_time_per_output_token_seconds. I noted that the planned swap to inter_token_latency_seconds would weight by tokens.", "desc_ko": "kubernetes-sigs/inference-perf #669(Bslabe123 작성, 열림)는 vLLM과 SGLang과 TGI의 Metric 이름 변화를 추적합니다. SGLang 검사는 sglang:time_per_output_token_seconds를 미해결로 둡니다. SGLang Tag를 확인했습니다. v0.4.0에는 그 이름이 있습니다. v0.4.6부터 v0.5.21 사이에서 확인한 Tag에는 요청별 TPOT Histogram이 없었습니다. v0.5.22와 그 뒤에 확인한 Tag에서는 이름이 sglang:request_time_per_output_token_seconds입니다. 계획된 inter_token_latency_seconds로 바꾸면 Token 기준 분포가 된다는 점을 짚었습니다.", "desc_ja": "kubernetes-sigs/inference-perf #669(Bslabe123 作成で Open)は vLLM と SGLang と TGI の Metric 名の変化を追跡しています。SGLang の検査は sglang:time_per_output_token_seconds を未解決としています。SGLang の Tag を調べました。v0.4.0 にはその名前があります。v0.4.6 から v0.5.21 の間で確認した Tag には Request ごとの TPOT Histogram がありませんでした。v0.5.22 とそれ以降に確認した Tag では名前が sglang:request_time_per_output_token_seconds です。計画どおり inter_token_latency_seconds に替えると Token 基準の分布になることを指摘しました。", "tags": ["Kubernetes SIGs"]},
        {"title": "An llm-d router KV cache tier request that 2 merged PRs from its own author had already covered", "title_ko": "llm-d Router에 KV Cache의 Tier를 드러내 달라는 요청과 이를 이미 해결한 작성자의 병합 PR 두 개", "title_ja": "llm-d Router に KV Cache の Tier の公開を求めた Issue とそれをすでに満たしていた作成者の Merge 済み PR 2 件", "url": "open-source/llm-d-router-kv-tier-issue-covered.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/1952", "date": "2026-11-16", "dateLabel": "Nov 16, 2026", "desc": "llm-d/llm-d-router #1952 by nilig (open) asks the router to expose where cached KV blocks live. I checked main. #1962 added per-tier cached block counts that the precise producer fills. #2321 ranks P2P sources by the CPU tier count with a regression test. Both are by nilig and cover the case that motivated the issue. I suggested closing it and filing the rest separately.", "desc_ko": "llm-d/llm-d-router #1952(nilig 작성, 열림)는 Cache된 KV Block이 어디에 있는지 Router가 드러내 달라고 요청합니다. main을 확인했습니다. #1962가 Precise Producer가 채우는 Tier별 Cache Block 수를 추가했습니다. #2321은 Regression Test와 함께 P2P Source를 CPU Tier 수로 순위를 매깁니다. 두 PR 모두 nilig가 썼고 Issue를 낸 원래 사례를 해결합니다. Issue를 닫고 나머지는 따로 올리자고 제안했습니다.", "desc_ja": "llm-d/llm-d-router #1952(nilig 作成で Open)は Cache された KV Block がどこにあるかを Router が示すよう求めています。main を確認しました。#1962 が Precise Producer の埋める Tier ごとの Cache Block 数を追加しました。#2321 は Regression Test 付きで P2P Source を CPU Tier の数で順位付けします。どちらの PR も nilig が書いたもので Issue の発端となった事例を解決します。Issue を閉じて残りは別に起票するよう提案しました。", "tags": ["llm-d"]},
        {"title": "2 scopes for llm-d endpoint subsetting under flow control saturation and an issue closed with a decision to deprecate subsetting", "title_ko": "llm-d Flow Control의 포화도 판정에서 Endpoint Subsetting을 다루는 두 가지 방안과 지원 중단 결정으로 닫힌 Issue", "title_ja": "llm-d の Flow Control の飽和度判定で Endpoint Subsetting を扱う 2 つの案と非推奨化の決定で閉じた Issue", "url": "open-source/llm-d-router-subset-saturation-scopes.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/3077", "date": "2026-11-14", "dateLabel": "Nov 14, 2026", "desc": "llm-d/llm-d-router #3077 by elevran (closed) reports that flow control saturation ignores endpoint subsetting while legacy admission honors it for sheddable requests. I traced the Locate calls on main and noted that the protocol's MUST is on endpoint selection. I proposed two scopes: pool-wide saturation gating under both strategies or deprecating subsetting over an N+2 cycle. The deprecation scope followed a preference ahg-g had stated in #2334. elevran closed the issue on Nov 30 with a decision to deprecate subsetting.", "desc_ko": "llm-d/llm-d-router #3077(elevran 작성, 닫힘)은 Flow Control의 Saturation 판정이 Endpoint Subsetting을 무시하지만 기존 Admission은 Sheddable 요청에서 이를 반영한다고 보고합니다. main에서 Locate 호출을 따라가고 Protocol의 MUST는 Endpoint 선택에 걸린다는 점을 짚었습니다. 두 범위를 제안했습니다. 두 전략 모두에서 Pool 전체 Saturation으로 막는 것과 N+2 주기로 Subsetting을 지원 중단하는 것입니다. 지원 중단 범위는 ahg-g가 #2334에서 밝힌 선호를 따른 것입니다. elevran은 11월 30일 Subsetting을 지원 중단하기로 하고 Issue를 닫았습니다.", "desc_ja": "llm-d/llm-d-router #3077(elevran 作成で Closed)は Flow Control の Saturation 判定が Endpoint Subsetting を無視する一方で従来の Admission は Sheddable な Request でそれを反映すると報告しています。main で Locate の呼び出しを追い Protocol の MUST は Endpoint の選択にかかることを指摘しました。2 つの範囲を提案しました。両方の Strategy で Pool 全体の Saturation で止める案と N+2 の周期で Subsetting を非推奨にする案です。非推奨化の案は ahg-g が #2334 で示した意向に沿ったものです。elevran は 11月30日に Subsetting の非推奨化を決めて Issue を閉じました。", "tags": ["llm-d"]},
        {"title": "2 cohort-cycle tests added to a merged Kueue fix for workloads left pending after a move to another cohort tree", "title_ko": "다른 Cohort Tree로 옮긴 뒤 대기 Workload가 남던 Kueue 수정에 들어간 Cohort Cycle Test 2개", "title_ja": "別の Cohort Tree へ移った後に待機 Workload が残った Kueue の修正に入った Cohort Cycle の Test 2 件", "url": "open-source/kueue-cohort-requeue-cycle-tests.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/kueue/pull/18834", "date": "2026-11-16", "dateLabel": "Nov 16, 2026", "desc": "kubernetes-sigs/kueue #18834 by YevheniiOrlovEngineering (merged). When a ClusterQueue or Cohort moved to a cohort in another tree Kueue requeued only the new tree. Inadmissible workloads in the old tree stayed pending until an unrelated event. I checked the fix against its parent commit and wrote three more test cases. The author added my two cycle cases to the PR with a co-author line and left out the third because it also passes on main.", "desc_ko": "kubernetes-sigs/kueue #18834(YevheniiOrlovEngineering 작성, 병합됨). ClusterQueue나 Cohort가 다른 Tree의 Cohort로 옮겨 가면 Kueue는 새 Tree만 다시 Queue에 넣었습니다. 옛 Tree의 받아들일 수 없던 Workload는 관계없는 Event가 생길 때까지 대기했습니다. 저는 수정을 부모 Commit과 비교해 확인하고 Test Case 3개를 더 썼습니다. 작성자는 Cycle Case 2개를 Co-author 표기와 함께 PR에 넣었고 main에서도 통과하는 나머지 1개는 넣지 않았습니다.", "desc_ja": "kubernetes-sigs/kueue #18834(YevheniiOrlovEngineering 作成で Merge 済み)。ClusterQueue や Cohort が別の Tree の Cohort へ移ると Kueue は新しい Tree だけを Queue に戻していました。古い Tree の受け入れられなかった Workload は関係のない Event が起きるまで待機していました。私は修正を親 Commit と比べて確かめ Test Case を 3 件追加で書きました。作成者は Cycle の Case 2 件を Co-author の表記付きで PR に入れ main でも通る残り 1 件は入れませんでした。", "tags": ["Kubernetes SIGs"]},
        {"title": "A merged llm-d fair-share fix for uncharged prompt tokens and a test row that never reached the token count", "title_ko": "과금되지 않던 Prompt Token을 고친 llm-d Fair Share 수정과 Token 수 계산에 닿지 않는 Test 행", "title_ja": "課金されていなかった Prompt Token を直した llm-d の Fair Share 修正と Token 数の計算に届かない Test の行", "url": "open-source/llm-d-router-no-usage-prompt-charge-cases.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/pull/4280", "date": "2026-11-16", "dateLabel": "Nov 16, 2026", "desc": "llm-d/llm-d-router #4280 by satyamg1620 (merged). The weighted fair-share policy charged a stream without usage for its output but not its prompt. I ran the new tests with and without the fix and tried three more cases. I found that the test row for a missing token producer returned before the code it named. The author replied that the row now sends a body. In the PR's only commit and on main as of Dec 31, 2026 the row still leaves the body unset.", "desc_ko": "llm-d/llm-d-router #4280(satyamg1620 작성, 병합됨). Weighted Fair Share Policy는 Usage를 보고하지 않는 Stream에 출력만 과금하고 Prompt는 과금하지 않았습니다. 저는 새 Test를 수정이 있을 때와 없을 때 돌리고 Case 3개를 더 시험했습니다. Token Producer가 없는 경우의 Test 행이 이름에 적힌 Code에 닿기 전에 반환된다는 것을 찾았습니다. 작성자는 이제 그 행이 Body를 보낸다고 답했습니다. PR의 유일한 Commit과 2026년 12월 31일 기준 main에서 그 행은 여전히 Body를 비워 둡니다.", "desc_ja": "llm-d/llm-d-router #4280(satyamg1620 作成で Merge 済み)。Weighted Fair Share の Policy は Usage を報告しない Stream に出力だけを課金し Prompt を課金していませんでした。私は新しい Test を修正ありと修正なしで動かし Case を 3 件追加で試しました。Token Producer がない場合の Test の行が名前にある Code に届く前に戻ることを見つけました。作成者はその行が今は Body を送ると答えました。PR の唯一の Commit と 2026年12月31日時点の main ではその行はまだ Body を空のままにしています。", "tags": ["llm-d"]},
        {"title": "Async tests that ran with async scheduling off on CPU and an over-broad hold found in a vLLM encoder-deferral fix before merge", "title_ko": "병합 전 vLLM의 Encoder Deferral 수정에서 찾은 CPU에서 Async가 꺼진 채 돈 Async Test와 지나치게 넓은 Hold", "title_ja": "Merge 前の vLLM Encoder Deferral 修正で見つけた CPU で Async が切れた Async Test と広すぎる Hold", "url": "open-source/vllm-encoder-deferral-cpu-async-hold.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/67385", "date": "2026-11-16", "dateLabel": "Nov 16, 2026", "desc": "vllm-project/vllm #67385 by jjbuck (merged). The PR stops later image requests from overtaking a request deferred for encoder limits. I found that on CPU its async tests ran with async scheduling off and that the new hold also stopped a request with no image embeddings in its step. The author fixed both in separate commits and turned my repro into a test. I re-ran the new head on CPU before the merge.", "desc_ko": "vllm-project/vllm #67385(jjbuck 작성, 병합됨). 이 PR은 Encoder 한도 때문에 미뤄진 요청을 뒤에 온 Image 요청이 앞지르지 못하게 합니다. 저는 CPU에서 PR의 Async Test가 Async Scheduling이 꺼진 채 돈다는 것과 새 Hold가 그 Step에 Image Embedding이 없는 요청까지 멈춘다는 것을 찾았습니다. 작성자는 둘을 각각 다른 Commit으로 고치고 제 재현을 Test로 만들었습니다. 저는 병합 전에 새 head를 CPU에서 다시 돌렸습니다.", "desc_ja": "vllm-project/vllm #67385(jjbuck 作成で Merge 済み)。この PR は Encoder の上限で後回しにされた Request を後から来た Image の Request が追い越さないようにします。私は CPU で PR の Async Test が Async Scheduling の切れた状態で動くことと新しい Hold がその Step に Image Embedding のない Request まで止めることを見つけました。作成者は両方を別々の Commit で直し私の再現を Test にしました。私は Merge 前に新しい head を CPU でもう一度動かしました。", "tags": ["vLLM"]},
        {"title": "Decode stalls measured under a vLLM same-step priority eviction fix and absent from the same 24 cases after its revision", "title_ko": "같은 Step 안의 vLLM Priority Eviction을 고친 PR에서 측정한 Decode 정체와 수정 후 같은 Case 24개에서의 해소", "title_ja": "vLLM の同一 Step Priority Eviction 修正で測った Decode の停滞と修正後の同じ 24 Case での解消", "url": "open-source/vllm-priority-eviction-decode-stalls.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/59963", "date": "2026-11-16", "dateLabel": "Nov 16, 2026", "desc": "vllm-project/vllm #59963 by sudhanshu112233shukla (open with merge conflicts). The first version kept running requests sorted by priority. njhill asked whether that could hold up running decodes. In a scheduler-level CPU run with a 512-token budget low-priority decodes got as few as 178 of 600 tokens when 1,800-token priority-0 prefills arrived every two steps with no long-prefill threshold. After the author switched to the approach Aravind0403 described my 24 cases matched the base. The five repro tests still failed and three of them stopped at their own setup once I patched them locally.", "desc_ko": "vllm-project/vllm #59963(sudhanshu112233shukla 작성, Merge 충돌이 있는 열린 상태). 첫 Version은 실행 중인 요청을 우선순위로 정렬해 두었습니다. njhill은 그 방식이 실행 중인 Decode를 붙잡아 둘 수 있는지 물었습니다. 512 Token Budget의 CPU Scheduler 수준 실행에서 우선순위 0인 1,800 Token Prefill이 Long Prefill Threshold 없이 2 Step마다 도착하면 낮은 우선순위 Decode는 600 Token 중 178개까지 줄었습니다. 작성자가 Aravind0403이 설명한 방식으로 바꾼 후 제 Case 24개는 Base와 같아졌습니다. 재현 Test 5개는 여전히 실패했고 제가 Local에서 고치자 그중 3개가 Test 자체의 준비 단계에서 멈췄습니다.", "desc_ja": "vllm-project/vllm #59963(sudhanshu112233shukla 作成で Merge Conflict のある Open)。最初の Version は実行中の Request を優先度で並べていました。njhill はその方式が実行中の Decode を止めうるかを尋ねました。512 Token Budget での CPU の Scheduler 水準の実行で優先度 0 の 1,800 Token の Prefill が Long Prefill Threshold なしで 2 Step ごとに届くと低優先度の Decode は 600 Token のうち 178 まで減りました。作成者が Aravind0403 の説明した方式に変えた後は私の 24 Case が Base と一致しました。再現 Test 5 件はまだ失敗し手元で直すとそのうち 3 件が Test 自身の準備段階で止まりました。", "tags": ["vLLM"]},
        {"title": "A shorter Kueue recovery timeout that did not restore a non-TAS Job after node loss because its quota stayed the same", "title_ko": "Quota가 그대로라서 Node 장애 뒤 짧은 Kueue Recovery Timeout으로도 복구되지 않은 비TAS Job", "title_ja": "Quota が変わらず Node 障害後に短い Kueue の Recovery Timeout でも復旧しなかった非 TAS の Job", "url": "open-source/kueue-non-tas-node-failure-readmission.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/kueue/issues/12701", "date": "2026-11-16", "dateLabel": "Nov 16, 2026", "desc": "kubernetes-sigs/kueue #12701 by kimminw00 (open) asks Kueue to react to node failure for workloads without topology-aware scheduling. On kind with two simulated GPU workers I stopped the worker of a high-priority Job. Kueue evicted it after the recovery timeout and re-admitted it into the unchanged quota without preempting the low-priority Job. Its replacement Pods stayed Pending. A quota cut, Pod priorities or TAS changed the outcome. This tested a case ruslan-shaydullin had raised from reading the code.", "desc_ko": "kubernetes-sigs/kueue #12701(kimminw00 작성, 열림)은 Topology-Aware Scheduling을 쓰지 않는 Workload에서도 Kueue가 Node 장애에 반응하기를 요청합니다. 모의 GPU Worker 2대를 둔 kind에서 우선순위가 높은 Job의 Worker를 멈췄습니다. Kueue는 Recovery Timeout 뒤 그 Job을 Evict하고 바뀌지 않은 Quota 안으로 다시 Admit했습니다. 우선순위가 낮은 Job은 선점하지 않았고 교체 Pod는 Pending에 머물렀습니다. Quota 축소나 Pod 우선순위나 TAS를 쓰면 결과가 달라졌습니다. ruslan-shaydullin이 Code를 읽고 제기한 경우를 시험한 것입니다.", "desc_ja": "kubernetes-sigs/kueue #12701(kimminw00 作成で Open)は Topology-Aware Scheduling を使わない Workload でも Kueue が Node 障害に反応するよう求めています。模擬 GPU の Worker 2 台を置いた kind で優先度の高い Job の Worker を止めました。Kueue は Recovery Timeout の後にその Job を Evict し変わらない Quota の中へ再び Admit しました。優先度の低い Job は Preempt せず代わりの Pod は Pending のままでした。Quota の削減や Pod の優先度や TAS を使うと結果が変わりました。ruslan-shaydullin が Code を読んで挙げた場合を試したものです。", "tags": ["Kubernetes SIGs"]},
        {"title": "Missed KV events from healthy pods in llm-d push mode after one publisher left or the EPP restarted on kind", "title_ko": "kind에서 Publisher 하나가 떠나거나 EPP가 재시작된 뒤 llm-d Push 방식이 놓친 정상 Pod의 KV Event", "title_ja": "kind で Publisher が 1 つ抜けるか EPP が再起動した後に llm-d の Push 方式が取りこぼした正常な Pod の KV Event", "url": "open-source/llm-d-router-push-mode-kv-event-gaps.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/4105", "date": "2026-11-15", "dateLabel": "Nov 15, 2026", "desc": "llm-d/llm-d-router #4105 by ahg-g (open) plans to remove the bound ZMQ socket mode for KV events for a security reason. On kind with three simulator pods I measured a second reason. In push mode a prefix warmed on a healthy pod right after one publisher was deleted was not predicted in 5 of 5 tries. By my code reading the socket waits 5 s before it binds again. During a rolling restart the new EPP got no events while the old pod was terminating. Pull mode had neither gap in the same runs. sohom-cs called it a second reason for the removal.", "desc_ko": "llm-d/llm-d-router #4105(ahg-g 작성, 열림)는 보안상의 이유로 KV Event의 Bind ZMQ Socket 방식을 없앨 계획입니다. Simulator Pod 3개를 둔 kind에서 두 번째 이유를 측정했습니다. Push 방식에서는 Publisher 하나를 지운 직후 정상 Pod에 Warm-up한 Prefix를 5번 중 5번 모두 예측하지 못했습니다. 제가 Code를 읽은 바로는 Socket이 다시 Bind하기 전에 5 s를 기다립니다. Rolling Restart 중에는 이전 Pod가 종료되는 동안 새 EPP가 Event를 받지 못했습니다. 같은 실행에서 Pull 방식에는 두 빈틈이 모두 없었습니다. sohom-cs는 이것을 제거의 두 번째 이유라고 했습니다.", "desc_ja": "llm-d/llm-d-router #4105(ahg-g 作成で Open)は Security 上の理由で KV Event の Bind する ZMQ Socket 方式をなくす予定です。Simulator Pod 3 つの kind で 2 つ目の理由を測りました。Push 方式では Publisher を 1 つ消した直後に正常な Pod で Warm-up した Prefix を 5 回中 5 回とも予測できませんでした。私が Code を読んだ限りでは Socket は再び Bind する前に 5 s 待ちます。Rolling Restart の間は旧 Pod の終了中に新しい EPP が Event を受け取れませんでした。同じ実行で Pull 方式にはどちらの抜けもありませんでした。sohom-cs はこれを廃止の 2 つ目の理由と呼びました。", "tags": ["llm-d"]},
        {"title": "4 prefill chunks that filled the vLLM step budget delayed a priority-0 request to step 14 and became a test in a prefill-hold PR", "title_ko": "vLLM Step Budget을 채운 Prefill Chunk 4개가 우선순위 0 요청을 Step 14까지 늦추고 Prefill Hold PR의 Test가 된 경계 Case", "title_ja": "vLLM の Step Budget を埋めた Prefill Chunk 4 つが優先度 0 の Request を Step 14 まで遅らせ Prefill Hold の PR の Test になった境界 Case", "url": "open-source/vllm-priority-prefill-hold-budget-boundary.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/65283", "date": "2026-11-15", "dateLabel": "Nov 15, 2026", "desc": "vllm-project/vllm #65283 by StevenWang-CY (open) holds lower-priority prefills until a higher-priority request has its first output tokens. I ran a scheduler-level boundary case on CPU. With four 1,800-token prefills running in 128-token chunks that fill a 512-token budget a 10-token priority-0 request arriving at step 1 was first scheduled at step 14 on main and at step 1 with the PR. The author reproduced the numbers on the rebased branch and added that case as a test.", "desc_ko": "vllm-project/vllm #65283(StevenWang-CY 작성, 열림)은 우선순위가 높은 요청이 첫 출력 Token을 얻을 때까지 우선순위가 낮은 Prefill을 Hold합니다. CPU에서 Scheduler 수준의 경계 Case를 돌렸습니다. 1,800 Token Prefill 4개가 128 Token Chunk로 512 Token Budget을 채우는 동안 Step 1에 도착한 10 Token 우선순위 0 요청은 main에서 Step 14에 처음 Schedule되었고 PR에서는 Step 1이었습니다. 작성자는 Rebase한 Branch에서 같은 수치를 재현하고 그 Case를 Test로 추가했습니다.", "desc_ja": "vllm-project/vllm #65283(StevenWang-CY 作成で Open)は優先度の高い Request が最初の出力 Token を得るまで優先度の低い Prefill を Hold します。CPU で Scheduler 水準の境界 Case を動かしました。1,800 Token の Prefill 4 つが 128 Token の Chunk で 512 Token の Budget を埋める間に Step 1 に届いた 10 Token の優先度 0 の Request は main で Step 14 に初めて Schedule され PR では Step 1 でした。作成者は Rebase した Branch で同じ数値を再現しその Case を Test に加えました。", "tags": ["vLLM"]},
        {"title": "A long-prefill threshold or a one-in-flight limit alone left vLLM premium TTFT p99 flat or worse on an A10G and together cut it to about 0.30 times", "title_ko": "A10G에서 긴 Prefill Threshold나 동시 실행 1개 제한만으로는 vLLM의 Premium TTFT p99가 그대로거나 나빠졌고 함께 쓰면 약 0.30배로 감소", "title_ja": "A10G で長い Prefill の Threshold か同時実行 1 つの制限だけでは vLLM の Premium TTFT p99 が横ばいか悪化し併用で約 0.30 倍に低下", "url": "open-source/vllm-long-prefill-threshold-inflight-limit.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/issues/57413", "date": "2026-11-15", "dateLabel": "Nov 15, 2026", "desc": "vllm-project/vllm #57413 by javimp2003 (open) asks vLLM to limit concurrent partial prefills again. In the thread javimp2003 asked whether --long-prefill-token-threshold alone would protect short requests. On one A10G with Qwen2.5-3B and a 512-token budget under priority scheduling I measured premium TTFT p99 against an arm with neither control. One long prefill in flight gave 0.99. The threshold at 384 gave 1.09 to 1.19. Both together gave about 0.30 with contender latency at a median 1.25 to 1.38 times the baseline.", "desc_ko": "vllm-project/vllm #57413(javimp2003 작성, 열림)은 vLLM에 부분 Prefill의 동시 실행 제한을 다시 넣어 달라고 요청합니다. Thread에서 javimp2003은 --long-prefill-token-threshold만으로 짧은 요청을 보호할 수 있는지 물었습니다. 우선순위 Scheduling에서 Qwen2.5-3B와 512 Token Budget으로 A10G 한 대에서 두 제어 모두 없는 Arm 대비 Premium TTFT p99를 측정했습니다. 실행 중인 긴 Prefill 1개 제한은 0.99였습니다. Threshold 384는 1.09~1.19였습니다. 둘을 함께 쓰면 약 0.30이었고 경쟁 요청의 지연은 중앙값으로 기준의 1.25~1.38배였습니다.", "desc_ja": "vllm-project/vllm #57413(javimp2003 作成で Open)は vLLM に部分 Prefill の同時実行の制限を戻すよう求めています。Thread で javimp2003 は --long-prefill-token-threshold だけで短い Request を守れるかを尋ねました。優先度 Scheduling で Qwen2.5-3B と 512 Token の Budget を使い A10G 1 台で両方の制御がない Arm に対する Premium TTFT p99 を測りました。実行中の長い Prefill を 1 つに制限すると 0.99 でした。Threshold 384 は 1.09〜1.19 でした。両方を併用すると約 0.30 で競合する Request の Latency は中央値で基準の 1.25〜1.38 倍でした。", "tags": ["vLLM"]},
        {"title": "A PyTorch grouped GEMM CUDA graph check that missed the cuBLASLt group limit and a cache key both added after review", "title_ko": "PyTorch Grouped GEMM의 CUDA Graph 판정이 놓친 cuBLASLt Group 한도와 Cache Key를 Review 뒤 모두 추가", "title_ja": "PyTorch の Grouped GEMM の CUDA Graph 判定が見落とした cuBLASLt の Group 上限と Cache Key を Review 後に両方追加", "url": "open-source/pytorch-grouped-mm-cudagraph-group-count.html", "source": "oss", "sourceLabel": "Open Source", "project": "PyTorch", "github": "https://github.com/pytorch/pytorch/pull/210049", "date": "2026-12-17", "dateLabel": "Dec 17, 2026", "desc": "pytorch/pytorch #210049 by pengyanai (open) keeps _grouped_mm out of a CUDA graph only when ATen copies its offsets to the host. In a review I compared the PR's check with ATen's kernel selection. cuBLASLt takes only 1 to 1024 groups so fp16 with 1025 groups on sm90 to sm110 with CUDA 13.3 or later falls back and copies offsets while the check called it safe. In a second round I asked about a flag missing from the FX cache key. The author fixed both and added tests. My review was a reading of the code with no GPU run.", "desc_ko": "pytorch/pytorch #210049(pengyanai 작성, 열림)는 ATen이 Offset을 Host로 복사할 때만 _grouped_mm을 CUDA Graph 밖에 둡니다. Review에서 PR의 판정을 ATen의 Kernel 선택과 비교했습니다. cuBLASLt는 Group 1~1024개만 받으므로 CUDA 13.3 이상의 sm90~sm110에서 Group 1025개인 fp16은 Fallback으로 가서 Offset을 복사하는데 판정은 안전하다고 했습니다. 두 번째 Review에서는 FX Cache Key에 빠진 Flag를 물었습니다. 작성자는 둘 다 고치고 Test를 더했습니다. 제 Review는 GPU 실행 없이 Code를 읽은 것입니다.", "desc_ja": "pytorch/pytorch #210049(pengyanai 作成で Open)は ATen が Offset を Host に Copy するときだけ _grouped_mm を CUDA Graph の外に置きます。Review で PR の判定を ATen の Kernel 選択と比べました。cuBLASLt は Group 1〜1024 しか受けないため CUDA 13.3 以降の sm90〜sm110 で Group 1025 の fp16 は Fallback に進み Offset を Copy するのに判定は安全としていました。2 回目の Review では FX Cache Key に欠けた Flag を尋ねました。作成者は両方を直し Test を加えました。私の Review は GPU で動かさずに Code を読んだものです。", "tags": ["PyTorch"]},
        {"title": "A stale DRA GPU checkpoint entry that did not reproduce on an A10G because the kubelet retried the unprepare", "title_ko": "Kubelet의 Unprepare 재시도로 A10G에서 재현되지 않은 DRA GPU Checkpoint의 잔존 항목", "title_ja": "KubeletがUnprepareを再試行したためA10Gで再現しなかったDRA GPU Checkpointの残存項目", "url": "open-source/dra-gpu-stale-checkpoint-no-repro-a10g.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/dra-driver-nvidia-gpu/issues/1278", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "kubernetes-sigs/dra-driver-nvidia-gpu #1278 by gprocunier (open) reports deleted ResourceClaims left in the GPU plugin checkpoint as PrepareCompleted. The maintainers asked whether it reproduces on other systems. I ran the candidate reproducer from the issue on one A10G with kind three times. The kubelet kept retrying the unprepare while the plugin was down and delivered it when the plugin returned. No stale entry was left in any run.", "desc_ko": "gprocunier가 올린 kubernetes-sigs/dra-driver-nvidia-gpu #1278(Open)은 삭제된 ResourceClaim이 GPU Plugin Checkpoint에 PrepareCompleted로 남는 문제를 보고합니다. Maintainer들은 다른 환경에서도 재현되는지 물었습니다. A10G 한 대와 kind에서 Issue의 재현 절차 후보를 세 번 돌렸습니다. Kubelet은 Plugin이 내려간 동안 Unprepare를 계속 재시도했고 Plugin이 돌아오자 전달했습니다. 어느 실행에서도 잔존 항목은 남지 않았습니다.", "desc_ja": "gprocunierによるkubernetes-sigs/dra-driver-nvidia-gpu #1278（Open）は削除されたResourceClaimがGPU PluginのCheckpointにPrepareCompletedのまま残る問題を報告しています。Maintainerは他の環境でも再現するかを尋ねました。A10G 1台とkindでIssueにある再現手順の候補を3回実行しました。KubeletはPluginが止まっている間Unprepareを再試行し続けPluginが戻ると届けました。どの実行でも残存項目は残りませんでした。", "tags": ["Kubernetes SIGs"]},
        {"title": "vLLM adaptive prefill admission that stalled in warm-up on an A10G with its fixed step cost charged to a few prefill tokens", "title_ko": "고정 Step 비용이 소수의 Prefill Token에 얹혀 A10G Warm-up에서 멈춘 vLLM의 adaptive Prefill Admission", "title_ja": "固定Step Costが少数のPrefill Tokenに載りA10GのWarm-upで止まったvLLMのadaptive Prefill Admission", "url": "open-source/vllm-adaptive-prefill-a10g-stall.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/67811", "date": "2026-11-18", "dateLabel": "Nov 18, 2026", "desc": "vllm-project/vllm #67811 by matrixarkai (open) adds an opt-in time budget for prefill admission. I ran the PR's serve.py comparison on one A10G. A fixed 512-token threshold cut short-request TTFT p95 from 1,501 to 836ms against 1,024. The adaptive arm stalled in warm-up on both engines. A CPU scheduler simulation and a traced GPU rerun pointed at the fixed step cost being charged to a few prefill tokens. The author's next commit separated that cost and named the report. I kept reviewing later heads by reading the code.", "desc_ko": "matrixarkai가 올린 vllm-project/vllm #67811(Open)은 Prefill Admission에 선택형 시간 예산을 더합니다. A10G 한 대에서 PR의 serve.py 비교를 돌렸습니다. 고정 512 Token Threshold는 1,024 대비 짧은 요청 TTFT p95를 1,501ms에서 836ms로 줄였습니다. adaptive Arm은 두 Engine 모두 Warm-up에서 멈췄습니다. CPU Scheduler Simulation과 추적을 켠 GPU 재실행은 고정 Step 비용이 소수의 Prefill Token에 얹힌 것을 가리켰습니다. 작성자의 다음 Commit이 그 비용을 분리하고 보고를 언급했습니다. 이후 Head는 Code를 읽으며 계속 Review했습니다.", "desc_ja": "matrixarkaiによるvllm-project/vllm #67811（Open）はPrefill Admissionに任意の時間予算を加えます。A10G 1台でPRのserve.pyの比較を実行しました。固定の512 Token Thresholdは1,024と比べて短いRequestのTTFT p95を1,501msから836msに減らしました。adaptive Armは2つのEngineともWarm-upで止まりました。CPUでのScheduler SimulationとTraceを有効にしたGPUの再実行は固定Step Costが少数のPrefill Tokenに載っていることを示しました。作成者の次のCommitがそのCostを分離し報告に言及しました。以降のHeadはCodeを読んでReviewを続けました。", "tags": ["vLLM"]},
        {"title": "A vLLM sliding-window P/D backoff that failed on main and still lost a block on the reverse pull", "title_ko": "main에서 실행되지 않고 Reverse Pull에서도 Block을 잃은 vLLM의 Sliding Window P/D Backoff", "title_ja": "mainで動かずReverse PullでもBlockを失ったvLLMのSliding Window P/D Backoff", "url": "open-source/vllm-swa-backoff-reverse-pull-cap.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/65584", "date": "2026-11-18", "dateLabel": "Nov 18, 2026", "desc": "vllm-project/vllm #65584 by Aravind0403 (open) keeps the sliding-window block that the decoder's last-token recompute reads in P/D serving. On current main the patch raised in every connector setup because of a KV cache spec refactor. With that fixed the reverse pull on the prefill node still lost the block and the failures moved by one token. A one-token cap removed them in my CPU test. The author folded in both fixes and my test the same day.", "desc_ko": "Aravind0403가 올린 vllm-project/vllm #65584(Open)는 P/D Serving에서 Decoder가 마지막 Token을 다시 계산할 때 읽는 Sliding Window Block을 지킵니다. 현재 main에서는 KV Cache Spec Refactor 때문에 모든 Connector 구성에서 Patch가 예외를 냈습니다. 그것을 고친 후에도 Prefill Node의 Reverse Pull은 여전히 Block을 잃었고 실패 지점은 한 Token 옮겨 갔을 뿐입니다. 제 CPU Test에서는 1 Token 상한으로 실패가 사라졌습니다. 작성자는 같은 날 두 수정과 제 Test를 PR에 넣었습니다.", "desc_ja": "Aravind0403によるvllm-project/vllm #65584（Open）はP/D ServingでDecoderが最後のTokenを再計算するときに読むSliding WindowのBlockを守ります。現在のmainではKV Cache SpecのRefactorのためすべてのConnector構成でPatchが例外を出しました。それを直してもPrefill NodeのReverse Pullは依然としてBlockを失い失敗の位置が1 Tokenずれただけでした。私のCPU Testでは1 Tokenの上限で失敗が消えました。作成者は同じ日に2つの修正と私のTestをPRに取り込みました。", "tags": ["vLLM"]},
        {"title": "A vLLM top-p underflow that kept all 8192 tokens on main and one token on the replacement kernel", "title_ko": "main에서는 8192개 Token을 모두 남기고 대체 Kernel에서는 1개만 남긴 vLLM top-p Underflow", "title_ja": "mainでは8192個のTokenをすべて残し置き換えKernelでは1個だけ残したvLLMのtop-p Underflow", "url": "open-source/vllm-top-p-underflow-three-states.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/issues/68411", "date": "2026-11-18", "dateLabel": "Nov 18, 2026", "desc": "vllm-project/vllm #68411 by jeffchen006 (open) reports that standalone Triton top-p keeps the whole row when its normalization reference underflows. I ran the issue's reproducer under the Triton interpreter on three code states. main and the head of #60104 kept all 8192 tokens per row. The head of #66792 kept 1 which matches a float64 reference. Since #66792 removes the old kernel I did not send a separate fix. This was a small check.", "desc_ko": "jeffchen006이 올린 vllm-project/vllm #68411(Open)은 정규화 기준값이 Underflow하면 독립 Triton top-p가 행 전체를 남긴다고 보고합니다. Issue의 재현 Code를 Triton Interpreter로 세 Code 상태에서 돌렸습니다. main과 #60104 Head는 행마다 8192개 Token을 모두 남겼습니다. #66792 Head는 1개를 남겨 float64 기준값과 같았습니다. #66792가 옛 Kernel을 없애므로 별도 수정은 보내지 않았습니다. 작은 확인 작업이었습니다.", "desc_ja": "jeffchen006によるvllm-project/vllm #68411（Open）は正規化の基準値がUnderflowすると単独のTriton top-pが行全体を残すと報告しています。IssueのReproducerをTriton Interpreterで3つのCodeの状態で実行しました。mainと#60104のHeadは行ごとに8192個のTokenをすべて残しました。#66792のHeadは1個を残しfloat64の基準値と一致しました。#66792が古いKernelを削除するため別の修正は送りませんでした。小さな確認でした。", "tags": ["vLLM"]},
        {"title": "Mooncake TCP burst failures reproduced on CPU loopback and tied to per-peer admission limits", "title_ko": "CPU Loopback에서 재현해 Peer당 Admission 한도와 연결한 Mooncake의 TCP Burst 실패", "title_ja": "CPU Loopbackで再現しPeerごとのAdmission上限と結び付けたMooncakeのTCP Burst失敗", "url": "open-source/mooncake-tcp-burst-admission-limits.html", "source": "oss", "sourceLabel": "Open Source", "project": "Mooncake", "github": "https://github.com/kvcache-ai/Mooncake/issues/5585", "date": "2026-11-18", "dateLabel": "Nov 18, 2026", "desc": "kvcache-ai/Mooncake #5585 by AlanFokCo (open) reports that every TCP transfer fails after a high-concurrency burst in vLLM P/D serving. I built a CPU loopback stress test with the same TransferEngine calls the connector uses. On the 0.3.13.post1 wheel the burst failures came from per-peer admission limits that default to 1024. Probes after the burst failed in 2 of 3 runs. On 0.3.14 the probes passed even when the burst was overloaded.", "desc_ko": "AlanFokCo가 올린 kvcache-ai/Mooncake #5585(Open)는 vLLM P/D Serving에서 동시성이 높은 Burst 뒤 모든 TCP 전송이 실패한다고 보고합니다. Connector가 쓰는 것과 같은 TransferEngine 호출로 CPU Loopback 부하 Test를 만들었습니다. 0.3.13.post1 Wheel에서 Burst 실패는 기본값 1024인 Peer당 Admission 한도에서 나왔습니다. Burst 뒤 Probe는 3회 중 2회 실패했습니다. 0.3.14에서는 Burst가 과부하일 때도 Probe가 통과했습니다.", "desc_ja": "AlanFokCoによるkvcache-ai/Mooncake #5585（Open）はvLLMのP/D Servingで同時実行数の高いBurstの後すべてのTCP転送が失敗すると報告しています。Connectorが使うのと同じTransferEngineの呼び出しでCPU Loopbackの負荷Testを作りました。0.3.13.post1のWheelではBurstの失敗は既定値1024のPeerごとのAdmission上限から来ていました。Burst後のProbeは3回中2回失敗しました。0.3.14ではBurstが過負荷のときもProbeが成功しました。", "tags": ["Mooncake"]},
        {"title": "A vLLM SWA admission-cap test that could not run and a setup port that showed only its shared cases catch a wrong ref_cnt rule", "title_ko": "vLLM에서 실행되지 않던 SWA Admission 상한의 Test와 공유 Case만 틀린 ref_cnt 규칙을 잡는다는 것을 보인 Setup 이식", "title_ja": "動かなかったvLLMのSWA Admission上限Testと共有Caseだけが誤ったref_cnt規則を捕まえると示したSetupの移植", "url": "open-source/vllm-swa-admission-cap-test-port.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/66725", "date": "2026-11-17", "dateLabel": "Nov 17, 2026", "desc": "vllm-project/vllm #66725 by drago1234 (closed) proposed to fix a prefill livelock by counting only recyclable held blocks against the sliding-window admission cap. Its new test could not run because two spec classes no longer exist. I ported the setup from a sibling test and ran it on three code states. It failed on the merge base and passed on the PR. With every held block counted only the two shared cases failed. The PR was later closed and its rule merged in #75724 by njhill.", "desc_ko": "drago1234가 올린 vllm-project/vllm #66725(Closed)는 재활용할 수 있는 보유 Block만 Sliding Window Admission 상한에 세어 Prefill Livelock을 고치자고 제안했습니다. 새 Test는 Spec Class 두 개가 더는 없어서 실행되지 않았습니다. 이웃 Test의 Setup을 옮겨 세 Code 상태에서 돌렸습니다. Merge Base에서는 실패했고 PR에서는 통과했습니다. 보유 Block을 모두 세면 공유 Case 두 개만 실패했습니다. PR은 이후 닫혔고 그 규칙은 njhill의 #75724로 Merge되었습니다.", "desc_ja": "drago1234によるvllm-project/vllm #66725（Closed）は再利用できる保持BlockだけをSliding WindowのAdmission上限に数えてPrefillのLivelockを直すことを提案しました。新しいTestは2つのSpec Classがもう存在しないため動きませんでした。隣のTestからSetupを移し3つのCodeの状態で実行しました。Merge Baseでは失敗しPRでは成功しました。保持Blockをすべて数えると共有Caseの2つだけが失敗しました。PRはその後Closeされその規則はnjhillによる#75724でMergeされました。", "tags": ["vLLM"]},
        {"title": "vLLM SRPF scheduling on an A10G that cut short-request TTFT p99 from 5,967 to 1,939ms against FCFS at threshold 5 and a sweep behind its new default of 3", "title_ko": "A10G에서 Threshold 5로 FCFS 대비 짧은 요청 TTFT p99를 5,967ms에서 1,939ms로 줄인 vLLM SRPF Scheduling과 새 기본값 3을 정한 Sweep", "title_ja": "A10GでThreshold 5のときFCFSと比べ短いRequestのTTFT p99を5,967msから1,939msに減らしたvLLMのSRPF Schedulingと新しい既定値3を決めたSweep", "url": "open-source/vllm-srpf-a10g-threshold-sweep.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/58420", "date": "2026-11-17", "dateLabel": "Nov 17, 2026", "desc": "vllm-project/vllm #58420 by devtyagi3909 (open) adds Shortest Remaining Prefill First scheduling with starvation aging. I replayed one frozen trace of short and long requests on one A10G. At its threshold of 5 SRPF cut short-request TTFT p99 from 5,967 to 1,939ms against FCFS and long-request completion p95 grew 14%. A sweep of the new aging threshold showed lower values gave better short p99 against the expectation in the thread. The author then set the default to 3.", "desc_ko": "devtyagi3909가 올린 vllm-project/vllm #58420(Open)은 기아 방지 Aging을 둔 Shortest Remaining Prefill First Scheduling을 더합니다. 짧은 요청과 긴 요청을 담은 고정 Trace 하나를 A10G 한 대에서 다시 돌렸습니다. Threshold 5의 SRPF는 FCFS 대비 짧은 요청 TTFT p99를 5,967ms에서 1,939ms로 줄였고 긴 요청 완료 p95는 14% 늘었습니다. 새 Aging Threshold의 Sweep에서는 Thread의 예상과 달리 값이 낮을수록 짧은 요청 p99가 좋았습니다. 작성자는 이후 기본값을 3으로 정했습니다.", "desc_ja": "devtyagi3909によるvllm-project/vllm #58420（Open）は飢餓を防ぐAgingを持つShortest Remaining Prefill First Schedulingを加えます。短いRequestと長いRequestを含む固定のTrace 1つをA10G 1台で再生しました。Threshold 5のSRPFはFCFSと比べて短いRequestのTTFT p99を5,967msから1,939msに減らし長いRequestの完了p95は14%増えました。新しいAging ThresholdのSweepではThreadの予想に反して値が低いほど短いRequestのp99が良くなりました。作成者はその後既定値を3にしました。", "tags": ["vLLM"]},
        {"title": "Dynamo Planner scale-down on busy-worker heartbeats reproduced without a GPU in all four serving modes", "title_ko": "바쁜 Worker의 Heartbeat로 일어나는 Dynamo Planner Scale-down을 GPU 없이 네 Serving Mode 모두에서 재현", "title_ja": "忙しいWorkerのHeartbeatで起きるDynamo PlannerのScale-downをGPUなしで4つのServing Modeすべてで再現", "url": "open-source/dynamo-planner-heartbeat-idle-scale-down.html", "source": "oss", "sourceLabel": "Open Source", "project": "Dynamo", "github": "https://github.com/ai-dynamo/dynamo/issues/18726", "date": "2026-11-17", "dateLabel": "Nov 17, 2026", "desc": "ai-dynamo/dynamo #18726 by tmonty12 (open) reports that a v1.7 Planner can scale down busy v1.5 or v1.6 workers whose heartbeats carry only zero counts. I reproduced the planner half on main without a GPU by driving its state machine. One tick of such heartbeats lowered the target from 4 to 3 in every mode. A single work frame blocked it in prefill, decode and agg modes. I also noted why counting idle ticks would not bound the risk.", "desc_ko": "tmonty12가 올린 ai-dynamo/dynamo #18726(Open)은 v1.7 Planner가 0만 담긴 Heartbeat를 보내는 바쁜 v1.5나 v1.6 Worker를 Scale-down할 수 있다고 보고합니다. main의 Planner 상태 기계를 직접 구동해 GPU 없이 Planner 쪽 절반을 재현했습니다. 그런 Heartbeat 한 Tick만으로 모든 Mode에서 목표가 4에서 3으로 내려갔습니다. prefill, decode, agg Mode에서는 작업 Frame 하나가 이를 막았습니다. Idle Tick을 세는 방식으로는 위험을 묶을 수 없는 이유도 적었습니다.", "desc_ja": "tmonty12によるai-dynamo/dynamo #18726（Open）はv1.7のPlannerが0だけを含むHeartbeatを送る忙しいv1.5やv1.6のWorkerをScale-downしうると報告しています。mainのPlanner状態機械を直接動かしGPUなしでPlanner側の半分を再現しました。そのようなHeartbeatが1 TickあるだけですべてのModeで目標が4から3に下がりました。prefill、decode、agg Modeでは作業Frame 1つがそれを止めました。Idle Tickを数える方法ではRiskを抑えられない理由も書きました。", "tags": ["Dynamo"]},
        {"title": "An AIBrix KPA that scaled from 4 to 2 replicas on kind while its queue metric failed", "title_ko": "Queue Metric이 실패하는 동안 kind에서 Replica를 4개에서 2개로 줄인 AIBrix KPA", "title_ja": "Queue Metricが失敗している間にkindでReplicaを4から2に減らしたAIBrixのKPA", "url": "open-source/aibrix-failed-metric-scale-down-replay.html", "source": "oss", "sourceLabel": "Open Source", "project": "AIBrix", "github": "https://github.com/vllm-project/aibrix/issues/3439", "date": "2026-11-17", "dateLabel": "Nov 17, 2026", "desc": "vllm-project/aibrix #3439 by AarnavNoble (closed) reports that KPA and APA skip a failed metric source and let the rest scale the target down. The maintainer asked whether holding replicas is worth the capacity cost. I measured vLLM start-up on one A10G and replayed the case on kind. The KPA went from 4 to 2 replicas 13s after the queue endpoint went away with a 0s cooldown and after about 5 minutes with the default. The maintainer accepted an opt-in hold the same day.", "desc_ko": "AarnavNoble이 올린 vllm-project/aibrix #3439(Closed)는 KPA와 APA가 실패한 Metric Source를 건너뛰고 나머지로 목표를 줄인다고 보고합니다. Maintainer는 Replica를 지키는 것이 용량 비용만큼 가치가 있는지 물었습니다. A10G 한 대에서 vLLM 기동 시간을 재고 kind에서 그 경우를 재현했습니다. KPA는 Cooldown 0s에서는 Queue Endpoint가 사라진 13s 뒤에 Replica를 4개에서 2개로 줄였고 기본값에서는 약 5분 뒤에 줄였습니다. Maintainer는 같은 날 선택형 Hold를 받아들였습니다.", "desc_ja": "AarnavNobleによるvllm-project/aibrix #3439（Closed）はKPAとAPAが失敗したMetric Sourceを飛ばし残りで目標を減らすと報告しています。MaintainerはReplicaを保つことが容量のCostに見合うかを尋ねました。A10G 1台でvLLMの起動時間を測りkindでそのCaseを再現しました。KPAはCooldown 0sではQueue Endpointが消えた13s後にReplicaを4から2に減らし既定値では約5分後に減らしました。Maintainerは同じ日に任意のHoldを受け入れました。", "tags": ["AIBrix"]},
        {"title": "A LeRobot camera timeout during compile warmup reproduced without hardware and an unbounded retry found in the fix", "title_ko": "Hardware 없이 재현한 LeRobot Compile Warmup 중 Camera Timeout과 수정에서 찾은 무한 재시도", "title_ja": "Hardwareなしで再現したLeRobotのCompile Warmup中のCamera Timeoutと修正で見つけた無制限の再試行", "url": "open-source/lerobot-compile-warmup-unbounded-retry.html", "source": "oss", "sourceLabel": "Open Source", "project": "LeRobot", "github": "https://github.com/huggingface/lerobot/pull/4293", "date": "2026-11-20", "dateLabel": "Nov 20, 2026", "desc": "huggingface/lerobot #4293 by krmayn (open) retries a stale camera frame TimeoutError while torch.compile warmup is unfinished. I reproduced the timeout without hardware with the real OpenCVCamera and rollout loop and a fake engine that starves the camera thread. In my simulation the PR fixed the 1.5s stall in 3 of 3 runs. A camera that stopped before warmup made 240 read attempts in 8s with one warning. Setting ready as the stall ended crashed the PR in 5 of 5 runs. The PR has had no reply since my review.", "desc_ko": "huggingface/lerobot #4293(krmayn 작성, 열림)은 torch.compile Warmup이 끝나지 않은 동안 오래된 Camera Frame의 TimeoutError를 재시도합니다. 저는 실제 OpenCVCamera와 Rollout Loop에 Camera Thread를 굶기는 가짜 Engine을 붙여 Hardware 없이 Timeout을 재현했습니다. PR은 1.5s 정지를 고쳤습니다. Warmup 전에 멈춘 Camera는 경고 한 번과 함께 8s 동안 240번 읽기를 시도했습니다. 정지가 끝나는 순간 ready를 켜자 PR은 5회 모두 Crash했습니다. 제 Review 뒤로 PR에는 답이 없습니다.", "desc_ja": "huggingface/lerobot #4293(krmayn作成、Open)はtorch.compileのWarmupが終わるまで古いCamera FrameのTimeoutErrorを再試行します。私は実際のOpenCVCameraとRollout LoopにCamera Threadを止める偽のEngineをつなぎHardwareなしでTimeoutを再現しました。PRは1.5sの停止を直しました。Warmup前に止まったCameraは警告1回のまま8sで240回読み取りを試みました。停止の終わりと同時にreadyにするとPRは5回ともCrashしました。私のReviewの後PRに返信はありません。", "tags": ["LeRobot"]},
        {"title": "SGLang Mamba2 kernels that compiled during serving on an A10G with a second autotune left for the first burst", "title_ko": "두 번째 Autotune을 첫 Burst로 미룬 채 A10G에서 Serving 중 Compile된 SGLang Mamba2 Kernel", "title_ja": "2回目のAutotuneを初回Burstに残したままA10GでServing中にCompileされたSGLangのMamba2 Kernel", "url": "open-source/sglang-mamba2-serving-compile-repro.html", "source": "oss", "sourceLabel": "Open Source", "project": "SGLang", "github": "https://github.com/sgl-project/sglang/issues/51628", "date": "2026-11-20", "dateLabel": "Nov 20, 2026", "desc": "sgl-project/sglang #51628 by leejnau (closed) reports Mamba2 Triton kernels that compile after a NemotronH server is ready. My first try on an L4 with Falcon-H1 did not reproduce it because prefill CUDA graph capture compiled the kernels at startup. After leejnau pointed out that NemotronH disables that capture I reproduced it on an A10G with Nemotron-H-4B: 53 Mamba2 compiles after ready. Three optional pointers that were None at startup gave the first burst a new autotune key and the rest were re-specializations for new shapes. I then helped test #51984 instead of opening a second PR.", "desc_ko": "sgl-project/sglang #51628(leejnau 작성, 닫힘)은 NemotronH Server가 Ready가 된 뒤 Compile되는 Mamba2 Triton Kernel을 보고합니다. L4와 Falcon-H1로 한 첫 시도에서는 Prefill CUDA Graph Capture가 기동 중에 Kernel을 Compile해 재현되지 않았습니다. NemotronH는 그 Capture를 끈다는 leejnau의 설명 뒤 A10G와 Nemotron-H-4B로 재현했고 Ready 후 Mamba2 Compile이 53회였습니다. 기동 때 None이던 선택 Pointer 세 개가 첫 Burst에 새 Autotune Key를 만들었고 나머지는 새 Shape에 대한 재특수화였습니다. 이후 두 번째 PR을 여는 대신 #51984의 Test를 도왔습니다.", "desc_ja": "sgl-project/sglang #51628(leejnau作成、Closed)はNemotronHのServerがReadyになった後にCompileされるMamba2 Triton Kernelを報告しています。L4とFalcon-H1での最初の試行ではPrefill CUDA Graph Captureが起動中にKernelをCompileしたため再現しませんでした。NemotronHはそのCaptureを無効にするというleejnauの説明の後A10GとNemotron-H-4Bで再現しReady後のMamba2 Compileは53回でした。起動時にNoneだった3つの任意Pointerが初回Burstに新しいAutotune Keyを生み残りは新しいShapeへの再特殊化でした。その後2つ目のPRを開く代わりに#51984のTestを手伝いました。", "tags": ["SGLang"]},
        {"title": "A ros2_canopen CiA 402 driver that sent uninitialised memory as its controlword reproduced on virtual CAN and traced with Valgrind", "title_ko": "초기화하지 않은 Memory를 Controlword로 보낸 ros2_canopen CiA 402 Driver를 가상 CAN에서 재현하고 Valgrind로 추적", "title_ja": "未初期化のMemoryをControlwordとして送ったros2_canopenのCiA 402 Driverを仮想CANで再現しValgrindで追跡", "url": "open-source/ros2-canopen-uninitialised-controlword-repro.html", "source": "oss", "sourceLabel": "Open Source", "project": "ROS 2", "github": "https://github.com/ros-industrial/ros2_canopen/issues/464", "date": "2026-11-20", "dateLabel": "Nov 20, 2026", "desc": "ros-industrial/ros2_canopen #464 by m5p3nc3r (closed) reports Motor402 members with no initial value and a garbage controlword on a real bus. I reproduced it on master e13479d with the fake cia402_slave on vcan0: RPDO1 to node 2 carried 0x2F37 in 670 frames until init. Valgrind traced the bytes from the Motor402 allocation to sendmsg and found one more uninitialised member in DefaultHomingMode. Default initialisers gave 0x0100 and 0 Valgrind errors. jeldriks's #475 fixed it with my evidence credited and merged.", "desc_ko": "ros-industrial/ros2_canopen #464(m5p3nc3r 작성, 닫힘)는 초기값 없는 Motor402 Member와 실제 Bus의 쓰레기 Controlword를 보고합니다. 저는 master e13479d에서 vcan0에 가짜 cia402_slave를 붙여 재현했고 Node 2로 가는 RPDO1은 init 전까지 Frame 670개에 0x2F37을 실었습니다. Valgrind는 그 Byte를 Motor402 할당에서 sendmsg까지 추적했고 DefaultHomingMode에서 초기화되지 않은 Member를 하나 더 찾았습니다. Default Initializer를 넣자 0x0100과 Valgrind 오류 0개였습니다. 제 근거를 출처와 함께 담은 jeldriks의 #475가 병합되었습니다.", "desc_ja": "ros-industrial/ros2_canopen #464(m5p3nc3r作成、Closed)は初期値のないMotor402 Memberと実際のBusでのゴミのControlwordを報告しています。私はmaster e13479dでvcan0に偽のcia402_slaveをつないで再現しNode 2へのRPDO1はinitまでFrame 670個で0x2F37を運びました。ValgrindはそのByteをMotor402の確保からsendmsgまで追跡しDefaultHomingModeで未初期化のMemberをもう1つ見つけました。Default Initializerを入れると0x0100とValgrind Error 0個でした。私の根拠を出典付きで含めたjeldriksの#475がMergeされました。", "tags": ["ROS 2"]},
        {"title": "A vLLM chunk index fix for empty sequences checked on an A10G where 70 unwritten tokens dropped to 0", "title_ko": "A10G에서 쓰이지 않은 Token 70개를 0개로 줄인 vLLM의 빈 Sequence용 Chunk Index 수정", "title_ja": "A10Gで書かれなかったToken 70個が0個になったvLLMの空Sequence向けChunk Index修正の確認", "url": "open-source/vllm-empty-sequence-chunk-index-a10g.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/68757", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "vllm-project/vllm #68757 by chessing234 (open) numbers chunk indices by sequence when a sequence is empty. It fixes issue #68414 by jeffchen006, which I had planned to take with the same fix. I ran the issue's reproducer on an A10G with cu_seqlens [0, 5, 5, 75]. Without the fix 70 tokens were unwritten and the state error was nan. With the same numbering change the output error and the state error were both 0. I left the issue to this PR.", "desc_ko": "vllm-project/vllm #68757(chessing234 작성, 열림)은 빈 Sequence가 있을 때 Chunk Index를 Sequence 기준으로 번호 매깁니다. jeffchen006의 Issue #68414를 고치는 PR이고 저도 같은 수정으로 맡으려던 Issue였습니다. A10G에서 cu_seqlens [0, 5, 5, 75]로 Issue의 재현 Script를 돌렸습니다. 수정 전에는 Token 70개가 쓰이지 않았고 상태 오차가 nan이었습니다. 같은 번호 변경을 넣자 두 오차 모두 0이었습니다. Issue는 이 PR에 맡겼습니다.", "desc_ja": "vllm-project/vllm #68757(chessing234作成、Open)は空のSequenceがあるときChunk IndexをSequence基準で番号付けします。jeffchen006のIssue #68414を直すPRで私も同じ修正で引き受けるつもりだったIssueでした。A10Gでcu_seqlens [0, 5, 5, 75]を使いIssueの再現Scriptを動かしました。修正前はToken 70個が書かれず状態の誤差がnanでした。同じ番号付けの変更を入れると2つの誤差はどちらも0でした。IssueはこのPRに任せました。", "tags": ["vLLM"]},
        {"title": "An AIBrix scale-down hold for failed metric sources replayed on kind where its warnings hid half of the autoscaler events", "title_ko": "kind에서 다시 돌린 AIBrix의 Metric 실패 시 Scale-down Hold와 경고에 가려진 Autoscaler Event 절반", "title_ja": "kindで再生したAIBrixのMetric失敗時のScale-down HoldとWarningに隠れたAutoscaler Eventの半分", "url": "open-source/aibrix-metric-failure-hold-kind-replay.html", "source": "oss", "sourceLabel": "Open Source", "project": "AIBrix", "github": "https://github.com/vllm-project/aibrix/pull/3509", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "vllm-project/aibrix #3509 by AarnavNoble (merged) adds an opt-in hold on metric-driven scale-down while a metric source fails. I replayed issue #3439 on kind for KPA and APA twice. On the first version the hold worked but the warning fired on every pass and only 27 of 54 events reached the API server in one KPA run. A hold was also written to status as a failed scale. After the author's rework all KPA events arrived. A total outage still left the new gauges at 0 and the author fixed that before the merge.", "desc_ko": "vllm-project/aibrix #3509(AarnavNoble 작성, 병합됨)는 Metric Source가 실패하는 동안 Metric 기반 Scale-down을 멈추는 선택형 Hold를 더합니다. 저는 kind에서 Issue #3439를 KPA와 APA로 두 번 다시 돌렸습니다. 첫 Version에서 Hold는 동작했지만 경고가 매 Pass마다 나와 한 KPA 실행에서는 Event 54개 중 27개만 API Server에 닿았습니다. Hold가 Status에 실패한 Scale로 기록되기도 했습니다. 작성자가 고친 후에는 모든 KPA Event가 도착했습니다. 전체 장애에서는 새 Gauge가 0으로 남았고 작성자가 병합 전에 고쳤습니다.", "desc_ja": "vllm-project/aibrix #3509(AarnavNoble作成、Merge済み)はMetric Sourceが失敗している間Metric由来のScale-downを止める任意のHoldを加えます。私はkindでIssue #3439をKPAとAPAで2回再生しました。最初の版ではHoldは動きましたが警告が毎Pass出て1つのKPA実行ではEvent 54個中27個しかAPI Serverに届きませんでした。HoldがStatusに失敗したScaleとして記録されてもいました。作成者の作り直しの後はKPAのEventがすべて届きました。全面障害では新しいGaugeが0のままで作成者がMerge前に直しました。", "tags": ["AIBrix"]},
        {"title": "Kubernetes swap limit decreases on one node that either stayed stuck for 5 minutes or landed below current swap usage", "title_ko": "Node 하나에서 5분 동안 멈추거나 현재 Swap 사용량보다 낮게 적용된 Kubernetes의 Swap 한도 축소", "title_ja": "1つのNodeで5分間止まるか現在のSwap使用量より低く適用されたKubernetesのSwap上限の縮小", "url": "open-source/kubernetes-swap-limit-decrease-two-outcomes.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes", "github": "https://github.com/kubernetes/kubernetes/pull/142885", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "kubernetes/kubernetes #142885 by ajaysundark (merged) adds limits.swap and swap-aware in-place pod resize behind a feature gate. A decrease below current swap usage is deferred when the kubelet detects it. I tested it on a single-node cluster. A decrease sent after the workload settled stayed stuck for 5 minutes in 3 of 3 runs while swap usage did not move. The same decrease sent right after allocation went through in 5 of 5 runs and left the limit below usage. Applying such a limit directly led to an OOM kill once the cold pages were touched at the memory limit.", "desc_ko": "kubernetes/kubernetes #142885(ajaysundark 작성, 병합됨)는 Feature Gate 뒤에 limits.swap과 Swap을 고려한 In-place Pod Resize를 더합니다. 현재 Swap 사용량보다 낮아지는 축소는 미뤄집니다. 저는 단일 Node Cluster에서 시험했습니다. Workload가 안정된 뒤 보낸 축소는 Swap 사용량이 움직이지 않는 동안 3회 모두 5분 동안 멈춰 있었습니다. 할당 직후 보낸 같은 축소는 5회 모두 적용되어 한도가 사용량보다 낮아졌습니다. 그런 한도를 직접 적용하면 Memory 한도 상태에서 Cold Page를 건드릴 때 OOM Kill이 났습니다.", "desc_ja": "kubernetes/kubernetes #142885(ajaysundark作成、Merge済み)はFeature Gateの後ろにlimits.swapとSwapを考慮したIn-place Pod Resizeを加えます。現在のSwap使用量を下回る縮小は先送りされます。私は単一NodeのClusterで試しました。Workloadが落ち着いた後に送った縮小はSwap使用量が動かない間3回とも5分間止まったままでした。確保の直後に送った同じ縮小は5回とも適用され上限が使用量を下回りました。そのような上限を直接適用するとMemory上限の状態でCold Pageに触れたときにOOM Killになりました。", "tags": ["Kubernetes"]},
        {"title": "llm-d flow control releases rejected by the scheduler filter on kind that stopped in requests mode and continued in tokens and hybrid modes", "title_ko": "kind에서 Scheduler Filter가 거부한 llm-d Flow Control의 방출이 requests Mode에서는 멈추고 tokens와 hybrid Mode에서는 계속된 결과", "title_ja": "kindでScheduler Filterに拒否されたllm-dのFlow Controlの送り出しがrequests Modeで止まりtokensとhybrid Modeで続いた結果", "url": "open-source/llm-d-router-flow-control-release-reject-repro.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/2881", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "llm-d/llm-d-router #2881 by jtechapps (open) reports requests that flow control releases and the concurrency filter then rejects with a 503. I reproduced it on main with kind and llm-d-inference-sim under seeded bursts. Requests mode had 0 of 2880 such rejections while tokens and hybrid modes had 1803 and 1313. Later I measured a re-queue branch on the same setup. It did not materially reduce terminal 429s because a re-queued request was redispatched within a few milliseconds and rejected again.", "desc_ko": "llm-d/llm-d-router #2881(jtechapps 작성, 열림)은 Flow Control이 내보낸 요청을 Concurrency Filter가 503으로 거부하는 문제를 보고합니다. 저는 main에서 kind와 llm-d-inference-sim으로 Seed를 고정한 Burst를 보내 재현했습니다. requests Mode에서는 2880개 중 0개였고 tokens와 hybrid Mode에서는 1803개와 1313개였습니다. 이후 같은 구성에서 다시 줄 세우는 Branch를 측정했습니다. 다시 줄 선 요청이 몇 ms 안에 다시 나가 또 거부되었고 최종 429는 줄지 않았습니다.", "desc_ja": "llm-d/llm-d-router #2881(jtechapps作成、Open)はFlow Controlが送り出したRequestをConcurrency Filterが503で拒否する問題を報告しています。私はmainでkindとllm-d-inference-simを使いSeedを固定したBurstで再現しました。requests Modeでは2880件中0件でtokensとhybrid Modeでは1803件と1313件でした。その後同じ構成で再Queueを行うBranchを測りました。再QueueされたRequestは数ms以内に再び送り出されてまた拒否され最終的な429は減りませんでした。", "tags": ["llm-d"]},
        {"title": "vLLM multimodal render requests that raised generate TTFT from 1.4s to 21s on one A10G and a size-only path that kept it at 1.4s", "title_ko": "A10G 한 대에서 generate TTFT를 1.4s에서 21s로 늘린 vLLM의 Multimodal render 요청과 1.4s를 지킨 크기 기반 경로", "title_ja": "A10G 1台でgenerate TTFTを1.4sから21sに延ばしたvLLMのMultimodal render Requestと1.4sを保ったSize基準の経路", "url": "open-source/vllm-render-size-only-generate-ttft.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/issues/56172", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "vllm-project/vllm #56172 by capri-xiyue (open) proposes a lighter render API that can derive placeholders from image size. I measured that idea in steps. On CPU a size-only stub saved 33 to 59% of render CPU for 1080p and larger JPEG images on Qwen-VL with identical responses apart from request_id. On one A10G render requests on the same server raised mean generate TTFT from 1.4s to about 21s on main while engine queue time stayed flat. A size-only branch kept TTFT at 1.4s at twice the render rate. My PR #70236 with that path is open.", "desc_ko": "vllm-project/vllm #56172(capri-xiyue 작성, 열림)는 Image 크기에서 Placeholder를 얻을 수 있는 가벼운 render API를 제안합니다. 저는 이 생각을 단계별로 측정했습니다. CPU에서 1080p 이상 Qwen-VL JPEG Image용 크기 기반 Stub은 응답을 같게 유지하며 render CPU를 33~59% 줄였습니다. A10G 한 대에서는 같은 Server의 render 요청이 Engine Queue 시간은 그대로인 채 main의 generate TTFT를 1.4s에서 약 21s로 늘렸습니다. 크기 기반 Branch는 render를 두 배로 처리하면서 TTFT 1.4s를 지켰습니다. 그 경로를 담은 제 PR #70236은 열려 있습니다.", "desc_ja": "vllm-project/vllm #56172(capri-xiyue作成、Open)はImageのSizeからPlaceholderを得られる軽いrender APIを提案しています。私はこの考えを段階的に測りました。CPUでは1080p以上のQwen-VL JPEG Image向けのSize基準のStubが応答を同じに保ったままrender CPUを33〜59%減らしました。A10G 1台では同じServerのrender RequestがEngine Queue時間はそのままでmainのgenerate TTFTを1.4sから約21sに延ばしました。Size基準のBranchはrenderを2倍処理しながらTTFT 1.4sを保ちました。その経路を含む私のPR #70236はOpenです。", "tags": ["vLLM"]},
        {"title": "A node-readiness-controller taint failure that left a node schedulable for 11 minutes with no Warning event", "title_ko": "Warning Event 없이 Node를 11분 동안 Schedule 가능하게 둔 node-readiness-controller Taint 실패", "title_ja": "Warning EventなしでNodeを11分間Schedule可能なままにしたnode-readiness-controllerのTaint失敗", "url": "open-source/node-readiness-controller-silent-taint-failure-events.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/issues/362", "date": "2026-11-19", "dateLabel": "Nov 19, 2026", "desc": "kubernetes-sigs/node-readiness-controller #362 by Sreejesh06 (open) reports that failed taint operations emit no Warning event. I reproduced it on kind with the node patch denied through RBAC. The taint was not added and the node stayed schedulable for about 11 minutes with Events: none on the rule. Flooding was the open question for the proposed fix in #363. With its event calls applied 17 reconciler errors over 7 minutes produced 2 Event objects because client-go groups repeated events into a series.", "desc_ko": "kubernetes-sigs/node-readiness-controller #362(Sreejesh06 작성, 열림)는 Taint 작업이 실패해도 Warning Event가 나오지 않는다고 보고합니다. 저는 kind에서 RBAC으로 Node Patch를 막아 재현했습니다. Taint가 추가되지 않았고 Rule에는 Events: none인 채 Node가 약 11분 동안 Schedule 가능했습니다. 제안된 수정 #363의 남은 질문은 Event 범람이었습니다. 그 Event 호출을 넣자 7분 동안의 Reconciler 오류 17개가 Event Object 2개가 되었습니다. client-go가 반복 Event를 Series 하나로 묶기 때문입니다.", "desc_ja": "kubernetes-sigs/node-readiness-controller #362(Sreejesh06作成、Open)はTaintの操作が失敗してもWarning Eventが出ないと報告しています。私はkindでRBACによりNode Patchを拒否して再現しました。Taintは追加されずRuleにはEvents: noneのままNodeが約11分間Schedule可能でした。提案された修正#363の残る問いはEventの氾濫でした。そのEvent呼び出しを入れると7分間のReconciler Error 17個がEvent Object 2つになりました。client-goが繰り返すEventをSeries 1つにまとめるためです。", "tags": ["Kubernetes SIGs"]},
        {"title": "Counting the CI failures of a flaky ros2_control spawner test: 8 in about 85 runs and none in 644 local runs", "title_ko": "불안정한 ros2_control Spawner Test의 CI 실패 집계: 약 85회 중 8회, Local 644회 중 0회", "title_ja": "不安定な ros2_control の Spawner Test の CI 失敗を集計: 約 85 回中 8 回と Local 644 回中 0 回", "url": "open-source/ros2-control-flaky-spawner-test-ci-count.html", "source": "oss", "sourceLabel": "Open Source", "project": "ROS 2", "github": "https://github.com/ros-controls/ros2_control/issues/3815", "date": "2026-11-26", "dateLabel": "Nov 26, 2026", "desc": "ros-controls/ros2_control issue #3815 by christophfroehlich. A spawner test failed now and then in CI. I counted 8 failures in about 85 runs of the lyrical, rolling and Debian jobs and none in about 115 runs on Python 3.12 or older, sorted them into two shapes and ran the test 644 times locally without a failure. I found no root cause. christophfroehlich later found it in coverage.py and the issue closed with PR #3952.", "desc_ko": "christophfroehlich가 연 ros-controls/ros2_control Issue #3815입니다. Spawner Test 하나가 CI에서 가끔 실패했습니다. lyrical, rolling, Debian Job 약 85회 중 8회 실패와 Python 3.12 이하 약 115회 중 실패 0회를 세고 실패를 두 가지 모양으로 나눴습니다. Local에서는 644회 돌려도 실패하지 않았습니다. 저는 근본 원인을 찾지 못했습니다. 이후 christophfroehlich가 coverage.py에서 원인을 찾았고 Issue는 PR #3952로 닫혔습니다.", "desc_ja": "christophfroehlich が作成した ros-controls/ros2_control の Issue #3815 です。Spawner の Test が CI でときどき失敗していました。lyrical、rolling、Debian の Job 約 85 回中 8 回の失敗と Python 3.12 以前の約 115 回中 0 回を数えました。失敗は 2 つの形に分けました。Local では 644 回実行しても失敗しませんでした。私は根本原因を見つけられませんでした。その後 christophfroehlich が coverage.py に原因を見つけ Issue は PR #3952 で閉じました。", "tags": ["ROS 2"]},
        {"title": "Checking an llm-d prefix-cache fix against A10G measurements: exact at equal block sizes and 496 against 448 tokens at the default", "title_ko": "llm-d Prefix Cache 수정을 A10G 측정값과 대조: Block 크기가 같으면 일치하고 기본값에서는 448 대신 496 Token", "title_ja": "llm-d の Prefix Cache 修正を A10G の実測値と照合: Block Size が同じなら一致し既定値では 448 に対して 496 Token", "url": "open-source/llm-d-router-prefix-cache-block-size-check.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/pull/4525", "date": "2026-11-25", "dateLabel": "Nov 25, 2026", "desc": "llm-d/llm-d-router PR #4525 by dundysm stops the precise prefix producer from crediting the block that holds the last prompt token. I checked it against my A10G rows from issue #4373. With router and engine block sizes both 64 the prediction matched what vLLM served. At the router default of 16 it predicted 496 tokens where vLLM served 448. The author scoped the README and release note and added tests. I approved and the PR merged on Dec 6, 2026.", "desc_ko": "dundysm의 llm-d/llm-d-router PR #4525는 Precise Prefix Producer가 마지막 Prompt Token이 든 Block을 Cache 적중으로 세지 않게 합니다. 제가 Issue #4373에 올린 A10G 측정값과 대조했습니다. Router와 Engine의 Block 크기가 모두 64면 예측이 vLLM의 실제 값과 같았습니다. Router 기본값 16에서는 vLLM이 448 Token을 제공할 때 496 Token을 예측했습니다. 작성자가 README와 Release Note의 범위를 좁히고 Test를 더했으며 저는 승인했습니다. PR은 2026년 12월 6일 병합됐습니다.", "desc_ja": "dundysm の llm-d/llm-d-router PR #4525 は Precise Prefix Producer が最後の Prompt Token を含む Block を Cache Hit として数えないようにします。私が Issue #4373 に載せた A10G の実測値と照合しました。Router と Engine の Block Size がどちらも 64 なら予測は vLLM の実際の値と一致しました。Router の既定値 16 では vLLM が 448 Token を返すところを 496 Token と予測しました。作成者が README と Release Note の範囲を絞って Test を足し私は承認しました。PR は 2026年12月6日に Merge されました。", "tags": ["llm-d"]},
        {"title": "Recalculating a 1.41x to 1.17x throughput-ratio shift from published traces to scope an llm-d capacity scorer", "title_ko": "공개 Trace로 처리량 비율 1.41x에서 1.17x로의 변화를 다시 계산하고 llm-d Capacity Scorer 범위 정리", "title_ja": "公開 Trace から処理量の比 1.41x から 1.17x への変化を計算し直し llm-d の Capacity Scorer の範囲を整理", "url": "open-source/llm-d-router-capacity-scorer-trace-recalc.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/4491", "date": "2026-11-25", "dateLabel": "Nov 25, 2026", "desc": "llm-d/llm-d-router issue #4491 by mfournioux reports that the endpoint picker splits a burst evenly across GPUs of different speed. I recalculated from manasvin24's published per-request traces the AWQ/INT8 speed ratio falling from 1.41x to 1.17x as in-flight load rose. This supports manasvin24's point that a capacity label can only be a starting value. Building on manasvin24's suggestion to count dispatches at decision time I noted that in-flight load counts a request only after the pick so the scorer would need a reservation at selection time. No scorer code exists yet and the issue is open.", "desc_ko": "mfournioux가 연 llm-d/llm-d-router Issue #4491은 Endpoint Picker가 속도가 다른 GPU들에 Burst를 고르게 나눈다고 보고합니다. manasvin24가 공개한 요청별 Trace로 In-flight 부하가 늘 때 AWQ/INT8 속도 비율이 1.41x에서 1.17x로 떨어지는 것을 다시 계산했습니다. 이는 Capacity Label이 초기 추정값일 수밖에 없다는 manasvin24의 주장을 뒷받침합니다. 결정 시점에 Dispatch를 세자는 manasvin24의 제안에 이어 In-flight 부하는 고른 뒤에야 요청을 세므로 Scorer에는 고르는 시점의 예약도 필요하다고 짚었습니다. Scorer Code는 아직 없고 Issue는 열려 있습니다.", "desc_ja": "mfournioux が作成した llm-d/llm-d-router の Issue #4491 は Endpoint Picker が速度の違う GPU に Burst を均等に分けると報告しています。manasvin24 が公開した Request ごとの Trace から In-flight の負荷が増えると AWQ/INT8 の速度比が 1.41x から 1.17x に下がることを計算し直しました。これは Capacity Label が初期推定値にしかならないという manasvin24 の主張を裏付けます。決定時点で Dispatch を数えるという manasvin24 の提案を受けて In-flight の負荷は選んだ後にしか Request を数えないため Scorer には選ぶ時点の予約も要ると指摘しました。Scorer の Code はまだなく Issue は Open です。", "tags": ["llm-d"]},
        {"title": "Testing a vLLM HF3FS load-failure PR found three more failure cases and the author took my fix and test commits", "title_ko": "vLLM HF3FS Load 실패 PR을 Test해 실패 세 가지를 더 찾았고 작성자가 제 수정과 Test Commit을 넣음", "title_ja": "vLLM の HF3FS Load 失敗 PR を Test してさらに 3 つの失敗を見つけ作成者が私の修正と Test の Commit を取り込んだ", "url": "open-source/vllm-hf3fs-load-failure-review-fixes.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/69095", "date": "2026-11-22", "dateLabel": "Nov 22, 2026", "desc": "vllm-project/vllm PR #69095 by ZYZ666-RGB makes the HF3FS KV connector report failed loads. My tests from issue #69058 failed in three cases at its head: an assertion when a request finishes during its load, a wrong save boundary when only a later batch fails and a reused block id that marks another request as failed. The author added my fix and test commits and all three cases then passed on CPU. The PR is open and was not run on a GPU.", "desc_ko": "ZYZ666-RGB의 vllm-project/vllm PR #69095는 HF3FS KV Connector가 실패한 Load를 보고하게 합니다. Issue #69058에서 만든 제 Test가 PR Head에서 세 경우에 실패했습니다. Load 중에 요청이 끝나면 Assertion이 났고 뒤쪽 Batch만 실패하면 저장 경계가 틀렸고 재사용된 Block ID가 다른 요청을 실패로 표시했습니다. 작성자가 제 수정 Commit과 Test Commit을 넣었고 그 뒤 세 경우 모두 CPU에서 통과했습니다. PR은 열려 있고 GPU에서는 돌리지 않았습니다.", "desc_ja": "ZYZ666-RGB の vllm-project/vllm PR #69095 は HF3FS KV Connector が失敗した Load を報告するようにします。Issue #69058 で作った私の Test が PR の Head で 3 つの場合に失敗しました。Load 中に Request が終わると Assertion が起きました。後ろの Batch だけが失敗すると保存の境界がずれました。再利用された Block ID は別の Request を失敗扱いにしました。作成者が私の修正 Commit と Test Commit を入れその後 3 つとも CPU で通りました。PR は Open で GPU では実行していません。", "tags": ["vLLM"]},
        {"title": "A single-seed llm-d burst pilot on four A10Gs that could not separate #4313 from noise", "title_ko": "A10G 4장에서 Seed 하나로 돌린 llm-d Burst Pilot: #4313의 효과를 Noise와 구분하지 못함", "title_ja": "A10G 4 枚で Seed 1 つの llm-d Burst Pilot: #4313 の効果を Noise と区別できず", "url": "open-source/llm-d-router-burst-pilot-inconclusive.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/issues/1598", "date": "2026-11-22", "dateLabel": "Nov 22, 2026", "desc": "llm-d/llm-d-router issue #1598 by elevran is about requests piling onto one engine in a burst. I ran a single-seed pilot of DolevAdas's PR #4313 on four A10Gs. The busiest engine took 21.3 of 64 requests with the optimized-baseline profile, 21.0 with #4313 and 16.0 with round-robin. One seed cannot separate that change from noise. I reported it as inconclusive. The planned main run and the default profile were not done.", "desc_ko": "elevran의 llm-d/llm-d-router Issue #1598은 Burst에서 요청이 한 Engine에 몰리는 문제를 다룹니다. DolevAdas의 PR #4313을 A10G 4장에서 Seed 하나로 Pilot 실행했습니다. 가장 바쁜 Engine은 64요청 중 optimized-baseline Profile에서 21.3개, #4313에서 21.0개, round-robin에서 16.0개를 받았습니다. Seed 하나로는 그 변화를 Noise와 구분할 수 없습니다. 결론이 나지 않았다고 보고했습니다. 계획한 본 실행과 기본 Profile 실행은 하지 않았습니다.", "desc_ja": "elevran の llm-d/llm-d-router Issue #1598 は Burst で Request が 1 つの Engine に集まる問題を扱っています。DolevAdas の PR #4313 を A10G 4 枚で Seed 1 つの Pilot として実行しました。最も忙しい Engine は 64 Request のうち optimized-baseline Profile で 21.3、#4313 で 21.0、round-robin で 16.0 を受けました。Seed 1 つではその変化を Noise と区別できません。結論は出ないと報告しました。計画した本実行と既定 Profile の実行はしていません。", "tags": ["llm-d"]},
        {"title": "Reviewing an SGLang bootstrap room fix on CPU found four gaps and five of my commits went into the PR", "title_ko": "SGLang Bootstrap Room 수정을 CPU로 Review해 빈틈 네 개를 찾았고 제 Commit 다섯 개가 PR에 들어감", "title_ja": "SGLang の Bootstrap Room 修正を CPU で Review して 4 つの穴を見つけ私の Commit 5 つが PR に入った", "url": "open-source/sglang-bootstrap-room-binding-review.html", "source": "oss", "sourceLabel": "Open Source", "project": "SGLang", "github": "https://github.com/sgl-project/sglang/pull/52056", "date": "2026-11-21", "dateLabel": "Nov 21, 2026", "desc": "sgl-project/sglang PR #52056 by QNan0513 binds a PD disaggregation bootstrap room to the request that claims it. In a CPU review I found four gaps such as fingerprint inputs that change the KV without changing token ids and a duplicate prefill sender that failed the owner's room. The author took five of my commits with me as their author. The disaggregation unit tests passed except 14 environment failures seen before. The PR is open and I ran no GPU end-to-end test.", "desc_ko": "QNan0513의 sgl-project/sglang PR #52056은 PD 분리 실행의 Bootstrap Room을 그것을 차지한 요청에 묶습니다. CPU Review에서 빈틈 네 개를 찾았습니다. Token ID는 그대로인데 KV를 바꾸는 Fingerprint 입력과 소유자의 Room을 실패시키는 중복 Prefill Sender가 그 예입니다. 작성자는 제 Commit 다섯 개를 제 이름을 작성자로 둔 채 넣었습니다. 분리 실행 Unit Test는 전부터 보이던 환경 실패 14개를 빼고 통과했습니다. PR은 열려 있고 저는 GPU End-to-end Test를 돌리지 않았습니다.", "desc_ja": "QNan0513 の sgl-project/sglang PR #52056 は PD 分離実行の Bootstrap Room をそれを確保した Request に結び付けます。CPU での Review で 4 つの穴を見つけました。Token ID は変わらないのに KV を変える Fingerprint の入力や所有者の Room を失敗させる重複 Prefill Sender がその例です。作成者は私の Commit 5 つを私を作成者としたまま取り込みました。分離実行の Unit Test は以前からある環境の失敗 14 件を除いて通りました。PR は Open で私は GPU での End-to-end Test を実行していません。", "tags": ["SGLang"]},
        {"title": "Reproducing on CPU that an SGLang decode commits another request's first token when it reuses a live bootstrap room", "title_ko": "살아 있는 Bootstrap Room을 재사용한 SGLang Decode가 다른 요청의 첫 Token을 Commit하는 것을 CPU로 재현", "title_ja": "生きている Bootstrap Room を再利用した SGLang の Decode が別の Request の最初の Token を Commit することを CPU で再現", "url": "open-source/sglang-bootstrap-room-commit-repro.html", "source": "oss", "sourceLabel": "Open Source", "project": "SGLang", "github": "https://github.com/sgl-project/sglang/issues/51980", "date": "2026-11-21", "dateLabel": "Nov 21, 2026", "desc": "sgl-project/sglang issue #51980 by guesswhoami-ship-it reports that a decode request that reuses a live bootstrap room returns another request's output. I reproduced on main with a CPU unit test that the commit step checks only the room. In the issue's order request B's decode then commits request A's first token. A duplicate live room check cannot catch that order and I proposed a per-request fingerprint. QNan0513 had opened PR #52056 without seeing my comment and I continued there.", "desc_ko": "guesswhoami-ship-it의 sgl-project/sglang Issue #51980은 살아 있는 Bootstrap Room을 재사용한 Decode 요청이 다른 요청의 출력을 돌려준다고 보고합니다. main에서 CPU Unit Test로 Commit 단계가 Room만 확인한다는 것을 재현했습니다. Issue의 순서에서는 요청 B의 Decode가 요청 A의 첫 Token을 Commit합니다. 살아 있는 Room의 중복 확인으로는 그 순서를 잡을 수 없어서 요청별 Fingerprint를 제안했습니다. QNan0513은 제 Comment를 보기 전에 PR #52056을 열었고 저는 그곳에서 이어서 작업했습니다.", "desc_ja": "guesswhoami-ship-it の sgl-project/sglang Issue #51980 は生きている Bootstrap Room を再利用した Decode Request が別の Request の出力を返すと報告しています。main で CPU の Unit Test により Commit 段階が Room しか確認しないことを再現しました。Issue の順序では Request B の Decode が Request A の最初の Token を Commit します。生きている Room の重複確認ではその順序を捕まえられないため Request ごとの Fingerprint を提案しました。QNan0513 は私の Comment を見る前に PR #52056 を作成しており私はそこで作業を続けました。", "tags": ["SGLang"]},
        {"title": "Failed-load tests for the vLLM HF3FS connector that fail on main and pass with a local fix on CPU", "title_ko": "vLLM HF3FS Connector의 Load 실패 Test: main에서 실패하고 CPU의 Local 수정으로 통과", "title_ja": "vLLM の HF3FS Connector の Load 失敗 Test: main で失敗し CPU での Local 修正で成功", "url": "open-source/vllm-hf3fs-failed-load-tests.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/issues/69058", "date": "2026-11-21", "dateLabel": "Nov 21, 2026", "desc": "vllm-project/vllm issue #69058 by guesswhoami-ship-it reports that the HF3FS KV connector treats a failed load as finished. I found two more gaps: a failure in any batch but the last was lost and the recompute policy retried a request with 0 computed tokens without end. New CPU tests that drive a real Scheduler failed on main and passed with a local fix. The CUDA-only first batch case ran on CPU with a stub. The work then went into PR #69095 as tests and two commits.", "desc_ko": "guesswhoami-ship-it의 vllm-project/vllm Issue #69058은 HF3FS KV Connector가 실패한 Load를 완료로 처리한다고 보고합니다. 빈틈 두 개를 더 찾았습니다. 마지막을 뺀 Batch의 실패가 사라졌고 recompute 정책이 계산된 Token이 0개인 요청을 끝없이 다시 시도했습니다. 실제 Scheduler를 돌리는 새 CPU Test가 main에서 실패하고 Local 수정으로 통과했습니다. CUDA 전용인 첫 Batch 경우는 Stub을 써서 CPU에서 돌렸습니다. 이 작업은 이후 Test와 Commit 두 개로 PR #69095에 들어갔습니다.", "desc_ja": "guesswhoami-ship-it の vllm-project/vllm Issue #69058 は HF3FS KV Connector が失敗した Load を完了として扱うと報告しています。さらに 2 つの穴を見つけました。最後以外の Batch の失敗が失われ recompute Policy が計算済み Token 0 の Request を際限なく再試行していました。実際の Scheduler を動かす新しい CPU Test が main で失敗し Local 修正で通りました。CUDA 専用の最初の Batch のCaseは Stub を使って CPU で実行しました。この作業はその後 Test と Commit 2 つとして PR #69095 に入りました。", "tags": ["vLLM"]},
        {"title": "Reproducing the GDN boundary block reuse race between vLLM and LMCache on one A10G", "title_ko": "A10G 1장에서 vLLM과 LMCache 사이의 GDN 경계 Block 재사용 Race 재현", "title_ja": "A10G 1 枚で vLLM と LMCache の間の GDN 境界 Block の再利用 Race を再現", "url": "open-source/lmcache-gdn-boundary-block-race-a10g.html", "source": "oss", "sourceLabel": "Open Source", "project": "LMCache", "github": "https://github.com/LMCache/LMCache/issues/6778", "date": "2026-11-21", "dateLabel": "Nov 21, 2026", "desc": "LMCache issue #6778 by cmartins88 reports rare silent session corruption on a hybrid GDN model. I reproduced the path on upstream vLLM and LMCache with one A10G. vLLM frees a GDN boundary block and gives it back to the same request about 0.1 ms later while the LMCache store still lists it. Nothing orders the copy against the free. With a test-only 500 ms delay 0 of 3 restores matched a cold run and the control matched 3 of 3. This shows the race exists but not how often it happens.", "desc_ko": "cmartins88의 LMCache Issue #6778은 Hybrid GDN Model에서 드물게 Session이 조용히 망가진다고 보고합니다. A10G 1장으로 Upstream vLLM과 LMCache에서 그 경로를 재현했습니다. vLLM은 GDN 경계 Block을 해제하고 약 0.1ms 뒤 같은 요청에 돌려주는데 LMCache Store는 아직 그 Block을 목록에 들고 있습니다. 복사와 해제 사이에는 순서를 정하는 장치가 없습니다. Test 전용 500ms 지연에서 복원 3회 중 0회가 Cold 실행과 같았고 대조군은 3회 중 3회가 같았습니다. Race가 있다는 것은 보여 주지만 얼마나 자주 일어나는지는 보여 주지 않습니다.", "desc_ja": "cmartins88 の LMCache Issue #6778 は Hybrid GDN Model でまれに Session が静かに壊れると報告しています。A10G 1 枚で Upstream の vLLM と LMCache でその経路を再現しました。vLLM は GDN の境界 Block を解放し約 0.1ms 後に同じ Request に返しますが LMCache Store はまだその Block を一覧に持っています。Copy と解放の間に順序を決める仕組みはありません。Test 専用の 500ms の遅延では復元 3 回中 0 回が Cold 実行と一致し対照条件は 3 回中 3 回が一致しました。Race があることは示しますがどれくらいの頻度で起きるかは示しません。", "tags": ["LMCache"]},
        {"title": "Logging the inference-perf worker exit wait and testing it on the preprocessing failure path", "title_ko": "inference-perf Worker 종료 대기에 Log를 더하고 전처리 실패 경로에서 Test로 확인", "title_ja": "inference-perfのWorker終了待ちにLogを加え前処理失敗の経路でTestする", "url": "open-source/inference-perf-worker-exit-wait-log.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1147", "date": "2026-12-02", "dateLabel": "Dec 2, 2026", "desc": "kubernetes-sigs/inference-perf #1147. A follow-up to my #1120 for two gaps the reviewer found. Deleting the worker wait on the preprocessing failure path left every test green. The wait printed nothing until its 60 s warning. The preprocessing timeout test now asserts that no worker is alive when the run returns. The wait logs one INFO line once it passes 1 s. The new log tests run on a fake clock.", "desc_ko": "kubernetes-sigs/inference-perf #1147. 제 #1120 Review에서 나온 두 빈틈을 메운 후속 PR입니다. 전처리 실패 경로의 Worker 종료 대기를 지워도 모든 Test가 통과했고 대기 중에는 60 s 경고 전까지 아무것도 출력되지 않았습니다. 이제 전처리 Timeout Test가 실행이 끝났을 때 살아 있는 Worker가 없는지 확인하고 대기가 1 s를 넘으면 INFO Log 한 줄을 남깁니다. 새 Log Test는 가짜 Clock 위에서 돕니다.", "desc_ja": "kubernetes-sigs/inference-perf #1147。私の#1120のReviewで見つかった2つの抜けを埋める後続PRです。前処理失敗の経路でWorker終了待ちを消してもすべてのTestが通りました。待ちの間は60 sの警告まで何も出力されませんでした。今は前処理TimeoutのTestが実行の終わりに生きているWorkerがないことを確かめます。待ちが1 sを超えるとINFO Logを1行出します。新しいLogのTestは偽のClockの上で動きます。", "tags": ["Kubernetes SIGs"]},
        {"title": "Stopping inference-perf requests from leaving before their scheduled time on uvloop", "title_ko": "uvloop에서 예정 시각보다 먼저 나가던 inference-perf 요청 차단", "title_ja": "uvloopで予定時刻より前に出ていたinference-perfのRequestを止める", "url": "open-source/inference-perf-timer-early-wake.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1130", "date": "2026-12-02", "dateLabel": "Dec 2, 2026", "desc": "kubernetes-sigs/inference-perf #1130. Workers sent a request as soon as one uvloop timer fired. That timer can wake about 1 ms early. 32 and 44 of 100 requests started before their scheduled time in my two runs with 2 workers. Both dispatch paths now share _wait_until. It re-checks the clock after every wake and rounds each wait up to the next millisecond. The reviewer found a busy-spin in my first version and the rounding came from that review.", "desc_ko": "kubernetes-sigs/inference-perf #1130. Worker는 uvloop Timer 한 번이 깨어나면 바로 요청을 보냈고 그 Timer는 약 1 ms 일찍 깨어날 수 있습니다. Worker 2개로 돌린 제 실행에서는 100개 중 32개와 44개가 예정 시각보다 먼저 시작했습니다. 이제 두 발송 경로가 _wait_until을 함께 쓰며 깨어날 때마다 Clock을 다시 확인하고 대기를 다음 Millisecond로 올림합니다. Reviewer가 첫 Version의 Busy-spin을 찾았고 올림은 그 Review에서 나왔습니다.", "desc_ja": "kubernetes-sigs/inference-perf #1130。WorkerはuvloopのTimerが1回起きるとすぐRequestを送っていました。そのTimerは約1 ms早く起きることがあります。Worker 2つで動かした私の実行では100件中32件と44件が予定時刻より前に始まりました。今は2つの送信経路が_wait_untilを共有します。起きるたびにClockを確認し直して待ちを次のMillisecondに切り上げます。Reviewerが最初の版のBusy-spinを見つけました。切り上げはそのReviewから生まれました。", "tags": ["Kubernetes SIGs"]},
        {"title": "Retrying a failed bootstrap annotation write that let node-readiness-controller taint a bootstrapped node", "title_ko": "Bootstrap Annotation 쓰기 실패 뒤 Taint되던 node-readiness-controller Node를 재시도로 보호", "title_ja": "Bootstrap Annotationの書き込み失敗後にTaintされていたnode-readiness-controllerのNodeを再試行で防ぐ", "url": "open-source/node-readiness-bootstrap-annotation-retry.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/node-readiness-controller/pull/508", "date": "2026-12-01", "dateLabel": "Dec 1, 2026", "desc": "kubernetes-sigs/node-readiness-controller #508. A failed write of the bootstrap-completed annotation for a bootstrap-only rule on a ready node without the rule taint was logged but counted as a successful evaluation. Nothing retried it and a later condition change could taint a node that had already bootstrapped. The error now goes back to the reconciler. It lists the node in failedNodes and retries with backoff. I reproduced the bug on kind before the fix.", "desc_ko": "kubernetes-sigs/node-readiness-controller #508. Rule Taint가 없는 Ready Node에서 bootstrap-only Rule의 bootstrap-completed Annotation 쓰기가 실패하면 Log만 남고 평가는 성공으로 집계되었습니다. 재시도가 없어서 이미 Bootstrap을 마친 Node가 나중의 Condition 변화로 Taint될 수 있었습니다. 이제 오류가 Reconciler로 돌아가 Node가 failedNodes에 오르고 Backoff로 재시도됩니다. 수정 전에 kind에서 Bug를 재현했습니다.", "desc_ja": "kubernetes-sigs/node-readiness-controller #508。Rule TaintのないReady Nodeでbootstrap-only Ruleのbootstrap-completed Annotationの書き込みが失敗するとLogだけが残り評価は成功と数えられていました。再試行がないのでBootstrapを終えたNodeが後のConditionの変化でTaintされることがありました。今はErrorがReconcilerに戻りNodeがfailedNodesに載ってBackoffで再試行されます。修正前にkindでBugを再現しました。", "tags": ["Kubernetes SIGs"]},
        {"title": "Letting the ROS 2 cartesian_trajectory_controller accept joints in any order", "title_ko": "Joint를 어떤 순서로 받아도 동작하는 ROS 2 cartesian_trajectory_controller", "title_ja": "Jointを任意の順序で受け付けるROS 2のcartesian_trajectory_controller", "url": "open-source/ros2-cartesian-trajectory-any-joint-order.html", "source": "oss", "sourceLabel": "Open Source", "project": "ros2_control", "github": "https://github.com/ros-controls/ros2_controllers/pull/2762", "date": "2026-11-30", "dateLabel": "Nov 30, 2026", "desc": "ros-controls/ros2_controllers #2762. The new cartesian_trajectory_controller rejected any joints order other than base to tip because the kinematics plugin takes joint vectors in chain order. The controller now keeps the chain order and one index per chain joint, reorders the IK seed and start velocity into chain order, and names the joint trajectory in chain order so JTC sorts it back. A missing or extra joint is still rejected. The maintainer had laid out the steps in a good first issue.", "desc_ko": "ros-controls/ros2_controllers #2762. Kinematics Plugin은 Joint Vector를 Chain 순서로 받으므로 새 cartesian_trajectory_controller는 Base에서 Tip 순서가 아닌 joints 순서를 거부했습니다. 이제 Controller가 Chain 순서와 Chain Joint마다 Index 하나를 저장합니다. IK Seed와 시작 속도를 Chain 순서로 다시 배열하고 Joint Trajectory를 Chain 순서 이름으로 내보내 JTC가 원래 순서로 정렬합니다. 빠지거나 남는 Joint는 여전히 거부합니다. Maintainer가 good first issue에 단계를 정리해 두었습니다.", "desc_ja": "ros-controls/ros2_controllers #2762。Kinematics PluginはJoint VectorをChainの順序で受け取るので新しいcartesian_trajectory_controllerはBaseからTipの順序以外のjointsの順序を拒否していました。今はControllerがChainの順序とChain JointごとのIndexを1つずつ保存します。IK Seedと開始速度をChainの順序に並べ替えJoint TrajectoryをChainの順序の名前で出すのでJTCが元の順序に並べ直します。足りないJointや余分なJointは今も拒否します。Maintainerがgood first issueに手順をまとめていました。", "tags": ["ROS 2"]},
        {"title": "Waiting for inference-perf workers to exit so a slow collector stops losing metrics", "title_ko": "느린 Collector가 Metric을 잃지 않도록 inference-perf Worker 종료 대기", "title_ja": "遅いCollectorがMetricを失わないようinference-perfのWorkerの終了を待つ", "url": "open-source/inference-perf-collector-sentinel-wait.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/inference-perf/pull/1120", "date": "2026-11-29", "dateLabel": "Nov 29, 2026", "desc": "kubernetes-sigs/inference-perf #1120. A multi-worker run returned right after its stop signal. The collector stopped at the first None sentinel. Metrics still in a worker's queue feeder buffer could land behind it and be dropped while the run exited 0. I reproduced this path for issue #913 and the run now waits up to 60 s for workers to exit before it returns. A new integration test with a slowed collector failed on main in 3 of 3 runs and passed with the fix.", "desc_ko": "kubernetes-sigs/inference-perf #1120. 여러 Worker로 돌린 실행은 Stop 신호 직후 반환했고 Collector는 첫 None Sentinel에서 멈췄습니다. Worker의 Queue Feeder Buffer에 남은 Metric은 Sentinel 뒤에 도착해 버려졌고 실행은 exit 0으로 끝났습니다. Issue #913에서 이 경로를 재현했고 이제 실행은 반환 전에 Worker 종료를 최대 60 s 기다립니다. Collector를 느리게 만든 새 Integration Test는 main에서 3번 중 3번 실패하고 수정 후 통과했습니다.", "desc_ja": "kubernetes-sigs/inference-perf #1120。複数のWorkerでの実行はStop信号の直後に戻りCollectorは最初のNone Sentinelで止まっていました。WorkerのQueue Feeder Bufferに残ったMetricはSentinelの後ろに届いて捨てられ実行はexit 0で終わりました。Issue #913でこの経路を再現し今は実行が戻る前にWorkerの終了を最大60 s待ちます。Collectorを遅くした新しいIntegration Testはmainで3回中3回失敗し修正後に通りました。", "tags": ["Kubernetes SIGs"]},
        {"title": "Removing the null container arg that an empty VLLM_EXTRA_ARGS_* left in the llm-d kind dev setup", "title_ko": "llm-d kind 개발 환경에서 빈 VLLM_EXTRA_ARGS_*가 남기던 null Container 인자 제거", "title_ja": "llm-dのkind開発環境で空のVLLM_EXTRA_ARGS_*が残していたnullのContainer引数を除去", "url": "open-source/llm-d-router-empty-extra-args-null.html", "source": "oss", "sourceLabel": "Open Source", "project": "llm-d", "github": "https://github.com/llm-d/llm-d-router/pull/4592", "date": "2026-11-26", "dateLabel": "Nov 26, 2026", "desc": "llm-d/llm-d-router #4592. kubectl kustomize renders the VLLM_EXTRA_ARGS_* list items without quotes. The empty default left a bare list item that YAML reads as null and the E, P and D container args each ended in null. One line in the awk step that my #4259 added to kind-dev-env.sh now drops an unquoted item whose value is empty or whitespace only. A small dev script fix with an updated script test.", "desc_ko": "llm-d/llm-d-router #4592. kubectl kustomize가 VLLM_EXTRA_ARGS_* 목록 항목을 따옴표 없이 출력해서 빈 기본값은 YAML이 null로 읽는 빈 항목을 남겼고 E, P, D Container 인자가 모두 null로 끝났습니다. 제 #4259 뒤에 kind-dev-env.sh의 awk 단계에 한 줄을 더해 값이 비었거나 공백뿐인 따옴표 없는 항목을 지웁니다. Script Test를 함께 고친 작은 개발 Script 수정입니다.", "desc_ja": "llm-d/llm-d-router #4592。kubectl kustomizeがVLLM_EXTRA_ARGS_*のList項目を引用符なしで出力するので空の既定値はYAMLがnullと読む空の項目を残しE、P、DのContainer引数がすべてnullで終わっていました。私の#4259の後にkind-dev-env.shのawkの段階へ1行を足し値が空か空白だけの引用符なしの項目を消します。Script Testも直した小さな開発Scriptの修正です。", "tags": ["llm-d"]},
        {"title": "Noting in model-serving-signals that vLLM records a zero TPOT for single-token requests", "title_ko": "vLLM이 단일 Token 요청의 TPOT를 0으로 기록한다고 밝힌 model-serving-signals 주석", "title_ja": "vLLMが単一Token RequestのTPOTを0で記録することを示すmodel-serving-signalsの注記", "url": "open-source/model-serving-signals-vllm-tpot-note.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/model-serving-signals/pull/84", "date": "2026-11-25", "dateLabel": "Nov 25, 2026", "desc": "kubernetes-sigs/model-serving-signals #84. The shared contract defines TPOT as the average time per output token after the first token. A request with at most one output token has none. vLLM records 0 for such requests while SGLang, TensorRT-LLM and TokenSpeed skip them. As agreed in issue #80 the contract stays unchanged and the vLLM profile gets a two-line note that links my open vLLM fix. The PR itself is two comment lines and the work is the engine comparison in the issue.", "desc_ko": "kubernetes-sigs/model-serving-signals #84. 공용 Contract는 TPOT를 첫 Token 이후 Output Token당 평균 시간으로 정의하므로 Output Token이 하나 이하인 요청에는 TPOT가 없습니다. vLLM은 그런 요청에 0을 기록하고 SGLang, TensorRT-LLM, TokenSpeed는 기록하지 않습니다. Issue #80에서 합의한 대로 Contract는 그대로 두고 vLLM Profile에 제 열린 vLLM 수정을 가리키는 주석 두 줄을 더했습니다. PR 자체는 주석 두 줄이고 실제 작업은 Issue의 Engine 비교입니다.", "desc_ja": "kubernetes-sigs/model-serving-signals #84。共通のContractはTPOTを最初のToken以降のOutput Tokenあたりの平均時間と定義するのでOutput Tokenが1つ以下のRequestにはTPOTがありません。vLLMはそのRequestに0を記録しSGLang、TensorRT-LLM、TokenSpeedは記録しません。Issue #80で合意したとおりContractはそのままにしvLLM Profileに私のOpenなvLLMの修正を指す2行の注記を足しました。PRそのものは注記2行で実際の作業はIssueでのEngineの比較です。", "tags": ["Kubernetes SIGs"]},
        {"title": "Rejecting an elastic JobSet scale-down that would delete the coordinator pod", "title_ko": "Coordinator Pod를 지우는 Elastic JobSet 축소 거부", "title_ja": "Coordinator Podを削除するElastic JobSetの縮小を拒否", "url": "open-source/jobset-elastic-coordinator-scale-down.html", "source": "oss", "sourceLabel": "Open Source", "project": "Kubernetes SIGs", "github": "https://github.com/kubernetes-sigs/jobset/pull/1411", "date": "2026-11-23", "dateLabel": "Nov 23, 2026", "desc": "kubernetes-sigs/jobset #1411. With ElasticJobSet enabled the webhook let the coordinator's ReplicatedJob scale down to a size that no longer held the coordinator pod because the coordinator check ran only on create. On kind the Job controller then deleted that pod and a lookup of the coordinator hostname from pod 0 returned NXDOMAIN. The webhook now runs the same check when that ReplicatedJob's completions change. Six lines in the webhook with unit and integration tests.", "desc_ko": "kubernetes-sigs/jobset #1411. ElasticJobSet을 켜면 Coordinator 확인이 생성 때만 돌아서 Webhook이 Coordinator의 ReplicatedJob을 Coordinator Pod가 남지 않는 크기로 줄이는 것을 허용했습니다. kind에서는 이어서 Job Controller가 그 Pod를 지웠고 Pod 0에서 Coordinator Hostname을 조회하면 NXDOMAIN이 나왔습니다. 이제 Webhook은 그 ReplicatedJob의 completions가 바뀔 때 같은 확인을 돌립니다. Webhook Code 6줄과 Unit Test, Integration Test입니다.", "desc_ja": "kubernetes-sigs/jobset #1411。ElasticJobSetを有効にするとCoordinatorの確認が作成時にしか動かずWebhookはCoordinatorのReplicatedJobをCoordinator Podが残らないSizeに縮めることを許していました。kindではその後Job ControllerがそのPodを削除しPod 0からCoordinatorのHostnameを引くとNXDOMAINになりました。今はWebhookがそのReplicatedJobのcompletionsが変わるときに同じ確認を実行します。Webhook Code 6行とUnit Test、Integration Testです。", "tags": ["Kubernetes SIGs"]},
        {"title": "A vLLM Mamba admission bound that counted two live states where async scheduling keeps three", "title_ko": "Async Scheduling에서 3개가 살아 있는 Mamba 상태를 2개로 센 vLLM Admission 상한", "title_ja": "Async Scheduling で 3 つ生きている Mamba 状態を 2 つと数えた vLLM の Admission 上限", "url": "open-source/vllm-mamba-admission-three-live-states.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/78274", "date": "2026-12-28", "dateLabel": "Dec 28, 2026", "desc": "vllm-project/vllm #78274 by cyliu0407 (open). The PR bounds how many Mamba states a hybrid request holds at admission. I measured on main that with async scheduling and two prefill steps in flight a 60-token prefix-cached request holds three states: with six usable blocks it preempted itself once and with seven it did not. By my reading the PR's bound admitted it at six. The author then counted 1 + max_concurrent_batches states and added a test that keeps the request waiting at six blocks.", "desc_ko": "vllm-project/vllm #78274(cyliu0407 작성, 열림)은 Hybrid 요청이 Admission 시점에 쥐는 Mamba 상태 수의 상한을 정합니다. 저는 main에서 Async Scheduling과 진행 중인 Prefill Step 2개가 있으면 Prefix Cache를 쓰는 60 Token 요청이 상태 3개를 쥔다는 것을 측정했습니다. 쓸 수 있는 Block이 6개면 요청이 자기 자신을 한 번 선점했고 7개면 선점하지 않았습니다. 제가 읽기로는 이 PR의 상한이 6개에서 요청을 받아들였습니다. 작성자는 이후 1 + max_concurrent_batches개 상태를 세도록 바꾸고 Block 6개에서 요청이 대기하는 Test를 추가했습니다.", "desc_ja": "vllm-project/vllm #78274(cyliu0407 作成、Open)は Hybrid Request が Admission 時に持つ Mamba 状態の数の上限を決めます。私は main で Async Scheduling と進行中の Prefill Step 2 つがあると Prefix Cache を使う 60 Token の Request が状態を 3 つ持つことを測定しました。使える Block が 6 つなら Request は自分自身を 1 回 Preempt し 7 つなら Preempt しませんでした。私の読みでは PR の上限は 6 つでこの Request を受け入れていました。作成者はその後 1 + max_concurrent_batches 個の状態を数えるように変え Block 6 つで Request が待機する Test を追加しました。", "tags": ["vLLM"]},
        {"title": "A salt shifted to the wrong block in vLLM sliding-window offload events after a merge with main while 814 tests passed", "title_ko": "main과 병합한 뒤 814개 Test가 통과하는 동안 vLLM Sliding Window Offload Event에서 다른 Block으로 옮겨 간 Salt", "title_ja": "main と Merge した後に 814 個の Test が通る中で vLLM の Sliding Window Offload Event で別の Block に移った Salt", "url": "open-source/vllm-offload-window-extra-keys-alignment.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/65786", "date": "2026-12-23", "dateLabel": "Dec 23, 2026", "desc": "vllm-project/vllm #65786 by dada2623 (merged). The PR keeps per-block extra_keys in KV offload events. I ran it on CPU and found that it also fixes the case in issue #77190. On a local merge with main the window cut from #76556 trimmed block_hashes and left extra_keys whole so a salted four-block chunk with two null pages published two hashes and four extra_keys. The salt of block 0 lined up with block 2 and 814 tests still passed. The author added the matching cut with a CPU test and a CUDA test.", "desc_ko": "vllm-project/vllm #65786(dada2623 작성, 병합됨)은 KV Offload Event에 Block별 extra_keys를 남깁니다. CPU에서 실행해 이 PR이 Issue #77190의 경우도 고친다는 것을 확인했습니다. main과 Local로 병합하자 #76556이 넣은 Window 컷이 block_hashes만 자르고 extra_keys는 그대로 두었습니다. 그래서 Null Page 2개가 있는 Salt 4 Block Chunk가 Hash 2개와 extra_keys 4개를 내보냈습니다. Block 0의 Salt가 Block 2에 붙었고 814개 Test는 그대로 통과했습니다. 작성자가 같은 컷과 CPU Test와 CUDA Test를 추가했습니다.", "desc_ja": "vllm-project/vllm #65786(dada2623 作成、Merge 済み)は KV Offload Event に Block ごとの extra_keys を残します。CPU で実行しこの PR が Issue #77190 のCaseも直すことを確認しました。main と Local で Merge すると #76556 が入れた Window の切り詰めは block_hashes だけを切り extra_keys はそのままでした。そのため Null Page が 2 つある Salt 付き 4 Block の Chunk が Hash 2 つと extra_keys 4 つを出しました。Block 0 の Salt が Block 2 に付き 814 個の Test はそのまま通りました。作成者が同じ切り詰めと CPU Test と CUDA Test を追加しました。", "tags": ["vLLM"]},
        {"title": "A silent Dynamo recovery probe that kept a worker out of round-robin routing until the author added a probe deadline", "title_ko": "작성자가 Probe 기한을 넣기 전까지 Worker를 Round-robin Routing에서 빼 둔 응답 없는 Dynamo 복구 Probe", "title_ja": "作成者が Probe に期限を設けるまで Worker を Round-robin Routing から外し続けた応答のない Dynamo の復旧 Probe", "url": "open-source/dynamo-silent-probe-deadline.html", "source": "oss", "sourceLabel": "Open Source", "project": "Dynamo", "github": "https://github.com/ai-dynamo/dynamo/pull/21409", "date": "2026-12-23", "dateLabel": "Dec 23, 2026", "desc": "ai-dynamo/dynamo #21409 by susheelg1197 (open). The PR inhibits a failed worker for its own duration and then sends it one probe request. I found that the probing state had no deadline. With the author's flaky_pair helper a probe stream that stayed silent for 5s left the worker with 0 of 100 new requests while another worker was available. The author made each probe claim expire after the inhibit duration in 8de0db0ce4. I reran the case on that commit and the next request after each deadline started a fresh probe.", "desc_ko": "ai-dynamo/dynamo #21409(susheelg1197 작성, 열림)은 실패한 Worker를 Worker별 기간 동안 막은 뒤 Probe 요청 하나를 보냅니다. 저는 Probing 상태에 기한이 없다는 것을 찾았습니다. 작성자의 flaky_pair Helper로 Probe Stream을 5초 동안 응답 없이 두자 다른 Worker가 있는데도 그 Worker는 새 요청 100개 중 0개를 받았습니다. 작성자는 8de0db0ce4에서 각 Probe Claim이 차단 기간 뒤 만료되게 했습니다. 그 Commit에서 다시 실행하자 기한마다 그 뒤 첫 요청이 새 Probe를 시작했습니다.", "desc_ja": "ai-dynamo/dynamo #21409(susheelg1197 作成、Open)は失敗した Worker を Worker ごとの期間だけ止めた後に Probe Request を 1 つ送ります。私は Probing 状態に期限がないことを見つけました。作成者の flaky_pair Helper で Probe Stream を 5 秒応答なしにすると別の Worker があるのにその Worker は新しい Request 100 件のうち 0 件しか受けませんでした。作成者は 8de0db0ce4 で各 Probe Claim が停止期間の後に期限切れになるようにしました。その Commit で再実行すると期限のたびにその後の最初の Request が新しい Probe を始めました。", "tags": ["Dynamo"]},
        {"title": "A UCX flag that cut total vLLM NIXL pull transfer time for 24 transfers from 23.9s to 0.164s on one A10G", "title_ko": "A10G 한 대에서 vLLM NIXL Pull 전송 24회의 총 소요 시간을 23.9s에서 0.164s로 줄인 UCX Flag", "title_ja": "A10G 一台で vLLM NIXL の Pull 転送 24 回の合計時間を 23.9s から 0.164s に短縮した UCX Flag", "url": "open-source/vllm-nixl-pull-get-zcopy-a10g.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/issues/52607", "date": "2026-12-09", "dateLabel": "Dec 9, 2026", "desc": "vllm-project/vllm issue #52607 by m4r1k (open) reports that vLLM's default pull-mode NIXL connector is about 100 times slower than the push connector without RDMA. tvegas1 asked whether UCX_CUDA_IPC_ENABLE_GET_ZCOPY=on helps. NIXL v1.5.0 sets that flag but v1.5.1 and v1.5.2 do not and vLLM pins v1.5.2. On one A10G with prefill and decode as two processes and the same 6.96GB moved in every run the median response for a 4000-token prompt fell from 1.798s to 0.199s with the flag on. Push took 0.197s. This covers one GPU only.", "desc_ko": "vllm-project/vllm Issue #52607(m4r1k 작성, 열림)은 RDMA 없이 vLLM의 기본 Pull 방식 NIXL Connector가 Push Connector보다 약 100배 느리다고 보고합니다. tvegas1이 UCX_CUDA_IPC_ENABLE_GET_ZCOPY=on이 도움이 되는지 물었습니다. NIXL v1.5.0은 이 Flag를 켜지만 v1.5.1과 v1.5.2는 켜지 않고 vLLM은 v1.5.2를 고정합니다. A10G 한 대에서 Prefill과 Decode를 두 Process로 두고 매 실행 같은 6.96GB를 옮기자 4000 Token Prompt의 응답 중앙값이 Flag를 켰을 때 1.798s에서 0.199s로 줄었습니다. Push는 0.197s였습니다. GPU 한 대만의 결과입니다.", "desc_ja": "vllm-project/vllm Issue #52607(m4r1k 作成、Open)は RDMA なしでは vLLM の既定の Pull 方式 NIXL Connector が Push Connector より約 100 倍遅いと報告しています。tvegas1 が UCX_CUDA_IPC_ENABLE_GET_ZCOPY=on が効くかを尋ねました。NIXL v1.5.0 はこの Flag を有効にしますが v1.5.1 と v1.5.2 は有効にせず vLLM は v1.5.2 を固定しています。A10G 一台で Prefill と Decode を 2 つの Process にし毎回同じ 6.96GB を移すと 4000 Token の Prompt の応答の中央値は Flag を有効にして 1.798s から 0.199s に減りました。Push は 0.197s でした。GPU 一台だけの結果です。", "tags": ["vLLM"]},
        {"title": "A regression test for a NIXL heartbeat that vLLM handled after the lease was reaped", "title_ko": "vLLM이 Lease를 회수한 뒤에야 NIXL Heartbeat를 처리하던 문제의 회귀 Test", "title_ja": "vLLM が Lease の回収後に NIXL Heartbeat を処理していた問題の回帰 Test", "url": "open-source/vllm-nixl-queued-heartbeat-test.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/72888", "date": "2026-12-09", "dateLabel": "Dec 9, 2026", "desc": "vllm-project/vllm #72888 by cipheraxat (open) fixes the bug I reported in #72865. Since #69701 the NIXL pull producer reaps expired send leases in start_load_kv but polls notifications later. A heartbeat already queued for an expired lease was handled after the lease was dropped. The author asked me to add my regression test to the PR. The test drives the connector through start_load_kv and get_finished. It passes on the PR branch and fails with base_worker.py from main. The author added it as a commit that credits me as co-author.", "desc_ko": "vllm-project/vllm #72888(cipheraxat 작성, 열림)은 제가 #72865에 보고한 Bug를 고칩니다. #69701 이후 NIXL Pull Producer는 만료된 Send Lease를 start_load_kv에서 회수하지만 알림은 나중에 Poll합니다. 만료된 Lease에 이미 쌓여 있던 Heartbeat는 Lease가 버려진 뒤에 처리됐습니다. 작성자가 제 회귀 Test를 PR에 넣어 달라고 했습니다. 이 Test는 start_load_kv와 get_finished로 Connector를 움직입니다. PR Branch에서는 통과하고 main의 base_worker.py로는 실패합니다. 작성자가 저를 공동 작성자로 적은 Commit으로 추가했습니다.", "desc_ja": "vllm-project/vllm #72888(cipheraxat 作成、Open)は私が #72865 で報告した Bug を直します。#69701 以降 NIXL Pull Producer は期限切れの Send Lease を start_load_kv で回収しますが通知は後で Poll します。期限切れの Lease にすでに届いていた Heartbeat は Lease が捨てられた後に処理されていました。作成者は私の回帰 Test を PR に入れるよう頼みました。この Test は start_load_kv と get_finished で Connector を動かします。PR の Branch では成功し main の base_worker.py では失敗します。作成者が私を共同作成者として記した Commit で追加しました。", "tags": ["vLLM"]},
        {"title": "Reproducing on an A10G a one-token prompt whose vLLM output changed when it joined a running speculative decode on a GDN model", "title_ko": "GDN Model에서 실행 중인 Speculative Decode에 한 Token짜리 Prompt가 합류하면 vLLM 출력이 달라지는 현상을 A10G에서 재현", "title_ja": "GDN Model で実行中の Speculative Decode に 1 Token の Prompt が加わると vLLM の出力が変わる現象を A10G で再現", "url": "open-source/vllm-one-token-prompt-spec-decode-repro.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/69887", "date": "2026-12-08", "dateLabel": "Dec 8, 2026", "desc": "vllm-project/vllm #69887 by YaoleWu (open) stops the scheduler from padding a fresh one-token prompt with draft placeholders. tanpinsiang reported that on models with recurrent state the padding moves the state over the placeholders. I turned the report into a model-level test with Qwen3.5-0.8B and ngram speculative decoding on an A10G. On main the top-2 logprob check failed and with the num_computed_tokens > 0 guard alone it passed in 3 of 3 runs. In my follow-up test PR main failed 2 of 2 runs and the PR head passed 3 of 3.", "desc_ko": "vllm-project/vllm #69887(YaoleWu 작성, 열림)은 Scheduler가 새로 들어온 한 Token짜리 Prompt에 Draft Placeholder를 채우지 않게 합니다. tanpinsiang은 Recurrent State가 있는 Model에서 이 채움이 State를 Placeholder 위로 진행시킨다고 보고했습니다. 저는 이 보고를 A10G에서 Qwen3.5-0.8B와 ngram Speculative Decoding을 쓰는 Model 수준 Test로 옮겼습니다. main에서는 top-2 Logprob 확인이 실패했고 num_computed_tokens > 0 조건만 더하면 3회 중 3회 통과했습니다. 후속 Test PR에서 main은 2회 중 2회 실패했고 PR Head는 3회 중 3회 통과했습니다.", "desc_ja": "vllm-project/vllm #69887(YaoleWu 作成、Open)は Scheduler が新しく来た 1 Token の Prompt に Draft Placeholder を詰めないようにします。tanpinsiang は Recurrent State を持つ Model でこの詰め物が State を Placeholder の上で進めると報告しました。私はこの報告を A10G で Qwen3.5-0.8B と ngram Speculative Decoding を使う Model 単位の Test にしました。main では top-2 Logprob の確認が失敗し num_computed_tokens > 0 の条件だけを足すと 3 回中 3 回成功しました。後続の Test PR では main が 2 回中 2 回失敗し PR の Head は 3 回中 3 回成功しました。", "tags": ["vLLM"]},
        {"title": "Fuzzing vLLM KV load-failure recovery found 65 stalled seeds on main and one shared-prefix hang at an intermediate PR head", "title_ko": "vLLM KV Load 실패 복구를 Fuzzing해 main에서 멈춘 Seed 65개와 PR 중간 Head의 Shared Prefix 멈춤 한 건 발견", "title_ja": "vLLM の KV Load 失敗時の復旧を Fuzzing し main で停止する Seed 65 件と PR の途中の Head での Shared Prefix による停止 1 件を発見", "url": "open-source/vllm-kv-load-failure-fuzzing.html", "source": "oss", "sourceLabel": "Open Source", "project": "vLLM", "github": "https://github.com/vllm-project/vllm/pull/65159", "date": "2026-12-05", "dateLabel": "Dec 5, 2026", "desc": "vllm-project/vllm #65159 by Aravind0403 (merged) fixes recovery from synchronous KV load failures under async scheduling. I ran a seeded fuzzer over the real AsyncScheduler with a simulated connector and runner. With the recompute policy 65 of 200 seeds stalled on main and none with the PR's first version. At a later head one seed still hung in a shared-prefix case. A candidate line from a planned follow-up brought hangs to 0 across 3 profiles of 200 seeds. The PR was reworked to preempt-and-evict before the merge and I did not rerun the fuzzer on that version.", "desc_ko": "vllm-project/vllm #65159(Aravind0403 작성, 병합됨)는 비동기 Scheduling에서 동기 KV Load 실패로부터의 복구를 고칩니다. 실제 AsyncScheduler에 모의 Connector와 Runner를 붙여 Seed 기반 Fuzzer를 돌렸습니다. recompute 정책에서 main은 Seed 200개 중 65개가 멈췄고 PR 첫 Version은 하나도 멈추지 않았습니다. 나중 Head에서는 Shared Prefix 경우의 Seed 하나가 여전히 멈췄습니다. 계획된 후속 작업의 후보 한 줄을 더하자 Seed 200개짜리 Profile 3개에서 멈춤이 0이 됐습니다. PR은 병합 전에 preempt-and-evict 방식으로 다시 짜였고 저는 그 Version에 Fuzzer를 다시 돌리지 않았습니다.", "desc_ja": "vllm-project/vllm #65159(Aravind0403 作成、Merge 済み)は非同期 Scheduling での同期 KV Load 失敗からの復旧を直します。実際の AsyncScheduler に模擬の Connector と Runner を付けて Seed 付きの Fuzzer を実行しました。recompute Policy では main で Seed 200 件のうち 65 件が停止し PR の最初の Version では停止はありませんでした。後の Head では Shared Prefix のCaseの Seed 1 件がまだ停止しました。計画中の後続作業の候補の 1 行を足すと Seed 200 件の Profile 3 つで停止は 0 になりました。PR は Merge 前に preempt-and-evict 方式に作り直され私はその Version で Fuzzer を再実行していません。", "tags": ["vLLM"]},
        {"title": "SGLang Mamba2 kernel precompilation on an A10G cut first-burst TTFT p99 from 76.3s to 42.1s and added 17.3s to startup", "title_ko": "A10G에서 SGLang Mamba2 Kernel 사전 Compile로 첫 Burst의 TTFT p99가 76.3s에서 42.1s로 줄고 기동 시간이 17.3s 늘어난 결과", "title_ja": "A10G で SGLang の Mamba2 Kernel を事前 Compile して初回 Burst の TTFT p99 が 76.3s から 42.1s に減り起動時間が 17.3s 増えた結果", "url": "open-source/sglang-mamba2-precompile-a10g.html", "source": "oss", "sourceLabel": "Open Source", "project": "SGLang", "github": "https://github.com/sgl-project/sglang/pull/51984", "date": "2026-12-04", "dateLabel": "Dec 4, 2026", "desc": "sgl-project/sglang #51984 by adiggo (merged) compiles Nemotron-H's Mamba2 prefill kernels before the server reports ready. I measured it on an A10G with Nemotron-H-4B several times in the thread. In the rerun the author asked for both arms used the same TreeCore. Mamba2 compiles after ready fell from 48 to 0 and first-burst TTFT p99 fell from 76.3s to 42.1s. Launch to ready grew from 155.0s to 172.3s and decode ITL stayed at 23.4ms.", "desc_ko": "sgl-project/sglang #51984(adiggo 작성, 병합됨)는 Server가 Ready를 알리기 전에 Nemotron-H의 Mamba2 Prefill Kernel을 Compile합니다. 저는 Thread에서 A10G와 Nemotron-H-4B로 여러 번 측정했습니다. 작성자가 요청한 재측정에서는 두 조건이 같은 TreeCore를 썼습니다. Ready 후 Mamba2 Compile은 48에서 0으로 줄었고 첫 Burst의 TTFT p99는 76.3s에서 42.1s로 줄었습니다. 기동부터 Ready까지는 155.0s에서 172.3s로 늘었고 Decode ITL은 23.4ms 그대로였습니다.", "desc_ja": "sgl-project/sglang #51984(adiggo 作成、Merge 済み)は Server が Ready を報告する前に Nemotron-H の Mamba2 Prefill Kernel を Compile します。私は Thread で A10G と Nemotron-H-4B を使い何度か測定しました。作成者が頼んだ再測定では両条件が同じ TreeCore を使いました。Ready 後の Mamba2 Compile は 48 から 0 に減り初回 Burst の TTFT p99 は 76.3s から 42.1s に減りました。起動から Ready までは 155.0s から 172.3s に増え Decode ITL は 23.4ms のままでした。", "tags": ["SGLang"]},
        {"title": "A nested rank reference that stopped Dynamo LWS vLLM data-parallel workers and a revert check of its fix", "title_ko": "Dynamo LWS vLLM Data Parallel Worker를 멈추게 한 중첩 Rank 참조와 수정의 Revert 확인", "title_ja": "Dynamo の LWS vLLM Data Parallel Worker を止めた入れ子の Rank 参照と修正の Revert 確認", "url": "open-source/dynamo-lws-rank-expansion-review.html", "source": "oss", "sourceLabel": "Open Source", "project": "Dynamo", "github": "https://github.com/ai-dynamo/dynamo/pull/19131", "date": "2026-12-02", "dateLabel": "Dec 2, 2026", "desc": "ai-dynamo/dynamo #19131 by Yuzu23 (open) fixes LWS vLLM multinode data-parallel workers that exited before engine start. The generated start-rank arithmetic put $(LWS_WORKER_INDEX) inside $((...)). Kubelet does not expand it there and the shell ran it as a command. In my review I reverted the fix line and the four LWS cases failed with LWS_WORKER_INDEX: not found. With the fix all five passed. I checked the other GetNodeRank() callers and found no other nested case. This is a small review of a PR that already had its own reproducer.", "desc_ko": "ai-dynamo/dynamo #19131(Yuzu23 작성, 열림)은 LWS vLLM Multinode Data Parallel Worker가 Engine 시작 전에 종료되던 문제를 고칩니다. 생성된 시작 Rank 산술식이 $((...)) 안에 $(LWS_WORKER_INDEX)를 넣었는데 Kubelet은 그 위치에서 이를 펼치지 않아 Shell이 명령으로 실행했습니다. 제 Review에서 수정한 줄을 되돌리자 LWS 경우 4개가 LWS_WORKER_INDEX: not found로 실패했습니다. 수정이 있으면 5개 모두 통과했습니다. 다른 GetNodeRank() 호출부도 확인했고 다른 중첩 경우는 없었습니다. 이미 자체 재현 Test가 있는 PR에 대한 작은 Review입니다.", "desc_ja": "ai-dynamo/dynamo #19131(Yuzu23 作成、Open)は LWS の vLLM Multinode Data Parallel Worker が Engine 起動前に終了する問題を直します。生成された開始 Rank の算術式は $((...)) の中に $(LWS_WORKER_INDEX) を入れていました。Kubelet はその位置では展開しないので Shell がそれを Command として実行しました。私の Review では修正行を戻すと LWS の 4 Case が LWS_WORKER_INDEX: not found で失敗しました。修正があれば 5 Case すべてが通りました。ほかの GetNodeRank() 呼び出し元も確認し入れ子の Case はほかにありませんでした。すでに独自の再現 Test がある PR への小さな Review です。", "tags": ["Dynamo"]},
        {
          title: "Turning a ros2_canopen startup crash into an error that names the joint",
          title_ko: "ros2_canopen 시작 Crash를 Joint 이름을 알리는 오류로 전환",
          title_ja: "ros2_canopenの起動時のCrashをJoint名を示すErrorへ",
          url: "open-source/ros2-canopen-robot-system-init-checks.html",
          source: "oss", sourceLabel: "Open Source", project: "ROS 2",
          github: "https://github.com/ros-industrial/ros2_canopen/pull/466",
          date: "2026-12-30", dateLabel: "Dec 30, 2026",
          desc: "ros-industrial/ros2_canopen #466. RobotSystem::on_init read each joint's driver with unchecked lookups so a missing device_name or an unreadable driver entry threw std::bad_optional_access. The node could terminate and the error did not name the joint. on_init now checks both lookups and returns CallbackReturn::ERROR with a log line that names the joint. Seven new tests cover the cases and four of them failed on master. It closes issues #241 and #242.",
          desc_ko: "ros-industrial/ros2_canopen #466. RobotSystem::on_init은 각 Joint의 driver를 확인 없이 조회했으므로 device_name이 없거나 driver 항목을 읽을 수 없으면 std::bad_optional_access가 발생했습니다. Node가 종료될 수 있었고 오류에는 Joint 이름이 없었습니다. 이제 on_init은 두 조회를 확인하고 Joint 이름을 Log에 남긴 뒤 CallbackReturn::ERROR를 반환합니다. 새 Test 7개가 이 경우를 다루고 그중 4개는 master에서 실패했습니다. Issue #241과 #242를 닫습니다.",
          desc_ja: "ros-industrial/ros2_canopen #466. RobotSystem::on_initは各Jointのdriverを確認なしに参照していたのでdevice_nameがないかdriver項目を読めないとstd::bad_optional_accessが送出されました。Nodeが終了することがありErrorにJoint名はありませんでした。今はon_initが2つの参照を確認しJoint名をLogに出してCallbackReturn::ERRORを返します。新しい7件のTestがこれらのCaseを扱います。そのうち4件はmasterで失敗していました。Issue #241と#242をCloseします。",
          tags: ["ROS 2"]
        },
        {
          title: "Sharing session-to-revision assignments across llm-d EPP replicas",
          title_ko: "llm-d EPP Replica가 함께 쓰는 Session별 Revision 배정 Table",
          title_ja: "llm-d EPP Replica間で共有するSessionごとのRevision割り当てTable",
          url: "open-source/llm-d-router-shared-session-table.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/5496",
          date: "2026-12-30", dateLabel: "Dec 30, 2026",
          desc: "llm-d/llm-d-router #5496. During a rollout the EPP Screener picks a session's revision with stateless weighted rendezvous hashing so a new revision moved live sessions. This PR adds groundwork: a session-to-revision table that EPP replicas share through the CrossReplicaSyncer under 64 shards with a deterministic per-key merge and best-effort GetOrSet coordination on redis-syncer. It does not change routing. The wiring is a separate open PR.",
          desc_ko: "llm-d/llm-d-router #5496. Rollout 중 EPP Screener는 상태 없는 Weighted Rendezvous Hashing으로 Session의 Revision을 고르므로 새 Revision이 진행 중인 Session을 옮겼습니다. 이 PR은 기반 작업으로 EPP Replica가 CrossReplicaSyncer로 공유하는 Session-to-Revision Table을 추가합니다. Table은 Shard 64개로 발행되고 결정적 Key별 Merge와 redis-syncer의 최선 노력 방식 GetOrSet 조율을 씁니다. Routing은 바꾸지 않습니다. 연결은 별도의 열린 PR입니다.",
          desc_ja: "llm-d/llm-d-router #5496. Rollout中のEPP Screenerは状態を持たないWeighted Rendezvous HashingでSessionのRevisionを選ぶので新しいRevisionが進行中のSessionを移していました。このPRは基盤作業としてEPP ReplicaがCrossReplicaSyncerで共有するSession-to-Revision Tableを追加します。Tableは64個のShardで発行され決定的なKeyごとのMergeとredis-syncerでのBest-effortのGetOrSetによる調整を使います。Routingは変えません。接続は別のOpenなPRです。",
          tags: ["llm-d"]
        },
        {
          title: "Removing per-request wait logs and 60 s timer chunks from inference-perf",
          title_ko: "inference-perf에서 요청별 대기 Log와 60 s Timer 조각 제거",
          title_ja: "inference-perfからRequestごとの待機Logと60 sのTimer分割を削除",
          url: "open-source/inference-perf-wait-one-timer.html",
          source: "oss", sourceLabel: "Open Source", project: "Kubernetes SIGs",
          github: "https://github.com/kubernetes-sigs/inference-perf/pull/1323",
          date: "2026-12-28", dateLabel: "Dec 28, 2026",
          desc: "kubernetes-sigs/inference-perf #1323. A follow-up the reviewer asked for on my #1130 which stopped requests from leaving before their scheduled time. With DEBUG on every prefetched request with more than 1 s left logged its remaining wait and long waits ran in chunks of up to 60 s only to repeat that line. I removed the line and the 60 s cap so each timer covers the whole remaining time. The clock re-check and the millisecond rounding from #1130 stay.",
          desc_ko: "kubernetes-sigs/inference-perf #1323. 요청이 예정 시각보다 먼저 나가지 않게 한 제 #1130에 대해 Reviewer가 요청한 후속 작업입니다. DEBUG를 켜면 1 s 넘게 남은 Prefetch 요청마다 남은 대기 시간을 Log로 남겼고 긴 대기는 그 Log를 반복하려고만 최대 60 s 조각으로 나뉘었습니다. Log와 60 s 상한을 지워 Timer 하나가 남은 시간 전체를 기다리게 했습니다. #1130의 시계 재확인과 ms 올림은 그대로입니다.",
          desc_ja: "kubernetes-sigs/inference-perf #1323. Requestが予定時刻より前に送られないようにした私の#1130に対してReviewerが依頼した続きの作業です。DEBUGを有効にすると1 sを超えて残るPrefetch Requestごとに残り待ち時間をLogに出しました。長い待ちはそのLogを繰り返すためだけに最大60 sのChunkに分かれていました。Logと60 sの上限を削除し1つのTimerが残り時間全体を待つようにしました。#1130の時計の見直しとmsへの切り上げはそのままです。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "Testing that a preempted Kueue RayJob is unsuspended on its readmitted slice",
          title_ko: "Kueue RayJob 재승인 뒤 Suspend 해제 Test",
          title_ja: "PreemptされたKueue RayJobが再承認されたSliceでSuspend解除されることを確かめるTest",
          url: "open-source/kueue-rayjob-partial-readmission-tests.html",
          source: "oss", sourceLabel: "Open Source", project: "Kubernetes SIGs",
          github: "https://github.com/kubernetes-sigs/kueue/pull/21619",
          date: "2026-12-28", dateLabel: "Dec 28, 2026",
          desc: "kubernetes-sigs/kueue #21619. A test-only follow-up to my #19219. Two RayJob integration specs cover elastic jobs with partial scale-up. In one a RayJob is preempted while its scale-up probe is pending. In the other the test lowers the child RayCluster from 3 workers to 1 as the autoscaler would before eviction, as the reviewer suggested. In both the RayJob is unsuspended on its readmitted slice. Without the #19219 fix both specs fail. It was cherry-picked to release-0.21.",
          desc_ko: "kubernetes-sigs/kueue #21619. 제 #19219에 대한 Test 전용 후속 작업입니다. RayJob Integration Spec 2개가 Partial Scale-up을 쓰는 Elastic Job을 다룹니다. 하나는 Scale-up Probe가 대기 중일 때 RayJob이 선점되는 경우입니다. 다른 하나는 Reviewer의 제안대로 축출 전에 Test가 Autoscaler처럼 자식 RayCluster를 Worker 3개에서 1개로 줄이는 경우입니다. 두 경우 모두 RayJob은 다시 승인된 Slice에서 Suspend가 풀립니다. #19219 수정이 없으면 두 Spec 모두 실패합니다. release-0.21에 Cherry-pick되었습니다.",
          desc_ja: "kubernetes-sigs/kueue #21619. 私の#19219に対するTestだけの続きの作業です。2つのRayJob Integration SpecがPartial Scale-upを使うElastic Jobを扱います。1つはScale-up Probeが待機中のときにRayJobがPreemptされるCaseです。もう1つはReviewerの提案どおり退避の前にTestがAutoscalerの代わりに子RayClusterをWorker 3から1に減らすCaseです。どちらでもRayJobは再承認されたSliceでSuspendが解除されます。#19219の修正がなければ2つのSpecはどちらも失敗します。release-0.21にCherry-pickされました。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "vLLM clears stale R-SWA block IDs and fences pending stores before reuse",
          title_ko: "vLLM R-SWA Offload의 무효 Block ID 재사용 차단",
          title_ja: "vLLMで無効なR-SWAのBlock IDを初期化して再利用前にPending StoreをFencingする",
          url: "open-source/vllm-offload-rswa-stale-ids-fence.html",
          source: "oss", sourceLabel: "Open Source", project: "vLLM",
          github: "https://github.com/vllm-project/vllm/pull/75932",
          date: "2026-12-23", dateLabel: "Dec 23, 2026",
          desc: "vllm-project/vllm #75932. With decode KV offloading on, the offloading connector treated an R-SWA group like full attention although RSWAManager frees decode blocks while a request runs. A delayed store could raise KeyError and a pending transfer could copy reused KV under the old key. I gave R-SWA groups the sliding-window handling and added four CPU scheduler tests. This revision was not run on a GPU.",
          desc_ko: "vllm-project/vllm #75932. Decode KV Offloading을 활성화했을 때 RSWAManager는 요청이 실행되는 동안 Decode Block을 해제하지만 Offloading Connector는 R-SWA Group을 Full Attention과 동일하게 처리했습니다. 지연된 Store에서 KeyError가 발생할 수 있었으며 대기 중인 전송이 재사용된 KV를 기존 Key로 복사할 수 있었습니다. R-SWA Group에도 Sliding Window와 동일한 처리 방식을 적용하고 CPU Scheduler Test 4개를 추가했습니다. 이번 Revision은 GPU에서 실행하지 않았습니다.",
          desc_ja: "vllm-project/vllm #75932. Decode KVのOffloadを有効にした場合にRSWAManagerがRequestの実行中にDecode Blockを解放するにもかかわらずOffload ConnectorはR-SWA GroupをFull Attentionと同様に処理していました。遅延したStoreでKeyErrorが発生する可能性がありました。また保留中の転送が再利用されたKVを古いKeyでCopyする可能性もありました。R-SWA GroupにもSliding Windowと同じ処理を適用しCPUSchedulerのTestを4つ追加しました。このRevisionはGPUで実行していません。",
          tags: ["vLLM"]
        },
        {
          title: "Non-blocking stdout cuts llm-d EPP timeouts from 876 to zero in testing",
          title_ko: "Non-blocking stdout으로 llm-d EPP의 Timeout 제거",
          title_ja: "llm-dのTestでNon-blocking stdoutによりEPPのTimeoutを876件から0件に減らした",
          url: "open-source/llm-d-router-nonblocking-stdout-logs.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4411",
          date: "2026-11-24", dateLabel: "Nov 24, 2026",
          desc: "llm-d/llm-d-router #4411. The EPP wrote every log record to stdout synchronously. When nothing read the pipe one blocked write stopped every goroutine that logged and the EPP stopped answering requests while its health check still returned SERVING. Following the issue reporter's trace I wrote logs through a bounded queue with one writer goroutine. In a 60 s containerd stop on kind at 20 rps 876 of 1,202 requests timed out before the change and none of 1,212 after. The cost is that records are dropped when the queue is full.",
          desc_ko: "llm-d/llm-d-router #4411. EPP는 모든 Log Record를 stdout에 동기 방식으로 기록했습니다. Pipe를 읽는 대상이 없으면 차단된 쓰기 작업 1개가 Log를 기록하는 모든 Goroutine을 멈추게 했습니다. 이때 EPP의 Health Check는 계속 SERVING을 반환했지만 요청에는 응답하지 못했습니다. 제보자가 추적한 원인을 바탕으로 상한이 있는 Queue와 Writer Goroutine 1개를 통해 Log를 기록하도록 수정했습니다. kind에서 요청 부하 20 rps로 containerd를 60 s 동안 중단했을 때 수정 전에는 1,202개 요청 중 876개에서 Timeout이 발생했으며 수정 후에는 1,212개 중 0개에서 발생했습니다. 그 대신 Queue가 가득 차면 Record가 유실됩니다.",
          desc_ja: "llm-d/llm-d-router #4411. EPPはすべてのLog Recordをstdoutに同期的に書き込んでいました。PipeからDataを読み取るものがなくなるとBlockした1つの書き込み処理によってLogを出力するすべてのgoroutineが停止しました。このときEPPのHealth CheckはSERVINGを返し続けましたがRequestには応答しなくなりました。Issueの報告者による原因の追跡をもとに上限付きのQueueと1つの書き込み用goroutineを通じてLogを書き込むように変更しました。kindでRequest負荷20 rpsの条件でcontainerdを60 s停止した際に修正前は1,202件中876件のRequestでTimeoutが発生しましたが修正後は1,212件中0件になりました。その代わりQueueが満杯になるとRecordが破棄されます。",
          tags: ["llm-d"]
        },
        {
          title: "Per-worker counter slots clear stale request counts on worker respawn in inference-perf",
          title_ko: "Worker 재생성 뒤 틀어지던 inference-perf 요청 수",
          title_ja: "inference-perfではWorkerごとのCounter Slotで再生成時に残った誤ったRequest数を正す",
          url: "open-source/inference-perf-worker-death-counters.html",
          source: "oss", sourceLabel: "Open Source", project: "Kubernetes SIGs",
          github: "https://github.com/kubernetes-sigs/inference-perf/pull/1193",
          date: "2026-12-11", dateLabel: "Dec 11, 2026",
          desc: "kubernetes-sigs/inference-perf #1193. A worker killed mid-request never lowered the shared in-flight and streaming counters so its requests stayed counted for the rest of the run. Following the reviewer Bslabe123 each worker now counts in its own slot and readers sum the slots. A new test fails on main with (1, 1) where (0, 0) is expected. The same effort covered #1120 (metrics lost behind the collector sentinel) and #1130 (requests sent before their scheduled time under uvloop).",
          desc_ko: "kubernetes-sigs/inference-perf #1193. 요청 처리 중 강제 종료된 Worker는 처리 중인 요청과 Streaming 요청의 공유 Counter를 감소시키지 못해 실행이 끝날 때까지 해당 요청이 계속 집계됐습니다. Reviewer Bslabe123의 제안에 따라 이제 각 Worker는 자신의 Slot에 요청을 집계하고 읽는 쪽에서는 각 Slot의 값을 합산합니다. 새로운 Test는 main에서 예상값 (0, 0) 대신 (1, 1)이 나타나 실패합니다. 같은 작업에서 #1120(Collector의 Sentinel 뒤에서 누락되는 지표)과 #1130(uvloop에서 예정 시각보다 일찍 전송되는 요청)도 수정했습니다.",
          desc_ja: "kubernetes-sigs/inference-perf #1193. Requestの処理中に強制終了されたWorkerは処理中およびStreaming中のRequestを集計する共有Counterを減算できず実行が終わるまで該当するRequestが集計に残っていました。Reviewer Bslabe123の提案に従って各Workerが自身のSlotで集計し読み取り側が各Slotの値を合算する方式に変更しました。新しいTestはmainでは期待値の(0, 0)ではなく(1, 1)が示されて失敗します。同じ取り組みでは#1120(CollectorのSentinelより後に到着して失われるMetrics)と#1130(uvloopで予定時刻より早く送信されるRequest)にも対処しました。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "Removing read locks from llm-d's KV index with SIEVE",
          title_ko: "SIEVE로 llm-d KV Index의 Read Lock 제거",
          title_ja: "SIEVEによるllm-dのKV IndexのRead Lock解消",
          url: "open-source/llm-d-router-sieve-eviction.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/5632",
          date: "2026-12-21", dateLabel: "Dec 21, 2026",
          desc: "llm-d/llm-d-router #5632. Every read of the router's KV block index ended by promoting the keys it visited under the exclusive lock. I implemented the SIEVE eviction the reviewer proposed so a read only sets an atomic visited bit. A concurrent walk benchmark with 8 readers went from 75,952 to 4,464 ns/op and memory per key from 217.1 to 185.1 B. The hot-key hit ratio stayed 1.3 to 2.2 percentage points below exact LRU on the replay trace.",
          desc_ko: "llm-d/llm-d-router #5632. Router의 KV Block Index는 읽기가 끝날 때마다 방문한 Key를 Exclusive Lock 아래에서 Promotion했습니다. 저는 Reviewer가 제안한 SIEVE Eviction을 구현해 읽기 시 Atomic Visited Bit만 설정하도록 했습니다. Reader 8개의 동시 Walk Benchmark는 75,952에서 4,464 ns/op로 줄었습니다. Key당 Memory는 217.1에서 185.1 B로 줄었습니다. Hot Key 적중률은 Replay Trace에서 정확한 LRU보다 1.3~2.2%p 낮았습니다.",
          desc_ja: "llm-d/llm-d-router #5632。Router の KV Block Index は読み取りが終わるたびに訪問した Key を Exclusive Lock の下で Promotion していました。私はReviewerが提案した SIEVE Eviction を実装して読み取り時には Atomic Visited Bit を設定するだけで済むようにしました。Reader 8個の並行 Walk Benchmarkは 75,952 から 4,464 ns/op に減りました。Key あたりのMemoryは 217.1 から 185.1 B に減りました。Hot Key のHit率は Replay Trace で正確な LRU より 1.3～2.2 ポイント低いままでした。",
          tags: ["llm-d"]
        },
        {
          title: "Eliminating redundant copies of GPTQ MoE weights in vLLM",
          title_ko: "vLLM GPTQ MoE의 Weight 중복 복사 제거",
          title_ja: "vLLMのGPTQ MoEにおけるWeightの重複Copy解消",
          url: "open-source/vllm-gptq-moe-marlin-layout-copies.html",
          source: "oss", sourceLabel: "Open Source", project: "vLLM",
          github: "https://github.com/vllm-project/vllm/pull/68819",
          date: "2026-12-16", dateLabel: "Dec 16, 2026",
          desc: "vllm-project/vllm #68819. Before the Marlin repack GPTQ MoE weights were copied to N-first and straight back to K-first. Both copies were alive at a layer's conversion peak. With the Marlin backend the converter now passes transpose views and the transpose back restores the checkpoint layout without a copy. On one A10G with Qwen3-30B-A3B-GPTQ-Int4 the conversion peak above the pre-conversion allocation fell from 0.877 GiB to 0.292 GiB. The converted weights had the same hash in all six completed loads.",
          desc_ko: "vllm-project/vllm #68819. Marlin Repack 전에 GPTQ MoE Weight를 N-first로 복사했다가 다시 K-first로 복사했습니다. 두 사본은 Layer 변환 Peak에 함께 있었습니다. 이제 Marlin Backend에는 Transpose View를 넘기고 다시 Transpose하면 복사 없이 Checkpoint Layout으로 돌아옵니다. A10G 한 장에서 Qwen3-30B-A3B-GPTQ-Int4의 Weight를 변환할 때 변환 직전보다 늘어난 Peak가 0.877 GiB에서 0.292 GiB로 줄었습니다. 변환된 Weight는 끝까지 마친 Load 6번에서 모두 같은 Hash였습니다.",
          desc_ja: "vllm-project/vllm #68819。Marlin Repack の前に GPTQ MoE の Weight を N-first にCopyしてから K-first に再びCopyしていました。2つのCopyは Layer の変換 Peak に同時に存在しました。Marlin Backend には Transpose View を渡すようにしました。もう一度 Transpose するとCopyなしで Checkpoint の Layout に戻ります。A10G 1枚で Qwen3-30B-A3B-GPTQ-Int4 の Weight を変換すると変換直前より増えた Peak は 0.877 GiB から 0.292 GiB に減りました。変換後の Weight は最後まで完了した Load 6回すべてで同じ Hash でした。",
          tags: ["vLLM"]
        },
        {
          title: "Preventing double counting of SGLang requests by reading only the total gauge",
          title_ko: "합계 Gauge만 읽어 막은 SGLang 요청의 중복 집계",
          title_ja: "合計Gaugeだけを読み取ることで防いだSGLangのRequestの二重集計",
          url: "open-source/model-serving-signals-sglang-priority-total.html",
          source: "oss", sourceLabel: "Open Source", project: "model-serving-signals",
          github: "https://github.com/kubernetes-sigs/model-serving-signals/pull/83",
          date: "2026-12-16", dateLabel: "Dec 16, 2026",
          desc: "kubernetes-sigs/model-serving-signals #83. With priority scheduling SGLang reports each request gauge once as a total under priority=\"\" and once per priority. The SGLang profile mapped the bare metric name, so summing the exported queued and running signals counted every request twice. The merged fix selects {priority=\"\"} for both gauges. The same selector also matches the series without the label when priority scheduling is off.",
          desc_ko: "kubernetes-sigs/model-serving-signals #83. Priority Scheduling을 켜면 SGLang은 요청 Gauge를 priority=\"\" 합계로 한 번 쓰고 Priority마다 한 번 더 씁니다. SGLang Profile이 Metric 이름만 Mapping해서 내보낸 queued와 running을 더하면 요청이 두 번 집계됐습니다. 병합된 수정은 두 Gauge 모두 {priority=\"\"}로 합계만 고릅니다. 같은 Selector가 Priority Scheduling을 끈 경우의 Label 없는 Series에도 맞습니다.",
          desc_ja: "kubernetes-sigs/model-serving-signals #83。Priority Scheduling を有効にすると SGLang はRequestの Gauge を priority=\"\" の合計として1回書き Priority ごとにもう1回書きます。SGLang の Profile は Metric 名だけを対応づけていたので出力した queued と running を足すとRequestが二重に数えられました。Mergeされた修正は両方の Gauge で {priority=\"\"} を選び合計だけを出します。同じ Selector は Priority Scheduling が無効なときの Label のない Series にも一致します。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "A PodGroup marked Failed because of pods in another namespace",
          title_ko: "다른 namespace의 Pod 때문에 Failed로 끝난 PodGroup",
          title_ja: "別のnamespaceのPodによってFailedになったPodGroup",
          url: "open-source/scheduler-plugins-podgroup-namespace.html",
          source: "oss", sourceLabel: "Open Source", project: "Kubernetes SIGs",
          github: "https://github.com/kubernetes-sigs/scheduler-plugins/pull/1034",
          date: "2026-12-14", dateLabel: "Dec 14, 2026",
          desc: "kubernetes-sigs/scheduler-plugins #1034. The PodGroup controller listed Pods by the pod-group label alone. A PodGroup with no Pods of its own was marked Failed by two failed Pods of the same name in another namespace. Failed is terminal so it was never corrected. I added one namespace option to the Pod list. The regression test read phase Failed and 2 failed Pods before the change and Pending and 0 after it.",
          desc_ko: "kubernetes-sigs/scheduler-plugins #1034. PodGroup Controller는 pod-group Label만으로 Pod 목록을 조회했습니다. 자체 Pod가 없는 PodGroup이 다른 namespace에 있는 같은 이름의 PodGroup에 속한 2개의 실패한 Pod 때문에 Failed로 판정되었습니다. Failed는 최종 상태이므로 이후에도 수정되지 않았습니다. Pod 목록 조회에 namespace Option 1개를 추가했습니다. 회귀 Test에서는 변경 전 phase가 Failed이고 실패한 Pod가 2개였으며 변경 후에는 Pending이고 실패한 Pod가 0개였습니다.",
          desc_ja: "kubernetes-sigs/scheduler-plugins #1034。PodGroup Controller は pod-group Labelだけを使って Pod の一覧を取得していました。自身の Pod を持たない PodGroup が別の namespace にある同名の PodGroup に属する 2 個の失敗した Pod によって Failed になりました。Failed は終端状態であるため修正されませんでした。Pod の一覧取得に namespace Optionを 1 つ追加しました。回帰Testでは変更前にPhaseが Failed で失敗した Pod が 2 個でした。変更後はPhaseが Pending で失敗した Pod が 0 個になりました。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "Kueue's failure to reclaim quota from inactive ClusterQueues",
          title_ko: "Kueue에서 비활성 ClusterQueue의 Quota 회수 실패",
          title_ja: "Kueueで非ActiveなClusterQueueからQuotaを回収できなかった問題",
          url: "open-source/kueue-inactive-clusterqueue-reclaim.html",
          source: "oss", sourceLabel: "Open Source", project: "Kubernetes SIGs",
          github: "https://github.com/kubernetes-sigs/kueue/pull/19068",
          date: "2026-12-11", dateLabel: "Dec 11, 2026",
          desc: "kueue #19068. The Kueue scheduler snapshot left inactive ClusterQueues out of the Cohort tree while the Cohort still counted their usage. A lender with reclaimWithinCohort Any stayed pending for the 90 s watch because the borrowing Workloads could never be preempted. I kept NotActive ClusterQueues in the tree and left them in InactiveClusterQueueSets so they still cannot admit. The 3 integration specs for Hold, Terminating and a deleted ResourceFlavor pass and fail on main.",
          desc_ko: "Any를 설정한 빌려준 쪽의 Workload는 Quota를 빌린 Workload를 선점할 수 없어 90초 동안 관찰하는 내내 Pending 상태에 머물렀습니다. NotActive 상태의 ClusterQueue를 Tree에 유지하면서 새로운 Workload의 Admission이 불가능하도록 InactiveClusterQueueSets에도 그대로 유지했습니다. Hold, Terminating, 삭제된 ResourceFlavor에 대한 Integration Test 명세 3개는 수정 후 통과했으며 main에서는 실패했습니다.",
          desc_ja: "kueue #19068. KueueのSchedulerのSnapshotは非ActiveなClusterQueueをCohort Treeから除外していました。しかしCohortはその使用量を引き続き計上していました。reclaimWithinCohort Anyが設定された貸し手は借り手のWorkloadをPreemptできないため90 sの監視期間が終了しても保留状態のままでした。NotActiveのClusterQueueをTreeに残して新たなWorkloadを受け入れられないようにInactiveClusterQueueSetsにも残しました。Hold、Terminating、削除されたResourceFlavorに対する3件の統合Testは修正版では成功してmainでは失敗します。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "Why did llm-d batch processing stop at 1e400?",
          title_ko: "llm-d Batch는 왜 1e400에서 멈췄을까?",
          title_ja: "llm-d Batchはなぜ1e400で停止したのか？",
          url: "open-source/llm-d-batch-gateway-request-numbers.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-batch-gateway/pull/861",
          date: "2026-12-10", dateLabel: "Dec 10, 2026",
          desc: "llm-d/llm-d-batch-gateway #861. The plan source decoded each request line into a map, where every number became a float64. 1e400 overflowed and the job stopped as if ownership were lost, and integers above 2^53 were rounded. The merged fix decodes body numbers as json.Number and forwards them as written.",
          desc_ko: "llm-d/llm-d-batch-gateway #861. Plan source가 요청 줄을 map으로 읽으면서 모든 숫자가 float64가 됐습니다. 1e400은 범위를 넘어 Job이 소유권을 잃은 것처럼 멈췄고 2^53보다 큰 정수는 반올림됐습니다. 병합된 수정은 Body 숫자를 json.Number로 읽어 쓴 그대로 전달합니다.",
          desc_ja: "llm-d/llm-d-batch-gateway #861。Plan source はRequestの行を map に読み込みすべての数値が float64 になっていました。1e400 は範囲を超えて Job が Ownership を失ったように止まり 2^53 より大きい整数は丸められていました。Mergeされた修正は Body の数値を json.Number で読み書かれたとおりに転送します。",
          tags: ["llm-d"]
        },
        {
          title: "Improving SGLang's LPM gate performance with NumPy",
          title_ko: "NumPy로 SGLang LPM Gate 호출 성능 개선",
          title_ja: "NumPyによるSGLangのLPM Gateの高速化",
          url: "open-source/sglang-lpm-gate-vectorize.html",
          source: "oss", sourceLabel: "Open Source", project: "SGLang",
          github: "https://github.com/sgl-project/sglang/pull/51644",
          date: "2026-12-08", dateLabel: "Dec 8, 2026",
          desc: "sgl-project/sglang #51644. The gate copied every token of 64 waiting requests into Python tuples and compared prefixes one token at a time. I added a NumPy path for large int64 windows and left every other input on the old code. On one L4 a gate call on a shared 32k prefix went from 166 to 202 ms to 5.9 to 8.0 ms and the largest scheduler CPU time per step from 182 to 219 ms to 30 to 31 ms. I did not establish a consistent end-to-end TTFT or throughput gain.",
          desc_ko: "sgl-project/sglang #51644. Gate는 대기 중인 요청 64개의 모든 Token을 Python Tuple로 복사하고 Prefix를 Token 단위로 비교했습니다. 대규모 int64 Window를 위한 NumPy 경로를 추가하고 나머지 모든 입력에는 기존 Code를 유지했습니다. L4 1개에서 공통 32k Prefix에 대한 Gate 호출 시간은 166~202 ms에서 5.9~8.0 ms로 감소했고 Step당 최대 Scheduler CPU 시간은 182~219 ms에서 30~31 ms로 감소했습니다. End-to-End TTFT나 처리량의 일관된 개선은 확인하지 못했습니다.",
          desc_ja: "sgl-project/sglang #51644。Gateは待機中の64件のRequestの全TokenをPythonのTupleにCopyしてPrefixを1 Tokenずつ比較していました。大規模なint64 Windowに対してNumPyを使用する処理を追加してそれ以外の入力には従来のCodeをそのまま使用しました。1基のL4で共有32k Prefixに対するGateの呼び出し時間は166～202 msから5.9～8.0 msに短縮され、StepごとのSchedulerCPU処理時間の最大値は182～219 msから30～31 msに短縮されました。End-to-endのTTFTやThroughputにおける一貫した改善は確認できませんでした。",
          tags: ["SGLang"]
        },
        {
          title: "The vLLM HF3FS connector that stored another request's KV after preemption",
          title_ko: "선점 뒤 다른 요청의 KV를 저장하던 vLLM HF3FS Connector",
          title_ja: "Preemption後に別のRequestのKVを保存していたvLLMのHF3FS Connector",
          url: "open-source/vllm-hf3fs-preempted-save-fence.html",
          source: "oss", sourceLabel: "Open Source", project: "vLLM",
          github: "https://github.com/vllm-project/vllm/pull/69271",
          date: "2026-12-08", dateLabel: "Dec 8, 2026",
          desc: "vllm-project/vllm #69271. A queued HF3FS save could gather blocks that preemption had already freed and that another request then overwrote. I added handle_preemptions so the step waits for the gathers of the preempted requests' saves and not for the 3FS write. In the GPU test 14 of 15 stored pages differed from the reference before the fix and all 15 printed a relative error of 0.0 after it. In a mock-client run with about 51 preemptions the waits added up to 25 to 29 ms per run.",
          desc_ko: "vllm-project/vllm #69271. 대기열에 등록된 HF3FS 저장 작업이 선점으로 이미 해제되고 다른 요청이 덮어쓴 Block을 Gather할 수 있었습니다. 선점된 요청의 저장 작업에서 Gather가 끝날 때까지 기다리되 3FS 쓰기는 기다리지 않도록 handle_preemptions를 추가했습니다. GPU Test에서 수정 전에는 저장된 15개 Page 중 14개가 참조값과 달랐으며 수정 후에는 15개 모두 상대 오차 0.0을 출력했습니다. 약 51회의 선점이 발생하는 Mock Client 실행에서 총 대기 시간은 실행당 25~29 ms였습니다.",
          desc_ja: "vllm-project/vllm #69271。Queueに入ったHF3FSの保存TaskがPreemptionによって解放されて別のRequestによって上書きされたBlockを収集する可能性がありました。Stepの実行前にPreemptされたRequestの保存Taskのgatherだけを待機して3FSへの書き込みは待機しないようにhandle_preemptionsを追加しました。GPU Testでは修正前に保存された15 Pageのうち14 Pageが参照値と異なっていました。修正後は全15 Pageの相対誤差が0.0と出力されました。約51回のPreemptionが発生するMock Clientでの実行では待機時間の合計が1回の実行あたり25～29 msでした。",
          tags: ["vLLM"]
        },
        {
          title: "Reducing the latency of the first gRPC streaming response in the llm-d router",
          title_ko: "llm-d Router의 gRPC Streaming 첫 응답 지연 개선",
          title_ja: "llm-d RouterのgRPC Streamingにおける初回応答の遅延改善",
          url: "open-source/llm-d-router-passthrough-streaming.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4412",
          date: "2026-12-05", dateLabel: "Dec 5, 2026",
          desc: "llm-d/llm-d-router #4412. With passthrough-parser the EPP buffered every response chunk until the trailers because only text/event-stream turned streaming on. I added an OpaqueResponse flag that only passthrough-parser sets so the EPP forwards each chunk as it arrives. Time to first message p50 went from 1454.0 to 83.2 ms against 82.5 ms without the EPP in a CPU kind setup with 18 messages 80 ms apart. The run used one kind node and a single gateway version and was not tested on a real GPU backend.",
          desc_ko: "llm-d/llm-d-router #4412. passthrough-parser를 사용하면 text/event-stream만 Streaming을 활성화했기 때문에 EPP는 Trailers가 도착할 때까지 모든 응답 Chunk를 Buffer에 저장했습니다. passthrough-parser만 설정하는 OpaqueResponse Flag를 추가해 EPP가 각 Chunk를 도착하는 즉시 전달하도록 수정했습니다. CPU 기반 kind 환경에서 80 ms 간격으로 18개 Message를 전송했을 때 첫 Message 도착 시간 p50은 1454.0 ms에서 83.2 ms로 감소했으며 EPP를 사용하지 않은 경우는 82.5 ms였습니다. 단일 kind Node와 단일 Gateway Version에서 측정했으며 실제 GPU Backend에서는 검증하지 않았습니다.",
          desc_ja: "llm-d/llm-d-router #4412。passthrough-parser では text/event-stream の場合にのみStreamingが有効になるため EPP はTrailerが到着するまで全Response ChunkをBufferingしていました。passthrough-parser だけが設定する OpaqueResponse Flagを追加してEPP が各Chunkを到着次第転送するようにしました。CPU の kind 環境で 80 ms 間隔の 18 Messageを送信したところ最初のMessageまでの時間の p50 は 1454.0 ms から 83.2 ms に減少しました。EPP なしでは 82.5 ms でした。検証には 1 つの kind Nodeと単一VersionのGatewayを使用しており、実 GPU BackendでのTestは行っていません。",
          tags: ["llm-d"]
        },
        {
          title: "Returning 429 instead of 503 when saturation leaves the llm-d router with no candidates",
          title_ko: "포화로 비운 후보를 503 대신 429로 알리는 llm-d Router",
          title_ja: "飽和によって候補がなくなった際に503ではなく429を返すllm-d Router",
          url: "open-source/llm-d-router-saturation-429.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4751",
          date: "2026-12-05", dateLabel: "Dec 5, 2026",
          desc: "llm-d/llm-d-router #4751. With failOpen false the concurrency-detector filter could remove the last candidate and the request got the same 503 rejected-no-endpoints as an empty pool. I made the scheduler return 429 rejected-saturated when every failed profile was drained by a saturation detector filter. The reviewer asked me to drop a new marker interface and a sentinel error and use the existing detector interface and the returned error instead. Before the change 1,803 of 2,880 tokens-mode burst requests were released by flow control and then rejected with 503. The PR changes the status only and does not reduce the rejections.",
          desc_ko: "llm-d/llm-d-router #4751. failOpen이 false일 때 concurrency-detector Filter가 마지막 후보를 제거하면 빈 Pool과 동일한 503 rejected-no-endpoints를 반환했습니다. 실패한 모든 Profile의 후보가 Saturation Detector Filter에 의해 제거된 경우 Scheduler가 429 rejected-saturated를 반환하도록 수정했습니다. Reviewer는 새로운 Marker Interface와 Sentinel Error를 제거하고 기존 Detector Interface와 반환된 오류를 사용하도록 요청했습니다. 수정 전에는 tokens Mode의 Burst 요청 2,880건 중 1,803건이 Flow Control을 통과한 뒤 503으로 거부되었습니다. 이 PR은 상태 Code만 변경하며 거부된 요청 수를 줄이지는 않습니다.",
          desc_ja: "llm-d/llm-d-router #4751。failOpenがfalseの場合にconcurrency-detector Filterが最後の候補を除外するとRequestには空のPoolと同じ503 rejected-no-endpointsが返されていました。失敗したすべてのProfileの候補が飽和検出Filterによって除外された場合にSchedulerが429 rejected-saturatedを返すように変更しました。Reviewerからは新しいMarker InterfaceとSentinel Errorを削除して既存の検出器のInterfaceと返されたErrorを使用するように求められました。変更前はtokens ModeのBurst Request 2,880件のうち1,803件がFlow制御によって解放された後に503で拒否されていました。このPRはStatusのみを変更するものであり拒否件数は減らしません。",
          tags: ["llm-d"]
        },
        {
          title: "A Kueue elastic job that could not start despite having quota",
          title_ko: "Quota를 받고도 시작하지 못한 Kueue Elastic Job",
          title_ja: "Quotaを確保しても開始できなかったKueueのElastic Job",
          url: "open-source/kueue-elastic-partial-scaleup-suspended-job.html",
          source: "oss", sourceLabel: "Open Source", project: "Kubernetes SIGs",
          github: "https://github.com/kubernetes-sigs/kueue/pull/19219",
          date: "2026-11-27", dateLabel: "Nov 27, 2026",
          desc: "kueue #19219. With partial scale-up the job reconciler received the pending scale-up probe and not the admitted slice, so a suspended job never started. On main the Job spec failed with \"Job was not unsuspended\" after 45 s. I made the reconciler start the job on the admitted slice the probe replaces and the Job and SparkApplication specs now pass. The deactivation half of the original issue moved to two separate PRs that were still open.",
          desc_ko: "kueue #19219. Partial Scale-up에서 Job Reconciler가 승인된 Slice 대신 대기 중인 Scale-up Probe를 전달받아 중단된 Job이 시작되지 않았습니다. main에서는 45초 후 \"Job was not unsuspended\" 오류로 Job Spec이 실패했습니다. Probe가 대체하는 승인된 Slice에서 Job을 시작하도록 수정했으며 Job과 SparkApplication Spec이 모두 통과했습니다. 기존 Issue의 비활성화 관련 수정은 아직 열려 있는 2개의 별도 PR로 분리했습니다.",
          desc_ja: "kueue #19219。部分的なScale-upではJob ReconcilerがAdmission済みのSliceではなく保留中のScale-up Probeを受け取るため一時停止中のJobが起動しませんでした。mainではJobのspecが45 s後に「Job was not unsuspended」で失敗しました。Probeが置き換えるAdmission済みのSlice上でJobを起動するように変更してJobとSparkApplicationのspecが通過するようになりました。元のIssueの非Active化に関する部分は別の2件のPRに移されました。確認時点ではどちらもOpenでした。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "llm-d-inference-sim exited with code 0 even when startup failed",
          title_ko: "시작에 실패해도 0으로 끝나던 llm-d-inference-sim",
          title_ja: "起動に失敗しても終了Code 0を返していたllm-d-inference-sim",
          url: "open-source/inference-sim-exit-non-zero.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-inference-sim/pull/920",
          date: "2026-11-17", dateLabel: "Nov 17, 2026",
          desc: "llm-d/llm-d-inference-sim #920. The simulator and its dataset tool logged a startup error and returned from main. The process therefore exited 0. With data parallelism one failed rank left the others serving. The merged fix exits 1 on those errors, stops every rank when one fails and keeps a requested stop at 0. Subprocess tests of the built binaries and unit tests of the rank logic. CPU only with no GPU and no cluster.",
          desc_ko: "llm-d/llm-d-inference-sim #920. Simulator와 Dataset Tool은 시작 중 오류를 Log에 남기고 main에서 반환해 Process가 종료 상태 0으로 끝났습니다. Data Parallelism에서는 Rank 하나가 실패해도 나머지 Rank가 Serving을 계속했습니다. 수정 후에는 이 오류에서 종료 상태 1로 끝나고 요청에 따른 중지는 0을 유지합니다. Build한 Binary의 Subprocess Test와 Rank Logic의 단위 Test로 검증했고 GPU와 Cluster는 쓰지 않았습니다.",
          desc_ja: "llm-d/llm-d-inference-sim #920。Simulator と Dataset Tool は起動時のErrorを Log に記録して main から戻り Process は終了Status 0 で終わっていました。Data Parallelism では1つの Rank が失敗しても他の Rank は Serving を続けていました。修正後はこれらのErrorで終了Status 1 で終わり停止要求による終了では 0 を維持します。Buildした Binary の Subprocess Testと Rank のLogicの単体Testで確認し GPU とClusterは使っていません。",
          tags: ["llm-d"]
        },
        {
          title: "llm-d-inference-sim counted rejected requests as running",
          title_ko: "거부된 요청까지 실행 중으로 집계한 llm-d-inference-sim",
          title_ja: "拒否したRequestまで実行中として集計していたllm-d-inference-sim",
          url: "open-source/inference-sim-started-requests-only.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-inference-sim/pull/915",
          date: "2026-11-17", dateLabel: "Nov 17, 2026",
          desc: "llm-d/llm-d-inference-sim #915. The simulator announced a request as started before tokenizing and validating it. A 400 for an over-long prompt therefore entered the running gauge and both latency histograms although vLLM rejects such a request before its engine. The merged fix moves the start after validation and keeps LoRA waiting references with the requests that queued. Unit tests and a manual run of the binary with no GPU.",
          desc_ko: "llm-d/llm-d-inference-sim #915. Simulator는 Tokenization과 검증 전에 요청이 시작됐다고 알렸습니다. vLLM은 길이 한도를 넘은 Prompt를 Engine에 닿기 전에 거부하지만 Simulator에서는 400을 받은 요청도 실행 중 Gauge와 두 Latency Histogram에 들어갔습니다. 수정 후에는 검증 뒤에 시작을 알리고 대기열에 들어간 요청만 LoRA 대기 참조를 유지합니다. GPU 없이 Unit Test와 Binary 수동 실행으로 확인했습니다.",
          desc_ja: "llm-d/llm-d-inference-sim #915。Simulator はToken化と検証の前にRequestの開始を通知していました。そのため長さの上限を超えた Prompt で 400 を返したRequestも実行中の Gauge と2つの Latency Histogram に入っていました。vLLM はこのようなRequestを Engine に届く前に拒否します。修正後は検証の後に開始を通知します。GPU を使わず単体Testと Binary の手動実行で確認しました。",
          tags: ["llm-d"]
        },
        {
          title: "The llm-d P2P connector that reported cache hits from decode",
          title_ko: "decode의 Cache 적중 수를 보고하던 llm-d P2P Connector",
          title_ja: "decode側のCache Hit数を報告していたllm-dのP2P Connector",
          url: "open-source/llm-d-router-prefill-cached-tokens.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4310",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4310. With the offloading (P2P) KV connector over HTTP the client received the decode pod's cached_tokens that counts the pulled prompt as cached. The merged fix rewrites decode's count to prefill's in JSON and SSE responses when the prefill response has usage. Tested with in-process fake backends on CPU only with no GPU.",
          desc_ko: "llm-d/llm-d-router #4310. HTTP를 쓰는 Offloading(P2P) KV Connector에서 Client는 decode Pod의 cached_tokens를 받았습니다. 이 수치는 가져온 Prompt를 Cache 적중으로 셉니다. 수정 후에는 prefill 응답에 usage가 있으면 JSON과 SSE 응답에서 decode의 수치를 prefill의 수치로 바꿉니다. 같은 Process 안의 가짜 Backend로 CPU에서만 Test했고 GPU는 쓰지 않았습니다.",
          desc_ja: "llm-d/llm-d-router #4310。HTTP を使う Offloading(P2P) KV Connector では Client が decode Pod の cached_tokens を受け取っていました。この値は取得した Prompt を Cache Hitとして数えます。修正後は prefill の応答に usage があれば JSON と SSE の応答で decode の値を prefill の値に置き換えます。同じ Process 内の偽 Backend を使い CPU だけでTestし GPU は使っていません。",
          tags: ["llm-d"]
        },
        {
          title: "Two simulator flags merged into one after kustomize changed its output",
          title_ko: "kustomize 출력이 바뀌자 하나로 합쳐진 Simulator Flag 2개",
          title_ja: "kustomizeの出力変更で1つの引数にまとめられたSimulatorのFlag 2つ",
          url: "open-source/llm-d-router-extra-args-split.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4259",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4259. kustomize v5.8.1 renders the VLLM_EXTRA_ARGS placeholders without quotes. The script's quoted-item splitter therefore never ran and a two-flag value reached the simulator as one argument. The merged fix adds one narrow awk step. Checked with a committed test on a rendered Deployment fixture and a separate render comparison. CPU only with no cluster run after the fix.",
          desc_ko: "llm-d/llm-d-router #4259. kubectl kustomize v5.8.1은 VLLM_EXTRA_ARGS Placeholder를 따옴표 없이 출력합니다. 그래서 Script의 따옴표 항목 분리 단계가 실행되지 않았고 Flag 2개를 담은 값이 Simulator에 인수 하나로 넘어갔습니다. 수정은 단순한 형식의 Flag 목록만 나누고 다른 값은 그대로 두는 awk 단계 하나를 더합니다.",
          desc_ja: "llm-d/llm-d-router #4259。kubectl kustomize v5.8.1 は VLLM_EXTRA_ARGS の Placeholder を引用符なしで出力します。そのため Script の引用符付き項目の分割が実行されず 2つの Flag を含む値が1つの引数として Simulator に渡されていました。修正は単純な形式の Flag 一覧だけを分割し他の値は変えない awk の処理を1つ加えます。",
          tags: ["llm-d"]
        },
        {
          title: "The llm-d prefix cache that started without subscribing to KV events in pull mode",
          title_ko: "Pull Mode에서 KV Event 구독 없이 시작한 llm-d Prefix Cache",
          title_ja: "Pull ModeでKV Eventを購読せずに起動していたllm-dのPrefix Cache",
          url: "open-source/llm-d-router-pull-mode-kv-events.html",
          source: "oss", sourceLabel: "Open Source", project: "llm-d",
          github: "https://github.com/llm-d/llm-d-router/pull/4258",
          date: "2026-11-18", dateLabel: "Nov 18, 2026",
          desc: "llm-d/llm-d-router #4258. In pull mode the precise prefix cache producer never declared the endpoint-notification source it depends on. Two configurations therefore started with no KV-event subscribers and no error. The merged fix registers that source with a default. Checked with unit tests through the runtime and on kind with simulator pods on CPU only.",
          desc_ko: "llm-d/llm-d-router #4258. Pull Mode에서 정밀 Prefix Cache Producer는 자신이 기대는 endpoint-notification Source를 선언하지 않았습니다. 그래서 두 설정에서 KV Event 구독자 없이 시작했고 구독 누락을 알리는 진단도 없었습니다. 수정은 기본 Instance를 지정해 그 Source를 등록합니다.",
          desc_ja: "llm-d/llm-d-router #4258。Pull Mode では精密 Prefix Cache Producer が依存する endpoint-notification Source を宣言していませんでした。そのため2つの設定で KV Event の Subscriber がいないまま起動し Subscription の欠落を知らせる診断もありませんでした。修正はDefaultのInstanceを指定してその Source を登録します。",
          tags: ["llm-d"]
        },
        {
          title: "A Volcano subgroup left unscheduled because an empty slice was treated as a mismatch",
          title_ko: "빈 Slice를 불일치로 읽어 배치되지 않던 Volcano Subgroup",
          title_ja: "空のSliceを不一致と判定してSchedulingできなかったVolcanoのSubgroup",
          url: "open-source/volcano-subgroup-policy-without-match-labels.html",
          source: "oss", sourceLabel: "Open Source", project: "Volcano",
          github: "https://github.com/volcano-sh/volcano/pull/6364",
          date: "2026-11-23", dateLabel: "Nov 23, 2026",
          desc: "volcano-sh/volcano #6364. A PodGroup whose subgroup policies had a labelSelector, no matchLabelKeys and minSubGroups above zero was never scheduled because the scheduler read an empty slice meaning matched as no match. The merged fix checks for nil. Checked with a unit test and on a one-node kind cluster against master with a pause container and no GPU.",
          desc_ko: "volcano-sh/volcano #6364. Subgroup 정책에 labelSelector는 있고 matchLabelKeys는 없으며 minSubGroups가 0보다 큰 PodGroup은 Scheduling되지 않았습니다. Scheduler가 일치를 뜻하는 빈 Slice를 불일치로 읽었기 때문입니다. 병합된 수정은 nil을 검사합니다. Unit Test와 master 기준 단일 Node kind Cluster에서 pause Container로 GPU 없이 확인했습니다.",
          desc_ja: "volcano-sh/volcano #6364。Subgroup Policy に labelSelector があり matchLabelKeys がなく minSubGroups が0より大きい PodGroup は Scheduling されませんでした。Scheduler が一致を意味する空の Slice を不一致と読んでいたためです。Mergeされた修正は nil を確認します。単体Testと master を対象にした単一Nodeの kind Clusterで pause Container を使い GPU なしで確認しました。",
          tags: ["Volcano"]
        },
        {
          title: "vLLM resumed storage for freed blocks after a cache reset",
          title_ko: "Cache 초기화 뒤 해제된 Block에 다시 저장한 vLLM",
          title_ja: "Cacheの初期化後に解放済みのBlockを再び保存対象にしたvLLM",
          url: "open-source/vllm-offload-swa-reset-block-ids.html",
          source: "oss", sourceLabel: "Open Source", project: "vLLM",
          github: "https://github.com/vllm-project/vllm/pull/72220",
          date: "2026-12-07", dateLabel: "Dec 7, 2026",
          desc: "vllm-project/vllm #72220. Resetting the KV offloading connector cache with a sliding-window attention group while requests ran restarted the store from chunk 0 over block ids the scheduler had already freed and reused. The merged fix copies the scheduler's current block ids into the connector on reset. Checked with unit tests and on one A10G with a 1B model.",
          desc_ko: "vllm-project/vllm #72220. 요청을 처리하는 중에 KV offloading Connector Cache를 초기화하면 sliding-window Attention Group이 있을 때 Scheduler가 이미 해제하고 다시 쓴 Block ID 위로 Chunk 0부터 저장을 다시 시작했습니다. 병합된 수정은 초기화할 때 Scheduler의 현재 Block ID를 Connector에 복사합니다. Unit Test와 A10G 1장에서 1B Model로 확인했습니다.",
          desc_ja: "vllm-project/vllm #72220。Requestの処理中に KV offloading Connector の Cache を Reset すると sliding-window Attention Group がある場合に Scheduler が解放して再利用した Block ID の上で Chunk 0 から保存が再開されていました。Mergeされた修正は Reset 時に Scheduler の現在の Block ID を Connector にCopyします。単体Testと A10G 1枚での 1B Modelの実行で確認しました。",
          tags: ["vLLM"]
        },
        {
          title: "Rolling back a LeaderWorkerSet created a duplicate revision",
          title_ko: "Rollback하면 같은 Revision이 하나 더 생기던 LeaderWorkerSet",
          title_ja: "Rollbackによって同じRevisionが重複して作成されていたLeaderWorkerSet",
          url: "open-source/lws-rollback-reuses-revision.html",
          source: "oss", sourceLabel: "Open Source", project: "LWS",
          github: "https://github.com/kubernetes-sigs/lws/pull/1341",
          date: "2026-11-23", dateLabel: "Nov 23, 2026",
          desc: "kubernetes-sigs/lws #1341. Reverting a LeaderWorkerSet to its previous template before a rolling update finished created a second ControllerRevision for the same template and an ERROR log line on every later lookup of that revision. The merged fix reuses the existing revision. Checked with unit tests and envtest and on kind against an earlier version of the fix with a pause container and no GPU.",
          desc_ko: "kubernetes-sigs/lws #1341. Rolling Update가 끝나기 전에 LeaderWorkerSet을 이전 Template으로 되돌리면 같은 Template의 두 번째 ControllerRevision이 생겼고 이후 그 Revision을 조회할 때마다 ERROR Log가 한 줄씩 남았습니다. 병합된 수정은 기존 Revision을 다시 씁니다. Unit Test와 envtest로 확인했고 kind에서는 pause Container로 GPU 없이 수정의 이전 Version을 확인했습니다.",
          desc_ja: "kubernetes-sigs/lws #1341。Rolling Update が終わる前に LeaderWorkerSet を以前の Template に戻すと同じ Template の2つ目の ControllerRevision が作られその Revision を参照するたびに ERROR Log が1行出ていました。Mergeされた修正は既存の Revision を再利用します。単体Testと envtest で確認し kind では pause Container を使い GPU なしで修正の以前の版を確認しました。",
          tags: ["Kubernetes SIGs"]
        },
        {
          title: "ros2_control handles that hold 64-bit IDs without splitting them",
          title_ko: "64-bit ID를 둘로 쪼개지 않고 담는 ros2_control Handle",
          title_ja: "64-bit IDを分割せずに格納できるros2_controlのHandle",
          url: "open-source/ros2-control-int64-handles.html",
          source: "oss", sourceLabel: "Open Source", project: "ros2_control",
          github: "https://github.com/ros-controls/ros2_control/pull/3814",
          date: "2026-11-22", dateLabel: "Nov 22, 2026",
          desc: "ros-controls/ros2_control #3814. A handle could not hold a 64-bit integer and a double is exact only up to 2^53. So 64-bit ids and nanosecond timestamps were split into two uint32 interfaces. The merged change adds int64 and uint64 handle types that are not castable to double. Checked with unit tests in a ROS 2 Rolling container with no robot hardware and no GPU.",
          desc_ko: "ros-controls/ros2_control #3814. Handle은 64-bit 정수를 담지 못했고 double은 2^53까지만 정확합니다. 그래서 64-bit ID와 나노초 Timestamp를 uint32 Interface 두 개로 나눠야 했습니다. 병합된 변경은 double로 바꿀 수 없는 int64와 uint64 Handle Type을 더합니다. Robot Hardware와 GPU 없이 ROS 2 Rolling Container에서 Unit Test로 확인했습니다.",
          desc_ja: "ros-controls/ros2_control #3814。Handle は64-bit整数を保持できず double が正確なのは2^53までです。そのため64-bit ID とナノ秒の Timestamp を2つの uint32 Interface に分ける必要がありました。Mergeされた変更は double に変換できない int64 と uint64 の Handle 型を加えます。Robotの Hardware と GPU を使わず ROS 2 Rolling Container の単体Testで確認しました。",
          tags: ["ROS 2"]
        },
        {
          title: "KWOK's GPU counter grew at the CPU rate because only the node name was used as the key",
          title_ko: "Node 이름만 Key로 써서 CPU 속도로 늘어난 KWOK GPU Counter",
          title_ja: "Node名だけをKeyにしたことでCPUと同じ速度で増加していたKWOKのGPU Counter",
          url: "open-source/kwok-cumulative-usage-per-resource.html",
          source: "oss", sourceLabel: "Open Source", project: "KWOK",
          github: "https://github.com/kubernetes-sigs/kwok/pull/1816",
          date: "2026-11-19", dateLabel: "Nov 19, 2026",
          desc: "kubernetes-sigs/kwok #1816. KWOK kept one running total per node under the node name alone. With CPU and GPU usage configured the node's GPU counter therefore grew at the CPU rate while the pod's grew at the GPU rate. The merged fix keys node totals by resource and node. A unit test with fake getters and a kwokctl binary run on one simulated node from the issue with no GPU hardware.",
          desc_ko: "kubernetes-sigs/kwok #1816. KWOK은 Node 이름만 Key로 써서 Node마다 누적값 하나를 저장했습니다. CPU와 GPU 사용량을 함께 설정하면 Node의 GPU Counter는 CPU Counter와 같은 속도로 늘었고 Pod의 GPU Counter는 GPU 사용량에 맞게 늘었습니다. 수정 후에는 Resource와 Node를 함께 Key로 씁니다. Fake Getter를 쓴 Unit Test와 GPU 없이 가상 Node 1개에서 돌린 수정 전 Binary 실행 결과를 다룹니다.",
          desc_ja: "kubernetes-sigs/kwok #1816。KWOK はNode名だけを Key にしてNodeごとに累積値を1つ持っていました。CPU と GPU の使用量を設定するとNodeの GPU Counter は CPU Counter と同じ速度で増え Pod の GPU Counter は GPU 使用量に合った速度で増えました。修正後は Resource とNodeを Key にします。Fake Getter を使った単体Testと GPU なしの模擬Node1つで動かした修正前 Binary の結果を示します。",
          tags: ["Kubernetes SIGs"]
        }
      ]
    },

    projects: {
      /* Writing과 같은 축으로 나눈다 — 섹션마다 기준이 달라지면 왼쪽 레일을 매번 다시 배운다.
         The company work is backend, control plane and operations of an IaaS platform, and both projects carry monitoring (user correction, 2026-12-11). */
      tagGroups: {
        /* Tags name what a hiring reader scans for: the role area, the systems and the engineering qualities (user request, 2026-12-27). */
        "Area": ["AI Infrastructure", "LLM Serving", "GPU Scheduling", "Kubernetes", "Multi-Tenancy", "OpenStack", "Private Cloud", "Backend", "Robotics", "ROS 2", "Simulation"],
        "Perspective": ["High Availability", "Performance", "Observability"]
      },
      items: [
        {
          title: "GPUaaS Platform Control Plane: Kubernetes-Native AI Infrastructure",
          title_ja: "GPUaaS Platform Control Plane: Kubernetes-Native AI Infrastructure",
          title_ko: "GPUaaS Platform Control Plane: Kubernetes-Native AI Infrastructure",
          authors: "Personal Project",
          date: "2026-02-06",
          dateLabel: "Feb 6, 2026",
          phase: "advancing",
          url: "projects/gpuaas-control-plane.html",
            github: "https://github.com/lkhun9311/gpu-platform-control-plane",
          desc: "A control-plane project for GPU-based AI workloads, focused on node readiness, tenant-level GPU governance, admission control, inference workload management, and operational observability.",
          desc_ko: "GPU 기반 AI Workload를 위한 Control Plane Project입니다. Node 준비 상태, Tenant 단위 GPU Governance, Admission 제어, 추론 Workload 관리, 운영 관측을 다룹니다.",
          desc_ja: "GPUベースのAIWorkload向けControl PlaneのProjectです。Nodeの準備状態、Tenant単位のGPU管理、Admission制御、推論Workload管理、運用時の可観測性に重点を置いています。",
          tags: ["AI Infrastructure", "LLM Serving", "GPU Scheduling", "Kubernetes", "Multi-Tenancy", "Observability"],
          /* Only the stack a hiring reader looks for, each checked against go.mod and the repository on main (user request, 2026-12-27). */
          stacks: [["Go", "go"], ["Kubernetes", "kubernetes"], ["Kueue", "kueue"], ["vLLM", "vllm"], ["Amazon EKS", "eks"], ["Terraform", "terraform"], ["Argo CD", "argocd"], ["Prometheus", "prometheus"], ["OpenTelemetry", "opentelemetry"]]
        },
        {
          title: "Cloud Platform Engineering: IaaS & PaaS",
          title_ja: "Cloud Platform Engineering: IaaS & PaaS",
          title_ko: "Cloud Platform Engineering: IaaS & PaaS",
          authors: "Company Work",
          date: "2024-05",
          dateLabel: "May 2024",
          phase: "employed",
          url: "projects/iaas-backend.html",
          github: "https://github.com/lkhun9311",
          desc: "Software engineering experience across an OpenStack-based private cloud, including compute, storage, identity, monitoring, automation, production troubleshooting, Linux-based operations, and operational response. Now on the Native Platform team working on a Kubernetes-based PaaS.",
          desc_ko: "OpenStack 기반 Private Cloud Infrastructure System 전반의 Software Engineering 경험입니다. Compute, Storage, 인증, Monitoring, 자동화와 운영 장애 대응, Linux 기반 운영을 포함합니다. 현재는 Native Platform Team에서 Kubernetes 기반 PaaS 업무를 맡고 있습니다.",
          desc_ja: "Computing、Storage、ID管理、監視、自動化、本番環境での障害調査、Linuxベースの運用、運用時の障害対応を含むOpenStackベースのPrivate Cloud基盤System全般のSoftware開発経験。現在はNative Platform TeamでKubernetesベースのPaaS業務を担当しています。",
          tags: ["OpenStack", "Private Cloud", "Kubernetes", "Backend", "High Availability", "Performance", "Observability"],
          /* Areas such as IaaS, Monitoring and Operations are tags, not technologies, so they left the stack (user request, 2026-12-27). */
          stacks: [["Java", "java"], ["Spring Boot", "spring"], ["OpenStack", "openstack"], ["Kubernetes", "kubernetes"], ["Go", "go"], ["Python", "python"]]
        },
        {
          title: "Robot System Runtime: A Simulated 6-Axis Arm in a Café",
          title_ja: "Robot System Runtime: A Simulated 6-Axis Arm in a Café",
          title_ko: "Robot System Runtime: A Simulated 6-Axis Arm in a Café",
          authors: "Personal Project",
          date: "2026-11-13",
          dateLabel: "Nov 13, 2026",
          phase: "ongoing",
          url: "projects/robotics.html",
          github: "https://github.com/lkhun9311/robotics",
          desc: "A simulation-based robot system runtime for a UR5e-shaped virtual 6-axis arm with ROS-free C++ command and permit contracts, ros2_control plugins over a HAL with two backends and six virtual CANopen drives on Linux vcan checked against the Lely and CANopenNode stacks. In simulation the arm has two judged coffee motions: it locks a portafilter, and it brews into a cup and serves it on a pick-up board. A café scene replays the portafilter lock from its recorded physics. No part runs on real hardware.",
          desc_ko: "UR5e 형상의 가상 6축 Arm을 위한 Simulation 기반 Robot System Runtime Project입니다. ROS 없는 C++ Command와 Permit 계약, ros2_control Plugin 아래 Backend 두 개를 둔 HAL, Lely와 CANopenNode Stack에 맞춰 검사한 Linux vcan 위 가상 CANopen Drive 6개를 다룹니다. Simulation에서 판정하는 Coffee 동작을 두 가지(Portafilter 잠그기, 컵에 추출해 전달하기) 만들었습니다. Café 장면은 Portafilter 잠그기를 기록한 Simulation 결과로 재생합니다. 실제 Hardware에서 도는 부분은 없습니다.",
          desc_ja: "UR5e形状の仮想6軸ArmをSimulationで動かすRobot System Runtime Projectです。ROSなしのC++ CommandとPermitの契約、ros2_control Pluginの下にBackendを2つ持つHAL、LelyとCANopenNodeのStackと照合したLinux vcan上の仮想CANopen Drive 6つを扱います。Simulationで判定するCoffee動作を2つ(PortafilterのLock、Cupへの抽出と提供)作りました。Caféの場面はPortafilterのLockを記録したSimulation結果で再生します。実Hardwareで動く部分はありません。",
          tags: ["Robotics", "ROS 2", "Simulation"],
          /* Each entry checked against the repository's dev branch (CMake C++20, the dev image and its CI workflow). */
          stacks: [["C++20", "cpp"], ["ROS 2 Jazzy", "ros"], ["ros2_control", "ros2control"], ["CANopen", "canopen"], ["SocketCAN", "socketcan"], ["MuJoCo", "mujoco"], ["Python", "python"], ["Docker", "docker"], ["GitHub Actions", "githubactions"]]
        }
      ]
    },

    writing: {
      /* 왼쪽 필터의 묶음. "무엇에 대한 글인가"(영역)와 "무엇을 다루는 글인가"(관점)는 고르는
         이유가 다르다 — 한 줄에 섞어 두면 열다섯 개를 매번 처음부터 읽게 된다. */
      tagGroups: {
        /* 프로젝트를 맨 위에 둔다 — 「어느 시스템 이야기인가」가 독자의 첫 질문이다.
           글 머리의 #태그 버튼이 여기로 걸러 들어온다. */
        /* Open source case studies moved to the Open Source section (user decision, 2026-12-08). */
        "Project": ["GPUaaS Platform Control Plane", "Product Retrieval Studio", "Driving Data Studio"],
        "Area": ["GPU", "Kubernetes", "LLM Serving", "AWS", "Backend", "IaaS", "Control Plane", "Data Platform"],
        "Perspective": ["Observability", "Reliability", "Performance", "Concurrency", "Verification",
                "Security", "Design", "Cost", "Operations"]
      },
      items: [
        /* archived 2026-11-23: product-retrieval-09-crop-before-search.ko
        {
          title: "Product Retrieval 09. Searching a whole room photo found one product in ten",
          url: "writing/product-retrieval-09-crop-before-search.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Searching the whole photo put 11.8% of each room's products in the top 10 on 205 IKEA room photos. Detecting objects, searching each crop and merging by rank raised that to 24.8% (+0.1295 with a 95% interval of +0.1116 to +0.1475). The settings were chosen after seeing aggregate numbers. This is therefore exploratory. Korean only.",
          desc_ko: "IKEA 방 사진 205장을 통째로 검색하면 상위 10개에 방에 있는 상품의 11.8%가 들어왔습니다. 검출기로 잘라 검색하고 순위로 합치자 24.8%였습니다. 설정을 결과를 본 뒤에 골라 탐색 결과로만 보고합니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-08-graded-labels.ko
        {
          title: "Product Retrieval 08. Graded relevance labels are not adopted for now",
          url: "writing/product-retrieval-08-graded-labels.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Industry datasets collect graded relevance but people disagree at the boundaries. Simulated corrections cannot produce a similar label and the preregistered target is same-product R@5 and so M1 keeps two levels. A 200-pair pilot and its pass criteria are fixed in advance. Korean only.",
          desc_ko: "업계는 판단을 여러 단계로 받지만 경계에서 의견이 갈립니다. 모의 교정은 유사를 만들 수 없고 사전등록 기준과도 맞지 않아 M1은 두 단계로 두었습니다. 200쌍 시험과 통과 기준을 먼저 정했습니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-07-noisy-corrections.ko
        {
          title: "Product Retrieval 07. R@5 fell from 0.857 to 0.299 when 20% of simulated corrections were wrong",
          url: "writing/product-retrieval-07-noisy-corrections.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Flipping 20% of simulated answers dropped one seed to R@5 0.2985 at 100 labels and the 3,000-label mean stayed below baseline. A 20% flip makes about 80% of positive labels fake by calculation because positives are rare. A deployment gate on R@5, positive-label rate and R@1 is designed but not built. Korean only.",
          desc_ko: "모의 교정의 20%를 뒤집자 Label 100개에서 R@5가 0.2985까지 떨어진 seed가 있었습니다. 정답이 드물어서 뒤집기 20%가 정답 Label에서는 계산상 80%의 오염이 됩니다. R@5, 정답 Label 비율, R@1을 확인하는 배포 Gate를 설계했고 아직 구현하지 않았습니다.",
          tags: ["Product Retrieval Studio", "Operations"]
        },
        */
        /* archived 2026-11-23: product-retrieval-06-learning-curve.ko
        {
          title: "Product Retrieval 06. 108 runs and the R@5 0.887 target was not reached",
          url: "writing/product-retrieval-06-learning-curve.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "All 108 preregistered runs completed. No seed reached validation R@5 0.887 within 3,000 labels and the one-time test check came in at +0.0096 over baseline and 0.0204 short of the success line. The small gain reproduced on both splits; the +0.03 target did not. Korean only.",
          desc_ko: "사전등록한 108개 조건을 모두 실행했습니다. 어느 seed도 Label 3,000개까지 목표 R@5 0.887에 도달하지 못했습니다. 한 번 연 시험셋에서도 기준선보다 0.0096 높아 성공 기준에 0.0204 모자랐습니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-05-reranker-features.ko
        {
          title: "Product Retrieval 05. A reranker stuck at R@5 0.858 even with 100,000 labels",
          url: "writing/product-retrieval-05-reranker-features.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Rerankers fed score features and image statistics stayed at R@5 0.858 even with 33 times the label budget because every feature came from the cosine similarity the search had already used. Feeding the vector components directly (v2) was the first model that improved as labels grew. Korean only.",
          desc_ko: "점수와 Image 통계를 넣은 재정렬 Model은 Label을 예산의 33배로 늘려도 R@5가 0.858에 머물렀습니다. 특징이 모두 검색이 이미 쓴 코사인 유사도에서 나왔기 때문입니다. Vector 성분을 직접 넣은 v2에서 처음으로 Label이 늘수록 R@5가 올랐습니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-04-event-labels.ko
        {
          title: "Product Retrieval 04. Candidates nobody clicked are not negative labels",
          url: "writing/product-retrieval-04-event-labels.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Only match and not-match become labels; skips and no-response do not. The last judgement within a session wins when judgements on the same candidate disagree and sessions vote with the winning share kept as a weight. Simulated corrections produced no conflicts. Korean only.",
          desc_ko: "\"맞다\"와 \"아니다\"만 Label이 됩니다. 건너뛰기와 무반응은 Label을 만들지 않습니다. 같은 후보에 판단이 엇갈리면 Session 안에서는 고친 판단을 쓰고 Session 사이에서는 다수결을 씁니다. 모의 교정에서는 충돌이 없었습니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        /* archived 2026-11-23: product-retrieval-03-preregistration.ko
        {
          title: "Product Retrieval 03. Fixing the order to collect 3,000 correction labels before running",
          url: "writing/product-retrieval-03-preregistration.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Before the experiment a contract fixed how candidates are picked for labels (alternating across three rank bands), nine measurement points from 100 to 3,000, and the target of validation R@5 0.887. Same seed, same labels and same answers. Korean only.",
          desc_ko: "실험 전에 계약으로 Label 고르는 방법, 측정 지점, 성공 기준을 고정했습니다. 후보는 순위 구간 세 층에서 번갈아 고릅니다. 목표는 검증셋 R@5 0.887입니다. 같은 seed면 같은 후보와 같은 답이 나옵니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-02-query-id-leak.ko
        {
          title: "Product Retrieval 02. The IDs of all 53,882 training queries contained the answer",
          url: "writing/product-retrieval-02-query-id-leak.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Every one of the 53,882 training query IDs carried its answer product ID. Any code could therefore read the answer by splitting a string. Found in a contract review before any experiment; the ID became a hash and the old format is now refused. Korean only.",
          desc_ko: "학습셋 질의 53,882개 전부의 ID에 정답 상품 ID가 그대로 들어 있었습니다. 문자열을 나누기만 하면 정답을 읽을 수 있었습니다. 실험 전 계약 검토에서 찾아 ID를 Hash로 바꿨습니다. 옛 형식이 다시 들어오면 실행을 거부하게 했습니다.",
          tags: ["Product Retrieval Studio"]
        },
        */
        /* archived 2026-11-23: product-retrieval-01-reorder-not-retrain.ko
        {
          title: "Product Retrieval 01. What should change if 98% of answers are already in the top 100",
          url: "writing/product-retrieval-01-reorder-not-retrain.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-09", dateLabel: "Oct 9, 2026",
          desc: "Changing the embedding model means re-embedding the whole gallery. On 3,243 validation products product-level R@100 was 98.1% and R@5 was 85.7%. I therefore fixed the embedding and decided to change only the order of candidates. The code is split into three layers to match. Korean only.",
          desc_ko: "Embedding Model을 바꾸면 Gallery 전체를 다시 Embedding해야 합니다. 검증셋 상품 3,243개에서 상품 단위 R@100은 98.1%이고 R@5는 85.7%였습니다. Embedding은 고정한 채 후보의 순서만 고치기로 했습니다. 그 결정에 맞춰 Code를 세 층으로 나눈 방식도 다룹니다.",
          tags: ["Product Retrieval Studio", "Design"]
        },
        */
        {
          title: "Input length pinned to measured tokens after character estimates proved wrong",
          title_ko: "문자 수 어림이 틀려 실측 Token으로 고정한 입력 길이",
          title_ja: "文字数による概算の誤差を受けて実測Token数で固定した入力長",
          url: "writing/gpu-input-length-in-characters.html",
          homeRank: 3,
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10", dateLabel: "Oct 2026",
          desc: "The CRD declares input length in tokens and the trace generator takes characters. The ceil(chars/4) estimate that joined them puts 50 tokens against a measured 68 at 200 characters and 10,000 against 7,695 at 40,000. The direction therefore flips and the characters-to-tokens curve is not monotone either. Measured inside the serving image 256 tokens is 1,174 characters and 8,192 is 42,579.",
          desc_ko: "CRD는 입력 길이를 Token으로 선언하고 Trace 생성기는 문자 수를 받습니다. 둘을 잇는 ceil(chars/4) 어림은 200자에서 50 Token을 추정했는데 실측이 68이고 40,000자에서 10,000을 추정했는데 실측이 7,695여서 방향이 뒤집혔고 문자에서 Token으로 가는 곡선은 단조도 아니었습니다. Serving Image 안에서 재서 256 Token을 1,174자로 8,192 Token을 42,579자로 고정했습니다.",
          desc_ja: "CRD は入力長をTokenで宣言します。Trace生成器は文字数を受け取ります。両者をつなぐ ceil(chars/4) の目安は 200 文字で 50 Tokenと見積もったのに実測は 68 で 40,000 文字で 10,000 と見積もったのに実測は 7,695 でした。方向が逆転します。文字からTokenへの曲線は単調でもありません。Serving Image の中で測って 256 Tokenを 1,174 文字に 8,192 Tokenを 42,579 文字に固定しました。",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Observability", "Kubernetes"]
        },
        /* archived 2026-11-23: autonomy-9-no-optimistic-approve.ko
        {
          title: "Why the Console Does Not Show \"Approved\" When You Click Approve",
          url: "writing/autonomy-9-no-optimistic-approve.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "The operator console changes a release badge only after the event arrives, borrows AWS console and CI/CD grammar, and keeps one name in three languages.",
          desc_ko: "승인을 눌러도 결과 Event가 오기 전에는 「승인됨」을 띄우지 않습니다. AWS Console과 CI/CD 도구의 화면 문법을 빌린 운영 Console 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        /* archived 2026-11-23: autonomy-8-borrowed-instruments.ko
        {
          title: "Three Outside Instruments Instead of Grading Ourselves",
          url: "writing/autonomy-8-borrowed-instruments.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "MLPerf Storage, Croissant and RefAV score three results; reading the MLPerf rules split M2 into a closed-division run and a separate format comparison.",
          desc_ko: "스스로 정한 숫자만 내놓지 않으려고 외부 계측기 셋을 붙였습니다. MLPerf Storage 규칙을 끝까지 읽고 M2를 Closed 실행과 별도 Format 비교로 나눈 과정도 적었습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Performance"]
        },
        */
        /* archived 2026-11-23: autonomy-7-counting-skipped-gates.ko
        {
          title: "Why Sensor Gates Count Evaluations and Skips",
          url: "writing/autonomy-7-counting-skipped-gates.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Six sensor-level checks, four counters per gate, and separating \"incomplete\" from \"skipped\" so a stopped check never looks green.",
          desc_ko: "「실패 0건」은 깨끗한 날과 검사가 멈춘 날에 똑같이 나옵니다. 평가 횟수와 건너뜀을 함께 세고 미완료를 따로 둔 Sensor 품질 Gate 설계입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Observability"]
        },
        */
        /* archived 2026-11-23: autonomy-6-how-far-equivalence-goes.ko
        {
          title: "How Far Can \"Batch and Streaming Agree\" Go?",
          url: "writing/autonomy-6-how-far-equivalence-goes.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Two README claims were retracted: sensor rates do not reorder events by themselves and equal final tables do not prove exactly-once.",
          desc_ko: "Sensor 주기가 순서를 뒤섞는다는 문장과 결과가 같으면 exactly-once라는 문장을 폐기하고 주장을 출고된 Table의 다중집합 비교로 좁혔습니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        /* archived 2026-11-23: autonomy-5-outbox-defaults.ko
        {
          title: "Four Defaults That Break a Transactional Outbox",
          url: "writing/autonomy-5-outbox-defaults.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "An adversarial review turned a ten-row failure table into thirty findings; four documented defaults in Kafka, Debezium and Postgres anchor them.",
          desc_ko: "실패 처리 표 10행을 공격받아 30줄이 돌아왔습니다. Kafka, Debezium, Postgres 기본값 넷이 만드는 실패와 그 결과로 바뀐 원칙 다섯입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-4-where-kafka-sits.ko
        {
          title: "Kafka Stays Out of the M1 Data Path Because Batch Is the Reference",
          url: "writing/autonomy-4-where-kafka-sits.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Kafka was placed seven times in a month; the M1 data path never used it and why that changed from \"static data\" to \"batch is the oracle\".",
          desc_ko: "Kafka의 자리는 한 달 사이 일곱 번 정해졌습니다. M1 Data 경로에는 한 번도 들어가지 않았고 그 이유가 정적 Data에서 비교 기준으로 바뀐 기록입니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        /* archived 2026-11-23: autonomy-3-snapshots-do-not-guard-blobs.ko
        {
          title: "Does an Iceberg Snapshot Protect the File Behind blob_uri?",
          url: "writing/autonomy-3-snapshots-do-not-guard-blobs.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "A snapshot guards table files and not the sensor files rows point to; content-addressed names, immutability and read-time checks fill the gap.",
          desc_ko: "Snapshot은 Iceberg가 관리하는 Table File만 지킵니다. 행이 가리키는 Sensor File을 지키려고 내용 기반 이름, 덮어쓰기 금지, 읽을 때 대조를 더했습니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-2-what-a-release-pins.ko
        {
          title: "What a Release Id Has to Pin to Return the Same Rows and Bytes",
          url: "writing/autonomy-2-what-a-release-pins.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Five things a dataset release pins, publishing across Iceberg and Postgres in one transaction, and fixing the pin when evaluation starts.",
          desc_ko: "Snapshot id, File Hash, 변환과 정책 Version, 검사 결과, 선택된 행을 함께 고정합니다. Iceberg와 Postgres에 걸친 공개를 한 Transaction으로 묶고 평가 시작에 Pin을 고정한 이유입니다.",
          tags: ["Driving Data Studio", "Data Platform", "Reliability"]
        },
        */
        /* archived 2026-11-23: autonomy-1-why-a-data-platform.ko
        {
          title: "Why a Solo Autonomous-Driving Project Became a Data Platform",
          url: "writing/autonomy-1-why-a-data-platform.ko.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-10-06", dateLabel: "Oct 6, 2026",
          desc: "Measuring the machine first, finding the AWS path, and narrowing twelve planned directories to one data platform with a release contract.",
          desc_ko: "Local GPU가 없다는 이유로 범위를 줄이려던 첫 판정이 틀렸습니다. 제약을 시간과 예산으로 다시 적고 Iceberg가 해 주는 일과 직접 만들 일을 가른 과정입니다.",
          tags: ["Driving Data Studio", "Data Platform"]
        },
        */
        {
          title: "A partially populated shared cache caused the project boxes to disappear",
          title_ko: "공유 Cache가 반만 채워져 사라진 Project Box",
          title_ja: "共有Cacheの一部しか埋まらずに消えたProject Box",
          url: "writing/cold-cache-hid-the-boxes.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-22", dateLabel: "Sep 22, 2026",
          desc: "A shared-cache refactor that made partial failures robust created a cold-start state where node was filled but instance was empty; the front end read that empty half as the source for project boxes and the REST fallback that should have saved it had been a self-assignment no-op for years.",
          desc_ja: "部分障害への耐性を高める共有CacheのRefactoringによってcold start時にnodeにはDataが入りinstanceは空になる状態が生じました。Frontendは空のinstanceをProject BoxのData Sourceとして参照していました。本来この状態に対処するはずのRESTへのFallback処理は何年も前から自己代入によるno-opになっていました。",
          desc_ko: "부분 실패에 강하게 만든 공유 Cache Refactor가 cold에서 node는 채우고 instance는 비운 반쪽 상태를 만들었습니다. Frontend가 그 빈 목록을 Project Box Source로 읽었습니다. 이 상태를 처리할 REST Fallback은 자기대입 no-op 때문에 동작하지 않았습니다. 결정론적 재현으로 단일 Source 수정을 검증했습니다.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Snapshot rotation stops when quota equals the retention count",
          title_ko: "Quota와 보관 개수가 같으면 멈추는 Snapshot Rotation",
          title_ja: "Quotaと保持数が等しいと停止するSnapshot Rotation",
          url: "writing/self-heal-is-not-a-fixed-number.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Rotation that creates before it deletes is refused at the create step and every run fails when a project's snapshot hard quota equals the retention count. A design review of the cause, how three clouds avoid it, five options and the order chosen. Not implemented yet.",
          desc_ja: "SnapshotのHard Quotaが保持数と等しいと新しいものを作ってから古いものを消すRotationが作成の段階で止まって毎回失敗します。原因、Cloud 3社の方式、5つの設計案と選んだ順序をまとめた設計Reviewです。まだ実装していません。",
          desc_ko: "Snapshot Hard Quota가 보관 개수와 같으면 새것을 만든 뒤 옛것을 지우는 회전이 생성 단계에서 막혀 매 실행이 실패합니다. 원인, Cloud 3사의 방식, 설계안 다섯 가지, 고른 순서를 정리한 설계 검토입니다. 아직 구현하지 않았습니다.",
          tags: ["IaaS", "Backend", "Reliability", "Design"]
        },
        {
          title: "Instance HA 8. Recovery remains incomplete even after successful evacuation",
          title_ko: "Instance HA 8. Evacuate에 성공해도 끝나지 않는 복구",
          title_ja: "Instance HA 8. Evacuateに成功しても完了しない復旧",
          url: "writing/what-recovery-leaves-behind.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 8 of the Instance HA design series. A successful move makes recovery look finished. An allocation stays where the instance left. The failed node's compute service is still off. A shared state file was likely overwritten and the agent may not come back. A leftover allocation can make the next recovery fail.",
          desc_ko: "Instance HA 설계 8편. 옮기는 데 성공하면 끝난 것처럼 보이지만 떠난 자리에 자원 할당이 남고 장애 Node의 Compute Service는 꺼진 채이며 공유된 상태 File은 덮어써진 것으로 추정되고 Agent가 돌아오지 않기도 합니다. 남은 할당을 정리하지 않으면 다음 복구가 실패할 수 있습니다.",
          desc_ja: "Instance HA 設計の第8編。移すのに成功すると終わったように見えます。しかし去った場所には資源の割り当てが残ります。障害Nodeの Compute Serviceは切れたままです。共有された状態Fileは上書きされたと推定されます。Agent が戻らないこともあります。残った割り当てを片付けないと次の復旧が失敗することがあります。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Instance HA 7. Matching evacuation hosts against the flavor and provider tree",
          title_ko: "Instance HA 7. flavor와 공급자 Tree로 맞춰 보는 Evacuate 대상 Host",
          title_ja: "Instance HA 7. flavorとProvider Treeを照合して選定するEvacuate先のHost",
          url: "writing/recovery-host-must-have-the-device.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-21", dateLabel: "Sep 21, 2026",
          desc: "Part 7 of the Instance HA design series. Recovery evacuation names its target host outright and so no scheduler picks a suitable one. Required resources and traits are read from the flavor and matched against what each host actually holds across its provider tree. Two quiet defects in that logic are written up with what each one did.",
          desc_ko: "Instance HA 설계 7편. 복구의 evacuate는 Target Host를 강제로 지정해 Scheduler가 끼어들지 않습니다. flavor에서 요구 자원과 필수 특성을 읽고 Host가 공급자 Tree에 실제로 가진 것과 맞춰 봅니다. 그 Logic에서 조용히 틀린 두 곳도 증상과 함께 적었습니다.",
          desc_ja: "Instance HA 設計の第7編。復旧の evacuate は対象Hostを強制で指定するためSchedulerが入りません。flavor から要求資源と必須の特性を読みHostが提供者Treeに実際に持つものと突き合わせます。その処理で静かに間違えた二箇所も症状とともに書きました。",
          tags: ["IaaS", "Backend", "Reliability", "GPU", "Control Plane"]
        },
        {
          title: "The quota owner's wait fell from 23s to 3s when the borrower exited on SIGTERM",
          title_ko: "빌려 쓴 Job이 SIGTERM에 끝나자 23초에서 3초로 줄어든 빌려준 쪽의 대기",
          title_ja: "借り手のJobがSIGTERMで終了して23秒から3秒に縮んだ貸し手の待ち時間",
          url: "writing/twenty-three-runs-one-condition.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A harness built to compare a workload that honours the termination signal with one that ignores it had 23 recorded runs and all were in the no-preemption condition. After exercising the refusal paths of its gates I ran each of the three conditions 5 times on a kind cluster with a fake device plugin. Mean owner wait was 23.40s without preemption, 2.79s with an honouring borrower and 19.42s with an ignoring one.",
          desc_ko: "종료 신호를 받고 끝나는 작업과 무시하는 작업을 비교하려고 만든 실험 Harness인데 기록된 실행 23건이 전부 선점 없는 조건이었습니다. Gate의 거부 경로를 실제로 실행한 뒤 가짜 장치 Plugin을 쓰는 kind Cluster에서 세 조건을 각각 5회씩 실행했습니다. 빌려준 쪽의 평균 대기는 선점이 없을 때 23.40초였습니다. 빌려 쓴 작업이 종료 신호를 받고 끝나면 2.79초로 줄었고 무시하면 19.42초였습니다.",
          desc_ja: "終了信号で止まる作業と無視する作業を比べるために作った実験 Harness なのに記録された実行23件はすべてPreemptionのない条件でした。Gate の拒否経路を実際に実行したあと偽のDevice Pluginを使う kind Clusterで三つの条件を五回ずつ実行しました。貸し手の平均待ちはPreemptionなしで23.40秒でした。借り手が終了信号で止まれば2.79秒で無視すれば19.42秒でした。",
          tags: ["GPUaaS Platform Control Plane", "Observability", "Reliability"]
        },
        {
          title: "A GPU experiment harness that rejected all non-preview runs because 4 validity gates were missing",
          title_ko: "모든 실행을 거절한 GPU 실험 Harness의 Gate 4개",
          title_ja: "有効性Gate 4つの欠落によってPreview以外のすべての実行を拒否したGPU実験Harness",
          url: "writing/refusal-paths-exercised-for-real.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "An experiment harness refused every non-preview run because four validity gates were missing. I diagnosed the gaps and wrote the briefs. An implementer subagent wrote the code for four gates and a termination canary. A reviewer subagent tested each claim and applied the mutations itself. The same trace on a kind cluster showed the first row's reconstructed latency falling from 4.846s with the old collector to 0.524s with the new one.",
          desc_ko: "실험 Harness는 유효성 Gate 4개가 빠져 있어 Preview가 아닌 모든 실행을 거절했습니다. 저는 어떤 검사가 누락되었는지 파악하고 작업 지시서를 작성했습니다. 구현 Subagent가 유효성 Gate 4개와 종료 Canary의 Code를 작성했습니다. Review Subagent가 각 주장을 검증하고 Mutation도 직접 적용했습니다. kind Cluster의 같은 Trace에서 첫 번째 행의 재구성된 지연 시간은 기존 Collector의 4.846s에서 새 Collector의 0.524s로 감소했습니다.",
          desc_ja: "実験 Harness は 4 つの妥当性 Gate が未実装だったためPreview以外のすべての実行を拒否していました。私がどの検査が不足していたかを特定して指示書を書きました。実装担当のSubagentが 4 つの Gate と終了 Canary のCodeを書きました。Review担当のSubagentが各主張を自ら検証し Mutation も自ら適用しました。kind Clusterの同じTraceで 1 行目の遅延を再構成したところ旧 Collector では 4.846s だった値が新 Collector では 0.524s になりました。",
          tags: ["GPUaaS Platform Control Plane", "Observability", "Reliability"]
        },
        {
          title: "Instance HA 6. Recovery time estimated at about 100 to 160 seconds and criteria for each service",
          title_ko: "Instance HA 6. 약 100~160초로 산정한 복구 시간과 Service별 기준",
          title_ja: "Instance HA 6. 約100〜160秒と見積もった復旧時間とService別の基準",
          url: "writing/instance-ha-6-100-seconds-is-a-service-decision.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Final part of the Instance HA design series. Recovery time broken into detection, fencing, and evacuation for roughly 100 to 160 seconds and then split across stateless, database backed, and NFV services. This is an estimate and not a measurement and the design marks it as needing team agreement. The shortened option is written down with its cost.",
          desc_ko: "Instance HA 설계 마지막 편. 복구 시간을 감지와 Fencing과 Evacuate 세 단계로 나눠 약 100~160초로 산정하고 Stateless와 DB와 NFV로 허용 기준을 갈랐습니다. 실측이 아니라 산정치이며 Team 합의가 필요한 값입니다. 단축안은 대가와 함께 적었습니다.",
          desc_ja: "Instance HA 設計の最終編。復旧時間を検知と Fencing と Evacuate の三段階に分けて約100〜160秒と試算して Stateless と DB と NFV で許容基準を分けました。実測ではなく試算値でTeamの合意が要る値です。短縮案は代償と一緒に書きました。",
          tags: ["IaaS", "Backend", "Reliability", "Operations"]
        },
        {
          title: "Instance HA 5. The fencing gap that quorum cannot fill",
          title_ko: "Instance HA 5. Quorum으로는 채울 수 없는 Fencing 칸",
          title_ja: "Instance HA 5. Quorumでは補えないFencingの欠落",
          url: "writing/instance-ha-5-quorum-does-not-cut-power.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 5 of the Instance HA design series. Three architectures compared on one yardstick. The original table lined them up under a single row called consensus mechanism that hid the real difference; once split into four layers only the bottom one is empty. Galera has its own quorum and so what a DB lock fails to prevent is not split brain but a double attachment.",
          desc_ko: "Instance HA 설계 5편. 세 Architecture를 같은 기준으로 비교했습니다. 「합의 방식」 한 줄이 차이를 가리고 있어 Membership과 Quorum 판정과 실행 Lock과 Fencing 네 층으로 갈랐더니 비어 있는 칸은 맨 아래 하나뿐이었습니다. Galera에도 자체 Quorum이 있으므로 DB Lock이 못 막는 것은 Split-Brain이 아니라 이중 접속입니다.",
          desc_ja: "Instance HA 設計の第5編。三つのArchitectureを同じ物差しで比べました。「合意方式」という一行が違いを隠していたため Membership と Quorum 判定と実行 Lock と Fencing の四層に分けたところ空いている枠は一番下の一つだけでした。Galera にも自前の Quorum があるので DB Lock が防げないのは Split-Brain ではなく二重接続です。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Instance HA 4. An implementation that stops processes without verifying power-off",
          title_ko: "Instance HA 4. 전원 확인 없이 Process만 끄는 현재 구현",
          title_ja: "Instance HA 4. 電源遮断を確認せずにProcessだけを停止する現行実装",
          url: "writing/instance-ha-4-no-fencing-no-recovery.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 4 of the Instance HA design series. The design required cutting power and confirming it went down before moving anything. The shipped build has no such confirmation and in its place a node that decides it has failed kills the VM processes running on itself with an exempt list for anything being moved.",
          desc_ko: "Instance HA 설계 4편. 설계는 전원을 내리고 내려갔는지 확인한 뒤에만 옮기라고 요구했습니다. 그런데 현재 구현에는 그 확인이 없고 대신 Node가 스스로 장애를 확정하면 자기 위의 VM Process를 종료합니다. 이주 중인 VM은 종료 제외 목록으로 따로 둡니다.",
          desc_ja: "Instance HA 設計の第4編。設計は電源を落として落ちたと確認できてから移すよう求めました。ところが現在の実装にはその確認がなくて代わりにNodeが自分で障害を確定すると自分の上の VM Processを終了します。移動中の VM は除外Listで別に扱います。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Instance HA 2. Defining the scope of trust for each signal instead of detection accuracy",
          title_ko: "Instance HA 2. 감지 정확도 대신 신호마다 정한 신뢰 범위",
          title_ja: "Instance HA 2. 検知精度よりも各Signalの信頼できる範囲を重視した設計",
          url: "writing/instance-ha-2-what-each-signal-can-say.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 2 of the Instance HA design series. No amount of extra precision makes the observation trustworthy when the observer is isolated. So instead of sharpening detection we decided what each signal can actually see and put the Agent HeartBeat highest and the EXT Probe lowest. Each of the six EXT Probe parameters carries the reason for the value it holds. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 2편. 관측자가 고립되면 정확도를 아무리 올려도 그 관측을 믿을 수 없습니다. 그래서 감지를 정교하게 만드는 대신 신호마다 볼 수 있는 범위를 정했고 Agent HeartBeat를 Highest로 EXT Probe를 Low로 두었습니다. EXT Probe Parameter 여섯 개에는 각각 무엇을 구별하려는 값인지 근거를 붙였습니다.",
          desc_ja: "Instance HA 設計の第2編。観測者が孤立していれば精度をいくら上げてもその観測を信じられません。そこで検知を精緻にする代わりに信号ごとに見えている範囲を決めて Agent HeartBeat を Highest に EXT Probe を Low に置きました。EXT Probe のParameter六つにはそれぞれ何を区別するための値かという根拠を付けました。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        /* unlisted 2026-11-23: two-lines-that-asked-nothing
        {
          title: "The AWS Teardown Report's [No Remnants] Was Not [Empty] but [Not Queried]",
          url: "writing/two-lines-that-asked-nothing.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-09-18", dateLabel: "Sep 18, 2026",
          desc: "A nightly AWS Teardown always reported [No Remnants] as success. But some of that output was an empty value that AWS was never even queried for because the VPC was already gone — [Not Queried] and not [Empty].",
          desc_ko: "밤마다 도는 AWS Teardown이 늘 [잔여 없음]으로 성공했습니다. 그러나 출력 일부는 VPC가 이미 없어 AWS에 조회조차 하지 않은 빈 값이었습니다 — [Empty]가 아니라 [Not Queried]이었습니다.",
          desc_ja: "毎晩走る AWS Teardown はいつも [残存なし] で成功していました。しかし出力の一部は VPC がすでに無いため AWS に照会すらしていない空値でした — [Empty] ではなく [Not Queried] でした。",
          tags: ["GPUaaS Platform Control Plane", "Operations", "Cost", "Kubernetes"]
        },
        */
        {
          title: "Instance HA 1. A leader that judged a healthy node failed after the controllers lost contact",
          title_ko: "Instance HA 1. Controller끼리 끊기자 정상 Node를 장애로 본 Leader",
          title_ja: "Instance HA 1. Controller間の通信断によって正常なNodeを障害と判定したLeader",
          url: "writing/the-hard-part-of-ha-was-not-recovery.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-19", dateLabel: "Sep 19, 2026",
          desc: "Part 1 of the Instance HA design series. An L2/L3 switch failure cut the controllers from each other rather than the compute nodes and in that state a leader controller judged a live Compute dead and fired Nova Evacuate at scale. This part covers how four network strands ended up in different states and how an observer's isolation was read as the target's failure. Also in Korean and Japanese.",
          desc_ko: "Instance HA 설계 1편. L2/L3 Switch가 죽었는데 끊긴 것은 Compute가 아니라 Controller끼리의 통신이었고 그 상태에서 Leader Controller가 살아 있는 Compute를 죽었다고 판정해 Nova Evacuate가 대량 실행됐습니다. Network 네 갈래가 서로 다른 상태가 되는 구조와 관측자의 고립을 대상의 장애로 읽은 경로를 정리했습니다.",
          desc_ja: "Instance HA 設計の第1編。L2/L3 Switchが死んだとき切れたのは Compute ではなく Controller 同士の通信でした。その状態で Leader Controller が生きている Compute を死んだと判定して Nova Evacuate が大量に実行されました。四本のNetworkが別々の状態になる構造と観測者の孤立を対象の障害として読んだ経路をまとめました。",
          tags: ["IaaS", "Backend", "Reliability", "Operations", "Control Plane"]
        },
        {
          title: "Snapshot time of a 40GiB volume that followed the real data size",
          title_ko: "실Data 크기를 따라간 40GiB Volume의 Snapshot 시간",
          title_ja: "実DataのSizeに沿って伸びた40GiBのVolumeのSnapshot時間",
          url: "writing/the-40-gib-that-did-not-move.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-18", dateLabel: "Sep 18, 2026",
          desc: "A snapshot was said to take three hours so I wrote the cause down first — then measured two real snapshots and watched the 40 GiB model fall apart: the bytes tracked the real ~1.8 GiB and it finished in minutes. I filled a disk on purpose instead of guessing why 'three hours' was real and timed snapshots at 1.8, 5.7, and 11 GiB — 11 GiB alone took 30 minutes. Also in Korean and Japanese.",
          desc_ko: "느린 Snapshot의 원인을 문서로 먼저 적었다가 실제 Snapshot 두 건을 재보며 40 GiB Model을 지웠습니다. Byte는 실제 Data(약 1.8 GiB)를 따라갔고 실행은 몇 분에 끝났습니다. '세 시간'을 추측으로 메우는 대신 Disk를 직접 채워 1.8, 5.7, 11 GiB에서 Snapshot을 쟀고 11 GiB만으로 30분이 걸렸습니다. 영어와 일본어로도 볼 수 있습니다.",
          desc_ja: "遅いSnapshotの原因を先に書きましたが実際のSnapshot 2件を測って 40 GiB Modelを消しました。Byteは実Data（約 1.8 GiB）に沿い実行は数分で終わりました。「3時間」を推測で埋める代わりにDiskを直接埋めて 1.8、5.7、11 GiB でSnapshotを測って 11 GiB だけで 30 分かかりました。韓国語と英語でも読めます。",
          tags: ["IaaS", "Backend", "Performance", "Reliability"]
        },
        {
          title: "A snapshot scheduler with no run history mistook a quota shortfall for an outage",
          title_ko: "실행 이력이 없어 할당량 부족을 장애로 오인한 Snapshot Scheduler",
          title_ja: "実行履歴がなくQuota不足を障害と誤認したSnapshot Scheduler",
          url: "writing/snapshot-scheduler-observability.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "A Korean series overview about designing and implementing run history after quota failures looked like scheduler defects and then extending OpenStack4j to identify root volumes correctly.",
          desc_ja: "Quota不足がSchedulerの障害と誤認されたことをきっかけに実行履歴を設計および実装してRoot Volumeを正確に識別するためにOpenStack4jを拡張した過程を紹介する韓国語記事Seriesの概要です。",
          desc_ko: "Snapshot 생성 여부를 확인할 수 없어 할당량 부족도 Scheduler 장애로 오인됐습니다. 실행 이력을 직접 설계하고 구현해 동작을 추적하고 고객 신뢰를 높인 과정과 OpenStack4j 확장까지 정리했습니다.",
          tags: ["IaaS", "Backend", "Observability", "Operations"]
        },
        {
          title: "Identifying the root volume with Nova's root_device_name",
          title_ko: "Nova root_device_name으로 가려낸 Root Volume",
          title_ja: "Novaのroot_device_nameによるRoot Volumeの識別",
          url: "writing/snapshot-root-volume-identity.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The third article in a Korean series on Snapshot Scheduler run history follows root-volume identity through Nova microversions and an SDK's ThreadLocal session context.",
          desc_ja: "Snapshot Schedulerの実行履歴に関する韓国語連載の第3回ではNovaのMicroversionとSDKのThreadLocal Session Contextを通じてRoot Volumeの識別方法を検証します。",
          desc_ko: "실행 이력 설계 상세 3편. OpenStack4j에 Nova root_device_name을 직접 확장하고 microversion과 ThreadLocal session 경계까지 바로잡아 Root 오분류를 해결했습니다.",
          tags: ["IaaS", "Backend", "Reliability"]
        },
        {
          title: "Removing foreign keys so run history survives schedule deletion",
          title_ko: "Schedule을 지워도 남도록 FK를 걷어낸 실행 이력",
          title_ja: "Scheduleを削除しても実行履歴が残るように外したFK",
          url: "writing/snapshot-history-outlives-schedule.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "The second article in a Korean series separates mutable schedule state from execution evidence with an append-only row, a frozen JSON snapshot, and ownership fallback after deletion.",
          desc_ja: "韓国語の連載の第2回では追記専用のRecord、実行時に固定したJSON Snapshot、削除後の所有権の補完によって変更可能なScheduleの状態と実行の証跡を分離します。",
          desc_ko: "실행 이력 설계 상세 2편. 삭제되는 현재 상태와 보존할 실행 증거를 분리하기 위해 FK와 세 삭제 경로를 걷어내고 실행 시점 설정을 JSON으로 남겼습니다.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "A model for run results that captures both 2/2 completion and partial success",
          title_ko: "2/2 완료와 부분 성공을 함께 담는 실행 결과 Model",
          title_ja: "2/2の完了と部分成功をともに表現する実行結果Model",
          url: "writing/snapshot-history-result-model.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-16", dateLabel: "Sep 16, 2026",
          desc: "Part of the Snapshot execution history series. It models snapshot creation counts separately from retention and local-save outcomes so that 2/2 and PARTIAL can both be true without contradiction.",
          desc_ja: "Snapshot実行履歴Seriesの1編です。Snapshotの作成数と保持数を維持するための削除処理およびLocal保存の結果を分けてModel化して2/2とPARTIALが矛盾せずに成立する設計を説明します。",
          desc_ko: "실행 이력 설계 상세 1편. Snapshot 생성 Count와 보관 정리 및 Local 저장 결과를 분리해 2/2와 일부 작업 실패가 모순 없이 함께 참이 되게 했습니다.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "[Log out on failed validation] rejected because it may evict active users first",
          title_ko: "활성 사용자를 먼저 내보낼 수 있어 기각한 [검증 실패 시 Logout]",
          title_ja: "ActiveなUserを先に締め出すおそれがあり却下した[検証失敗時にLogout]",
          url: "writing/validation-failed-is-not-invalid.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09-13", dateLabel: "Sep 13, 2026",
          desc: "Users were sent back to an upstream identity portal with no message after it pushed a session-expired notice while returning 500. A proposed rule to log out after failed validation was rejected because browser-driven polling may evict active users first. Every forced exit caused by the portal now waits for a confirmation.",
          desc_ko: "상위 인증 Portal이 500을 내던 시각에 Session 만료 통보를 보냈고 사용자가 안내 없이 Portal로 되돌아갔습니다. 검증 실패 시 Logout하자는 제안은 Browser가 돌리는 Polling 때문에 활성 사용자를 먼저 내보낼 수 있어 기각했습니다. Portal에 의한 모든 강제 이탈은 이제 확인 뒤에만 화면을 이동합니다.",
          desc_ja: "上位の認証Portalが 500 を返していた時刻にSession満了通知を送りUserが案内なしにPortalへ戻されました。検証失敗時にLogoutする案はBrowserが回すPollingのためにActiveなUserを先に締め出すおそれがあり却下しました。Portalによる強制退出はすべて確認のあとにだけ画面を遷移します。",
          tags: ["IaaS", "Backend", "Reliability"]
        },
        {
          title: "Run history omitted executions stopped by a deleted target",
          title_ko: "대상이 삭제되어 멈춘 실행이 이력에서 빠지던 문제",
          title_ja: "対象の削除によって中断された実行が履歴に残らなかった問題",
          url: "writing/the-history-tab-that-had-a-hole.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "대상이 사라져 중단된 실행까지 기록해야 미실행과 실패를 구분할 수 있었습니다. 모든 종료 경로가 한 줄의 증거를 남기게 만든 과정입니다.",
          desc_ja: "Snapshot Schedulerの実行履歴を画面に付けたのに対象が消えて停止した実行は履歴が一行も残りませんでした。照会の失敗を対象無しと読み一時的な障害が永久停止になっていました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A run history was attached to the scheduler and a run stopped by a deleted target left no row at all. A failed lookup was read as absent and so turned a transient error into a permanent stop. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Snapshot schedules that remained STARTED on screen even after failure",
          title_ko: "실패해도 화면에 STARTED로 남던 Snapshot Schedule",
          title_ja: "失敗しても画面上ではSTARTEDのままだったSnapshot Schedule",
          url: "writing/a-schedule-that-failed-in-silence.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "할당량 부족으로 Snapshot 생성이 거절됐지만 실패가 화면에 전달되지 않아 Scheduler 장애로 오인됐습니다. 실패 경로와 이전 Backup을 먼저 지우던 보관 순서를 바로잡았습니다.",
          desc_ja: "ProjectのSnapshot Quotaが満杯だとSchedulerが毎回失敗するのに画面は STARTED でした。FAILED という状態値はすでにありました。それを書くCodeがありませんでした。そしてその瞬間にCodeは前のBackupを先に消していました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A full snapshot quota made every run fail while the screen stayed healthy. The FAILED state already existed and nothing wrote it and the code was deleting the previous backup first. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Reliability", "Control Plane"]
        },
        {
          title: "A benchmark harness that could not reuse connections because it left 429 response bodies unread",
          title_ko: "429 Body를 읽지 않아 끊긴 Benchmark Connection 재사용",
          title_ja: "429応答のBodyを読み取らずConnectionを再利用できなかったBenchmark Harness",
          url: "writing/every-rejection-opened-a-new-connection.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "pooled Mode인 Go Benchmark Harness가 요청마다 새 Connection을 열고 있었습니다. 429 Response의 Body를 읽지 않고 닫아 Connection이 Pool로 돌아가지 못했기 때문입니다. Pool 효과의 근거였던 431→6은 거부가 0건인 Trace에서 잰 값이었습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          desc_ja: "pooled Modeの Go Benchmark Harness が要求ごとに新しい Connection を開いていました。429 Response の Body を読まずに閉じたため Connection が Pool へ戻らなかったからです。Pool の効果を示した 431 → 6 は拒否が 0 件の Trace で測った数字でした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The Go Benchmark Harness ran in pooled mode yet opened a new Connection for every request. It closed each 429 Response without reading the Body and so the Connection never returned to the Pool. The 431 → 6 figure that showed the Pool working had been measured on a Trace with zero rejections. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Performance"]
        },
        {
          title: "Why Did an Operator That Passed Every Test Crash on EKS?",
          title_ko: "모든 Test를 통과한 Operator가 EKS에서 왜 비정상 종료되었을까?",
          title_ja: "すべてのTestに通った Operator はなぜ EKS で落ちたのか",
          url: "writing/the-dependency-only-the-tests-installed.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "Kueue CRD를 Test 환경 셋은 각자 설치했고 GitOps 배포 경로만 설치하지 않았습니다. 그래서 Operator의 시작 실패 분기는 Test에서 한 번도 실행되지 않았습니다. 손으로 CRD를 넣어 원인은 확인했고 GitOps로 고친 경로는 확인하지 않았습니다. 한국어와 일본어로도 읽을 수 있습니다.",
          desc_ja: "Kueue CRD をTest環境の3つはそれぞれ入れていて GitOps のDeploy経路だけが入れていませんでした。そのため Operator の起動失敗の分岐はTestで一度も実行されませんでした。CRD を手で入れて原因は確かめましたが GitOps で直した経路は確かめていません。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Three test environments each installed the Kueue CRDs and the GitOps deployment path was the only one that did not, so the operator's start-up failure branch never ran in a test. Installing the CRDs by hand confirmed the cause. The GitOps fix was not confirmed. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "Reliability"]
        },
        {
          title: "Meeting the TTFT target up to 2.31 req/s on a shared GPU by separating engines with time-slicing",
          title_ko: "Time-slicing GPU 공유의 TTFT 한계 2.31req/s",
          title_ja: "Time-slicingでEngineを分離して2.31req/sまでTTFT目標を達成したGPU共有構成",
          url: "writing/the-ladder-that-could-not-be-climbed.html",
          homeRank: 2,
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "A10G 1장을 공유하는 2개 Tenant의 실험입니다. 고정 Workload로는 처리 용량을 확인할 수 없었으며 첫 번째 사다리는 이미 목표를 충족하지 못한 요청률에서 시작했습니다. 두 번째 사다리에서는 Time-slicing을 적용한 분리 구성이 1.16req/s와 2.31req/s에서 목표를 충족한다는 결과를 얻었습니다. 2026-10-02에 3개 실험군을 더 긴 Prompt로 별도 재실험한 결과 분리 구성이 공유 Engine보다 높았습니다.",
          desc_ja: "1枚の A10G を共有する2つの Tenant。固定 Workload では処理容量を特定できず最初の梯子はすでに目標未達だったRequest Rateから開始していました。2番目の梯子では Time-slicing による分離構成が1.16req/sと2.31req/sで目標を満たすことを確認しました。2026-10-02には3つの比較条件をより長い Prompt で別途再実験し分離構成が共有 Engine より高くなりました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Two tenants on one A10G. A fixed workload could not establish capacity and my first ladder started at a rate that had already failed. The second ladder found the time-sliced split meeting the target at 1.16 and 2.31req/s. A separate rerun of the pilot arms on 2026-10-02 at a longer prompt put the split above the shared engine.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Performance"]
        },
        {
          title: "4 ways to bypass the GPU quota guard found using kubectl",
          title_ko: "kubectl로 직접 찾은 GPU Quota Guard 우회 경로 4개",
          title_ja: "kubectlで直接発見したGPU Quota Guardの4つの回避経路",
          url: "writing/every-guarantee-ends-at-a-writable-field.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "kubectl로 직접 공격해 찾은 GPU Quota Guard 우회 4건입니다. 위조된 ownerReferences, Controller를 거쳐 닿는 예외, 선점되는 Pod가 정하는 Grace Period, 모든 Pod가 거부되는 Job의 Quota 예약을 다룹니다.",
          desc_ja: "kubectl で攻撃して見つけた GPU Quota Guardの回避 4 件です。偽造した ownerReferences、Controller を経由して届く例外、Preemptされる Pod が決める Grace Period、すべての Pod が拒否される Job の Quota 予約を扱います。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four bypasses of my GPU quota guard found by attacking it with kubectl. Forged ownerReferences, an exemption reachable through controllers, a grace period the preempted Pod sets and a quota reservation for Pods that are always refused. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "Security", "GPU"]
        },
        /* unlisted 2026-11-23: the-only-control-that-caught-something
        {
          title: "Which Control Caught a Cost Error in My AWS GPU Lab?",
          url: "writing/the-only-control-that-caught-something.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "개인 AWS GPU Lab 계정의 비용 통제 기록. 손으로 만든 예산 Alarm 하나가 제 추정에서 통째로 빠져 있던 항목을 찾아냈고 Terraform이 그 Alarm을 조용히 지울 뻔했습니다.",
          desc_ja: "個人の GPU Lab AccountにおけるCostとAccount運用の記録。手で作った予算Alert 1 つが私の見積りから丸ごと抜けていた項目を見つけた。そして Terraform がそのAlertを静かに消すところだった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Several layers of cost control on a GPU lab account. The one that caught an error in the cost itself was a hand-made budget alert Terraform nearly deleted. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Cost", "Operations"]
        },
        */
        /* unlisted 2026-11-23: it-deleted-the-tenant
        {
          title: "Why Did the Admission Control Report Miss 1,788 Rejected Requests?",
          url: "writing/it-deleted-the-tenant.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "단일 GPU 4-arm 실험에서 p99를 지켰다던 Admission Control Arm이 실은 요청 1,788건을 413으로 버렸습니다. Report가 429만 집계하고 413을 빼서 유료 실험 네 번 내내 드러나지 않았습니다.",
          desc_ja: "GPU 1 枚の 4-arm 実験で p99 を守ったとされた Admission Control Arm が実際には要求 1,788 件を 413 で捨てていました。Report が 429 だけを集計して 413 を除いたため有料の実験 4 回のあいだ表に出ませんでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "On a single-GPU four-arm experiment the Admission Control Arm that supposedly protected p99 had in fact dropped 1,788 requests with 413. The Report counted only 429 and left 413 out and so it stayed hidden across four paid experiments. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Observability", "Kubernetes"]
        },
        */
        {
          title: "False premises in a migration document found by breaking old versions on purpose",
          title_ko: "이관 문서의 잘못된 전제",
          title_ja: "旧Versionを実際に動かして障害を起こすことで発見した移行文書の誤った前提",
          url: "writing/three-documents-on-a-false-premise.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "2,255 Commit을 건너뛰는 Version 이관. 문서 추론으로는 어디서 깨질지 알 수 없어 격리 환경에 옛 Version을 세우고 한 번 깨뜨려 봤습니다. 그러자 제 앞선 문서 세 편의 전제가 틀렸다는 게 나왔습니다.",
          desc_ja: "2,255 Commitを飛び越えるVersion移行。文書からの推論ではどこで壊れるか分からないので隔離環境に旧Versionを立てて一度壊してみた。すると私が先に書いた文書 3 本の前提が誤りだと分かった。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A migration across 2,255 commits. Reasoning from documents could not say where it breaks and so the old version went up in an isolated container and broke once. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Operations"]
        },
        {
          title: "Instance HA 3. Two-phase failure verdict that fences in one of eight scenarios",
          title_ko: "Instance HA 3. 장애 Scenario 8개 중 1개만 Fencing하는 2단계 판정",
          title_ja: "Instance HA 3. 8つの障害Scenarioのうち1つだけをFencingの対象とする2段階判定",
          url: "writing/seven-of-eight-should-not-recover.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Instance HA 설계 3편. 「정말 장애인가」와 「지금 실행해도 되는가」가 한 판정에 섞여 있어 Storage 장애가 Compute 장애로 읽혔습니다. 두 질문을 Phase 1과 Phase 2로 가르고 판정 순서를 Pseudocode로 고정했습니다. 같은 기준으로 Scenario 여덟 개를 판정하니 Fencing 1건에 Hold 7건이었습니다.",
          desc_ja: "Instance HA 設計の第3編。「本当に障害か」と「今実行してよいか」が一つの判定に混ざって Storage の障害が Compute の障害として読まれていました。二つを Phase 1 と Phase 2 に分けて判定順序を擬似Codeで固定しました。同じ基準で八つのScenarioを判定すると Fencing 1 件と Hold 7 件でした。",
          date: "2026-09-20", dateLabel: "Sep 20, 2026",
          desc: "Part 3 of the Instance HA design series. Asking whether a node failed and whether recovery may run were combined into one verdict that let a storage fault read as a compute fault. Splitting them into Phase 1 and Phase 2 and pinning the order in pseudocode left one fencing and seven holds across eight scenarios. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Reliability", "Control Plane"]
        },
        /* unlisted 2026-11-23: four-fixes-that-were-not-there
        {
          title: "Why Were 4 GPU Guard Fixes I Reported Missing From the Commits?",
          url: "writing/four-fixes-that-were-not-there.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "처음으로 돈을 내고 GPU를 빌리기 직전에 완료로 보고한 Guard 4건이 Code에서는 그 모습이 아니었습니다. 셋은 과금이 계속되는 것을 막는 장치입니다. 저장소에 물어보니 넷 다 제 Commit에서 처음 들어왔는데 git은 잃어버린 편집과 하지 않은 편집을 가르지 못합니다. 나머지를 세는 Script를 짰더니 이번엔 판정식이 틀렸습니다.",
          desc_ja: "はじめてお金を払って GPU を借りる直前に完了と報告したGuard 4 件がCodeではその姿ではありませんでした。3 つは課金が続くのを止める装置です。Repositoryに聞くと 4 つとも私のCommitではじめて入っていましたが git は失った編集と書かなかった編集を分けられません。残りを数えるScriptを書いたら今度は判定式が誤っていました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four guards I had reported complete did not look that way in the code right before I rented a GPU with real money for the first time. Three of them stop billing from continuing. The repository says all four first appear in my own commits although git cannot tell a lost edit from one never made. Then I wrote a script to count the rest and its own test was wrong. Also in Korean and Japanese.",
          tags: ["GPUaaS Platform Control Plane", "Verification", "GPU", "Kubernetes"]
        },
        */
        {
          title: "Merging three caches erased the last known values on other screens",
          title_ko: "Cache 3개를 합치자 사라진 다른 화면의 마지막 값",
          title_ja: "3つのCacheを統合したことで消えた別画面の最終値",
          url: "writing/monitoring-one-shared-cache.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "세 화면이 같은 원천을 따로 수집하고 있어 Cache 셋을 하나로 합쳤습니다. 합치자마자 한 화면만 열어 두면 다른 화면의 마지막 값이 사라지는 회귀가 나왔습니다. 분리된 Cache가 암묵적으로 지키던 규칙이 사라진 것이고 아무도 그것을 적어 둔 적이 없었습니다. 연작 ‘통합 Monitoring’의 마지막 편입니다.",
          desc_ja: "三画面が同じ源を別々に収集していたので Cache 三つを一つにまとめました。まとめた直後に一つの画面だけ開いていると別の画面の最後の値が消える回帰が出ました。分離された Cache が黙って持っていた規則が消えたのです。誰もそれを書き残していませんでした。連載「統合Monitoring」の最終編です。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The three screens were collecting the same source separately. The three caches therefore became one. Merging produced a regression at once: with only one screen open another screen's last value disappeared. The rule the separated caches had been keeping silently was gone and nobody had ever written it down. Part five and last of Unified Monitoring. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Concurrency", "Reliability"]
        },
        {
          title: "The virtual resource screen became faster only after both REST and SSE were fixed",
          title_ko: "REST와 SSE를 함께 고쳐서야 빨라진 가상자원 화면",
          title_ja: "RESTとSSEの両方を修正してようやく高速化した仮想Resource画面",
          url: "writing/monitoring-two-gates-one-screen.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "가상자원 화면에는 따로 시작하는 경로가 둘 있어 한쪽만 고쳐서는 빨라지지 않았습니다. Project마다 도는 호출을 병렬화 대신 요청에서 떼어 냈고 빈 목록을 성공으로 받으면 기존 값이 0으로 덮인다는 지적을 받았습니다. 그리고 SSE가 빨라지자 숨어 있던 순서 의존이 드러났습니다. 연작 ‘통합 Monitoring’ ④.",
          desc_ja: "仮想Resource画面には別々に始まる経路が二つあって片方だけ直しても速くなりませんでした。Projectごとに回る呼び出しを並列化ではなくRequestから外して空のListを成功として受け取ると既存の値が 0 で塗り替えられるという指摘を受けました。そして SSE が速くなると隠れていた順序依存が表に出ました。連載「統合Monitoring」④。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The virtual resources screen had two independently starting paths. Fixing one therefore did not make it faster. The per-project fan-out came off the request instead of being parallelised. A review caught that an empty list accepted as success overwrites the value with zero. Speeding up SSE exposed a hidden ordering dependency. Part four of Unified Monitoring. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Observability"]
        },
        {
          title: "Publishing empty node lists while distinguishing zero nodes from failed lookups",
          title_ko: "0대와 조회 실패를 구분해 발행하는 빈 Node 목록",
          title_ja: "Nodeが0台の場合と取得失敗を区別して配信する空のNode一覧",
          url: "writing/monitoring-empty-is-not-zero.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "물리 Node 화면에 같은 serve-stale Pattern을 옮기다가 ‘빈 결과를 0대로 발행해도 되는가’에서 멈췄습니다. 대상이 없어서 빈 것과 못 가져와서 빈 것이 같은 모양으로 옵니다. 빈 결과를 다섯 갈래로 갈라 둘만 새 값으로 발행하고 나머지는 마지막 정상값을 유지하도록 했습니다. 연작 ‘통합 Monitoring’ ③.",
          desc_ja: "物理Node画面に同じ serve-stale のPatternを移す途中で「空の結果を 0 台として公開してよいのか」で止まりました。対象が無くて空なのと取れなくて空なのが同じ形で届きます。空の結果を五つに分けて二つだけを新しい値として公開しました。連載「統合Monitoring」③。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Carrying the same serve-stale pattern to the physical nodes screen stopped at one question: may an empty result be published as zero nodes? Empty because nothing is there and empty because nothing could be fetched arrive in the same shape. Empty results were split five ways with two published as new values and the rest keeping the last good one. Part three of Unified Monitoring. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Observability", "Reliability"]
        },
        {
          title: "Delivering the dashboard's first data in 10ms by moving computation out of the request path",
          title_ko: "계산을 요청 경로에서 떼어 첫 Data가 10ms가 된 Dashboard",
          title_ja: "計算処理をRequest経路から分離して初回Data取得が10msになったDashboard",
          url: "writing/monitoring-three-races-in-one-cache.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Dashboard의 첫 Data가 6.8s였던 이유는 접속이 곧 계산이었기 때문입니다. 요청 경로에서 계산을 떼어 내 10ms가 되었습니다. 그 과정에서 경합 셋이 나왔습니다. 갱신이 취소되는 것, 같은 값을 전체에 여러 번 뿌리는 것, Timeout 하나가 남의 Query를 끊는 것입니다. 연작 ‘통합 Monitoring’ ②.",
          desc_ja: "Dashboardの最初のDataが 6.8 秒だった理由は接続がそのまま計算だったからです。Request経路から計算を外して 10ms になりました。その過程で更新の取消、同じ値の全体への多重配信、Timeout 一つによる他人のQueryの切断という競合が三つ出てきました。連載「統合Monitoring」②。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "First data on the dashboard took 6.8 seconds because connecting was computing. Moving the computation off the request path brought it to 10 ms and along the way three races appeared: a cancelled refresh, the same value broadcast many times, and one timeout cutting somebody else's query. Part two of Unified Monitoring. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Concurrency"]
        },
        {
          title: "The 6.8s delay in receiving the first SSE data that REST-only measurements missed",
          title_ko: "REST만 재서 놓친 SSE 첫 Data의 6.8s 지연",
          title_ja: "RESTだけの計測では見落としていたSSEの初回Dataの6.8秒の遅延",
          url: "writing/monitoring-the-screen-i-said-not-to-fix.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Monitoring 화면 3개를 검토하고 ‘고칠 근거를 못 찾았다’고 발행했는데 같은 화면의 첫 Data가 6.8s였습니다. 저는 REST 응답을 쟀고 사용자는 SSE의 첫 data를 기다리고 있었습니다. 요청 경로에서 계산을 떼어 내자 세 화면 모두 약 23ms가 되었습니다. 연작 ‘통합 Monitoring’ ①.",
          desc_ja: "Monitoring画面 3 つをReviewして「直す根拠が見つからなかった」と公開したのに同じ画面の最初のDataが 6.8 秒でした。私は REST の応答を測って利用者は SSE の最初の data を待っていました。Request経路から計算を外すと三画面とも約 23ms になりました。連載「統合Monitoring」①。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "I reviewed three monitoring screens and published that there was no case for a change. First data on the same screen took 6.8 seconds. I had measured the REST response while users waited for the first SSE data event. Taking the computation off the request path brought all three screens to about 23 ms. Part one of Unified Monitoring. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance", "Verification"]
        },
        {
          title: "A JMeter harness that reported completion even when result files were missing",
          title_ko: "결과 File이 없어도 완료로 끝나던 JMeter Harness",
          title_ja: "結果Fileがなくても完了と報告していたJMeter Harness",
          url: "writing/slow-screens-8-load-test-harness.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "구성 6가지를 비교하려면 같은 조건으로 6번을 돌려야 합니다. 부하 조건을 상수로 옮겨 JMX를 생성하는 Harness를 짰습니다. 그런데 결과 File이 하나도 없어도 실행 Script는 ‘완료’를 찍고 0으로 끝났고 어느 회차가 어느 구성이었는지는 도구 밖에만 남았습니다. Volume/Snapshot 조회 성능 개선 연작 04 마지막 편.",
          desc_ja: "構成 6 通りを比べるには同じ条件で 6 回まわす必要があります。負荷条件を定数に移して JMX を生成する Harness を書きました。ところが結果Fileが 1 つもなくても実行Scriptは「完了」と出して 0 で終わりました。どの回がどの構成だったかは道具の外にしか残りませんでした。連載「遅い画面」⑧ 最終編。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Comparing six configurations means six runs under the same conditions. I moved the load conditions into constants and generated the JMX from them. Then I found the run script printing a completion message and exiting zero with no result files at all and nothing in the output naming which run was which. Part eight and last of Slow Screens. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        /* unlisted 2026-11-23: slow-screens-7-nothing-to-fix
        {
          title: "What Did the Decision Not to Fix 3 Monitoring Screens Miss?",
          url: "writing/slow-screens-7-nothing-to-fix.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Monitoring 화면 3개를 검토했는데 새로 최적화할 근거를 못 찾았습니다. Cache를 더 넣으려던 자리는 줄일 것이 작아 보였고 과해 보이던 설정 하나는 화면 깜빡임을 막고 있었습니다. 부하 Test는 돌리지 않았고 왜 안 돌렸는지도 적었습니다.",
          desc_ja: "Monitoring画面 3 つをReviewしましたが新しく最適化する根拠が見つかりませんでした。Cache を足そうとした場所は削れるものが小さく過剰に見えた設定 1 つはGraphのちらつきを防いでいました。負荷試験は回していません。なぜ回さなかったのかも書きます。連載「遅い画面」⑦。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "I reviewed three monitoring screens and found no case for a new optimisation. Where a cache would have gone there was little to save and a setting that looked excessive was keeping the graph from flickering. I never ran a load test and the article says why. Part seven of Slow Screens. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        */
        {
          title: "Restoring a volume creation dialog that would not open by cutting prefetch and pausing polling",
          title_ko: "열리지 않던 Volume 생성 Modal의 Prefetch와 Polling 정리",
          title_ja: "Prefetchを減らしPollingを止めて再び開くようになったVolume作成Modal",
          url: "writing/slow-screens-6-polling-pileup.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Volume 생성 Modal이 열리지 않았습니다. 안 고른 선택지까지 전부 미리 조회하는 Prefetch와 10s 넘는 목록을 5s마다 다시 부르는 Polling이 겹쳐 요청이 쌓였다고 추정했습니다. 그리고 그 5s가 Backend Cache 결정의 근거가 됐습니다. Volume/Snapshot 조회 성능 개선 연작 03.",
          desc_ja: "Volume 作成 Modal が開きませんでした。選んでいない選択肢まで先に取る Prefetch と 10s を超える一覧を 5s ごとに取り直す Polling が重なって Request が滞留したと推定しました。そしてその 5s が Backend Cache の判断の根拠になりました。連載「遅い画面」⑥。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The Volume create Modal would not open. A Prefetch that fetched every option no one had selected combined with Polling that re-ran a 10s list every 5s was the estimated cause of a Request Pileup. Those 5s became the reason behind a Backend Cache setting. Part six of Slow Screens. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        /* unlisted 2026-11-23: slow-screens-4-client-per-loop
        {
          title: "Cutting Keystone authentications on a monitoring screen load from one per project to one per request",
          title_ko: "Monitoring 화면의 Project별 반복 인증 제거",
          title_ja: "ClientをLoopの外で作りProjectごとの認証がRequestあたり1回になったMonitoring画面",
          url: "writing/slow-screens-4-client-per-loop.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "시계열 Graph를 그리는 화면이라 Query를 의심했는데 아니었습니다. 초기 Load가 Project마다 Client를 새로 만들고 있었고 우리가 쓰던 Factory는 Client를 줄 때마다 Keystone에 인증합니다. 다만 이 글에는 전후를 잰 숫자가 없습니다. 왜 없는지가 글의 절반입니다.",
          desc_ja: "時系列Graphを描く画面なのでQueryを疑いましたが違いました。初期LoadがProjectごとに Client を作り直していて使っていたFactoryは Client を渡すたびに Keystone へ認証します。ただしこの記事には前後を測った数値がありません。なぜ無いのかが記事の半分です。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "It draws time-series graphs and so the query looked like the suspect. It was not. The initial load built a new client per project and that factory authenticates to Keystone every time it hands one out. This article has no before-and-after numbers and why it does not is half the story. Part four of Slow Screens. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        */
        {
          title: "Cutting role lookup latency from 1,409ms to 250ms by eliminating repeated Keystone lookups",
          title_ko: "Role 조회의 Keystone 반복 호출 제거",
          title_ja: "Keystoneへの繰り返し問い合わせをなくして1,409msから250msになったRole取得時間",
          url: "writing/slow-screens-3-role-lookup.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "수정 전 실행 Log에서 사용자 Page의 Role 행 Loop는 1,409ms였습니다. 미해결 Project ID 6개가 각각 Keystone에서 전체 Project 목록을 다시 가져왔기 때문입니다. 수정 후 Loop는 Cache가 만료된 실행에서 250ms, Cache가 유효한 실행에서 1ms를 기록했습니다.",
          desc_ja: "修正前の実行Logでは、User Pageの Role 行 Loop は1,409ms でした。未解決の Project ID 6件が、それぞれ Keystone から Project 一覧全体を再取得していたためです。修正後の Loop は、Cache が期限切れの実行で250ms、Cache が有効な実行で1ms でした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "In the logged run before the fix the role row loop of a user page took 1,409ms because 6 unresolved project IDs each refetched the whole project list from Keystone. After the fix the loop logged 250ms with an expired cache and 1ms with a valid cache.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Cutting instance lookup time from 54s to 1s by cleaning up soft-deleted rows and swap",
          title_ko: "Instance 조회의 54s 지연 제거",
          title_ja: "Soft Deleteされた行とSwapの整理によって54秒から1秒になったInstance取得時間",
          url: "writing/slow-screens-2-instance-list.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "OpenStack Private Cloud의 QA 환경에서 삭제 표시가 없는 Instance Record가 20개뿐이었지만 Instance 목록 화면에서 Timeout이 발생했으며 CLI 조회에는 54s가 걸렸습니다. Swap은 거의 가득 찼고 instances Table에는 Soft Delete된 행 1,021개가 남아 있었습니다. 2가지 정리 작업 이후 CLI 명령은 1.002s 만에 완료되었습니다.",
          desc_ja: "OpenStack Private Cloud の QA 環境で削除済みではない Instance Recordが20件しかないにもかかわらず Instance 一覧画面で Timeout が発生し CLI でも54sかかりました。Swap はほぼ満杯で instances Tableには論理削除済み行が1,021行残っていました。両方の整理作業後に CLI は1.002sで完了しました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "In a QA environment of an OpenStack private cloud the instance list timed out and the CLI took 54s although only 20 instance records were not deleted. Swap was nearly full and the instances table held 1,021 soft-deleted rows. After both cleanups the CLI completed in 1.002s.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Removing timeouts from the volume list",
          title_ko: "Volume 목록의 Timeout 제거",
          title_ja: "Volume一覧のTimeout解消",
          url: "writing/slow-screens-1-volume-list.html",
          homeRank: 5,
          source: "company", sourceLabel: "Company Work",
          desc_ko: "관리 Volume 목록 조회가 부하 Test에서 54건 중 45건 Timeout으로 끝났습니다. 같은 부하로 6가지 구성을 따로 재자 Cache를 둔 채 병렬로 바꾼 구성에서 Median은 줄고 P99는 늘었습니다. 마지막 구성은 오류율 0%에 P99 23ms였습니다. 원인은 가설로 남기고 다시 잰다면 무엇을 기록할지 적었습니다.",
          desc_ja: "負荷Testでは管理者向けVolume一覧APIへの54件のRequestのうち45件がTimeoutで終了しました。同じ負荷設定で6種類の構成を別々に測るとCacheを維持したまま並列に変えた構成では中央値が減少しP99が増加しました。最後の構成はError率0%でP99は23msでした。原因は仮説のままにして再測定で何を記録するかを書きました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "An admin volume list timed out five runs out of six. Measured across six configurations under the same load: one cache bought the largest drop in seconds and parallelising moved the median and the tail in opposite directions. Part one of Slow Screens. Also in Korean and Japanese.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Eliminating once-a-minute delays in volume listing with background refresh",
          title_ko: "Background 갱신으로 없앤 Volume 목록의 1분 주기 지연",
          desc_ko: "관리자 Volume 목록의 P50은 7 ms였지만 3회 실행에서 응답 142개가 300 ms를 초과했습니다. 이런 응답은 60.69초마다 집중적으로 발생했습니다. 만료 시 값을 제거하는 Project 이름 Cache 때문에 요청이 한 번의 재조회가 끝날 때까지 기다렸습니다. Background 갱신 방식으로 바꾼 후 가장 느린 응답 시간은 1,458 ms에서 41 ms로 줄었습니다.",
          title_ja: "Background更新によって解消したVolume一覧の1分周期の遅延",
          desc_ja: "管理者向け Volume 一覧の P50 は 7 ms でしたが 3 回の実行で 300 ms を超えるResponseが 142 件ありました。それらは 60.69 秒ごとに集中して発生しました。期限切れ時に値を削除する Project 名 Cache によりRequestは 1 回の Reload の完了を待っていました。Background での Refresh により最大Response時間は 1,458 ms から 41 ms に減少しました。",
          url: "writing/volume-list-stalled-every-minute.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "The admin volume list had a P50 of 7 ms and still had 142 responses over 300 ms in three runs. They came in bursts every 60.69 seconds. A project name cache that dropped its value at expiry made requests wait for one reload. Background refresh took the worst response from 1,458 ms to 41 ms.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Volume list P99 rose 1.85 times after parallelization",
          title_ko: "병렬화 뒤 1.85배 늘어난 Volume 목록의 P99",
          title_ja: "並列化後に1.85倍に増加したVolume一覧取得のP99",
          url: "writing/parallelism-made-the-tail-worse.html",
          source: "company", sourceLabel: "Company Work",
          desc_ko: "Cache 설정을 고정한 채 순차를 병렬로 바꾸니 P99가 42.6s에서 79.0s로 나빠졌습니다. 처음 의심한 computeIfAbsent는 측정한 경로가 아니었고 남은 후보는 Lock 안의 외부 API 대기와 공유 Executor 포화입니다. 여섯 구성을 같은 조건으로 재고 나서야 보였습니다. Volume/Snapshot 조회 성능 개선 연작 02.",
          desc_ja: "Cache設定を固定したまま逐次を並列に変えると P99 が 42.6s から 79.0s に増えた。最初に疑った computeIfAbsent は測定した経路になく、原因は未確認。6 構成を同条件で測って初めて見えたこと。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "With the cache held fixed going parallel took P99 from 42.6s to 79.0s. The computeIfAbsent code first suspected was not on the measured path and the cause is unconfirmed. The six-configuration test that made it visible.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Ending wrong-model answers in a Ready rollout within 2.6 seconds",
          title_ko: "Ready인 Rollout에서 나온 잘못된 Model의 응답을 2.6초 안에 중단",
          title_ja: "ReadyになったRolloutで返っていた誤ったModelの応答を2.6秒以内に停止",
          url: "writing/wrong-model-after-ready.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2027-01", dateLabel: "Jan 2027",
          desc: "Readiness and an error-rate canary accepted a vLLM rollout on EKS in which 480 of 480 answers came from the wrong model. A check that asks every replica what it serves refused it within 0.3s of Ready. A release step then took the wrong replica out. The last request to get a wrong answer was sent within 2.6s of Ready and no request failed.",
          desc_ko: "EKS에서 수행한 vLLM Rollout에서 480개 응답 모두 잘못된 Model에서 생성되었지만 Readiness와 오류율 기반 Canary는 Rollout을 승인했습니다. 모든 Replica에 Serving 중인 Model을 묻는 검사는 Ready 상태 진입 후 0.3s 이내에 승인을 거부했습니다. 이후 Release 단계에서 잘못된 Replica를 제외했습니다. 잘못된 응답을 받은 마지막 요청은 Ready 상태 진입 후 2.6s 이내에 전송되었으며 실패한 요청은 없었습니다.",
          desc_ja: "EKS上のvLLMのRolloutでは480件中480件の応答が誤ったModelによるものでしたがReadinessとError率に基づくCanaryはRolloutを承認しました。すべてのReplicaに提供中のModelを問い合わせる確認処理はReadyから0.3s以内にRolloutを拒否しました。その後Release処理によって誤ったReplicaを除外しました。誤った応答を受け取った最後のRequestはReadyから2.6s以内に送信されたものであり失敗したRequestはありませんでした。",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Kubernetes", "LLM Serving", "AWS", "Reliability", "Verification"]
        },
        {
          title: "A weighted release that took a failing candidate out of traffic 2.4 seconds after its first error",
          title_ko: "첫 오류 2.4초 뒤 실패한 후보를 Traffic에서 뺀 가중치 단계 Release",
          title_ja: "失敗する候補を最初のErrorから2.4秒後にTrafficの配信対象から外した重み付きRelease",
          url: "writing/weighted-release-failing-candidate.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "A model release now moves traffic in steps of 10, 50 and 100 percent and judges each step from the closed counts of every gateway replica. Traffic goes back only to an old revision that proves what each replica serves. In one kind rehearsal with CPU stub engines a candidate that failed every request was out of traffic 2.4s after its first failed answer with 5 of 57 requests failed.",
          desc_ko: "Model Release가 Traffic을 10%, 50%, 100% 단계로 옮기고 모든 Gateway Replica의 닫힌 Epoch 집계값으로 각 Step을 판정합니다. Traffic은 각 Replica가 제공하는 Artifact를 증명한 기존 Revision으로만 돌아갑니다. CPU Stub Engine을 쓴 kind 검증 한 번에서 모든 요청에 실패한 후보가 첫 실패 응답 2.4s 뒤 Traffic에서 빠졌고 57개 요청 중 5개가 실패했습니다.",
          desc_ja: "Model ReleaseでTrafficを10%, 50%, 100%の段階で切り替えて各StepをすべてのGateway Replicaの終了済みEpochの集計値で判定します。TrafficはReplicaごとに提供Artifactを証明した既存Revisionにだけ戻ります。CPU Stub Engineを使ったkindでの1回の検証ではすべてのRequestに失敗する候補が最初の失敗応答から2.4s後にTrafficから外れ57件中5件のRequestが失敗しました。",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "LLM Serving", "Reliability", "Design", "Verification"]
        },
        {
          title: "Remeasuring the throughput gap between Triton and vLLM under matched conditions",
          title_ja: "条件をそろえて再計測したTritonとvLLMのThroughputの差",
          title_ko: "조건을 맞춰 다시 잰 Triton과 vLLM의 처리량 차이",
          url: "writing/triton-vs-vllm-a10g-rollback.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "Triton 26.10 with its vLLM backend against vLLM 0.31.0's own server on one A10G each on EKS, after fixing three differences in a first run. All 36 cells completed 200 of 200 requests and Triton's output throughput was 1.80 to 1.85% lower, most of the extra time after the first token. A CPU check of Triton's model control found that the OpenAI frontend never serves a newly loaded version, reported upstream as server#9108.",
          desc_ja: "初回測定における3つの条件の違いを修正した後にEKS上でそれぞれ1基のA10Gを使用してvLLM Backendを備えたTriton 26.10とvLLM 0.31.0の独自Serverを比較しました。全36 Cellで200件中200件のRequestが完了しました。Tritonの出力Throughputは1.80~1.85%低く、追加時間の大部分は最初のTokenの後に発生しました。TritonのModel制御をCPU上で検証した結果、OpenAI Frontendが新たにLoadしたVersionを使用してRequestを処理しないことが判明しました。この不具合をserver#9108としてUpstreamに報告しました。",
          desc_ko: "EKS의 A10G 1장씩에서 Triton 26.10과 vLLM 0.31.0을 첫 측정의 조건 차이 세 가지를 없애고 다시 비교했습니다. 36개 Cell이 모두 200건을 완료했고 Triton의 출력 처리량은 1.80~1.85% 낮았으며 추가 시간의 대부분은 첫 token 뒤였습니다. CPU에서 model control을 점검하다 OpenAI frontend가 새로 load한 Version을 Serving하지 않는 결함을 찾아 server#9108로 보고했습니다.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Kubernetes", "LLM Serving", "AWS", "Performance", "Verification"]
        },
        {
          title: "A TTFT gap hidden behind a two-percentage-point difference in GPU utilisation",
          title_ko: "GPU 사용률 2%p 차이에 가려진 TTFT 차이",
          title_ja: "GPU使用率の2%ポイント差に隠れていたTTFTの差",
          url: "writing/gpu-utilisation-hid-the-queue.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "On one A10G on EKS with vLLM, queue length and first-token time differed widely between 3req/s and 8req/s while the median GPU utilisation differed by only two percentage points.",
          desc_ko: "3req/s와 8req/s의 부하에서 Queue 길이와 첫 Token 시간은 큰 차이를 보였지만 GPU 사용률 중앙값은 2%p만 달랐습니다.",
          desc_ja: "EKS 上の 1 枚の A10G で vLLM を使用して負荷を変化させたところ 3req/s と 8req/s ではQueue長と初回Token到達時間に大きな差がありましたが GPU 使用率の中央値の差は 2 パーセントポイントにとどまりました。",
          tags: ["GPUaaS Platform Control Plane", "Observability", "GPU", "Performance"]
        },
        {
          title: "Distributed training on EKS resumed from checkpoints after all eight injected failures",
          title_ja: "注入した障害8件すべてからCheckpointで再開できたEKS上の分散学習",
          title_ko: "주입한 장애 8건을 모두 Checkpoint로 이어 간 EKS 분산 학습",
          url: "writing/eks-distributed-training-restart.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "A two-rank training job on EKS with a three-node A10G group (two at the start of the replacement-wait cases) met four kinds of fault twice each: a rank kill, an injected DCGM GPU fault and an instance termination with a spare or waiting for a replacement. All eight resumed from an EFS checkpoint with every final parameter within 1e-6 of a run without faults, losing at most one step.",
          desc_ja: "EKS上の3台のA10G搭載Node（交換Nodeを待つCaseでは開始時に2台）で2-Rankの学習Jobを実行しました。Rankの強制終了、DCGM GPU障害の注入、Spare Nodeがある場合のInstance終了、交換Nodeを待つ場合のInstance終了という4種類の障害を各2回発生させました。8件すべてがEFS上のCheckpointから再開しました。最終Parameterの全成分は障害のない実行との差1e-6以内に収まりました。失われたStepは最大1でした。",
          desc_ko: "EKS의 A10G Node 기본 3대(교체 대기 사례는 2대에서 시작)에서 2 Rank 학습 Job에 장애 4종을 2건씩 냈습니다. 8건 모두 EFS Checkpoint에서 재개했고 최종 Parameter는 장애 없는 기준 실행과 성분마다 1e-6 이내였으며 잃은 Step은 0~1이었습니다. Instance 종료 복구는 대부분 EC2 종료 보고를 기다린 시간이었습니다.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Kubernetes", "AWS", "Reliability", "Design"]
        },
        {
          title: "116 tenant isolation records on EKS scored across three layers",
          title_ja: "3層で評価したEKSのTenant分離の検証記録116件",
          title_ko: "세 계층에서 채점한 EKS Tenant 격리 기록 116개",
          url: "writing/tenant-isolation-contract-eks.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "Two tenants share one EKS cluster, and the boundary between them was scored at the Gateway, NetworkPolicy and RBAC with records that must pass and records that must be refused. In a 2026-12-13 run that recreated every Pod, overrode and restored the policies and added a real vLLM engine on one A10G, all 116 scored records came out as expected.",
          desc_ja: "2つのTenantが1つのEKSClusterを共有する環境で許可すべき記録と拒否すべき記録を用いてGateway、NetworkPolicy、RBACにおける境界を評価しました。2026-12-13の実行ではすべてのPodを再作成してPolicyの上書きと復元を行い、1基のA10Gで動作する実際のvLLM Engineを追加した結果、評価対象の全116件の記録が期待どおりになりました。",
          desc_ko: "한 EKS Cluster를 나눠 쓰는 두 Tenant 사이의 경계를 Gateway, NetworkPolicy, RBAC 세 계층에서 허용 기록과 거부 기록으로 채점했습니다. Pod 재생성, 정책 무력화와 복원, A10G 1장의 실제 vLLM Engine까지 넣은 2026-12-13 실행에서 채점 기록 116개가 모두 기대대로 나왔습니다.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "AWS", "LLM Serving", "Security", "Verification"]
        },
        {
          title: "The architecture of a GPUaaS control plane that manages GPUs as tenant resources",
          title_ja: "GPUをTenantのResourceとして管理するGPUaaS Control Planeの構成",
          title_ko: "GPU를 Tenant 자원으로 관리하는 GPUaaS Control Plane 구조",
          url: "writing/gpuaas-platform-architecture.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "GPUaaS Platform Control Plane is a Kubernetes control plane that treats GPUs as Tenant resources. Eight views follow its repository: the overall layout, inference and tenancy, quota and admission, model release and routing, GPU workload recovery, usage and invoice integrity, GitOps delivery with cost safety, and stream and trace signals. The drawings are a composite of separately tested paths. A badge on each path says where it ran.",
          desc_ja: "GPUaaS Platform Control PlaneはGPUをTenantのResourceとして扱うKubernetes Control Planeです。Repositoryに基づく8つの観点で全体構成、推論とTenancy、QuotaとAdmission、Model ReleaseとRouting、GPUWorkloadの復旧、使用量と請求書の整合性、GitOpsによるDeliveryとCost保護、StreamとTraceのSignalを示します。各図は個別にTestした経路を組み合わせたものであり各経路のBadgeはその実行環境を示します。",
          desc_ko: "GPUaaS Platform Control Plane은 GPU를 Tenant의 자원으로 관리하는 Kubernetes Control Plane입니다. 저장소를 바탕으로 구성한 여덟 가지 관점은 전체 구조, 추론과 Tenant 관리, Quota와 Admission, Model Release와 Routing, GPU 작업 복구, 사용량과 청구서의 정합성, GitOps 배포와 비용 안전장치, Stream과 Trace 지표를 보여 줍니다. 그림은 별도로 Test한 경로를 합친 것이며 각 경로의 Badge는 해당 경로를 실행한 환경을 나타냅니다.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Kubernetes", "AWS", "Design", "Verification"]
        },
        {
          title: "The architecture of a 6-axis arm runtime whose virtual CANopen drives stop when a command expires",
          title_ja: "Commandの期限が切れると仮想CANopen Driveが止まる6軸ArmのRuntime構成",
          title_ko: "Command가 만료되면 가상 CANopen Drive가 멈추는 6축 Arm의 Runtime 구조",
          url: "writing/robotics-system-architecture.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "A simulation-based robot system runtime for a UR5e-shaped virtual 6-axis arm. Six views cover the runtime overview, motion authority and stops, the bus with independent CANopen peers, simulation and manipulation, verification, and status with limits. An expired, lost or conflicting command makes a virtual drive start a quick stop. No part of it runs on real hardware.",
          desc_ja: "UR5e形状の仮想6軸ArmのためのSimulationで動くRobot System Runtimeです。Runtimeの概要、Motion権限と停止、独立CANopen Peerと照合したBus、SimulationとManipulation、検証、進捗と限界の6つの観点で示します。期限切れ、欠落、衝突のCommandを受けた仮想DriveはQuick stopを始めます。実Hardwareで動く部分はありません。",
          desc_ko: "UR5e 형상의 가상 6축 Arm을 위한 Simulation 기반 Robot System Runtime입니다. Runtime 개요, Motion 권한과 정지, 독립 CANopen Peer와 맞춘 Bus, Simulation과 Manipulation, 검증, 진행 상태와 한계의 6가지 관점으로 나눠 보여 줍니다. 만료되거나 유실되거나 충돌하는 Command를 받은 가상 Drive는 Quick stop을 시작합니다. 실제 Hardware에서 도는 부분은 없습니다.",
          tags: ["Robotics", "ROS 2", "Simulation", "Design", "Verification"]
        },
        {
          title: "Simulated robot arm commands that act only under the current permit and expire within 48ms",
          title_ja: "現在のPermitの下でのみ実行され48ms以内に失効するSimulation Robot ArmのCommand",
          title_ko: "현재 유효한 Permit 아래에서만 실행되며 48ms 이내에 만료되는 Simulation Robot Arm Command",
          url: "writing/permit-bound-drive-commands.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "A simulated UR5e-shaped arm sends commands to 6 virtual CANopen drives only when the permit and the setpoint snapshot carry the same manager, session and generation. Each command expires at the earlier of the permit expiry and now plus 48ms and the drive checks that deadline again. In logic time the last command moved a joint at most 0.097 rad against a 0.100 rad allowance.",
          desc_ja: "UR5e形状の模擬ArmはPermitと設定値SnapshotのManager、Session、generationが一致する場合にのみ6台の仮想CANopen DriveにCommandを送信します。各CommandはPermitの有効期限と現在時刻から48ms後のうち早い方で失効しDrive側でもその有効期限を再確認します。論理時間において最後のCommandによる関節の最大移動量は許容値0.100 radに対して0.097 radでした。",
          desc_ko: "Simulation 환경의 UR5e 형태 Robot Arm은 Permit과 Setpoint Snapshot의 Manager, Session, generation이 일치할 때만 가상 CANopen Drive 6대에 Command를 전송합니다. 각 Command는 Permit의 만료 시각과 현재 시각에 48ms를 더한 시각 중 이른 시각에 만료되며 Drive는 해당 유효 기한을 다시 확인합니다. 논리 시간에서 마지막 Command로 인해 관절이 이동한 최대량은 허용량 0.100 rad 대비 0.097 rad입니다.",
          tags: ["Robotics", "ROS 2", "Simulation", "Design", "Verification"]
        },
        {
          title: "Our CANopen drive and master checked both ways against Lely and CANopenNode on virtual CAN",
          title_ja: "仮想CAN上でLelyとCANopenNodeにより双方向検証した自作CANopen DriveとMaster",
          title_ko: "가상 CAN에서 Lely와 CANopenNode로 양방향 검증한 자체 CANopen Drive와 Master",
          url: "writing/canopen-two-way-interop.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "The Lely 2.3.5 master ran against our 6 virtual drives in rows M1-M6, F1-F7 and R1. Our master ran against a CANopenNode slave in rows N1-N7 and through fault rules in rows X1-X7. Every listed row passed in the cited CI runs. The rows found a sync RPDO defect in the first pinned CANopenNode, Lely behaviours and defects in our judges and harness.",
          desc_ja: "M1-M6、F1-F7、R1のTest行ではLely 2.3.5のMasterを自作の6台の仮想Driveと組み合わせて動作させました。N1-N7では自作MasterをCANopenNodeのSlaveと組み合わせて動作させました。X1-X7では障害Ruleを介して検証しました。記載されたCI実行ではすべてのTest行がPASSでした。Test行によって最初に固定したCANopenNodeの同期RPDOの不具合、Lelyの挙動、自作judgeとHarnessの不具合が判明しました。",
          desc_ko: "M1-M6, F1-F7 및 R1 Test 항목에서 Lely 2.3.5 Master를 자체 가상 Drive 6개와 연결하여 실행했습니다. N1-N7에서는 자체 Master를 CANopenNode Slave와 연결했으며 X1-X7에서는 장애 규칙을 적용했습니다. 인용한 CI 실행에서 나열된 모든 Test 항목이 통과했습니다. Test를 통해 처음 고정한 CANopenNode Version의 동기 RPDO 결함, Lely의 동작 특성, 자체 judge와 Harness의 결함을 발견했습니다.",
          tags: ["Robotics", "Simulation", "Design", "Verification"]
        },
        {
          title: "4 stages of validation caught 2 defects before GPU allocation",
          title_ja: "4段階の事前検証でGPU割り当て前に発見した2件の不具合",
          title_ko: "4단계 점검으로 GPU 할당 전에 찾은 결함 2건",
          url: "writing/paid-gpu-run-staged-checks.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "A paid EKS GPU session had 4 failures of 3 kinds after its kind rehearsal passed. Splitting the checks into 4 stages caught 2 defects in the next session before GPU allocation.",
          desc_ja: "有料EKS Session内の各実験で1回のkind Rehearsalと1回のReviewを実施しましたが実行環境の違い、devの変更によるHarnessの破損、EKSでしか確認できないNetworkPolicyの挙動という3種類の障害が4件発生しました。有料実行前の確認を4段階に分けた結果、次の実験ではGPUを確保する前に第2段階で2件の不具合を検出しました。",
          desc_ko: "kind Rehearsal을 통과한 유료 EKS GPU Session에서 3가지 유형의 장애 4건이 발생했습니다. 점검을 4단계로 나누자 다음 Session에서 GPU 할당 전에 결함 2건을 찾았습니다.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Kubernetes", "AWS", "Verification", "Troubleshooting"]
        },
        {
          title: "Cutting premium TTFT p99 with gateway holds and a prefill limit",
          title_ja: "Gatewayのholdとprefillの上限で下げたpremiumのTTFT p99",
          title_ko: "Gateway hold와 prefill 상한으로 줄인 premium TTFT p99",
          url: "writing/shared-gpu-holdcap-admission.html",
          source: "side", sourceLabel: "Personal Project",
          date: "2026-12", dateLabel: "Dec 2026",
          desc: "On one shared A10G the premium tenant's TTFT p99 rose to 23.0 times its solo value. On EKS a Gateway hold plus an engine prefill cap brought premium TTFT p99 to 0.280 to 0.313 of Off in the two sessions that reached a verdict, while the contender's median completion delay rose 0.76 to 1.92 s.",
          desc_ja: "1枚のA10Gを共有するとpremium TenantのTTFT p99は単独時の23.0倍に増加しました。EKSで判定に至った2 SessionではGatewayのholdとEngineのprefill capを組み合わせることでpremiumのTTFT p99がOffの0.280~0.313倍になりました。一方でcontenderの完了Latencyの中央値は0.76~1.92s増加しました。",
          desc_ko: "A10G 1장을 두 Tenant가 나누어 쓰자 premium TTFT p99가 단독의 23.0배로 늘었습니다. EKS에서 Gateway hold와 Engine prefill 상한을 묶어 판정이 난 두 Session에서 premium TTFT p99를 Off의 0.280~0.313배로 줄였고 contender 완료 지연 중앙값은 0.76~1.92s 늘었습니다.",
          tags: ["GPUaaS Platform Control Plane", "GPU", "Kubernetes", "LLM Serving", "AWS", "Performance", "Design"]
        },
        {
          title: "What actually happened to the Kueue borrower workload thought to have been preempted",
          title_ko: "선점된 줄 알았던 Kueue Borrower Workload의 실제 동작",
          title_ja: "Preemptされたと思われていたKueue Borrower Workloadの実際の挙動",
          url: "writing/gpu-quota-control-plane.html",
          homeRank: 1,
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "GPU Quota를 Mode마다 한 곳에서만 세는 설계와 같은 날 바로잡은 Kueue 회수 실험입니다. Admission은 Quota 예약이었고 선점된 줄 알았던 빌려 쓴 작업은 스스로 끝난 뒤 처음부터 다시 실행되었습니다.",
          desc_ja: "1 つの GPU 予算にModeごとに 1 つの Quota 台帳を使う設計と当日に訂正した Kueue の Reclaim 実験結果。Admission は Quota の予約で Preempt されたように見えた借り手は自力で完了した後に再実行されました。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "One GPU budget with one quota ledger per mode and a Kueue reclaim result corrected the same day. Admission was a quota reservation and the borrower that seemed preempted had finished on its own and run again.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "GPU", "Design"]
        },
        {
          title: "A GPU node quarantined 46 seconds after its kubelet stopped",
          title_ko: "Kubelet이 멈추면 46초 뒤 격리되는 GPU Node",
          title_ja: "Kubelet停止から46秒後に隔離されたGPU Node",
          url: "writing/gpu-node-readiness.html",
          homeRank: 4,
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "GPU Node의 「Ready」가 무엇에 대한 주장이어야 하는지를 CRD로 명시했습니다. 관측을 먼저 집행을 나중에 두 단계로 만들었고 cordon, 유예 기간, 결함 신호 Trigger, 자동 drain 네 가지는 미룬 것이 아니라 거절했습니다. kind Worker의 kubelet을 멈추자 Ready → Quarantine → Ready가 0s, 46s, 48초에 나왔고 그 46초가 Controller가 아니라는 것은 측정이 아니라 설계에서 읽은 것이라고 적었습니다.",
          desc_ja: "Nodeの準備状態を運用上の前提ではなくCRDの明示的なPhaseとして管理します。まず監視を実装してその後に1つのtaintを追加しました。4つの機能は意図的に採用しませんでした。",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Node readiness as an explicit CRD phase rather than an operational assumption. Observation first and then one taint and four things declined on purpose.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "GPU", "Observability"]
        },
        {
          title: "13 Write-Ups on an Admin Console Backend's Performance",
          title_ko: "OpenStack 관리 Console Backend 성능 개선 13편",
          title_ja: "OpenStack 管理ConsoleのBackend性能改善13本",
          url: "writing/iaas-backend-performance.html",
          source: "company", sourceLabel: "Company Work",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Four screens that each looked like a slow query and were not, six configurations measured one at a time, and the two results that came out the opposite way round from what the review expected.",
          desc_ja: "それぞれ遅いQueryが原因に見えた4つの画面と実際には異なっていた原因、1つずつ測定した6種類の構成、Review時の予想とは逆になった2つの結果。",
          desc_ko: "느린 Query처럼 보였지만 실제 원인은 달랐던 화면 4개와 한 번에 하나씩 측정한 구성 6가지, 검토에서 예상한 것과 반대로 나온 결과 2가지입니다.",
          tags: ["IaaS", "Backend", "Performance"]
        },
        {
          title: "Tests missed ten defects by treating the implementation as the source of truth",
          title_ko: "구현을 정답으로 삼아 결함 10개를 놓친 Test",
          title_ja: "実装を正解として扱ったことで10件の不具合を見逃したTest",
          url: "writing/bugs-that-return-exit-code-zero.html",
          source: "side", sourceLabel: "Personal Project",
          desc_ko: "Multi-tenant GPU Scheduling Kubernetes Operator와 Gateway를 일주일 검증하며 결함 10건을 찾았지만 어느 것도 Test를 실패시키지 않았습니다. Test의 Oracle이 Spec이 아니라 Code의 현재 Implementation이었기 때문입니다.",
          desc_ja: "Multi-tenant GPU Schedulingを担うKubernetes OperatorとGatewayを1週間検証した結果、10件の不具合が見つかりました。しかしどの不具合もTestを失敗させませんでした。TestのOracleは仕様ではなくCodeの現在の実装でした。",
          date: "2026-08", dateLabel: "Aug 2026",
          desc: "A week of verifying a multi-tenant GPU Scheduling Kubernetes Operator and Gateway turned up ten defects yet none of them failed a Test. The Test's Oracle was the code's current Implementation and not the Spec.",
          tags: ["GPUaaS Platform Control Plane", "Kubernetes", "Observability", "GPU"]
        }
      ]
    },

    notes: {
      /* 왼쪽 필터의 묶음. 용어 노트(#Harness처럼 말 자체가 태그인 것)와 분류를 갈라 놓는다 —
         한 줄에 섞여 있으면 "무엇으로 고르는 목록인지"를 매번 다시 읽어야 한다. */
      tagGroups: {
        "Term": ["Harness", "Percentile", "SSE", "Apdex", "Fencing", "Swap", "Soft Delete", "Bin Lock", "Cache Stampede", "Timeout", "Grace Period", "Admission Control", "Stub", "Quorum", "TTL", "Warm-up", "Arm", "Connection Pool", "Connection Pooler",
                "Transaction Pooling", "Mutation Testing", "Fail-closed",
                "Prefill and Decode", "KV Cache", "Prefix Cache", "Gang Scheduling", "Cohort Borrowing and Reclaim",
                "Test Oracle", "Taint and Toleration", "List and Watch", "Scheduler", "LoRA", "Controller", "Scheduling", "GPU in Kubernetes", "Test Clusters", "Router", "Streaming",
                "Pod", "Custom Resource", "Finalizer", "Admission Webhook", "TTFT and Throughput", "Multi-tenancy", "Spot Instance",
                "API Gateway", "Signals and Exit Codes", "OpenStack", "Serve-stale Cache", "Metrics", "Thread Pool",
                "Heartbeat and Health Check", "Open and Closed Loop", "Labels and Annotations", "GitOps", "Checkpoint", "Xid and DCGM", "Race Condition", "Split Brain", "Kubelet and CRI", "RBAC and NetworkPolicy", "Idempotency", "GPU Sharing"],
        /* 뒤쪽 다섯(Troubleshooting…Certification)은 **자리를 잡아 둔 것**이다. 지금 이 태그를 단
           노트가 없으므로 버튼도 안 나온다 — 자격증·컨퍼런스 노트를 실제로 쓰면 그때 돌아온다.
           ⚠️ 이 다섯은 원래 안내문만 있는 가짜 노트 두 쪽이 받치고 있었다. 그 둘을 지웠다
           (사용자 지시, 2026-09-12). 항목 없는 태그를 버튼으로 내면 눌러도 빈 목록이 나온다. */
        /* 분야는 Notes 제목 아래 알약 줄의 대분류다(사용자 결정, 2026-12-16).
           용어마다 하나씩이다. */
        "Area": ["Inference", "Kubernetes", "Backend", "Testing", "Infrastructure", "Robotics"],
        "Kind": ["Performance", "Database", "Verification", "Design", "Reliability",
                "Observability", "Concurrency", "Network", "Security", "Hardware",
                "Troubleshooting", "Operating", "Debugging", "Chore", "Certification"]
      },
      facetGroups: ["Kind"],
      items: [
        {
          title: "Prefill and Decode",
          title_ko: "Prefill과 Decode",
          title_ja: "PrefillとDecode",
          url: "notes/prefill-decode.html",
          homeRank: 1,
          desc: "Prefill computes the prompt and fills the KV cache. Decode makes tokens one at a time. The two share one engine or run on different workers.",
          desc_ko: "Prefill은 Prompt를 계산해 KV를 채우고 Decode는 Token을 하나씩 만듭니다. 두 단계는 한 Engine에서 섞이거나 다른 Worker로 나뉩니다.",
          desc_ja: "Prefill は Prompt を計算して KV を埋め Decode は Token を一つずつ作ります。二つの段階は一つの Engine で混ざるか別々の Worker に分かれます。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Prefill and Decode", "Performance", "Inference"]
        },
        {
          title: "Sliding-Window Attention and Freed KV Blocks",
          title_ko: "Sliding Window Attention과 해제되는 KV Block",
          title_ja: "Sliding Window Attention と解放される KV Block",
          url: "notes/sliding-window-attention.html",
          desc: "Each token attends only to the most recent W tokens. Blocks that fall out of the window are freed while the request is still running.",
          desc_ko: "각 Token은 가장 최근 W개 Token만 봅니다. Window 밖으로 나간 Block은 요청이 아직 실행 중일 때 해제됩니다.",
          desc_ja: "各 Token は直近の W 個の Token だけを見ます。Window の外に出た Block は要求がまだ実行中でも解放されます。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Sliding Window", "Performance", "Inference"]
        },
        {
          title: "Hybrid Models and Recurrent State",
          title_ko: "Hybrid Model과 Recurrent State",
          title_ja: "Hybrid Model と Recurrent State",
          url: "notes/hybrid-model-state.html",
          desc: "Attention layers keep KV for every past token. Recurrent layers such as Mamba and GDN keep a fixed-size state that each chunk updates.",
          desc_ko: "Attention Layer는 지난 모든 Token의 KV를 남깁니다. Mamba와 GDN 같은 Recurrent Layer는 Chunk마다 갱신하는 고정 크기 State를 남깁니다.",
          desc_ja: "Attention Layer は過去のすべての Token の KV を残します。Mamba や GDN のような Recurrent Layer は Chunk ごとに更新する固定 Size の State を残します。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Hybrid Model", "Performance", "Inference"]
        },
        {
          title: "KV Cache Offloading",
          title_ko: "KV Cache Offloading",
          title_ja: "KV Cache Offloading",
          url: "notes/kv-offloading.html",
          desc: "Copying KV blocks out of GPU memory to CPU memory or storage and loading them back later. A queued store must finish reading a block before the block is reused.",
          desc_ko: "KV Block을 GPU Memory 밖의 CPU Memory나 저장소로 복사했다가 나중에 다시 Load합니다. 대기 중인 저장은 Block이 재사용되기 전에 그 Block을 다 읽어야 합니다.",
          desc_ja: "KV Block を GPU Memory の外の CPU Memory や Storage に複製し後で Load し直します。待機中の保存は Block が再利用される前にその Block を読み終える必要があります。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["KV Offloading", "Concurrency", "Inference"]
        },
        {
          title: "KV Transfer Between Prefill and Decode",
          title_ko: "Prefill과 Decode 사이의 KV 전송",
          title_ja: "Prefill と Decode の間の KV 転送",
          url: "notes/kv-transfer.html",
          desc: "Moving prompt KV from a prefill worker into a decode worker. Pull or push over NIXL, UCX or Mooncake with a lease that keeps the blocks until they are read.",
          desc_ko: "Prompt KV를 Prefill Worker에서 Decode Worker로 옮깁니다. NIXL, UCX, Mooncake 위에서 Pull이나 Push로 옮기고 읽힐 때까지 Block을 잡아 두는 Lease를 씁니다.",
          desc_ja: "Prompt の KV を Prefill Worker から Decode Worker へ移します。NIXL, UCX, Mooncake の上で Pull か Push で移し読まれるまで Block を保持する Lease を使います。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["KV Transfer", "Network", "Inference"]
        },
        {"title": "Batch and Continuous Batching", "title_ko": "Batch와 Continuous Batching", "title_ja": "BatchとContinuous Batching", "url": "notes/batching.html", "desc": "A batch is a group of requests that a GPU handles in one go. Continuous batching lets requests join and leave the group at every step.", "desc_ko": "Batch는 GPU가 한꺼번에 처리하는 요청 묶음입니다. Continuous Batching은 Step마다 요청이 이 묶음에 들어오고 나가게 합니다.", "desc_ja": "BatchはGPUが一度にまとめて処理するRequestの集まりです。Continuous BatchingはStepごとにRequestがこの集まりに出入りできるようにします。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Batching", "Performance", "Inference"]},
        {
          title: "Step Token Budget and Chunked Prefill",
          title_ko: "Step Token Budget과 Chunked Prefill",
          title_ja: "Step Token BudgetとChunked Prefill",
          url: "notes/scheduler-token-budget.html",
          desc: "Each engine step processes at most a fixed number of tokens. Running decodes take their share first and chunks of waiting prompts fill the rest.",
          desc_ko: "Engine의 Step 하나가 처리하는 Token 수에는 상한이 있습니다. 실행 중인 Decode가 먼저 몫을 가져가고 남은 자리를 대기 Prompt의 Chunk가 채웁니다.",
          desc_ja: "EngineのStep 1つが処理するToken数には上限があります。実行中のDecodeが先に取り分を持っていき残りを待機中のPromptのChunkが埋めます。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Scheduler", "Performance", "Inference"]
        },
        {
          title: "Request Ordering and Starvation",
          title_ko: "요청 순서와 Starvation",
          title_ja: "要求の順序とStarvation",
          url: "notes/inference-scheduling-fairness.html",
          desc: "FCFS, priority and SRPF decide which waiting request is served first. Reordering moves waiting between requests and aging keeps a long request from waiting without bound.",
          desc_ko: "FCFS와 Priority와 SRPF는 기다리는 요청 가운데 누구를 먼저 처리할지 정합니다. 순서를 바꾸면 대기가 요청 사이에서 옮겨 가고 Aging은 긴 요청이 끝없이 기다리지 않게 합니다.",
          desc_ja: "FCFSとPriorityとSRPFは待っている要求のうち誰を先に処理するかを決めます。順序を変えると待ちが要求の間で移りAgingは長い要求が際限なく待たないようにします。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Scheduling", "Performance", "Inference"]
        },
        {
          title: "Async Scheduling",
          title_ko: "Async Scheduling",
          title_ja: "Async Scheduling",
          url: "notes/async-inference-scheduling.html",
          desc: "The CPU schedules the next step while the GPU runs the current one. The GPU idles less and the scheduler decides before it has seen the previous output.",
          desc_ko: "GPU가 현재 Step을 실행하는 동안 CPU가 다음 Step을 Schedule합니다. GPU가 덜 노는 대신 Scheduler는 앞 Step의 출력을 보기 전에 결정합니다.",
          desc_ja: "GPUが今のStepを実行する間にCPUが次のStepをScheduleします。GPUの空きが減る代わりにSchedulerは前のStepの出力を見る前に決めます。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Scheduler", "Concurrency", "Inference"]
        },
        {
          title: "GPU Utilisation and the Queue",
          title_ko: "GPU 사용률과 Queue",
          title_ja: "GPU使用率とQueue",
          url: "notes/utilisation-and-queueing.html",
          desc: "GPU utilisation is the share of time the card was busy and says nothing about how many requests waited. Near capacity the queue and the first-token time grow while utilisation barely moves.",
          desc_ko: "GPU 사용률은 GPU가 바빴던 시간의 비율이고 몇 개의 요청이 기다렸는지는 말하지 않습니다. 용량 근처에서는 사용률이 거의 그대로인 채 Queue와 첫 Token 시간이 늘어납니다.",
          desc_ja: "GPU使用率はGPUが忙しかった時間の割合でいくつの要求が待っていたかは示しません。容量付近では使用率がほとんど変わらないままQueueと最初のTokenまでの時間が伸びます。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Metrics", "Observability", "Inference"]
        },
        {
          title: "KV Cache",
          title_ko: "KV Cache",
          title_ja: "KV Cache",
          url: "notes/kv-cache.html",
          desc: "GPU memory that keeps the key and value of earlier tokens. A block ID numbers a slot and points to other KV once the block is freed.",
          desc_ko: "앞선 Token의 Key와 Value를 남겨 두는 GPU Memory입니다. Block ID는 Memory 칸의 번호라서 풀리면 다른 KV를 가리킵니다.",
          desc_ja: "前の Token の Key と Value を残しておく GPU Memoryです。Block ID はMemoryの区画の番号なので解放されると別の KV を指します。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["KV Cache", "Performance", "Inference"]
        },
        {
          title: "Prefix Cache",
          title_ko: "Prefix Cache",
          title_ja: "Prefix Cache",
          url: "notes/prefix-cache.html",
          homeRank: 3,
          desc: "Reusing the KV already computed for a shared leading part of the input. What cached_tokens means depends on who counted it.",
          desc_ko: "입력 앞부분이 같은 요청끼리 이미 계산한 KV를 다시 쓰는 것. cached_tokens는 누가 셌는지에 따라 뜻이 다릅니다.",
          desc_ja: "入力の先頭部分が同じRequest同士ですでに計算した KV を再利用する仕組み。cached_tokens の意味は誰が数えたかで変わります。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Prefix Cache", "Performance", "Inference"]
        },
        {
          title: "Gang Scheduling",
          title_ko: "Gang Scheduling",
          title_ja: "Gang Scheduling",
          url: "notes/gang-scheduling.html",
          homeRank: 2,
          desc: "Placing a set of Pods that must run together only when the minimum count can be placed at once. Meeting the group minimum is not enough when a subgroup minimum is still empty.",
          desc_ko: "함께 돌아야 하는 Pod 묶음을 최소 개수만큼 한꺼번에 놓을 수 있을 때만 배치하는 방식. 묶음 최소를 채워도 하위 묶음 최소가 비면 시작하지 않습니다.",
          desc_ja: "一緒に動くべき Pod の束を最小数だけまとめて置けるときにだけ配置する方式。束全体の最小を満たしても下位Groupの最小が空なら始まりません。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Gang Scheduling", "Design", "Kubernetes"]
        },
        {"title": "Preemption", "title_ko": "선점(Preemption)", "title_ja": "Preemption", "url": "notes/preemption.html", "desc": "Preemption takes a resource back from running work so that other work can use it. Kubernetes and Kueue do it to jobs and vLLM does it to requests.", "desc_ko": "선점은 실행 중인 작업에서 자원을 되찾아 다른 작업에 주는 일입니다. Kubernetes와 Kueue는 Job을 선점하고 vLLM은 요청을 선점합니다.", "desc_ja": "Preemptionは動いている仕事から資源を取り戻して別の仕事に渡すことです。KubernetesとKueueはJobに対して行いvLLMはRequestに対して行います。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Preemption", "Scheduling", "Kubernetes"]},
        {
          title: "Cohort Borrowing and Reclaim",
          title_ko: "Cohort Borrowing과 Reclaim",
          title_ja: "Cohort BorrowingとReclaim",
          url: "notes/cohort-borrowing.html",
          desc: "Kueue lets ClusterQueues in one Cohort borrow each other's unused quota and lets the owner take it back by preemption. The quota comes back at once but the device comes back only when the borrowing pod ends.",
          desc_ko: "같은 Cohort의 ClusterQueue끼리 쓰지 않는 Quota를 빌려 쓰고 빌려준 쪽이 선점으로 되찾는 Kueue의 동작. Quota는 바로 돌아와도 장치는 빌려 쓴 Pod가 끝나야 돌아옵니다.",
          desc_ja: "同じ Cohort の ClusterQueue 同士で使っていない Quota を貸し借りして貸し手がPreemptionで取り戻す Kueue の動作。Quota はすぐ戻っても装置は借りた側の Pod が終わるまで戻りません。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Cohort Borrowing and Reclaim", "Reliability", "Kubernetes"]
        },
        {
          title: "Test Oracle",
          title_ko: "Test Oracle",
          title_ja: "Test Oracle",
          url: "notes/test-oracle.html",
          desc: "The independent expected value or contract that decides whether an observed result is correct. A test passes a defect when its expected value came from the implementation or when its target path never ran.",
          desc_ko: "관측한 결과가 맞는지 판정하는 독립된 기대값이나 계약. 구현의 출력을 기대값으로 삼거나 겨눈 경로가 돌지 않으면 Test는 결함이 있어도 통과합니다.",
          desc_ja: "観測した結果が正しいかを判定する独立した期待値や契約。実装の出力を期待値にしたり狙った経路が動かなかったりするとTestは欠陥があっても通ります。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Test Oracle", "Verification", "Testing"]
        },
        {"title": "Regression and Regression Test", "title_ko": "Regression과 Regression Test", "title_ja": "Regression と Regression Test", "url": "notes/regression-test.html", "desc": "A regression is something that worked and is broken again after a change. A regression test repeats the failed case on every later change.", "desc_ko": "Regression은 잘 되던 것이 변경 뒤에 다시 고장 나는 일입니다. Regression Test는 실패했던 경우를 그 뒤의 모든 변경에서 다시 확인합니다.", "desc_ja": "Regression は動いていたものが変更の後でまた壊れることです。Regression Test は失敗した場合をその後のすべての変更で確かめ直します。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Regression", "Testing", "Verification"]},
        {"title": "Fuzzing and Seed", "title_ko": "Fuzzing과 Seed", "title_ja": "Fuzzing と Seed", "url": "notes/fuzzing-seed.html", "desc": "Fuzzing tests a program with many randomly made inputs. A seed is the starting number that makes the same random inputs again.", "desc_ko": "Fuzzing은 무작위로 만든 많은 입력으로 Program을 시험하는 일입니다. Seed는 같은 무작위 입력을 다시 만들어 내는 시작 숫자입니다.", "desc_ja": "Fuzzing は無作為に作った多くの入力で Program を試すことです。Seed は同じ無作為の入力をもう一度作り出す最初の数です。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Fuzzing", "Testing", "Verification"]},
        {
          title: "Taint and Toleration",
          title_ko: "Taint와 Toleration",
          title_ja: "TaintとToleration",
          url: "notes/taint-toleration.html",
          desc: "A taint on a node repels Pods and a toleration on a Pod says it may run there. A fault-isolation taint can also keep out the Pod needed to clear it.",
          desc_ko: "Node의 Taint는 Pod를 밀어내고 Pod의 Toleration은 그 Node에 올라가도 된다고 밝힙니다. 장애 격리 Taint는 격리를 푸는 데 필요한 Pod까지 막을 수 있습니다.",
          desc_ja: "Node の Taint は Pod を退け Pod の Toleration はその Node で動いてよいと宣言します。障害隔離の Taint は隔離を解くのに必要な Pod まで止めることがあります。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["Taint and Toleration", "Reliability", "Kubernetes"]
        },
        {
          title: "List and Watch",
          title_ko: "List와 Watch",
          title_ja: "ListとWatch",
          url: "notes/list-watch.html",
          desc: "The Kubernetes pattern of taking a list at one resourceVersion and watching from that point. A Watch alone cannot tell you what happened before it started.",
          desc_ko: "어떤 resourceVersion 시점의 목록을 받고 그 지점부터 변경을 이어 받는 Kubernetes 방식. Watch만으로는 시작 전의 일을 알 수 없습니다.",
          desc_ja: "ある resourceVersion 時点の一覧を受け取りその時点から変更を受け続ける Kubernetes のやり方。Watch だけでは開始前のことは分かりません。",
          date: "2026-12", dateLabel: "Dec 2026",
          tags: ["List and Watch", "Observability", "Kubernetes"]
        },
        {
          title: "Admission Control",
          title_ko: "Admission Control",
          title_ja: "Admission Control",
          url: "notes/admission-control.html",
          desc: "Deciding whether to take work before it starts. It stands in front of the engine and so switching it on quietly changes the population the latency metric is computed over.",
          desc_ko: "일이 시작되기 전에 받을지 말지를 정하는 장치. Engine 앞에 서기 때문에 켜는 순간 지연 지표가 계산되는 모수가 조용히 바뀝니다.",
          desc_ja: "仕事が始まる前に受けるかどうかを決める仕掛け。Engineの前に立つので入れた瞬間に遅延指標の母数が静かに変わります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Admission Control", "Reliability", "Inference"]
        },
        {
          title: "Stub",
          title_ko: "Stub",
          title_ja: "Stub",
          url: "notes/stub.html",
          desc: "A fake server standing in for an external dependency while you measure. Confirm it answers with the value you asked for by identity and not by timing.",
          desc_ko: "측정하는 동안 외부 의존을 대신 세워 두는 가짜 Server. 요청한 값으로 답하는지는 시간이 아니라 신원으로 확인합니다.",
          desc_ja: "測定のあいだ外部依存の代わりに立てる偽のServer。要求した値で答えているかは時間ではなく素性で確かめます。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Stub", "Verification", "Testing"]
        },
        {
          title: "Quorum",
          title_ko: "Quorum",
          title_ja: "Quorum",
          url: "notes/quorum.html",
          desc: "The minimum number needed to reach agreement. It tells you whether you have standing to decide and not whether the other side died.",
          desc_ko: "합의를 이루는 데 필요한 최소 인원. 상대가 죽었는지가 아니라 지금 판정할 자격이 있는지를 말해 줍니다.",
          desc_ja: "合意を作るのに必要な最小の数。相手が死んだかではなく今判定する資格があるかを教えます。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Quorum", "Reliability", "Infrastructure"]
        },
        {
          title: "TTL",
          title_ko: "TTL",
          title_ja: "TTL",
          url: "notes/ttl.html",
          desc: "How long a value counts as valid. Expiry means unknown rather than absent and for published aggregates the interval is a security knob.",
          desc_ko: "값을 언제까지 유효하다고 볼지 정하는 시간. 만료는 「없음」이 아니라 「모름」이고 공개 집계에서는 그 간격이 보안 손잡이입니다.",
          desc_ja: "値をいつまで有効と見るかを決める時間。期限切れは「無い」ではなく「分からない」で公開集計ではその間隔が安全のつまみです。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["TTL", "Performance", "Backend"]
        },
        {"title": "Hash and Checksum", "title_ko": "Hash와 Checksum", "title_ja": "Hash と Checksum", "url": "notes/hash-checksum.html", "desc": "A hash is a short value of fixed length computed from data. It shows whether data changed, names content and helps to choose a server.", "desc_ko": "Hash는 Data에서 계산한 길이가 일정한 짧은 값입니다. Data가 바뀌었는지 알려 주고 내용에 이름을 붙이고 Server를 고르는 데도 쓰입니다.", "desc_ja": "Hash は Data から計算する長さの決まった短い値です。Data が変わったかを示し内容に名前を付け Server を選ぶときにも使います。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Hash", "Verification", "Backend"]},
        {"title": "Retry and Backoff", "title_ko": "Retry와 Backoff", "title_ja": "RetryとBackoff", "url": "notes/retry-backoff.html", "desc": "A retry is a second call after the first one failed. Backoff is the growing wait before it. Jitter and a retry limit keep many clients from making an outage worse.", "desc_ko": "Retry는 실패한 호출을 다시 시도하는 일이고 Backoff는 그 전에 점점 길게 기다리는 시간입니다. Jitter와 재시도 한도는 여러 Client가 장애를 키우지 않게 합니다.", "desc_ja": "Retryは失敗した呼び出しをもう一度試すことでBackoffはその前に少しずつ長く待つ時間です。Jitterと再試行の上限は多くのClientが障害を大きくするのを防ぎます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Retry", "Reliability", "Backend"]},
        {
          title: "Timeout",
          title_ko: "Timeout",
          title_ja: "Timeout",
          url: "notes/timeout.html",
          desc: "A ceiling placed on waiting. Connect and read cut different intervals. A configured value is not a measured one. A number pinned to the ceiling is not a latency.",
          desc_ko: "기다림에 걸어 두는 상한. Connect와 Read는 다른 구간을 자르고 설정값은 측정값이 아니며 상한에 걸린 숫자는 지연이 아닙니다.",
          desc_ja: "待つことに掛ける上限。Connect と Read は別の区間を切ります。設定値は測定値ではありません。上限に貼り付いた数字は遅延ではありません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Timeout", "Reliability", "Backend"]
        },
        {
          title: "Grace Period",
          title_ko: "Grace Period",
          title_ja: "Grace Period",
          url: "notes/grace-period.html",
          desc: "How long a process gets after the termination signal before it is killed. Reclaim waits on it and the side being reclaimed is the side that writes the value.",
          desc_ko: "종료 신호를 보낸 뒤 강제로 죽이기까지 기다려 주는 시간. 회수가 그 시간을 기다리는데 값을 적는 쪽은 회수당하는 쪽입니다.",
          desc_ja: "終了信号を送ったあと強制的に殺すまで待つ時間。回収がその時間を待ちますが値を書くのは回収される側です。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Grace Period", "Reliability", "Kubernetes"]
        },
        {
          title: "Bin Lock",
          title_ko: "Bin Lock",
          title_ja: "Bin Lock",
          url: "notes/bin-lock.html",
          desc: "How ConcurrentHashMap locks just the bucket a key falls into. The mapping function of computeIfAbsent runs inside that lock and so an external call there keeps the bin locked for a whole round trip.",
          desc_ko: "ConcurrentHashMap이 Key가 속한 Bucket 하나만 잠그는 방식. computeIfAbsent의 Mapping 함수가 그 잠금 안에서 돌기 때문에 거기서 외부 호출을 하면 왕복 시간 내내 Bucket이 잠깁니다.",
          desc_ja: "ConcurrentHashMap がKeyの属するBucket一つだけをLockする方式。computeIfAbsent のMapping関数がその中で回るのでそこで外部呼び出しをすると往復のあいだずっとBucketがLockされます.",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Bin Lock", "Concurrency", "Backend"]
        },
        {
          title: "Cache Stampede",
          title_ko: "Cache Stampede",
          title_ja: "Cache Stampede",
          url: "notes/cache-stampede.html",
          desc: "One key goes missing and everyone who needed it calls the origin at once. The companion defect is not caching “nothing” and that makes the cache useless in the most frequent case.",
          desc_ko: "Key 하나가 비는 순간 그 Key를 필요로 하던 여럿이 동시에 원본을 부르는 일. 짝이 되는 결함은 「없음」을 담지 않는 것이고 그러면 가장 흔한 경우에 Cache가 통째로 작동하지 않습니다.",
          desc_ja: "あるKeyが空になった瞬間にそれを必要としていた複数が同時に原本を呼ぶ事象。対になる欠陥は「無い」を保存しないことで最も頻繁な場合に Cache がまるごと効かなくなります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Cache Stampede", "Performance", "Backend"]
        },
        {
          title: "Swap",
          title_ko: "Swap",
          title_ja: "Swap",
          url: "notes/swap.html",
          desc: "The place the kernel parks pages on disk when RAM runs short. A full swap is circumstance and not cause \u2014 the verdict is in the flow (si and so) and major page faults.",
          desc_ko: "RAM이 모자랄 때 Page를 Disk로 내려두는 자리. 꽉 찬 것은 정황일 뿐이고 판정은 오가는 양인 si, so와 major page fault에 있습니다.",
          desc_ja: "RAM が足りないときにPageをDiskへ退避させる場所。埋まっているのは状況にすぎず判定は流量である si、so と major page fault にあります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Swap", "Performance", "Infrastructure"]
        },
        {
          title: "Soft Delete",
          title_ko: "Soft Delete",
          title_ja: "Soft Delete",
          url: "notes/soft-delete.html",
          desc: "Flipping a deletion marker instead of removing the row. It disappears from reads and stays in the table and so the pile has to be archived and purged somewhere other than the main table.",
          desc_ko: "행을 없애지 않고 삭제 표시만 바꾸는 방식. 조회에서는 사라지고 Table에는 남으므로 쌓인 것은 본 Table이 아닌 다른 자리에서 Archive 하고 Purge 해야 합니다.",
          desc_ja: "行を消さずに削除Markだけ変える方式。読み取りからは消えTableには残るので積もったものは本Tableではない場所で Archive し Purge する必要があります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Soft Delete", "Database", "Backend"]
        },
        {
          title: "Fencing",
          title_ko: "Fencing",
          title_ja: "Fencing",
          url: "notes/fencing.html",
          desc: "Making sure the original is off before recovery starts. Not answering is not the same as being dead and if the original cannot be turned off nothing may be started.",
          desc_ko: "복구를 시작하기 전에 원본을 확실히 끄는 일. 응답이 없다는 것은 죽었다는 뜻이 아니고 끌 수 없으면 띄우면 안 됩니다.",
          desc_ja: "復旧を始める前に元を確実に切ること。応答が無いことは死んだという意味ではなく切れなければ立ててはいけません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Fencing", "Reliability", "Infrastructure"]
        },
        {
          title: "Apdex",
          title_ko: "Apdex",
          title_ja: "Apdex",
          url: "notes/apdex.html",
          desc: "Response times turned into one score between 0 and 1 using a threshold T. Without its T an Apdex cannot be placed next to one from another report.",
          desc_ko: "응답 시간을 기준 시간 T로 나눠 0에서 1 사이 점수 하나로 바꾼 값. T를 안 적은 Apdex는 다른 보고서의 Apdex와 견줄 수 없습니다.",
          desc_ja: "応答時間を基準時間 T で分けて 0 から 1 の点数一つに変えた値。T を書いていない Apdex はほかのReportと並べられません。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["Apdex", "Observability", "Testing"]
        },
        {
          title: "SSE",
          title_ko: "SSE",
          title_ja: "SSE",
          url: "notes/sse.html",
          desc: "One connection held open while the server pushes values into it. Opening the connection is not the same as the first value arriving and one slow consumer can block the rest.",
          desc_ko: "연결을 한 번 맺어 두고 Server가 값을 밀어 넣는 방식. 연결이 열린 시각과 첫 값이 온 시각은 다르고 느린 소비자 하나가 나머지를 막을 수 있습니다.",
          desc_ja: "接続を一度張っておきServerが値を押し込む方式。接続が開いたことと最初の値が来たことは違います。遅い消費者一つが残りを塞ぐことがあります。",
          date: "2026-09", dateLabel: "Sep 2026",
          tags: ["SSE", "Network", "Backend"]
        },
        {"title": "REST and gRPC", "title_ko": "REST와 gRPC", "title_ja": "REST と gRPC", "url": "notes/rest-grpc.html", "desc": "REST names a thing with a URL and usually answers in text. gRPC calls a named method and both sides share a file that describes the messages.", "desc_ko": "REST는 URL로 대상을 가리키고 보통 글자로 답합니다. gRPC는 이름이 있는 Method를 부르고 Message의 모양을 적은 File을 양쪽이 함께 씁니다.", "desc_ja": "REST は URL で対象を指し普通は文字で答えます。gRPC は名前の付いた Method を呼び Message の形を書いた File を両側が共有します。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["gRPC", "Network", "Backend"]},
        {"title": "DTO (Data Transfer Object)", "title_ko": "DTO(Data Transfer Object)", "title_ja": "DTO(Data Transfer Object)", "url": "notes/dto.html", "desc": "A DTO is a simple object that carries the values one reader needs from one program to another. It is often put together from several sources.", "desc_ko": "DTO는 읽는 쪽 하나에 필요한 값을 한 Program에서 다른 Program으로 실어 나르는 단순한 객체입니다. 여러 출처의 값을 모아 만들 때가 많습니다.", "desc_ja": "DTO は一つの読み手に必要な値をある Program から別の Program へ運ぶ単純な Object です。複数の出所の値を集めて作ることがよくあります。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["DTO", "API", "Backend"]},
        {"title": "Polling, Webhook and SSE", "title_ko": "Polling, Webhook, SSE", "title_ja": "Polling, Webhook, SSE", "url": "notes/polling-webhook-sse.html", "desc": "Three ways to learn that something changed on another computer: ask again and again, get called, or keep one connection open.", "desc_ko": "다른 Computer에서 무언가 바뀐 것을 아는 세 가지 방법입니다. 되풀이해서 묻거나 상대가 부르게 하거나 연결 하나를 열어 둡니다.", "desc_ja": "別の Computer で何かが変わったことを知る三つの方法です。繰り返し尋ねるか相手に呼んでもらうか接続を一つ開いておきます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Polling", "SSE", "Backend"]},
        {
          title: "Harness",
          title_ko: "Harness",
          title_ja: "Harness",
          url: "notes/load-test-harness.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A set of tools bundled so load can be generated and the result measured the same way repeatedly.",
          desc_ko: "부하를 만들어 걸고 결과를 같은 방식으로 반복 측정할 수 있게 묶어 둔 도구 모음.",
          desc_ja: "負荷をかけて結果を同じやり方で繰り返し測れるようにまとめた道具一式。",
          tags: ["Harness", "Verification", "Testing"]
        },
        {
          title: "Percentile",
          title_ko: "Percentile",
          title_ja: "Percentile",
          url: "notes/percentile.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "p50, p95, p99. Line the response times up and take the value at one position. p95 means 5% were slower.",
          desc_ko: "p50, p95, p99. 응답시간을 줄 세웠을 때 특정 위치의 값. p95는 5%가 그보다 느렸다는 뜻.",
          desc_ja: "p50、p95、p99。応答時間を並べたときの特定の位置の値。p95 は 5% がそれより遅かったという意味。",
          tags: ["Percentile", "Observability", "Testing"]
        },
        {
          title: "Connection Pooler",
          title_ko: "Connection Pooler",
          title_ja: "Connection Pooler",
          url: "notes/connection-pooler.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A middle server that folds thousands of app connections into dozens of database connections. RDS Proxy, PgBouncer.",
          desc_ko: "앱 Connection 수천 개를 DB Connection 수십 개로 묶어 주는 중간 Server. RDS Proxy, PgBouncer 등.",
          desc_ja: "Appの Connection 数千本を DB の Connection 数十本にまとめる中間Server。RDS Proxy、PgBouncer など。",
          tags: ["Connection Pooler", "Database", "Backend"]
        },
        {
          title: "Transaction Pooling",
          title_ko: "Transaction Pooling",
          title_ja: "Transaction Pooling",
          url: "notes/transaction-pooling.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The mode in which a connection pooler lends out a connection per transaction and takes it back.",
          desc_ko: "Connection Pooler가 Transaction 단위로 Connection을 빌려주고 돌려받는 방식.",
          desc_ja: "Connection Pooler が Transaction 単位で Connection を貸し出して返してもらう方式。",
          tags: ["Transaction Pooling", "Database", "Backend"]
        },
        {
          title: "Connection Pool",
          title_ko: "Connection Pool",
          title_ja: "Connection Pool",
          url: "notes/connection-pool.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The list of database connections an app holds in order to reuse them. HikariCP by default in Spring Boot.",
          desc_ko: "앱이 DB Connection을 재사용하려고 들고 있는 목록. Spring Boot 기본은 HikariCP.",
          desc_ja: "Appが DB Connection を再利用するために持っている一覧。Spring Boot の既定は HikariCP。",
          tags: ["Connection Pool", "Database", "Backend"]
        },
        {
          title: "Mutation Testing",
          title_ko: "Mutation Testing",
          title_ja: "Mutation Testing",
          url: "notes/mutation-testing.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "Break the code on purpose and see whether a test goes red.",
          desc_ko: "Code를 일부러 망가뜨린 뒤 Test가 빨간불이 되는지 보는 방법.",
          desc_ja: "Codeをわざと壊してTestが赤くなるかを見る方法。",
          tags: ["Mutation Testing", "Verification", "Testing"]
        },
        {
          title: "Fail-closed",
          title_ko: "Fail-closed",
          title_ja: "Fail-closed",
          url: "notes/fail-closed.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "A design that falls towards blocking when it breaks. The opposite is Fail-open.",
          desc_ko: "고장 났을 때 막는 쪽으로 넘어지는 설계. 반대는 Fail-open.",
          desc_ja: "壊れたときに止める側へ倒れる設計。反対は Fail-open。",
          tags: ["Fail-closed", "Reliability", "Security", "Infrastructure"]
        },
        {
          title: "Warm-up",
          title_ko: "Warm-up",
          title_ja: "Warm-up",
          url: "notes/warmup.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "The one-time work that slows the first requests. A measurement leaves it out and a server does it before traffic arrives.",
          desc_ko: "첫 요청을 느리게 하는 한 번뿐인 작업입니다. 측정에서는 그 구간을 빼고 Server는 Traffic을 받기 전에 미리 합니다.",
          desc_ja: "最初の Request を遅くする一度だけの作業です。測定ではその区間を除き Server は Traffic を受ける前に済ませます。",
          tags: ["Warm-up", "Performance", "Testing"]
        },
        {
          title: "JIT Compilation",
          title_ko: "JIT Compilation",
          title_ja: "JIT Compilation",
          url: "notes/jit-compilation.html",
          date: "2027-01", dateLabel: "Jan 2027",
          desc: "Turning code that runs often into machine code while the program is running. It is why the first few runs are slow.",
          desc_ko: "실행 중에 자주 쓰는 Code를 기계어로 바꾸는 방식. 처음 몇 번의 실행이 느린 이유입니다.",
          desc_ja: "実行中によく使うCodeを機械語に変える方式。最初の数回の実行が遅い理由です。",
          tags: ["JIT", "Performance", "Backend"]
        },
        {
          title: "Arm",
          title_ko: "Arm",
          title_ja: "Arm",
          url: "notes/arm.html",
          date: "2026-09", dateLabel: "Sep 2026",
          desc: "One branch of a comparison run. One variable differs; everything else is held the same.",
          desc_ko: "비교 실험에서 한 갈래의 실행입니다. 한 변수만 다르고 나머지는 같아야 합니다.",
          desc_ja: "比較実験の一方の実行。変数は一つだけ違っていて残りは同じにする。",
          tags: ["Arm", "Hardware", "Testing"]
        },
        {"title": "Streaming Responses", "title_ko": "Streaming Responses", "title_ja": "Streaming Responses", "url": "notes/streaming-responses.html", "desc": "Sending an LLM answer in pieces while it is generated. A proxy that buffers the body hides every piece until the last one.", "desc_ko": "LLM 답변을 생성하는 동안 조금씩 보내는 방식입니다. Body를 Buffer에 모으는 Proxy는 마지막 조각이 올 때까지 모든 조각을 붙잡아 둡니다.", "desc_ja": "LLMの回答を生成中に部分ごとに送信する方式です。BodyをBufferingするProxyは最後の部分が届くまで出力のすべての部分を保持します。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Streaming", "LLM Serving", "Inference"]},
        {"title": "Inference Routing", "title_ko": "Inference Routing", "title_ja": "Inference Routing", "url": "notes/inference-routing.html", "desc": "Picking the model server pod for each LLM request from the pods' load and cache. Covers filters and scorers, KV events in push and pull mode and what goes missing when a pod restarts or leaves.", "desc_ko": "Pod의 부하와 Cache 상태를 보고 LLM 요청마다 처리할 Model Server Pod를 고르는 방식입니다. Filter와 Scorer, Push와 Pull Mode의 KV Event, Pod가 재시작하거나 사라질 때 놓치는 것을 다룹니다.", "desc_ja": "Pod の負荷と Cache の状態を見て LLM Request ごとに処理する Model Server Pod を選ぶ方式です。Filter と Scorer、Push Mode と Pull Mode の KV Event、Pod の再起動や離脱で失われるものを扱います。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Router", "LLM Serving", "Inference"]},
        {"title": "Pods, Nodes and Namespaces", "title_ko": "Pod, Node, Namespace", "title_ja": "Pod、Node、Namespace", "url": "notes/pod-node-namespace.html", "desc": "A Pod is the smallest unit Kubernetes runs, a Node is a machine that runs Pods and a Namespace is a named group of objects inside one cluster.", "desc_ko": "Pod는 Kubernetes가 실행하는 가장 작은 단위이고 Node는 Pod를 실행하는 Machine이며 Namespace는 한 Cluster 안에서 객체를 묶는 이름 범위입니다.", "desc_ja": "Pod は Kubernetes が実行する最小の単位で Node は Pod を実行するMachineです。Namespace は一つのClusterの中でObjectをまとめる名前の範囲です。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Pod", "Design", "Kubernetes"]},
        {"title": "Deployment, StatefulSet and DaemonSet", "title_ko": "Deployment, StatefulSet, DaemonSet", "title_ja": "Deployment、StatefulSet、DaemonSet", "url": "notes/kubernetes-workloads.html", "desc": "A Deployment keeps a number of Pods running, a StatefulSet keeps the name and disk of each Pod and a DaemonSet keeps one Pod on each Node.", "desc_ko": "Deployment는 Pod의 개수를 지키고 StatefulSet은 Pod마다 이름과 Disk를 지키며 DaemonSet은 Node마다 Pod 하나를 지킵니다.", "desc_ja": "Deployment は Pod の数を保ち StatefulSet は Pod ごとの名前と Disk を保ち DaemonSet は Node ごとに Pod を一つ保ちます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Kubernetes", "Control Plane", "Infrastructure"]},
        {"title": "Custom Resources and Operators", "title_ko": "Custom Resource와 Operator", "title_ja": "Custom ResourceとOperator", "url": "notes/custom-resource.html", "desc": "A Custom Resource adds your own object kind to the Kubernetes API. An operator is a controller that watches that kind and does the work its spec asks for.", "desc_ko": "Custom Resource는 Kubernetes API에 직접 더하는 객체 종류입니다. Operator는 그 종류를 지켜보다가 spec이 요구하는 일을 하는 Controller입니다.", "desc_ja": "Custom Resource は Kubernetes API に自分で加えるObjectの種類です。Operator はその種類を監視して spec が求める作業をするControllerーです。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Custom Resource", "Design", "Kubernetes"]},
        {"title": "Finalizer", "title_ko": "Finalizer", "title_ja": "Finalizer", "url": "notes/finalizer.html", "desc": "A finalizer is a key on a Kubernetes object that holds back its deletion until a controller has finished cleanup and removed the key.", "desc_ko": "Finalizer는 Kubernetes 객체에 붙는 Key로 Controller가 정리를 마치고 Key를 뗄 때까지 객체 삭제를 붙잡아 둡니다.", "desc_ja": "Finalizer は Kubernetes のObjectに付くKeyでControllerーが片付けを終えてKeyを外すまでObjectの削除を止めておきます。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Finalizer", "Reliability", "Kubernetes"]},
        {"title": "Admission Webhook", "title_ko": "Admission Webhook", "title_ja": "Admission Webhook", "url": "notes/admission-webhook.html", "desc": "An admission webhook is an HTTPS service that the Kubernetes API server calls before it stores an object. A mutating webhook can change the object and a validating webhook can refuse it.", "desc_ko": "Admission Webhook은 Kubernetes API Server가 객체를 저장하기 전에 부르는 HTTPS Service입니다. Mutating Webhook은 객체를 바꿀 수 있고 Validating Webhook은 객체를 거절할 수 있습니다.", "desc_ja": "Admission Webhook は Kubernetes の API ServerがObjectを保存する前に呼ぶ HTTPS Serviceです。Mutating Webhook はObjectを変更でき Validating Webhook はObjectを拒否できます。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Admission Webhook", "Security", "Kubernetes"]},
        {"title": "TTFT and Token Throughput", "title_ko": "TTFT와 Token 처리량", "title_ja": "TTFTとToken Throughput", "url": "notes/ttft-throughput.html", "desc": "TTFT is the wait until the first token of an LLM answer arrives. Throughput counts the tokens a server produces per second across all requests. Raising one often lowers the other.", "desc_ko": "TTFT는 LLM 답변의 첫 Token이 도착할 때까지 기다리는 시간입니다. 처리량은 Server가 모든 요청을 합쳐 초당 만드는 Token 수입니다. 한쪽을 올리면 다른 쪽이 내려가는 경우가 많습니다.", "desc_ja": "TTFT は LLM の回答の最初の Token が届くまでの待ち時間です。ThroughputはServerがすべてのRequestを合わせて 1 秒あたりに作る Token の数です。片方を上げるともう片方が下がることがよくあります。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["TTFT and Throughput", "Performance", "Inference"]},
        {"title": "Multi-tenancy and Noisy Neighbours", "title_ko": "Multi-tenancy와 Noisy Neighbour", "title_ja": "Multi-tenancyとNoisy Neighbour", "url": "notes/multi-tenancy.html", "desc": "Multi-tenancy means several teams or customers share one platform. Each kind of sharing needs its own boundary and a shared resource without one lets a noisy neighbour slow everyone else.", "desc_ko": "Multi-tenancy는 여러 Team이나 고객이 Platform 하나를 함께 쓰는 것입니다. 나눠 쓰는 것마다 경계가 따로 필요하고 경계가 없는 공유 자원에서는 Noisy Neighbour가 다른 모두를 느리게 합니다.", "desc_ja": "Multi-tenancy は複数のTeamや顧客が一つのPlatformを共有することです。共有するものごとに境界が必要で境界のない共有Resourceでは Noisy Neighbour が他の全員を遅くします。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Multi-tenancy", "Security", "Kubernetes"]},
        {"title": "Spot Instances", "title_ko": "Spot Instance", "title_ja": "Spot Instance", "url": "notes/spot-instance.html", "desc": "A Spot Instance is spare cloud capacity sold at a discount that the provider can take back on short notice. Work on it must survive being stopped.", "desc_ko": "Spot Instance는 Cloud 사업자가 남는 용량을 싸게 파는 Instance로 사업자가 짧은 예고 뒤에 되찾아 갈 수 있습니다. 그 위의 작업은 중간에 멈춰도 버틸 수 있어야 합니다.", "desc_ja": "Spot Instance はCloud事業者が余った容量を割安で売るInstanceで事業者は短い予告の後に取り戻せます。その上の作業は途中で止められても耐えられる必要があります。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Spot Instance", "Reliability", "Infrastructure"]},
        {"title": "API Gateway, 429 and 503", "title_ko": "API Gateway, 429, 503", "title_ja": "API Gateway、429、503", "url": "notes/api-gateway.html", "desc": "An API gateway is the single entry in front of backend services. It checks, limits and routes each request. Its 429 means the caller sent too much and its 503 means the service cannot take the request now.", "desc_ko": "API Gateway는 Backend Service 앞에 있는 단일 입구로 요청마다 검사, 제한, Routing을 합니다. 429는 호출자가 너무 많이 보냈다는 뜻이고 503은 Service가 지금 요청을 받을 수 없다는 뜻입니다.", "desc_ja": "API GatewayはBackendのServiceの前にある単一の入口でRequestごとに検査、制限、Routingを行います。429 は呼び出し元が送りすぎたことを表し 503 はServiceが今はRequestを受けられないことを表します。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["API Gateway", "Network", "Backend"]},
        {"title": "SIGTERM, SIGKILL and Exit Codes", "title_ko": "SIGTERM, SIGKILL, Exit Code", "title_ja": "SIGTERM、SIGKILL、終了Code", "url": "notes/unix-signals.html", "desc": "SIGTERM asks a process to stop and can be handled. SIGKILL stops it at once and cannot be caught. The exit code then tells whoever started the process whether it succeeded.", "desc_ko": "SIGTERM은 Process에 멈춰 달라고 요청하는 Signal로 Process가 처리할 수 있습니다. SIGKILL은 Process를 바로 멈추고 잡을 수 없습니다. 그 뒤의 Exit Code는 Process를 시작한 쪽에 성공 여부를 알립니다.", "desc_ja": "SIGTERM はProcessに停止を求めるSignalでProcessが処理できます。SIGKILL はProcessをすぐに止め捕まえられません。その後の終了CodeはProcessを起動した側に成功したかどうかを伝えます。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Signals and Exit Codes", "Reliability", "Infrastructure"]},
        {"title": "OpenStack Nova, Cinder and Keystone", "title_ko": "OpenStack Nova, Cinder, Keystone", "title_ja": "OpenStack Nova、Cinder、Keystone", "url": "notes/openstack-services.html", "desc": "OpenStack builds a private cloud out of separate services. Keystone says who you are, Nova runs virtual machines and Cinder provides the disks attached to them.", "desc_ko": "OpenStack은 여러 Service를 모아 사설 Cloud를 만듭니다. Keystone은 사용자가 누구인지 확인하고 Nova는 가상 Machine을 돌리며 Cinder는 거기에 붙는 Disk를 제공합니다.", "desc_ja": "OpenStack は複数のServiceを組み合わせてPrivate Cloudを作ります。Keystone は利用者が誰かを確かめ Nova は仮想Machineを動かし Cinder はそこに付くDiskを提供します。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["OpenStack", "Design", "Infrastructure"]},
        {"title": "Snapshot", "title_ko": "Snapshot", "title_ja": "Snapshot", "url": "notes/snapshot.html", "desc": "A snapshot keeps the state of a disk at one moment. It can be made quickly because it first shares the stored blocks with the disk.", "desc_ko": "Snapshot은 Disk의 한순간 상태를 보관합니다. 처음에는 저장된 Block을 Disk와 함께 쓰기 때문에 빨리 만들 수 있습니다.", "desc_ja": "Snapshot は Disk のある瞬間の状態を保管します。最初は保存された Block を Disk と共有するのですばやく作れます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Snapshot", "Storage", "OpenStack"]},
        {"title": "ROS 2 and ros2_control", "title_ko": "ROS 2와 ros2_control", "title_ja": "ROS 2 と ros2_control", "url": "notes/ros2-control.html", "desc": "ROS 2 builds a robot program out of small programs. ros2_control is the part that reads the joints, runs the controllers and sends commands in a steady loop.", "desc_ko": "ROS 2는 작은 Program들로 Robot Program을 만듭니다. ros2_control은 관절을 읽고 Controller를 실행하고 명령을 보내는 일을 일정한 Loop로 되풀이합니다.", "desc_ja": "ROS 2 は小さな Program から Robot の Program を組み立てます。ros2_control は関節を読み Controller を動かし指令を送る仕事を一定の Loop で繰り返します。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["ROS 2", "Hardware", "Robotics"]},
        {"title": "Path and Trajectory", "title_ko": "Path와 Trajectory", "title_ja": "Path と Trajectory", "url": "notes/trajectory.html", "desc": "A path lists the positions that a robot passes. A trajectory also says when it must be at each of them.", "desc_ko": "Path는 Robot이 지나갈 위치의 목록입니다. Trajectory는 각 위치에 언제 있어야 하는지까지 정합니다.", "desc_ja": "Path は Robot が通る位置の一覧です。Trajectory はそれぞれの位置にいつ着くべきかまで決めます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Trajectory", "ROS 2", "Robotics"]},
        {"title": "CAN and CANopen", "title_ko": "CAN과 CANopen", "title_ja": "CAN と CANopen", "url": "notes/can-canopen.html", "desc": "CAN is one shared wire on which every device hears every message. CANopen gives those messages a meaning: settings, live values and signs of life.", "desc_ko": "CAN은 모든 장치가 모든 Message를 듣는 하나의 선입니다. CANopen은 그 Message에 설정, 실시간 값, 생존 신호라는 뜻을 줍니다.", "desc_ja": "CAN はすべての機器がすべての Message を聞く 1 本の線です。CANopen はその Message に設定、刻々と変わる値、生存の合図という意味を与えます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["CANopen", "Network", "Robotics"]},
        {"title": "Serve-stale Cache", "title_ko": "Serve-stale Cache", "title_ja": "Serve-stale Cache", "url": "notes/serve-stale.html", "desc": "A serve-stale cache answers with the value it already has even after the value is due for refresh. It fetches the new value in the background so no request waits on the slow source.", "desc_ko": "Serve-stale Cache는 값이 갱신할 때가 지나도 가진 값으로 먼저 답합니다. 새 값은 뒤에서 가져오므로 어떤 요청도 느린 원본을 기다리지 않습니다.", "desc_ja": "Serve-stale Cache は値が更新の時期を過ぎても手元の値で先に答えます。新しい値は裏で取得するのでどのRequestも遅い元のDataを待ちません。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Serve-stale Cache", "Performance", "Backend"]},
        {"title": "Time-series Metrics and Prometheus", "title_ko": "시계열 Metric과 Prometheus", "title_ja": "時系列Metricsと Prometheus", "url": "notes/time-series-metrics.html", "desc": "A time-series metric is a named number recorded again and again over time. Prometheus collects such numbers by scraping an HTTP endpoint on each target and lets you query them.", "desc_ko": "시계열 Metric은 이름 붙은 숫자를 시간에 따라 거듭 기록한 것입니다. Prometheus는 대상마다 HTTP Endpoint를 Scrape해 이런 숫자를 모으고 조회하게 해 줍니다.", "desc_ja": "時系列Metricsは名前の付いた数値を時間に沿って繰り返し記録したものです。Prometheus は対象ごとの HTTP Endpointを Scrape してそうした数値を集め問い合わせられるようにします。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Metrics", "Observability", "Infrastructure"]},
        {"title": "SLO and Error Budget", "title_ko": "SLO와 Error Budget", "title_ja": "SLO と Error Budget", "url": "notes/slo.html", "desc": "An SLO is the share of requests that a team decides must succeed. The error budget is the number of failures that this target still allows.", "desc_ko": "SLO는 요청이 얼마나 성공해야 하는지 Team이 정한 목표입니다. Error Budget은 그 목표 안에서 허용되는 실패 수입니다.", "desc_ja": "SLO は要求がどれだけ成功すべきかを Team が決めた目標です。Error Budget はその目標の中で許される失敗の数です。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["SLO", "Operations", "Reliability"]},
        {"title": "Thread Pool Saturation", "title_ko": "Thread Pool 포화", "title_ja": "Thread Pool の飽和", "url": "notes/thread-pool.html", "desc": "A thread pool keeps a fixed set of worker threads and hands tasks to them. When every worker is busy and the queue is full the pool is saturated and new tasks wait, are rejected or run on the caller.", "desc_ko": "Thread Pool은 Worker Thread 묶음을 두고 작업을 넘겨줍니다. Worker가 모두 바쁘고 Queue까지 차면 Pool이 포화되고 새 작업은 기다리거나 거절되거나 호출자 Thread에서 돕니다.", "desc_ja": "Thread Pool はWorker Threadの集まりを持ちTaskを渡します。Workerがすべて忙しくQueueも埋まると Pool は飽和し新しいTaskは待つか拒否されるか呼び出し元のThreadで動きます。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Thread Pool", "Concurrency", "Backend"]},
        {"title": "Event Loop", "title_ko": "Event Loop", "title_ja": "Event Loop", "url": "notes/event-loop.html", "desc": "An event loop lets one thread handle many tasks. It runs one task at a time and switches to another when the running task has to wait.", "desc_ko": "Event Loop는 Thread 하나로 많은 Task를 처리하게 해 줍니다. 한 번에 Task 하나만 돌리고 그 Task가 기다려야 하면 다른 Task로 바꿉니다.", "desc_ja": "Event Loop は一つの Thread で多くの Task を処理できるようにします。一度に動かす Task は一つでその Task が待つときに別の Task へ切り替えます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Event Loop", "asyncio", "Backend"]},

        {"title": "Test Clusters: kind, KWOK and EKS", "title_ko": "Test Cluster: kind, KWOK, EKS", "title_ja": "Test Cluster: kind、KWOK、EKS", "url": "notes/test-clusters.html", "desc": "What kind, KWOK and EKS each run for real, what a reproduction on them proves and what it does not, and how an open-source fix moves to merge.", "desc_ko": "kind, KWOK, EKS가 각각 실제로 돌리는 것과 그 위의 재현이 증명하는 것과 증명하지 못하는 것, Open Source 수정이 병합까지 가는 과정.", "desc_ja": "kind、KWOK、EKS がそれぞれ本当に動かすものとその上での再現が証明することと証明しないこと、Open Sourceの修正がMergeまで進む流れ。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Test Clusters", "Verification", "Kubernetes"]},
        {"title": "GPUs in Kubernetes", "title_ko": "Kubernetes의 GPU", "title_ja": "KubernetesのGPU", "url": "notes/gpu-in-kubernetes.html", "desc": "How a GPU becomes a resource Kubernetes can count, why a Ready node may not be ready for GPU work, and how a quota differs from a queue such as Kueue.", "desc_ko": "GPU가 Kubernetes가 셀 수 있는 자원이 되는 과정과 Ready Node가 GPU 작업에는 준비되지 않았을 수 있는 이유, Quota와 Kueue 같은 Queue의 차이.", "desc_ja": "GPUがKubernetesの数えられるResourceになる仕組みとReadyのNodeがGPUの作業には準備できていないことがある理由、QuotaとKueueのようなQueueの違い。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["GPU in Kubernetes", "Design", "Kubernetes"]},
        {"title": "Device Plugin and DRA", "title_ko": "Device Plugin과 DRA", "title_ja": "Device Plugin と DRA", "url": "notes/device-plugin-dra.html", "desc": "A device plugin tells Kubernetes how many devices such as GPUs a node has. DRA also lets a request say which properties the device must have.", "desc_ko": "Device Plugin은 Node에 GPU 같은 Device가 몇 개 있는지 Kubernetes에 알립니다. DRA에서는 Device가 갖춰야 할 조건까지 요청에 적을 수 있습니다.", "desc_ja": "Device Plugin は Node に GPU などの Device がいくつあるかを Kubernetes に知らせます。DRA では Device が満たすべき条件も要求に書けます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Device Plugin", "DRA", "Kubernetes"]},
        {"title": "Kubernetes Scheduling", "title_ko": "Kubernetes Scheduling", "title_ja": "Kubernetes Scheduling", "desc": "How kube-scheduler picks a node for a Pod with filter, score and bind, and where gang scheduling and queue admission fit around it.", "tags": ["Scheduling", "GPU", "Kubernetes"], "desc_ko": "kube-scheduler가 Filter, Score, Bind로 Pod를 배치할 Node를 고르는 방식과 그 앞뒤에서 Gang Scheduling과 Queue Admission이 맡는 역할입니다.", "url": "notes/kubernetes-scheduling.html", "date": "2026-12", "dateLabel": "Dec 2026", "desc_ja": "kube-scheduler が Filter、Score、Bind で Pod の配置先Nodeを選ぶ仕組みです。その前後で Gang Scheduling とQueueによる Admission がどこに入るかも扱います。"},
        {"title": "Controller and Reconcile", "title_ko": "Controller와 Reconcile", "title_ja": "Controller と Reconcile", "desc": "A program that keeps one kind of Kubernetes object true to its spec. Each pass compares the desired state with what exists and closes the gap.", "tags": ["Controller", "Reconcile", "Kubernetes"], "desc_ko": "특정 종류의 Kubernetes 객체를 spec에 맞는 상태로 유지하는 Program입니다. Reconcile을 1회 수행할 때마다 원하는 상태와 현재 상태를 비교하고 차이를 줄입니다.", "url": "notes/controller-reconcile.html", "date": "2026-12", "dateLabel": "Dec 2026", "desc_ja": "特定の種類の Kubernetes Objectを spec に沿った状態に保つProgramです。各処理で望ましい状態と実際の状態を比べてその差を縮めます。"},
        {"title": "LoRA and Parallelism", "title_ko": "LoRA와 병렬화", "title_ja": "LoRA と並列化", "url": "notes/lora-and-parallelism.html", "desc": "Many LoRA adapters on one base model, then data, tensor and pipeline parallelism with a worked memory example and what one failed rank does to its group.", "desc_ko": "Base Model 하나에 올린 여러 LoRA Adapter를 설명하고 이어서 Data, Tensor, Pipeline Parallel을 다룹니다. Memory 계산 예시와 Rank 하나가 실패했을 때의 영향도 설명합니다.", "desc_ja": "1 つの Base Model に載せた複数の LoRA Adapter を説明し続いて Data、Tensor、Pipeline Parallel を扱います。Memory の計算例と Rank が 1 つ失敗したときの影響も説明します。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["LoRA", "Parallelism", "Inference"]},
        {"title": "LLM Serving Basics", "title_ko": "LLM Serving 기초", "title_ja": "LLM Serving の基礎", "url": "notes/llm-serving-basics.html", "desc": "How an inference server turns a request into tokens: tokenization, the scheduler step loop, continuous batching and preemption.", "desc_ko": "추론 Server가 요청을 Token으로 바꾸는 과정입니다. Tokenization, Scheduler의 Step 반복, Continuous Batching, 선점을 다룹니다.", "desc_ja": "推論ServerがRequestをTokenに変える流れです。Token化、SchedulerのStepの繰り返し、Continuous Batching、Preemptionを扱います。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Scheduler", "Batching", "Inference"]},
        {"title": "Quantization", "title_ko": "양자화(Quantization)", "title_ja": "量子化(Quantization)", "url": "notes/quantization.html", "desc": "Quantization stores the numbers of a model in fewer bits. The model takes less memory and each number becomes slightly less exact.", "desc_ko": "양자화는 Model의 숫자를 더 적은 Bit로 저장하는 방법입니다. Memory를 덜 쓰는 대신 숫자가 조금씩 덜 정확해집니다.", "desc_ja": "量子化は Model の数をより少ない Bit で保存する方法です。Memory の使用量が減る代わりに数が少しずつ不正確になります。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Quantization", "LLM Serving", "AI"]},
        {"title": "Token and Tokenizer", "title_ko": "Token과 Tokenizer", "title_ja": "Token と Tokenizer", "url": "notes/tokenizer.html", "desc": "A token is a piece of text that a language model treats as one unit. A tokenizer cuts text into such pieces and turns each one into a number.", "desc_ko": "Token은 Language Model이 한 단위로 다루는 글 조각입니다. Tokenizer는 글을 그런 조각으로 자르고 조각마다 번호를 붙입니다.", "desc_ja": "Token は Language Model が一つの単位として扱う文の断片です。Tokenizer は文をその断片に切り断片ごとに番号を付けます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Tokenizer", "LLM Serving", "AI"]},
        {"title": "Speculative Decoding", "title_ko": "Speculative Decoding", "title_ja": "Speculative Decoding", "url": "notes/speculative-decoding.html", "desc": "Speculative decoding lets a language model answer faster. A cheap helper guesses the next few tokens and the large model checks all of them at once.", "desc_ko": "Speculative Decoding은 Language Model의 답을 더 빨리 만드는 방법입니다. 가벼운 도우미가 다음 Token 몇 개를 추측하고 큰 Model이 한꺼번에 확인합니다.", "desc_ja": "Speculative Decoding は Language Model の答えを速く作る方法です。軽い助手が次の Token をいくつか推測し大きい Model がまとめて確かめます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Speculative Decoding", "LLM Serving", "AI"]},
        {"title": "Progressive Model Rollout and Rollback", "title_ko": "단계적 Model Rollout과 Rollback", "title_ja": "段階的な Model Rollout と Rollback", "url": "notes/model-rollout-revisions.html", "desc": "Moving a model's traffic to a new revision in weighted steps, judging each step from every gateway replica and rolling back only to a revision that proves what it serves.", "desc_ko": "Model의 Traffic을 가중치 단계에 따라 새 Revision으로 옮기고 모든 Gateway Replica의 집계로 단계를 판정하며 무엇을 처리하는지 증명한 Revision으로만 Rollback하는 방식.", "desc_ja": "Model の Traffic を重みの段階ごとに新しい Revision へ移しすべての Gateway Replica の集計で段階を判定し何を処理しているかを証明した Revision へだけ Rollback するやり方。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Model Rollout", "Reliability", "Inference"]},
        {"title": "Replica Autoscaling and Missing Metrics", "title_ko": "Replica Autoscaling과 끊긴 Metric", "title_ja": "Replica Autoscaling と途切れた Metric", "url": "notes/autoscaling-signals.html", "desc": "How an autoscaler turns metrics into a replica count, why it takes the largest of several sources and what it should do when one source fails or a busy server looks idle.", "desc_ko": "Autoscaler가 Metric을 Replica 수로 바꾸는 방식, 여러 Source 가운데 가장 큰 값을 고르는 이유, Source 하나가 실패하거나 바쁜 Server가 한가해 보일 때 해야 할 일.", "desc_ja": "Autoscaler が Metric を Replica 数に変える仕組み、複数の Source から最大の値を選ぶ理由、Source の一つが失敗したときや忙しい Server が暇に見えるときにすべきこと。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Autoscaling", "Reliability", "Inference"]},
        {"title": "Kueue Workload Admission, Eviction and Requeue", "title_ko": "Kueue Workload의 Admission, Eviction, Requeue", "title_ja": "Kueue Workload の Admission、Eviction、Requeue", "url": "notes/kueue-workload-lifecycle.html", "desc": "How a Kueue Workload is admitted against quota, evicted by preemption or a timeout, requeued and admitted again, and how an elastic job grows with Workload slices.", "desc_ko": "Kueue Workload가 Quota에 맞춰 Admission되고 선점이나 Timeout으로 Eviction된 뒤 Requeue되어 다시 Admission되는 흐름과 Elastic Job이 Workload Slice로 커지는 방식.", "desc_ja": "Kueue Workload が Quota に合わせて Admission され Preemption や Timeout で Eviction されたあと Requeue されて再び Admission される流れと Elastic Job が Workload Slice で大きくなる仕組み。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Kueue", "Scheduling", "Kubernetes"]},
        {"title": "Saturation, Flow Control and Backpressure", "title_ko": "포화, Flow Control, Backpressure", "title_ja": "飽和、Flow Control、Backpressure", "url": "notes/backpressure-flow-control.html", "desc": "How a router tells that every backend is full, what flow control does with the requests that wait and how backpressure makes senders slow down.", "desc_ko": "Router가 모든 Backend가 찼다는 것을 알아내는 방법과 기다리는 요청을 Flow Control이 다루는 방식, Backpressure가 보내는 쪽을 늦추는 방식.", "desc_ja": "Router がすべての Backend が満杯だと判断する仕組みと待っている Request を Flow Control が扱うやり方、Backpressure が送り手を遅くするやり方。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Flow Control", "Reliability", "Inference"]},
        {"title": "Recovering from Failed KV Loads", "title_ko": "실패한 KV Load 복구", "title_ja": "失敗した KV Load の復旧", "url": "notes/kv-load-recovery.html", "desc": "A KV load can fail for some blocks of a prompt. The engine keeps the valid prefix and recomputes the rest or fails the request, and each retry has to move the request forward.", "desc_ko": "KV Load는 Prompt의 일부 Block에서만 실패할 수 있습니다. Engine은 유효한 Prefix를 남기고 나머지를 다시 계산하거나 요청을 실패시키며 매번의 재시도는 요청을 앞으로 나아가게 해야 합니다.", "desc_ja": "KV Load は Prompt の一部の Block だけで失敗することがあります。Engine は有効な Prefix を残して残りを再計算するか要求を失敗させ毎回の再試行は要求を前に進めなければなりません。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["KV Load Failure", "Reliability", "Inference"]},
        {"title": "CUDA Graphs, Kernel Compilation and Autotuning", "title_ko": "CUDA Graph와 Kernel Compile과 Autotuning", "title_ja": "CUDA Graph と Kernel の Compile と Autotuning", "url": "notes/cuda-graphs-and-kernel-compilation.html", "desc": "CUDA graphs replay many GPU kernels with one launch. Kernels compiled or autotuned on first use make the first requests wait unless the work happens before the server is ready.", "desc_ko": "CUDA Graph는 많은 GPU Kernel을 Launch 한 번으로 Replay합니다. 처음 쓸 때 Compile하거나 Autotuning하는 Kernel은 Server가 Ready가 되기 전에 그 일을 끝내지 않으면 첫 요청들을 기다리게 합니다.", "desc_ja": "CUDA Graph は多くの GPU Kernel を一回の Launch で Replay します。初回に Compile や Autotuning をする Kernel は Server が Ready になる前にその作業を終えないと最初の要求を待たせます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["CUDA Graphs", "Performance", "Inference"]},
        {"title": "Ranks, Collectives and Rendezvous in Multi-GPU Jobs", "title_ko": "Multi-GPU Job의 Rank와 Collective와 Rendezvous", "title_ja": "Multi-GPU Job の Rank と Collective と Rendezvous", "url": "notes/collective-communication.html", "desc": "A multi-GPU job runs one process per GPU and numbers them with ranks. Collectives such as all-reduce need every rank and rendezvous is how the ranks find each other.", "desc_ko": "Multi-GPU Job은 GPU마다 Process 하나를 두고 Rank로 번호를 매깁니다. All-reduce 같은 Collective는 모든 Rank가 필요하고 Rendezvous는 Rank들이 서로를 찾는 방법입니다.", "desc_ja": "Multi-GPU Job は GPU ごとに Process を一つ置き Rank で番号を付けます。All-reduce のような Collective はすべての Rank を必要とし Rendezvous は Rank 同士が互いを見つける方法です。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Collectives", "Reliability", "Infrastructure"]},
        {"title": "Heartbeats and Health Checks", "title_ko": "Heartbeat와 Health Check", "title_ja": "Heartbeat と Health Check", "url": "notes/heartbeat-health-check.html", "desc": "A heartbeat is a small report a component sends on a schedule so others know it is alive. A health check is a question someone else asks it. Both turn silence or failure into a decision after a timeout.", "desc_ko": "Heartbeat는 구성 요소가 살아 있다고 정해진 간격으로 보내는 작은 보고입니다. Health Check는 다른 쪽이 그 구성 요소에 묻는 질문입니다. 둘 다 Timeout이 지나면 침묵이나 실패를 판단으로 바꿉니다.", "desc_ja": "Heartbeat はComponentが生きていることを決まった間隔で送る小さな報告です。Health Check は別の側がそのComponentに尋ねる問いです。どちらも Timeout が過ぎると沈黙や失敗を判断に変えます。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Heartbeat and Health Check", "Reliability", "Kubernetes"]},
        {"title": "Open-loop and Closed-loop Load", "title_ko": "Open-loop 부하와 Closed-loop 부하", "title_ja": "Open-loop 負荷と Closed-loop 負荷", "url": "notes/open-closed-loop.html", "desc": "A closed-loop load test has a fixed number of users who each wait for a reply before sending again. An open-loop test sends requests on a clock whatever the replies do. Only the open loop shows how a queue grows when the server slows down.", "desc_ko": "Closed-loop 부하 Test는 정해진 수의 사용자가 응답을 받은 뒤에 다음 요청을 보냅니다. Open-loop Test는 응답과 상관없이 시계에 맞춰 요청을 보냅니다. Server가 느려질 때 Queue가 커지는 모습은 Open-loop에서만 보입니다.", "desc_ja": "Closed-loop の負荷 Test では決まった数のUserが応答を受けてから次の要求を送ります。Open-loop の Test は応答にかかわらず時計に合わせて要求を送ります。Server が遅くなったときに Queue が伸びる様子は Open-loop でしか見えません。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Open and Closed Loop", "Performance", "Testing"]},
        {"title": "Labels, Selectors and Annotations", "title_ko": "Label, Selector, Annotation", "title_ja": "Label と Selector と Annotation", "url": "notes/labels-annotations.html", "desc": "Labels are short key and value pairs on a Kubernetes object that other objects use to find it through a selector. Annotations are notes attached to an object that no selector reads.", "desc_ko": "Label은 Kubernetes 객체에 붙는 짧은 Key와 Value 쌍으로 다른 객체가 Selector로 그 객체를 찾을 때 씁니다. Annotation은 객체에 붙여 두는 메모로 어떤 Selector도 읽지 않습니다.", "desc_ja": "Label は Kubernetes のObjectに付く短い Key と Value の組でほかのObjectが Selector でそのObjectを探すときに使います。Annotation はObjectに付けておくメモでどの Selector も読みません。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Labels and Annotations", "Design", "Kubernetes"]},
        {"title": "GitOps and Argo CD", "title_ko": "GitOps와 Argo CD", "title_ja": "GitOps と Argo CD", "url": "notes/gitops.html", "desc": "GitOps keeps the desired state of a system in Git and lets an agent inside the cluster pull it and apply it again and again. Argo CD is such an agent for Kubernetes.", "desc_ko": "GitOps는 System이 있어야 할 상태를 Git에 두고 Cluster 안의 Agent가 그 상태를 당겨 와 거듭 적용하게 합니다. Argo CD는 Kubernetes용 Agent입니다.", "desc_ja": "GitOps は System のあるべき状態を Git に置き Cluster の中の Agent がその状態を取り込んで繰り返し適用します。Argo CD は Kubernetes 向けのそうした Agent です。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["GitOps", "Design", "Infrastructure"]},
        {"title": "Terraform and the State File", "title_ko": "Terraform과 State File", "title_ja": "Terraform と State File", "url": "notes/terraform.html", "desc": "Terraform creates, changes and deletes cloud resources from text files. Its state file records which real resources belong to those files.", "desc_ko": "Terraform은 Text File에 적은 대로 Cloud 자원을 만들고 바꾸고 지웁니다. State File은 어떤 실제 자원이 그 File에 속하는지 기록합니다.", "desc_ja": "Terraform は Text File に書いたとおりに Cloud の資源を作り変更し削除します。State File はどの実際の資源がその File に属するかを記録します。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Terraform", "Infrastructure", "AWS"]},
        {"title": "Training Checkpoints", "title_ko": "학습 Checkpoint", "title_ja": "学習の Checkpoint", "url": "notes/training-checkpoint.html", "desc": "A training checkpoint saves everything a training run needs to continue later: weights, optimizer state, the step and the random and data positions. After a failure the run resumes from the last checkpoint and repeats only the work since then.", "desc_ko": "학습 Checkpoint는 학습을 나중에 이어 가는 데 필요한 모든 것을 저장합니다. Weight, Optimizer 상태, Step, 난수 상태, Data 위치가 들어 있습니다. 장애가 나면 마지막 Checkpoint에서 다시 시작하고 그 뒤의 작업만 되풀이합니다.", "desc_ja": "学習の Checkpoint は学習を後で続けるのに必要なものをすべて保存します。Weight と Optimizer の状態と Step と乱数の状態と Data の位置が入っています。障害が起きると最後の Checkpoint から再開しその後の作業だけをやり直します。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Checkpoint", "Reliability", "Infrastructure"]},
        {"title": "DCGM and Xid GPU Errors", "title_ko": "DCGM과 Xid GPU 오류", "title_ja": "DCGM と Xid の GPU Error", "url": "notes/gpu-faults.html", "desc": "An Xid is a numbered error that the NVIDIA driver writes to the kernel log when a GPU or its use goes wrong. DCGM is NVIDIA's tool for GPU health and metrics. dcgm-exporter turns its readings into Prometheus metrics.", "desc_ko": "Xid는 GPU나 GPU 사용에 문제가 생겼을 때 NVIDIA Driver가 Kernel Log에 쓰는 번호 붙은 오류입니다. DCGM은 GPU 상태와 Metric을 다루는 NVIDIA 도구이고 dcgm-exporter는 그 값을 Prometheus Metric으로 내보냅니다.", "desc_ja": "Xid は GPU やその使い方に問題が起きたとき NVIDIA Driver が Kernel Log に書く番号付きのErrorです。DCGM は GPU の状態と Metric を扱う NVIDIA のToolで dcgm-exporter はその値を Prometheus の Metric として公開します。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Xid and DCGM", "Observability", "Infrastructure"]},
        {"title": "Mutex and Deadlock", "title_ko": "Mutex와 Deadlock", "title_ja": "MutexとDeadlock", "url": "notes/mutex-deadlock.html", "desc": "A mutex lets one thread at a time run a piece of code. In a deadlock threads wait for each other's locks and none of them can ever continue.", "desc_ko": "Mutex는 Code의 한 부분을 한 번에 Thread 하나만 실행하게 하는 Lock입니다. Deadlock은 Thread들이 서로의 Lock을 기다리느라 아무도 나아가지 못하는 상태입니다.", "desc_ja": "MutexはCodeのある部分を一度に一つのThreadだけが実行できるようにするLockです。DeadlockはThreadが互いのLockを待ち続けて誰も進めない状態です。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Mutex and Deadlock", "Concurrency", "Backend"]},
        {"title": "Race Conditions", "title_ko": "Race Condition", "title_ja": "Race Condition", "url": "notes/race-condition.html", "desc": "A race condition is a bug whose result depends on the order in which concurrent operations happen to run. The classic case is a lost update where two writers read the same value and one overwrites the other.", "desc_ko": "Race Condition은 동시에 도는 작업이 어떤 순서로 실행되느냐에 따라 결과가 달라지는 결함입니다. 대표적인 예는 두 작성자가 같은 값을 읽고 한쪽이 다른 쪽을 덮어쓰는 Lost Update입니다.", "desc_ja": "Race Condition は同時に動く処理がどの順で実行されるかによって結果が変わる欠陥です。代表例は二つの書き手が同じ値を読み一方が他方を上書きする Lost Update です。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Race Condition", "Concurrency", "Backend"]},
        {"title": "Split Brain and Network Partitions", "title_ko": "Split Brain과 Network Partition", "title_ja": "Split Brain と Network Partition", "url": "notes/split-brain.html", "desc": "A network partition splits a cluster into groups that cannot reach each other while every node keeps running. Split brain is what follows when more than one group acts as the leader. Quorum, leases and fencing tokens keep only one side acting.", "desc_ko": "Network Partition은 모든 Node가 살아 있는 채로 Cluster를 서로 닿지 못하는 무리로 나눕니다. Split Brain은 둘 이상의 무리가 Leader처럼 움직일 때 생깁니다. Quorum, Lease, Fencing Token이 한쪽만 움직이게 합니다.", "desc_ja": "Network Partition はすべての Node が動いたまま Cluster を互いに届かないGroupに分けます。Split Brain は二つ以上のGroupが Leader として動いたときに起きます。Quorum と Lease と Fencing Token が一方だけを動かします。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Split Brain", "Reliability", "Infrastructure"]},
        {"title": "Lease and Leader Election", "title_ko": "Lease와 Leader 선출", "title_ja": "Lease と Leader の選出", "url": "notes/lease-leader-election.html", "desc": "A lease is permission that ends by itself unless its holder renews it. Leader election uses one to decide which of several copies of a program does the work.", "desc_ko": "Lease는 보유자가 갱신하지 않으면 저절로 끝나는 허가입니다. Leader 선출은 이 Lease로 Program의 여러 사본 중 누가 일할지 정합니다.", "desc_ja": "Lease は保持者が更新しなければひとりでに切れる許可です。Leader の選出はこの Lease を使い Program の複数の複製のうちどれが働くかを決めます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["Lease", "Reliability", "Infrastructure"]},
        {"title": "Kubelet and Container Runtime", "title_ko": "kubelet과 Container Runtime", "title_ja": "kubelet と Container Runtime", "url": "notes/kubelet-runtime.html", "desc": "The kubelet is the Kubernetes agent on every Node. It watches for Pods assigned to its Node and asks a container runtime such as containerd to run them through the Container Runtime Interface.", "desc_ko": "kubelet은 모든 Node에서 도는 Kubernetes Agent입니다. 자기 Node에 배정된 Pod를 지켜보다가 Container Runtime Interface로 containerd 같은 Container Runtime에 실행을 맡깁니다.", "desc_ja": "kubelet はすべての Node で動く Kubernetes の Agent です。自分の Node に割り当てられた Pod を見張り Container Runtime Interface を通して containerd などの Container Runtime に実行を任せます。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Kubelet and CRI", "Design", "Kubernetes"]},
        {"title": "RBAC and NetworkPolicy", "title_ko": "RBAC와 NetworkPolicy", "title_ja": "RBAC と NetworkPolicy", "url": "notes/rbac-networkpolicy.html", "desc": "RBAC decides which users and ServiceAccounts may do what to which objects in the Kubernetes API. NetworkPolicy decides which Pods may send traffic to which other Pods. One guards the API and the other guards the network between Pods.", "desc_ko": "RBAC는 어떤 사용자와 ServiceAccount가 Kubernetes API의 어떤 객체에 무엇을 할 수 있는지 정합니다. NetworkPolicy는 어떤 Pod가 어떤 Pod로 Traffic을 보낼 수 있는지 정합니다. 하나는 API를 지키고 다른 하나는 Pod 사이 Network를 지킵니다.", "desc_ja": "RBAC はどのUserと ServiceAccount が Kubernetes API のどのObjectに何をできるかを決めます。NetworkPolicy はどの Pod がどの Pod へ Traffic を送れるかを決めます。一つは API を守りもう一つは Pod 間の Network を守ります。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["RBAC and NetworkPolicy", "Security", "Kubernetes"]},
        {"title": "NAT and DNS", "title_ko": "NAT와 DNS", "title_ja": "NAT と DNS", "url": "notes/nat-dns.html", "desc": "DNS turns a name into a network address. NAT lets computers with private addresses reach the internet through a shared public address.", "desc_ko": "DNS는 이름을 Network 주소로 바꿉니다. NAT는 Private 주소를 가진 Computer가 공유 Public 주소로 Internet에 나가게 합니다.", "desc_ja": "DNS は名前を Network の Address に変えます。NAT は Private Address を持つ Computer が共有の Public Address で Internet に出られるようにします。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["NAT", "DNS", "Network"]},
        {"title": "VPC and Subnet", "title_ko": "VPC와 Subnet", "title_ja": "VPC と Subnet", "url": "notes/vpc-subnet.html", "desc": "A VPC is a private network inside a cloud. Subnets divide it and a route table decides where the traffic of each subnet may go.", "desc_ko": "VPC는 Cloud 안에 만든 사설 Network입니다. Subnet은 VPC를 나눈 구역이고 Route Table은 각 Subnet의 Traffic이 어디로 갈 수 있는지 정합니다.", "desc_ja": "VPC は Cloud の中に作る専用の Network です。Subnet は VPC を分けた区画で Route Table は各 Subnet の Traffic がどこへ行けるかを決めます。", "date": "2027-01", "dateLabel": "Jan 2027", "tags": ["VPC", "Network", "AWS"]},
        {"title": "Idempotency", "title_ko": "멱등성", "title_ja": "冪等性", "url": "notes/idempotency.html", "desc": "An operation is idempotent when doing it twice has the same effect as doing it once. It makes retries safe when a client cannot tell whether its first attempt worked.", "desc_ko": "어떤 연산을 두 번 해도 한 번 한 것과 효과가 같으면 그 연산은 멱등입니다. Client가 첫 시도의 성공 여부를 알 수 없을 때도 재시도를 안전하게 해 줍니다.", "desc_ja": "ある操作を 2 回行っても 1 回行ったのと効果が同じならその操作は冪等です。Client が最初の試行の成否を判断できないときでも再試行を安全にします。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["Idempotency", "Reliability", "Backend"]},
        {"title": "GPU Sharing: Time-slicing, MPS and MIG", "title_ko": "GPU 공유: Time-slicing, MPS, MIG", "title_ja": "GPU の共有: Time-slicing と MPS と MIG", "url": "notes/gpu-sharing.html", "desc": "Kubernetes hands out whole GPUs by default. Time-slicing, MPS and MIG are three ways to let several workloads share one GPU. They differ in how much each workload is protected from the others.", "desc_ko": "Kubernetes는 기본으로 GPU를 통째로 나눠 줍니다. Time-slicing, MPS, MIG는 여러 Workload가 GPU 하나를 함께 쓰는 세 방법입니다. 서로 얼마나 격리되는지가 다릅니다.", "desc_ja": "Kubernetes は既定で GPU を丸ごと割り当てます。Time-slicing と MPS と MIG は複数の Workload が一つの GPU を共有する三つの方法です。互いにどれだけ隔離されるかが異なります。", "date": "2026-12", "dateLabel": "Dec 2026", "tags": ["GPU Sharing", "Hardware", "Infrastructure"]}
      ]
    }
  };

  // News items are filtered by year — derive a "#YYYY" tag from each date.
  DATA.news.items.forEach(function (it) {
    if (!it.tags) it.tags = [String(it.date).slice(0, 4)];
  });

  // A post's source (Company Work, Personal Project) is a tag too, so the #Company Work tag in an article's rail filters the Writing list (user request, 2026-12-09).
  // It goes first because the source is the first thing a reader asks about a post.
  // Personal Project is not a tag on posts; the project name tag already says it (user request, 2026-12-29).
  DATA.writing.items.forEach(function (it) {
    if (it.sourceLabel && it.sourceLabel !== "Personal Project" && (it.tags || []).indexOf(it.sourceLabel) === -1) it.tags = [it.sourceLabel].concat(it.tags || []);
  });
  DATA.writing.tagGroups = Object.assign({ "Source": ["Company Work"] }, DATA.writing.tagGroups);

  // Work pages follow the same structure, so the source is the first tag in a project's rail too (user request, 2026-12-16).
  DATA.projects.items.forEach(function (it) {
    if (!it.sourceLabel) it.sourceLabel = it.authors;
    if (!it.source) it.source = it.sourceLabel === "Company Work" ? "company" : "side";
    if (it.sourceLabel && (it.tags || []).indexOf(it.sourceLabel) === -1) it.tags = [it.sourceLabel].concat(it.tags || []);
  });
  DATA.projects.tagGroups = Object.assign({ "Source": ["Company Work", "Personal Project"] }, DATA.projects.tagGroups);

  window.SITE_CONTENT = DATA;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function tagsOf(items) {
    var seen = {}, out = [];
    items.forEach(function (it) {
      (it.tags || []).forEach(function (t) { if (!seen[t]) { seen[t] = 1; out.push(t); } });
    });
    out.sort(function (a, b) { return a.localeCompare(b); });
    return out;
  }

  function nameOf(it) { return it.title || it.text || ""; }

  function sortItems(items) {
    return items.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return nameOf(a).localeCompare(nameOf(b));
    });
  }

  /* "이건 사이드 Project인가 회사 일인가"는 독자가 주장의 무게를 정할 때 먼저 묻는 것이다.
     source가 없는 항목에는 아무것도 그리지 않는다: 확인하지 않은 분류를 붙이면 배지 전체가
     못 믿을 것이 된다. */
  function sourceTag(it) {
    if (!it.source || !it.sourceLabel) return "";
    /* The project chip shows the repository as GitHub writes it, owner/repo, read from the pull request link. */
    var repo = it.project && /github\.com\/([^\/]+\/[^\/]+)/.exec(it.github || "");
    /* A Personal Project post shows its project name (the first tag after the source) instead of the generic label (user request, 2026-12-29). */
    var label = it.sourceLabel;
    if (it.source === "side" && !it.project && !it.authors) {
      var own = (it.tags || []).filter(function (t) { return t !== it.sourceLabel; })[0];
      if (own) label = own;
    }
    return '<span class="card-chips"><span class="card-source ' + esc(it.source) + ' notranslate">' + esc(label) + "</span>" +
      (it.project ? '<span class="card-source project p-' + esc(it.project.toLowerCase().replace(/[^a-z0-9]+/g, "-")) + ' notranslate">' + esc(repo ? repo[1] : it.project) + "</span>" : "") + "</span>";
  }

  /* An Open Source card links its upstream change.
     The link sits beside the card's own anchor, not inside it, because an anchor inside an anchor is invalid. */
  function prLink(it) {
    /* A Work row has no GitHub icon; its page links the repository as a mention instead (user request, 2026-12-16). */
    if (!it.github || !it.project) return "";
    return '<span class="card-gh notranslate">' + githubLink(it.github, it.project + " change on GitHub") + "</span>";
  }

  /* Home cards put every tag above the title, as the list rows do (user request, 2026-12-10). */
  function cardMini(it) {
    return (
      '<div class="dated-card' + (it.github ? " has-gh" : "") + '"><a class="mini-line-card" href="' + BASE + esc(loc(it.url)) + '">' +
      sourceTag(it) +
      '<h3 class="notranslate">' + esc(f(it, "title")) + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" +
      "<p>" + esc(f(it, "desc")) + "</p></a>" + prLink(it) + "</div>"
    );
  }

  /* 섹션 Index는 **행**으로 그린다.
     카드 격자였을 때는 열세 장이 전부 같은 무게로 서 있고 카드마다 요약이 네댓 줄이라
     "먼저 읽을 것"이 보이지 않았다. 행으로 바꾸면 제목이 왼쪽 한 줄로 정렬돼 훑는 축이 하나가
     되고 요약을 한 줄로 자르면 행 높이가 균일해져 눈이 흔들리지 않는다. 테두리도 사라진다.
     날짜·배지는 **제목 위**에 둔다(사용자 지시, 2026-09-11). 왼쪽 칸에 두면 훑는 축이 둘이 된다. */
  function cardArticle(it) {
    /* 날짜는 제목 바로 아래에 연과 월만 둔다(사용자 지시, 2026-12-10).
       2026-09-12 에는 목록에서 뺐었다.
       배지가 없으면 `.entry-meta` 자체를 안 그린다 — 빈 칸이 남으면 행 높이만 들쭉날쭉해진다. */
    var badge = sourceTag(it);
    /* A Work row keeps its tags after the source chip, as the Work cards did (user request, 2026-12-11 and 2026-12-16).
       The source is also the first tag, so it is skipped here. */
    if (badge && it.authors) {
      badge = badge.replace(/<\/span>$/, (it.tags || []).filter(function (t) { return t !== it.sourceLabel; }).map(function (t) {
        return '<span class="kind-pill notranslate">' + esc(t) + "</span>";
      }).join("") + "</span>");
    }
    return (
      '<div class="entry-wrap' + (it.github ? " has-gh" : "") + '"><a class="entry-row" href="' + BASE + esc(loc(it.url)) + '">' +
      (badge ? '<div class="entry-meta">' + badge + "</div>" : "") +
      '<div class="entry-main">' +
      '<h2 class="entry-title notranslate">' + esc(f(it, "title")) + "</h2>" +
      (it.date ? '<span class="entry-date notranslate">' + esc(dateLabel(it, true)) + phaseTag(it.phase) + "</span>" : "") +
      '<p class="entry-desc">' + esc(f(it, "desc")) + "</p></div></a>" + prLink(it) + "</div>"
    );
  }

  /* Every Writing post by its path without the language suffix, built once. */
  var WRITING_BY_PATH = null;
  function writingByPath() {
    if (WRITING_BY_PATH) return WRITING_BY_PATH;
    WRITING_BY_PATH = {};
    Object.keys(DATA).forEach(function (k) {
      ((DATA[k] && DATA[k].items) || []).forEach(function (it) {
        if (it.url && it.url.indexOf("writing/") === 0) WRITING_BY_PATH[it.url.replace(/\.(ko|ja)\.html$|\.html$/, "")] = it;
      });
    });
    return WRITING_BY_PATH;
  }

  /* From the second level down, a point with sub-points folds, so a long role reads as its work areas first (user request, 2026-12-10).
     A click on the area opens its items. */
  function newsPoints(list, depth) {
    depth = depth || 0;
    return '<ul class="news-points notranslate">' + list.map(function (x) {
      if (typeof x === "string") return "<li>" + esc(x) + "</li>";
      if (!Array.isArray(x)) {
        /* A name copied from code, written between backticks, shows as inline code like in an article (user request, 2026-12-10). */
        var text = esc(x[LANG] || x.en).replace(/`([^`]+)`/g, '<code class="news-code">$1</code>');
        /* A point may name a public GitHub repository, listed under it the same way as a post (user request, 2026-12-10). */
        var repo = x.repo ? '<li><a class="news-post" href="https://github.com/' + esc(x.repo) + '">GitHub ' + esc(x.repo) + "</a></li>" : "";
        /* A point may also link figures kept under assets, each opening as an image in a new tab (user request, 2026-12-11). */
        if (x.figs) repo += x.figs.map(function (g) {
          return '<li><a class="news-post news-fig" href="' + BASE + esc(g.src) + '" target="_blank" rel="noopener">' + esc(g[LANG] || g.en) + "</a></li>";
        }).join("");
        if (!x.posts && !repo) return "<li>" + text + "</li>";
        if (!x.posts) return "<li>" + text + '<ul class="news-points news-posts">' + repo + "</ul></li>";
        /* The work stays a noun phrase, and the posts that tell it sit one level below it under their own titles (user request, 2026-12-10). */
        return "<li>" + text + '<ul class="news-points news-posts">' + x.posts.map(function (h) {
          var post = writingByPath()[h.replace(/\.(ko|ja)\.html$|\.html$/, "")];
          var title = post ? f(post, "title") : h;
          var href = /\.html$/.test(h) ? h : langPage(h, LANG);
          return '<li><a class="news-post" href="' + BASE + esc(loc(href)) + '">' + esc(title) + "</a></li>";
        }).join("") + "</ul></li>";
      }
      /* Every array point folds, from the role line down, so a long tree starts short (user request, 2026-12-10).
         Only a toggle with another toggle under it carries the expand control, because a single toggle opens with one click anyway. */
      return '<li><details class="news-fold"><summary>' + esc(x[0]) + (hasFold(x[1]) ? foldControls() : "") + "</summary>" + newsPoints(x[1], depth + 1) + "</details></li>";
    }).join("") + "</ul>";
  }

  function hasFold(list) {
    for (var i = 0; list && i < list.length; i++) if (Array.isArray(list[i])) return true;
    return false;
  }

  /* Joining, leaving and current employment show as tags beside the line instead of a word in it (user request, 2026-12-10).
     The words live here, so the entries carry only the state. */
  var STATUS_L = {
    join: { ko: "입사", ja: "入社", en: "Joined" },
    leave: { ko: "퇴사", ja: "退社", en: "Left" },
    current: { ko: "재직 중", ja: "在職中", en: "Current" },
    member: { ko: "등록", ja: "登録", en: "Added" },
    ongoing: { ko: "진행 중", ja: "進行中", en: "In progress" },
    cert: { ko: "취득", ja: "取得", en: "Earned" }
  };
  /* A Work card shows its stage beside the date, such as designing, advancing or completed (user request, 2026-12-26).
     The words live here, so each project entry carries only the key. */
  var PHASE_L = {
    design: { ko: "설계 중", ja: "設計中", en: "Designing" },
    advancing: { ko: "고도화 중", ja: "高度化中", en: "Advancing" },
    ongoing: { ko: "진행 중", ja: "進行中", en: "In progress" },
    /* Company work shows employment, like the News tag, instead of a project stage (user request, 2026-12-29). */
    employed: { ko: "재직 중", ja: "在職中", en: "Current" },
    done: { ko: "완료", ja: "完了", en: "Completed" }
  };
  function phaseTag(k) {
    var l = PHASE_L[k];
    return l ? '<span class="work-phase work-phase-' + k + ' notranslate">' + esc(l[LANG] || l.en) + "</span>" : "";
  }
  function statusTags(list) {
    if (!list) return "";
    return list.map(function (k) {
      var l = STATUS_L[k];
      return l ? '<span class="news-status news-status-' + k + '">' + esc(l[LANG] || l.en) + "</span>" : "";
    }).join("");
  }

  var NEWS_NO_YEAR = false;

  function cardNews(it) {
    var folds = hasFold(it.points);
    return (
      '<div class="news-row">' +
      '<span class="date notranslate">' + esc(dateLabel(it, false, NEWS_NO_YEAR)) + "</span>" +
      "<div><p" + (folds ? ' class="news-head"' : "") + ">" + linkify(esc(f(it, "text")), f(it, "links")) + statusTags(it.status) + (folds ? foldControls() : "") + "</p>" +
      (it.points ? newsPoints(it.points) : "") +
      "</div></div>"
    );
  }

  /* One expand control sits right after a label, styled like the post tags, and appears when the pointer is over the label (user decision, 2026-12-10).
     It reads 펼치기 until pressed, then 접기, and the headline's control works on the whole tree while a summary's works on that toggle and everything inside it.
     Keyboard focus and touch screens, which have no hover, show it too. */
  var FOLD_L = { ko: ["펼치기", "접기"], ja: ["展開", "折りたたむ"], en: ["Expand", "Collapse"] };
  function foldControls() {
    var l = FOLD_L[LANG] || FOLD_L.en;
    return '<button type="button" class="news-fold-ctl" aria-expanded="false" data-open="' + esc(l[0]) + '" data-close="' + esc(l[1]) + '">' + esc(l[0]) + "</button>";
  }
  function setFoldCtl(b, open) {
    b.setAttribute("aria-expanded", open ? "true" : "false");
    b.textContent = b.getAttribute(open ? "data-close" : "data-open");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".news-fold-ctl");
    if (!b) return;
    var open = b.getAttribute("aria-expanded") !== "true";
    var own = b.closest("summary") ? b.closest("details") : null;
    if (own) e.preventDefault();
    var scope = own || b.closest(".news-row");
    scope.querySelectorAll("details.news-fold").forEach(function (d) { d.open = open; });
    if (own) own.open = open;
    scope.querySelectorAll(".news-fold-ctl").forEach(function (x) { setFoldCtl(x, open); });
    setFoldCtl(b, open);
  });
  /* A toggle closed by hand resets its own control, so the label never says 접기 over a closed list. */
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (!d.classList || !d.classList.contains("news-fold") || d.open) return;
    var c = d.querySelector(":scope > summary > .news-fold-ctl");
    if (c) setFoldCtl(c, false);
  }, true);

  /* A news line names its pull request or project; each name in it.links becomes a link in every language.
     The label is matched after escaping, so a label must be plain text that appears as is in each translation.
     Links are listed in text order, and each search starts after the previous link.
     Otherwise a label such as "kubernetes" would match inside an earlier "kubernetes-sigs" link. */
  function linkify(html, links) {
    var from = 0;
    (links || []).forEach(function (l) {
      var label = esc(l[0]), url = /^https?:/.test(l[1]) ? l[1] : BASE + loc(l[1]);
      /* An outside page or a certificate image opens in a new tab (user request, 2026-12-11). */
      var ext = /^https?:/.test(l[1]) || /\.(png|jpe?g|pdf)$/i.test(l[1]) ? ' target="_blank" rel="noopener noreferrer"' : "";
      var i = html.indexOf(label, from);
      if (i < 0) return;
      var a = '<a href="' + esc(url) + '"' + ext + ">" + label + "</a>";
      html = html.slice(0, i) + a + html.slice(i + label.length);
      from = i + a.length;
    });
    return html;
  }

  /* The GitHub mark, inlined because the page loads no icon font and a CSP blocks remote images.
     aria-label carries what the removed word said, so nothing is lost to a screen reader. */
  function githubLink(href, label) {
    return (
      '<a class="icon-link" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"' +
      ' aria-label="' + esc(label) + '" title="' + esc(label) + '">' +
      '<svg viewBox="0 0 16 16" width="19" height="19" aria-hidden="true" focusable="false">' +
      '<path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>' +
      "</svg></a>"
    );
  }

  function cardProject(it) {
    /* The whole card is the link to the detail page, not a "Details" button beside the title.
       The anchor stays on the title and stretches over the card with a pseudo-element. */
    var title = esc(f(it, "title"));
    if (it.url) {
      title = '<a class="card-link" href="' + BASE + esc(loc(it.url)) + '">' + title + "</a>";
    }
    /* The home card shows no repository link at all; the repository lives on the detail page (user request, 2026-12-16). */
    return (
      '<div class="dated-card"><article class="content-card' + (it.url ? " is-linked" : "") + '">' +
      /* The gradient banner above the title is gone, as on the other cards (user request, 2026-12-10). */
      '<div class="card-content"><div class="project-top"><div>' +
      /* The tags from the right rail also sit on each card, after where the work came from (user request, 2026-12-11). */
      '<div class="card-chips"><span class="card-source author notranslate">' + esc(it.authors) + "</span>" +
      /* The source is also the first tag, so it is skipped here to keep it from showing twice. */
      (it.tags || []).filter(function (t) { return t !== it.authors; }).map(function (t) { return '<span class="kind-pill notranslate">' + esc(t) + "</span>"; }).join("") + "</div>" +
      '<h3 class="card-title notranslate">' + title + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + phaseTag(it.phase) + "</span>" +
      "</div></div>" +
      /* The stack chips moved to each project's own page (user request, 2026-11-26), and stay off the cards (user request, 2026-12-27). */
      '<div class="detail-block"><p>' + esc(f(it, "desc")) + "</p></div>" +
      "</div></article></div>"
    );
  }

  /* Open Source rows link the pull request itself, since the merged change is the evidence.
     A case study under Writing, when one exists, is a second link beside the row, not inside it. */

  /* The kind is drawn like the tag filter above the list, so the row keeps the site's look (user decision, 2026-12-08).
     Projects label the same kind differently (kind/bug, bug, [Bugfix]), so one name per kind is used here. */
  function kindChip(it) {
    return it.kind ? '<span class="kind-pill notranslate">' + esc(it.kind) + "</span>" : "";
  }

  /* The #number sits at the right end of the title and links the pull request or issue itself (user request, 2026-12-10). */
  function numLink(it) {
    return it.number && it.github ? " " + ext(it.github, "pr-num notranslate", "#" + it.number) : "";
  }

  /* On the Open Source page every row says what kind of work it is: Merged, Testing or Feedback (user request, 2026-12-10). */
  function typeChip(it) {
    return it.ossType ? '<span class="kind-pill notranslate">' + esc(it.ossType) + "</span>" : "";
  }

  function prChips(it) {
    return '<span class="card-chips">' +
      '<span class="card-source project notranslate">' + esc(it.repo) + "</span>" + typeChip(it) + kindChip(it) + "</span>";
  }

  function ext(url, cls, text) {
    return '<a class="' + cls + '" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
  }

  /* The title is one link stretched over the row, so a click anywhere opens the detail.
     The #number moved out of the title into the chip row (user request, 2026-12-10). */
  function prTitle(it, href, title) {
    var internal = href.indexOf("http") !== 0;
    var link = internal ? '<a class="row-link" href="' + BASE + esc(loc(href)) + '">' + esc(title) + "</a>" : ext(href, "row-link", esc(title));
    return '<h2 class="entry-title notranslate">' + link + numLink(it) + "</h2>";
  }

  /* The date sits under the title as year and month, as on the other lists (user request, 2026-12-08). */
  function prDate(it) {
    return '<span class="card-date pr-date notranslate">' + esc(dateLabel(it, true)) + "</span>";
  }

  /* A merged row opens its case study when there is one, and the pull request otherwise. */
  function cardPR(it) {
    var desc = f(it, "desc");
    return (
      '<div class="entry-wrap pr-row"><div class="entry-row">' +
      '<div class="entry-meta">' + prChips(it) + "</div>" +
      '<div class="entry-main">' + prTitle(it, it.post || it.github, it.title) + prDate(it) +
      (desc ? '<p class="entry-desc">' + esc(desc) + "</p>" : "") + "</div></div></div>"
    );
  }

  /* A Testing or Feedback row opens my own comment or review, since that is what I did.
     The pull request, its change and its numbers stay its author's, so the author is named under the title.
     Co-authored marks a row whose pull request carries commits I wrote or a Co-authored-by trailer for me. */
  /* A row carries at most one role chip, and the target's state stays on GitHub (user decision, 2026-12-16).
     Co-authored marks my commit in the PR, and Review marks a GitHub review or approval. */
  function roleChip(it) {
    var role = it.coauthored ? "Co-authored" : it.review ? "Review" : "";
    return role ? '<span class="kind-pill notranslate">' + role + "</span>" : "";
  }

  function cardContrib(it) {
    return (
      '<div class="entry-wrap pr-row"><div class="entry-row">' +
      '<div class="entry-meta"><span class="card-chips"><span class="card-source project notranslate">' + esc(it.repo) + "</span>" + typeChip(it) +
      roleChip(it) + "</span></div>" +
      '<div class="entry-main">' + prTitle(it, it.post || it.evidence, f(it, "title")) + prDate(it) +
      '<p class="entry-desc">' + esc(f(it, "desc")) + "</p></div></div></div>"
    );
  }

  /* The Open Source page shows one list instead of four sections under their own heads (user request, 2026-12-10).
     The title counts every row, and the line under it counts each kind and filters by it.
     The tag row holds projects only, so a kind and a project together list the rows that match both.
     The tag row lists each repository by its full owner/repo name (user request, 2026-12-10). */
  var OSS_PARTS = [["opensource", "Merged"], ["osstesting", "Testing"], ["ossfeedback", "Feedback"]];
  window.buildOpenSourceAll = function () {
    if (DATA.ossall) return "ossall";
    var items = [];
    OSS_PARTS.forEach(function (p) {
      (DATA[p[0]] ? DATA[p[0]].items : []).forEach(function (it) {
        items.push(Object.assign({}, it, { ossType: p[1], tags: [it.repo.split("/")[0], it.repo] }));
      });
    });
    items.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    DATA.ossall = { items: items };
    return "ossall";
  };

  window.renderOpenSourceKinds = function (el, list) {
    if (!el || !DATA.ossall || !list) return;
    var cur = "";
    /* The home kind links open this page as ?kind=Merged, so the list starts on that kind. */
    var wantKind = urlParam("kind");
    if (OSS_PARTS.some(function (p) { return p[1] === wantKind; })) cur = wantKind;
    /* An All button leads the row, so a reader who opened one kind can return to every row (user request, 2026-12-11). */
    var allOn = !cur;
    el.innerHTML = '<button type="button" class="facet oss-kind' + (allOn ? " active" : "") + '" data-kind="" aria-pressed="' + allOn + '">' +
      '<span class="facet-label">All</span><span class="n">' + DATA.ossall.items.length + "</span></button>" +
      OSS_PARTS.map(function (p) {
      var n = DATA.ossall.items.filter(function (it) { return it.ossType === p[1]; }).length;
      var on = p[1] === cur;
      return n ? '<button type="button" class="facet oss-kind' + (on ? " active" : "") + '" data-kind="' + esc(p[1]) + '" aria-pressed="' + on + '">' +
        '<span class="facet-label">' + esc(p[1]) + '</span><span class="n">' + n + "</span></button>" : "";
    }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-kind]");
      if (!b) return;
      var k = b.getAttribute("data-kind");
      cur = k && cur !== k ? k : "";
      var bs = el.querySelectorAll("[data-kind]");
      for (var i = 0; i < bs.length; i++) {
        var on = bs[i].getAttribute("data-kind") === cur;
        bs[i].classList.toggle("active", on);
        bs[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
      list.redraw();
    });
    /* The kind counts follow the organization or repository chosen in the right rail (user request, 2026-12-11).
       A kind with nothing under that choice is disabled, so it never opens an empty list. */
    function syncKindCounts() {
      var tag = list.currentTag ? list.currentTag() : "";
      var pool = DATA.ossall.items.filter(function (it) { return !tag || it.tags.indexOf(tag) !== -1; });
      var bs = el.querySelectorAll("[data-kind]");
      for (var i = 0; i < bs.length; i++) {
        var k = bs[i].getAttribute("data-kind");
        var c = k ? pool.filter(function (it) { return it.ossType === k; }).length : pool.length;
        var n = bs[i].querySelector(".n");
        if (n) n.textContent = String(c);
        bs[i].disabled = c === 0 && !bs[i].classList.contains("active");
      }
    }
    if (list.onDraw) list.onDraw(syncKindCounts);
    syncKindCounts();
    if (cur) setTimeout(function () { list.redraw(); }, 0);
    return function (it) { return !cur || it.ossType === cur; };
  };

  /* Writing, Work and News get the same top-level row of buttons as Open Source (user decision, 2026-12-16).
     Each button is one category that every item has at most one of, so one active button reads as one choice.
     cats is a list of [label, test]; the row returns the filter that renderSection applies through preFilter. */
  window.renderCategoryPills = function (el, list, items, cats) {
    if (!el || !list || !items) return null;
    var cur = -1;
    var allLabel = { ko: "All", ja: "All", en: "All" }[LANG] || "All";
    el.innerHTML = '<button type="button" class="facet oss-kind active" data-cat="-1" aria-pressed="true">' +
      '<span class="facet-label">' + esc(allLabel) + '</span><span class="n">' + items.length + "</span></button>" +
      cats.map(function (c, i) {
        return '<button type="button" class="facet oss-kind" data-cat="' + i + '" aria-pressed="false">' +
          '<span class="facet-label">' + esc(c[0]) + '</span><span class="n">0</span></button>';
      }).join("");
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      var k = +b.getAttribute("data-cat");
      cur = k >= 0 && cur !== k ? k : -1;
      /* While the rail is on All, the address names the chosen button, so a reload opens the same list.
         A rail tag already in the address is left alone. */
      if (!(list.currentTag && list.currentTag())) {
        try {
          var u = new URL(location.href);
          if (cur >= 0) u.searchParams.set("tag", cats[cur][0]); else u.searchParams.delete("tag");
          history.replaceState(history.state, "", u.pathname + u.search + u.hash);
        } catch (err) { /* the list still changes */ }
      }
      var bs = el.querySelectorAll("[data-cat]");
      for (var i = 0; i < bs.length; i++) {
        var on = +bs[i].getAttribute("data-cat") === cur;
        bs[i].classList.toggle("active", on);
        bs[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
      list.redraw();
    });
    /* The counts follow the tag chosen in the right rail, and an empty category is disabled, as on Open Source. */
    function sync() {
      var tag = list.currentTag ? list.currentTag() : "";
      var pool = items.filter(function (it) { return !tag || (it.tags || []).indexOf(tag) !== -1; });
      var bs = el.querySelectorAll("[data-cat]");
      for (var i = 0; i < bs.length; i++) {
        var k = +bs[i].getAttribute("data-cat");
        var c = k < 0 ? pool.length : pool.filter(cats[k][1]).length;
        var n = bs[i].querySelector(".n");
        if (n) n.textContent = String(c);
        bs[i].disabled = c === 0 && !bs[i].classList.contains("active");
      }
    }
    if (list.onDraw) list.onDraw(sync);
    sync();
    /* A ?tag= link from another page whose tag names one of these buttons turns that button on (user report, 2026-12-16).
       Without this the rail chip lit up while the button row still said All.
       The rail goes back to All, and the address keeps the tag so a reload opens the same list. */
    var want = urlParam("tag");
    var wi = -1;
    cats.forEach(function (c, i) { if (c[0] === want) wi = i; });
    if (wi >= 0) {
      cur = wi;
      var bs0 = el.querySelectorAll("[data-cat]");
      for (var j = 0; j < bs0.length; j++) {
        var on0 = +bs0[j].getAttribute("data-cat") === cur;
        bs0[j].classList.toggle("active", on0);
        bs0[j].setAttribute("aria-pressed", on0 ? "true" : "false");
      }
      /* The page assigns the returned filter only after this call returns, so the redraw waits one tick. */
      setTimeout(function () {
        if (list.selectTag) list.selectTag("All");
        try {
          var u = new URL(location.href);
          u.searchParams.set("tag", want);
          history.replaceState(history.state, "", u.pathname + u.search + u.hash);
        } catch (e) { /* the list is still filtered */ }
        list.redraw();
      }, 0);
    }
    return function (it) { return cur < 0 || cats[cur][1](it); };
  };
  window.newsStatusLabel = function (k) { var l = STATUS_L[k]; return l ? (l[LANG] || l.en) : k; };

  function cardOss(it) {
    return it.ossType === "Merged" ? cardPR(it) : cardContrib(it);
  }

  /* The home page keeps cards rather than list rows (user decision, 2026-12-10).
     Inside, a card follows a list row: chips, the pull request title, the date, then the summary (user request, 2026-12-10). */
  function cardPRFeatured(it) {
    /* The title links the detail and stretches over the card; the #number at its right end links GitHub (user request, 2026-12-10).
       The two links sit side by side, because an anchor inside an anchor is invalid. */
    var href = it.post ? BASE + esc(loc(it.post)) : esc(it.github);
    var title = '<a class="row-link" href="' + href + '"' + (it.post ? "" : ' target="_blank" rel="noopener noreferrer"') + ">" + esc(it.title) + "</a>";
    return (
      '<div class="dated-card pr-card"><div class="mini-line-card pr-card-body">' +
      '<span class="card-chips"><span class="card-source project notranslate">' + esc(it.repo) + "</span>" + kindChip(it) + "</span>" +
      '<h3 class="notranslate">' + title + numLink(it) + "</h3>" +
      '<span class="card-date notranslate">' + esc(dateLabel(it, true)) + "</span>" +
      "<p>" + esc(f(it, "desc")) + "</p></div></div>"
    );
  }



  window.renderOpenSourceFeatured = function (el) {
    if (!el || !DATA.opensource) return;
    el.innerHTML = DATA.opensource.items
      .filter(function (it) { return it.rank; })
      .sort(function (a, b) { return a.rank - b.rank; })
      .map(cardPRFeatured).join("");
  };

  /* 목록 검색(사용자 결정, 2026-12-10: 제목 줄 오른쪽 1안).
     이미 받은 매니페스트에서 지금 언어의 제목과 설명, 태그, 저장소 이름과 번호를 찾는다.
     NFKC 로 전각과 반각, 대소문자를 맞추고, 단어가 여럿이면 모두 들어 있는 항목만 남긴다.
     한 페이지에 목록이 여럿이면(Open Source) 검색창 하나가 모든 목록을 함께 거른다. */
  var SEARCH_L = ({
    ko: { ph: "검색", label: "검색", n: "{n}건", none: "맞는 항목이 없습니다." },
    ja: { ph: "検索", label: "検索", n: "{n}件", none: "一致する項目がありません。" }
  })[LANG] || { ph: "Search", label: "Search", n: "{n} results", none: "No matches." };
  /* Every list's search box says only 검색, 検索 or Search (user request, 2026-12-10). */

  function norm(v) {
    v = String(v == null ? "" : v);
    if (v.normalize) v = v.normalize("NFKC");
    return v.toLowerCase().replace(/\s+/g, " ").trim();
  }

  function haystack(it) {
    if (it._q === undefined) {
      it._q = norm([f(it, "title"), f(it, "desc"), (it.tags || []).join(" "), it.sourceLabel, it.source,
        it.repo, it.number ? "#" + it.number : "", it.kind, it.author].filter(Boolean).join(" "));
    }
    return it._q;
  }

  var SEARCH = { lists: [], q: "", tokens: [], box: null };

  function matches(it) {
    if (!SEARCH.tokens.length) return true;
    var h = haystack(it);
    for (var i = 0; i < SEARCH.tokens.length; i++) if (h.indexOf(SEARCH.tokens[i]) === -1) return false;
    return true;
  }

  /* Reads one query parameter from the address, or "" when it is missing or badly encoded. */
  function urlParam(name) {
    try {
      var m = new RegExp("[?&]" + name + "=([^&]+)").exec(location.search);
      return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
    } catch (e) { return ""; }
  }
  window.urlParam = urlParam;

  /* Escapes a value for use inside a quoted CSS attribute selector. */
  function cssEsc(v) { return String(v).replace(/["\\]/g, "\\$&"); }

  function emptyNote() { return '<p class="search-empty">' + esc(SEARCH_L.none) + "</p>"; }

  function applySearch() {
    var total = 0;
    SEARCH.lists.forEach(function (fn) { total += fn(); });
    var st = SEARCH.box && SEARCH.box.querySelector(".search-status");
    if (st) st.textContent = SEARCH.q ? SEARCH_L.n.replace("{n}", total) : "";
  }

  function setQuery(q, syncUrl) {
    SEARCH.q = q;
    SEARCH.tokens = norm(q).split(" ").filter(Boolean);
    applySearch();
    if (syncUrl && window.history && history.replaceState) {
      try {
        var u = new URL(location.href);
        if (q.trim()) u.searchParams.set("q", q.trim()); else u.searchParams.delete("q");
        history.replaceState(history.state, "", u.pathname + u.search + u.hash);
      } catch (e) { /* 주소를 못 고쳐도 검색은 된다 */ }
    }
  }

  /* 페이지 머리(.page-hero)에 검색창을 한 번만 단다.
     목록 화면이 아니면(홈 미리보기) 달지 않는다. */
  function mountSearch(anchorEl) {
    if (SEARCH.box) return SEARCH.box;
    var page = anchorEl && anchorEl.closest && anchorEl.closest(".container");
    var hero = page && page.querySelector(".page-hero");
    var h1 = hero && hero.querySelector("h1");
    if (!h1) return null;
    var box = document.createElement("div");
    box.className = "list-search notranslate";
    box.setAttribute("role", "search");
    box.innerHTML =
      '<label class="search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>' +
      '<input type="search" autocomplete="off" spellcheck="false" placeholder="' + esc(SEARCH_L.ph) + '" aria-label="' + esc(SEARCH_L.label) + '">' +
      '<kbd aria-hidden="true">/</kbd></label>' +
      '<p class="search-status" role="status" aria-live="polite"></p>';
    h1.parentNode.insertBefore(box, h1.nextSibling);
    hero.classList.add("has-search");
    SEARCH.box = box;

    var input = box.querySelector("input");
    var timer = null, composing = false;
    function later() { clearTimeout(timer); timer = setTimeout(function () { setQuery(input.value, true); }, 120); }
    input.addEventListener("compositionstart", function () { composing = true; });
    input.addEventListener("compositionend", function () { composing = false; later(); });
    input.addEventListener("input", function (e) { if (!composing && !e.isComposing) later(); });
    input.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || e.isComposing || composing) return;
      if (input.value) { input.value = ""; clearTimeout(timer); setQuery("", true); }
      else input.blur();
    });
    /* `/` 로 검색창에 간다.
       다른 입력칸에 쓰는 중이면 가로채지 않는다. */
    document.addEventListener("keydown", function (e) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      var t = e.target, tag = t && t.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
      e.preventDefault();
      input.focus();
    });

    var q0 = "";
    try { q0 = new URLSearchParams(location.search).get("q") || ""; } catch (e) { /* 무시 */ }
    if (q0) { input.value = q0; SEARCH.q = q0; SEARCH.tokens = norm(q0).split(" ").filter(Boolean); }
    return box;
  }

  var CARDS = { mini: cardMini, article: cardArticle, news: cardNews, project: cardProject, pr: cardPR, oss: cardOss };

  /* Generic renderer.
     opts: { card, limit (0=all), tagRow (element|null), allLabel }
       allLabel: label for the leading "show-all" button ("Recent"/"All"/"Main Project"…)
                 pass null/false to omit it (only the real tags are shown). */
  function newsByYear(items) {
    var out = "", i = 0;
    NEWS_NO_YEAR = true;
    while (i < items.length) {
      var y = String(items[i].date || "").slice(0, 4), j = i;
      while (j < items.length && String(items[j].date || "").slice(0, 4) === y) j++;
      out += '<h3 class="news-year notranslate">' + esc(y) + "</h3>" +
        items.slice(i, j).map(function (it) { return cardNews(it); }).join("");
      i = j;
    }
    NEWS_NO_YEAR = false;
    return out;
  }

  function render(key, cardsEl, opts) {
    var sec = DATA[key];
    if (!sec || !cardsEl) return;
    opts = opts || {};
    var limit = opts.limit || 0;
    var card = CARDS[opts.card] || cardMini;
    var tagRowEl = opts.tagRow || null;
    var hasAll = !(opts.allLabel === null || opts.allLabel === false);
    var allLabel = hasAll ? (opts.allLabel || "Recent") : null;

    /* opts.preFilter narrows the items before the tag row and the search, and can change later.
       The Open Source page uses it for the kind line under the title (user request, 2026-12-10). */
    var pre = opts.preFilter || null;
    function base() { return pre ? sec.items.filter(pre) : sec.items; }

    var tagList = tagsOf(sec.items);
    var initial = hasAll ? allLabel : (tagList[0] || null);
    /* opts.tag 가 있고 그 태그가 붙은 항목이 하나라도 있을 때만 그 태그로 시작한다.
       하나도 없으면 비어 보이는 목록 대신 최신 항목으로 되돌린다. */
    if (opts.tag && tagList.indexOf(opts.tag) !== -1) initial = opts.tag;

    /* 기사에서 `?tag=Performance` 로 넘어오면 그 태그를 켠 채로 연다. 링크를 눌렀는데 전체
       목록이 나오면 "누른 것이 안 먹었나"를 다시 확인하게 된다. 없는 태그면 무시한다. */
    var wanted = urlParam("tag");
    if (wanted && tagList.indexOf(wanted) !== -1) initial = wanted;

    /* 태그는 **제목 아래 버튼 줄**로 그린다(사용자 지시, 2026-09-12).
       가로로 밀지 않고 폭이 차면 다음 줄로 넘긴다.
       묶음 이름은 CSS 에서 숨기고 태그만 잇는다(사용자 지시, 2026-12-10).
       홈에는 태그 줄 자체가 없다 — 미리보기 5건에 필터는 번잡하기만 하다. */

    function countOf(tag) {
      if (tag === allLabel) return base().length;
      return base().filter(function (it) { return (it.tags || []).indexOf(tag) !== -1; }).length;
    }

    function facetRow(t, active, label) {
      return (
        '<button type="button" class="facet' + (active ? " active" : "") + (t === allLabel ? " facet-all" : "") + '" data-tag="' + esc(t) + '">' +
        '<span class="facet-label">' + esc(label || t) + "</span>" +
        '<span class="n">' + countOf(t) + "</span></button>"
      );
    }

    // 아무것도 걸러내지 못하는 레일은 숨긴다. 태그가 없거나(항목에 tags가 없음), 있어도 모든
    // 태그가 전체 건수와 같으면(News의 #2026처럼 연도 하나뿐) 눌러도 목록이 그대로다 —
    // 고를 것이 없는 필터는 자리만 차지하고 "여기서 뭘 고르지"를 매번 다시 묻게 만든다.
    var narrows = tagList.some(function (t) { return countOf(t) < sec.items.length; });
    if (tagRowEl && !narrows) {
      tagRowEl.hidden = true;
      var browse = tagRowEl.closest && tagRowEl.closest(".section-browse");
      if (browse) browse.classList.add("no-facets");
      // 레일이 없으면 본문을 바깥으로 밀 이유도 없다 — 컨테이너에도 표시해 CSS가 밀기를 끈다.
      var page = tagRowEl.closest && tagRowEl.closest(".container");
      if (page) page.classList.add("no-facets");
    } else if (tagRowEl) {
      // 섹션이 tagGroups를 선언하면 그 순서·묶음대로, 아니면 한 덩어리로 그린다.
      var groups = sec.tagGroups || null;
      /* 대소문자를 가리지 않는 문자순이다.
         같은 이름이 대소문자만 다르면 원래 문자열 순서로 정한다. */
      /* Year tags such as News years list the newest year first (user decision, 2026-12-10). */
      function byName(a, b) {
        if (/^\d{4}$/.test(a) && /^\d{4}$/.test(b)) return b < a ? -1 : b > a ? 1 : 0;
        return a.localeCompare(b, "en", { sensitivity: "base" }) || (a < b ? -1 : a > b ? 1 : 0);
      }
      var html = hasAll ? facetRow(allLabel, initial === allLabel) : "";
      if (opts.railGroups) {
        /* The Open Source rail lists each GitHub organization with its repositories under it (user decision, 2026-12-10).
           A group opens when it or one of its repositories is chosen. */
        var orgs = tagList.filter(function (t) { return t.indexOf("/") < 0; }).sort(byName);
        html += orgs.map(function (org) {
          var repos = tagList.filter(function (t) { return t.indexOf(org + "/") === 0; }).sort(byName);
          var open = initial === org || repos.indexOf(initial) !== -1;
          return '<div class="rail-group' + (open ? " open" : "") + '">' + facetRow(org, initial === org) +
            '<div class="rail-repos">' + repos.map(function (r) { return facetRow(r, initial === r, r.slice(org.length + 1)); }).join("") +
            "</div></div>";
        }).join("");
      } else if (groups) {
        var placed = {};
        /* 이 줄은 **카테고리**다(사용자 지시, 2026-09-12). 용어 노트의 `Term` 처럼 태그 하나가
           항목 하나인 묶음은 고를 것이 없으므로 버튼으로 내지 않는다. 태그 자체는 남아 있어서
           `?tag=` 주소로는 그대로 걸린다. */
        var shown = sec.facetGroups
          ? Object.keys(groups).filter(function (n) { return sec.facetGroups.indexOf(n) !== -1; })
          : Object.keys(groups);
        /* 숨긴 묶음의 태그가 아래 Other로 새지 않게 미리 자리를 잡아 둔다. */
        Object.keys(groups).forEach(function (n) {
          groups[n].forEach(function (t) { placed[t] = 1; });
        });
        /* All 다음의 태그는 묶음을 나누지 않고 이름의 문자순으로 한 줄에 잇는다(사용자 지시, 2026-12-10).
           묶음 이름은 화면에 내지 않으므로 묶음 순서를 지켜도 읽는 사람에게 보이는 기준이 없다.
           숨긴 묶음의 태그는 여기에도 넣지 않는다. */
        var visible = {};
        shown.forEach(function (name) {
          groups[name].forEach(function (t) { visible[t] = 1; });
        });
        tagList.forEach(function (t) { if (!placed[t]) visible[t] = 1; });
        /* The rail lists every shown tag in one run, sorted by name, with no group headings (user request, 2026-12-11, replacing the grouped rail of the same day). */
        html += '<div class="facet-group">' +
          Object.keys(visible).filter(function (t) { return tagList.indexOf(t) !== -1; }).sort(byName)
            .map(function (t) { return facetRow(t, t === initial); }).join("") + "</div>";
      } else {
        html += '<div class="facet-group">' +
                tagList.slice().sort(byName)
                  .map(function (t) { return facetRow(t, t === initial); }).join("") + "</div>";
      }
      tagRowEl.innerHTML = html;

      /* 세로 휠로도 밀 수 있게 한다. 트랙패드에는 가로 제스처가 있지만 마우스 휠에는 없어서,
         칩이 잘려 보여도 미는 방법을 못 찾는다. 양 끝에 닿으면 가로채지 않고 페이지에 돌려준다 —
         가로채 버리면 목록 화면에서 휠이 멈춘 것처럼 보인다. */
      tagRowEl.addEventListener("wheel", function (e) {
        if (!e.deltaY || e.shiftKey) return;
        var max = tagRowEl.scrollWidth - tagRowEl.clientWidth;
        if (max <= 0) return;
        var next = tagRowEl.scrollLeft + e.deltaY;
        if (next < 0 || next > max) return;
        e.preventDefault();
        tagRowEl.scrollLeft = next;
      }, { passive: false });
    }

    var curTag = initial;
    // Other controls on the page can listen for each redraw through the list's onDraw method.
    var drawListeners = [];
    function draw(tag) {
      curTag = tag;
      drawListeners.forEach(function (fn) { fn(); });
      var items = sortItems(base());
      if (tag && tag !== allLabel) {
        items = items.filter(function (it) { return (it.tags || []).indexOf(tag) !== -1; });
      }
      if (tagRowEl) items = items.filter(matches);
      /* A home section can show hand-picked items in a set order instead of the newest (user request, 2026-12-11). */
      if (opts.featured) {
        var ranked = items.filter(function (it) { return it.homeRank; })
          .sort(function (a, b) { return a.homeRank - b.homeRank; });
        if (ranked.length) items = ranked;
      }
      if (limit > 0) items = items.slice(0, limit);
      /* On a list page the +N beside the title counts what the filter and the search leave (user report, 2026-12-11).
         It used to keep the full total, so a filtered list looked unfiltered. */
      if (tagRowEl) {
        var headCount = document.querySelector(".page-hero h1 .count");
        if (headCount) {
          headCount.textContent = items.length;
          headCount.setAttribute("data-live", items.length);
          // Some list pages write the full total right after this first draw, so the latest filtered count is written again once they are done.
          setTimeout(function () { headCount.textContent = headCount.getAttribute("data-live"); }, 0);
        }
      }
      /* The News page groups All under large pink year headings, without a count beside them (user decisions, 2026-12-11).
         A year chip already shows one year, so the headings appear only under All. */
      if (opts.card === "news" && tagRowEl && tag === allLabel && items.length) {
        cardsEl.innerHTML = newsByYear(items);
        return items.length;
      }
      cardsEl.innerHTML = items.length || !SEARCH.q || !tagRowEl ? items.map(card).join("") : emptyNote();
      return items.length;
    }

    /* 목록 화면(태그 줄이 있는 곳)에만 검색창을 단다.
       태그와 검색어는 둘 다 맞는 항목만 남긴다. */
    if (tagRowEl && mountSearch(tagRowEl)) {
      SEARCH.lists.push(function () { return draw(curTag); });
      // On a list page with a right rail the search box heads the rail (user decision, 2026-12-10).
      if (SEARCH.box && tagRowEl.closest(".rail-browse")) {
        /* Below 1120px the rail becomes a chip row that slides sideways on a phone, so the box sits just above that row instead of inside it (user request, 2026-12-11). */
        var wide = window.matchMedia ? window.matchMedia("(min-width: 1120px)") : null;
        var placeSearch = function () {
          if (!wide || wide.matches) tagRowEl.insertBefore(SEARCH.box, tagRowEl.firstChild);
          else tagRowEl.parentNode.insertBefore(SEARCH.box, tagRowEl);
        };
        placeSearch();
        if (wide && wide.addEventListener) wide.addEventListener("change", placeSearch);
        var hero = document.querySelector(".page-hero.has-search");
        if (hero) hero.classList.remove("has-search");
      }
    }

    if (tagRowEl) {
      tagRowEl.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-tag]");
        if (!btn) return;
        var t = btn.getAttribute("data-tag");
        /* Clicking the chosen tag again lets it go, as the buttons under the title do (user report, 2026-12-16).
           A repository goes back to its organization, and an organization or a plain tag goes back to All, which closes its group. */
        if (hasAll && t === curTag && t !== allLabel) {
          var grp = opts.railGroups && btn.closest(".rail-group");
          var head = grp && grp.querySelector(".facet[data-tag]");
          t = head && head !== btn ? head.getAttribute("data-tag") : allLabel;
        }
        selectTag(t, { scroll: true, syncUrl: true });
      });
    }

    /* The one method every way of choosing a tag goes through (user request, 2026-12-11).
       A rail click, a ?tag= link from an article, and a page restored by the browser's back button all call it.
       It marks the rail, opens the chip's group, redraws the list, and so updates the title count and any onDraw listener. */
    function selectTag(tag, how) {
      how = how || {};
      if (!tag || (tagRowEl && !tagRowEl.querySelector('[data-tag="' + cssEsc(tag) + '"]'))) tag = initial;
      var btn = null;
      if (tagRowEl) {
        var bs = tagRowEl.querySelectorAll(".facet[data-tag]");
        for (var i = 0; i < bs.length; i++) {
          var on = bs[i].getAttribute("data-tag") === tag;
          bs[i].classList.toggle("active", on);
          if (on) btn = bs[i];
        }
        if (opts.railGroups && btn) {
          var gs = tagRowEl.querySelectorAll(".rail-group");
          var mine = btn.closest(".rail-group");
          for (var g = 0; g < gs.length; g++) gs[g].classList.toggle("open", gs[g] === mine);
        }
        /* 누른 칩이 줄 밖으로 반쯤 걸쳐 있으면 안으로 끌어 온다. */
        if (how.scroll && btn && btn.scrollIntoView) btn.scrollIntoView({ inline: "nearest", block: "nearest" });
      }
      if (SEARCH.q && tagRowEl) { curTag = tag; applySearch(); } else draw(tag);
      // The address keeps the chosen tag, so a reload or a shared link opens the same list.
      if (how.syncUrl && tagRowEl && window.history && history.replaceState) {
        try {
          var u = new URL(location.href);
          if (tag && tag !== allLabel) u.searchParams.set("tag", tag); else u.searchParams.delete("tag");
          history.replaceState(history.state, "", u.pathname + u.search + u.hash);
        } catch (e) { /* 주소를 못 고쳐도 목록은 바뀐다 */ }
      }
    }

    selectTag(initial);

    /* A list page the browser restores from its back-forward cache keeps its old state, so it is chosen again from the address. */
    if (tagRowEl) {
      window.addEventListener("pageshow", function (e) {
        if (e.persisted) selectTag(urlParam("tag") || initial);
      });
    }

    /* Redraw after preFilter changed: the tag counts follow the narrowed items, then the list. */
    return {
      /* The tag chosen in the rail, or an empty string when All is on. */
      currentTag: function () { return curTag === allLabel ? "" : (curTag || ""); },
      /* Chooses a tag from outside the list, the same way a rail click does. */
      selectTag: function (tag) { selectTag(tag, { scroll: true, syncUrl: true }); },
      /* Calls fn after every redraw, so a control can keep its own counts in step with the list. */
      onDraw: function (fn) { drawListeners.push(fn); },
      redraw: function () {
        if (tagRowEl) {
          var bs = tagRowEl.querySelectorAll(".facet");
          for (var i = 0; i < bs.length; i++) {
            var n = bs[i].querySelector(".n");
            var c = countOf(bs[i].getAttribute("data-tag"));
            if (n) n.textContent = String(c);
            // A tag with no row under the chosen kind cannot be picked, so it never opens an empty list.
            bs[i].disabled = c === 0 && !bs[i].classList.contains("active");
          }
        }
        if (SEARCH.q) applySearch(); else draw(curTag);
      }
    };
  }

  window.renderSection = render;

  /* Convenience wrappers (Home uses #Recent, index pages use #All). */
  window.renderHomeSection = function (key, cardsEl, limit, tag) {
    render(key, cardsEl, { card: "mini", limit: limit || 5, allLabel: "Recent", tag: tag, featured: true });
  };
  window.renderGrid = function (key, gridEl, tagRowEl) {
    render(key, gridEl, { card: "article", limit: 0, tagRow: tagRowEl, allLabel: "All" });
  };

  /* 기사 왼쪽 레일.
     오른쪽은 이 글 안을 오가는 목차이고 왼쪽은 **이 글 밖으로** 나가는 길이다 —
     같은 주제의 다른 글과 같은 프로젝트의 다른 글. 글 끝에 붙이면 끝까지 읽은 사람만 보지만,
     레일에 두면 읽는 도중에도 "이 얘기 딴 데서 더 봤나"에 답할 수 있다.

     slug는 언어 접미사를 뗀 이름이다(`slow-screens-1-volume-list`). 한국어판에서 눌러도
     lang.js가 저장된 언어 선호를 보고 손으로 쓴 판으로 데려간다. */
  window.renderArticleAside = function (el, key, slug) {
    if (!el || !DATA[key]) return;
    var items = DATA[key].items;
    var me = null;
    for (var i = 0; i < items.length; i++) {
      /* 한국어판만 있는 글은 주소가 `.ko.html` 로 끝나므로 언어 접미사를 떼고 비교한다.
         그러지 않으면 그런 글 9편의 레일이 통째로 비었다(2026-12-12). */
      if (items[i].url && items[i].url.split("/").pop().replace(/\.(ko|ja)\.html$/, ".html") === slug + ".html") { me = items[i]; break; }
    }
    /* ⚠️ 용어 노트의 **하위 쪽은 목록 데이터에 없다.** 카드로 뜨는 것은 용어 9개뿐이고
       02.. 쪽은 나무에만 있다. 여기서 돌아가 버리면 하위 쪽의 레일이 통째로 비어 버린다.
       나무는 `me` 가 없어도 그릴 수 있으므로, 노트는 그냥 지나간다. */
    if (!me && key !== "notes") return;   // 데이터에 없는 글이면 레일을 그리지 않는다.

    /* 레일 제목은 **읽는 사람의 언어**를 따른다. 페이지 언어를 따르게 두면, 한국어 독자가
       한국어판이 없는 영문 글을 볼 때 메뉴는 한국어인데 이 레일만 영어로 남는다. */
    var lang = LANG || (document.documentElement.lang || "en").slice(0, 2);
    var L = ({
      ko: { tags: "Tags", more: "Related", stack: "Stack" },
      ja: { tags: "Tags", more: "Related", stack: "Stack" }
    })[lang] || { tags: "Tags", more: "Related", stack: "Stack" };

    var html = "";

    /* 노트 쪽에는 **노트 나무**를 맨 위에 둔다. <details> 라 JavaScript 없이도 펴고 접힌다.
       한 항목이 여러 쪽이다 — 01 개요, 02.. 주제별 쪽. 나무의 항목은 앵커가 아니라 **주소**다.
       ⚠️ 라벨을 「용어」라고 불렀었다. 노트에는 원리·자격증·컨퍼런스도 들어오므로 그 이름이
       칸을 좁게 만들었다(사용자 지시, 2026-09-12). */
    if (key === "notes" && NOTES_NAV) {
      var treeLabel = ({ ko: "Note", ja: "Note" })[lang] || "Notes";
      var slugs = [];
      for (var k in NOTES_NAV) if (NOTES_NAV.hasOwnProperty(k)) slugs.push(k);
      slugs.sort(function (a, b) {
        var ta = (NOTES_NAV[a][lang] || NOTES_NAV[a].en).t;
        var tb = (NOTES_NAV[b][lang] || NOTES_NAV[b].en).t;
        return ta.localeCompare(tb);
      });
      /* 노트는 분야별로 묶는다(사용자 지시, 2026-12-24 「태그 기준으로 분류 … 그 안에서 문자순」).
         분야는 목록 데이터에서 그 노트의 마지막 태그다.
         목록 데이터에 없는 노트는 「기타」로 맨 끝에 둔다. */
      var FIELD_ORDER = ["Inference", "Kubernetes", "Infrastructure", "Backend", "Testing", "Robotics"];
      var fieldOf = {};
      (DATA.notes ? DATA.notes.items : []).forEach(function (it) {
        var m = (it.url || "").match(/notes\/([^\/]+?)(?:\.(?:ko|ja))?\.html$/);
        if (m && it.tags && it.tags.length) fieldOf[m[1]] = it.tags[it.tags.length - 1];
      });
      var otherLabel = ({ ko: "기타", ja: "その他" })[lang] || "Other";
      var groups = {};
      slugs.forEach(function (sl) {
        var g = fieldOf[sl] || otherLabel;
        (groups[g] = groups[g] || []).push(sl);
      });
      var order = FIELD_ORDER.filter(function (g) { return groups[g]; });
      Object.keys(groups).forEach(function (g) { if (order.indexOf(g) < 0) order.push(g); });
      var rowOf = function (sl) {
        var e = NOTES_NAV[sl][lang] || NOTES_NAV[sl].en;
        /* 이 용어의 어느 쪽에 있어도 그 용어는 펴 둔다. */
        var here = slug === sl || (slug || "").indexOf(sl + "-") === 0;
        /* 셋째 칸이 1이면 그 항목은 **쪽**이고 0이면 이 쪽 안의 **절**이다.
           용어를 한 번에 다 쪼갤 수 없으므로 두 모양이 섞여 있어도 맞게 그린다. */
        var pages = e.s.map(function (x, i) {
          var isPage = x[2] === 1;
          var href = isPage
            ? BASE + langPage("notes/" + x[0], lang)
            : BASE + langPage("notes/" + sl, lang) + "#" + x[0];
          var cur = isPage && slug === x[0];
          return '<li><a href="' + esc(href) + '"' + (cur ? ' aria-current="page" class="is-here"' : "") +
                 '>' + esc(x[1]) + "</a></li>";
        }).join("");
        if (!pages) {
          return '<li class="term-leaf"><a href="' + esc(BASE + langPage("notes/" + sl, lang)) +
                 '">' + esc(e.t) + "</a></li>";
        }
        return '<li><details class="term"' + (here ? " open" : "") + ">" +
               "<summary>" + esc(e.t) + "</summary><ul>" + pages + "</ul></details></li>";
      };
      var rows = order.map(function (g) {
        /* 지금 보는 노트가 든 분야만 펴 둔다(목차처럼 접고 펴는 묶음, 2026-12-24). */
        var cur = groups[g].some(function (sl) { return slug === sl || (slug || "").indexOf(sl + "-") === 0; });
        return '<li><details class="term-field"' + (cur ? " open" : "") + '><summary class="notranslate">' + esc(g) +
               "</summary><ul>" + groups[g].map(rowOf).join("") + "</ul></details></li>";
      }).join("");
      html += '<div class="aside-group aside-terms"><p class="aside-label">' + esc(treeLabel) +
              "</p><ul>" + rows + "</ul></div>";
    }

    var tags = (me && me.tags) || [];
    /* The source tag above the title becomes a #Company Work link like the other tags, so it filters the list too (user request, 2026-12-09).
       The page keeps its plain label for readers without JavaScript. */
    if ((key === "writing" || key === "projects") && me && me.sourceLabel) {
      var srcTag = document.querySelector(".hero-top .source-tag");
      if (srcTag && key === "writing" && me.sourceLabel === "Personal Project") {
        srcTag.parentNode.removeChild(srcTag);
        srcTag = null;
      }
      if (srcTag) {
        var link = document.createElement("a");
        link.className = "project-tag notranslate";
        link.href = BASE + loc(key + "/index.html") + "?tag=" + encodeURIComponent(me.sourceLabel);
        link.textContent = "#" + me.sourceLabel;
        srcTag.parentNode.replaceChild(link, srcTag);
      }
    }
    /* 용어 노트에는 태그도 관련 글도 안 붙인다 — 나무 하나로 끝낸다(사용자 지시, 2026-09-12). */
    /* 노트도 글처럼 목차 아래에 태그와 관련 노트를 둔다(사용자 지시 2026-12-25 「태그의 위치 … 최신화가 안 되었네」).
       2026-09-12 의 「나무 하나로 끝낸다」를 대신한다.
       나무는 왼쪽 레일에 남고 태그와 관련 노트는 목차 안 끝에 붙여 목차와 함께 움직인다. */
    var treeHtml = "";
    if (key === "notes") {
      treeHtml = html;
      html = "";
      if (!me) {
        if (treeHtml) el.innerHTML = treeHtml;
        return;
      }
    }
    if (tags.length) {
      html += '<div class="aside-group"><p class="aside-label notranslate">' + esc(L.tags) + '</p><ul>' +
        tags.map(function (t) {
          return '<li><a class="notranslate" href="' + BASE + esc(loc(key + "/index.html")) + "?tag=" +
            encodeURIComponent(t) + '">' + esc(t) + "</a></li>";
        }).join("") + "</ul></div>";
    }
    /* Work pages list their tech stack under the tags (user request, 2026-12-26).
       The chips moved off the cards on 2026-11-26 and were never drawn on the project pages until now.
       They are plain labels, not filters, because the Work list does not filter by stack. */
    if (key === "projects" && me && me.stacks && me.stacks.length) {
      html += '<div class="aside-group aside-stack"><p class="aside-label notranslate">' + esc(L.stack) + "</p><ul>" +
        me.stacks.map(function (s) {
          return '<li><span class="notranslate">' + esc(s[0]) + "</span></li>";
        }).join("") + "</ul></div>";
    }

    /* 관련 글은 **주제**로 고른다(사용자 지시, 2026-09-12).
       예전에는 `source` 가 같은 글 넷을 그냥 잘라 왔다. 「회사 업무」가 같다는 것은 주제가
       아니라 출처라, Volume 목록 글 옆에 프라이버시 보장선 글이 붙었다. 태그가 겹치는 수로
       줄을 세우고 겹치는 것이 없을 때만 같은 출처로 내려간다. */
    /* 겹치는 태그를 그냥 세면 **흔한 태그가 이긴다.** `#Method` 는 거의 모든 글에 붙어 있어서
       그것 하나만 겹치는 글 넷이 올라왔다. 태그마다 **드문 정도**로 무게를 준다. */
    var df = {};
    items.forEach(function (it) {
      (it.tags || []).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
    });
    /* 연작은 서로가 가장 관련 있는 글이다. 파일 이름의 첫 낱말이 같으면 같은 연작으로 본다.
       ⚠️ 다만 `a-pooler-…` 와 `a-stopped-…` 처럼 흔한 낱말은 연작이 아니다. 그래서
       **세 편 이상이 공유하는 첫 낱말만** 연작으로 인정한다 — 목록이 늘어도 손댈 것이 없다. */
    function head(u) { return ((u || "").split("/").pop().split("-")[0] || ""); }
    var headCount = {};
    items.forEach(function (it) { var h = head(it.url); if (h) headCount[h] = (headCount[h] || 0) + 1; });
    function series(u) {
      var h = head(u);
      return h && headCount[h] >= 3 ? h : null;
    }
    var mySeries = series(me.url);

    function overlap(it) {
      var a = it.tags || [], n = 0;
      // The source tag is skipped here because the same source already breaks ties below.
      for (var i = 0; i < a.length; i++) if (a[i] !== it.sourceLabel && tags.indexOf(a[i]) >= 0) n += 1 / df[a[i]];
      if (mySeries && series(it.url) === mySeries) n += 1;
      return n;
    }
    /* 읽는 사람의 언어로 된 제목이 있는 글을 먼저 올린다. 영문 전용 네 편이 한국어 레일에
       영어 제목으로 서면, 「제목만으로 무슨 말인지 모르겠다」가 그대로 남는다. 빼지는 않는다 —
       관련 있는 글인 것은 사실이고 뒤로 밀 뿐이다. */
    function sameLang(it) {
      return lang === "en" || it["title_" + lang] ? 1 : 0;
    }
    var pool = items.filter(function (it) { return it !== me && it.url; });
    pool.sort(function (x, y) {
      var l = sameLang(y) - sameLang(x);
      if (l) return l;
      var d = overlap(y) - overlap(x);
      if (Math.abs(d) > 1e-9) return d;
      var sx = x.source === me.source ? 1 : 0, sy = y.source === me.source ? 1 : 0;
      if (sy - sx) return sy - sx;
      return (y.date || "") < (x.date || "") ? -1 : 1;   // 최신 먼저
    });
    var siblings = pool.slice(0, 4);

    /* 관련 글은 제목만 보인다(사용자 지시, 2026-12-07).
       제목 밑 요약 한 줄은 뺐다. */
    if (siblings.length) {
      html += '<div class="aside-group aside-more"><p class="aside-label">' + esc(L.more) +
        '</p><ul>' + siblings.map(function (it) {
          return '<li><a class="notranslate" href="' + BASE + esc(loc(it.url)) + '">' +
            '<span class="aside-more-title">' + esc(f(it, "title")) + "</span>" +
            "</a></li>";
        }).join("") + "</ul></div>";
    }

    if (key === "notes") {
      if (treeHtml) el.innerHTML = treeHtml;
      var toc = document.querySelector(".article-toc");
      if (html && toc) {
        var extra = document.createElement("div");
        extra.className = "article-aside toc-extra";
        extra.innerHTML = html;
        toc.appendChild(extra);
      }
      return;
    }
    if (!html) return;
    el.innerHTML = html;
  };

  /* Sets a "+N" count element's text from a section's item count. */
  window.setCount = function (el, key) {
    // A list page's own count already follows its filter, so the page script's total must not overwrite it.
    if (el && el.getAttribute("data-live")) return;
    if (el && DATA[key]) el.textContent = DATA[key].items.length;
  };
})();

/* A reset button closes the top filter row on every list page and brings the list back to All (user request 2026-12-31).
   The row is re-rendered with innerHTML, so an observer puts the button back whenever it goes missing. */
(function () {
  var LABEL = { ko: "Filter 초기화", ja: "FilterをReset", en: "Reset filters" };
  /* The same two-arc circular arrow as the figure Restart button (user request 2026-12-31). */
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3.14 10.44A9 9 0 0 1 19.65 7.26"/><path d="M21.09 10.66 22.36 6.27 16.94 8.25z" fill="currentColor" stroke="none"/>' +
    '<path d="M20.86 13.56A9 9 0 0 1 4.35 16.74"/><path d="M2.91 13.34 1.64 17.73 7.06 15.75z" fill="currentColor" stroke="none"/></svg>';
  function resetAll() {
    var row = document.querySelector(".oss-kinds");
    var first = row && row.querySelector(".facet");
    if (first && !first.classList.contains("active")) first.click();
    var tagAll = document.querySelector("aside.facets .facet-all");
    if (tagAll && !tagAll.classList.contains("active")) tagAll.click();
    var input = document.querySelector(".search-field input");
    if (input && input.value) {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (location.search) history.replaceState(null, "", location.pathname + location.hash);
  }
  function ensure(row) {
    if (!row.querySelector(".facet") || row.querySelector(".facet-reset")) return;
    var lang = (document.documentElement.lang || "en").slice(0, 2);
    var label = LABEL[lang] || LABEL.en;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "facet-reset";
    b.setAttribute("aria-label", label);
    b.setAttribute("data-tip", label);
    b.innerHTML = ICON;
    b.addEventListener("click", resetAll);
    row.appendChild(b);
  }
  function start() {
    var row = document.querySelector(".oss-kinds");
    if (!row) return;
    ensure(row);
    new MutationObserver(function () { ensure(row); }).observe(row, { childList: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
