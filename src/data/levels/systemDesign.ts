import { Level } from '@/types/curriculum';

export const SYSTEM_DESIGN_LEVELS: Level[] = [
  /* ===================== BASIC — FRAMEWORK, BUILDING BLOCKS & STARTER PROBLEMS (1-5) ===================== */
  {
    id: 'sd-0-interview-framework',
    trackId: 'system-design',
    tier: 'basic',
    order: 1,
    title: 'The 45-Minute Interview Framework & Scale Math',
    subtitle: 'Structure any open-ended design round in 6 clear steps without freezing or rambling',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'The System Design Handbook 6-Step Framework (45 Mins)',
        badge: 'Handbook Framework',
        body: 'Most candidates who struggle in System Design don’t lack knowledge — they lack structure and jump straight into drawing boxes at minute 1! Follow this repeatable 45-minute cadence:\n1) **Clarify Requirements (5m)**: Agree on core functional use cases, what is *out of scope*, and top non-functional goals (latency, availability vs. consistency, read:write ratio).\n2) **Estimate Scale (3–5m)**: Rough DAU → Read/Write QPS, storage/year, bandwidth. Round aggressively!\n3) **Define API & Data Model (5m)**: List main endpoints & primary entities *before* boxes and arrows.\n4) **Draw High-Level Design (10m)**: Client → LB → Services → Cache/Queue → DB; trace 1 read & 1 write end-to-end.\n5) **Deep Dive (10–15m)**: Go deep on the 1–2 hardest bottlenecks your interviewer cares about.\n6) **Wrap Up (3–5m)**: Failure modes, SPOFs, observability metrics, and trade-offs.',
        diagram: {
          nodes: [
            { id: 's1', label: '1–2. Scope & Estimate', sub: '10m · Functional + QPS/TB', tone: 'blue' },
            { id: 's2', label: '3–4. API, Data & HLD', sub: '15m · Endpoints → End-to-End Box Flow', tone: 'violet' },
            { id: 's3', label: '5–6. Deep Dive & Trade-offs', sub: '20m · Bottlenecks, Sharding & SPOFs', tone: 'emerald' },
          ],
          flow: 'Golden habit: Say every trade-off out loud ("I choose eventual consistency here so feed reads stay <50ms")!',
        },
        pitfall:
          'Drawing Kafka, 6 microservices, and sharded NoSQL at minute 2 before asking whether you have 1,000 users or 100M users is the #1 red flag in interviews!',
        takeaway: 'Never draw boxes before clarifying scope, estimating read/write QPS, and writing your core API endpoints.',
      },
      {
        title: '5-Second Back-of-the-Envelope Estimation Cheatsheet',
        badge: 'Capacity Math',
        body: 'Round aggressively — interviewers grade orders of magnitude, not exact decimals:\n• **Seconds per day**: $86,400 \\approx \\mathbf{10^5}$ (100,000s). So **10M requests/day $\\approx$ 100 QPS** (plan for **3–5× peak $\\approx$ 400 QPS**).\n• **Seconds per year**: $\\approx 3 \\times 10^7$ (~30M sec).\n• **Powers of 10**: $10^3$ = 1 KB · $10^6$ = 1 MB · $10^9$ = 1 GB · $10^{12}$ = 1 TB · $10^{15}$ = 1 PB.\n• **Rule of Thumb Capacities**: 1 Redis node $\\approx$ **50k–100k QPS** · 1 Postgres primary $\\approx$ **5k–10k simple QPS** · 1 stateless web node $\\approx$ **1k–5k QPS**.',
        analogy: 'Back-of-the-envelope math is checking whether your luggage fits in a backpack (1 Postgres box) before renting a cargo ship (multi-region sharded NoSQL).',
        takeaway: 'Divide daily requests by 100,000 to get average QPS instantly, multiply by 3–5× for peak, and let numbers justify caching or sharding.',
      },
    ],
    interviewQA: [
      {
        question: '50M Daily Active Users each make 20 timeline reads and 1 post per day. What are your average Read QPS, Write QPS, and 1-year post storage (500 bytes/post)?',
        answer:
          'Reads: 50M × 20 = 1B/day ÷ 100,000s ≈ **10,000 Read QPS** (~30k–50k peak). Writes: 50M × 1 = 50M/day ÷ 100,000s ≈ **500 Write QPS**. Storage: 50M posts/day × 500B = 25 GB/day × 365 ≈ **~9 TB/year** (easily fits on 1–2 DB shards + Redis cache for reads; media goes to S3 + CDN!).',
        interviewerFollowUp:
          'Why did calculating 500 Write QPS vs. 10,000 Read QPS immediately change your architecture? (Because 20:1 read-heavy means Redis caching + Read Replicas solve 90% of scale without premature write sharding!)',
      },
      {
        question: 'What are the top 3 mistakes candidates make in a 45-minute System Design interview?',
        answer:
          '1) Jumping into High-Level boxes without clarifying functional/non-functional scope or scale. 2) Listing buzzwords ("let’s add Kafka and sharding") without stating the bottleneck or trade-off. 3) Going down a 20-minute rabbit hole on auth/login instead of checking in with the interviewer on where to deep-dive.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt:
        'Order the 6 stages of a 45-minute System Design interview according to the System Design Handbook framework.',
      context: 'Interviewer prompt: "Design a global notification & activity feed service."',
      stages: [
        { id: 'f3', label: 'Define Core APIs & Data Entities', command: 'POST /posts, GET /feed?cursor= · users/posts schema (5m)', durationSec: 5 },
        { id: 'f1', label: 'Clarify Scope & Non-Functional Goals', command: 'confirm features, read:write ratio, latency vs consistency (5m)', durationSec: 5 },
        { id: 'f5', label: 'Deep Dive Hardest Bottlenecks', command: 'solve celebrity hybrid fan-out, hot keys & sharding (15m)', durationSec: 15 },
        { id: 'f2', label: 'Back-of-the-Envelope Scale Estimate', command: 'compute DAU -> Read/Write QPS & TB/year storage (5m)', durationSec: 5 },
        { id: 'f6', label: 'Wrap Up Trade-offs & Observability', command: 'review SPOFs, failover, p99 alerts & next steps (5m)', durationSec: 5 },
        { id: 'f4', label: 'Sketch End-to-End High-Level Design', command: 'Client -> LB -> Service -> Redis/Kafka -> DB walkthrough (10m)', durationSec: 10 },
      ],
      correctOrder: ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'],
      successOutput: [
        '00–10m: Scope locked & 10k Read / 500 Write QPS estimated cleanly',
        '10–25m: APIs, schema & clean end-to-end High-Level Design traced',
        '25–40m: Deep-dived hybrid fan-out & cache stampede trade-offs',
        '40–45m: Summarized SPOFs & metrics — Strong Hire signal!',
      ],
    },
    hints: [
      'Clarify requirements first, estimate scale second, define API/data BEFORE drawing HLD boxes, then deep-dive and wrap up!',
    ],
    ahaCard: {
      headline: 'Clarify → Estimate → API/Data → HLD → Deep Dive → Trade-offs',
      mentalModel: 'Interviewers don’t grade a memorized diagram; they grade how you scope, justify choices with numbers, and articulate trade-offs.',
      whenToUse: 'Every 45-minute HLD interview and real-world architecture RFC.',
    },
  },
  {
    id: 'sd-1-load-balancing',
    trackId: 'system-design',
    tier: 'basic',
    order: 2,
    title: 'Scalability, DNS & L4 vs. L7 Load Balancers',
    subtitle: 'Master stateless horizontal scaling, L4/L7 routing algorithms, and latency numbers',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'DNS → L4 vs. L7 Load Balancing & Stateless Scaling',
        badge: 'Handbook Week 1',
        body: 'Vertical scaling (bigger machine) hits hardware ceilings and leaves a Single Point of Failure (SPOF). Horizontal scaling puts redundant **Load Balancers** in front of **stateless** app servers:\n• **L4 (Transport / TCP-UDP — AWS NLB)**: Routes by IP + port via NAT/DSR without decrypting payloads — millions of packets/sec, ultra-low latency.\n• **L7 (Application / HTTP — AWS ALB / Nginx / Envoy)**: Terminates TLS, inspects path (`/api` vs. `/video`), headers, JWTs, and routes smartly.',
        diagram: {
          nodes: [
            { id: 'u', label: 'DNS + Users', sub: '1,000 req/s', tone: 'blue' },
            { id: 'lb', label: 'Active-Active L7 LB', sub: 'TLS + Health Checks + Least-Conn', tone: 'violet' },
            { id: 's', label: 'Stateless App ×3', sub: 'Shared sessions in Redis', tone: 'emerald' },
          ],
          flow: 'Routing choices: Round Robin (uniform short requests) · Least Connections (SSE/WebSockets/variable CPU)',
        },
        analogy: 'Instead of hiring one superhero cashier, open 4 checkout lanes with a host directing shoppers to the shortest active line.',
        pitfall: 'Storing login sessions in a server’s local memory forces "Sticky Sessions", creating uneven hot servers and logging users out whenever a node restarts! Externalize state to Redis or stateless JWTs.',
        takeaway: 'Stateless compute + redundant Load Balancers = elastic horizontal throughput + automatic failover.',
      },
      {
        title: 'Latency Numbers Every Architect Should Know',
        badge: 'Handbook Numbers',
        body: 'Ground your design choices in real hardware latencies:\n• **L1/RAM access**: ~1–100 ns\n• **Redis in-memory RPC (same AZ)**: ~0.5–1 ms\n• **NVMe SSD random read**: ~0.1–1 ms\n• **Cross-AZ network hop**: ~1–2 ms\n• **Indexed SQL query**: ~2–10 ms\n• **Cross-continent RTT (US ↔ EU / Asia)**: ~150–200 ms (speed-of-light floor → requires Edge CDN / regional replicas!).',
        takeaway: 'RAM (~1ms via Redis) is 10–50× faster than disk queries, and ocean cables (~150ms) dominate global latency.',
      },
    ],
    interviewQA: [
      {
        question: 'When would you choose an L4 Load Balancer over an L7 Load Balancer?',
        answer:
          'Choose L4 (TCP/UDP) when you need extreme packet throughput, minimal added latency, raw TCP/UDP protocols (DNS, gaming, VoIP), or millions of pass-through TLS/WebSocket connections. Choose L7 when you need path/host routing, TLS termination, WAF, rate limiting, or gRPC/HTTP header inspection.',
        interviewerFollowUp:
          'Can you combine both? (Yes! Cloud edges like Cloudflare/AWS often put Anycast L4 load balancers in front of a horizontally scaled fleet of L7 Envoy/Nginx proxies!)',
      },
      {
        question: 'If the Load Balancer sits in front of everything, isn’t it a Single Point of Failure?',
        answer:
          'A single LB box would be! In production, Load Balancers run as Active-Active or Active-Passive clusters across multiple Availability Zones backed by BGP Anycast, Virtual IPs (keepalived/VRRP), and DNS health checks.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your startup’s single server (100 req/s, 95% uptime) is crashing during launch! Scale horizontally to ≥ 500 req/s and ≥ 99.5% availability within a $300/mo budget.',
      baseMetrics: { latencyMs: 120, throughputRps: 100, availabilityPct: 95, cost: 50 },
      targets: { maxLatencyMs: 120, minThroughputRps: 500, minAvailabilityPct: 99.5, maxCost: 300 },
      maxNodes: 4,
      requiredNodeIds: ['lb', 'app-cluster'],
      forbiddenNodeIds: ['mega-monolith'],
      flowLabels: ['Users', 'Load Balancer', 'Stateless App Cluster'],
      availableNodes: [
        {
          id: 'lb',
          label: 'Load Balancer (L7 Multi-AZ)',
          category: 'Networking',
          icon: 'globe',
          cost: 40,
          latencyDelta: 5,
          throughputBonus: 100,
          availabilityBonus: 2.5,
          description: 'Distributes HTTP traffic & ejects unhealthy instances via health checks.',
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
          description: '3 redundant stateless instances across Availability Zones.',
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
          description: 'Fast, but still a Single Point of Failure when hardware reboots.',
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
          description: 'Externalizes user sessions so any app node can serve any request.',
        },
      ],
    },
    hints: [
      'Avoid the Giant Single Server — vertical scaling alone cannot raise availability above 95%!',
      'Combine Load Balancer (L7 Multi-AZ) + Stateless App Nodes (×3).',
    ],
    ahaCard: {
      headline: 'Externalize State · Scale Horizontally Behind Redundant LBs',
      mentalModel: 'Stateless servers are replaceable cattle, not pets; L4 routes packets fast, L7 routes HTTP smart.',
      whenToUse: 'Every web tier in high-level design interviews and production clouds.',
    },
  },
  {
    id: 'sd-2-caching',
    trackId: 'system-design',
    tier: 'basic',
    order: 3,
    title: 'Caching Strategies, Eviction & The 3 Cache Killers',
    subtitle: 'Master Cache-Aside vs. Write-Through, LRU/LFU eviction, and Stampede/Penetration defenses',
    estimatedMinutes: 6,
    xpReward: 100,
    lesson: [
      {
        title: 'Cache Patterns & Eviction Policies (LRU vs. LFU)',
        badge: 'Handbook Core Concept',
        body: '• **Cache-Aside (Lazy Loading)**: App checks Redis (<1ms); on miss, reads DB, writes to Redis with TTL. Resilient if cache goes down; pairs cleanly with **delete-on-write invalidation**.\n• **Write-Through**: Synchronously writes Cache + DB — strong freshness, slower writes, may cache cold data.\n• **Write-Back (Write-Behind)**: Writes only to RAM cache and flushes async in batches to DB — awesome for high-write counters (likes/views), risks losing last few seconds on crash.\n• **Eviction**: **LRU** (evicts oldest unused — general default) vs. **LFU** (evicts lowest frequency — great for stable long-tail popularity like top songs/URLs).',
        diagram: {
          nodes: [
            { id: 'app', label: 'App Server', sub: '1. GET from Redis', tone: 'blue' },
            { id: 'r', label: 'Redis Cluster (LRU)', sub: 'Hit: ~1ms!', tone: 'emerald' },
            { id: 'db', label: 'Primary DB', sub: 'Miss only → Fill + Jittered TTL', tone: 'amber' },
          ],
          flow: '95% Cache Hit Ratio cuts Database read QPS by 20×!',
        },
        takeaway: 'Default to Cache-Aside + LRU + TTL for read-heavy APIs; use Write-Back batching for non-critical high-frequency counters.',
      },
      {
        title: 'The 3 Production Cache Failure Modes',
        badge: 'Deep-Dive Must-Know',
        body: '1) **Cache Stampede (Hot-Key Expiry)**: A viral key expires and 10,000 requests miss simultaneously, crushing the DB! *Fixes*: **Singleflight / Distributed Mutex** (1 worker recomputes while others wait), or **Logical Expiry / Stale-While-Revalidate**.\n2) **Cache Penetration**: Malicious traffic queries non-existent IDs (`user_id = -88412`), bypassing cache & hitting DB every time! *Fixes*: **Bloom Filter** at the edge or short-TTL `NULL` sentinel caching.\n3) **Cache Avalanche**: Bulk keys loaded together all expire at 00:00:00 (or a Redis shard dies)! *Fixes*: **TTL + Random Jitter** (`300s + rand(0..60s)`) + Redis Cluster replicas.',
        pitfall: 'Updating DB and then `SET`ting cache on concurrent writes can race out of order and leave stale values forever — **update DB first, then `DEL` the cache key**!',
        takeaway: 'Stampede → Singleflight/Stale-While-Revalidate · Penetration → Bloom Filter · Avalanche → Jittered TTL.',
      },
    ],
    interviewQA: [
      {
        question: 'A viral celebrity post gets 200,000 reads/sec — even a SINGLE Redis shard maxes out at ~100k QPS! How do you scale a hot key beyond one Redis node?',
        answer:
          'Two proven techniques: 1) **Local In-Process L1 Cache** (e.g., Caffeine/Guava inside each app server with a tiny 2–5 second TTL) absorbs 99% of reads before hitting Redis! 2) **Key Replication (Salting)**: store copies under `post:99#1` .. `post:99#10` across 10 Redis shards and have readers pick a random suffix `1..10`.',
        interviewerFollowUp:
          'What is the trade-off of a 3-second L1 in-memory cache on app nodes? (Up to 3 seconds of eventual consistency across app servers — totally fine for likes/feeds, unacceptable for wallet balances!)',
      },
      {
        question: 'Why delete a Cache-Aside key after a DB write instead of overwriting the cache value?',
        answer:
          'If Tx A and Tx B write concurrently, Tx A might write DB first but get paused by GC and write Cache *after* Tx B — leaving stale data in Redis until TTL expires. Deleting the key is idempotent and lets the next read populate fresh data lazily.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your product catalog has a 95:5 read:write ratio. DB CPU is pegged at 99% and p99 latency is 220ms! Bring latency ≤ 40ms and throughput ≥ 1200 req/s within $250/mo.',
      baseMetrics: { latencyMs: 220, throughputRps: 200, availabilityPct: 99, cost: 80 },
      targets: { maxLatencyMs: 40, minThroughputRps: 1200, minAvailabilityPct: 99, maxCost: 250 },
      maxNodes: 3,
      requiredNodeIds: ['redis', 'cdn'],
      flowLabels: ['Users', 'CDN Edge', 'Redis Cache-Aside', 'DB'],
      availableNodes: [
        {
          id: 'redis',
          label: 'Redis Cache-Aside (LRU + Jittered TTL)',
          category: 'Cache',
          icon: 'cache',
          cost: 70,
          latencyDelta: -130,
          throughputBonus: 700,
          availabilityBonus: 0.5,
          description: 'Sub-millisecond RAM cache with singleflight stampede protection.',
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
          description: 'Serves static assets & public catalog JSON from 200+ edge POPs.',
        },
        {
          id: 'db-xl',
          label: 'Oversized 64-Core Primary DB',
          category: 'Database',
          icon: 'db',
          cost: 220,
          latencyDelta: -40,
          throughputBonus: 300,
          availabilityBonus: 0,
          description: 'Blows the $250 budget without offloading repetitive read queries.',
        },
      ],
    },
    hints: ['Pair Global Edge CDN + Redis Cache-Aside ($130 total) to drop latency to 30ms and hit 1,400 req/s!'],
    ahaCard: {
      headline: 'L1 In-Memory + L2 Redis + Edge CDN · Defend Hot Keys & Stampedes',
      mentalModel: 'Cache-Aside + Delete-on-Write handles 90% of workloads; L1 local cache or salted keys conquer 200k-QPS celebrity hot keys.',
      whenToUse: 'URL shorteners, product catalogs, user profiles, and social feeds.',
    },
  },
  {
    id: 'sd-10-url-shortener-snowflake',
    trackId: 'system-design',
    tier: 'basic',
    order: 4,
    title: 'Starter Case Study: URL Shortener (Bitly) & Snowflake IDs',
    subtitle: 'Solve the #1 System Design Handbook starter problem: Base62, 64-bit IDs & 301 vs. 302',
    estimatedMinutes: 6,
    xpReward: 120,
    lesson: [
      {
        title: 'Design Bitly: Scale Math, API & 301 vs. 302 Trade-Off',
        badge: 'Handbook Starter #1',
        body: 'Let’s apply the Handbook framework to **Bitly / TinyURL** (100M new links/month, 100:1 read:write):\n• **Scale**: Writes = $100\\text{M} / (30 \\times 10^5) \\approx \\mathbf{40\\text{ write/s}}$. Reads = $\\mathbf{4,000\\text{ read/s}}$ (~15k peak). 5-year storage = $100\\text{M} \\times 60 \\times 500\\text{B} \\approx \\mathbf{3\\text{ TB}}$.\n• **API**: `POST /api/v1/links { long_url, custom_alias?, expires_at? }` $\\rightarrow$ `{ short_url }` and `GET /{code}` $\\rightarrow$ HTTP Redirect.\n• **301 vs. 302 Redirect**: **301 (Permanent)** caches in the user’s browser (lowest server load, **blind to repeat click analytics!**). **302 (Temporary)** hits your service every click so you can stream click analytics to Kafka!',
        diagram: {
          nodes: [
            { id: 'id', label: 'Snowflake ID → Base62', sub: '7 chars = 3.5 Trillion URLs', tone: 'violet' },
            { id: 'rd', label: 'Redis LRU Cache', sub: 'Absorbs 95% of 4k/s reads', tone: 'emerald' },
            { id: 'kv', label: 'KV / SQL Store + Kafka', sub: '3TB mapping + async click logs', tone: 'blue' },
          ],
          flow: 'GET /{code} → Redis Hit (1ms) → 302 Redirect + non-blocking async analytics event!',
        },
        pitfall: 'Truncating `MD5(long_url)` to 7 chars causes hash collisions (and gives identical codes to two users shortening the same URL) — requiring extra DB retry loops!',
        takeaway: 'Generate a unique 64-bit ID first and Base62-encode it (`0-9, a-z, A-Z`) for zero collisions; pick 301 for pure speed or 302 for analytics.',
      },
      {
        title: 'Distributed Unique ID Generator (Twitter Snowflake)',
        badge: 'Handbook Starter #2',
        body: 'Auto-increment `BIGSERIAL` on 1 DB doesn’t scale across distributed writers, and 128-bit UUIDv4 strings fragment B-Tree indexes! **Twitter Snowflake** packs a time-sortable ID into **64 bits** (fits in a single SQL `BIGINT`):\n• **1 bit**: Sign (`0`)\n• **41 bits**: Milliseconds since custom epoch (**~69 years**)\n• **10 bits**: Datacenter + Worker ID (**1,024 nodes**, zero coordination!)\n• **12 bits**: Per-ms local counter (**4,096 IDs/ms/node** = 4M IDs/sec per server!).',
        code: {
          language: 'text',
          caption: '64-Bit Snowflake Layout → Base62 Short Code',
          snippet: `[ 0 | 41-bit Timestamp (ms) | 10-bit Machine ID | 12-bit Sequence ]
  1            41                   10                  12        = 64 bits
Base62(184920194821) -> "3dK9pQ7" (7 chars: 62^7 = 3,521,614,606,208 combos!)`,
        },
        takeaway: 'Snowflake generates millions of unique, k-sortable 64-bit IDs/sec with zero cross-server locking!',
      },
    ],
    interviewQA: [
      {
        question: 'If sequentially increasing IDs are Base62-encoded, can’t competitors guess the next short URL and scrape all links?',
        answer:
          'Great catch! If unpredictability matters, either: 1) apply a fast bijective **Feistel cipher / bit-permutation** to the 64-bit ID before Base62 encoding (stays 100% unique & reversible, looks random!), or 2) draw pre-generated random 7-char keys from a **Key Generation Service (KGS)** batch in memory.',
        interviewerFollowUp:
          'What happens in Snowflake if NTP shifts a server’s system clock backward by 5ms? (Pause/wait 5ms or refuse generation until clock catches up so a node never emits duplicate `(timestamp, sequence)` pairs!)',
      },
      {
        question: 'How do you support custom aliases (e.g., `bit.ly/my-launch`) alongside generated codes?',
        answer:
          'Validate length/charset, reserve system routes (`/api`, `/login`), and insert into the same `short_code` PRIMARY/UNIQUE key table (`INSERT ... ON CONFLICT DO NOTHING`). Custom aliases don’t collide with 7-char generated codes if you restrict length or check uniqueness atomically on write.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Nail the 3 classic interviewer checkpoints in Design a URL Shortener & Unique ID Generator.',
      complexityBadge: '3.5T Base62 · 4k Read QPS',
      steps: [
        {
          visualTitle: 'Checkpoint 1: Minimum Short-Code Length (`0-9, a-z, A-Z` = 62 chars) for 6 Billion URLs',
          items: [
            { label: '5 chars (62⁵)', value: '916M (Too small!)', state: 'eliminated' },
            { label: '7 chars (62⁷)', value: '3.52 Trillion', state: 'found' },
          ],
          question: 'Why is a 7-character Base62 code + 64-bit Snowflake ID preferred over truncated `MD5(url)`?',
          options: [
            { id: 'b62', label: '3.52T unique codes with ZERO hash collisions on write (1 DB insert)', detail: 'Truncated MD5 collides and requires DB check-and-retry loops' },
            { id: 'uuid', label: 'Use full 36-char UUIDv4 strings in the short URL', detail: '36 characters defeats the entire point of a URL shortener!' },
          ],
          correctOptionId: 'b62',
          explanation: 'Spot on! Encoding a unique 64-bit ID in Base62 guarantees zero collisions without querying the DB first.',
        },
        {
          visualTitle: 'Checkpoint 2: Product PM requires real-time click count & country analytics per short link',
          items: [
            { label: 'HTTP 301', value: 'Browser caches forever', state: 'highlight' },
            { label: 'HTTP 302 + Kafka', value: 'Tracks every click!', state: 'active' },
          ],
          question: 'Which redirect status & analytics path keeps p99 redirect latency < 20ms while capturing every click?',
          options: [
            { id: '302-async', label: 'Return HTTP 302 from Redis cache & emit click event asynchronously to Kafka', detail: 'Captures every click without blocking the user on a DB write!' },
            { id: '301-sync', label: 'Return HTTP 301 and run `UPDATE links SET clicks = clicks + 1` synchronously', detail: '301 skips future requests due to browser cache, and sync SQL row locks kill p99 latency!' },
          ],
          correctOptionId: '302-async',
          explanation: 'Exact! HTTP 302 ensures repeat clicks hit your edge, and fire-and-forget Kafka events aggregate clicks cleanly.',
        },
      ],
    },
    hints: [
      '$62^7 \\approx 3.52$ trillion combinations; encoding a unique Snowflake ID avoids hash collisions.',
      '301 is cached by browsers (hiding repeat clicks); 302 + async Kafka captures analytics fast.',
    ],
    ahaCard: {
      headline: 'Snowflake (64-bit) + Base62 = Collision-Free Short Codes · 301 Speed vs. 302 Analytics',
      mentalModel: '100:1 read:write means Redis LRU handles 95% of redirects while Kafka batches click counts off the critical path.',
      whenToUse: 'URL shorteners (Bitly), distributed primary keys (Discord/Instagram/Twitter), and Pastebin.',
    },
  },
  {
    id: 'sd-7-consistent-hashing',
    trackId: 'system-design',
    tier: 'basic',
    order: 5,
    title: 'Consistent Hashing, Virtual Nodes & Key-Value Stores',
    subtitle: 'Scale distributed caches and Dynamo-style KV stores without remapping 80% of keys',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Why `hash(key) % N` Fails When Nodes Join or Crash',
        badge: 'Handbook Week 2',
        body: 'If you partition keys with `hash(key) % 4` and 1 node crashes (`N` becomes 3), **~75–90% of all keys remap** to different servers — triggering a catastrophic cache-miss storm! **Consistent Hashing** places servers and keys on a circular **Hash Ring ($0$ to $2^{32}-1$)**; each key walks clockwise to the first node it meets. Adding or removing a node moves only **$K/N$ keys**!',
        diagram: {
          nodes: [
            { id: 'r', label: 'Hash Ring (0..2³²-1)', sub: 'Clockwise lookup in O(log V)', tone: 'violet' },
            { id: 'vn', label: 'Virtual Nodes (150/server)', sub: 'Eliminates uneven hot slices', tone: 'emerald' },
            { id: 'rep', label: 'Replicate to Next N Nodes', sub: 'Dynamo-style high availability', tone: 'blue' },
          ],
          flow: 'Used inside DynamoDB, Cassandra, Riak, Discord, and Distributed Memcached/Redis!',
        },
        pitfall:
          'With only 3 physical positions on a ring, random placement can leave Node A owning 60% of keys! **Virtual Nodes (vnodes)** place 100–200 tokens per server around the ring for uniform balance AND spread a crashed node’s traffic across *every* survivor instead of crushing one neighbor.',
        takeaway: 'Consistent Hashing caps key movement at $K/N$; Virtual Nodes guarantee uniform load and safe failover.',
      },
      {
        title: 'Inside a Distributed Key-Value Store (Dynamo / Cassandra)',
        badge: 'Handbook Starter #3',
        body: 'To turn a Consistent Hash Ring into a fault-tolerant **Key-Value Store**:\n• **Replication ($N=3$)**: Walk clockwise from the key and store replicas on the first 3 distinct physical nodes.\n• **Tunable Quorum**: Write succeeds when **$W$** replicas ack; Read queries **$R$** replicas. If **$W + R > N$** (e.g., $N=3, W=2, R=2$), reads overlap with the latest write (**Strong Quorum Consistency**!).\n• **Storage Engine**: Append-only **Commit Log + MemTable $\\rightarrow$ immutable SSTables + Bloom Filters** (LSM-Tree) for blazing-fast writes!',
        takeaway: 'Consistent Hash Ring + Quorum ($W+R>N$) + LSM-Trees = the blueprint for Design a Key-Value Store.',
      },
    ],
    interviewQA: [
      {
        question: 'In a Dynamo-style Key-Value Store with $N=3$, how do you tune $W$ and $R$ for ultra-fast writes vs. strong consistency?',
        answer:
          'For **strong consistency**: pick $W=2, R=2$ ($2+2 > 3$, quorum overlap guaranteed). For **ultra-fast writes** (e.g., IoT/analytics): pick $W=1, R=1$ (eventual consistency, reconciled in background via Read Repair & Merkle-Tree Anti-Entropy).',
        interviewerFollowUp:
          'What if 1 of the 3 replica nodes is temporarily down during an availability-first write? (**Sloppy Quorum + Hinted Handoff**: a healthy 4th node temporarily holds the write with a "hint" and forwards it once the downed replica recovers!)',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Solve two Consistent Hashing & Distributed Key-Value Store design decisions.',
      complexityBadge: 'O(K/N) Key Remap',
      steps: [
        {
          visualTitle: 'Cluster scales from 4 nodes → 5 nodes (10M keys)',
          items: [
            { label: 'hash % N', value: '~80% Remapped!', state: 'highlight' },
            { label: 'Hash Ring', value: '~20% (K/N)', state: 'found' },
          ],
          question: 'Why does Consistent Hashing dramatically beat `hash(key) % N` when adding Node 5?',
          options: [
            { id: 'kn', label: 'Only ~1/5 (K/N) of keys move to Node 5; 80% of keys stay untouched!', detail: 'Prevents cache-miss storms and rebalancing meltdowns' },
            { id: 'zero', label: '0 keys move when adding a new node', detail: 'Some keys must move so Node 5 takes its fair share' },
          ],
          correctOptionId: 'kn',
          explanation: 'Spot on! Consistent Hashing moves only the minimal $K/N$ slice needed to balance the new server.',
        },
        {
          visualTitle: 'Ring with 3 physical nodes has skewed gaps: Node A owns 58% of traffic!',
          items: [
            { label: 'Node A', value: '58% (Hot!)', state: 'highlight' },
            { label: 'Node B', value: '27%', state: 'default' },
            { label: 'Node C', value: '15%', state: 'default' },
          ],
          question: 'How do you equalize load (~33% each) and prevent cascading overload if Node A dies?',
          options: [
            { id: 'vnodes', label: 'Assign ~150 Virtual Nodes per physical server around the ring', detail: 'Smooths hash skew AND scatters failover load across all survivors!' },
            { id: 'mod', label: 'Switch back to `hash(key) % 3`', detail: 'Breaks autoscaling with 75%+ key remapping' },
          ],
          correctOptionId: 'vnodes',
          explanation: 'Exact! Virtual Nodes eliminate hash skew and let larger machines hold proportionally more vnodes.',
        },
      ],
    },
    hints: [
      'Consistent Hashing moves only $K/N$ keys on rescale.',
      'Virtual Nodes fix uneven ring gaps and distribute failover traffic across all healthy nodes.',
    ],
    ahaCard: {
      headline: 'Consistent Hashing ($K/N$) + Virtual Nodes + Quorum ($W+R>N$)',
      mentalModel: 'Hash Ring decides *where* data lives; Quorum decides consistency; LSM-Trees make writes fast.',
      whenToUse: 'Design a Distributed Cache, Design DynamoDB/Cassandra KV Store, and stateful sharding.',
    },
  },

  /* ===================== INTERMEDIATE — DISTRIBUTED WORKFLOWS & CORE CASE STUDIES (6-9) ===================== */
  {
    id: 'sd-3-rate-limiting',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 6,
    title: 'Case Studies: Distributed Rate Limiter & Notification System',
    subtitle: 'Protect edges with Token Bucket / Sliding Window and scale multi-channel APNs/FCM/SMS alerts',
    estimatedMinutes: 6,
    xpReward: 150,
    lesson: [
      {
        title: 'Design a Distributed Rate Limiter',
        badge: 'Handbook Starter #4',
        body: '• **Token Bucket** (Stripe/AWS): Refills at $r$ tokens/sec up to capacity $B$ — supports legitimate bursts cleanly.\n• **Leaky Bucket**: Fixed-rate FIFO queue — smooths bursty traffic into a steady stream for fragile downstreams.\n• **Fixed Window Counter**: Simple `INCR key:minute`, but allows **2× traffic at minute boundaries** (00:59 + 01:01).\n• **Sliding Window Counter**: Weighted `curr_count + prev_count × overlap%` — accurate, O(1) memory, zero boundary spike!\nRun check-and-decrement inside an **atomic Redis Lua script** at the API Gateway and return **HTTP 429** with `X-RateLimit-Remaining` & `Retry-After` headers.',
        diagram: {
          nodes: [
            { id: 'bot', label: 'Client / Bot Traffic', sub: 'IP / User / API-Key', tone: 'rose' },
            { id: 'gw', label: 'API Gateway', sub: 'Atomic Redis Lua Limiter', tone: 'violet' },
            { id: 'ok', label: '200 OK or 429 Retry-After', sub: 'Protects DB & third-party quotas', tone: 'emerald' },
          ],
          flow: 'Two separate Redis calls (`GET` then `DECR`) race under concurrency — Lua scripts execute atomically!',
        },
        takeaway: 'Token Bucket (bursts) or Sliding Window Counter (smooth accuracy) + Atomic Redis Lua = gold-standard rate limiter.',
      },
      {
        title: 'Design a Scalable Notification System (iOS, Android, SMS, Email)',
        badge: 'Handbook Starter #5',
        body: 'A global Notification Service sends 50M+ pushes/emails/SMS daily without losing critical OTPs or spamming users:\n1) **Validation & User Preferences**: Check opt-out settings & per-user frequency caps (Rate Limiter!) before queuing.\n2) **Channel & Priority Queues (Kafka/SQS)**: Separate **High-Priority OTP queue** from **Bulk Marketing queue** so a marketing blast never delays 2FA login codes — and isolate channels (`apns_q`, `fcm_q`, `sms_q`, `email_q`) so an email provider outage never blocks mobile pushes!\n3) **Worker Delivery + Deduplication**: Workers check `event_id` in Redis/DB (at-least-once dedup) and retry transient 3rd-party failures with **Exponential Backoff + DLQ**.',
        pitfall: 'Putting password-reset OTPs and a 10-million-user promotional newsletter into the SAME FIFO queue delays login OTPs by 45 minutes!',
        takeaway: 'Notification System = Preference & Rate Check → Separate Priority & Per-Channel Queues → Idempotent Workers + DLQ.',
      },
    ],
    interviewQA: [
      {
        question: 'How do you guarantee notifications are NEVER lost, while minimizing duplicate push alerts on a user’s phone?',
        answer:
          'Persist the notification log in DB/Kafka BEFORE acking the caller (**at-least-once delivery** with worker retries + DLQ). Because strict "exactly-once" across external providers like APNs/Twilio is impossible, require callers to pass a unique `idempotency_key / notification_id` so workers deduplicate retries before calling the provider.',
        interviewerFollowUp:
          'What if Redis for your Rate Limiter crashes? (Decide **fail-open** vs. **fail-closed**: fail-open with local in-memory fallback token buckets so real users aren’t blocked, or fail-closed on sensitive `/login` / paid LLM endpoints!)',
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
          label: 'Enable Edge Token-Bucket Rate Limiter in Redis Lua (HTTP 429)',
          command: 'gatewayctl rate-limit --path /api/search --rps 20 --burst 40 --key ip',
          outcome: 'Scraper traffic shed at the edge with HTTP 429 + Retry-After! DB CPU drops to 18% and /api/checkout recovers.',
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
    hints: ['Shed abusive load at the API Gateway edge with HTTP 429 before it touches your database!'],
    ahaCard: {
      headline: 'Edge Atomic Rate Limiting · Isolate Priority & Channel Queues for Notifications',
      mentalModel: 'Token Bucket caps abuse at the gate; separate High-Priority OTP queues from bulk marketing blasts.',
      whenToUse: 'Design a Rate Limiter, Design a Notification System, and public API gateways.',
    },
  },
  {
    id: 'sd-4-async-queues',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 7,
    title: 'Kafka vs. SQS, Transactional Outbox & Design a Web Crawler',
    subtitle: 'Decouple spikes, guarantee DB-to-event consistency, and crawl billions of pages politely',
    estimatedMinutes: 6,
    xpReward: 150,
    lesson: [
      {
        title: 'Task Queues (SQS) vs. Event Logs (Kafka) & Transactional Outbox',
        badge: 'Handbook Week 2',
        body: '• **SQS / RabbitMQ**: Competing workers pull jobs & delete on ack + **Dead Letter Queue (DLQ)** for poison messages.\n• **Apache Kafka**: Partitioned append-only disk log — multiple **Consumer Groups** (Billing, Search Index, Fraud) independently read & replay events at millions/sec. Ordering holds **within 1 partition** (keyed by `entity_id`).\n• **Dual-Write Fix — Transactional Outbox**: Never commit to SQL and *then* call `kafka.send()` (a crash loses the event!). Insert the domain row AND an `outbox` row in **one ACID DB transaction**, then stream WAL via Debezium CDC to Kafka.',
        diagram: {
          nodes: [
            { id: 'api', label: 'Service + ACID Tx', sub: 'Writes Order + Outbox row', tone: 'blue' },
            { id: 'q', label: 'CDC → Kafka Partitions', sub: 'Ordered per key + replayable', tone: 'amber' },
            { id: 'w', label: 'Consumer Groups + DLQ', sub: 'Idempotent async workers', tone: 'emerald' },
          ],
          flow: 'Transactional Outbox + Idempotent Consumers = zero lost events & safe at-least-once processing!',
        },
        takeaway: 'Pick SQS for simple background job queues; pick Kafka when multiple consumers, ordering per key, or event replay matter.',
      },
      {
        title: 'Intermediate Case Study: Design a Web Crawler',
        badge: 'Handbook Intermediate',
        body: 'Crawling 1B+ web pages/month (Googlebot / AI training crawler) is a masterclass in **queue architecture**:\n1) **URL Frontier (2-Layer Queue)**: **Front Queues** score Priority (PageRank, update frequency); **Back Queues** group by hostname (`wikipedia.org` = Queue 7) with a delay timer so 1 worker thread hits a host politely (respecting `robots.txt` without DDoSing small sites!).\n2) **Local DNS Cache**: Standard DNS takes 10–100ms — crawlers maintain an async local DNS cache.\n3) **Two-Stage Deduplication**: **URL Bloom Filter** skips already-seen URLs; **Content SimHash / Checksum** skips mirror websites hosting identical HTML under different URLs!',
        pitfall: 'Using a plain BFS queue without per-domain politeness queues can fire 5,000 parallel requests at one small blog when a page links to itself 5,000 times — getting your crawler IP-banned!',
        takeaway: 'Web Crawler = Priority + Per-Host Politeness URL Frontier + Async DNS Cache + Bloom Filter (URL) & SimHash (Content) Dedup.',
      },
    ],
    interviewQA: [
      {
        question: 'In a Web Crawler, how do you avoid getting trapped in infinite calendar/query-param spider traps (`/calendar?day=2099-01-01`)?',
        answer:
          'Enforce max URL length, cap crawl depth per domain, normalize canonical URLs (strip tracking params), detect repeating path patterns, and enforce per-domain crawl budgets in the URL Frontier.',
        interviewerFollowUp:
          'Why use SimHash instead of SHA-256 for HTML content deduplication? (SHA-256 changes completely if 1 timestamp or ad banner changes on the page! **SimHash / MinHash** detects *near-duplicate* pages with 95% identical text!)',
      },
      {
        question: 'In Kafka, if lag is growing on a 12-partition topic with 12 consumers in the group, does adding a 13th consumer help?',
        answer:
          'No! In Kafka, 1 partition is assigned to at most 1 consumer within the same Consumer Group — Consumer #13 will sit idle. To scale further, increase partitions (note: changes `hash(key) % P`), optimize consumer batching/async I/O, or offload slow work to a worker thread pool.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Black Friday flash sale! Checkout API latency is 450ms because it waits synchronously for PDF invoices and emails. Reach latency ≤ 80ms, throughput ≥ 2000 req/s, and availability ≥ 99.9% within $350/mo.',
      baseMetrics: { latencyMs: 450, throughputRps: 300, availabilityPct: 98.5, cost: 100 },
      targets: { maxLatencyMs: 80, minThroughputRps: 2000, minAvailabilityPct: 99.9, maxCost: 350 },
      maxNodes: 3,
      requiredNodeIds: ['queue', 'workers'],
      flowLabels: ['Checkout API', 'Message Queue', 'Async Workers + DLQ'],
      availableNodes: [
        {
          id: 'queue',
          label: 'Message Queue (Kafka / SQS)',
          category: 'Messaging',
          icon: 'layers',
          cost: 60,
          latencyDelta: -300,
          throughputBonus: 1200,
          availabilityBonus: 1.0,
          description: 'Buffers spikes & decouples checkout from slow downstream work.',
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
          description: 'Processes queued jobs idempotently with Dead Letter Queue retries.',
        },
        {
          id: 'sync-smtp',
          label: 'Extra Synchronous Email Server',
          category: 'Anti-Pattern',
          icon: 'server',
          cost: 150,
          latencyDelta: -30,
          throughputBonus: 100,
          availabilityBonus: 0.1,
          description: 'Still blocks user HTTP threads on external SMTP calls!',
        },
      ],
    },
    hints: ['Decouple checkout using the Message Queue + Auto-Scaling Worker Pool + DLQ ($280 total).'],
    ahaCard: {
      headline: 'Queues Absorb Spikes · Outbox Saves Events · Frontier Governs Crawlers',
      mentalModel: 'Keep user-facing writes fast & atomic; push fan-out, crawling, and heavy jobs to partitioned queues + workers.',
      whenToUse: 'Order pipelines, event-driven microservices, and Design a Web Crawler.',
    },
  },
  {
    id: 'sd-8-news-feed-chat',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 8,
    title: 'Case Studies: Design Twitter/Instagram Feed & WhatsApp Chat',
    subtitle: 'Solve celebrity hybrid fan-out and scale 10M real-time WebSocket chat connections',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'Design Twitter / Instagram: Hybrid Fan-Out Architecture',
        badge: 'Handbook Intermediate #1',
        body: 'A social feed is extreme read-heavy (~100:1 reads to posts) with media stored in **S3 + Global CDN**:\n• **Fan-Out-on-Write (Push)**: When a normal user (<10k followers) posts, async workers push `post_id` into each follower’s pre-computed Redis timeline list → **O(1) instant feed reads**!\n• **The Celebrity Bottleneck**: When Taylor Swift (80M followers) posts, pushing 80M Redis writes stalls queues for minutes!\n• **Hybrid Fan-Out (Winning Design)**: **Push** for normal users, **skip push for celebrities (>50k followers)**, and **Pull & merge** followed celebrities’ latest posts at read time using **cursor-based pagination** (`?before_id=snowflake`)!',
        diagram: {
          nodes: [
            { id: 'n', label: 'Normal Users (<50k)', sub: 'Fan-out-on-Write → Redis', tone: 'emerald' },
            { id: 'c', label: 'Celebrities (50M+)', sub: 'Fan-out-on-Read (Pull & Merge)', tone: 'amber' },
            { id: 'ws', label: 'WhatsApp: WebSockets', sub: 'Stateful GW + Pub/Sub + Inbox DB', tone: 'blue' },
          ],
          flow: 'Never use SQL `OFFSET 5000` on live feeds — always paginate with Snowflake ID cursors!',
        },
        takeaway: 'Social Feed = Media on S3/CDN + Hybrid Fan-Out (Push normal, Pull celebrities) + Cursor Pagination.',
      },
      {
        title: 'Design WhatsApp / Slack: Stateful WebSockets & Ordering',
        badge: 'Handbook Intermediate #2',
        body: '• **Protocol**: **WebSockets** for full-duplex 1:1 & group chat (vs. **SSE** for 1-way server→client streams like ChatGPT tokens).\n• **Cross-Server Routing**: User A connects to `WS-Gateway-1`, User B connects to `WS-Gateway-9`. `ChatService` persists the message to a wide-column store (Cassandra/HBase partitioned by `channel_id`, sorted by **Snowflake `message_id`**), looks up B’s gateway in a **Redis Session Registry**, and pushes to `WS-Gateway-9` (or triggers **APNs/FCM push** if B is offline).\n• **Group Chat & Presence**: Small groups (<500) fan out per member inbox; online/last-seen status uses throttled client heartbeats (every 30s) queried on-demand for visible contacts only!',
        pitfall: 'Broadcasting "User X went online" to all 2,000 contacts on every 5-second cellular reconnect creates a massive presence fan-out storm!',
        takeaway: 'Chat = Stateful WebSocket Gateways + Session Registry + Per-Chat Snowflake Ordering + Offline Sync Cursor.',
      },
    ],
    interviewQA: [
      {
        question: 'Why shouldn’t you rely on client phone `Date.now()` timestamps to order chat messages?',
        answer:
          'Client clocks drift by seconds or minutes! Instead, assign a server-generated monotonic **per-conversation sequence number** or **64-bit Snowflake ID** when the Chat Service accepts the message so every device renders the exact same history order.',
        interviewerFollowUp:
          'How do WhatsApp End-to-End Encrypted (E2EE) messages affect server storage? (The server stores only encrypted ciphertext blobs until delivered/acked across the user’s linked devices, using Public Key Pre-Keys — server-side full-text search is impossible by design!)',
      },
      {
        question: 'When should you pick Server-Sent Events (SSE) instead of WebSockets?',
        answer:
          'Pick **SSE** when real-time updates flow strictly 1-way from server to browser (LLM token streaming, live sports scores, stock tickers). SSE uses standard HTTP/2, traverses corporate firewalls/load balancers effortlessly, and has built-in `Last-Event-ID` auto-reconnection.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Make the two signature architectural calls in Design Twitter/Instagram & Design WhatsApp.',
      complexityBadge: 'Hybrid Fan-Out + WS',
      steps: [
        {
          visualTitle: 'Twitter/Instagram Feed: A creator with 40M followers publishes a post',
          items: [
            { label: 'Pure Push', value: '40M Redis writes!', state: 'highlight' },
            { label: 'Hybrid Fan-Out', value: 'Pull + Merge on Read', state: 'found' },
          ],
          question: 'How do you serve feeds under 50ms without stalling write queues on celebrity posts?',
          options: [
            { id: 'hybrid', label: 'Hybrid Fan-Out: Push for normal accounts, Pull & merge celebrity posts at read time', detail: 'O(1) timeline cache for 99.9% of posts + zero 40M-write storms!' },
            { id: 'push-all', label: 'Synchronously push to all 40M follower caches before returning HTTP 200', detail: 'Times out immediately and melts Redis!' },
          ],
          correctOptionId: 'hybrid',
          explanation: 'Handbook textbook answer! Hybrid Fan-Out is the exact pattern used by large-scale social feeds.',
        },
        {
          visualTitle: 'WhatsApp / Slack: 5M concurrent users exchanging live 1:1 & group messages',
          items: [
            { label: 'HTTP Polling', value: '10M empty req/s', state: 'eliminated' },
            { label: 'WebSockets', value: 'Persistent Duplex', state: 'active' },
          ],
          question: 'Which architecture delivers live messages across distributed chat gateways reliably?',
          options: [
            { id: 'ws-pubsub', label: 'Stateful WebSocket Gateways + Session Registry + DurableKV (by chat_id, msg_id) + Offline Push', detail: 'Sub-50ms live routing + reliable sync when phones come back online' },
            { id: 'poll-1s', label: 'Every phone sends HTTP GET `/messages` every 500ms', detail: '10M wasteful HTTP polls/sec drains batteries and melts load balancers!' },
          ],
          correctOptionId: 'ws-pubsub',
          explanation: 'Spot on! Persistent WebSockets + Session Registry + durable per-chat message IDs + APNs/FCM fallback powers modern chat.',
        },
      ],
    },
    hints: [
      'Celebrities break pure fan-out-on-write → use Hybrid Fan-Out.',
      'Bidirectional low-latency chat → WebSockets + Session Registry + durable sequence IDs.',
    ],
    ahaCard: {
      headline: 'Hybrid Fan-Out for Feeds · WebSockets + Session Registry for Chat',
      mentalModel: 'Push small fan-outs, pull celebrity fan-outs; order chat by server sequence IDs, never client clocks.',
      whenToUse: 'Design Twitter/X, Design Instagram, Design WhatsApp/Messenger/Slack.',
    },
  },
  {
    id: 'sd-5-idempotency',
    trackId: 'system-design',
    tier: 'intermediate',
    order: 9,
    title: 'Case Study: Design a Payment System (Stripe-Style)',
    subtitle: 'Idempotency keys, immutable double-entry ledgers, PSP webhooks & Sagas vs. 2PC',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'Idempotency Keys & External PSP Retry Safety',
        badge: 'Handbook Payment Guide',
        body: 'In a **Payment System**, network timeouts happen constantly: if a mobile app posts `POST /v1/payments` and Wi-Fi drops, retrying without an **`Idempotency-Key`** charges the customer twice! Store `(merchant_id, idempotency_key)` with a **UNIQUE ACID constraint**:\n• **First request**: Insert key (`status = IN_PROGRESS`), call PSP (Stripe/Adyen), update status on webhook/response, save payload.\n• **Duplicate retry**: Return the saved response (or `409 In Progress`) without calling the PSP again!',
        diagram: {
          nodes: [
            { id: 'k', label: 'Idempotency-Key (UUID)', sub: 'Atomic UNIQUE insert', tone: 'blue' },
            { id: 'psp', label: 'Payment Executor + PSP', sub: 'Sync token / Async Webhook', tone: 'violet' },
            { id: 'lg', label: 'Double-Entry Ledger', sub: 'Debit + Credit = 0 (Append-only!)', tone: 'emerald' },
          ],
          flow: 'At-Least-Once Retries + Idempotency Key = Exactly-Once Charge!',
        },
        takeaway: 'Never move money without an Idempotency-Key persisted atomically before calling external payment rails.',
      },
      {
        title: 'Double-Entry Ledger, Nightly Reconciliation & Sagas',
        badge: 'Financial Integrity',
        body: 'Three pillars interviewers expect in **Design a Payment System**:\n1) **Append-Only Double-Entry Ledger**: Never just `UPDATE wallet SET balance = balance - 50`! Record two immutable ledger rows (`Buyer -50`, `Seller/Escrow +50`) whose sum is always **0** — giving a complete audit trail.\n2) **Reconciliation**: PSP webhooks can be delayed or missed; run a nightly **Reconciliation Engine** comparing internal ledger rows against the PSP/bank settlement CSV and flagging mismatches.\n3) **Saga over 2PC**: Across Order → Inventory → Payment microservices, use **Sagas with idempotent compensating transactions** (`RefundPayment`, `ReleaseStock`) instead of lock-holding Two-Phase Commit (2PC).',
        pitfall: 'Using floating-point `double / float` for money (`0.1 + 0.2 = 0.30000000000000004`) corrupts balances! Always store integer minor units (`cents: BIGINT`, e.g., `5000` for `$50.00`) + ISO currency code!',
        takeaway: 'Payments = Integer Cents + Idempotency-Key + Append-Only Double-Entry Ledger + Nightly PSP Reconciliation.',
      },
    ],
    interviewQA: [
      {
        question: 'What if your Payment Service charges the PSP successfully, then crashes BEFORE receiving the HTTP response?',
        answer:
          'Two safety nets work together: 1) We persisted the payment intent as `PENDING` with the **same `Idempotency-Key`** *before* calling the PSP, so our retry worker safely re-sends the exact same `Idempotency-Key` to the PSP (zero double charge). 2) Asynchronous **PSP Webhooks** + the **Reconciliation Job** converge any stuck `PENDING` state to `SUCCEEDED` or `FAILED`.',
        interviewerFollowUp:
          'Why is Two-Phase Commit (2PC) avoided across microservices & external PSPs? (External PSPs don’t expose XA/2PC locks, and holding distributed DB locks across networks tanks availability whenever any node stalls — Sagas keep ACID locks strictly local!)',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Payment System Flow',
      prompt:
        'Order the server steps to execute a `POST /v1/payments` charge safely with an `Idempotency-Key` and Double-Entry Ledger.',
      blocks: [
        { id: 'i3', code: 'Call PSP with Idempotency-Key & append Double-Entry Ledger (Debit/Credit)', comment: 'Execute charge & immutable audit entries' },
        { id: 'i1', code: 'Extract Idempotency-Key & validate integer amount_cents > 0', comment: 'Validate request & minor units' },
        { id: 'i4', code: 'Mark payment SUCCEEDED, cache response payload & return HTTP 200', comment: 'Finalize for future retries & reconciliation' },
        { id: 'i2', code: 'Check DB atomically: if key already SUCCEEDED, return saved 200 immediately', comment: 'Short-circuit duplicate retry' },
      ],
      correctOrder: ['i1', 'i2', 'i3', 'i4'],
    },
    hints: ['Validate input & key → Check existing key BEFORE calling PSP → Call PSP & write ledger → Save final response!'],
    ahaCard: {
      headline: 'Idempotency Key + Integer Cents + Double-Entry Ledger + Reconciliation',
      mentalModel: 'Money never disappears or appears out of thin air: every debit pairs with a credit, and reconciliation verifies truth against the bank.',
      whenToUse: 'Design a Payment System (Stripe/PayPal), wallets, billing, and e-commerce checkout.',
    },
  },

  /* ===================== ADVANCED — CONSENSUS, GEO-SYSTEMS & MASSIVE SCALE CASE STUDIES (10-13) ===================== */
  {
    id: 'sd-6-global-scale',
    trackId: 'system-design',
    tier: 'advanced',
    order: 10,
    title: 'CAP, PACELC, Raft Consensus & Global Multi-Region',
    subtitle: 'Understand leader election, split-brain prevention, and sub-50ms global resilience',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'CAP, PACELC & Raft Consensus (How Leaders Avoid Split-Brain)',
        badge: 'Handbook Week 2 Deep Dive',
        body: '• **CAP & PACELC**: During a network **P**artition, choose **A**vailability (AP: Cassandra/Dynamo) or **C**onsistency (CP: etcd/Spanner). **E**lse (normal operation), trade **L**atency (async replication) vs. **C**onsistency (sync quorum).\n• **Raft Consensus** (powers etcd, Kubernetes, CockroachDB, Kafka KRaft): Elects ONE Leader using randomized election timeouts + **monotonic Term numbers**. A write commits ONLY when a **majority quorum ($\lfloor N/2 \rfloor + 1$, e.g., 3 of 5 nodes)** persists the log entry — mathematically preventing **Split-Brain** because two isolated partitions cannot *both* hold a majority!',
        diagram: {
          nodes: [
            { id: 'rf', label: 'Raft Quorum (3 of 5)', sub: 'Majority prevents split-brain', tone: 'violet' },
            { id: 'cb', label: 'Circuit Breaker + Jitter', sub: 'Stops retry storms', tone: 'amber' },
            { id: 'mr', label: 'Geo-DNS + Multi-Region', sub: 'US / EU / APAC < 50ms', tone: 'emerald' },
          ],
          flow: '3 nodes tolerate 1 failure · 5 nodes tolerate 2 failures (always deploy odd node counts in Raft!)',
        },
        pitfall:
          'Running a 4-node Raft cluster tolerates only **1** node failure (majority of 4 is 3!) — the exact same fault tolerance as 3 nodes, while adding extra network overhead! Always pick odd sizes (3 or 5).',
        takeaway: 'Use Raft/Paxos for strongly consistent metadata/locks (odd cluster sizes 3 or 5), and PACELC to articulate global latency vs. consistency.',
      },
      {
        title: 'Global Multi-Region & Anti-Fragile Resilience',
        badge: 'Global Scale',
        body: 'Tokyo-to-Virginia light propagation takes ~180ms RTT. Serve global users under 50ms with **Geo-DNS + Edge CDN + Regional Read Replicas (or Active-Active Regional Shards)**. Protect inter-service calls with **Circuit Breakers** (fail fast when downstream breaks), **Bulkheads** (isolated connection pools), and **Exponential Backoff + Random Jitter** (stops synchronized Retry Storms!).',
        takeaway: 'Move reads/compute close to users via Geo-DNS + CDN, and guard every remote call with timeouts + jittered backoff + circuit breakers.',
      },
    ],
    interviewQA: [
      {
        question: 'In distributed locking or leader election, what if the old Leader pauses for 10 seconds in JVM GC, wakes up, and still thinks it is the Leader?',
        answer:
          'Use **Fencing Tokens** (monotonically increasing epoch/term numbers)! Every time a new leader acquires the lock/lease, the lock service increments `fencing_token` (e.g., 34 → 35). Storage servers reject any write carrying stale token `34` once they have seen `35` — completely neutralizing zombie leaders.',
        interviewerFollowUp:
          'Why do we pick 3 or 5 Raft nodes instead of 100 Raft nodes? (Every write requires majority replication from the single Leader — 100 nodes would saturate leader bandwidth and raise latency; use Raft for small control-plane/shard-group quorums!)',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your global SaaS must serve Asia, Europe & Americas with latency ≤ 45ms, throughput ≥ 5000 req/s, and ≥ 99.95% availability (survive a full regional outage) within $600/mo.',
      baseMetrics: { latencyMs: 210, throughputRps: 1000, availabilityPct: 99.0, cost: 150 },
      targets: { maxLatencyMs: 45, minThroughputRps: 5000, minAvailabilityPct: 99.95, maxCost: 600 },
      maxNodes: 4,
      requiredNodeIds: ['geodns', 'cdn', 'multi-region'],
      flowLabels: ['Global Users', 'Geo-DNS', 'Edge CDN', 'Multi-Region Clusters'],
      availableNodes: [
        {
          id: 'geodns',
          label: 'Geo-DNS + Automated Health Failover',
          category: 'Routing',
          icon: 'globe',
          cost: 50,
          latencyDelta: -40,
          throughputBonus: 500,
          availabilityBonus: 0.45,
          description: 'Routes users to nearest healthy region & fails over automatically.',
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
          description: 'Terminates TLS & serves cached assets in 200+ edge cities.',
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
          description: 'Independent compute & local replicas across US, EU, and APAC.',
        },
      ],
    },
    hints: ['Deploy all 3 global pillars: Geo-DNS + Global Edge CDN + Active-Active Regional Clusters ($560 total).'],
    ahaCard: {
      headline: 'Raft Majority Prevents Split-Brain · Geo-DNS + Multi-Region Beats Physics',
      mentalModel: 'Odd-sized Raft quorums (3 or 5) + Fencing Tokens secure consistency; Geo-DNS + CDN + Circuit Breakers deliver 99.99% global SLAs.',
      whenToUse: 'Consensus/control planes, global SaaS architectures, and Staff+ system design rounds.',
    },
  },
  {
    id: 'sd-9-ticketmaster-flash-sale',
    trackId: 'system-design',
    tier: 'advanced',
    order: 11,
    title: 'Case Studies: Design Ticketmaster & Hotel Booking',
    subtitle: 'Survive 100,000 concurrent buyers fighting for scarce seats or rooms with zero overselling',
    estimatedMinutes: 6,
    xpReward: 250,
    lesson: [
      {
        title: 'Ticketmaster Concert Drop: Waiting Room + 10-Min TTL Seat Hold',
        badge: 'Handbook Advanced #1',
        body: 'When 100,000 fans click "Buy" in the same second for 10,000 specific stadium seats:\n1) **Edge Virtual Waiting Room**: Queue excess users at the CDN/Edge via WebSockets/SSE tokens so checkout sees a smooth 2,000 req/s instead of collapsing.\n2) **Temporary Seat Hold (10-min TTL)**: Never hold an open SQL lock while a user types their credit card! Atomically claim the seat via Redis `SET seat:S14 user_9 NX EX 600` (or SQL `UPDATE seats SET status=\'HELD\', held_by=?, expires_at=now()+10m WHERE id=? AND (status=\'AVAILABLE\' OR expires_at < now())`).\n3) **Final Commit**: Payment webhook transitions `HELD → BOOKED` in an ACID DB with **Optimistic Concurrency (`version`)**.',
        diagram: {
          nodes: [
            { id: 'wr', label: 'Edge Waiting Room', sub: 'Meters 100k → 2k/s', tone: 'violet' },
            { id: 'hd', label: '10-Min TTL Seat Hold', sub: 'Atomic claim + auto-expiry', tone: 'amber' },
            { id: 'db', label: 'ACID Booking DB', sub: 'Optimistic Lock · 0 oversells', tone: 'emerald' },
          ],
          flow: 'Abandoned carts auto-release after 10m so the next fan can buy the seat!',
        },
        takeaway: 'Exact-seat booking = Edge Waiting Room + Short Atomic Logical Hold (TTL) + ACID Finalization.',
      },
      {
        title: 'Hotel / Airbnb Booking: Date-Range Inventory Ledger',
        badge: 'Handbook Intermediate/Adv',
        body: 'Unlike Ticketmaster (exact seat `A12`), hotels sell **room types across date ranges** (e.g., 20 King Rooms for Dec 24–27). Model an inventory table keyed by `(hotel_id, room_type_id, stay_date)` with `total_inventory` and `total_reserved`. A 3-night booking atomically updates all 3 date rows in ONE ACID transaction checking `total_reserved + 1 <= total_inventory` (plus `Idempotency-Key` so double-clicks never book 2 rooms!).',
        pitfall: 'Querying `SELECT COUNT(*) FROM bookings WHERE check_in < ? AND check_out > ?` without row/inventory locking allows two concurrent guests to both see "1 room left" and double-book!',
        takeaway: 'Pre-populate `(hotel_id, room_type, date)` inventory rows so multi-night availability checks and atomic reservations touch just 3–7 indexed rows!',
      },
    ],
    interviewQA: [
      {
        question: 'In Hotel Booking, hotels intentionally allow 5% overbooking (because of cancellations). How does your schema support controlled overbooking without messy hacks?',
        answer:
          'In the `(hotel_id, room_type_id, date)` table, simply check `total_reserved + qty <= FLOOR(total_inventory * overbooking_factor)` (e.g., `1.05`) inside the exact same atomic SQL `UPDATE ... WHERE` guard — zero architectural changes needed!',
        interviewerFollowUp:
          'What if Redis holding a Ticketmaster 10-minute seat lock crashes before persistence? (Either make the SQL `seats` table with `status = HELD, expires_at` the source of truth — Postgres easily handles 5k–10k primary-key updates/sec! — and use Redis purely as a fast read-ahead cache for the seat map!)',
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
      flowLabels: ['100k Fans', 'Virtual Waiting Room', 'TTL Seat Hold', 'ACID Booking DB'],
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
          label: 'Atomic 10-Min TTL Seat Hold',
          category: 'Contention',
          icon: 'cache',
          cost: 90,
          latencyDelta: -200,
          throughputBonus: 1100,
          availabilityBonus: 0.5,
          description: 'Reserves seats atomically for 10m and auto-releases abandoned carts.',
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
          description: 'Finalizes bookings & date-range inventory with zero overselling.',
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
      'Never use Eventual-Consistency No-Lock Writes for scarce seats or rooms!',
      'Combine Edge Virtual Waiting Room + Atomic 10-Min TTL Seat Hold + Multi-AZ ACID DB ($430/mo total).',
    ],
    ahaCard: {
      headline: 'Waiting Room Meters Spikes · TTL Hold + ACID Guard Stops Overselling',
      mentalModel: 'Never hold SQL locks across user think-time; commit a logical `HELD + expires_at` reservation in 2ms instead.',
      whenToUse: 'Design Ticketmaster, Design Airbnb/Hotel Booking, flight seats, and flash-sale inventory.',
    },
  },
  {
    id: 'sd-11-uber-geospatial',
    trackId: 'system-design',
    tier: 'advanced',
    order: 12,
    title: 'Case Study: Design Uber (Real-Time Geospatial Indexing)',
    subtitle: 'Ingest 1M+ GPS pings/sec and match nearby drivers in milliseconds with Geohash, QuadTree & H3',
    estimatedMinutes: 6,
    xpReward: 250,
    lesson: [
      {
        title: 'Why Plain SQL Lat/Lng Queries Melt at Uber Scale',
        badge: 'Handbook Advanced #2',
        body: 'Let’s do the **Uber / DoorDash scale math**: 5M active drivers sending GPS pings every 4 seconds = **1.25 Million location writes/sec**! Writing 1.25M updates/sec into a traditional relational B-Tree on `(lat, lng)` destroys disk I/O, and 2D range scans (`WHERE lat BETWEEN ... AND lng BETWEEN ...`) can only efficiently range-scan one B-Tree dimension.\n\n**Solution**: Ingest driver GPS over persistent **WebSockets** into an **in-memory Redis Location Store** (ephemeral latest position) while streaming pings to **Kafka** asynchronously for ETA ML & trip history!',
        diagram: {
          nodes: [
            { id: 'dr', label: '5M Drivers (WS)', sub: '1.25M GPS pings/sec', tone: 'blue' },
            { id: 'geo', label: 'In-Memory Geo Index', sub: 'Redis Geohash / H3 Hex Cells', tone: 'emerald' },
            { id: 'mt', label: 'Dispatch + Lock', sub: 'Atomic driver offer (15s TTL)', tone: 'violet' },
          ],
          flow: 'Hot ephemeral locations live in RAM (Redis Geo/H3) · Durable trip state lives in sharded ACID DB!',
        },
        takeaway: 'Separate high-frequency ephemeral GPS pings (in-memory geospatial index) from durable trip/payment transactions (ACID DB).',
      },
      {
        title: 'Geohash vs. QuadTree vs. Uber H3 Hexagons',
        badge: 'Geospatial Deep Dive',
        body: '• **Geohash** (Redis `GEOADD`): Encodes 2D `(lat, lng)` into a 1D Base32 string (`"9q8yyk"` $\\approx$ 1.2km $\\times$ 0.6km). Nearby points share string prefixes! *Caveat*: Two cars 10 meters apart across a cell boundary can have different prefixes — **always query the target cell + all 8 neighbor cells**!\n• **QuadTree**: In-memory tree recursively splitting cells into 4 quadrants when driver count $> K$ — adapts to dense downtown NYC vs. empty deserts, but tree rebalancing under 1.25M moving writes/sec needs care.\n• **Uber H3 (Hexagonal Hierarchical Spatial Index)**: Divides Earth into **hexagons** — every neighbor cell center is at the **exact same distance** (no diagonal square corners!), ideal for smooth surge pricing & radius rings!',
        pitfall: 'Sending a ride offer to 10 nearby drivers simultaneously without an atomic dispatch lock causes 3 drivers to accept the exact same rider!',
        takeaway: 'Query target cell + neighbor ring (Geohash/H3), rank by road-network ETA, and lock the offered driver atomically with a 15s accept TTL.',
      },
    ],
    interviewQA: [
      {
        question: 'In Geohash, why is `WHERE geohash LIKE \'9q8yy%\'` alone buggy when a rider stands near the edge of cell `9q8yy`?',
        answer:
          'A driver 20 meters across the border in cell `9q8yz` (or even across the Prime Meridian where the first character flips!) won’t match the prefix! Always compute the rider’s Geohash cell **plus its 8 surrounding neighbor cells**, fetch drivers from all 9 cells in Redis, and filter/sort by actual distance/ETA.',
        interviewerFollowUp:
          'Why did Uber build H3 hexagons instead of rectangular Geohash grids? (Squares have 4 edge neighbors and 4 diagonal corner neighbors at $\\sqrt{2}\\times$ distance — hexagons have 6 equidistant neighbors, making radius expansion and surge-pricing smoothing uniform!)',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Solve the 3 core interviewer deep-dives in Design Uber / DoorDash.',
      complexityBadge: '1.25M GPS Writes/s',
      steps: [
        {
          visualTitle: 'Deep Dive 1: 5M active drivers ping GPS every 4s (1.25M writes/sec)',
          items: [
            { label: 'Disk SQL B-Tree', value: 'I/O Meltdown!', state: 'highlight' },
            { label: 'In-Memory Redis Geo + Kafka', value: '<2ms RAM update', state: 'found' },
          ],
          question: 'Where should live driver coordinates be updated on every 4-second ping?',
          options: [
            { id: 'ram-geo', label: 'Sharded In-Memory Geospatial Store (Redis Geo / H3) + async Kafka for history', detail: 'Handles 1M+ ephemeral RAM updates/sec without disk B-Tree thrashing!' },
            { id: 'pg-update', label: 'Synchronous `UPDATE drivers SET lat=?, lng=?` on a single Postgres primary', detail: '1.25M disk updates/sec overwhelms WAL & MVCC vacuuming immediately' },
          ],
          correctOptionId: 'ram-geo',
          explanation: 'Spot on! Live driver GPS is ephemeral — keep current cell positions in sharded RAM and stream historical breadcrumbs via Kafka.',
        },
        {
          visualTitle: 'Deep Dive 2: Rider stands 15m inside the eastern edge of Geohash cell `9q8yyk`',
          items: [
            { label: 'Rider Cell', value: '9q8yyk (0 drivers)', state: 'active' },
            { label: '20m East Cell', value: '9q8yym (3 drivers!)', state: 'found' },
          ],
          question: 'How does your nearby-driver lookup avoid missing the 3 drivers just 20 meters away?',
          options: [
            { id: 'nine-cells', label: 'Query the rider’s cell PLUS all 8 surrounding neighbor cells (or H3 k-ring), then rank by road ETA', detail: 'Solves geospatial cell boundary edge cases cleanly!' },
            { id: 'one-cell', label: 'Only query exact prefix `9q8yyk`', detail: 'Misses drivers right across the invisible cell line!' },
          ],
          correctOptionId: 'nine-cells',
          explanation: 'Classic interview differentiator! Always query the center cell + neighbor ring and lock 1 driver offer at a time with a 15s TTL.',
        },
      ],
    },
    hints: [
      '1.25M ephemeral GPS writes/sec belong in sharded RAM (Redis Geo/H3), not disk B-Trees.',
      'Geohash boundaries split nearby points — always query the 8 neighbor cells too!',
    ],
    ahaCard: {
      headline: 'In-Memory Geo Index (Geohash/H3) + Neighbor Ring Lookup + Atomic Dispatch Lock',
      mentalModel: 'Ephemeral location pings live in sharded RAM; query center + neighbor cells; lock driver offers sequentially with a 15s TTL.',
      whenToUse: 'Design Uber/Lyft, DoorDash/Grab delivery tracking, Yelp/Google Maps nearby search.',
    },
  },
  {
    id: 'sd-12-youtube-dropbox',
    trackId: 'system-design',
    tier: 'advanced',
    order: 13,
    title: 'Case Studies: Design YouTube & Dropbox (Large Media & Sync)',
    subtitle: 'Master presigned chunk uploads, SHA-256 deduplication, DAG transcoding & HLS/DASH streaming',
    estimatedMinutes: 6,
    xpReward: 250,
    lesson: [
      {
        title: 'Never Proxy Gigabytes Through API Servers: Presigned Chunking',
        badge: 'Handbook Advanced #3',
        body: 'In **Design YouTube** and **Design Dropbox / Google Drive**, files are 100MB to 50GB. Streaming raw bytes through stateless API servers saturates NIC bandwidth and fails from scratch if Wi-Fi drops at 99%!\n\n**Winning Upload Pattern**:\n1) Client splits file locally into **fixed 4MB–8MB Chunks** and computes each chunk’s **SHA-256 hash**.\n2) Metadata API checks which chunk hashes already exist (**Dropbox Block-Level Deduplication & Delta Sync**: editing 1 page of a 500MB deck uploads **only the 1 changed 4MB chunk**!) and returns **Presigned S3 Multipart URLs** for missing chunks.\n3) Client uploads chunks **in parallel directly to S3** with per-chunk retry/resume!',
        diagram: {
          nodes: [
            { id: 'cl', label: 'Client Chunker (4MB)', sub: 'SHA-256 delta check', tone: 'blue' },
            { id: 's3', label: 'Direct Presigned S3', sub: 'Bypasses API servers!', tone: 'amber' },
            { id: 'dag', label: 'Transcode DAG → Edge CDN', sub: 'HLS/DASH adaptive chunks', tone: 'emerald' },
          ],
          flow: 'Control Plane (Metadata DB) stays tiny & fast · Data Plane (S3 + Edge CDN) carries petabytes!',
        },
        takeaway: 'Separate Control Plane (Metadata API) from Data Plane (Direct Presigned S3 4MB Chunks + CDN).',
      },
      {
        title: 'YouTube Video Pipeline: Parallel Transcoding DAG & HLS/DASH',
        badge: 'Video Streaming',
        body: 'Once raw video chunks land in S3, an event triggers a **Parallel Transcoding DAG** (via Kafka/Step Functions):\n1) **Split** raw video into short GOPs/segments (2–6 seconds) so 50 workers transcode a 1-hour video in parallel!\n2) **Encode** multiple resolutions & codecs (`360p, 720p, 1080p, 4K` in `H.264 / VP9 / AV1`), generate thumbnails, audio tracks & AI captions.\n3) **Adaptive Bitrate Streaming (HLS `.m3u8` / DASH)**: Players download 4-second segments from **Edge CDN** (95%+ hit rate on viral videos) and seamlessly switch 4K $\\leftrightarrow$ 480p mid-playback as cellular bandwidth fluctuates!',
        pitfall: 'Serving video via a single progressive `MP4` download forces mobile users on 4G to buffer forever or wastes gigabytes when they watch only 15 seconds!',
        takeaway: 'YouTube = Presigned Multipart Upload → Segment-Parallel Transcoding DAG → HLS/DASH Adaptive Streaming via Edge CDN.',
      },
    ],
    interviewQA: [
      {
        question: 'In Dropbox, how do other linked laptops learn immediately when you edit a file, without polling every second?',
        answer:
          'Maintain a lightweight notification channel (**Long Polling or WebSocket/SSE**) from the Notification Service! Metadata DB stores file versions (`version = 4` with optimistic concurrency); when Laptop A commits chunk metadata for `v5`, the Notification Service nudges Laptop B, which fetches ONLY the missing chunk hashes from S3.',
        interviewerFollowUp:
          'Should Dropbox compress chunks BEFORE or AFTER encrypting them on the client? (Always **compress BEFORE encrypting**! Encrypted ciphertext has high entropy and is mathematically incompressible!)',
      },
      {
        question: 'In YouTube, transcoding every uploaded video into 6 resolutions × 3 codecs is huge CPU cost — how do you optimize cost?',
        answer:
          '**Popularity-tiered lazy encoding**: immediately transcode fast H.264 360p/720p/1080p so the video is playable in seconds, and defer expensive compute-heavy **AV1 / 4K** encoding only to videos whose view velocity crosses a popularity threshold!',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'YouTube / Dropbox Media Pipeline',
      prompt:
        'Assemble the end-to-end architecture flow for uploading, deduplicating, transcoding, and streaming a 2GB 4K video at YouTube/Dropbox scale.',
      blocks: [
        { id: 'm3', code: 'S3 completion event triggers parallel DAG workers to transcode 4s segments (360p..4K) & HLS manifest', comment: 'Async parallel transcoding DAG' },
        { id: 'm1', code: 'Client splits video into 4MB chunks, hashes SHA-256, and requests Presigned S3 URLs from Metadata API', comment: 'Control plane + delta check' },
        { id: 'm4', code: 'Viewers stream adaptive HLS/DASH 4s segments from Global Edge CDN based on live bandwidth', comment: 'Adaptive edge playback' },
        { id: 'm2', code: 'Client uploads missing 4MB chunks directly to S3 in parallel (resumable, bypassing API servers)', comment: 'Direct data-plane upload' },
      ],
      correctOrder: ['m1', 'm2', 'm3', 'm4'],
    },
    hints: [
      'Chunk & request Presigned URLs (Control Plane) → Upload directly to S3 (Data Plane) → Run parallel Transcoding DAG → Stream HLS/DASH via Edge CDN!',
    ],
    ahaCard: {
      headline: 'Separate Control Plane & Data Plane · 4MB Chunks + Presigned S3 + HLS Edge CDN',
      mentalModel: 'Metadata API handles kilobytes (JSON + SHA-256 + presigned URLs); S3, DAG workers, and Edge CDNs handle petabytes.',
      whenToUse: 'Design YouTube/Netflix, Design Dropbox/Google Drive, and any large-file AI/media pipeline.',
    },
  },
];
