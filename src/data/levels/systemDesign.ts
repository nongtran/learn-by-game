import { Level } from '@/types/curriculum';

export const SYSTEM_DESIGN_LEVELS: Level[] = [
  /* ===================== BASIC (1-3) ===================== */
  {
    id: 'sd-1-load-balancing',
    trackId: 'system-design',
    tier: 'basic',
    order: 1,
    title: 'Horizontal Scaling, L4/L7 Load Balancers & Latency Numbers',
    subtitle: 'Master stateless scaling, L4 vs. L7 routing, and back-of-the-envelope numbers',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'L4 vs. L7 Load Balancing & Stateless Scaling',
        badge: 'Scale 101',
        body: 'Vertical scaling hits hardware limits and creates a Single Point of Failure (SPOF). Horizontal scaling places a **Load Balancer** in front of stateless app servers:\n• **L4 (Transport / TCP — AWS NLB)**: Routes by IP/port only, ultra-fast (millions of req/s), no HTTP inspection.\n• **L7 (Application / HTTP — AWS ALB / Nginx)**: Inspects URL path (`/api` vs. `/static`), cookies, headers, and terminates TLS.',
        diagram: {
          nodes: [
            { id: 'u', label: 'Users', sub: '1,000 req/s', tone: 'blue' },
            { id: 'lb', label: 'L7 Load Balancer', sub: 'TLS + Path Routing + Health Checks', tone: 'violet' },
            { id: 's', label: 'Stateless App ×3', sub: 'Sessions in Redis', tone: 'emerald' },
          ],
          flow: 'Algorithms: Round Robin (equal servers) · Least Connections (long-lived requests / WebSockets)',
        },
        analogy: 'Instead of hiring one superhero cashier, open 4 checkout lanes with a host directing shoppers to the shortest line.',
        pitfall: 'If app servers store user sessions in local RAM, scaling horizontally breaks logins unless you externalize sessions to Redis!',
        takeaway: 'Stateless servers + Load Balancer = horizontal scalability + zero-downtime fault tolerance.',
      },
      {
        title: 'Latency Numbers Every Interviewee Should Know',
        badge: 'Back-of-the-Envelope',
        body: 'Interviewers love grounded numbers (System Design Primer):\n• **RAM read**: ~100 ns\n• **Redis in-memory round-trip (same AZ)**: ~0.5–1 ms\n• **NVMe SSD random read**: ~0.1–1 ms\n• **Indexed SQL query**: ~2–10 ms\n• **Cross-continent packet (US ↔ Europe)**: ~150 ms\n• **Quick QPS math**: 1M Daily Active Users × 10 req/day = 10M req/day ÷ 86,400 ≈ **~115 avg QPS** (plan for 3–5× peak ≈ **500 QPS**).',
        takeaway: 'Memorize 1 day ≈ 86,400s (~100k sec) so you can estimate QPS in 5 seconds during any interview!',
      },
    ],
    interviewQA: [
      {
        question: 'When would you choose an L4 Load Balancer over an L7 Load Balancer?',
        answer:
          'Choose L4 (TCP/UDP) when you need extreme throughput, ultra-low latency, or non-HTTP protocols (WebSockets at massive scale, gRPC passthrough, gaming, custom TCP). Choose L7 when you need path/header routing, TLS termination, WAF, or HTTP caching.',
      },
      {
        question: 'If the Load Balancer itself fails, doesn’t it become a Single Point of Failure?',
        answer:
          'Yes — in production, Load Balancers are deployed as redundant Active-Passive or Active-Active pairs across Availability Zones using floating IPs / BGP Anycast / DNS health checks.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your startup’s single server (100 req/s, 95% uptime) is crashing during a launch! Scale it to ≥ 500 req/s and ≥ 99.5% availability within a $300/mo budget.',
      baseMetrics: { latencyMs: 120, throughputRps: 100, availabilityPct: 95, cost: 50 },
      targets: { maxLatencyMs: 120, minThroughputRps: 500, minAvailabilityPct: 99.5, maxCost: 300 },
      maxNodes: 4,
      requiredNodeIds: ['lb', 'app-cluster'],
      forbiddenNodeIds: ['mega-monolith'],
      flowLabels: ['Users', 'Load Balancer', 'Stateless App Cluster'],
      availableNodes: [
        {
          id: 'lb',
          label: 'Load Balancer (L7)',
          category: 'Networking',
          icon: 'globe',
          cost: 40,
          latencyDelta: 5,
          throughputBonus: 100,
          availabilityBonus: 2.5,
          description: 'Distributes HTTP traffic & removes unhealthy instances.',
        },
        {
          id: 'app-cluster',
          label: 'Stateless App Nodes (×3)',
          category: 'Compute',
          icon: 'server',
          cost: 150,
          latencyDelta: -30,
          throughputBonus: 450,
          availabilityBonus: 2.4,
          description: '3 redundant app instances behind the load balancer.',
        },
        {
          id: 'mega-monolith',
          label: 'Giant Single Server',
          category: 'Anti-Pattern',
          icon: 'cpu',
          cost: 280,
          latencyDelta: -20,
          throughputBonus: 500,
          availabilityBonus: 0,
          description: 'Fast, but still a Single Point of Failure if hardware dies.',
        },
        {
          id: 'redis-sess',
          label: 'Redis Session Store',
          category: 'Cache',
          icon: 'cache',
          cost: 50,
          latencyDelta: -10,
          throughputBonus: 100,
          availabilityBonus: 0.2,
          description: 'Keeps app nodes stateless by storing sessions centrally.',
        },
      ],
    },
    hints: [
      'Avoid the Giant Single Server — it cannot improve availability above 95%!',
      'Combine Load Balancer (L7) + Stateless App Nodes (×3).',
    ],
    ahaCard: {
      headline: 'Scale Out (Horizontal) · Know Your Latency Numbers',
      mentalModel: 'Load Balancer + Stateless Replicas gives throughput + fault tolerance; 1 day ≈ 100,000s for instant QPS math.',
      whenToUse: 'Every production web service and the first 5 minutes of any System Design interview.',
    },
  },
  {
    id: 'sd-2-caching',
    trackId: 'system-design',
    tier: 'basic',
    order: 2,
    title: 'Caching Patterns & The 3 Cache Killers',
    subtitle: 'Cache-Aside vs. Write-Through, plus Stampede, Penetration & Avalanche defenses',
    estimatedMinutes: 6,
    xpReward: 100,
    lesson: [
      {
        title: 'Cache-Aside vs. Write-Through vs. Write-Behind',
        badge: 'Caching Mastery',
        body: '• **Cache-Aside (Lazy)**: App checks Redis (<1ms); on miss, reads DB, populates Redis with TTL. Most common for read-heavy apps.\n• **Write-Through**: App writes to Cache + DB synchronously — always fresh, slightly higher write latency.\n• **Write-Behind (Write-Back)**: App writes to Cache immediately and flushes async to DB — ultra-fast writes, risks data loss if cache crashes before flush.',
        diagram: {
          nodes: [
            { id: 'app', label: 'App Server', sub: '1. Check Redis', tone: 'blue' },
            { id: 'r', label: 'Redis Cache', sub: 'Hit: 1ms!', tone: 'emerald' },
            { id: 'db', label: 'Database', sub: 'Miss only → Fill Cache + Jittered TTL', tone: 'amber' },
          ],
          flow: '90% Cache Hit Rate reduces Database load by 10×!',
        },
        takeaway: 'Default to Cache-Aside + CDN for read-heavy apps, and always pair with an invalidation/TTL strategy.',
      },
      {
        title: 'The 3 Production Cache Killers (Interview Favorite!)',
        badge: 'ByteByteGo Classic',
        body: '1) **Cache Stampede (Thundering Herd)**: One hot key expires and 5,000 concurrent requests slam the DB simultaneously! *Fix*: Singleflight / distributed mutex lock so only 1 request rebuilds the cache, or probabilistic early refresh.\n2) **Cache Penetration**: Attackers query random non-existent IDs (`id=-999`), missing cache AND DB every time! *Fix*: **Bloom Filter** before cache, or cache short-TTL `null` sentinels.\n3) **Cache Avalanche**: 100,000 keys expire at the exact same second! *Fix*: Add **random jitter** to TTL (`300s + random(0..60s)`).',
        pitfall: 'Setting the exact same static TTL (e.g., midnight) on bulk-loaded cache keys guarantees a midnight Cache Avalanche!',
        takeaway: 'Stampede → Mutex/Singleflight · Penetration → Bloom Filter/Null Cache · Avalanche → Jittered TTL.',
      },
    ],
    interviewQA: [
      {
        question: 'How do you prevent a Cache Stampede when a celebrity profile key expires?',
        answer:
          'Use request coalescing (Singleflight / Redis distributed lock `SET key lock NX EX 5`) so only ONE request queries the DB to repopulate the cache while others wait briefly or serve stale-while-revalidate.',
      },
      {
        question: 'When updating data in Cache-Aside, should you update the cache or delete (invalidate) the cache key?',
        answer:
          'Usually **delete/invalidate** the cache key AFTER updating the DB! Updating both concurrently can race out-of-order and leave stale data permanently in Redis; deleting forces the next reader to load the fresh value cleanly.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your product catalog gets 95% reads. DB CPU is pegged at 99% and latency is 220ms! Bring latency ≤ 40ms and throughput ≥ 1200 req/s within $250/mo.',
      baseMetrics: { latencyMs: 220, throughputRps: 200, availabilityPct: 99, cost: 80 },
      targets: { maxLatencyMs: 40, minThroughputRps: 1200, minAvailabilityPct: 99, maxCost: 250 },
      maxNodes: 3,
      requiredNodeIds: ['redis', 'cdn'],
      flowLabels: ['Users', 'CDN Edge', 'Redis Cache', 'DB'],
      availableNodes: [
        {
          id: 'redis',
          label: 'Redis Cache-Aside Cluster',
          category: 'Cache',
          icon: 'cache',
          cost: 70,
          latencyDelta: -130,
          throughputBonus: 700,
          availabilityBonus: 0.5,
          description: 'Sub-millisecond in-memory cache with jittered TTL & singleflight.',
        },
        {
          id: 'cdn',
          label: 'Global Edge CDN',
          category: 'Edge',
          icon: 'globe',
          cost: 60,
          latencyDelta: -60,
          throughputBonus: 500,
          availabilityBonus: 0.4,
          description: 'Caches images & static catalog responses near users.',
        },
        {
          id: 'db-xl',
          label: 'Oversized 64-Core DB',
          category: 'Database',
          icon: 'db',
          cost: 220,
          latencyDelta: -40,
          throughputBonus: 300,
          availabilityBonus: 0,
          description: 'Expensive vertical upgrade that blows the budget.',
        },
      ],
    },
    hints: ['Combining Redis Cache + Global Edge CDN slashes latency by 190ms and adds 1200 req/s for only $130!'],
    ahaCard: {
      headline: 'RAM Beats Disk · Guard Against Stampede, Penetration & Avalanche',
      mentalModel: 'CDN absorbs edge reads; Redis absorbs hot API reads; Jittered TTL + Mutex + Bloom Filter keep the DB safe.',
      whenToUse: 'Catalogs, user profiles, feeds, and any read-heavy system design.',
    },
  },
  {
    id: 'sd-7-consistent-hashing',
    trackId: 'system-design',
    tier: 'basic',
    order: 3,
    title: 'Consistent Hashing & Virtual Nodes',
    subtitle: 'Scale distributed caches and DB shards without remapping 90% of your keys',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Why `hash(key) % N` Fails When Scaling',
        badge: 'Distributed Systems Core',
        body: 'If you route keys with `hash(key) % 4` and 1 server dies (`N` becomes 3), nearly **75–90% of all keys remap** to different servers — triggering a catastrophic cache miss storm! **Consistent Hashing** places both servers and keys on a circular **Hash Ring (0 to $2^{32}-1$)**; each key walks clockwise to the first server it meets. Adding or removing a server only moves **$K/N$ keys** (just its immediate neighbor slice)!',
        diagram: {
          nodes: [
            { id: 'r', label: 'Hash Ring (0..2³²-1)', sub: 'Keys walk clockwise → server', tone: 'violet' },
            { id: 'vn', label: 'Virtual Nodes (100–200/server)', sub: 'Prevents uneven hot partitions!', tone: 'emerald' },
            { id: 'mv', label: 'Only K/N Keys Move', sub: 'Zero cache-miss storm on rescale!', tone: 'blue' },
          ],
          flow: 'Used by DynamoDB, Cassandra, Discord, Akamai CDN, and Redis Cluster!',
        },
        pitfall:
          'With only 3 physical servers on a hash ring, random hash positions can give Server A 60% of the ring and Server B 10%! **Virtual Nodes** place 100–200 virtual replicas of each server around the ring so load balances evenly (~33% each) and bigger machines can get more vnodes.',
        takeaway: 'Consistent Hashing minimizes key movement to $K/N$; Virtual Nodes guarantee even load distribution.',
      },
    ],
    interviewQA: [
      {
        question: 'What happens if one physical node with 150 virtual nodes crashes?',
        answer:
          'Its 150 small key ranges are spread evenly across ALL remaining healthy servers on the ring instead of dumping 100% of its traffic onto a single unfortunate neighbor (preventing cascading overload!).',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Solve two Consistent Hashing design decisions for a distributed Redis cluster.',
      complexityBadge: 'O(K/N) Key Remap',
      steps: [
        {
          visualTitle: 'Cluster scales from 4 Redis nodes → 5 Redis nodes (10M cached keys)',
          items: [
            { label: 'hash % N', value: '~80% Misses!', state: 'highlight' },
            { label: 'Hash Ring', value: '~20% (K/N)', state: 'found' },
          ],
          question: 'Why does Consistent Hashing dramatically beat `hash(key) % N` when adding Node 5?',
          options: [
            { id: 'kn', label: 'Only ~1/5 (K/N) of keys move to Node 5; 80% of cache stays warm!', detail: 'Prevents DB overload during autoscaling' },
            { id: 'zero', label: '0 keys move when adding a new node', detail: 'Some keys MUST move so the new node actually carries load' },
          ],
          correctOptionId: 'kn',
          explanation: 'Spot on! Consistent Hashing moves only the minimal $K/N$ keys needed to give Node 5 its fair share.',
        },
        {
          visualTitle: 'Ring with 3 physical nodes has skewed gaps: Node A owns 58% of keys!',
          items: [
            { label: 'Node A', value: '58% (Hot!)', state: 'highlight' },
            { label: 'Node B', value: '27%', state: 'default' },
            { label: 'Node C', value: '15%', state: 'default' },
          ],
          question: 'How do you make key distribution uniform (~33% each) on the hash ring?',
          options: [
            { id: 'vnodes', label: 'Assign 150 Virtual Nodes per physical server around the ring', detail: 'Smooths statistical skew AND spreads failover load evenly!' },
            { id: 'mod', label: 'Switch back to `hash(key) % 3`', detail: 'Reintroduces massive key remapping whenever a node dies' },
          ],
          correctOptionId: 'vnodes',
          explanation: 'Exact! Virtual Nodes eliminate hash ring skew and let heterogeneous hardware carry weighted shares.',
        },
      ],
    },
    hints: [
      'Consistent Hashing moves only $K/N$ keys on rescale.',
      'Virtual Nodes solve uneven ring spacing and hot-spot failover.',
    ],
    ahaCard: {
      headline: 'Consistent Hashing ($K/N$ Movement) + Virtual Nodes (Even Balance)',
      mentalModel: 'Place servers on a clock face with 150 virtual pins each; keys walk clockwise to the nearest pin.',
      whenToUse: 'Distributed caches, sharded NoSQL stores (DynamoDB/Cassandra), and sticky load balancers.',
    },
  },

  /* ===================== INTERMEDIATE (4-6) ===================== */
  {
    id: 'sd-3-rate-limiting',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 4,
    title: 'API Gateway & Distributed Rate Limiting',
    subtitle: 'Compare Token Bucket, Sliding Window, and atomic Redis Lua limiters',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Rate Limiting Algorithms Compared',
        badge: 'ByteByteGo Classic',
        body: '• **Token Bucket** (Stripe/AWS): Refills at steady rate up to burst cap — allows short bursts smoothly.\n• **Leaky Bucket**: Fixed-rate outflow queue — smooths traffic strictly, drops bursts.\n• **Fixed Window Counter**: Simple, but suffers a **2× boundary spike** (e.g., 100 reqs at 0:59 + 100 reqs at 1:01).\n• **Sliding Window Counter**: Weighted average of previous + current window — eliminates boundary spikes with tiny memory!',
        diagram: {
          nodes: [
            { id: 'bot', label: 'Burst Traffic', sub: '500 req/s', tone: 'rose' },
            { id: 'gw', label: 'API Gateway', sub: 'Atomic Redis Lua Script', tone: 'violet' },
            { id: 'ok', label: 'Allowed → Backend', sub: 'HTTP 429 + Retry-After', tone: 'emerald' },
          ],
          flow: 'Run check-and-decrement inside a single Redis Lua script to avoid distributed race conditions!',
        },
        pitfall:
          'Running `GET count` then `INCR count` as two separate Redis calls from multiple API Gateways has a race condition! Always execute them atomically in a **Redis Lua script**.',
        takeaway: 'Use Token Bucket (for bursts) or Sliding Window Counter in Redis via atomic Lua scripts, returning HTTP 429 + `Retry-After`.',
      },
    ],
    interviewQA: [
      {
        question: 'Why does Fixed Window rate limiting fail at window boundaries?',
        answer:
          'If the limit is 100 req/min, a user can send 100 requests at 12:00:59 and another 100 at 12:01:01 — pushing 200 requests in 2 seconds! Sliding Window Log or Sliding Window Counter solves this.',
      },
      {
        question: 'Should rate limiting fail-open or fail-closed if Redis goes down?',
        answer:
          'Depends on risk: for public e-commerce browsing, **fail-open** (keep serving users, fall back to local per-node limits). For costly AI inference or auth/login brute-force protection, **fail-closed** or strict local fallback.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Scraper Bot Flooding /api/search — DB Connections Exhausted',
      severity: 'SEV-1',
      metrics: [
        { label: 'Incoming RPS', value: '18,000 /s (10x)', status: 'crit' },
        { label: 'DB CPU', value: '100%', status: 'crit' },
        { label: 'HTTP 429', value: '0%', status: 'warn' },
        { label: 'Legit Users', value: '503 Timeout', status: 'crit' },
      ],
      logs: [
        '[WARN] IP 203.0.113.44 sent 14,200 requests to /api/search in 60s',
        '[ERROR] Postgres: FATAL: remaining connection slots are reserved',
        '[ERROR] Upstream timeout 504 on /api/checkout',
      ],
      question: 'Which immediate architectural control restores service for real users?',
      actions: [
        {
          id: 'rl',
          label: 'Enable Edge Token-Bucket Rate Limiter in Redis (HTTP 429)',
          command: 'gatewayctl rate-limit --path /api/search --rps 20 --burst 40 --key ip',
          outcome: 'Scraper traffic dropped at the edge with HTTP 429 + Retry-After! DB CPU drops to 18% and /api/checkout recovers.',
        },
        {
          id: 'pool',
          label: 'Raise DB max_connections to 10,000',
          command: 'ALTER SYSTEM SET max_connections = 10000;',
          outcome: 'Database runs out of RAM and crashes from context-switching overhead.',
        },
        {
          id: 'restart',
          label: 'Restart All App Servers',
          command: 'kubectl rollout restart deploy/api',
          outcome: 'Bot immediately floods the fresh servers again within 3 seconds.',
        },
      ],
      correctActionId: 'rl',
    },
    hints: ['Stop the flood at the edge (API Gateway) before it consumes DB connections.'],
    ahaCard: {
      headline: 'Shed Load Fast at the Edge (HTTP 429 + Atomic Redis Lua)',
      mentalModel: 'Token Bucket allows legitimate bursts; Sliding Window prevents boundary spikes.',
      whenToUse: 'Public APIs, login endpoints, search APIs, and multi-tenant SaaS protection.',
    },
  },
  {
    id: 'sd-4-async-queues',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 5,
    title: 'Kafka, SQS & The Transactional Outbox Pattern',
    subtitle: 'Decouple spikes with event streaming and solve the dual-write problem cleanly',
    estimatedMinutes: 6,
    xpReward: 150,
    lesson: [
      {
        title: 'SQS (Task Queue) vs. Kafka (Event Log)',
        badge: 'Async Architecture',
        body: '• **SQS / RabbitMQ**: Push/pull work queues — once a worker acknowledges a message, it is deleted. Great for background jobs (emails, PDFs) with a **Dead Letter Queue (DLQ)** for poison messages.\n• **Apache Kafka**: Durable, partitioned append-only log — multiple independent **Consumer Groups** (Analytics, Billing, Fraud) can read & replay the exact same event stream! Ordering is guaranteed **only within a single partition** (partition by `order_id` or `user_id`).',
        diagram: {
          nodes: [
            { id: 'api', label: 'Order API', sub: 'Tx: Orders + Outbox', tone: 'blue' },
            { id: 'q', label: 'Kafka / SQS', sub: 'Partitions + DLQ', tone: 'amber' },
            { id: 'w', label: 'Consumer Groups', sub: 'Email, Invoice, Analytics', tone: 'emerald' },
          ],
          flow: 'Transactional Outbox solves dual-write: write Order + Event in ONE DB Tx, then relay to Kafka!',
        },
        pitfall:
          '**The Dual-Write Trap**: If your service commits to Postgres and THEN calls `kafka.send()`, a crash between those two lines loses the event forever! Fix it with the **Transactional Outbox Pattern** (write the event to an `outbox` table in the SAME SQL transaction, and relay via Debezium CDC or a poller).',
        takeaway: 'Use queues to decouple slow work & absorb spikes; use Transactional Outbox to guarantee DB + Event consistency.',
      },
    ],
    interviewQA: [
      {
        question: 'How does Kafka guarantee message ordering, and what is its scaling limit?',
        answer:
          'Kafka guarantees strict ordering ONLY within a single partition (by using a partition key like `user_id`). Within a single consumer group, max parallel consumers = number of partitions.',
      },
      {
        question: 'How do you solve the Dual-Write problem between Postgres and Kafka?',
        answer:
          'Use the Transactional Outbox Pattern: insert the domain row AND the event row into an `outbox` table inside the SAME local ACID transaction. A CDC connector (Debezium) tails the DB WAL and publishes to Kafka reliably with at-least-once delivery.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Black Friday flash sale! Checkout API latency is 450ms because it waits synchronously for PDF invoices and emails. Get latency ≤ 80ms, throughput ≥ 2000 req/s, and availability ≥ 99.9% within $350/mo.',
      baseMetrics: { latencyMs: 450, throughputRps: 300, availabilityPct: 98.5, cost: 100 },
      targets: { maxLatencyMs: 80, minThroughputRps: 2000, minAvailabilityPct: 99.9, maxCost: 350 },
      maxNodes: 3,
      requiredNodeIds: ['queue', 'workers'],
      flowLabels: ['Checkout API', 'Message Queue', 'Async Workers + DLQ'],
      availableNodes: [
        {
          id: 'queue',
          label: 'Message Queue (SQS/Kafka)',
          category: 'Messaging',
          icon: 'layers',
          cost: 60,
          latencyDelta: -300,
          throughputBonus: 1200,
          availabilityBonus: 1.0,
          description: 'Buffers spikes & decouples API from slow email/PDF jobs.',
        },
        {
          id: 'workers',
          label: 'Auto-Scaling Worker Pool + DLQ',
          category: 'Compute',
          icon: 'cpu',
          cost: 120,
          latencyDelta: -90,
          throughputBonus: 800,
          availabilityBonus: 0.45,
          description: 'Processes queued jobs reliably with Dead Letter Queue retries.',
        },
        {
          id: 'sync-smtp',
          label: 'Extra Sync Email Server',
          category: 'Anti-Pattern',
          icon: 'server',
          cost: 150,
          latencyDelta: -30,
          throughputBonus: 100,
          availabilityBonus: 0.1,
          description: 'Still blocks the HTTP checkout thread!',
        },
      ],
    },
    hints: ['Decouple checkout using the Message Queue + Auto-Scaling Worker Pool + DLQ.'],
    ahaCard: {
      headline: 'Queue = Shock Absorber · Transactional Outbox = Zero Lost Events',
      mentalModel: 'Fast synchronous path for the user; reliable asynchronous queue + workers + DLQ for heavy lifting.',
      whenToUse: 'Emails, video encoding, webhooks, order fulfillment, and spike-heavy ingestion.',
    },
  },
  {
    id: 'sd-5-idempotency',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 6,
    title: 'Idempotency & Distributed Transactions (Saga vs. 2PC)',
    subtitle: 'Prevent double charges on retries and coordinate multi-service workflows cleanly',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'Idempotency Keys + Saga Pattern',
        badge: 'Payments & Reliability',
        body: 'In distributed systems, networks drop responses and queues deliver **at-least-once**. Requiring a client-generated **`Idempotency-Key`** (stored with a UNIQUE constraint) ensures retries return the exact same result without double-charging.\n\nFor multi-microservice transactions (Order → Inventory → Payment), avoid blocking **Two-Phase Commit (2PC)** across microservices! Use the **Saga Pattern**: each service commits locally and emits an event; if Payment fails, compensating actions (`ReleaseInventory`, `CancelOrder`) roll back gracefully.',
        diagram: {
          nodes: [
            { id: 'k', label: 'Idempotency-Key', sub: 'Unique DB constraint', tone: 'blue' },
            { id: 'sg', label: 'Saga Orchestrator', sub: 'Reserve → Charge → Ship', tone: 'amber' },
            { id: 'cp', label: 'Compensating Tx', sub: 'Undo if step fails!', tone: 'emerald' },
          ],
          flow: 'At-Least-Once Delivery + Idempotency = Exactly-Once Business Effect!',
        },
        takeaway: 'Every payment/order endpoint needs an `Idempotency-Key`, and multi-service workflows use Sagas with compensating actions instead of 2PC.',
      },
    ],
    interviewQA: [
      {
        question: 'Why is Two-Phase Commit (2PC) rarely used across modern microservices?',
        answer:
          '2PC holds database locks across multiple services while waiting on a central coordinator — creating high latency, poor availability (if the coordinator crashes, locks stay stuck), and tight coupling. Sagas keep locks short and local.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Distributed API Flow',
      prompt:
        'Order the server steps to process a `POST /payments` request safely with an `Idempotency-Key`.',
      blocks: [
        { id: 'i3', code: 'Charge payment provider & save receipt', comment: 'Execute side effect once' },
        { id: 'i1', code: 'Read Idempotency-Key header from request', comment: 'Identify logical operation' },
        { id: 'i4', code: 'Store final response under Idempotency-Key & return 200', comment: 'Cache for future retries' },
        { id: 'i2', code: 'Check DB: if key exists, return saved response immediately', comment: 'Short-circuit duplicate retry' },
      ],
      correctOrder: ['i1', 'i2', 'i3', 'i4'],
    },
    hints: ['Check for an existing key BEFORE charging the payment provider!'],
    ahaCard: {
      headline: 'Idempotency Stops Double Charges · Saga Coordinates Microservices',
      mentalModel: 'Treat retries as normal; deduplicate by Idempotency-Key and roll back multi-service failures with compensating actions.',
      whenToUse: 'Payments, order creation, webhook handlers, and Kafka/SQS consumers.',
    },
  },

  /* ===================== ADVANCED (7-9) ===================== */
  {
    id: 'sd-6-global-scale',
    trackId: 'system-design',
    tier: 'advanced',
    order: 7,
    title: 'Global Multi-Region, CAP/PACELC & Resilience Patterns',
    subtitle: 'Beat the speed of light, trade consistency vs. latency, and stop cascading failures',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'CAP, PACELC & Multi-Region Physics',
        badge: 'Staff Architecture',
        body: 'A round-trip packet from Tokyo to Virginia takes ~180ms purely due to physics. Global systems use **Geo-DNS + Edge CDN + Multi-Region clusters**. Remember **PACELC**:\n• If there is a **P**artition: choose **A**vailability (AP — DynamoDB/Cassandra) or **C**onsistency (CP — Banking/Spanner).\n• **E**lse (normal operation!): choose **L**atency (async replication) or **C**onsistency (sync quorum writes).',
        diagram: {
          nodes: [
            { id: 'dns', label: 'Geo-DNS (Route 53)', sub: 'Routes to nearest healthy region', tone: 'violet' },
            { id: 'cb', label: 'Circuit Breaker + Jitter', sub: 'Stops retry storms!', tone: 'amber' },
            { id: 'ap', label: 'Multi-Region Clusters', sub: 'US / EU / APAC failover', tone: 'emerald' },
          ],
          flow: 'Resilience trio: Circuit Breaker (fail fast) + Bulkhead (isolate pools) + Exponential Backoff with Jitter',
        },
        pitfall:
          'Retrying failed calls immediately in a tight loop creates a **Retry Storm** that DDoSes your own recovering service! Always use **Exponential Backoff + Random Jitter** + a **Circuit Breaker**.',
        takeaway: 'Use Geo-DNS + CDN + Multi-Region for global latency/SLA, and Circuit Breakers + Jittered Backoff to prevent cascading outages.',
      },
    ],
    interviewQA: [
      {
        question: 'Why do senior engineers prefer PACELC over CAP alone?',
        answer:
          'CAP only describes behavior during rare network partitions. PACELC also captures the everyday trade-off during normal operation: synchronous replication gives strong Consistency at higher Latency, while async replication gives low Latency with eventual consistency.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your global SaaS must serve Asia & Europe with latency ≤ 45ms, throughput ≥ 5000 req/s, and 99.95% availability (survive full region outage) within $600/mo.',
      baseMetrics: { latencyMs: 210, throughputRps: 1000, availabilityPct: 99.0, cost: 150 },
      targets: { maxLatencyMs: 45, minThroughputRps: 5000, minAvailabilityPct: 99.95, maxCost: 600 },
      maxNodes: 4,
      requiredNodeIds: ['geodns', 'cdn', 'multi-region'],
      flowLabels: ['Global Users', 'Geo-DNS', 'Edge CDN', 'Multi-Region Clusters'],
      availableNodes: [
        {
          id: 'geodns',
          label: 'Geo-DNS + Health Failover',
          category: 'Routing',
          icon: 'globe',
          cost: 50,
          latencyDelta: -40,
          throughputBonus: 500,
          availabilityBonus: 0.45,
          description: 'Directs users to nearest healthy region automatically.',
        },
        {
          id: 'cdn',
          label: 'Global Edge CDN',
          category: 'Edge',
          icon: 'cache',
          cost: 100,
          latencyDelta: -75,
          throughputBonus: 2500,
          availabilityBonus: 0.2,
          description: 'Terminates TLS & caches content in 200+ edge cities.',
        },
        {
          id: 'multi-region',
          label: 'Active-Active Regional Clusters',
          category: 'Compute + DB',
          icon: 'server',
          cost: 260,
          latencyDelta: -60,
          throughputBonus: 2000,
          availabilityBonus: 0.34,
          description: 'Independent compute & local read replicas in US, EU, and APAC.',
        },
      ],
    },
    hints: ['Deploy all 3 pillars of global scale: Geo-DNS, Global Edge CDN, and Active-Active Regional Clusters.'],
    ahaCard: {
      headline: 'Move Compute Closer to Users · Know PACELC & Circuit Breakers',
      mentalModel: 'Geo-DNS routes, CDN caches at edge, Multi-Region isolates blast radius, Circuit Breakers stop retry storms.',
      whenToUse: 'Global SaaS, streaming platforms, e-commerce, and 99.99% SLAs.',
    },
  },
  {
    id: 'sd-8-news-feed-chat',
    trackId: 'system-design',
    tier: 'advanced',
    order: 8,
    title: 'FAANG HLD: News Feed (Hybrid Fan-Out) & Chat (WebSockets)',
    subtitle: 'Solve the celebrity fan-out problem and design real-time bidirectional messaging',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'News Feed: Why Pure Push Breaks on Celebrities',
        badge: 'Hello Interview / ByteByteGo #1',
        body: '• **Fan-out-on-Write (Push)**: When Alice posts, push `post_id` into all 500 of her followers’ pre-computed Redis timelines → O(1) instant feed reads!\n• **The Celebrity Trap**: If a celebrity with **50 million followers** posts, pushing 50M Redis writes causes massive lag!\n• **The Winning Answer — Hybrid Fan-Out**: Push for normal users (<10k followers), and **Fan-out-on-Read (Pull)** & merge celebrity posts at read time!',
        diagram: {
          nodes: [
            { id: 'n', label: 'Normal User Posts', sub: 'Push to Redis timelines', tone: 'emerald' },
            { id: 'c', label: 'Celebrity Posts (50M)', sub: 'Merged on Read (Pull!)', tone: 'amber' },
            { id: 'ws', label: 'Chat: WebSockets', sub: 'Stateful GW + Redis Pub/Sub', tone: 'blue' },
          ],
          flow: 'Real-time protocols: WebSockets (bidirectional chat) · SSE (1-way LLM streaming/tickers) · Long Polling (fallback)',
        },
        takeaway: 'News Feed = Hybrid Fan-Out (Push normal + Pull celebrities). Chat = Stateful WebSocket servers connected via Redis Pub/Sub / Kafka + Sequence IDs for ordering.',
      },
    ],
    interviewQA: [
      {
        question: 'In a Chat system (WhatsApp/Slack), how does Server A deliver a message to User B connected to Server C?',
        answer:
          'A Session Registry (Redis) maps `user_id -> ws_server_id`. Server A persists the message to DB (with a monotonic Snowflake/sequence ID for ordering), looks up User B’s gateway (`Server C`), and forwards it via Redis Pub/Sub or Kafka; if User B is offline, send a Push Notification (APNs/FCM).',
      },
      {
        question: 'When should you pick Server-Sent Events (SSE) instead of WebSockets?',
        answer:
          'When communication is strictly 1-way server→client (like ChatGPT token streaming, live stock tickers, or notification feeds). SSE runs over plain HTTP/2, auto-reconnects natively, and works cleanly with standard HTTP proxies.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Make the two signature architectural calls in a FAANG News Feed & Real-Time Chat interview.',
      complexityBadge: 'Hybrid Fan-Out + WS',
      steps: [
        {
          visualTitle: 'Twitter/X Feed: A celebrity with 40M followers posts a photo',
          items: [
            { label: 'Pure Push', value: '40M writes!', state: 'highlight' },
            { label: 'Hybrid', value: 'Pull + Merge', state: 'found' },
          ],
          question: 'How do you deliver this post without stalling the Redis write queue for minutes?',
          options: [
            { id: 'hybrid', label: 'Hybrid Fan-Out: Push for normal users, Pull & merge celebrity posts on feed read', detail: 'Fast reads + zero 40M-write celebrity storms!' },
            { id: 'push-all', label: 'Synchronously push to all 40M followers before returning HTTP 200', detail: 'Times out immediately and melts Redis!' },
          ],
          correctOptionId: 'hybrid',
          explanation: 'Gold-standard answer! Hybrid Fan-Out combines O(1) reads for 99.9% of posts with zero celebrity fan-out lag.',
        },
        {
          visualTitle: 'Real-Time Chat App: 2M simultaneous users sending & receiving live messages',
          items: [
            { label: 'Short Poll', value: 'Wasteful HTTP', state: 'eliminated' },
            { label: 'WebSockets', value: 'Full-Duplex', state: 'active' },
          ],
          question: 'Which protocol + cross-server routing design scales 2M bidirectional chat connections?',
          options: [
            { id: 'ws-pubsub', label: 'Persistent WebSockets + Redis Session Registry + Pub/Sub / Kafka routing', detail: 'Low-latency bidirectional delivery across many WS servers' },
            { id: 'poll-1s', label: 'HTTP GET `/messages` every 500ms from every phone', detail: '4M empty HTTP requests/sec — destroys servers and phone batteries!' },
          ],
          correctOptionId: 'ws-pubsub',
          explanation: 'Spot on! Persistent WebSockets + Pub/Sub cross-server routing + offline push notifications is the exact WhatsApp/Slack architecture.',
        },
      ],
    },
    hints: [
      'Celebrities break pure fan-out-on-write → use Hybrid Fan-Out.',
      'Bidirectional low-latency chat → WebSockets + Redis/Kafka cross-gateway routing.',
    ],
    ahaCard: {
      headline: 'Hybrid Fan-Out for Feeds · WebSockets + Pub/Sub for Chat',
      mentalModel: 'Push small fan-outs, pull huge fan-outs; use WebSockets for 2-way chat and SSE for 1-way streams.',
      whenToUse: 'Social feeds, activity timelines, messaging apps, and collaborative live tools.',
    },
  },
  {
    id: 'sd-9-ticketmaster-flash-sale',
    trackId: 'system-design',
    tier: 'advanced',
    order: 9,
    title: 'FAANG HLD: Ticketmaster / Flash Sale (Zero Overselling)',
    subtitle: 'Survive 100,000 concurrent buyers fighting for 10,000 seats without double-booking',
    estimatedMinutes: 6,
    xpReward: 250,
    lesson: [
      {
        title: 'Absorbing the Spike + Locking the Exact Seat',
        badge: 'Hello Interview Classic',
        body: 'In a Taylor Swift Ticketmaster drop or Flash Sale, 100,000 buyers click "Buy" in 1 second for 10,000 seats. You must solve TWO problems:\n1) **Traffic Shock Absorption**: Put a **Virtual Waiting Room (Queue)** at the edge so only a controlled rate enters checkout.\n2) **Zero Double-Booking**: Hold a selected seat for 10 minutes using a **Redis Distributed Lock with TTL** (or DB row `status = HELD, expires_at` + **Optimistic Locking `WHERE status=\'AVAILABLE\' AND version=?`**). If payment fails or times out, the seat auto-releases!',
        diagram: {
          nodes: [
            { id: 'wr', label: 'Virtual Waiting Room', sub: 'Smooths 100k → 2k/s', tone: 'violet' },
            { id: 'hd', label: 'Redis Seat Hold (TTL 10m)', sub: 'Atomic SET NX EX', tone: 'amber' },
            { id: 'db', label: 'ACID DB + Optimistic Lock', sub: 'Zero overselling!', tone: 'emerald' },
          ],
          flow: 'Waiting Room protects checkout · Atomic seat hold + ACID DB commit guarantees 0 double-bookings!',
        },
        takeaway: 'High-contention booking = Virtual Waiting Room + TTL Seat Reservation + ACID DB Optimistic/Pessimistic Lock.',
      },
    ],
    interviewQA: [
      {
        question: 'Why use a 10-minute TTL seat hold in Redis/DB instead of holding a SQL row lock during checkout?',
        answer:
          'Never hold a SQL transaction lock while a user types their credit card for 5 minutes — it exhausts DB connections and blocks other queries! A logical reservation (`status = HELD, held_until = now + 10m` or Redis `SET seat:A1 user NX EX 600`) commits in milliseconds and auto-expires cleanly.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Concert drop! 50,000 fans hit checkout at once (latency 600ms, DB deadlocking, double-sold seats!). Hit ≤ 80ms latency, ≥ 4000 req/s, ≥ 99.95% availability, and ZERO overselling within $480/mo.',
      baseMetrics: { latencyMs: 600, throughputRps: 400, availabilityPct: 98.0, cost: 100 },
      targets: { maxLatencyMs: 80, minThroughputRps: 4000, minAvailabilityPct: 99.95, maxCost: 480 },
      maxNodes: 4,
      requiredNodeIds: ['waiting-room', 'seat-lock', 'acid-db'],
      forbiddenNodeIds: ['no-lock'],
      flowLabels: ['100k Fans', 'Virtual Waiting Room', 'Redis TTL Seat Hold', 'ACID Booking DB'],
      availableNodes: [
        {
          id: 'waiting-room',
          label: 'Edge Virtual Waiting Room + CDN',
          category: 'Traffic Shaping',
          icon: 'globe',
          cost: 80,
          latencyDelta: -260,
          throughputBonus: 2400,
          availabilityBonus: 1.0,
          description: 'Queues 100k fans at the edge and meters checkout traffic smoothly.',
        },
        {
          id: 'seat-lock',
          label: 'Redis Atomic Seat Hold (SET NX + TTL)',
          category: 'Contention',
          icon: 'cache',
          cost: 90,
          latencyDelta: -200,
          throughputBonus: 1100,
          availabilityBonus: 0.5,
          description: 'Reserves seats for 10m atomically and auto-releases abandoned carts.',
        },
        {
          id: 'acid-db',
          label: 'Multi-AZ ACID DB (Optimistic Locking)',
          category: 'Database',
          icon: 'db',
          cost: 160,
          latencyDelta: -80,
          throughputBonus: 500,
          availabilityBonus: 0.48,
          description: 'Finalizes paid bookings atomically with zero double-booking.',
        },
        {
          id: 'no-lock',
          label: 'Eventual-Consistency No-Lock Writes',
          category: 'Anti-Pattern',
          icon: 'server',
          cost: 60,
          latencyDelta: -100,
          throughputBonus: 1000,
          availabilityBonus: 0.2,
          description: 'Fast, but sells the same front-row seat to 14 different fans!',
        },
      ],
    },
    hints: [
      'Never use Eventual-Consistency No-Lock Writes for limited seat inventory!',
      'Combine Edge Virtual Waiting Room + Redis Atomic Seat Hold (TTL) + Multi-AZ ACID DB ($430/mo total).',
    ],
    ahaCard: {
      headline: 'Waiting Room Absorbs Spikes · TTL Hold + ACID DB Stops Overselling',
      mentalModel: 'Logical 10-minute holds beat long SQL locks; atomic `SET NX EX` + DB version checks guarantee 0 double-bookings.',
      whenToUse: 'Ticketing (Ticketmaster), flash sales, hotel/airline booking, and limited-edition drops.',
    },
  },
];
