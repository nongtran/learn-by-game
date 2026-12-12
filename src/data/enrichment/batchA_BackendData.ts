import { LevelEnrichment } from './types';

export const BATCH_A_ENRICHMENT: Record<string, LevelEnrichment> = {
  /* ============================================================================
   * 1. JAVA TRACK (9 LEVELS)
   * ============================================================================ */

  'java-1-stack-heap': {
    extraSlides: [
      {
        title: 'JIT Escape Analysis, Scalar Replacement & Autoboxing Churn',
        badge: 'L5/L6 JVM Internals',
        body: 'Not every `new` statement allocates on the Heap! HotSpot C2 **Escape Analysis** (`-XX:+DoEscapeAnalysis`, enabled by default) checks whether an object reference escapes the current method or thread. If it stays local, **Scalar Replacement** (`-XX:+EliminateAllocations`) decomposes its fields directly onto CPU registers and the Stack — zero TLAB usage and zero GC pressure. Conversely, accidental **autoboxing** (`Long`, `Integer`) in hot loops defeats memory efficiency by flooding Eden TLABs.',
        comparison: {
          language: 'java',
          badTitle: 'Autoboxing Loop Floods Eden TLABs',
          badCode: `// Allocates ~10,000,000 boxed Long objects on Heap!
public Long sumOrderCents(long[] cents) {
  Long total = 0L; // Wrapper type!
  for (long c : cents) {
    total += c;    // Long.valueOf(total.longValue() + c)
  }
  return total;
}`,
          goodTitle: 'Primitive Locals + Scalar-Replaced Value Carrier',
          goodCode: `record Range(long min, long max) {}

public long spanOrderCents(long[] cents) {
  long min = Long.MAX_VALUE, max = Long.MIN_VALUE;
  for (long c : cents) {
    if (c < min) min = c;
    if (c > max) max = c;
  }
  // Non-escaping Range is scalar-replaced onto registers by C2!
  Range r = new Range(min, max);
  return r.max() - r.min();
}`,
          whyItMatters:
            'Eliminating boxed wrappers in a 50k-RPS pricing loop cuts Eden allocation rate from ~1.2 GB/s to near 0 MB/s, removing Young GC jitter completely.',
        },
        tradeoffs: {
          title: 'JVM Allocation Paths Compared',
          headers: ['Allocation Target', 'Latency & Cost', 'Reclamation Mechanism'],
          rows: [
            ['Stack / Scalar Replaced', '~0.3–1 ns (register/frame pop)', 'Instant on method return (0 GC work)'],
            ['Eden TLAB (Heap)', '~2–5 ns lock-free pointer bump', 'Young GC copies only surviving live objects'],
            ['Humongous / Direct Off-Heap', 'Microsecond CAS / OS mmap', 'Mixed/Full GC or Cleaner / explicit release'],
          ],
        },
        quickCheck: {
          question: 'When can HotSpot completely skip Heap/TLAB allocation for an object created with `new`?',
          options: [
            {
              id: 'a',
              label: 'Whenever the class is declared `final` or is a Java `record`',
              why: 'Immutability helps optimization, but if the reference is returned or stored in a static/shared field, it escapes and must live on the Heap.',
            },
            {
              id: 'b',
              label: 'When C2 Escape Analysis proves the reference never escapes the method/thread, applying Scalar Replacement',
              why: 'Correct! Non-escaping allocations are broken into primitive locals in registers/stack (`-XX:+EliminateAllocations`).',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Keep hot-path accumulators primitive and non-escaping so C2 Scalar Replacement keeps transient objects off the Heap entirely.',
      },
    ],
    nodeDetails: {
      s: {
        details: 'Each platform thread reserves `-Xss` (typically 1 MB on 64-bit Linux) in virtual memory for stack frames, local primitives, and compressed OOP references (`-XX:+UseCompressedOops` packs 64-bit pointers into 32 bits up to 32 GB heaps).',
        metric: '-Xss1m · ~1 ns frame access',
      },
      h: {
        details: 'Eden is partitioned into per-thread TLABs (~1% of Eden dynamically sized). Fast-path allocation increments a thread-private `top` pointer with zero CAS locks until the TLAB fills.',
        metric: 'TLAB bump: ~3–5 CPU instructions',
      },
      m: {
        details: 'Native off-heap memory storing `Klass` vtables, bytecode, and constant pools. Uncapped by default unless bounded via `-XX:MaxMetaspaceSize` to catch dynamic classloader leaks.',
        metric: '-XX:MaxMetaspaceSize=256m',
      },
    },
    qaRubric: {
      weakAnswer:
        'The JVM uses a fast multithreaded allocator and garbage collector so threads do not wait very long when locking the Heap for `new Object()`.',
      rubric: [
        'Names Thread-Local Allocation Buffers (TLABs) carved out of Eden space per thread.',
        'Explains lock-free bump-the-pointer allocation (`top += size`) inside the private TLAB.',
        'Clarifies that CAS/synchronization only occurs on slow-path TLAB refills or oversized (humongous) allocations.',
        'Bonus L6 signal: Mentions C2 Escape Analysis & Scalar Replacement eliminating Heap allocation altogether for non-escaping objects.',
      ],
    },
    references: [
      { label: 'Baeldung — Stack Memory and Heap Space in Java', url: 'https://www.baeldung.com/java-stack-heap' },
      { label: 'Baeldung — Thread-Local Allocation Buffers (TLAB) in JVM', url: 'https://www.baeldung.com/jvm-tlab' },
    ],
  },

  'java-2-oop-polymorphism': {
    extraSlides: [
      {
        title: 'Algebraic Data Types in Java 21: `sealed` + `record` Pattern Matching',
        badge: 'JEPs 395 · 409 · 441',
        body: 'In legacy Java, domain state machines relied on nullable fields, unchecked `instanceof` casts, or fragile Visitor boilerplate. Java 21 combines **`sealed interface`** (closed type hierarchy) with **`record`** (transparent immutable product types) and **record pattern deconstruction in `switch`** — turning illegal domain states and forgotten branches into compile-time errors.',
        comparison: {
          language: 'java',
          badTitle: 'Stringly-Typed Mutable DTO + `default` Catch-All',
          badCode: `public class ChargeResponse {
  public String status;     // "OK", "DECLINED", or typo "OKK"
  public String authCode;   // null when declined -> NPE risk!
  public Long retryAfterMs; // null when approved
}

// Adding a new status silently falls into default in prod!
switch (resp.status) {
  case "OK" -> shipOrder(resp.authCode.trim());
  default   -> log.warn("Failed");
}`,
          goodTitle: 'Exhaustive Sealed Hierarchy + Record Deconstruction',
          goodCode: `public sealed interface ChargeResult
    permits Approved, Declined, RateLimited {}
public record Approved(String authCode, long settledCents) implements ChargeResult {}
public record Declined(String reasonCode) implements ChargeResult {}
public record RateLimited(Duration retryAfter) implements ChargeResult {}

// NO default branch: compiler enforces 100% exhaustiveness!
String action = switch (result) {
  case Approved(var code, var cents) when cents > 0 -> "SHIP:" + code;
  case Approved(var code, _)                        -> "ZERO_AUTH:" + code;
  case Declined(var reason)                         -> "ABORT:" + reason;
  case RateLimited(var wait)                        -> "RETRY_IN:" + wait.toMillis();
};`,
          whyItMatters:
            'Omitting `default` on a `sealed` switch means adding `FraudReviewRequired` later breaks compilation at every call site until explicitly handled.',
        },
        tradeoffs: {
          title: 'Java 21 Domain Modeling Choices',
          headers: ['Construct', 'Best Fit', 'Key Constraint'],
          rows: [
            ['record', 'Immutable DTOs, value objects, composite Map keys', 'Implicitly final; shallow immutability on array/List fields'],
            ['sealed interface + records', 'Closed domain state machines & API results (ADTs)', 'All permitted subtypes must reside in same module/package'],
            ['Standard Class (@Entity)', 'JPA/Hibernate entities requiring lazy proxies & dirty checking', 'Must carefully maintain equals/hashCode across persistence states'],
          ],
        },
        quickCheck: {
          question: 'Why should you intentionally OMIT the `default` branch when switching over a `sealed interface`?',
          options: [
            {
              id: 'a',
              label: 'So the compiler flags every `switch` expression whenever a new permitted subtype is introduced',
              why: 'Exact Staff habit! A `default` branch swallows newly added subtypes silently at runtime instead of failing the build.',
            },
            {
              id: 'b',
              label: 'Because `default` disables JIT vtable inlining and forces reflection',
              why: 'False — `invokedynamic` type-switch bootstrap handles both cleanly; the real win is compile-time exhaustiveness.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Model closed domain outcomes with `sealed interface` + `record` and omit `default` so the compiler guards every state transition.',
      },
    ],
    nodeDetails: {
      c: {
        details: 'HotSpot profiles call sites: monomorphic/bimorphic interface calls (`invokeinterface`) are inlined directly by C2; megamorphic sites (>2 active receivers) fall back to vtable/itable dispatch.',
        metric: 'Monomorphic inline: ~0 ns overhead',
      },
      i: {
        details: 'JEP 409 `sealed` interfaces restrict inheritance at the bytecode `PermittedSubclasses` attribute level so neither external packages nor runtime bytecode tricks can invent rogue states.',
        metric: 'Compile-time closed hierarchy',
      },
      impl: {
        details: 'JEP 395 `record` generates `final` fields, canonical constructor, accessors, and `invokedynamic`-backed `equals`/`hashCode`/`toString` (`ObjectMethods.bootstrap`).',
        metric: 'Zero-boilerplate value semantics',
      },
    },
    qaRubric: {
      weakAnswer:
        'A Java `record` is just syntactic sugar like Lombok `@Data` to avoid writing getters and setters on any class, including database entities.',
      rubric: [
        'Distinguishes `record` as a shallowly immutable, implicitly `final` nominal tuple (no setters, no subclassing) vs. Lombok `@Data` mutable beans.',
        'Explains why `record` is ideal for DTOs, Map keys, and `sealed` ADTs thanks to value-based `equals()` and `hashCode()`.',
        'States clearly why `record` fails as a JPA `@Entity`: JPA specs require a non-final class, no-arg constructor, and mutable state/lazy proxies (though records work great as Spring Data DTO projections!).',
      ],
    },
    references: [
      { label: 'OpenJDK JEP 395 — Records', url: 'https://openjdk.org/jeps/395' },
      { label: 'OpenJDK JEP 441 — Pattern Matching for switch', url: 'https://openjdk.org/jeps/441' },
    ],
  },

  'java-3-collections': {
    extraSlides: [
      {
        title: 'Exact Map Pre-Sizing & `ConcurrentHashMap.computeIfAbsent` Traps',
        badge: 'L5/L6 Collections',
        body: 'Two subtle production bugs bite senior Java services: (1) Passing `new HashMap<>(10_000)` still triggers an expensive rehash at **7,500 entries** because threshold = `capacity * 0.75f` (Java 19+ fixed this with `HashMap.newHashMap(10_000)`). (2) In `ConcurrentHashMap`, check-then-act (`containsKey` + `put`) races under concurrency, whereas `computeIfAbsent` locks the single bin atomically — **but calling `computeIfAbsent` recursively on the same map inside the mapping lambda can deadlock or throw `IllegalStateException: Recursive update`**!',
        comparison: {
          language: 'java',
          badTitle: 'Under-Sized HashMap + Racy Check-Then-Put',
          badCode: `// Trap 1: capacity rounds to 16384, ok here, but new HashMap<>(100)
// rounds to 128 -> threshold 96 -> rehashes BEFORE 100 items!
Map<String, Profile> batch = new HashMap<>(100);

// Trap 2: 50 threads race on cache miss & hammer DB 50 times!
if (!cache.containsKey(userId)) {
  cache.put(userId, db.loadProfile(userId));
}`,
          goodTitle: 'Java 19+ `HashMap.newHashMap` + Atomic Bin Compute',
          goodCode: `// Allocates ceil(100 / 0.75) -> capacity 256: zero rehashes!
Map<String, Profile> batch = HashMap.newHashMap(100);

// Fast lock-free volatile read first; single-bin lock only on miss!
Profile p = cache.get(userId);
if (p == null) {
  // Never mutate OTHER keys of 'cache' inside this lambda!
  p = cache.computeIfAbsent(userId, db::loadProfile);
}`,
          whyItMatters:
            'Guard-reading `cache.get(k)` before `computeIfAbsent` avoids acquiring the per-bin `synchronized` monitor on hot-key hits in Java 8–21.',
        },
        tradeoffs: {
          title: 'Map Implementations Under Concurrency',
          headers: ['Implementation', 'Read / Write Locking', 'Null Keys & Worst-Case Lookup'],
          rows: [
            ['HashMap', 'None (corrupts / infinite loop on concurrent resize)', 'Allows 1 null key · O(log n) Red-Black Tree'],
            ['Collections.synchronizedMap', 'Single coarse mutex blocking ALL readers & writers', 'Allows 1 null key · Serialized throughput'],
            ['ConcurrentHashMap (Java 8+)', 'Lock-free volatile get · CAS empty bin · per-bin synchronized', 'Forbids null key/value · O(log n) TreeBin'],
          ],
        },
        quickCheck: {
          question: 'Why is `V v = chm.get(k); if (v == null) v = chm.computeIfAbsent(k, loader);` faster on hot keys than calling `chm.computeIfAbsent(k, loader)` directly?',
          options: [
            {
              id: 'a',
              label: '`computeIfAbsent` always clones the entire bucket linked list on every call',
              why: 'Incorrect — `ConcurrentHashMap` does not copy-on-write buckets.',
            },
            {
              id: 'b',
              label: '`get(k)` is a pure lock-free volatile read, whereas `computeIfAbsent` briefly acquires the bin head `synchronized` monitor even when the key exists',
              why: 'Spot on! On high-read hot keys (100k+ QPS on one key), avoiding the per-bin monitor acquisition on hits eliminates thread contention.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Pre-size maps with `HashMap.newHashMap(expectedSize)`, keep keys immutable (`Comparable` breaks hash ties in `TreeNode`!), and pre-check `chm.get(k)` on hot concurrent caches.',
      },
    ],
    nodeDetails: {
      k: {
        details: 'Spread hash `h ^ (h >>> 16)` mixes high bits into low bits so small power-of-two bitmasks `(n - 1) & hash` don’t collide on keys differing only in upper bits (like sequential floats or aligned addresses).',
        metric: 'h ^ (h >>> 16) · 2 CPU ops',
      },
      b: {
        details: 'Resize doubles capacity `n -> 2n`. Because `n` is a power of 2, each entry either stays at index `i` or shifts to `i + oldCap` based on a single bit `(e.hash & oldCap) == 0` without recomputing `hashCode()`!',
        metric: 'Load factor 0.75 · Bitmask split',
      },
      t: {
        details: 'At >8 nodes (and table ≥ 64), `TreeNode` forms a Red-Black Tree ordered by `hashCode` and tie-broken by `Comparable.compareTo()` if the key implements `Comparable` (deterring hash-DoS attacks); untreeifies back to a list at ≤6 nodes.',
        metric: 'Treeify > 8 · Untreeify ≤ 6',
      },
    },
    qaRubric: {
      weakAnswer:
        'When 8 keys collide in a HashMap bucket, Java always turns the linked list into a Red-Black Tree right away to make lookups O(log n).',
      rubric: [
        'States BOTH conditions required for treeification: bin length > `TREEIFY_THRESHOLD` (8) AND total table capacity >= `MIN_TREEIFY_CAPACITY` (64).',
        'Explains that below capacity 64, `resize()` doubles the bucket array instead because collisions in tiny tables are solved more cheaply by spreading entries than allocating 2x-larger `TreeNode` objects.',
        'Mentions hysteresis on removal (`UNTREEIFY_THRESHOLD = 6`) to prevent thrashing between list and tree on alternating put/remove.',
        'Bonus L6 signal: Notes that implementing `Comparable` on keys lets `TreeNode` break identical-`hashCode()` ties in $O(\\log n)$ during hash-collision DoS.',
      ],
    },
    references: [
      { label: 'Baeldung — A Guide to Java HashMap Internals', url: 'https://www.baeldung.com/java-hashmap' },
      { label: 'Baeldung — Guide to ConcurrentMap and ConcurrentHashMap', url: 'https://www.baeldung.com/java-concurrent-map' },
    ],
  },

  'java-4-streams': {
    extraSlides: [
      {
        title: 'Primitive Streams, Shared Side-Effect Races & Dedicated I/O Executors',
        badge: 'High-Performance Streams',
        body: 'Streams shine for pure in-memory transformations, but two anti-patterns cause production incidents: (1) Using boxed `Stream<Long>` / `Collectors.summingLong` instead of **`LongStream`** (`mapToLong`) forces boxing overhead, and (2) running blocking network calls or mutating external `ArrayList`s inside `.parallelStream()` causes data corruption and freezes `ForkJoinPool.commonPool()` across the entire JVM.',
        comparison: {
          language: 'java',
          badTitle: 'Blocking CommonPool + Mutating Shared Non-Thread-Safe List',
          badCode: `List<Receipt> out = new ArrayList<>(); // NOT thread-safe!
// Starves JVM-wide ForkJoinPool.commonPool() AND corrupts 'out'!
orderIds.parallelStream().forEach(id -> {
  Receipt r = paymentHttpClient.fetchReceipt(id); // 150ms I/O!
  if (r.isSettled()) out.add(r); // Race condition / ArrayIndexOOB!
});`,
          goodTitle: 'Virtual-Thread Bounded Fan-Out + Pure Stateless Pipeline',
          goodCode: `try (var ioExec = Executors.newVirtualThreadPerTaskExecutor()) {
  List<CompletableFuture<Receipt>> futures = orderIds.stream()
      .map(id -> CompletableFuture.supplyAsync(
          () -> paymentHttpClient.fetchReceipt(id), ioExec))
      .toList(); // Materialize futures eagerly so all fire in parallel!

  long settledCents = futures.stream()
      .map(CompletableFuture::join)
      .filter(Receipt::isSettled)
      .mapToLong(Receipt::amountCents) // Primitive LongStream: 0 boxing!
      .sum();
}`,
          whyItMatters:
            'Notice the two-pass `.toList()` before `.map(CompletableFuture::join)`! Putting `supplyAsync` and `join` in ONE lazy stream pipeline executes requests sequentially one-by-one because streams evaluate vertically!',
        },
        tradeoffs: {
          title: 'Java Collection & Async Processing Models',
          headers: ['Approach', 'Ideal Workload', 'Hidden Trap'],
          rows: [
            ['Sequential Stream + mapToLong', 'In-memory filtering/aggregation (<50k items)', 'Checked exceptions & multi-accumulator loops can read cleaner as for-loops'],
            ['parallelStream()', 'CPU-bound math over large splittable arrays (>100k)', 'Shares ForkJoinPool.commonPool(); high overhead on LinkedList/I/O'],
            ['CompletableFuture + Virtual Executor', 'Fan-out blocking HTTP / JDBC / RPC calls', 'Must materialize future list BEFORE calling .join() due to lazy vertical eval'],
          ],
        },
        quickCheck: {
          question: 'Why does `ids.stream().map(id -> supplyAsync(() -> fetch(id), exec)).map(CompletableFuture::join).toList()` run SEQUENTIALLY instead of concurrently?',
          options: [
            {
              id: 'a',
              label: 'Because `Stream` pipelines fuse intermediate stages vertically per element, calling `join()` on `id[0]` before `supplyAsync()` is ever invoked for `id[1]`',
              why: 'Classic senior Java catch! Collect the `List<CompletableFuture<T>>` first (`.toList()`), then stream and `.join()` in a second pass.',
            },
            {
              id: 'b',
              label: 'Because `CompletableFuture.supplyAsync` defaults to a single-threaded executor even when `exec` is passed',
              why: 'False — `exec` supports concurrency, but lazy per-element evaluation never submits task #2 until task #1 finishes `join()`.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Use primitive streams (`mapToLong`) to avoid boxing, keep lambdas side-effect-free, and materialize `CompletableFuture` lists before `join()` on dedicated executors.',
      },
    ],
    nodeDetails: {
      src: {
        details: '`ArrayList` and arrays have `SIZED | SUBSIZED` `Spliterator`s that split in O(1) at midpoints; `LinkedList` and `Stream.iterate` split poorly and degrade parallel performance.',
        metric: 'ArrayList split: O(1)',
      },
      flt: {
        details: 'Stateless intermediate stage fused into a single `Sink` chain — zero intermediate `List` is allocated between `.filter()` and `.map()`.',
        metric: '0 intermediate collections',
      },
      map: {
        details: 'Prefer `mapToInt` / `mapToLong` / `mapToDouble` on numeric hot paths to stay in unboxed `LongPipeline` registers.',
        metric: 'Saves 24B per boxed Long',
      },
      sum: {
        details: 'Java 16+ `.toList()` returns an unmodifiable list and skips extra defensive copying when `SIZED` metadata is known upstream.',
        metric: 'Unmodifiable & pre-sized',
      },
    },
    qaRubric: {
      weakAnswer:
        '`parallelStream()` creates too many threads for database queries, so you should just wrap `parallelStream()` inside a custom `ThreadPoolExecutor` instead.',
      rubric: [
        'Identifies `ForkJoinPool.commonPool()` sized to `Runtime.getRuntime().availableProcessors() - 1` shared globally across the JVM.',
        'Explains blast radius: blocking all common-pool worker threads on I/O stalls unrelated `parallelStream()` and default `CompletableFuture.supplyAsync()` calls app-wide.',
        'Notes the `ForkJoinPool` custom-pool caveat (running `parallelStream` inside `customFJP.submit(...)` is a brittle workaround) and recommends `CompletableFuture` with a bounded/Virtual Thread executor + bulkhead semaphore instead.',
      ],
    },
    references: [
      { label: 'Baeldung — When to Use a Parallel Stream in Java', url: 'https://www.baeldung.com/java-when-to-use-parallel-stream' },
      { label: 'Baeldung — The Java 8 Stream API Tutorial', url: 'https://www.baeldung.com/java-8-streams' },
    ],
  },

  'java-5-concurrency': {
    extraSlides: [
      {
        title: 'CPU Cache-Line Contention, False Sharing & `LongAdder` Striping',
        badge: 'JMM & Hardware Sympathy',
        body: 'Under the JMM, `volatile` writes emit a StoreLoad fence flushing store buffers and establishing a **happens-before** edge. For atomic updates, `AtomicLong` uses CPU `LOCK CMPXCHG` (CAS). However, when 64 threads hammer ONE `AtomicLong`, all 64 cores fight for exclusive ownership (`MESI Modified`) of the same **64-byte L1 cache line**! **`LongAdder`** eliminates this bottleneck by striping updates across `@Contended` padded `Cell[]` entries.',
        comparison: {
          language: 'java',
          badTitle: 'Broken DCL + High-Contention Single CAS Hot Spot',
          badCode: `public class RouterState {
  private static Config instance; // BUG: missing volatile!
  private final AtomicLong totalReqs = new AtomicLong();

  public static Config getConfig() {
    if (instance == null) {
      synchronized (RouterState.class) {
        // Another thread can read non-null before ctor fields flush!
        if (instance == null) instance = new Config();
      }
    }
    return instance;
  }
}`,
          goodTitle: 'Safe `volatile` Publication + Striped `LongAdder`',
          goodCode: `public class RouterState {
  // Immutable snapshot swapped atomically; volatile read = ~1ns
  private volatile Config activeConfig = Config.bootstrap();
  // Striped @Contended cells avoid 64-byte L1 cache-line ping-pong!
  private final LongAdder totalReqs = new LongAdder();

  public void onRequest() {
    totalReqs.increment();
    Config cfg = this.activeConfig; // Safe happens-before read
  }
  public void reload(Config next) { this.activeConfig = next; }
  public long snapshotCount()     { return totalReqs.sum(); }
}`,
          whyItMatters:
            'In JMH benchmarks at 32–64 threads, `LongAdder.increment()` achieves 6–12× higher throughput than `AtomicLong.incrementAndGet()` by eliminating core-to-core cache invalidation storms.',
        },
        tradeoffs: {
          title: 'Lock-Free JMM Primitives Compared',
          headers: ['Primitive', 'Guarantee', 'Best Production Use Case'],
          rows: [
            ['volatile reference / flag', 'Visibility + Ordering (happens-before), NO RMW atomicity', 'Shutdown flags, immutable config hot-swaps, DCL singleton'],
            ['AtomicLong / AtomicReference', 'Linearizable single-word CAS (exact atomic return value)', 'Sequence IDs, state-machine transitions (compareAndSet)'],
            ['LongAdder / DoubleAdder', 'Striped eventual sum across padded cells (no exact return on add)', 'High-throughput metrics, request/byte counters under contention'],
          ],
        },
        quickCheck: {
          question: 'When MUST you keep `AtomicLong` instead of switching to `LongAdder` even under high concurrency?',
          options: [
            {
              id: 'a',
              label: 'Whenever each thread needs a unique monotonically increasing sequence ID returned atomically (`incrementAndGet()`) or a strict CAS threshold check',
              why: 'Exact! `LongAdder.increment()` returns `void` and `sum()` is non-linearizable across cells — sequence generators and quota guards require single-variable CAS.',
            },
            {
              id: 'b',
              label: 'Whenever running on ARM64 processors because `LongAdder` only works on x86_64',
              why: 'False — `LongAdder` is pure standard JDK (`java.util.concurrent.atomic`) supported across all JVM architectures.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Publish immutable config snapshots via `volatile`, enforce exact state transitions via `AtomicReference` CAS, and count high-rate metrics via `LongAdder`.',
      },
    ],
    nodeDetails: {
      t1: {
        details: 'Without a happens-before edge, a thread may keep reading a hoisted register value indefinitely (JIT loop hoisting) or stale L1 cache lines.',
        metric: 'L1 cache hit: ~1 ns',
      },
      t2: {
        details: 'x86 TSO hardware is relatively strong, only reordering Store-Load, whereas ARM64 (Apple Silicon / AWS Graviton) weakly reorders Loads and Stores aggressively — exposing missing-`volatile` bugs immediately on Graviton!',
        metric: 'ARM64 exposes JMM bugs fast',
      },
      w: {
        details: '`LOCK CMPXCHG` flushes store buffers and acquires exclusive MESI cache-line state; `@jdk.internal.vm.annotation.Contended` pads cells by 128 bytes to defeat false sharing.',
        metric: '64B CPU cache line',
      },
    },
    qaRubric: {
      weakAnswer:
        'Without `volatile`, the variable is cached in CPU L1 cache so the second thread always sees `null` and creates a second Singleton instance.',
      rubric: [
        'Pinpoints the **partially constructed object** bug (seeing *non-null* uninitialized state), NOT merely seeing `null` (the `synchronized` block already prevents creating two instances!).',
        'Breaks `instance = new Singleton()` into 3 operations: allocate memory, initialize fields in constructor, publish reference.',
        'Explains that without `volatile` StoreStore/StoreLoad barriers (happens-before), JIT/CPU (especially weak-memory ARM64) can publish the non-null reference before constructor writes complete.',
        'Mentions cleaner alternatives: `enum Singleton` or Initialization-on-Demand Holder static inner class.',
      ],
    },
    references: [
      { label: 'Baeldung — Guide to the Volatile Keyword in Java', url: 'https://www.baeldung.com/java-volatile' },
      { label: 'Baeldung — An Introduction to Atomic Variables in Java', url: 'https://www.baeldung.com/java-atomic-variables' },
    ],
  },

  'java-7-jvm-gc': {
    extraSlides: [
      {
        title: 'Kubernetes Container Sizing, Off-Heap Budgets & Generational ZGC',
        badge: 'JEP 439 · Prod Tuning',
        body: 'Setting `-Xmx4g` inside a `4Gi` Kubernetes container guarantees an eventual **Linux cgroup OOMKill (`exit code 137`)**! Total JVM RSS = **Heap + Metaspace + Thread Stacks (`N × 1MB`) + DirectByteBuffers (Netty/gRPC) + CodeCache + GC metadata** (~10–15% overhead in G1/ZGC). Always leave 25–30% container headroom and select Generational ZGC when P99 latency budgets sit below 15–20ms.',
        comparison: {
          language: 'bash',
          badTitle: '100% Heap Allocation in K8s Pod -> Exit 137 OOMKill',
          badCode: `# Pod memory limit: 4Gi
# Leaves 0 MB for Netty DirectByteBuffers, 250 thread stacks,
# Metaspace, and GC remembered sets -> Linux OOMKiller (137)!
java -Xms4g -Xmx4g \\
  -jar order-gateway.jar`,
          goodTitle: 'Container-Aware Generational ZGC + NMT Diagnostics',
          goodCode: `# Pod memory limit: 4Gi -> Heap ~2.8Gi (70%), ~1.2Gi off-heap headroom
java -XX:InitialRAMPercentage=70.0 -XX:MaxRAMPercentage=70.0 \\
  -XX:+UseZGC -XX:+ZGenerational \\
  -XX:MaxMetaspaceSize=256m -XX:MaxDirectMemorySize=512m \\
  -XX:NativeMemoryTracking=summary \\
  -Xlog:gc*,safepoint:stdout:time,uptime,level,tags \\
  -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/tmp/oom.hprof \\
  -jar order-gateway.jar`,
          whyItMatters:
            'Generational ZGC (JEP 439, Java 21; default ZGC mode in Java 23+) collects short-lived young objects frequently without scanning the full Old Gen, cutting ZGC CPU & memory overhead by ~4× while holding STW pauses < 0.5ms.',
        },
        tradeoffs: {
          title: 'Modern HotSpot Garbage Collectors Compared',
          headers: ['Collector', 'Typical STW Pause', 'Throughput / Memory Trade-Off'],
          rows: [
            ['Parallel GC (-XX:+UseParallelGC)', '100ms – 2s+ (scales with live heap)', 'Highest raw batch CPU throughput · Bad for interactive APIs'],
            ['G1 GC (Default Java 9+)', '20ms – 200ms tunable goal', 'Balanced throughput/footprint · Watch Humongous (>50% region) objects'],
            ['Generational ZGC (Java 21+)', '< 1ms (O(1) wrt heap size, up to 16TB)', '~5–10% barrier CPU cost & ~15–20% heap headroom required against allocation stalls'],
          ],
        },
        quickCheck: {
          question: 'What causes an **Allocation Stall** in Generational ZGC, temporarily blocking application threads even though ZGC is concurrent?',
          options: [
            {
              id: 'a',
              label: 'Application threads allocate new objects faster than background ZGC threads can reclaim free pages because Heap headroom is too tight',
              why: 'Spot on! Concurrent GCs have no pause during normal operation, so if allocation rate outpaces concurrent reclamation in an undersized `-Xmx`, mutator threads stall waiting for free memory.',
            },
            {
              id: 'b',
              label: 'Calling `.equals()` on Strings inside the String Pool forces ZGC to stop all threads and re-color pointers',
              why: 'False — ZGC load barriers heal colored pointers concurrently in nanoseconds without stopping other threads.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Cap `-XX:MaxRAMPercentage` around `70.0` in containers, bound `MaxDirectMemorySize`, and pair Generational ZGC with Unified GC/Safepoint logging.',
      },
    ],
    nodeDetails: {
      g1: {
        details: 'Divides heap into ~2,048 regions (1MB–32MB). Objects > 50% of a region allocate directly as **Humongous** in contiguous Old regions; tune `-XX:G1HeapRegionSize` if large `byte[]` payloads churn.',
        metric: '2048 regions · ~50–150ms STW',
      },
      zgc: {
        details: 'Stores mark/remapped metadata bits inside 64-bit references (**Colored Pointers**) + JIT **Load Barriers** that self-heal relocated addresses on dereference without halting mutator threads.',
        metric: '< 0.5ms STW up to multi-TB',
      },
      nmt: {
        details: 'Run `jcmd <pid> VM.native_memory summary.diff` after setting `-XX:NativeMemoryTracking=summary` (~5% overhead) to pinpoint leaks in `Internal` (DirectByteBuffer), `Thread`, `Class`, or JNI.',
        metric: 'jcmd VM.native_memory',
      },
    },
    qaRubric: {
      weakAnswer:
        'ZGC divides memory into smaller regions than G1 and runs more GC threads during Stop-The-World pauses so pauses finish under 1 millisecond.',
      rubric: [
        'States clearly that ZGC STW pauses are `O(1)` wrt heap size (only brief thread-stack root scanning), NOT faster parallel STW compaction.',
        'Explains **concurrent relocation/compaction** powered by **Colored Pointers** (metadata bits on 64-bit oops) and **Load Barriers** (read barriers that remap/self-heal stale pointers on first read).',
        'Explains why **Generational ZGC** (JEP 439) improved upon single-generation ZGC: exploiting the Weak Generational Hypothesis reduces concurrent marking CPU and lowers heap headroom needs.',
        'Notes the primary failure mode to monitor: **Allocation Stalls** when mutator allocation rate exceeds concurrent reclamation capacity.',
      ],
    },
    references: [
      { label: 'OpenJDK JEP 439 — Generational ZGC', url: 'https://openjdk.org/jeps/439' },
      { label: 'Baeldung — Native Memory Tracking in JVM', url: 'https://www.baeldung.com/native-memory-tracking-in-jvm' },
    ],
  },

  'java-6-deadlock': {
    extraSlides: [
      {
        title: 'Bulletproof Lock Ordering with Tie-Breakers & `jcmd` Dump Forensics',
        badge: 'Concurrency Diagnostics',
        body: 'Coffman’s 4 deadlock conditions require Mutual Exclusion, Hold-and-Wait, No Preemption, and **Circular Wait**. Sorting by business ID (`accountId`) breaks Circular Wait in 99.9% of cases — and when locking arbitrary objects where `identityHashCode` could rarely collide, **Java Concurrency in Practice** adds a global tie-breaker lock! For cross-subsystem locks where ordering is impossible, use `ReentrantLock.tryLock(timeout)` with jittered release-and-retry.',
        comparison: {
          language: 'java',
          badTitle: 'Caller-Order Monitor Locking -> Circular Deadlock',
          badCode: `// Thread 1: transfer(acctA, acctB, 500) -> locks A, waits for B
// Thread 2: transfer(acctB, acctA, 200) -> locks B, waits for A
public void transfer(Account from, Account to, long cents) {
  synchronized (from) {
    synchronized (to) {
      from.debit(cents);
      to.credit(cents);
    }
  }
}`,
          goodTitle: 'Total Canonical Order + Timed `tryLock` Fallback',
          goodCode: `public void transfer(Account from, Account to, long cents) {
  if (from.id() == to.id()) return;
  Account first  = from.id() < to.id() ? from : to;
  Account second = from.id() < to.id() ? to   : from;

  first.lock().lock();
  try {
    second.lock().lock();
    try {
      from.debit(cents);
      to.credit(cents);
    } finally { second.lock().unlock(); }
  } finally { first.lock().unlock(); }
}`,
          whyItMatters:
            'Inducing a strict total order `<` over all lock acquisitions turns the lock dependency graph into a DAG — mathematically guaranteeing zero cycles.',
        },
        tradeoffs: {
          title: 'Java Explicit Locking Mechanisms Compared',
          headers: ['Mechanism', 'Deadlock Escape Hatch', 'Virtual Thread Compatibility (Java 21)'],
          rows: [
            ['synchronized monitor', 'None — blocked thread cannot be interrupted or timed out', 'Pins OS carrier thread if blocking I/O occurs inside block'],
            ['ReentrantLock', 'tryLock(timeout, unit) + lockInterruptibly()', 'Unmounts Virtual Thread cleanly on contention & blocking I/O'],
            ['StampedLock', 'tryOptimisticRead() + validate(stamp) (non-reentrant!)', 'Fast read-heavy caches; NEVER use reentrantly (self-deadlocks!)'],
          ],
        },
        quickCheck: {
          question: 'In a thread dump (`jcmd <pid> Thread.print -l`), two threads deadlocked on `ReentrantLock.lock()` appear in which thread state?',
          options: [
            {
              id: 'a',
              label: '`BLOCKED (on object monitor)`',
              why: 'Trap! `BLOCKED` ONLY applies to intrinsic `synchronized` JVM monitors.',
            },
            {
              id: 'b',
              label: '`WAITING (parking)` on `AbstractQueuedSynchronizer` — requiring `-l` to inspect locked ownable synchronizers',
              why: 'Senior production diagnostic catch! `java.util.concurrent` locks use `LockSupport.park()`, showing up as `WAITING (parking)` rather than `BLOCKED`.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Enforce a strict total lock order (`minId -> maxId`), avoid holding locks across alien callbacks/RPCs, and always pass `-l` to `jcmd Thread.print` to catch `ReentrantLock` cycles.',
      },
    ],
    nodeDetails: {
      t1: {
        details: '`jcmd <pid> Thread.print -l` prints `waiting to lock <0x0000000712a0> (a Account)` AND `locked <0x000000071290>`, building the exact Wait-For Graph cycle automatically at the bottom of the dump.',
        metric: 'jcmd <pid> Thread.print -l',
      },
      t2: {
        details: 'Beware **Thread-Pool Induced Deadlock** too: 8 tasks occupying all 8 workers of a fixed `ExecutorService` each calling `.get()` on a child task queued in the SAME pool!',
        metric: 'Never .get() inside same fixed pool',
      },
      fix: {
        details: 'If `tryLock` backs off without randomized jitter (`ThreadLocalRandom.current().nextInt(2, 20)` ms), two symmetric threads can fall into a **Livelock** acquiring/releasing in lockstep.',
        metric: 'DAG lock order = 0 cycles',
      },
    },
    qaRubric: {
      weakAnswer:
        '`BLOCKED` means a thread is blocked on disk or network socket I/O, while `WAITING` means it is waiting to acquire a lock.',
      rubric: [
        'Corrects the common misconception: threads blocked on synchronous socket/disk I/O actually report `RUNNABLE` in JVM thread dumps!',
        'Defines `BLOCKED` accurately: contending to enter or re-enter an intrinsic `synchronized` monitor lock held by another thread.',
        'Defines `WAITING` / `TIMED_WAITING`: parked voluntarily via `Object.wait()`, `Thread.join()`, or `LockSupport.park()` (which includes `ReentrantLock`, `Semaphore`, and `CountDownLatch`!).',
        'Notes that `jcmd <pid> Thread.print -l` is required to report `java.util.concurrent` ownable synchronizer deadlocks.',
      ],
    },
    references: [
      { label: 'Baeldung — Deadlock, Livelock and Starvation in Java', url: 'https://www.baeldung.com/java-deadlock-livelock' },
      { label: 'Baeldung — Capturing and Analyzing a Java Thread Dump', url: 'https://www.baeldung.com/java-thread-dump' },
    ],
  },

  'java-8-virtual-threads': {
    extraSlides: [
      {
        title: '`ThreadLocal` Memory Explosion, `Semaphore` Bulkheads & Structured Concurrency',
        badge: 'JEP 444 Production Guide',
        body: 'Migrating to Java 21 Virtual Threads (`spring.threads.virtual.enabled=true`) unlocks thread-per-request scale, but breaks three old platform-thread habits: (1) **Never pool virtual threads**, (2) **Never cache heavy objects in `ThreadLocal`** (100,000 virtual threads × 1MB cached buffer = **100GB Heap OOM!** — prefer immutable shared singletons or `ScopedValue`), and (3) **Throttle downstream DB/API calls with `Semaphore`** while replacing `synchronized` around I/O with `ReentrantLock`.',
        comparison: {
          language: 'java',
          badTitle: 'Pooled Virtual Threads + `ThreadLocal` Bloat + Pinning',
          badCode: `// ANTI-PATTERN 1: Pooling virtual threads defeats their entire design!
ExecutorService badPool = Executors.newFixedThreadPool(32, Thread.ofVirtual().factory());
// ANTI-PATTERN 2: 200k virtual threads x 64KB buffer = 12.8 GB Heap leak!
static final ThreadLocal<byte[]> BUF = ThreadLocal.withInitial(() -> new byte[65536]);

public synchronized String callErp(String payload) { // ANTI-PATTERN 3: Pins carrier!
  return erpHttpClient.post(payload);
}`,
          goodTitle: 'Unpooled Virtual Executor + `Semaphore` Bulkhead + `ReentrantLock`',
          goodCode: `private final ExecutorService vExec = Executors.newVirtualThreadPerTaskExecutor();
private final Semaphore erpBulkhead = new Semaphore(32); // Caps downstream concurrency!
private final ReentrantLock tokenLock = new ReentrantLock();

public String callErpSafely(String payload) throws InterruptedException {
  erpBulkhead.acquire(); // Unmounts virtual thread cleanly while waiting!
  try {
    return erpHttpClient.post(payload);
  } finally {
    erpBulkhead.release();
  }
}`,
          whyItMatters:
            'Little’s Law ($L = \\lambda W$): serving $\\lambda = 10,000$ req/s with $W = 200\\text{ms}$ downstream I/O requires $L = 2,000$ concurrent flights — trivial for 2,000 ~2KB Virtual Threads on 8 carriers, impossible on a 200-thread Tomcat platform pool.',
        },
        tradeoffs: {
          title: 'Java Service Concurrency Architectures',
          headers: ['Model', 'Max Concurrent I/O Flights', 'Debugging & Ecosystem Ergonomics'],
          rows: [
            ['Platform Thread Pool (Tomcat 200)', '~200–1,000 (~1MB native stack each)', 'Simple stack traces, but saturates at high downstream latency'],
            ['Reactive (Spring WebFlux / Reactor)', '100,000+ (event-loop callbacks)', 'Steep learning curve, lost stack traces, viral Mono/Flux APIs'],
            ['Virtual Threads (Java 21 JEP 444)', '100,000+ (resizable heap continuations)', 'Imperative debuggable code + JFR profiling; watch synchronized pinning'],
          ],
        },
        quickCheck: {
          question: 'Why did Java 21 require replacing `synchronized` around blocking I/O with `ReentrantLock` (and how did Java 24 JEP 491 evolve this)?',
          options: [
            {
              id: 'a',
              label: 'In Java 21, JVM object monitors tracked ownership by OS carrier thread rather than Virtual Thread continuation, pinning the carrier during I/O (later resolved for monitors in Java 24 JEP 491, though native/JNI frames still pin)',
              why: 'Staff-level depth! Knowing BOTH the Java 21 pinning root cause (`ReentrantLock` fix + `-Djdk.tracePinnedThreads`) AND JEP 491 shows complete command of modern OpenJDK.',
            },
            {
              id: 'b',
              label: 'Because `synchronized` throws `UnsupportedOperationException` whenever invoked from a Virtual Thread',
              why: 'False — `synchronized` works functionally on Virtual Threads (and fast in-memory `synchronized` without I/O never caused problems).',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Spawn a fresh Virtual Thread per task, shed heavy `ThreadLocal` caches, guard downstream bottlenecks with `Semaphore`, and audit pinning via JFR `jdk.VirtualThreadPinned`.',
      },
    ],
    nodeDetails: {
      vt: {
        details: 'Backed by a `Continuation` object whose stack chunks grow and shrink dynamically on the Heap (~few hundred bytes to a few KB instead of a fixed 1MB OS `mmap` stack).',
        metric: '~1–2 KB Heap continuation',
      },
      ct: {
        details: 'Work-stealing `ForkJoinPool` sized by default to `availableProcessors()` (`-Djdk.virtualThreadScheduler.parallelism`). Non-preemptive: a tight infinite CPU loop without I/O will monopolize a carrier!',
        metric: 'Default carriers = CPU cores',
      },
      pin: {
        details: 'Monitor in prod with zero-overhead Java Flight Recorder event `jdk.VirtualThreadPinned` (threshold 20ms) rather than `-Djdk.tracePinnedThreads=full` which can deadlock logging locks under heavy load.',
        metric: 'JFR jdk.VirtualThreadPinned',
      },
    },
    qaRubric: {
      weakAnswer:
        'Virtual Threads run faster on the CPU than platform threads, so enabling them speeds up JSON parsing, encryption, and database throughput automatically.',
      rubric: [
        'Applies Little’s Law ($L = \\lambda W$): Virtual Threads raise **concurrency capacity ($L$)** during blocking I/O waits ($W$), NOT single-request CPU speed.',
        'States explicitly that CPU-bound tasks (hashing, video encoding, tight loops) gain zero speedup and can starve carrier threads.',
        'Identifies the 3 production hazards: `synchronized` / JNI carrier pinning (Java 21), `ThreadLocal` memory multiplication across 100k threads, and overwhelming finite downstream DB connection pools without a `Semaphore`/HikariCP limit.',
      ],
    },
    references: [
      { label: 'OpenJDK JEP 444 — Virtual Threads (Java 21)', url: 'https://openjdk.org/jeps/444' },
      { label: 'Baeldung — Virtual Threads in Java 21', url: 'https://www.baeldung.com/java-virtual-thread-vs-thread' },
    ],
  },

  'java-9-spring-transactional': {
    extraSlides: [
      {
        title: 'HikariCP Starvation: Remote RPCs Inside `@Transactional` & `open-in-view`',
        badge: 'Spring Boot Production #1',
        body: 'Beyond self-invocation (`this.method()`) and checked-exception commits, the #1 Spring Boot outage pattern is placing `@Transactional` on a coarse orchestration method that calls external HTTP APIs or Kafka! With a default **HikariCP pool of 10–20 connections**, holding a DB connection across an 800ms Stripe HTTP call caps your entire microservice at **25 RPS** before throwing `SQLTransientConnectionException: Connection is not available`! Pair **`TransactionTemplate`** (scoping DB locks to milliseconds) with `spring.jpa.open-in-view=false`.',
        comparison: {
          language: 'java',
          badTitle: '800ms External HTTP Call Inside `@Transactional`',
          badCode: `@Transactional // Borrows HikariCP connection BEFORE Stripe HTTP call!
public OrderReceipt checkout(CheckoutCmd cmd) throws IOException {
  Order order = orderRepo.save(Order.pending(cmd));
  // Holds DB connection & row locks idle for 800ms over network!
  StripeCharge c = stripeClient.charge(cmd); // Throws IOException -> COMMITS!
  order.markPaid(c.id());
  return OrderReceipt.from(order);
}`,
          goodTitle: 'Fine-Grained `TransactionTemplate` + Out-of-Tx Remote I/O',
          goodCode: `// spring.jpa.open-in-view=false in application.yml!
public OrderReceipt checkout(CheckoutCmd cmd) {
  // Step 1: 3ms Tx #1 commits PENDING intent & releases DB connection!
  Order order = txTemplate.execute(st -> orderRepo.save(Order.pending(cmd)));

  // Step 2: 800ms external HTTP runs with ZERO DB connection held!
  StripeCharge charge = stripeClient.chargeWithIdempotency(order.id(), cmd);

  // Step 3: 4ms Tx #2 finalizes status + Outbox event atomically!
  return txTemplate.execute(st -> {
    Order managed = orderRepo.findByIdForUpdate(order.id()).orElseThrow();
    managed.markPaid(charge.id());
    outboxRepo.save(OutboxEvent.orderPaid(managed));
    return OrderReceipt.from(managed);
  });
}`,
          whyItMatters:
            'Cutting DB connection hold time from 805ms to 7ms raises theoretical throughput on a 20-connection HikariCP pool from ~25 RPS to ~2,800 RPS (a 110× capacity increase on the exact same database!).',
        },
        tradeoffs: {
          title: 'Spring Transaction Scoping Strategies',
          headers: ['Strategy', 'Proxy / Connection Behavior', 'Production Risk'],
          rows: [
            ['@Transactional (Declarative)', 'AOP proxy opens tx for entire method body', 'Self-invocation bypass, checked-exception commit, holding conn over HTTP'],
            ['Propagation.REQUIRES_NEW', 'Suspends outer tx & acquires a 2nd HikariCP connection', 'Self-deadlocks HikariCP pool if N threads hold 1 conn and all wait for a 2nd!'],
            ['TransactionTemplate', 'Explicit lambda scopes DB connection to exact SQL statements', 'Slightly more explicit code, zero proxy traps, crystal-clear lock boundaries'],
          ],
        },
        quickCheck: {
          question: 'Why does Spring Boot warn about `spring.jpa.open-in-view` (enabled by default!) in high-throughput production APIs?',
          options: [
            {
              id: 'a',
              label: 'It keeps the Hibernate `Session` and JDBC connection leased through controller JSON serialization and view rendering, silently masking N+1 lazy queries and prolonging HikariCP hold times',
              why: 'Textbook Senior Spring diagnosis! Disable `open-in-view=false` and fetch explicit DTO projections or `JOIN FETCH` inside tight transaction boundaries.',
            },
            {
              id: 'b',
              label: 'It exposes raw SQL table schemas publicly on `/actuator/views` without authentication',
              why: 'False — Open Session In View (`OpenEntityManagerInViewInterceptor`) is strictly a JPA persistence-context lifecycle interceptor.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Disable `spring.jpa.open-in-view`, never perform remote HTTP/RPC inside `@Transactional`, and reach for `TransactionTemplate` when interleaving I/O with DB state transitions.',
      },
    ],
    nodeDetails: {
      ext: {
        details: 'Spring Boot defaults to CGLIB subclass proxies (`proxyTargetClass = true`), intercepting `public` / package-private non-`final` calls entering from outside the bean reference.',
        metric: 'TransactionInterceptor around-advice',
      },
      self: {
        details: 'Same-class `this.foo()` compiles to a direct `invokevirtual` on the raw target instance, skipping `@Transactional`, `@Async`, `@Cacheable`, and `@Retryable` interceptors alike!',
        metric: '0 interceptors invoked on this.*',
      },
      fix: {
        details: 'Also pair `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)` (or Transactional Outbox) so Kafka/email side effects fire only AFTER the SQL `COMMIT` succeeds.',
        metric: 'Hold HikariCP conn < 10ms',
      },
    },
    qaRubric: {
      weakAnswer:
        'Spring uses reflection to scan `@Transactional`, and Java reflection is blocked from reading `private` methods by the JVM security manager.',
      rubric: [
        'Explains Spring’s **runtime AOP proxy mechanism** (CGLIB dynamic subclassing or JDK interface proxy wrapping the target bean).',
        'Points out that Java subclasses cannot override `private` or `final` methods (nor `static` methods), so CGLIB cannot weave `TransactionInterceptor` around them.',
        'Connects to the **self-invocation trap** (`this.method()` bypasses the outer proxy wrapper even when the target method IS `public`).',
        'Bonus L6 signal: Contrasts runtime Spring AOP proxies with compile-time/load-time AspectJ bytecode weaving, or recommends `TransactionTemplate` / separate injected collaborator beans.',
      ],
    },
    references: [
      { label: 'Baeldung — Transactions with Spring and JPA', url: 'https://www.baeldung.com/transaction-configuration-with-jpa-and-spring' },
      { label: 'Baeldung — Transaction Propagation and Isolation in Spring @Transactional', url: 'https://www.baeldung.com/spring-transactional-propagation-isolation' },
    ],
  },
};
