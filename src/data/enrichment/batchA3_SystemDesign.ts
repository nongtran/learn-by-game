import { LevelEnrichment } from './types';

export const BATCH_A3_SYSTEM_DESIGN_ENRICHMENT: Record<string, LevelEnrichment> = {
  'sd-0-interview-framework': {
    extraSlides: [
      {
        title: 'Weak Candidate vs. Staff Candidate Opening 10 Minutes',
        badge: 'Hello Interview / SDH Rubric',
        body: 'In a 45-minute FAANG/Staff interview, the first 10 minutes set your level band (`L4` vs. `L5` vs. `L6`). Compare how a scattered opening burns time vs. a crisp, number-backed System Design Handbook opening:',
        comparison: {
          language: 'text',
          badTitle: 'Junior Trap: Jumping Straight to Microservices & Kafka at Minute 1',
          badCode: `"Okay, let's put an API Gateway in front of 6 microservices
with Kafka, Redis, and a sharded Cassandra database!"
(Interviewer thinking: Why Cassandra? We only have 200 writes/sec!
 You never asked functional scope, consistency, or latency!)`,
          goodTitle: 'Staff Opening: Scope → Scale Math → Core API → Right-Sized HLD',
          goodCode: `1. Scope: "Core MVP = create post + read home feed (<150ms p99, eventual consistency OK). Out of scope: ads & DMs — sound good?"
2. Math:  "50M DAU -> ~10k Read QPS, ~500 Write QPS (20:1 read-heavy), ~9TB/yr."
3. API:   "POST /v1/posts (Idempotency-Key), GET /v1/feed?cursor=&limit=20"
4. HLD:   "Start simple: 1 Primary + Read Replicas + Redis timeline cache; then deep-dive celebrity hybrid fan-out!"`,
          whyItMatters: 'Starting simple and letting **estimated numbers force architectural complexity** proves engineering judgment rather than memorized buzzwords.',
        },
        tradeoffs: {
          title: 'Leveling Signals Interviewers Grade (L4 vs. L5 vs. L6)',
          headers: ['Dimension', 'Mid-Level (L4)', 'Senior / Staff (L5 / L6)'],
          rows: [
            ['**Requirements**', 'Waits to be told every detail', 'Proactively bounds MVP scope & states NFR priorities'],
            ['**Architecture**', 'Draws 1 happy-path diagram', 'Evolves simple baseline → deep-dives top 2 bottlenecks'],
            ['**Trade-Offs**', 'Names 1 tool ("Use Redis")', 'Compares options, quantifies failure modes & operational cost'],
          ],
        },
        quickCheck: {
          question: 'When your scale math shows `80 Write QPS` and `2 TB` over 5 years, should you propose a 12-shard NoSQL cluster in your initial High-Level Design?',
          options: [
            {
              id: 'simple',
              label: 'No! State out loud: "80 Write QPS and 2TB fit comfortably on a single Multi-AZ Postgres primary + Read Replicas — no premature sharding needed!"',
              why: 'Interviewers LOVE when your math saves you from over-engineering! Only shard when numbers or regional requirements demand it.',
            },
            {
              id: 'shard',
              label: 'Yes — always shard every database in every System Design interview to look senior',
              why: 'Unjustified sharding on 80 QPS is a classic negative hiring signal ("buzzword-driven design").',
            },
          ],
          correctId: 'simple',
        },
        takeaway: 'Let numbers justify every box you draw — refusing unnecessary sharding when 1 Postgres primary suffices is a huge senior signal!',
      },
    ],
    qaRubric: {
      weakAnswer: 'Divide 50M by 24 hours on a calculator and spend 15 minutes doing exact arithmetic.',
      rubric: [
        'Used `1 day ≈ 100,000s` (`10⁵`) for 5-second mental QPS estimation',
        'Separated Read QPS from Write QPS and accounted for 3–5× peak multiplier',
        'Connected math directly to architectural choices (20:1 read-heavy → Redis + Read Replicas)',
      ],
    },
    references: [
      { label: 'System Design Handbook — The System Design Interview Template', url: 'https://www.systemdesignhandbook.com/guides/system-design-template/' },
      { label: 'Hello Interview — System Design in a Hurry (Delivery Framework)', url: 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery' },
    ],
  },

  'sd-1-load-balancing': {
    extraSlides: [
      {
        title: 'Sticky-Session Pitfalls, Connection Draining & L4→L7 Chaining',
        badge: 'Production LB Deep Dive',
        body: 'At scale (Cloudflare / AWS ALB), traffic hits **Anycast DNS → L4 ECMP/NLB fleet → L7 Envoy/ALB proxies → Stateless Services**. Watch out for **Long-Lived gRPC / HTTP/2 Multiplexing**: because gRPC multiplexes thousands of RPCs over **1 persistent TCP connection**, an L4 Load Balancer breaks load distribution (pinning all RPCs from 1 client pod to 1 server pod forever)! Always use an **L7 gRPC-aware Load Balancer** (Envoy / Linkerd)!',
        comparison: {
          language: 'nginx',
          badTitle: 'Broken Scale-Out: Local Memory Sessions + L4 LB on gRPC',
          badCode: `# Anti-pattern 1: Sticky IP hash pins whole corporate NAT IPs to 1 hot server!
upstream backend {
  ip_hash;
  server 10.0.1.10:8080; # Melts when 5,000 office users share 1 NAT IP!
}`,
          goodTitle: 'Stateless Least-Connections L7 Upstream + Passive Health Ejection',
          goodCode: `upstream backend {
  least_conn; # Routes around slow/GC-pausing instances automatically!
  server 10.0.1.10:8080 max_fails=3 fail_timeout=10s;
  server 10.0.2.11:8080 max_fails=3 fail_timeout=10s;
  keepalive 64; # Reuses backend TCP sockets (zero handshake overhead)!
}`,
          whyItMatters: '`ip_hash` sticky sessions fail catastrophically when thousands of enterprise or mobile carrier-NAT users share a single public IP — always externalize sessions to Redis/JWT!',
        },
        tradeoffs: {
          title: 'Load Balancing Algorithms Matrix',
          headers: ['Algorithm', 'Strength', 'When It Fails / Trade-Off'],
          rows: [
            ['**Round Robin / Weighted**', 'Zero state, great for fast uniform REST endpoints', 'Overloads a node stuck on slow heavy queries'],
            ['**Least Connections / P2C**', 'Adapts naturally to variable latency, SSE & WebSockets', 'Tracks active in-flight connection counts at LB'],
            ['**Consistent Hash (Ring)**', 'Maximizes local L1 cache affinity per `document_id`', 'Hot keys still require key-salting or load-bounded hashing'],
          ],
        },
        quickCheck: {
          question: 'Why does balancing internal microservice **gRPC (HTTP/2)** calls with a basic L4 TCP Load Balancer cause uneven hot pods during autoscaling?',
          options: [
            {
              id: 'h2',
              label: 'gRPC multiplexes all requests over 1 long-lived TCP connection — L4 only balances at TCP connect time, so newly scaled pods receive 0 RPCs from existing connections!',
              why: 'Classic Kubernetes/gRPC production outage! Use L7 HTTP/2-aware load balancing (Envoy / gRPC client-side round-robin).',
            },
            {
              id: 'udp',
              label: 'gRPC uses UDP broadcasts which L4 TCP load balancers drop',
              why: 'Standard gRPC runs over HTTP/2 on TCP — connection multiplexing is the exact reason L4 fails to spread RPCs.',
            },
          ],
          correctId: 'h2',
        },
        takeaway: 'Use L7 Least-Connections + Keep-Alive pools for HTTP/gRPC, and avoid IP-sticky sessions in favor of stateless services.',
      },
    ],
    qaRubric: {
      weakAnswer: 'L4 is faster and L7 is smarter; put a Load Balancer in front of servers.',
      rubric: [
        'Contrasted L4 TCP packet forwarding vs. L7 TLS termination, header/path inspection & gRPC HTTP/2 multiplexing',
        'Explained Active-Active Multi-AZ LB redundancy (Anycast / VRRP / DNS health checks)',
        'Matched Least Connections to long-lived/variable requests vs. Round Robin for uniform fast calls',
      ],
    },
    references: [
      { label: 'System Design Handbook — How Does Load Balancing Work?', url: 'https://www.systemdesignhandbook.com/blog/how-does-load-balancing-work/' },
      { label: 'Kubernetes Blog — gRPC Load Balancing on Kubernetes Without Tears', url: 'https://kubernetes.io/blog/2018/11/07/grpc-load-balancing-on-kubernetes-without-tears/' },
    ],
  },

  'sd-2-caching': {
    extraSlides: [
      {
        title: 'Production Singleflight / Stampede Lock & Delete-on-Write Code',
        badge: 'Handbook Caching Guide',
        body: 'In interviews, saying *"We’ll add Redis"* is only 30% of the answer — the remaining 70% is **invalidation races, stampede coalescing, and hot-key scaling**! Compare naive cache-aside (vulnerable to stampedes & out-of-order stale `SET`s) against production stampede-safe caching:',
        comparison: {
          language: 'typescript',
          badTitle: 'Race & Stampede Vulnerable: Concurrent Misses Slam DB + Stale Dual-Write',
          badCode: `// 5,000 concurrent misses ALL hit Postgres at once!
let item = await redis.get(key);
if (!item) {
  item = await db.getProduct(id);
  await redis.set(key, item, { EX: 3600 }); // Exact 3600s -> midnight Avalanche!
}
// On Write: concurrent SETs can leave old value in cache for 1 hour!
await db.updateProduct(id, data);
await redis.set(key, data);`,
          goodTitle: 'Singleflight Coalescing + Jittered TTL + Delete-After-Commit',
          goodCode: `const item = await l1TinyCache.getOrLoad(key, 2_000, () => // 2s L1 absorbs 200k/s hot keys!
  singleflight.do(key, async () => { // Coalesces 5,000 misses into ONE DB query!
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached);
    const row = await db.getProduct(id);
    const jitterTtl = 3600 + Math.floor(Math.random() * 300); // Prevents Avalanche!
    await redis.set(key, JSON.stringify(row ?? NULL_SENTINEL), { EX: row ? jitterTtl : 30 });
    return row;
  })
);
// On Write: Commit DB first, then DEL cache key (CDC fallback guarantees cleanup)!`,
          whyItMatters: 'Combining a **2-second in-process L1 cache**, **Singleflight request coalescing**, **Jittered TTL**, **30s NULL sentinel** (stops penetration), and **Delete-on-Write** solves all 4 classic cache failure modes in 12 lines!',
        },
        tradeoffs: {
          title: 'Cache Pattern Selection Matrix',
          headers: ['Pattern', 'Consistency vs. Speed', 'Ideal Workload'],
          rows: [
            ['**Cache-Aside + Delete**', 'Eventual (ms window); resilient if Redis dies', '90% of read-heavy APIs (profiles, catalogs, Bitly)'],
            ['**Write-Through**', 'Read-your-writes fresh; slower synchronous writes', 'Config flags / metadata read immediately after write'],
            ['**Write-Behind (Batch)**', 'Fastest RAM writes; risks losing un-flushed window', 'YouTube view counters, post impressions, telemetry'],
          ],
        },
        quickCheck: {
          question: 'Why should cached `NULL` sentinels (protecting against Cache Penetration on missing IDs) have a SHORT TTL (e.g., 15–30 seconds) instead of 24 hours?',
          options: [
            {
              id: 'short',
              label: 'If that ID is legitimately created 10 seconds later (or keep RAM bounded against millions of random attacker keys), a short TTL self-heals quickly without exhausting Redis memory!',
              why: 'Spot on! Pair short-TTL null caching (or a fixed-memory Bloom Filter of valid IDs) so random attacker keys never evict real user data from Redis.',
            },
            {
              id: 'long',
              label: 'Redis throws an error if a value string `"__NULL__"` has a TTL over 60 seconds',
              why: 'Redis allows any TTL — short TTLs protect memory from random key floods and prevent stale "not found" responses.',
            },
          ],
          correctId: 'short',
        },
        takeaway: 'Say the full senior stack: L1 short-TTL for hot keys + Singleflight for stampedes + Bloom/Null-TTL for penetration + Jittered TTL for avalanches.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Put Redis in front of the database with a 1-hour expiration.',
      rubric: [
        'Solved Cache Stampede via Singleflight / distributed mutex or Stale-While-Revalidate',
        'Solved Hot Keys (>100k QPS on 1 key) via short-TTL in-process L1 cache or salted replicas',
        'Recommended DB Commit → Cache Delete (or CDC invalidation) over dual-write `SET`',
      ],
    },
    references: [
      { label: 'System Design Handbook — Caching in System Design', url: 'https://www.systemdesignhandbook.com/guides/caching-in-system-design/' },
      { label: 'Meta Engineering — Scaling Memcache at Facebook (Lease & Thundering Herd)', url: 'https://research.facebook.com/publications/scaling-memcache-at-facebook/' },
    ],
  },

  'sd-10-url-shortener-snowflake': {
    extraSlides: [
      {
        title: 'Bitly Deep Dive: Snowflake Bitwise Generator & High-TPS Click Analytics',
        badge: 'Worked Code & Schema',
        body: 'In a Senior **Design Bitly** round, writing the exact 64-bit Snowflake bit-shift formula and showing why synchronous `UPDATE clicks = clicks + 1` destroys redirect latency sets you apart immediately:',
        comparison: {
          language: 'java',
          badTitle: 'Collision-Prone MD5 + Blocking Synchronous Click Counter on GET /{code}',
          badCode: `// BAD 1: Truncated MD5 collides -> requires loop of SELECT/INSERT retries!
String code = md5(longUrl).substring(0, 7);
// BAD 2: Row lock on viral link during GET redirect -> 4,000 req/s queue on 1 row!
db.exec("UPDATE links SET clicks = clicks + 1 WHERE code = ?", code);`,
          goodTitle: 'Lock-Free 64-Bit Snowflake → Base62 + Non-Blocking Async Analytics',
          goodCode: `// 64-bit Snowflake: [0 | 41b ms | 10b nodeId | 12b seq] -> 4,096 IDs/ms/node!
long id = ((nowMs - EPOCH) << 22) | (nodeId << 12) | seq;
String code = Base62.encode(feistelPermute(id)); // Unpredictable + 0 collisions!

// On GET /{code}: 1ms Redis lookup + fire-and-forget Kafka/Kinesis click event!
String target = redis.getOrLoad(code, () -> db.findUrl(code));
kafka.sendAsync("link-clicks", new ClickEvent(code, ts, country, ua));
return Response.status(302).location(target).build();`,
          whyItMatters: 'Notice `feistelPermute(id)`: permuting the 64-bit integer bits bijectively before Base62 keeps 0% collision guarantee while stopping scrapers from guessing sequential URLs!',
        },
        tradeoffs: {
          title: 'Short-Code Generation Strategies Compared',
          headers: ['Strategy', 'Write Latency & Collisions', 'Predictability & Ops'],
          rows: [
            ['**MD5/SHA256 Truncated (7 chars)**', 'Collides! Needs DB check/retry or Bloom Filter', 'Non-sequential; identical URLs map to same hash unless salted'],
            ['**Snowflake 64-bit → Base62**', '0 collisions, 1 blind DB insert, local CPU speed', 'Sequential unless bit-permuted (Feistel); guard NTP clock rollback'],
            ['**Pre-Generated KGS Pool**', '0 collisions, instant pop from in-memory batch', 'Random keys; requires KGS DB (`used_keys` / `unused_keys`)'],
          ],
        },
        quickCheck: {
          question: 'In a 64-bit Snowflake ID (`1 sign + 41 timestamp ms + 10 machine + 12 sequence`), what is the maximum unique IDs ONE machine can generate in a single millisecond?',
          options: [
            {
              id: '4096',
              label: '`2¹² = 4,096` IDs per millisecond (`4,096,000` IDs/sec per node!) — if exceeded in 1ms, wait until the next millisecond tick',
              why: 'Exact bit math (`12` sequence bits → `0..4095`)! Knowing `2⁴¹ ms ≈ 69 years`, `2¹⁰ = 1024 nodes`, `2¹² = 4096/ms` nails every Unique ID interview.',
            },
            {
              id: '1024',
              label: '`1,024` IDs per second total across the entire cluster',
              why: '`1,024` (`2¹⁰`) is the number of independent machines/workers; each generates up to 4.096M IDs/sec!',
            },
          ],
          correctId: '4096',
        },
        takeaway: 'Memorize Snowflake (`1 + 41 + 10 + 12 = 64 bits` → 69 yrs, 1024 nodes, 4096/ms) + Feistel Base62 + 302 async Kafka analytics.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Hash the URL with MD5 and store it in MySQL.',
      rubric: [
        'Calculated 100:1 read/write QPS and 5-year storage (~3TB) before choosing DB/cache',
        'Compared Snowflake + Base62 ($62^7 \\approx 3.5\\text{T}$) vs. MD5 collision retries vs. KGS',
        'Prevented sequential URL enumeration (Feistel permutation or random KGS)',
        'Contrasted 301 browser caching vs. 302 + async Kafka click analytics',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design Bitly / URL Shortener', url: 'https://www.systemdesignhandbook.com/guides/design-bitly/' },
      { label: 'Discord Engineering — How Discord Stores Billions of Messages (Snowflake IDs)', url: 'https://discord.com/blog/how-discord-stores-billions-of-messages' },
    ],
  },

  'sd-7-consistent-hashing': {
    extraSlides: [
      {
        title: 'Implementing a Sorted-Map Hash Ring + Bounded-Load Hot-Key Guard',
        badge: 'Distributed KV Internals',
        body: 'How do you actually code Consistent Hashing in 15 lines during a coding/LLD hybrid interview? Use a balanced BST (`TreeMap<Integer, String>` in Java)! Hash each server’s 150 Virtual Nodes onto the ring (`MurmurHash3` / `xxHash`, NOT cryptographic `SHA-256` which is slower and NOT Java’s clustering `String.hashCode()`!), then find a key’s owner via `ring.ceilingEntry(hash)` (wrapping around to `ring.firstEntry()`) in **`O(log V)`**!',
        comparison: {
          language: 'java',
          badTitle: 'Broken Modulo Routing (80% Cache Miss Storm When 1 Node Dies!)',
          badCode: `// When nodes.size() changes 4 -> 3, 75%+ of keys hash to a new index!
String getNode(String key, List<String> nodes) {
  int idx = Math.abs(key.hashCode()) % nodes.size(); // Also overflows on Integer.MIN_VALUE!
  return nodes.get(idx);
}`,
          goodTitle: 'TreeMap Consistent Hash Ring with Virtual Nodes — O(log V) Lookup',
          goodCode: `private final NavigableMap<Long, String> ring = new TreeMap<>();
void addServer(String host, int vnodes) {
  for (int i = 0; i < vnodes; i++) ring.put(murmur3(host + "#" + i), host);
}
String routeKey(String key) {
  var entry = ring.ceilingEntry(murmur3(key)); // Walk clockwise in O(log V)!
  return (entry != null ? entry : ring.firstEntry()).getValue();
}`,
          whyItMatters: 'Bonus Staff detail: `Math.abs(Integer.MIN_VALUE)` in Java is **still negative (`-2147483648`)** due to two’s-complement overflow — use `Integer.remainderUnsigned` or 64-bit MurmurHash!',
        },
        tradeoffs: {
          title: 'Dynamo-Style Replication & Consistency Mechanisms',
          headers: ['Mechanism', 'Problem Solved', 'How It Works'],
          rows: [
            ['**Quorum (`W + R > N`)**', 'Strong read-after-write consistency across replicas', 'e.g., `N=3, W=2, R=2` guarantees read & write sets overlap'],
            ['**Sloppy Quorum + Hinted Handoff**', 'Keep accepting writes (`AP`) when replica nodes are down', 'Healthy neighbor holds temporary hinted write & replays on recovery'],
            ['**Merkle Trees + Read Repair**', 'Detect & heal silent replica drift after long partitions', 'Compare hash-tree roots between replicas to sync only diverged ranges'],
          ],
        },
        quickCheck: {
          question: 'Even WITH 150 Virtual Nodes per server, what happens if ONE single viral key (`"celebrity_live_stream"`) receives 50% of all cluster traffic?',
          options: [
            {
              id: 'bounded',
              label: 'Consistent Hashing still maps 1 single key to the same vnode! Fix with Bounded-Load Consistent Hashing (overflow to next clockwise node), L1 cache, or key salting (`key#0..7`)',
              why: 'Staff-level insight (Vimeo/Google "Consistent Hashing with Bounded Loads" paper)! Vnodes smooth *key count* skew, not *single hot-key* skew!',
            },
            {
              id: 'more-vnodes',
              label: 'Increasing Virtual Nodes from 150 to 10,000 splits a single key across 10 servers automatically',
              why: 'A single deterministic key hash still lands on ONE point on the ring regardless of how many vnodes exist!',
            },
          ],
          correctId: 'bounded',
        },
        takeaway: 'TreeMap + MurmurHash + 150 vnodes implements Consistent Hashing in `O(log V)`; remember vnodes balance *key counts*, while salted keys / Bounded Loads handle *single hot keys*.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Put servers on a circle so fewer keys move when scaling.',
      rubric: [
        'Explained `TreeMap.ceilingEntry` `O(log V)` clockwise lookup with non-cryptographic uniform hash (Murmur3/xxHash)',
        'Distinguished vnode key-distribution balance from single hot-key skew (Bounded Load / salting)',
        'Connected ring replication (`N=3`) to tunable Quorum (`W + R > N`), Hinted Handoff, and Merkle Trees',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design a Distributed Cache System', url: 'https://www.systemdesignhandbook.com/guides/design-a-distributed-cache-system/' },
      { label: 'Vimeo Engineering — Improving Load Balancing with Consistent Hashing with Bounded Loads', url: 'https://medium.com/vimeo-engineering-blog/improving-load-balancing-with-a-new-consistent-hashing-algorithm-9f1bd75709ed' },
    ],
  },

  'sd-3-rate-limiting': {
    extraSlides: [
      {
        title: 'Atomic Redis Lua Token Bucket & Notification Priority Isolation',
        badge: 'Redis Lua + Multi-Queue',
        body: 'Interviewers frequently ask you to trace the exact **Redis race condition** in distributed rate limiting: if two API Gateway pods simultaneously read `tokens = 1`, both see `1 > 0`, and both write `tokens = 0` — letting 2 requests pass on the last token! Because Redis executes **Lua scripts atomically on a single thread**, wrapping read-refill-decrement in `EVALSHA` eliminates race conditions in 1 round-trip (<0.5ms)!',
        comparison: {
          language: 'lua',
          badTitle: 'Racy 2-Step Application Code (2 Network RTTs + Lost Decrement Race!)',
          badCode: `// Two API Gateways run this concurrently when tokens == 1:
const tokens = Number(await redis.get(key)); // Both read 1!
if (tokens > 0) {
  await redis.set(key, tokens - 1); // Both write 0 -> 2x bypass!
}`,
          goodTitle: 'Atomic Single-RTT Redis Lua Token Bucket (`EVALSHA`)',
          goodCode: `-- Runs atomically inside Redis in <0.2ms (zero race conditions!)
local data = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(data[1]) or tonumber(ARGV[1]) -- burst cap
local last_ts = tonumber(data[2]) or tonumber(ARGV[3])
local refill = math.max(0, tonumber(ARGV[3]) - last_ts) * tonumber(ARGV[2])
tokens = math.min(tonumber(ARGV[1]), tokens + refill)
if tokens < 1 then return {0, tokens} end
redis.call('HMSET', KEYS[1], 'tokens', tokens - 1, 'ts', ARGV[3])
redis.call('EXPIRE', KEYS[1], 3600)
return {1, tokens - 1}`,
          whyItMatters: 'Returning `{allowed, remaining}` lets your API Gateway populate standard `X-RateLimit-Remaining` and `Retry-After` headers in a single Redis hop!',
        },
        tradeoffs: {
          title: 'Rate Limiter & Notification Architecture Trade-Offs',
          headers: ['Design Choice', 'Pros', 'Trade-Off / Mitigation'],
          rows: [
            ['**Central Redis Cluster Lua**', 'Globally accurate across 100 API Gateway pods', '+0.5ms network hop; add local in-memory fallback if Redis blips'],
            ['**Local In-Memory Bucket per Pod**', '0ms network overhead, zero external dependency', 'Limit drifts by `±N` pods unless sticky routing or gossip sync used'],
            ['**Notification Priority Queues**', '2FA OTPs deliver in <2s even during 20M promo blast', 'Maintain isolated consumer pools (`p0-otp`, `p1-transactional`, `p2-promo`)'],
          ],
        },
        quickCheck: {
          question: 'In a Notification System, APNs returns `410 Unregistered` (user uninstalled your iOS app). Should your worker retry with Exponential Backoff into the DLQ?',
          options: [
            {
              id: 'deactivate',
              label: 'No! `410 Unregistered` is a permanent client state — mark that device token inactive in your Device DB immediately; only retry transient `429 / 5xx` errors!',
              why: 'Crucial production distinction! Retrying permanent 4xx errors clogs queues and risks Apple/FCM throttling your entire push certificate.',
            },
            {
              id: 'retry10',
              label: 'Yes — retry all non-200 responses 10 times with exponential backoff',
              why: 'Never retry non-retryable 4xx (`400`, `404`, `410 Unregistered`) — distinguish transient vs. permanent errors!',
            },
          ],
          correctId: 'deactivate',
        },
        takeaway: 'Execute rate limiters atomically via Redis Lua (`EVALSHA`), return `429 + Retry-After`, and separate transient `5xx/429` retries from permanent `4xx` token cleanup in Notification workers.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Count requests in Redis with INCR and block if over 100.',
      rubric: [
        'Compared Token Bucket (bursts) vs. Sliding Window Counter (no 2× boundary spike)',
        'Used single-RTT atomic Redis Lua script + Redis Cluster hash-tag/sharding',
        'Specified HTTP `429` + `Retry-After` headers and explicit Fail-Open vs. Fail-Closed policy',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design a Notification System', url: 'https://www.systemdesignhandbook.com/guides/design-a-notification-system/' },
      { label: 'Stripe Engineering — Scaling Your API with Rate Limiters', url: 'https://stripe.com/blog/rate-limiters' },
    ],
  },

  'sd-4-async-queues': {
    extraSlides: [
      {
        title: 'Transactional Outbox SQL + Kafka Partition Ordering Guarantees',
        badge: 'Event-Driven Reliability',
        body: 'Every Staff System Design loop tests the **Dual-Write Bug** and **Consumer Idempotency**. Because Kafka/SQS guarantees **at-least-once delivery** (if a worker crashes *after* sending an email/charge but *before* committing its Kafka offset, the next worker replays that message!), **Transactional Outbox on the Producer** MUST pair with an **Idempotent `processed_events` Guard on the Consumer**!',
        comparison: {
          language: 'sql',
          badTitle: 'Broken Dual-Write: Commit DB Then Publish to Kafka (Loses Events on Crash!)',
          badCode: `await db.query("INSERT INTO orders (id, status) VALUES ($1, 'PAID')", [id]);
// <-- Pod OOMKills or Kafka broker times out RIGHT HERE!
// Order is PAID in Postgres, but Shipping/Billing NEVER receive OrderPaid event!
await kafka.send({ topic: "orders", messages: [{ key: id, value: payload }] });`,
          goodTitle: 'Atomic Transactional Outbox + CDC/SKIP LOCKED Relay (Zero Lost Events)',
          goodCode: `BEGIN;
INSERT INTO orders (id, status, total_cents) VALUES ($1, 'PAID', $2);
INSERT INTO outbox_events (event_id, aggregate_id, topic, payload)
VALUES (gen_random_uuid(), $1, 'orders.paid', $3);
COMMIT; -- Both succeed or both roll back atomically!
-- Debezium tails Postgres WAL (or worker polls FOR UPDATE SKIP LOCKED) -> Kafka!`,
          whyItMatters: 'Partitioning Kafka by `aggregate_id` (`order_id`) guarantees `OrderCreated → OrderPaid → OrderShipped` always land in the **exact same partition** in strict causal order!',
        },
        tradeoffs: {
          title: 'SQS/RabbitMQ vs. Apache Kafka Comparison',
          headers: ['Capability', 'SQS / RabbitMQ (Queue)', 'Apache Kafka (Distributed Log)'],
          rows: [
            ['**Message Retention**', 'Deleted immediately upon worker ACK', 'Retained for days/forever — supports time-travel **Replay**!'],
            ['**Multi-Consumer Fan-Out**', 'Needs SNS → N SQS queues wired upfront', 'Any new Consumer Group attaches & reads from offset 0 anytime'],
            ['**Per-Item Retry / Poison Msg**', 'Easy per-message visibility timeout + DLQ', 'Single offset pointer per partition — route poison msgs to retry/DLQ topic!'],
          ],
        },
        quickCheck: {
          question: 'In Kafka, if Message #42 in Partition 3 throws a bug in your consumer and you loop retrying Message #42 in place forever, what happens to Messages #43..#10,000 in Partition 3?',
          options: [
            {
              id: 'hol',
              label: 'Head-of-Line Blocking! Partition 3 stalls completely because Kafka tracks ONE contiguous offset per partition — publish poison messages to a Retry / Dead-Letter Topic after N tries and advance!',
              why: 'Critical Kafka operational lesson! Unlike SQS (which hides 1 message while delivering others), a blocked Kafka partition freezes all behind it.',
            },
            {
              id: 'skip',
              label: 'Kafka automatically skips Message #42 and delivers #43 to another thread in the same consumer group',
              why: 'Kafka assigns an entire partition exclusively to 1 consumer in a group to preserve strict partition ordering!',
            },
          ],
          correctId: 'hol',
        },
        takeaway: 'Producer Outbox prevents lost events; Partition Key preserves per-entity order; Consumer Idempotency + Retry/DLQ topics handle replays & poison messages.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Put messages in Kafka so microservices are decoupled and asynchronous.',
      rubric: [
        'Solved Dual-Write atomicity via Transactional Outbox + WAL CDC (Debezium)',
        'Explained Kafka partition-level ordering (`hash(entity_id) % P`) and `consumers <= partitions` cap',
        'Handled at-least-once duplicates (consumer idempotency) and poison messages (Retry/DLQ topics)',
      ],
    },
    references: [
      { label: 'Microservices.io — Transactional Outbox Pattern', url: 'https://microservices.io/patterns/data/transactional-outbox.html' },
      { label: 'Uber Engineering — Reliable Reprocessing and Dead Letter Queues with Kafka', url: 'https://www.uber.com/blog/reliable-reprocessing/' },
    ],
  },

  'sd-8-news-feed-chat': {
    extraSlides: [
      {
        title: 'Timeline Pagination, Read-Merge Math & Chat Delivery Receipts',
        badge: 'Handbook Feed & Chat Deep Dive',
        body: 'Look under the hood of **Hybrid Fan-Out** and **WhatsApp Multi-Device Sync**:\n• **Feed Redis Memory Optimization**: Never cache full 2KB post JSON inside 50M user timeline lists (`50M × 500 posts × 2KB = 50 TB RAM`!). Cache **ONLY 8-byte `post_id`s** (`ZSET user_feed:42` capped at latest 800 IDs ≈ `6.4 KB/user`), then batch-hydrate `MGET post:id1..id20` from a shared Post Cache!\n• **WhatsApp Sync Cursor**: Each device tracks `last_acked_msg_id`; reconnecting after airplane mode simply queries `WHERE channel_id = ? AND msg_id > last_acked_msg_id`!',
        comparison: {
          language: 'sql',
          badTitle: 'Slow SQL Pull Join Across 500 Followed Accounts on Every Feed Refresh!',
          badCode: `-- Scans & sorts millions of rows on every single home-screen pull-to-refresh!
SELECT * FROM posts
WHERE author_id IN (SELECT followee_id FROM follows WHERE follower_id = 42)
ORDER BY created_at DESC
OFFSET 40 LIMIT 20; -- Breaks & duplicates rows when new posts arrive!`,
          goodTitle: 'Hybrid Redis ID-Only ZSET + Celebrity Merge + Snowflake Cursor',
          goodCode: `// 1. Pre-computed normal-followee IDs in O(log N):
const pushedIds = await redis.zrevrangebyscore(\`feed:\${uid}\`, cursorId, "-inf", "LIMIT", 0, 20);
// 2. Pull latest IDs ONLY for the 3 followed celebrities (>50k followers):
const celebIds = await Promise.all(followedCelebs.map(c => getRecentPostsCached(c, cursorId)));
// 3. K-way merge top 20 Snowflake IDs & batch-hydrate post objects in 1 MGET!
const top20 = mergeTopK([pushedIds, ...celebIds], 20);
return hydratePostsAndUsers(top20);`,
          whyItMatters: 'Storing only 64-bit `post_id`s in per-user timelines reduces Redis RAM by **99.5%** while eliminating stale post-edit copies!',
        },
        tradeoffs: {
          title: 'Real-Time Client-Server Transport Matrix',
          headers: ['Transport', 'Direction & State', 'Best Production Fit'],
          rows: [
            ['**WebSockets**', 'Full-duplex persistent TCP (stateful L7)', 'WhatsApp/Slack chat, multiplayer games, collaborative cursors'],
            ['**Server-Sent Events (SSE)**', '1-way Server → Client over standard HTTP/2', 'LLM token streaming, live scoreboards, notification streams'],
            ['**Long Polling**', 'Held HTTP GET reopened after each event', 'Universal firewall fallback or low-frequency config/sync nudges'],
          ],
        },
        quickCheck: {
          question: 'Why do Twitter/Instagram store ONLY `post_id`s (8 bytes) in each user’s Redis timeline list instead of the full hydrated Post + Author JSON?',
          options: [
            {
              id: 'ram-sync',
              label: 'Saves ~200× Redis RAM AND if an author edits/deletes a post or changes their avatar, updating the single `post:{id}` cache updates all 10,000 feeds instantly!',
              why: 'Double win! Denormalizing full JSON into 10,000 follower lists blows RAM budgets and makes post deletion/edits a nightmare.',
            },
            {
              id: 'redis-limit',
              label: 'Redis lists cannot store strings longer than 16 bytes',
              why: 'Redis strings support up to 512MB — storing IDs is an intentional memory & single-source-of-truth optimization!',
            },
          ],
          correctId: 'ram-sync',
        },
        takeaway: 'Store compact `post_id`s in bounded timeline caches (`MGET` hydrate on read), merge celebrities on read, and sync offline chat via monotonic `msg_id` cursors.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Use WebSockets for chat and Redis cache for Twitter feeds.',
      rubric: [
        'Explained Hybrid Fan-Out threshold (Push <50k followers, Pull & K-way merge celebrities)',
        'Stored compact `post_id`s in bounded timeline caches + batch `MGET` hydration',
        'Designed Chat cross-gateway routing (Session Registry + Pub/Sub + per-chat Snowflake sequence IDs + APNs/FCM offline fallback)',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design Twitter / X System Design', url: 'https://www.systemdesignhandbook.com/guides/design-twitter-system-design/' },
      { label: 'System Design Handbook — Design WhatsApp / Chat System', url: 'https://www.systemdesignhandbook.com/guides/design-whatsapp/' },
    ],
  },

  'sd-5-idempotency': {
    extraSlides: [
      {
        title: 'Double-Entry Ledger Schema & Atomic Idempotency State Machine',
        badge: 'Stripe / Fintech Blueprint',
        body: 'Look at the exact SQL schema behind Stripe/Square-grade payment processors: **never mutate a single `balance` float** without an immutable **Double-Entry Ledger** (`SUM(amount_cents) == 0` across every `transaction_id`), and handle concurrent in-flight retries by persisting `Idempotency-Key` with a `LOCKED_IN_PROGRESS` state before calling external card networks!',
        comparison: {
          language: 'sql',
          badTitle: 'Dangerous Mutable Float Balance + Unprotected External PSP Charge',
          badCode: `-- BUG 1: Float rounding error + zero audit trail of where $50 went!
UPDATE accounts SET balance = balance - 49.99 WHERE id = 101;
-- BUG 2: Calling Stripe before persisting Idempotency-Key -> double charge on crash!`,
          goodTitle: 'Immutable Double-Entry Ledger (Integer Cents) + Idempotency Table',
          goodCode: `CREATE TABLE idempotency_keys (
  merchant_id BIGINT, idem_key UUID,
  req_hash TEXT NOT NULL, -- Reject key reuse with different payload (422)!
  status TEXT NOT NULL,   -- 'IN_PROGRESS' | 'COMPLETED' | 'FAILED'
  response_json JSONB,
  PRIMARY KEY (merchant_id, idem_key)
);
-- Double-Entry Ledger: Sum per journal_id is ALWAYS 0!
INSERT INTO ledger_entries (journal_id, account_id, amount_cents) VALUES
  ('j_901', 'acct_buyer_101',   -4999),
  ('j_901', 'acct_platform_esc', +4999);`,
          whyItMatters: 'Notice `req_hash`: if a buggy client sends the **same `Idempotency-Key`** with a **different `$amount`**, you must return `HTTP 422 Parameter Mismatch` rather than silently returning the old receipt!',
        },
        tradeoffs: {
          title: 'Distributed Transaction Coordination Matrix',
          headers: ['Pattern', 'Consistency & Locks', 'When to Choose'],
          rows: [
            ['**Local ACID + Outbox**', 'Strong local ACID, zero cross-service locks', 'Single service owning its DB + reliable event emission'],
            ['**Orchestrated Saga**', 'Central state machine + compensating undo steps', 'Order → Reserve Inventory → Charge PSP → Fulfill'],
            ['**Two-Phase Commit (2PC/XA)**', 'Blocking locks across nodes; coordinator SPOF', 'Avoid across microservices & external HTTP PSPs!'],
          ],
        },
        quickCheck: {
          question: 'Request 1 (`Idempotency-Key: K1`) is CURRENTLY waiting on Visa (taking 1.5s) when Request 2 (`Idempotency-Key: K1`) arrives from an impatient retry. What should Request 2 do?',
          options: [
            {
              id: '409',
              label: 'See `status = IN_PROGRESS` in `idempotency_keys` and immediately return `409 Conflict (Retry-After: 2s)` (or await completion) — NEVER fire a second Visa call!',
              why: 'Exact Stripe implementation! Claiming `IN_PROGRESS` via `INSERT ... ON CONFLICT DO NOTHING` blocks concurrent duplicate charges while Request 1 is still in flight.',
            },
            {
              id: 'call2',
              label: 'Call Visa a second time since `response_json` is still NULL',
              why: 'Calling Visa again with a new PSP call while #1 is in flight causes a double charge!',
            },
          ],
          correctId: '409',
        },
        takeaway: 'Claim `Idempotency-Key` as `IN_PROGRESS` *before* external calls, verify `req_hash`, use `BIGINT` minor units + Double-Entry Ledger, and run nightly PSP Reconciliation.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Save transaction IDs in Redis so users are not charged twice.',
      rubric: [
        'Persisted `(merchant_id, idempotency_key, req_hash, status=IN_PROGRESS)` in ACID DB before calling PSP',
        'Modeled money as `BIGINT` minor units (`cents`) in an append-only Double-Entry Ledger (`debit + credit = 0`)',
        'Included async PSP Webhooks + Nightly Settlement Reconciliation against bank files',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design a Payment System', url: 'https://www.systemdesignhandbook.com/guides/design-a-payment-system/' },
      { label: 'Stripe Blog — Designing Robust and Predictable APIs with Idempotency', url: 'https://stripe.com/blog/idempotency' },
    ],
  },

  'sd-6-global-scale': {
    extraSlides: [
      {
        title: 'Fencing Tokens Against Split-Brain & Jittered Backoff Math',
        badge: 'DDIA Ch. 8 & 9',
        body: 'In distributed systems, **clocks lie and GC pauses freeze threads** (DDIA Chapter 8)! If Worker 1 acquires a 10-second Redis lease, hits a 12-second JVM GC pause, and wakes up thinking it still owns the lock while Worker 2 already acquired it, **both write simultaneously (Split-Brain corruption!)**. The only bulletproof fix is a monotonic **Fencing Token** checked by the storage layer!',
        comparison: {
          language: 'typescript',
          badTitle: 'Synchronized Retry Storm + Unfenced Distributed Lock',
          badCode: `// BUG 1: Fixed 1000ms retry -> 50,000 clients hammer recovering server in lockstep waves!
await sleep(1000 * Math.pow(2, attempt));
// BUG 2: Lease expired during GC pause, but storage accepts stale writer anyway!
await storage.write(fileId, data);`,
          goodTitle: 'Full-Jitter Exponential Backoff + Monotonic Fencing Token Guard',
          goodCode: `// Full Jitter spreads retry load smoothly across time + Circuit Breaker cap!
const capMs = Math.min(30_000, 500 * Math.pow(2, attempt));
await sleep(Math.random() * capMs);

// Lock service issues monotonic fencingToken = 42; Storage rejects any token < maxSeen!
const { fencingToken } = await raftLockSvc.acquire(fileId);
await storage.writeIfTokenNewer(fileId, data, fencingToken);`,
          whyItMatters: 'AWS Architecture’s famous *"Exponential Backoff and Jitter"* benchmark proved **Full Jitter** (`random(0, min(cap, base * 2^attempt))`) cuts server retry load by >70% compared to unjittered exponential backoff!',
        },
        tradeoffs: {
          title: 'Multi-Region Data Topologies (PACELC in Practice)',
          headers: ['Topology', 'Normal Latency & Writes', 'Failover & Consistency Trade-Off'],
          rows: [
            ['**Single Primary + Regional Read Replicas**', 'Local reads (<20ms); cross-region writes (150ms)', 'Simple strong write consistency; async replica lag (`RPO ~1s`)'],
            ['**Geo-Partitioned Primary (Pin User→Home Region)**', 'Local reads AND local writes (<25ms)!', 'GDPR-friendly! Cross-region collaborative edits still need routing'],
            ['**Multi-Region Quorum (Spanner / CockroachDB)**', 'Linearizable global ACID (`CP / EC`)', 'Writes pay cross-region Raft quorum RTT (~50–150ms)'],
          ],
        },
        quickCheck: {
          question: 'Why is Redlock (locking across 5 Redis nodes using wall-clock TTLs) NOT safe enough for strict financial/storage mutual exclusion without Fencing Tokens?',
          options: [
            {
              id: 'gc',
              label: 'A client holding the lock can experience a GC/network pause longer than the TTL right before sending its storage write — only a monotonic Fencing Token verified by storage rejects the zombie write!',
              why: 'Martin Kleppmann’s famous distributed locking analysis! Leases alone cannot stop client pauses after the lock check; storage must check fencing tokens.',
            },
            {
              id: 'slow',
              label: 'Redis takes 500ms per lock operation',
              why: 'Redis is sub-millisecond — the vulnerability is asynchronous process pauses & clock jumps, not Redis speed!',
            },
          ],
          correctId: 'gc',
        },
        takeaway: 'Prevent zombie split-brain writes with Fencing Tokens, size Raft clusters in odd numbers (`3` or `5`), and pair Circuit Breakers with Full-Jitter Backoff.',
      },
    ],
    qaRubric: {
      weakAnswer: 'CAP theorem says pick 2 of 3; use multi-region servers for high availability.',
      rubric: [
        'Used PACELC (partition behavior + everyday latency vs. consistency trade-off)',
        'Explained Raft majority quorum (`⌊N/2⌋ + 1`) and Fencing Tokens against paused zombie leaders',
        'Combined Geo-DNS/Geo-Pinning with Circuit Breakers, Bulkheads, and Full-Jitter Exponential Backoff',
      ],
    },
    references: [
      { label: 'Martin Kleppmann — How to Do Distributed Locking (Fencing Tokens)', url: 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html' },
      { label: 'AWS Architecture Blog — Exponential Backoff And Jitter', url: 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/' },
    ],
  },

  'sd-9-ticketmaster-flash-sale': {
    extraSlides: [
      {
        title: 'Exact Atomic SQL Seat-Hold & Hotel Date-Range Reservation Queries',
        badge: 'Hello Interview Deep Dive',
        body: 'In **Design Ticketmaster** or **Design Hotel Booking**, interviewers often say: *"Write the exact SQL query that claims Seat A12 (or 3 nights at Hotel #9) so 500 concurrent requests NEVER double-book and crashed carts auto-recover without a cron lag!"*',
        comparison: {
          language: 'sql',
          badTitle: 'Double-Booking Race + Stuck Forever If Cleanup Cron Dies!',
          badCode: `-- Two buyers both read AVAILABLE -> both book Seat A12!
SELECT status FROM seats WHERE id = 'A12';
UPDATE seats SET status = 'HELD', user_id = 42 WHERE id = 'A12';`,
          goodTitle: 'Self-Expiring Atomic Seat Hold + Optimistic Finalization (Zero Cron Lag!)',
          goodCode: `-- Inline expiry check (expires_at < NOW()) reclaims expired holds IMMEDIATELY on next click!
UPDATE seats
   SET status = 'HELD',
       held_by = $2,
       expires_at = NOW() + INTERVAL '10 minutes',
       version = version + 1
 WHERE seat_id = $1
   AND (status = 'AVAILABLE' OR (status = 'HELD' AND expires_at < NOW()))
RETURNING seat_id, version;
-- If rowCount == 0 -> seat was taken milliseconds earlier; return 409 instantly!`,
          whyItMatters: 'Checking `OR (status = \'HELD\' AND expires_at < NOW())` inside the `WHERE` clause means an expired 10-minute hold becomes **immediately bookable at `10:00.001`** without waiting for a background sweeper job!',
        },
        tradeoffs: {
          title: 'High-Contention Reservation Designs Compared',
          headers: ['Mechanism', 'Throughput & Fairness', 'Failure Mode & Best Fit'],
          rows: [
            ['**SQL Atomic `HELD + expires_at`**', '5k–10k seat claims/sec per PG primary; ACID durable', 'Source of truth for Ticketmaster seat maps (cache map reads in Redis!)'],
            ['**Redis Lua `DECR` Inventory + Async Queue**', '100k+ claims/sec in RAM', 'Flash-sale *fungible* SKU count (e.g., 5,000 PS5s where exact seat ID doesn’t matter)'],
            ['**Edge Virtual Waiting Room**', 'Fair FIFO / randomized lottery token at CDN edge', 'Shapes 500k burst fans down to 3k active checkout tokens'],
          ],
        },
        quickCheck: {
          question: 'What is the architectural difference between selling **10,000 identical PS5 consoles** (Flash Sale) vs. **10,000 numbered stadium seats** (Ticketmaster)?',
          options: [
            {
              id: 'fungible',
              label: 'PS5s are fungible (atomic Redis `DECR stock` handles 100k/s easily); Stadium seats are non-fungible (`seat_id = A12`) requiring per-seat state (`AVAILABLE → HELD(TTL) → BOOKED`) & real-time seat-map cache invalidation!',
              why: 'Top-1% Staff distinction! Pointing out fungible counter decrement vs. non-fungible entity reservation shows deep modeling mastery.',
            },
            {
              id: 'same',
              label: 'There is zero difference — both just decrement a single integer counter in Redis',
              why: 'A single counter cannot stop two fans from both picking Front Row Seat `A12`!',
            },
          ],
          correctId: 'fungible',
        },
        takeaway: 'Use inline `expires_at < NOW()` atomic updates for zero-cron-lag seat expiry, and distinguish fungible SKU counters from non-fungible seat/date-range rows.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Lock the database table when a user opens the seat map until they pay.',
      rubric: [
        'Metered thundering-herd fans via Edge Virtual Waiting Room (signed short-TTL admission JWT)',
        'Used logical `HELD + expires_at` reservation (never open SQL transaction across 10-min user payment)',
        'Wrote atomic conditional `UPDATE ... WHERE status=AVAILABLE OR expires_at < NOW()` preventing double-booking',
      ],
    },
    references: [
      { label: 'System Design Handbook — Ticketmaster System Design', url: 'https://www.systemdesignhandbook.com/guides/ticketmaster-system-design/' },
      { label: 'Hello Interview — Design Ticketmaster Breakdown', url: 'https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster' },
    ],
  },

  'sd-11-uber-geospatial': {
    extraSlides: [
      {
        title: 'Geospatial Querying, H3 Ring Expansion & Atomic Driver Offer State Machine',
        badge: 'Handbook Uber Guide',
        body: 'In **Design Uber**, two failure modes sink mid-level designs: (1) querying only 1 Geohash cell (missing a driver 5 meters across the cell border!) and (2) broadcasting a ride to 5 drivers without locking — causing 2 drivers to drive to the same rider! Compare naive 2D SQL against Uber’s H3 / Redis Geo + sequential TTL offer lock:',
        comparison: {
          language: 'typescript',
          badTitle: 'Disk-Thrashing SQL Lat/Lng + Uncoordinated Multi-Driver Broadcast',
          badCode: `// 1.25M GPS writes/s melt Postgres B-Tree & 2D scan reads huge index slices!
await db.query("UPDATE drivers SET lat=$1, lng=$2 WHERE id=$3", [lat, lng, id]);
const nearby = await db.query(
  "SELECT id FROM drivers WHERE lat BETWEEN $1 AND $2 AND lng BETWEEN $3 AND $4"
);
// Sends push to all 10 drivers at once -> 3 accept simultaneously!`,
          goodTitle: 'In-Memory H3/Geohash Ring Lookup + Road-ETA Rank + 15s Driver Lock',
          goodCode: `// 1. Query center H3 hex cell + kRing(1) (7 uniform hex cells in RAM <2ms):
const cells = h3.gridDisk(h3.latLngToCell(riderLat, riderLng, 8), 1);
const candidates = await redis.sunion(cells.map(c => \`cell:\${c}\`));

// 2. Rank top candidates by real road-graph ETA (not straight-line Euclidean!):
const ranked = await routingEngine.rankByRoadEta(candidates, riderLat, riderLng);

// 3. Atomically lock #1 available driver for 15s offer window; fall through on timeout!
for (const drv of ranked) {
  if (await redis.set(\`offer_lock:\${drv.id}\`, tripId, { NX: true, EX: 15 })) {
    return notifyDriverOffer(drv.id, tripId);
  }
}`,
          whyItMatters: 'Ranking by **Road-Network Graph ETA** (OSRM / Dijkstra / Contraction Hierarchies) matters because a driver 100 meters away **on the opposite side of a river or highway divider** is actually 12 minutes away!',
        },
        tradeoffs: {
          title: 'Spatial Indexing Structures Compared',
          headers: ['Spatial Index', 'Write Speed (Moving Cars)', 'Query Uniformity & Best Use'],
          rows: [
            ['**Geohash / Redis `GEO`**', 'O(log N) in-memory ZSET update (very fast)', 'Simple; rectangular corner distortion → query center + 8 neighbors'],
            ['**Uber H3 Hexagons**', 'O(1) cell hash + O(1) Redis Set move on cell cross!', '6 equidistant neighbors! Best for Uber dispatch & surge pricing'],
            ['**QuadTree / R-Tree**', 'Tree split/merge lock overhead under 1M writes/s', 'Great for **static** POIs (restaurants, gas stations, Yelp)'],
          ],
        },
        quickCheck: {
          question: 'Why is an in-memory **QuadTree** phenomenal for **Design Yelp** (static restaurants), whereas **H3 / Geohash in Redis** is preferred for **Design Uber** (moving drivers)?',
          options: [
            {
              id: 'static-vs-moving',
              label: 'Restaurants rarely move (read-heavy static tree), whereas 5M Uber drivers move every 4s (1.25M writes/s) — O(1) cell-key updates in sharded Redis avoid tree rebalancing locks!',
              why: 'Staff-level contrast! Always point out static-POI (Yelp → QuadTree/PostGIS R-Tree) vs. high-velocity moving actors (Uber → H3/Geohash in sharded RAM).',
            },
            {
              id: 'quad-2d',
              label: 'QuadTrees only support 1D arrays and cannot store latitude/longitude',
              why: 'QuadTrees specifically partition 2D space into 4 quadrants — their drawback is high-frequency concurrent tree mutation!',
            },
          ],
          correctId: 'static-vs-moving',
        },
        takeaway: 'Static POIs (Yelp) → QuadTree/PostGIS; Moving Drivers (Uber) → Sharded RAM H3/Geohash + k-ring neighbor query + Road-Network ETA + 15s `SET NX` offer lock.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Save driver latitude and longitude in SQL and select the closest Euclidean distance.',
      rubric: [
        'Separated 1.25M/s ephemeral GPS ingestion (sharded RAM Geo/H3 + async Kafka) from ACID trip DB',
        'Solved cell-boundary misses by querying center cell + neighbor ring (`gridDisk` / 8 neighbors)',
        'Ranked by real Road-Network ETA (river/highway U-turn awareness) rather than straight-line distance',
        'Used atomic per-driver TTL lock (`SET NX EX 15`) to prevent double-dispatch',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design Uber', url: 'https://www.systemdesignhandbook.com/guides/design-uber/' },
      { label: 'Uber Engineering — H3: Uber’s Hexagonal Hierarchical Spatial Index', url: 'https://www.uber.com/blog/h3/' },
    ],
  },

  'sd-12-youtube-dropbox': {
    extraSlides: [
      {
        title: 'Content-Defined Chunking (Rabin Fingerprinting) & HLS Adaptive Manifests',
        badge: 'Dropbox & YouTube Staff Details',
        body: 'Want the **L6 Staff bonus point** in Design Dropbox? If you split a 100MB file into **fixed** 4MB offsets (`0..4MB`, `4..8MB`) and the user inserts **1 byte at byte #0**, EVERY single 4MB chunk shifts by 1 byte — changing all 25 SHA-256 hashes and re-uploading 100% of the file! **Content-Defined Chunking (CDC / Rolling Rabin Fingerprint)** splits chunk boundaries based on content patterns, so inserting bytes at the top only changes **Chunk #1** while Chunks #2..#25 keep identical SHA-256 hashes!',
        comparison: {
          language: 'typescript',
          badTitle: 'Proxy 2GB File Through Node/Java API Pod (OOMKills Pod & Restarts from 0%!)',
          badCode: `// Anti-pattern: Buffers gigabytes in API RAM & saturates internal VPC bandwidth!
app.post("/upload", upload.single("video"), async (req, res) => {
  await s3.putObject({ Bucket: "raw-videos", Body: req.file.buffer }); // OOM!
});`,
          goodTitle: 'Control/Data-Plane Split: SHA-256 Delta Check + Direct Presigned S3 Multipart',
          goodCode: `// 1. Control Plane (JSON only, <5KB): check missing chunk hashes & issue Presigned URLs!
const missing = await chunkRepo.filterMissingHashes(req.body.chunkSha256List);
const uploadUrls = await Promise.all(
  missing.map(sha => s3.getSignedUrl("putObject", { Bucket: "chunks", Key: sha, Expires: 900 }))
);
return { missingChunks: uploadUrls }; // Client PUTs 4MB chunks directly to S3 in parallel!`,
          whyItMatters: 'Your stateless API tier processes only tiny 5KB JSON manifests while S3’s multi-terabit edge ingests raw video/file chunks directly from the browser/mobile app!',
        },
        tradeoffs: {
          title: 'Media & Cloud File Sync Trade-Offs',
          headers: ['Decision', 'Option A', 'Option B (Winner at Scale)'],
          rows: [
            ['**Chunk Boundary (Dropbox)**', 'Fixed 4MB offset (1-byte insert shifts all hashes)', '**Content-Defined Chunking (Rabin)** preserves 96% dedup on inserts!'],
            ['**Video Encoding (YouTube)**', 'Eagerly encode AV1 + 4K for every upload (huge CPU waste)', '**Tiered Encoding**: fast H.264 first; AV1/4K only on popular videos!'],
            ['**Video Delivery**', 'Single progressive MP4 download', '**HLS / DASH** 4s segments on Edge CDN / ISP Open Connect'],
          ],
        },
        quickCheck: {
          question: 'Why must client-side compression (`zstd` / `gzip`) ALWAYS run BEFORE client-side encryption (`AES-256-GCM`) in Dropbox?',
          options: [
            {
              id: 'comp-first',
              label: 'Encrypted ciphertext looks like high-entropy random noise (0% compressible!) — compressing first shrinks upload bytes 2–5× before AES encrypts the compressed chunk!',
              why: 'Classic cryptography + storage fundamentals! Compress → Hash/Encrypt → Upload.',
            },
            {
              id: 'enc-first',
              label: 'Encrypt first so `gzip` can compress AES blocks 10× smaller',
              why: 'Properly encrypted AES ciphertext has maximum entropy and cannot be compressed at all!',
            },
          ],
          correctId: 'comp-first',
        },
        takeaway: 'Separate Control Plane (JSON + Presigned URLs) from Data Plane (Direct S3 4MB Chunks), use Content-Defined Chunking for delta sync, and stream video via parallel DAG → HLS/DASH CDN.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Upload the video to the backend server, convert it with FFmpeg, and save it to S3.',
      rubric: [
        'Separated Control Plane (Metadata DB) from Data Plane (Direct Presigned Multipart S3 + Edge CDN)',
        'Used 4MB Content-Defined Chunking (SHA-256 delta dedup + resumable parallel uploads)',
        'Designed Segment-Parallel Transcoding DAG + Popularity-Tiered Codec (H.264 fast → lazy AV1/4K)',
        'Delivered playback via Adaptive Bitrate HLS/DASH over multi-tier CDN',
      ],
    },
    references: [
      { label: 'System Design Handbook — Design YouTube', url: 'https://www.systemdesignhandbook.com/guides/design-youtube/' },
      { label: 'Dropbox Tech Blog — Magic Pocket & Streaming File Sync', url: 'https://dropbox.tech/infrastructure/streaming-file-synchronization' },
    ],
  },
};
