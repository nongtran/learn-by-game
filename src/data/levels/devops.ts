import { Level } from '@/types/curriculum';

export const DEVOPS_LEVELS: Level[] = [
  {
    id: 'devops-1-docker-layers',
    trackId: 'devops',
    tier: 'basic',
    order: 1,
    title: 'Docker Layer Caching & Multi-Stage Builds',
    subtitle: 'Slash container build times from 5 minutes down to 8 seconds',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Put Rarely-Changing Layers First',
        badge: 'Docker Basics',
        body: 'Every Dockerfile instruction creates a cached layer. If layer 3 changes, Docker MUST rebuild layers 4, 5, 6… Always copy `package.json` and run `npm ci` BEFORE copying your frequently-edited `src/` code!',
        diagram: {
          nodes: [
            { id: 'l1', label: '1. FROM node:20-alpine', sub: 'Cached', tone: 'slate' },
            { id: 'l2', label: '2. COPY package*.json + npm ci', sub: 'Cached unless deps change!', tone: 'emerald' },
            { id: 'l3', label: '3. COPY . . + npm run build', sub: 'Only this rebuilds on code edit', tone: 'blue' },
          ],
          flow: 'Order layers from least-frequently changed → most-frequently changed',
        },
        pitfall: 'Running `COPY . .` before `npm ci` busts the cache on EVERY single code edit, reinstalling all npm packages every time!',
        takeaway: 'Copy dependency manifests and install packages BEFORE copying application source code.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order these Dockerfile instructions for maximum build-cache reuse on daily code changes.',
      context: 'Goal: editing `src/app.ts` should NOT re-run `npm ci`.',
      stages: [
        { id: 'd4', label: 'Copy App Source & Build', command: 'COPY . . && RUN npm run build', durationSec: 8 },
        { id: 'd2', label: 'Copy Dependency Manifests Only', command: 'COPY package.json package-lock.json ./', durationSec: 1 },
        { id: 'd1', label: 'Base Image & Workdir', command: 'FROM node:20-alpine && WORKDIR /app', durationSec: 2 },
        { id: 'd3', label: 'Install Dependencies (Cached Layer)', command: 'RUN npm ci', durationSec: 25 },
      ],
      correctOrder: ['d1', 'd2', 'd3', 'd4'],
      successOutput: [
        'Step 1/4: FROM node:20-alpine — CACHED',
        'Step 2/4: COPY package*.json — CACHED',
        'Step 3/4: RUN npm ci — CACHED (saved 25s!)',
        'Step 4/4: COPY . . && npm run build — Done in 8s!',
      ],
    },
    hints: ['Base image first, then `package.json`, then `npm ci`, and `COPY . .` last.'],
    ahaCard: {
      headline: 'Least Volatile Layers First = Instant Docker Builds',
      mentalModel: 'Docker cache works like dominoes: once one layer changes, every layer below it falls.',
      whenToUse: 'Every Node.js, Java (pom.xml/build.gradle), Python (requirements.txt), and Go Dockerfile.',
    },
  },
  {
    id: 'devops-2-nginx-proxy',
    trackId: 'devops',
    tier: 'basic',
    order: 2,
    title: 'Reverse Proxy, TLS & Health Checks (Nginx)',
    subtitle: 'Terminate HTTPS, compress assets, and route microservices cleanly',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Why Put Nginx in Front of App Servers?',
        badge: 'Linux & Networking',
        body: 'A Reverse Proxy sits between clients and your backend services. It terminates TLS/HTTPS once, serves static files directly, compresses responses (gzip/brotli), hides internal ports, and balances traffic across upstreams.',
        diagram: {
          nodes: [
            { id: 'c', label: 'Browser (HTTPS :443)', sub: 'Encrypted', tone: 'blue' },
            { id: 'nx', label: 'Nginx Reverse Proxy', sub: 'TLS + Gzip + Routing', tone: 'emerald' },
            { id: 'be', label: 'Internal Apps (:8080)', sub: '/api → Java, / → Next.js', tone: 'violet' },
          ],
          flow: 'Single public entrypoint (:443) → clean internal routing to private ports',
        },
        takeaway: 'Never expose raw app ports (:8080/:3000) directly to the internet — front them with a Reverse Proxy.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Nginx Config',
      prompt:
        'After putting Nginx in front of your Java API, your backend logs show EVERY user has IP `127.0.0.1` (breaking rate limits & audit logs)! Spot the missing/broken header line and fix it.',
      lines: [
        { num: 1, code: 'location /api/ {' },
        { num: 2, code: '  proxy_pass http://app_upstream;' },
        { num: 3, code: '  proxy_set_header X-Forwarded-For 127.0.0.1;' },
        { num: 4, code: '  proxy_set_header Host $host;' },
        { num: 5, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'xff',
          code: 'proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;',
          explanation: 'Spot on! Forwarding the real client IP lets your backend rate-limit and audit accurately.',
        },
        {
          id: 'port',
          code: 'proxy_set_header X-Forwarded-For $server_port;',
          explanation: 'That sends `443` instead of the client IP address.',
        },
        {
          id: 'remove',
          code: '# delete proxy_pass',
          explanation: 'Removing proxy_pass breaks routing to your backend completely!',
        },
      ],
      correctFixId: 'xff',
    },
    hints: ['Check line 3: `X-Forwarded-For` is hardcoded to `127.0.0.1` instead of using Nginx’s client IP variable!'],
    ahaCard: {
      headline: 'Always Forward Real Client Headers Through Reverse Proxies',
      mentalModel: 'Without X-Forwarded-For & X-Forwarded-Proto, your app thinks every request came from localhost over HTTP.',
      whenToUse: 'Nginx, Envoy, Traefik, Cloudflare, or AWS ALB in front of backend apps.',
    },
  },
  {
    id: 'devops-3-cicd',
    trackId: 'devops',
    tier: 'intermediate',
    order: 3,
    title: 'CI/CD Pipeline Architecture',
    subtitle: 'Automate build, test, security scan, and immutable artifact deploy',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Build Once, Deploy the Exact Same Artifact Everywhere',
        badge: 'CI/CD',
        body: 'A mature CI/CD pipeline builds ONE immutable artifact (e.g., Docker image tagged with Git SHA), runs tests + vulnerability scans, deploys to Staging, and promotes that exact same image to Production.',
        diagram: {
          nodes: [
            { id: 'ci', label: 'Lint + Test', sub: 'Fast gate', tone: 'blue' },
            { id: 'img', label: 'Build Image :sha', sub: 'Immutable artifact', tone: 'amber' },
            { id: 'stg', label: 'Staging Smoke Test', sub: 'Verify real env', tone: 'violet' },
            { id: 'prd', label: 'Prod Deploy', sub: 'Same :sha promoted!', tone: 'emerald' },
          ],
          flow: 'Never rebuild from scratch for Production — promote the exact tested image digest',
        },
        pitfall: 'Tagging images with `:latest` makes rollbacks impossible and causes unpredictable drift between nodes!',
        takeaway: 'Tag images with Git SHA, scan before push, and promote the identical artifact across environments.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Assemble a production-grade CI/CD deployment pipeline in the safest order.',
      context: 'Deploying a microservice on merge to `main`.',
      stages: [
        { id: 'p3', label: 'Security Scan & Push Image :git-sha', command: 'trivy image app:$SHA && docker push app:$SHA', durationSec: 18 },
        { id: 'p1', label: 'Run Unit Tests & Build Artifact', command: 'npm test && docker build -t app:$SHA .', durationSec: 25 },
        { id: 'p4', label: 'Deploy to Staging & Run Smoke Tests', command: 'helm upgrade staging --set tag=$SHA && ./smoke.sh', durationSec: 30 },
        { id: 'p2', label: 'Wait — No, Promote to Production', command: 'helm upgrade prod --set tag=$SHA', durationSec: 20 },
      ],
      correctOrder: ['p1', 'p3', 'p4', 'p2'],
      successOutput: [
        'Tests passed & image app:9f3a1c built',
        'Trivy scan: 0 CRITICAL CVEs — pushed to registry',
        'Staging healthy: 100% smoke tests green',
        'Production updated to app:9f3a1c with zero downtime!',
      ],
    },
    hints: ['Test & build → Scan & push image → Deploy & verify Staging → Promote to Production last.'],
    ahaCard: {
      headline: 'Build Once (Git SHA), Promote Everywhere',
      mentalModel: 'What passed Staging tests is byte-for-byte identical to what runs in Production.',
      whenToUse: 'GitHub Actions, GitLab CI, ArgoCD, and every modern deployment pipeline.',
    },
  },
  {
    id: 'devops-4-kubernetes',
    trackId: 'devops',
    tier: 'intermediate',
    order: 4,
    title: 'Kubernetes Pods, Services & Readiness Probes',
    subtitle: 'Self-healing orchestration without dropping in-flight user requests',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Liveness vs. Readiness Probes',
        badge: 'Kubernetes',
        body: 'A **Readiness Probe** tells Kubernetes when a Pod is ready to receive Service traffic (remove from load balancer while warming up or overloaded). A **Liveness Probe** tells Kubernetes when a Pod is deadlocked and must be restarted.',
        diagram: {
          nodes: [
            { id: 'ing', label: 'Ingress', sub: 'HTTPS routing', tone: 'blue' },
            { id: 'svc', label: 'Service', sub: 'Only routes to READY pods', tone: 'violet' },
            { id: 'pod', label: 'Deployment (3 Pods)', sub: 'Rolling update + Probes', tone: 'emerald' },
          ],
          flow: 'Without a Readiness Probe, K8s sends traffic to a booting JVM before Spring Boot finishes starting → 502 errors!',
        },
        takeaway: 'Always set Readiness Probes + CPU/Memory requests & limits on every Kubernetes Deployment.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Every Deploy Causes 15 Seconds of HTTP 502 Bad Gateway',
      severity: 'SEV-2',
      metrics: [
        { label: 'Deploy 502s', value: '420 failed reqs', status: 'crit' },
        { label: 'App Startup Time', value: '14 seconds', status: 'warn' },
        { label: 'Readiness Probe', value: 'Not Configured', status: 'crit' },
        { label: 'Pod Status', value: 'Running (0s)', status: 'ok' },
      ],
      logs: [
        '[INFO] Pod api-v2-7b8d started — added to Service endpoints immediately',
        '[ERROR] Ingress -> api-v2-7b8d:8080 connection refused (app still booting!)',
        '[INFO] Spring Boot started in 14.1s — traffic now succeeding',
      ],
      question: 'How do you eliminate these 502 errors during every Kubernetes rolling deploy?',
      actions: [
        {
          id: 'readiness',
          label: 'Add a `readinessProbe` on `/health/ready`',
          command: 'readinessProbe: { httpGet: { path: /health/ready, port: 8080 } }',
          outcome: 'Zero 502s! Kubernetes waits until `/health/ready` returns 200 before routing a single user request to the new Pod.',
        },
        {
          id: 'replicas',
          label: 'Scale Replicas from 3 to 10',
          command: 'kubectl scale deploy/api --replicas=10',
          outcome: 'New pods STILL receive traffic before booting — 502s still happen during deploys!',
        },
        {
          id: 'liveness',
          label: 'Set Liveness Probe initialDelaySeconds to 1s',
          command: 'livenessProbe: { initialDelaySeconds: 1 }',
          outcome: 'Worse! Kubernetes enters CrashLoopBackOff because it kills pods before they finish their 14s boot!',
        },
      ],
      correctActionId: 'readiness',
    },
    hints: ['Which probe controls whether a Pod receives traffic from a Kubernetes Service?'],
    ahaCard: {
      headline: 'Readiness = Traffic Gate · Liveness = Restart Trigger',
      mentalModel: 'Readiness asks "Can you take traffic right now?"; Liveness asks "Are you stuck and need a reboot?".',
      whenToUse: 'Every Kubernetes Deployment (especially Java/Spring/Node apps with multi-second boot times).',
    },
  },
  {
    id: 'devops-5-canary',
    trackId: 'devops',
    tier: 'advanced',
    order: 5,
    title: 'Zero-Downtime Canary & Blue-Green Rollouts',
    subtitle: 'Test new releases on 5% of real traffic and auto-rollback on errors',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Limit Blast Radius with Canary Releases',
        badge: 'Progressive Delivery',
        body: 'Instead of blasting a buggy v2 to 100% of users at once, route 5% of traffic to Canary v2 while watching Error Rate & P99 Latency. If metrics stay green, ramp 5% → 25% → 100%. If errors spike, shift back to 0% in 1 second!',
        diagram: {
          nodes: [
            { id: 'rt', label: 'Canary Router', sub: '95% v1 · 5% v2', tone: 'violet' },
            { id: 'v1', label: 'Stable v1', sub: 'Error rate 0.02%', tone: 'emerald' },
            { id: 'v2', label: 'Canary v2', sub: 'Auto-rollback if err > 1%', tone: 'amber' },
          ],
          flow: 'Progressive rollout + Automated Metric Guardrails = Fearless daily deploys',
        },
        takeaway: 'Canary rollouts catch production-only bugs while protecting 95% of your users.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Design a progressive delivery platform that hits ≤ 45ms latency, ≥ 2500 req/s, and ≥ 99.95% availability during daily deploys within $380/mo.',
      baseMetrics: { latencyMs: 110, throughputRps: 800, availabilityPct: 99.0, cost: 80 },
      targets: { maxLatencyMs: 45, minThroughputRps: 2500, minAvailabilityPct: 99.95, maxCost: 380 },
      maxNodes: 3,
      requiredNodeIds: ['canary-gw', 'obs-stack', 'k8s-pool'],
      flowLabels: ['Traffic', 'Canary Ingress', 'Observability Auto-Rollback', 'K8s Multi-AZ'],
      availableNodes: [
        {
          id: 'canary-gw',
          label: 'Canary Traffic Splitter (Argo/Nginx)',
          category: 'Delivery',
          icon: 'globe',
          cost: 50,
          latencyDelta: -15,
          throughputBonus: 600,
          availabilityBonus: 0.4,
          description: 'Shifts 5%→25%→100% traffic with instant 1-second rollback.',
        },
        {
          id: 'obs-stack',
          label: 'Observability (Prometheus + OTel)',
          category: 'SRE',
          icon: 'cpu',
          cost: 70,
          latencyDelta: -10,
          throughputBonus: 200,
          availabilityBonus: 0.25,
          description: 'Monitors error rates & P99 latency to trigger auto-rollback.',
        },
        {
          id: 'k8s-pool',
          label: 'Multi-AZ Kubernetes Pool + HPA',
          category: 'Orchestration',
          icon: 'server',
          cost: 160,
          latencyDelta: -45,
          throughputBonus: 1200,
          availabilityBonus: 0.34,
          description: 'Auto-scaling pods with Readiness Probes across 3 AZs.',
        },
      ],
    },
    hints: ['Deploy all 3 pillars: Canary Traffic Splitter + Observability + Multi-AZ Kubernetes Pool.'],
    ahaCard: {
      headline: 'Canary + Observability = Safe Deploys on Fridays',
      mentalModel: 'Test on 5% of traffic with automated metric guardrails before promoting to 100%.',
      whenToUse: 'High-traffic consumer APIs, payments, and teams shipping multiple times a day.',
    },
  },
  {
    id: 'devops-6-terraform-drift',
    trackId: 'devops',
    tier: 'advanced',
    order: 6,
    title: 'Infrastructure as Code (Terraform) & Drift',
    subtitle: 'Prevent manual console clicks from breaking production',
    estimatedMinutes: 4,
    xpReward: 200,
    lesson: [
      {
        title: 'Never ClickOps in Production',
        badge: 'IaC & SRE',
        body: 'Terraform tracks your desired cloud infrastructure in Git and compares it against `terraform.tfstate` (stored remotely in S3 + DynamoDB locking). Always run `terraform plan` in CI to catch unintended deletions BEFORE `terraform apply`!',
        takeaway: 'Store Terraform state remotely with locking, review `terraform plan` in PRs, and avoid manual console edits.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order the safe Terraform Infrastructure-as-Code workflow for a production change.',
      context: 'Updating an AWS Security Group rule via Pull Request.',
      stages: [
        { id: 'tf3', label: 'Preview Exact Diff (`plan`)', command: 'terraform plan -out=tfplan', durationSec: 12 },
        { id: 'tf1', label: 'Initialize Remote State & Lock', command: 'terraform init', durationSec: 5 },
        { id: 'tf4', label: 'Apply Approved Plan After PR Review', command: 'terraform apply tfplan', durationSec: 15 },
        { id: 'tf2', label: 'Format & Validate HCL Syntax', command: 'terraform fmt -check && terraform validate', durationSec: 3 },
      ],
      correctOrder: ['tf1', 'tf2', 'tf3', 'tf4'],
      successOutput: [
        'Remote S3 backend & DynamoDB state lock acquired',
        'HCL syntax valid',
        'Plan: 0 to destroy, 1 to change (sg_api_ingress)',
        'Apply complete! Infrastructure & Git state 100% in sync.',
      ],
    },
    hints: ['Init backend → Validate syntax → Run `terraform plan` → Apply the saved plan last.'],
    ahaCard: {
      headline: 'Plan Before Apply, Remote State with Locking',
      mentalModel: '`terraform plan` is your flight simulator — always inspect what will be destroyed before pressing apply.',
      whenToUse: 'Managing VPCs, databases, IAM roles, and Kubernetes clusters reproducibly.',
    },
  },
  {
    id: 'devops-7-linux-container-networking',
    trackId: 'devops',
    tier: 'intermediate',
    order: 7,
    title: 'Linux, Container Namespaces & Kubernetes DNS Debugging',
    subtitle: 'Understand cgroups/namespaces, CoreDNS `ndots:5`, and socket exhaustion under load',
    estimatedMinutes: 6,
    xpReward: 175,
    lesson: [
      {
        title: 'Containers Are NOT Mini-VMs — They Are Isolated Linux Processes!',
        badge: 'Linux & K8s Internals',
        body: 'Senior DevOps/SRE interviews always ask *"What actually IS a Docker container in the Linux kernel?"* There is no hypervisor — a container is a normal Linux process isolated by 3 kernel primitives:\n1) **Namespaces (`pid, net, mnt, ipc, uts, user`)**: Limit what the process can **SEE** (its own virtual eth0 `veth` pair, PID 1, mount tree).\n2) **cgroups v2 (Control Groups)**: Limit how much hardware it can **USE** (CPU CFS quota throttling, memory hard ceiling → `OOMKilled`).\n3) **OverlayFS (Union Filesystem)**: Copy-on-Write layered image directories.',
        diagram: {
          nodes: [
            {
              id: 'ns',
              label: 'Linux Namespaces',
              sub: 'Isolates visibility (PID, Net, Mount)',
              tone: 'blue',
              metric: 'veth pair → CNI bridge',
              details: 'Each Pod shares ONE `net` & `ipc` namespace across its sidecar/app containers (that is why sidecars reach the app on `localhost`!).',
            },
            {
              id: 'cg',
              label: 'cgroups v2',
              sub: 'Enforces CPU quota & RAM OOM',
              tone: 'amber',
              metric: 'throttled_time / exit 137',
              details: 'A 2-thread app with `limits.cpu: 200m` burns its entire 100ms quota in 10ms on 2 cores and gets throttled for 90ms — spiking tail P99 latency!',
            },
            {
              id: 'dns',
              label: 'CoreDNS (`ndots:5`)',
              sub: '5 DNS lookups per external host!',
              tone: 'violet',
              metric: 'Trailing dot / NodeLocal DNS',
              details: 'Default K8s `/etc/resolv.conf` has `ndots:5`, causing `api.stripe.com` (2 dots < 5) to query 4 local `.svc.cluster.local` search paths BEFORE resolving externally!',
            },
          ],
          flow: 'Pod = Shared Network/IPC Namespace + Per-Container Mount/PID + cgroup v2 Resource Limits!',
        },
        pitfall: 'In Kubernetes, calling `https://api.stripe.com` without HTTP Keep-Alive connection pooling triggers **5 CoreDNS queries per request** (due to `ndots:5` search domains) and exhausts ephemeral TCP ports (`TIME_WAIT`)!',
        takeaway: 'Containers = Namespaces (visibility) + cgroups (limits) + OverlayFS; always reuse HTTP Keep-Alive pools & watch CoreDNS `ndots:5` amplification.',
      },
      {
        title: 'Diagnosing High P99 Latency: CPU Throttling & Ephemeral Port Exhaustion',
        badge: 'SRE Production Triage',
        body: 'Compare naive HTTP client + tight CPU limit mistakes against tuned production Kubernetes workloads:',
        comparison: {
          language: 'yaml',
          badTitle: 'Latency Killer: Tight CPU Limit + No HTTP Keep-Alive',
          badCode: `# K8s Spec: 8-thread JVM throttled every 100ms period!
resources:
  requests: { cpu: "100m", memory: "512Mi" }
  limits:   { cpu: "200m", memory: "512Mi" }
# App creates new HttpClient per call -> 5x CoreDNS + TIME_WAIT exhaustion!`,
          goodTitle: 'SRE Tuned: Uncapped/Generous CPU + Guaranteed Memory + Keep-Alive Pool',
          goodCode: `# Requests guarantee scheduling; Memory req == limit prevents noisy-neighbor eviction!
resources:
  requests: { cpu: "500m", memory: "1Gi" }
  limits:   { memory: "1Gi" } # Avoid tight CPU limits on latency-critical APIs!
dnsConfig:
  options: [{ name: ndots, value: "2" }] # Cuts wasted CoreDNS search queries by 80%!`,
          whyItMatters: 'Many Staff SRE teams (including Google/Datadog engineers) set CPU `requests` accurately and omit or widen CPU `limits` on latency-sensitive services so idle node CPU isn’t wasted while threads suffer CFS throttling.',
        },
        quickCheck: {
          question: 'Why can two containers inside the SAME Kubernetes Pod talk to each other over `localhost:8080`?',
          options: [
            {
              id: 'pause',
              label: 'Kubernetes joins all containers in a Pod to a shared `net` (network) namespace owned by the sandbox/pause container',
              why: 'Exact! They share the same IP, loopback `lo` interface, and port space while keeping separate filesystem (`mnt`) namespaces.',
            },
            {
              id: 'ssh',
              label: 'kube-proxy automatically sets up an SSH tunnel between every container on the node',
              why: 'No SSH tunnel is used — Linux network namespace sharing gives zero-overhead loopback communication!',
            },
          ],
          correctId: 'pause',
        },
        takeaway: 'Check `container_cpu_cfs_throttled_periods_total`, CoreDNS QPS (`ndots`), and `ss -s` (`TIME_WAIT`) whenever P99 spikes despite low average CPU.',
      },
    ],
    interviewQA: [
      {
        question: 'Your Kubernetes node’s average CPU is only 25%, yet a Java microservice Pod has 600ms P99 latency spikes. How can a Pod be CPU-starved when 75% of the node is idle?',
        weakAnswer: 'The Java GC is broken or the network cable is faulty.',
        answer:
          '**Linux CFS Quota CPU Throttling**! Kubernetes enforces `resources.limits.cpu` over 100ms periods (`cpu.cfs_period_us = 100000`). If a Pod has `limits.cpu: 400m` (40ms of CPU budget per 100ms) and 8 worker threads wake up simultaneously, they burn all 40ms of quota in just **5ms of wall-clock time** (`8 × 5ms = 40ms`) and the kernel freezes ALL threads in that Pod for the remaining **95ms** — even if the rest of the node is completely idle! Verify with `container_cpu_cfs_throttled_seconds_total`.',
        rubric: [
          'Explained 100ms CFS quota period multi-thread burst burn (`threads × ms = quota`)',
          'Named the exact Prometheus metric (`container_cpu_cfs_throttled_*`)',
          'Recommended widening/removing tight CPU limits while keeping accurate CPU requests',
        ],
      },
    ],
    references: [
      { label: 'Kubernetes Docs — Resource Management for Pods and Containers', url: 'https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/' },
      { label: 'Kubernetes Docs — DNS for Services and Pods (`ndots`)', url: 'https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/' },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'CoreDNS Pods Melting at 180,000 QPS — Outbound Stripe Webhook Calls Failing with `EAI_AGAIN`!',
      severity: 'SEV-1',
      metrics: [
        { label: 'CoreDNS QPS', value: '180k/s (5× spike)', status: 'crit' },
        { label: 'NXDOMAIN Rate', value: '80% of DNS queries!', status: 'crit' },
        { label: 'TCP TIME_WAIT', value: '29,000 sockets/pod', status: 'crit' },
        { label: 'HTTP Keep-Alive', value: 'Disabled in SDK', status: 'warn' },
      ],
      logs: [
        '[WARN] CoreDNS: NXDOMAIN api.stripe.com.prod.svc.cluster.local.',
        '[WARN] CoreDNS: NXDOMAIN api.stripe.com.svc.cluster.local.',
        '[ERROR] payments-pod: getaddrinfo EAI_AGAIN api.stripe.com (new TLS connection opened per request)',
      ],
      question: 'What root-cause remediation eliminates both the 80% `NXDOMAIN` storm and socket exhaustion?',
      actions: [
        {
          id: 'pool-ndots',
          label: 'Enable Singleton HTTP Keep-Alive Connection Pool + Lower `ndots: 2` / Deploy NodeLocal DNSCache',
          command: 'keepAlive=true (maxSockets=128) + dnsConfig.ndots=2 + nodelocaldns',
          outcome: 'CoreDNS QPS drops 98% (from 180k/s to 2k/s), TLS handshakes are reused, and `EAI_AGAIN` errors hit 0!',
        },
        {
          id: 'etc-hosts',
          label: 'Hardcode Stripe’s Current IP Address in `/etc/hosts`',
          command: 'echo "54.187.x.x api.stripe.com" >> /etc/hosts',
          outcome: 'Dangerous! Cloud APIs rotate IPs dynamically during failover — hardcoded IPs cause total payment outages!',
        },
        {
          id: 'restart-dns',
          label: 'Restart CoreDNS Pods Every 10 Minutes',
          command: 'kubectl rollout restart -n kube-system deploy/coredns',
          outcome: 'Drops active DNS queries across the entire cluster and changes zero client behavior!',
        },
      ],
      correctActionId: 'pool-ndots',
    },
    hints: ['Notice two root causes in logs: `new TLS connection per request` + `ndots:5` appending `.svc.cluster.local` 4 times per lookup!'],
    ahaCard: {
      headline: 'Namespaces Isolate · cgroups Throttle · Keep-Alive + `ndots:2` Saves CoreDNS',
      mentalModel: 'Every unpooled outbound HTTPS call in K8s multiplies into 5 DNS queries + a full TCP/TLS handshake.',
      whenToUse: 'Kubernetes performance tuning, CoreDNS outages, and Staff SRE interviews.',
    },
  },
  {
    id: 'devops-8-sre-slo-error-budgets',
    trackId: 'devops',
    tier: 'advanced',
    order: 8,
    title: 'Google SRE: SLIs, SLOs & Multi-Window Burn-Rate Alerts',
    subtitle: 'Eliminate pager fatigue by alerting on user-facing Error Budget burn instead of noisy CPU spikes',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'SLI vs. SLO vs. SLA & The Error Budget Contract',
        badge: 'Google SRE Book Core',
        body: '• **SLI (Indicator)**: Quantitative measure of user happiness — e.g., `(good checkout requests < 400ms) / (total valid checkout requests)`.\n• **SLO (Objective)**: Internal target over a rolling 30-day window — e.g., **`99.9%` success** (leaving a **`0.1%` Error Budget = 43.2 minutes** of allowed failure/month!).\n• **SLA (Agreement)**: Legal/financial contract with customers (always set looser than your internal SLO, e.g., `99.5%`, so you catch issues before paying credits!).\n\n**Why 100% Reliability Is the Wrong Target**: Chasing `100%` freezes feature velocity and costs exponentially more, while users’ own ISP/cellular networks only achieve ~99.9%!',
        diagram: {
          nodes: [
            {
              id: 'sli',
              label: 'SLI (Ratio)',
              sub: 'Good Events / Valid Events',
              tone: 'blue',
              metric: 'Measured at Edge/LB',
              details: 'Measure SLIs as close to the user as possible (Edge Load Balancer / synthetic probes), NOT inside app logs that miss dropped connections!',
            },
            {
              id: 'eb',
              label: 'Error Budget (1 - SLO)',
              sub: '99.9% → 43.2m / 30 days',
              tone: 'amber',
              metric: 'Shared Dev + SRE currency',
              details: 'Budget remaining → ship features fast! Budget exhausted → freeze non-critical releases and prioritize reliability/postmortem action items.',
            },
            {
              id: 'br',
              label: 'Multi-Window Burn Rate',
              sub: '14.4× (1h + 5m) → Page!',
              tone: 'emerald',
              metric: 'Zero false-positive pages',
              details: 'A 14.4× burn rate consumes 2% of your 30-day error budget in 1 hour; requiring BOTH 1h AND 5m windows > 14.4× stops alerts immediately once mitigated!',
            },
          ],
          flow: 'Page humans ONLY when user-facing Error Budget burns dangerously fast — ticket slow burns!',
        },
        comparison: {
          language: 'yaml',
          badTitle: 'Cause-Based Alert Fatigue (Pages On-Call 19 Times/Night for 20s CPU Spikes)',
          badCode: `# Anti-pattern: CPU spiked during normal GC/cron, 0 users impacted!
alert: HighNodeCPU
expr: node_cpu_utilization > 0.80
for: 1m
labels: { severity: page }`,
          goodTitle: 'Google SRE Multi-Window Error-Budget Burn Alert (High Signal, Auto-Resets)',
          goodCode: `# Pages ONLY if 2% of 30-day 99.9% budget burns in 1h AND is STILL burning over last 5m!
alert: CheckoutSLOFastBurn
expr: |
  (error_rate_1h  > 14.4 * 0.001)
  and
  (error_rate_5m  > 14.4 * 0.001)
labels: { severity: page }`,
          whyItMatters: 'Checking `1h` alone keeps firing for 55 minutes *after* you already rolled back a 5-minute outage! Pairing `1h AND 5m` gives high precision AND instant recovery silence.',
        },
        quickCheck: {
          question: 'At a `99.9%` monthly SLO (43.2 minutes of error budget), why do we NOT wake an engineer at 3 AM if CPU hits 88% while error rate is 0.00% and P99 latency is 45ms?',
          options: [
            {
              id: 'symptom',
              label: 'High CPU with healthy user SLIs is utilization, not an emergency — page on user-impacting symptom/burn-rate, log/ticket capacity trends for business hours!',
              why: 'Pure Google SRE wisdom! Reserve 3 AM pages strictly for active user pain / fast error-budget burn.',
            },
            {
              id: 'ignore',
              label: 'CPU metrics should never be collected in Prometheus at all',
              why: 'CPU is essential for debugging dashboards & autoscaling (HPA) — it just shouldn’t directly wake humans at 3 AM without user impact!',
            },
          ],
          correctId: 'symptom',
        },
        takeaway: 'Collect causes (CPU, RAM, GC) for debugging dashboards; page humans on symptoms (Multi-Window SLO Error Budget Burn Rate).',
      },
      {
        title: 'Two-Tier Alerting Matrix: Fast Burn (Page) vs. Slow Burn (Ticket)',
        badge: 'Google SRE Workbook',
        body: 'Google SRE pairs **two burn-rate tiers** so sudden outages wake an engineer in 2 minutes while gradual 0.2% leaks open a Jira ticket for business hours:',
        tradeoffs: {
          title: 'Google SRE Recommended Burn-Rate Alert Windows (99.9% 30-Day SLO)',
          headers: ['Severity Tier', 'Long + Short Windows', 'Burn Rate & Budget Consumed'],
          rows: [
            ['**Page (Critical)**', '`1h` AND `5m`', '`14.4×` burn (2% of 30d budget in 1h) — pages in ~2 mins'],
            ['**Page (High)**', '`6h` AND `30m`', '`6.0×` burn (5% of 30d budget in 6h) — catches medium incidents'],
            ['**Ticket (No 3AM Wake)**', '`3d` AND `6h`', '`1.0×` burn (10% of 30d budget in 3d) — business-hours investigation'],
          ],
        },
        takeaway: '`14.4× (1h+5m)` + `6× (6h+30m)` = Page; `1× (3d+6h)` = Ticket.',
      },
    ],
    interviewQA: [
      {
        question: 'Your service depends synchronously on Auth, Postgres, and Payment Gateway — each having a `99.9%` SLO. Can you promise a `99.95%` SLO to your callers?',
        weakAnswer: 'Yes, if our own microservice code is bug-free and well-tested.',
        answer:
          '**Mathematically impossible without decoupling/fallbacks!** Serial synchronous dependencies **multiply** availabilities: `0.999 × 0.999 × 0.999 ≈ 99.7%` ceiling (3× the downtime budget, even if your own code is 100.0% perfect!). To achieve `99.95%`, you must remove hard synchronous dependencies from the critical path (e.g., local public-key JWT verification instead of calling Auth RPC, caching, or async queue decoupling).',
        rubric: [
          'Applied the Rule of Serial Availability (`99.9%³ ≈ 99.7%`)',
          'Concluded composite SLO cannot exceed weakest hard serial dependency',
          'Proposed concrete architectural decoupling (local JWT validation, caching, async fallback)',
        ],
      },
    ],
    references: [
      { label: 'Google SRE Workbook — Alerting on SLOs (Multi-Window Burn Rates)', url: 'https://sre.google/workbook/alerting-on-slos/' },
      { label: 'Google SRE Book — Service Level Objectives', url: 'https://sre.google/sre-book/service-level-objectives/' },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Design SLO math and alerting rules for a Tier-1 Payments API.',
      complexityBadge: 'Google SRE SLO Math',
      steps: [
        {
          visualTitle: '30-Day Rolling Window (43,200 minutes) · Proposed SLO = 99.9% vs 99.99%',
          items: [
            { label: '99.9% (3 nines)', value: '43.2m / mo', state: 'active' },
            { label: '99.99% (4 nines)', value: '4.32m / mo', state: 'highlight' },
          ],
          question: 'Your team deploys manually with 10-minute human incident response. Can you realistically commit to `99.99%` (4.32m/mo budget)?',
          options: [
            { id: 'no-auto', label: 'No — a single outage exhausts 4.32m before a human even opens their laptop! 99.99% requires automated multi-AZ/canary self-healing', detail: 'MTTD + MTTR must be far smaller than your monthly error budget!' },
            { id: 'yes-try', label: 'Yes — just tell engineers to be extra careful on Fridays', detail: 'Hope is not an SRE strategy!' },
          ],
          correctOptionId: 'no-auto',
          explanation: 'Exactly! At 99.99% (4.3m/mo), human-speed response cannot save the SLO — automated canary rollback and multi-AZ failover are mandatory.',
        },
        {
          visualTitle: 'On-call receives 45 PagerDuty alerts/week for 30-second `CPU > 80%` blips (0 failed requests)',
          items: [
            { label: 'False Pages', value: '95%', state: 'highlight' },
            { label: 'Multi-Window Burn', value: '1h + 5m > 14.4×', state: 'found' },
          ],
          question: 'How do you eliminate alert fatigue without missing real production incidents?',
          options: [
            { id: 'burn', label: 'Replace CPU pages with Multi-Window SLO Burn-Rate pages (`1h + 5m` fast burn = Page; `3d + 6h` slow burn = Ticket)', detail: 'Pages only on real user pain & resets within 5 minutes of rollback!' },
            { id: 'mute', label: 'Mute PagerDuty notifications in Slack during nights and weekends', detail: 'Leaves real SEV-1 outages undetected for hours!' },
          ],
          correctOptionId: 'burn',
          explanation: 'Google SRE’s 2-tier Multi-Window Burn Rate (Fast Burn → Page, Slow Burn → Ticket) cuts alert noise by 90%+ while catching every real outage.',
        },
      ],
    },
    hints: ['Compare human response time (10m) vs. 99.99% monthly budget (4.32m), and page on Multi-Window SLO Burn Rate!'],
    ahaCard: {
      headline: 'Error Budget = Velocity Fuel · Page on Multi-Window Burn Rate',
      mentalModel: 'Serial dependencies multiply failure rates (`99.9%³ ≈ 99.7%`); `1h AND 5m` burn windows give precision + fast reset.',
      whenToUse: 'Defining production SLAs, fixing noisy PagerDuty rotations, and SRE interviews.',
    },
  },
  {
    id: 'devops-9-k8s-graceful-shutdown-pdb',
    trackId: 'devops',
    tier: 'advanced',
    order: 9,
    title: 'Kubernetes Zero-Drop Shutdown (`SIGTERM`), HPA & PDBs',
    subtitle: 'Eliminate dropped requests during scale-in and node drains with `preStop` & PodDisruptionBudgets',
    estimatedMinutes: 6,
    xpReward: 225,
    lesson: [
      {
        title: 'The Hidden Kubernetes Race Condition on Pod Termination!',
        badge: 'Staff K8s Deep Dive',
        body: 'Why do rolling deploys or HPA scale-downs drop 0.5% of requests with `502 / connection reset` EVEN WHEN you configured a Readiness Probe?!\n\nBecause when Kubernetes deletes a Pod, two things happen **in parallel (asynchronously!)**:\n• **Path A**: Kubelet immediately sends **`SIGTERM`** to your container — if your Node/Java app closes its HTTP server socket instantly at `t = 0ms`, it rejects new connections immediately!\n• **Path B**: The Endpoints controller removes the Pod IP from `kube-proxy` / AWS ALB / Envoy ingress — which takes **2–5 seconds** to propagate across all nodes!\n\nDuring those 2–5 seconds, Ingress STILL routes live user requests to a Pod that already closed its listening socket!',
        diagram: {
          nodes: [
            {
              id: 'pre',
              label: '1. preStop Hook (sleep 5s)',
              sub: 'Delays SIGTERM while endpoints drain',
              tone: 'amber',
              metric: 't = 0..5s (Still accepting!)',
              details: 'During `preStop: sleep 5`, Kubernetes has already marked the Pod `Terminating` and is removing its IP from kube-proxy/Ingress while your app continues serving!',
            },
            {
              id: 'sig',
              label: '2. SIGTERM → Drain In-Flight',
              sub: 'server.close() + finish active reqs',
              tone: 'blue',
              metric: 't = 5..25s (Graceful drain)',
              details: 'Stop accepting new sockets, finish active DB/HTTP transactions cleanly, and close DB pools — must finish before `terminationGracePeriodSeconds` (default 30s) sends `SIGKILL`!',
            },
            {
              id: 'pdb',
              label: '3. PodDisruptionBudget (PDB)',
              sub: 'minAvailable: 75%',
              tone: 'emerald',
              metric: 'Protects node upgrades!',
              details: 'Prevents `kubectl drain` or Karpenter/Cluster-Autoscaler node consolidation from evicting all your replicas at the exact same moment!',
            },
          ],
          flow: 'Zero-Drop Trifecta: Readiness Probe (startup) + `preStop` & `SIGTERM` Drain (shutdown) + `PodDisruptionBudget` (node drains)!',
        },
        comparison: {
          language: 'yaml',
          badTitle: 'Drops In-Flight Requests on Every Scale-Down & Node Upgrade',
          badCode: `# App Runs "npm start" -> npm PID 1 swallows SIGTERM!
# No preStop delay -> Ingress hits closed socket for 3s -> 502s!
# No PDB -> Node drain evicts all 3 pods simultaneously!`,
          goodTitle: 'Zero-Downtime Production Pod Lifecycle + PDB',
          goodCode: `spec:
  terminationGracePeriodSeconds: 45
  containers:
    - name: api
      command: ["node", "dist/server.js"] # Exec binary directly as PID 1!
      lifecycle:
        preStop:
          exec: { command: ["sh", "-c", "sleep 5"] } # Let kube-proxy/ALB remove IP first!
---
apiVersion: policy/v1
kind: PodDisruptionBudget
spec:
  minAvailable: "75%"`,
          whyItMatters: 'Also watch **PID 1 in Docker**: running `CMD "npm start"` or shell form `"java -jar ..."` puts `/bin/sh` or `npm` as PID 1, which ignores `SIGTERM` until Kubernetes violently `SIGKILL`s the pod after 30s! Always use exec array form `["java", "-jar", "app.jar"]` (or `tini`).',
        },
        quickCheck: {
          question: 'What happens if you set `PodDisruptionBudget` to `minAvailable: 100%` (or `maxUnavailable: 0`)?',
          options: [
            {
              id: 'block',
              label: 'It deadlocks `kubectl drain` and blocks cluster OS security upgrades forever because zero voluntary evictions are permitted!',
              why: 'Classic production outage! Always leave disruption headroom (`maxUnavailable: 1` or `25%` with `replicas >= 2`).',
            },
            {
              id: 'perfect',
              label: 'It guarantees 100% uptime with zero downsides',
              why: 'Nodes MUST eventually be drained/patched — blocking all evictions stalls security upgrades or forces hard node termination!',
            },
          ],
          correctId: 'block',
        },
        takeaway: 'Exec PID 1 directly + `preStop: sleep 5` + graceful `SIGTERM` drain + `PodDisruptionBudget (maxUnavailable: 25%)` = true zero-drop Kubernetes.',
      },
      {
        title: 'Application-Side `SIGTERM` Handler & HPA Stabilization Windows',
        badge: 'Node / Java Drain Code',
        body: 'Pairing Kubernetes `preStop` with a clean application `SIGTERM` handler and an HPA `scaleDown.stabilizationWindowSeconds` (default 300s) prevents thrashing ("flapping") while guaranteeing every active database transaction finishes cleanly:',
        code: {
          language: 'typescript',
          caption: 'Clean HTTP + DB Pool Graceful Shutdown on SIGTERM',
          snippet: `process.on("SIGTERM", () => {
  isShuttingDown = true; // Readiness endpoint now returns 503 immediately
  httpServer.close(async () => {
    // Runs ONLY after all active keep-alive / in-flight requests finish!
    await pgPool.end();
    await kafkaProducer.disconnect();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 25_000).unref(); // Hard safety timeout < 45s grace
});`,
        },
        takeaway: 'Flip `/health/ready` to `503` on `SIGTERM`, stop accepting new sockets via `server.close()`, flush DB/Kafka pools, and exit `0`.',
      },
    ],
    interviewQA: [
      {
        question: 'Readiness Probes fixed 502s when NEW pods start, yet users still see 502 errors every evening when HPA scales pods DOWN from 20 → 6. Explain the exact race condition and fix.',
        weakAnswer: 'Increase `readinessProbe.periodSeconds` to 30 seconds.',
        answer:
          'When HPA terminates a Pod, `kubelet` sends `SIGTERM` **concurrently** with the Endpoints controller removing the Pod IP from `kube-proxy` iptables/IPVS and Ingress controllers. If the app closes its listening socket immediately on `SIGTERM`, traffic still in transit from nodes that haven’t synced the endpoint removal hits `ECONNREFUSED` (502)! **Fix**: (1) Add a `lifecycle.preStop` hook (`sleep 5`) so endpoint removal propagates *before* `SIGTERM` arrives, (2) ensure the app runs as PID 1 (exec form) and drains in-flight requests on `SIGTERM`, and (3) ensure `terminationGracePeriodSeconds` exceeds `preStop + max request timeout`.',
        rubric: [
          'Explained asynchronous race between `kubelet` SIGTERM and `kube-proxy`/Ingress endpoint propagation',
          'Prescribed `preStop` sleep hook to absorb propagation lag',
          'Mentioned PID 1 signal forwarding & draining in-flight connections before `terminationGracePeriodSeconds`',
        ],
      },
    ],
    references: [
      { label: 'Kubernetes Docs — Pod Lifecycle & Termination of Pods', url: 'https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination' },
      { label: 'Kubernetes Docs — Specifying a Disruption Budget (PDB)', url: 'https://kubernetes.io/docs/tasks/run-application/configure-pdb/' },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order the exact 4-step Kubernetes Zero-Downtime Pod Termination lifecycle from delete trigger to clean exit.',
      context: 'HPA is scaling down `payments-api` during live checkout traffic.',
      stages: [
        { id: 'k3', label: 'Kubelet Sends `SIGTERM` — App Stops New Conns & Drains Active Requests', command: 'server.close() -> await inFlightRequests (0..15s)', durationSec: 12 },
        { id: 'k1', label: 'Pod Marked `Terminating` & Endpoint Removal Broadcast Starts', command: 'EndpointsSlice removes Pod IP -> kube-proxy / ALB syncing', durationSec: 1 },
        { id: 'k4', label: 'Close DB Pools & Exit `0` Cleanly Before `SIGKILL` Deadline', command: 'await dbPool.end(); process.exit(0);', durationSec: 2 },
        { id: 'k2', label: 'Run `preStop` Hook (`sleep 5`) WhileApp Keeps Serving Straggler Traffic', command: 'lifecycle.preStop: sleep 5 (absorbs LB sync lag!)', durationSec: 5 },
      ],
      correctOrder: ['k1', 'k2', 'k3', 'k4'],
      successOutput: [
        't=0s: Pod marked Terminating & EndpointSlice update broadcast',
        't=0..5s: preStop sleep absorbed 100% of straggler Ingress packets (0 HTTP 502s!)',
        't=5..17s: SIGTERM received by PID 1 — drained 42 active checkouts cleanly',
        't=18s: DB pool closed & exited code 0 well before 45s SIGKILL grace period!',
      ],
    },
    hints: ['Mark Terminating & broadcast endpoint removal → `preStop` sleep while still serving → `SIGTERM` drain active requests → close DB pool & exit 0!'],
    ahaCard: {
      headline: 'Endpoint Removal Races `SIGTERM` — Bridge the Gap with `preStop` + Drain + PDB',
      mentalModel: 'Readiness Probes protect Pod BIRTH; `preStop` + `SIGTERM` graceful drain protects Pod DEATH; PDBs protect Node DRAINS.',
      whenToUse: 'Every production Kubernetes microservice and Senior DevOps/Platform interview.',
    },
  },
];
