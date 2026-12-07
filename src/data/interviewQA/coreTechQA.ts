import { InterviewQA } from '@/types/curriculum';

export const CORE_TECH_QA: Record<string, InterviewQA[]> = {
  /* ===================== ALGORITHMS (6) ===================== */
  'algo-1-two-pointers': [
    {
      question: 'When does Two Pointers beat a HashMap for Two Sum?',
      answer:
        'When the input array is already sorted (or you are allowed to sort it in-place): Two Pointers uses O(1) extra space instead of O(n) HashMap space. If the array is unsorted and you must return original indices, a single-pass HashMap is O(n) time without needing an O(n log n) sort.',
      interviewerFollowUp: 'How do you extend Two Pointers to 3Sum without duplicate triplets? Sort the array, fix `i`, run Two Pointers on `[i+1..n-1]`, and skip consecutive duplicate values.',
    },
    {
      question: 'Why does the Fast/Slow Two Pointers pattern detect a linked-list cycle in O(1) space?',
      answer:
        'Floyd’s Tortoise and Hare moves `slow` by 1 and `fast` by 2. Inside a cycle, the gap between them shrinks by 1 each step, guaranteeing they meet in O(n) time without a HashSet.',
    },
  ],
  'algo-2-sliding-window': [
    {
      question: 'How do you distinguish a fixed-size vs. variable-size Sliding Window problem?',
      answer:
        'Fixed-size gives an explicit window length `k` (subtract `arr[i-k]`, add `arr[i]`). Variable-size asks for the longest/shortest contiguous subarray satisfying a constraint (expand `right`, shrink `left` while invalid, tracking counts in a HashMap).',
      interviewerFollowUp: 'Why is a variable Sliding Window still O(n) despite having a `while` loop inside a `for` loop? Because `left` and `right` each advance at most `n` times total (amortized O(2n) = O(n)).',
    },
    {
      question: 'When does Sliding Window FAIL on subarray sum problems?',
      answer:
        'When the array contains NEGATIVE numbers! Shrinking `left` no longer monotonically decreases the sum. For arrays with negative numbers, use Prefix Sum + HashMap instead.',
    },
  ],
  'algo-3-binary-search': [
    {
      question: 'What is "Binary Search on the Answer" (monotonic predicate search)?',
      answer:
        'Even without a sorted array, if a feasibility function `canShip(capacity)` flips monotonically from `false, false, ... false` to `true, true, ... true`, you can binary-search the answer range `[minCap, maxCap]` in O(n log(maxCap)).',
      interviewerFollowUp: 'How do you avoid infinite loops in `while (left < right)`? Ensure `mid` rounds down (`left + (right - left) / 2`) when updating `left = mid + 1`, and rounds up when updating `left = mid`.',
    },
    {
      question: 'How do you search a rotated sorted array like `[4,5,6,7,0,1,2]` in O(log n)?',
      answer:
        'At every `mid`, at least one half (`[left..mid]` or `[mid..right]`) is guaranteed to be cleanly sorted. Check if `target` lies inside the sorted half; if yes, search there, otherwise search the other half.',
    },
  ],
  'algo-4-bfs-dfs': [
    {
      question: 'Why must you mark a node `visited` when ENQUEUING in BFS rather than when DEQUEUING?',
      answer:
        'If you wait until dequeue, multiple nodes in the same level can enqueue the same neighbor repeatedly — exploding queue memory and time complexity in dense graphs/grids.',
    },
    {
      question: 'How do you detect a cycle in a directed graph (e.g., Course Schedule / build dependencies)?',
      answer:
        'Either 3-color DFS (`UNVISITED`, `VISITING` on current recursion stack, `VISITED` done — hitting a `VISITING` node means a cycle) or Kahn’s BFS Topological Sort (if processed nodes < total nodes, a cycle exists).',
    },
  ],
  'algo-5-dp': [
    {
      question: 'Compare Top-Down Memoization vs. Bottom-Up Tabulation in interviews.',
      answer:
        'Top-Down (recursion + cache) is faster to write and only visits reachable subproblems, but risks recursion stack overflow on deep inputs. Bottom-Up (iterative table) avoids call-stack overhead and often lets you optimize space from O(n) to O(1) (rolling variables).',
    },
    {
      question: 'How do you recognize a 0/1 Knapsack vs. Unbounded Knapsack DP problem?',
      answer:
        'If each item can be used AT MOST ONCE (0/1 Knapsack, Partition Equal Subset Sum), iterate capacity backwards in 1D DP. If items can be reused unlimited times (Coin Change), iterate capacity forwards.',
    },
  ],
  'algo-6-dijkstra': [
    {
      question: 'Why does Dijkstra’s algorithm fail when a graph has negative edge weights?',
      answer:
        'Dijkstra assumes that once a node is popped from the Min-Heap, no future path can ever be shorter because all remaining edges add ≥ 0. A negative edge later could make a longer path cheaper — use Bellman-Ford (O(VE)) instead.',
    },
    {
      question: 'What is the time complexity of Dijkstra with a Binary Heap, and how do you handle stale heap entries?',
      answer:
        'O((V + E) log V). Instead of expensive decrease-key operations, push a new `(dist, node)` pair into the PriorityQueue and skip any popped entry where `poppedDist > dist[node]`.',
    },
  ],

  /* ===================== DEV CRAFT (6) ===================== */
  'dev-1-git-workflow': [
    {
      question: 'When should you use `git merge` vs. `git rebase` vs. Squash Merge?',
      answer:
        'Use `git rebase` locally on your private feature branch to replay commits cleanly on top of `main`. Never rebase a shared branch others have pulled! Use Squash Merge on PRs to keep `main` history 1-commit-per-feature and trivially revertible.',
      interviewerFollowUp: 'What if you accidentally ran a bad rebase or `git reset --hard`? Use `git reflog` to find the previous commit SHA and recover it immediately.',
    },
    {
      question: 'What does `git bisect` do and when is it a superpower?',
      answer:
        '`git bisect` runs Binary Search across commit history (`good` vs `bad`) to pinpoint the exact commit that introduced a regression in O(log n) steps — even across 1,000 commits (~10 checks).',
    },
  ],
  'dev-2-clean-code': [
    {
      question: 'How do you balance Clean Code (DRY) against premature abstraction?',
      answer:
        'Follow the Rule of Three: tolerate slight duplication twice rather than inventing the wrong shared abstraction too early. Wrong abstractions couple unrelated domains and are far harder to unwind than clean duplication.',
    },
    {
      question: 'Why are pure functions and immutability valued in large codebases?',
      answer:
        'Pure functions (same input → same output, zero hidden side effects) are trivial to unit test, safe under concurrency, and eliminate "action at a distance" mutation bugs.',
    },
  ],
  'dev-3-solid': [
    {
      question: 'Explain Liskov Substitution Principle (LSP) with a concrete violation example.',
      answer:
        'Subtypes must be substitutable for their base types without breaking caller expectations. Classic violation: `Square extends Rectangle` where `setWidth()` also mutates `height`, breaking a caller that asserts `area == w * h`.',
    },
    {
      question: 'How does Dependency Inversion (the "D" in SOLID) directly improve testability?',
      answer:
        'High-level business logic depends on an interface (`PaymentGateway`) injected via constructor rather than instantiating `new StripeClient()` directly — allowing fast deterministic unit tests with in-memory fakes/mocks.',
    },
  ],
  'dev-4-patterns': [
    {
      question: 'Why do senior engineers say "Favor composition over inheritance"?',
      answer:
        'Deep inheritance hierarchies tightly couple subclasses to parent internals (fragile base class problem) and only allow single inheritance. Composition (injecting Strategy/Decorator collaborators) lets you combine behaviors flexibly at runtime.',
    },
    {
      question: 'When is a Design Pattern actually an anti-pattern?',
      answer:
        'When applied speculatively for a single implementation (e.g., `AbstractUserFactoryBeanImpl` when you only ever have one `User` class), adding indirection without real extensibility value.',
    },
  ],
  'dev-5-testing-pyramid': [
    {
      question: 'What is the difference between a Mock, a Stub, and a Fake?',
      answer:
        'A **Stub** returns canned data (`getUser() -> Alice`). A **Mock** verifies interactions (`expect(emailSvc.send).toHaveBeenCalledOnce()`). A **Fake** is a lightweight working implementation (e.g., in-memory Map repository or H2/Testcontainers DB).',
    },
    {
      question: 'Why should tests assert behavior/outcomes rather than private implementation details?',
      answer:
        'Tests tied to internal method calls break every time you refactor cleanly (brittle tests). Testing observable inputs/outputs lets you refactor internals with full confidence.',
    },
  ],
  'dev-6-debugging-incident': [
    {
      question: 'Walk through how you diagnose a suspected memory leak in a Node.js or Java service.',
      answer:
        'Take two heap snapshots/dumps separated by load (e.g., 10 minutes apart), diff retained object counts/sizes, inspect the Dominator Tree / GC Roots holding them (unbounded Maps, unclosed listeners, ThreadLocals), fix eviction/cleanup, and verify memory plateaus under soak testing.',
    },
    {
      question: 'Why is a bounded LRU Cache + TTL safer than a WeakMap for API response caching?',
      answer:
        'WeakMap only accepts object keys and doesn’t support string keys or explicit TTL expiration. A bounded LRU cache caps memory deterministically while evicting stale or cold entries automatically.',
    },
  ],

  /* ===================== AWS CLOUD (6) ===================== */
  'aws-1-iam-s3': [
    {
      question: 'How does AWS IAM evaluate conflicting Allow and Explicit Deny policies?',
      answer:
        'Everything is **Implicit Deny** by default. An **Explicit Deny** anywhere (IAM policy, S3 Bucket Policy, or AWS Organizations SCP) ALWAYS overrides any Explicit Allow.',
      interviewerFollowUp: 'Why use IAM Roles instead of IAM User access keys on EC2/Lambda? Roles issue automatically rotated short-lived STS credentials — zero static keys to leak.',
    },
    {
      question: 'Compare S3 Standard vs. S3 Intelligent-Tiering vs. S3 Glacier Deep Archive.',
      answer:
        'S3 Standard for frequent access; Intelligent-Tiering auto-moves unpredictable access patterns with no retrieval fees; Glacier Deep Archive is ultra-cheap (~$0.00099/GB/mo) for compliance archives with 12-hour retrieval.',
    },
  ],
  'aws-2-vpc-subnets': [
    {
      question: 'What is the difference between a Security Group and a Network ACL (NACL)?',
      answer:
        'Security Groups are **stateful** (if inbound traffic is allowed, return outbound traffic is automatically allowed) and attach to ENIs/instances with Allow-only rules. NACLs are **stateless** (must allow both inbound & ephemeral outbound ports), attach to subnets, and support Explicit Deny rules (useful for blocking abusive IPs).',
    },
    {
      question: 'How do instances in a Private Subnet download OS updates or call Stripe without exposing a Public IP?',
      answer:
        'Route `0.0.0.0/0` in the Private Subnet’s route table to a **NAT Gateway** located in a Public Subnet (outbound-only internet access; blocks all unsolicited inbound traffic).',
    },
  ],
  'aws-3-serverless': [
    {
      question: 'What causes AWS Lambda Cold Starts, and how do you minimize them for Java/Node APIs?',
      answer:
        'Cold starts occur when AWS provisions a new execution microVM and initializes your runtime/dependencies. Minimize via smaller bundles, **Provisioned Concurrency** for latency-critical paths, **Lambda SnapStart** (for Java — cuts cold starts up to 90%), and keeping VPC ENIs lightweight.',
    },
    {
      question: 'Why do Lambda functions talking to RDS PostgreSQL need RDS Proxy?',
      answer:
        'Each concurrent Lambda container opens its own DB connection; 1,000 concurrent Lambdas instantly exhaust RDS `max_connections`. RDS Proxy pools and multiplexes thousands of Lambda connections into a small, safe number of DB connections.',
    },
  ],
  'aws-4-autoscaling': [
    {
      question: 'Compare EC2 Health Checks vs. ELB/ALB Health Checks in an Auto Scaling Group.',
      answer:
        'EC2 health checks only detect hypervisor/VM crashes. Enabling **ELB Health Checks** detects when the OS is alive but your Java/Node app process is hung or returning HTTP 500s, replacing unhealthy instances automatically.',
    },
    {
      question: 'What is the difference between Target Tracking, Step Scaling, and Scheduled Scaling?',
      answer:
        'Target Tracking maintains a metric like 60% CPU automatically (like a thermostat). Step Scaling adds specific instance counts at thresholds. Scheduled Scaling pre-warms capacity BEFORE known spikes (e.g., 9 AM market open or Black Friday).',
    },
  ],
  'aws-5-cloudfront-failover': [
    {
      question: 'Why should you use CloudFront OAC (Origin Access Control) instead of making an S3 bucket public?',
      answer:
        'OAC keeps S3 100% private (`Block Public Access = ON`) and signs requests with SigV4 so ONLY your CloudFront distribution can fetch objects — ensuring all users pass through CloudFront HTTPS, WAF, and edge caching.',
    },
    {
      question: 'How do you avoid costly CloudFront invalidations (`/*`) on every deploy?',
      answer:
        'Use content-hashed filenames for static JS/CSS/images (`app.8a3f9c.js` with `Cache-Control: immutable, max-age=31536000`) and only invalidate or set short TTL on `index.html`.',
    },
  ],
  'aws-6-cost-well-architected': [
    {
      question: 'Compare VPC Gateway Endpoints vs. Interface Endpoints (PrivateLink).',
      answer:
        'Gateway Endpoints are **FREE** route-table targets available specifically for **S3 and DynamoDB**. Interface Endpoints (PrivateLink) place an ENI in your subnet for 100+ AWS services (SQS, Secrets Manager, ECR) at an hourly + per-GB cost (still cheaper and more secure than NAT Gateway!).',
    },
    {
      question: 'When should you use AWS Spot Instances vs. Savings Plans vs. On-Demand?',
      answer:
        'On-Demand for unpredictable short-term workloads; Compute Savings Plans (up to 66% off) for steady baseline production; Spot Instances (up to 90% off) for stateless fault-tolerant batch jobs, CI runners, and auto-scaled worker pools.',
    },
  ],

  /* ===================== DEVOPS & SRE (6) ===================== */
  'devops-1-docker-layers': [
    {
      question: 'How do Multi-Stage Docker builds improve both image size AND security?',
      answer:
        'Stage 1 (`builder`) installs compilers/devDependencies and builds the JAR/bundle; Stage 2 copies ONLY the compiled artifact into a minimal runtime (`distroless` or `alpine`) — shrinking images from ~1GB to ~50MB and removing shells/compilers from the attack surface.',
    },
    {
      question: 'Why should you NEVER run a container process as `root` in production?',
      answer:
        'If an attacker exploits a vulnerability inside the app, running as `USER nonroot` limits container-escape impact and prevents writing to host-mounted filesystems as UID 0.',
    },
  ],
  'devops-2-nginx-proxy': [
    {
      question: 'What is the difference between a Forward Proxy and a Reverse Proxy?',
      answer:
        'A Forward Proxy sits in front of **clients** (hiding client identity / filtering outbound corporate traffic). A Reverse Proxy (Nginx/Envoy/ALB) sits in front of **servers** (TLS termination, load balancing, caching, hiding backend topology).',
    },
    {
      question: 'Why is trusting `X-Forwarded-For` blindly a security vulnerability?',
      answer:
        'Clients can spoof arbitrary `X-Forwarded-For` headers to bypass IP rate limits! Your app must only trust the IP appended by your own edge proxy/load balancer (`$proxy_add_x_forwarded_for` / trusted proxy hop count).',
    },
  ],
  'devops-3-cicd': [
    {
      question: 'Why is tagging Docker images with `:latest` in Kubernetes an anti-pattern?',
      answer:
        '`:latest` is mutable — you cannot tell which commit is running, rollbacks are ambiguous, and different nodes can pull different versions of `:latest` during autoscaling. Always pin immutable Git SHA or image digest (`@sha256:...`).',
    },
    {
      question: 'What is GitOps (e.g., ArgoCD / Flux) and how does it differ from push-based CI/CD?',
      answer:
        'In pull-based GitOps, an in-cluster controller continuously reconciles Kubernetes state against a Git repo — eliminating drift automatically and avoiding giving external CI runners cluster-admin credentials.',
    },
  ],
  'devops-4-kubernetes': [
    {
      question: 'Explain the difference between Liveness, Readiness, and Startup Probes in Kubernetes.',
      answer:
        '**Startup Probe** protects slow-booting apps (like Java/Spring) before other probes begin. **Readiness Probe** controls whether the Pod receives Service traffic. **Liveness Probe** restarts the container if it is deadlocked.',
      interviewerFollowUp: 'What happens if a Readiness Probe checks a downstream database and the DB blips? Every Pod becomes NotReady at once, causing a total cascading outage! Check local app readiness, not external dependencies.',
    },
    {
      question: 'How do CPU/Memory `requests` vs. `limits` work in Kubernetes?',
      answer:
        '`requests` reserve capacity for the Scheduler to place the Pod. Exceeding CPU `limits` causes CPU throttling (slower responses); exceeding Memory `limits` immediately kills the container with **OOMKilled (exit 137)**.',
    },
  ],
  'devops-5-canary': [
    {
      question: 'Compare Rolling Update vs. Blue-Green vs. Canary deployments.',
      answer:
        '**Rolling** replaces pods gradually (low cost, mixed versions live briefly). **Blue-Green** runs 2 full stacks for instant 1-second traffic switch & rollback (2× compute cost). **Canary** shifts a tiny % (1–5%) of real traffic to v2 with automated metric rollback before ramping to 100%.',
    },
    {
      question: 'What are the Four Golden Signals of SRE Observability?',
      answer:
        'Latency (distinguishing success vs. error latency), Traffic (req/s), Errors (explicit 5xx + implicit wrong content), and Saturation (CPU, RAM, DB pool, queue depth).',
    },
  ],
  'devops-6-terraform-drift': [
    {
      question: 'Why must `terraform.tfstate` be stored remotely with state locking (e.g., S3 + DynamoDB / S3 lockfile)?',
      answer:
        'Local state cannot be shared safely across a team, often contains sensitive values, and concurrent `terraform apply` runs without locking corrupt state and create duplicate cloud resources.',
    },
    {
      question: 'How do you handle Terraform state drift after someone hot-fixed a Security Group in the AWS Console?',
      answer:
        'Run `terraform plan -refresh-only` to inspect the exact drift, then either codify the hotfix into `.tf` files (so Git matches reality) or run `terraform apply` to revert the manual console change.',
    },
  ],
};
