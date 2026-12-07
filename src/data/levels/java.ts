import { Level } from '@/types/curriculum';

export const JAVA_LEVELS: Level[] = [
  /* ===================== BASIC (1-3) ===================== */
  {
    id: 'java-1-stack-heap',
    trackId: 'java',
    tier: 'basic',
    order: 1,
    title: 'JVM Memory: Stack, Heap, TLAB & Metaspace',
    subtitle: 'See where primitives, references, String Pool, and objects actually live in the JVM',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'Stack, Heap, TLAB & Metaspace',
        badge: 'JVM Memory Layout',
        body: 'Every Java thread owns a private **Stack** for method frames, local primitives (`int`, `boolean`), and object references. All actual Objects and Arrays live on the shared **Heap** (Young Gen Eden/Survivor + Old Gen). To avoid thread contention during `new`, each thread gets a private **TLAB (Thread-Local Allocation Buffer)** inside Eden for lock-free bump-the-pointer allocation! Class metadata lives outside the Heap in native **Metaspace**.',
        diagram: {
          nodes: [
            { id: 's', label: 'Thread Stack', sub: 'int x = 5; ref u -> #A1', tone: 'emerald' },
            { id: 'h', label: 'Heap (Eden TLAB / Old)', sub: '#A1: User{"Ada"} + String Pool', tone: 'amber' },
            { id: 'm', label: 'Metaspace (Native)', sub: 'Loaded .class metadata', tone: 'violet' },
          ],
          flow: 'Stack holds fast local frames & pointers → Heap holds objects (via lock-free TLAB) → Metaspace holds class definitions',
        },
        analogy:
          'Stack is your desk scratchpad (private, cleared when a method returns). TLAB is your personal tray in the shared Heap warehouse so threads don’t fight over a single lock just to drop off a box.',
        pitfall:
          'Comparing two Strings with `==` checks Stack reference equality, NOT character equality! String literals (`"ADMIN"`) share the Heap String Pool, while `new String("ADMIN")` forces a brand-new Heap object.',
        takeaway: 'Primitives & references live on Stack; Objects allocate lock-free in Eden TLAB on Heap; class metadata lives in native Metaspace.',
      },
      {
        title: 'Step-by-Step Allocation & GC Eligibility',
        badge: 'Memory Trace',
        body: 'When a method runs, the JVM pushes a Stack Frame. Creating an object allocates memory in the thread’s TLAB and stores its reference on the Stack. When the reference is overwritten or the method pops, unreachable Heap objects become eligible for Garbage Collection.',
        code: {
          language: 'java',
          caption: 'Tracing Stack vs. Heap & String Pool',
          snippet: `void greet() {
  int count = 3;                 // Stack primitive
  String a = "ADMIN";            // Heap String Pool
  String b = new String("ADMIN");// Separate Heap object (a == b is FALSE!)
  User u = new User("Linus");    // Eden TLAB on Heap | Stack: u -> ref
  u = null;                      // Heap object now unreachable -> GC eligible
}`,
        },
        takeaway: 'Once zero GC roots (Stack frames, static fields, active threads) reach a Heap object, GC can reclaim it.',
      },
    ],
    interviewQA: [
      {
        question: 'How does the JVM make `new Object()` fast across 100 concurrent threads without locking the entire Heap?',
        answer:
          'Each thread is assigned a small Thread-Local Allocation Buffer (TLAB) inside Eden space. Allocations are just a lock-free pointer bump inside the thread’s own TLAB; synchronization only happens when requesting a new TLAB.',
        interviewerFollowUp: 'What if an object is too large to fit in a TLAB? It allocates directly in Eden (or as a humongous object in G1 Old Gen).',
      },
      {
        question: 'What is the difference between StackOverflowError and OutOfMemoryError?',
        answer:
          'StackOverflowError happens when a thread’s call stack exceeds `-Xss` (usually unbounded recursion). OutOfMemoryError occurs when the Heap (`Java heap space`), Metaspace, or native off-heap memory cannot satisfy a new allocation even after GC.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Java',
      prompt:
        'Assemble the Java statements in the exact order that allocates a primitive on the Stack, creates a User on the Heap, prints its name, and makes it eligible for Garbage Collection.',
      blocks: [
        { id: 'b2', code: 'User dev = new User("Maya");', comment: 'Allocate object in Eden TLAB on Heap' },
        { id: 'b4', code: 'dev = null;', comment: 'Drop reference so GC can reclaim Heap object' },
        { id: 'b1', code: 'int retries = 3;', comment: 'Store primitive directly on Stack' },
        { id: 'b3', code: 'System.out.println(dev.getName());', comment: 'Follow Stack ref to Heap object' },
      ],
      correctOrder: ['b1', 'b2', 'b3', 'b4'],
      memoryTrace: [
        { step: '1. int retries = 3', stack: ['retries = 3'], heap: ['(empty)'] },
        { step: '2. new User("Maya")', stack: ['retries = 3', 'dev -> #0x4F'], heap: ['#0x4F: User("Maya") [TLAB]'] },
        { step: '3. dev = null', stack: ['retries = 3', 'dev = null'], heap: ['#0x4F: unreachable (GC ready)'] },
      ],
    },
    hints: [
      'Start by declaring the local primitive on the Stack.',
      'You must instantiate `dev` before calling `dev.getName()`, and set `dev = null` last.',
    ],
    ahaCard: {
      headline: 'Stack = Private Frames · Heap = Shared Objects (TLAB) · Metaspace = Class Metadata',
      mentalModel: 'GC starts from Stack/static GC Roots; anything unreachable on the Heap gets reclaimed.',
      whenToUse: 'Debugging NullPointerException, StackOverflowError, OutOfMemoryError, or == vs .equals().',
    },
  },
  {
    id: 'java-2-oop-polymorphism',
    trackId: 'java',
    tier: 'basic',
    order: 2,
    title: 'OOP, Polymorphism, Records & Sealed Classes',
    subtitle: 'Master dynamic dispatch, null-safe equality, and modern Java 17–21 domain modeling',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'Dynamic Dispatch & Modern Java Domain Types',
        badge: 'Java 17–21 OOP',
        body: 'Polymorphism uses **dynamic dispatch** (vtable lookup at runtime) so one `PaymentProcessor` interface calls `StripePayment` or `PayPalPayment` without `if/else` chains. In modern Java (17+), pair interfaces with **`record`** (immutable value classes with auto-generated `equals`/`hashCode`) and **`sealed interface`** (exhaustive `switch` pattern matching!).',
        diagram: {
          nodes: [
            { id: 'c', label: 'CheckoutService', sub: 'Depends on interface', tone: 'blue' },
            { id: 'i', label: 'sealed interface Payment', sub: 'permits Card, Wallet', tone: 'violet' },
            { id: 'impl', label: 'record Card(...) / Wallet(...)', sub: 'Immutable + auto equals/hashCode', tone: 'emerald' },
          ],
          flow: 'Sealed interfaces + Records give compile-time exhaustiveness with zero boilerplate!',
        },
        analogy: 'A wall power socket is an interface: you plug in any appliance without rewiring the wall.',
        pitfall: 'Checking `inputRole == "ADMIN"` fails if `inputRole` came from JSON/DB or `new String()`! Always put the constant first: `"ADMIN".equals(inputRole)`.',
        takeaway: 'Depend on interfaces for behavior, use `record` for immutable DTOs, and always use `.equals()` for value equality.',
      },
    ],
    interviewQA: [
      {
        question: 'When should you use a Java `record` vs. a regular class or JPA `@Entity`?',
        answer:
          'Use `record` for immutable data carriers (DTOs, API responses, value objects, Map keys) because fields are `final` and `equals()`/`hashCode()`/`toString()` are auto-generated. Do NOT use `record` for JPA `@Entity` classes because Hibernate requires a no-arg constructor and mutable proxyable fields.',
      },
      {
        question: 'What is the difference between method overloading and method overriding?',
        answer:
          'Overloading (same name, different parameter list) is resolved at compile time (static binding). Overriding (subclass redefines parent/interface method) is resolved at runtime via dynamic dispatch based on the actual Heap object type.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Java',
      prompt:
        'This String comparison bug causes login to fail even when the user sends `"ADMIN"`! Find the buggy line and fix it null-safely.',
      lines: [
        { num: 1, code: 'public boolean checkRole(String inputRole) {' },
        { num: 2, code: '  String expected = new String("ADMIN");' },
        { num: 3, code: '  if (inputRole == expected) {' },
        { num: 4, code: '    return true;' },
        { num: 5, code: '  }' },
        { num: 6, code: '  return false;' },
        { num: 7, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'f1',
          code: 'if (expected.equals(inputRole)) {',
          explanation: 'Correct! Calling .equals() on the non-null constant compares characters AND avoids NullPointerException if inputRole is null.',
        },
        {
          id: 'f2',
          code: 'if (inputRole.length() == expected.length()) {',
          explanation: 'Length equality would accept "GUEST" as equal to "ADMIN"!',
        },
        {
          id: 'f3',
          code: 'if (inputRole != expected) {',
          explanation: 'That still compares object references and inverts the logic.',
        },
      ],
      correctFixId: 'f1',
    },
    hints: [
      'Look at how two String objects are compared on line 3.',
      '`expected.equals(inputRole)` is null-safe even if `inputRole` is null.',
    ],
    ahaCard: {
      headline: '== Compares Heap Addresses · .equals() Compares Values',
      mentalModel: 'Put the known non-null constant first (`"ADMIN".equals(input)`) to compare values without NPE risk.',
      whenToUse: 'Every String, Integer (>127), BigDecimal, or custom value comparison in Java.',
    },
  },
  {
    id: 'java-3-collections',
    trackId: 'java',
    tier: 'basic',
    order: 3,
    title: 'HashMap & ConcurrentHashMap Internals (Java 8+)',
    subtitle: 'Bucket hashing, Red-Black Treeification, mutable key leaks, and CAS bin locking',
    estimatedMinutes: 6,
    xpReward: 150,
    lesson: [
      {
        title: 'Inside `HashMap.put()` & Treeification',
        badge: 'Most-Asked Java Q',
        body: 'In Java 8+, `HashMap` computes `hash = h ^ (h >>> 16)` (perturbation) and maps to a bucket via bitwise **`(n - 1) & hash`** (capacity `n` is always a power of 2, default 16, load factor 0.75). Colliding keys form a linked list — and when a bucket exceeds **`TREEIFY_THRESHOLD = 8`** (and table capacity ≥ **`MIN_TREEIFY_CAPACITY = 64`**), Java converts it into a **Red-Black Tree**, improving worst-case lookup from $O(n)$ to $O(\log n)$!',
        diagram: {
          nodes: [
            { id: 'k', label: 'Key hashCode()', sub: 'Perturbed & (n-1)', tone: 'blue' },
            { id: 'b', label: 'Bucket Array [0..n-1]', sub: 'O(1) direct jump', tone: 'emerald' },
            { id: 't', label: 'List → Red-Black Tree', sub: 'If >8 collisions & cap ≥ 64', tone: 'amber' },
          ],
          flow: 'Always override equals() AND hashCode() together — and NEVER mutate a key after inserting it!',
        },
        pitfall:
          'Mutating a key’s field after `map.put(key, val)` changes its `hashCode()`, causing `map.get(key)` to look in the wrong bucket and return `null` while the orphaned entry leaks memory forever!',
        takeaway: 'Use immutable keys (`String`, `record`, `UUID`), override both `equals()` & `hashCode()`, and know the 8 / 64 treeification rule.',
      },
      {
        title: 'ConcurrentHashMap: Java 7 vs. Java 8+',
        badge: 'Senior Concurrency',
        body: 'Java 7 `ConcurrentHashMap` split the table into 16 `Segment` locks (each extending `ReentrantLock`). **Java 8+ removed Segments completely**! It now uses lock-free **CAS** when inserting into an empty bucket, and locks **only the single head node of that specific bucket** with `synchronized(firstNode)` on collisions — giving far higher concurrency and lower memory overhead, while `get()` remains completely lock-free via `volatile` reads.',
        takeaway: 'Java 8+ ConcurrentHashMap = lock-free `get()`, CAS for empty bins, and fine-grained per-bin `synchronized` on collisions.',
      },
    ],
    interviewQA: [
      {
        question: 'Why does HashMap resize when capacity is < 64 instead of treeifying immediately at 8 collisions?',
        answer:
          'If the table is small (< 64 buckets), collisions are usually just table crowding. Doubling the capacity redistributes entries across twice as many buckets cleanly without the memory overhead of Red-Black Tree nodes.',
      },
      {
        question: 'Why did Java 8 ConcurrentHashMap switch from Segment ReentrantLock to per-bin `synchronized`?',
        answer:
          'Two reasons: (1) Eliminating Segment objects drastically reduces memory overhead, and (2) JVM optimizations to `synchronized` (lightweight locking, lock coarsening) made per-bin `synchronized` fast while allowing concurrency to scale with the number of buckets instead of a fixed 16 segments.',
        interviewerFollowUp: 'Can ConcurrentHashMap store `null` keys or `null` values? No — `get(k) == null` would be ambiguous between "key missing" and "value is null" under concurrency.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Answer 3 senior-interview scenarios on HashMap internals, mutable keys, and ConcurrentHashMap.',
      complexityBadge: 'O(1) avg · O(log n) worst',
      steps: [
        {
          visualTitle: 'Choosing the Blocklist Structure (50,000 IDs, 100,000 checks)',
          items: [
            { label: 'ArrayList', value: 'O(n)', state: 'highlight' },
            { label: 'HashSet', value: 'O(1)', state: 'active' },
            { label: 'TreeSet', value: 'O(log n)', state: 'default' },
          ],
          question: 'Which Collection gives the fastest `.contains(userId)` check when order does not matter?',
          options: [
            { id: 'hashset', label: 'HashSet<String>', detail: 'Backed by HashMap — O(1) average lookup via hashCode()' },
            { id: 'arraylist', label: 'ArrayList<String>', detail: 'Linear O(n) scan over 50,000 elements per call' },
          ],
          correctOptionId: 'hashset',
          explanation: 'HashSet hashes the key to jump straight to its bucket in O(1), turning 5 billion comparisons into 100,000!',
        },
        {
          visualTitle: 'HashMap Bucket Collision Storm (10 colliding keys, table capacity = 64)',
          items: [
            { label: 'Collisions', value: '10 (> 8)', state: 'highlight' },
            { label: 'Capacity', value: '64 (≥ 64)', state: 'active' },
            { label: 'Bucket Type', value: '???', state: 'default' },
          ],
          question: 'What does Java 8+ HashMap convert this bucket into to prevent O(n) degradation?',
          options: [
            { id: 'rbt', label: 'Red-Black Tree (O(log n) lookup)', detail: 'Triggered when bin count > 8 AND capacity ≥ 64' },
            { id: 'arr', label: 'Synchronized Vector', detail: 'HashMap never converts bins into Vectors' },
          ],
          correctOptionId: 'rbt',
          explanation: 'Exact! Treeification protects HashMap against hash-flooding DoS attacks by guaranteeing O(log n) worst-case lookups.',
        },
        {
          visualTitle: 'Mutable Key Bug: `map.put(user, session); user.setEmail("new@x.io");`',
          items: [
            { label: 'Old Hash', value: 'Bucket 4', state: 'found' },
            { label: 'New Hash', value: 'Bucket 11', state: 'highlight' },
            { label: 'map.get(user)', value: 'null!', state: 'eliminated' },
          ],
          question: 'Why does `map.get(user)` now return `null` even though `user` is still inside the map?',
          options: [
            { id: 'mut', label: 'Mutating a hashCode-affecting field moved its lookup to Bucket 11 while the entry is stranded in Bucket 4', detail: 'Orphaned entry + memory leak!' },
            { id: 'gc', label: 'Garbage Collector evicted the key automatically', detail: 'Strong references in HashMap are never GC’d automatically' },
          ],
          correctOptionId: 'mut',
          explanation: 'Spot on! Always make Map keys immutable (String, UUID, or Java `record`).',
        },
      ],
    },
    hints: [
      'Java 8+ HashMap treeifies a bucket when collisions > 8 AND capacity ≥ 64.',
      'Never mutate fields used in `hashCode()` after inserting a key into a HashMap.',
    ],
    ahaCard: {
      headline: 'HashMap = Perturbed Hash + (n-1)&hash + Red-Black Tree (>8, cap≥64)',
      mentalModel: 'Always use immutable keys; in concurrent code, Java 8+ ConcurrentHashMap locks only the single colliding bin.',
      whenToUse: 'Fast O(1) lookups, caches, frequency maps, and high-concurrency in-memory registries.',
    },
  },

  /* ===================== INTERMEDIATE (4-6) ===================== */
  {
    id: 'java-4-streams',
    trackId: 'java',
    tier: 'intermediate',
    order: 4,
    title: 'Java Streams, Lazy Pipelines & Parallel Pitfalls',
    subtitle: 'Chain filter/map cleanly and avoid starving the shared ForkJoinPool',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Lazy Vertical Execution & Short-Circuiting',
        badge: 'Functional Java',
        body: 'Stream pipelines are **lazy** and execute **vertically** (element-by-element): intermediate ops (`.filter()`, `.map()`) do zero work until a terminal op (`.toList()`, `.findFirst()`, `.count()`) triggers execution. Short-circuiting ops like `.findFirst()` stop immediately upon the first match without scanning the rest of the collection!',
        diagram: {
          nodes: [
            { id: 'src', label: 'orders.stream()', sub: 'Source', tone: 'blue' },
            { id: 'flt', label: '.filter(PAID)', sub: 'Filter early!', tone: 'amber' },
            { id: 'map', label: '.map(Order::email)', sub: 'Only surviving items', tone: 'amber' },
            { id: 'sum', label: '.toList()', sub: 'Terminal trigger', tone: 'emerald' },
          ],
          flow: 'Filter before Map → less CPU & fewer temporary objects!',
        },
        pitfall:
          'NEVER run blocking HTTP or DB calls inside `.parallelStream()`! All parallel streams share the global `ForkJoinPool.commonPool()` (sized to CPU cores - 1) — blocking I/O starves the entire JVM!',
        takeaway: 'Filter early, never reuse a consumed Stream, and avoid blocking I/O inside `parallelStream()`.',
      },
    ],
    interviewQA: [
      {
        question: 'Why is `parallelStream()` dangerous for database or REST API calls?',
        answer:
          'By default, `parallelStream()` runs on the JVM-wide `ForkJoinPool.commonPool()`, which only has `(CPU cores - 1)` threads. Blocking those threads on network I/O starves unrelated parallel streams and `CompletableFuture` tasks across the whole application.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Java',
      prompt:
        'Build an optimal Stream pipeline that takes `orders`, keeps only PAID orders, extracts uppercase customer emails, deduplicates them, and collects into a List.',
      blocks: [
        { id: 's3', code: '.map(o -> o.getEmail().toUpperCase())', comment: 'Transform only surviving paid orders' },
        { id: 's5', code: '.toList();', comment: 'Terminal operation triggers pipeline' },
        { id: 's1', code: 'orders.stream()', comment: 'Open stream from source collection' },
        { id: 's4', code: '.distinct()', comment: 'Deduplicate emails' },
        { id: 's2', code: '.filter(o -> o.isPaid())', comment: 'Filter early to save CPU work' },
      ],
      correctOrder: ['s1', 's2', 's3', 's4', 's5'],
    },
    hints: [
      'Always start with the stream source and end with the terminal `.toList()`.',
      'Filter BEFORE mapping so unpaid orders are never transformed.',
    ],
    ahaCard: {
      headline: 'Filter Early · Map Late · Never Block `parallelStream()`',
      mentalModel: 'Streams are lazy water pipes: nothing flows until you open the terminal faucet.',
      whenToUse: 'Declarative, side-effect-free collection transformations.',
    },
  },
  {
    id: 'java-5-concurrency',
    trackId: 'java',
    tier: 'intermediate',
    order: 5,
    title: 'Java Memory Model (JMM), `volatile` & Atomics',
    subtitle: 'CPU cache visibility, happens-before, Double-Checked Locking, and lock-free CAS',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'JMM, `volatile` & Happens-Before Rules',
        badge: 'Senior Java Core',
        body: 'Modern CPUs cache variables in per-core L1/L2 caches and reorder instructions for speed. The **Java Memory Model (JMM)** defines **happens-before** rules guaranteeing when Thread A’s writes become visible to Thread B:\n• **`volatile`** inserts memory barriers guaranteeing **visibility** and **ordering** (prevents instruction reordering) — critical for **Double-Checked Locking** (`private static volatile Singleton instance;`), because without `volatile`, Thread B can read a partially constructed object!\n• However, `volatile` does **NOT** make compound read-modify-write ops like `count++` atomic!',
        diagram: {
          nodes: [
            { id: 't1', label: 'Thread A reads 10', sub: 'Computes 11', tone: 'blue' },
            { id: 't2', label: 'Thread B reads 10', sub: 'Computes 11', tone: 'rose' },
            { id: 'w', label: 'Both write 11!', sub: 'Lost update — use AtomicInteger (CAS)', tone: 'amber' },
          ],
          flow: 'Visibility + Ordering = volatile · Atomic Counter = AtomicInteger / LongAdder (CAS)',
        },
        pitfall:
          'Under extreme contention (e.g., 64+ threads incrementing one metrics counter), `AtomicInteger` suffers CAS retry spin — use **`LongAdder`** (striped cells) for 5–10× higher throughput!',
        takeaway: '`volatile` guarantees visibility & ordering (not atomicity). Use `AtomicInteger`/`LongAdder` for lock-free counters.',
      },
    ],
    interviewQA: [
      {
        question: 'Why is Double-Checked Locking (DCL) broken in Java without `volatile`?',
        answer:
          '`instance = new Singleton()` is 3 steps: (1) allocate memory, (2) run constructor, (3) assign reference. Without `volatile`, the JIT/CPU can reorder steps 2 and 3 — allowing another thread to see a non-null `instance` whose constructor hasn’t finished yet!',
        interviewerFollowUp: 'What is an even cleaner lazy singleton in Java? The Initialization-on-Demand Holder idiom (static inner class), guaranteed thread-safe by JVM class-loading!',
      },
      {
        question: 'When should you prefer `LongAdder` over `AtomicLong`?',
        answer:
          'When many threads frequently increment a counter (like request metrics) and reads (`sum()`) are less frequent. `LongAdder` spreads updates across striped cells to avoid CPU cache-line bouncing.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Java',
      prompt:
        'Under 100 concurrent threads, this request counter loses ~15% of increments even though `volatile` is used. Spot the broken line and fix it with lock-free thread safety.',
      lines: [
        { num: 1, code: 'public class MetricsCounter {' },
        { num: 2, code: '  private volatile int requests = 0;' },
        { num: 3, code: '  public void recordHit() {' },
        { num: 4, code: '    requests++;' },
        { num: 5, code: '  }' },
        { num: 6, code: '}' },
      ],
      bugLineNum: 4,
      fixes: [
        {
          id: 'atomic',
          code: 'Use AtomicInteger requests = new AtomicInteger(0); and requests.incrementAndGet();',
          explanation: 'Spot on! AtomicInteger uses hardware Compare-And-Swap (CAS) so increments are atomic, visible, and lock-free.',
        },
        {
          id: 'sleep',
          code: 'Thread.sleep(1); requests++;',
          explanation: 'Sleeping does not synchronize threads — race conditions still happen and latency skyrockets.',
        },
        {
          id: 'local',
          code: 'int tmp = requests; requests = tmp + 1;',
          explanation: 'That is literally the exact same non-atomic read-modify-write race condition.',
        },
      ],
      correctFixId: 'atomic',
    },
    hints: [
      '`volatile` only fixes visibility & ordering, not read-modify-write operations like `++`.',
      'Look at `java.util.concurrent.atomic.AtomicInteger` (or `LongAdder` under heavy contention).',
    ],
    ahaCard: {
      headline: 'volatile = Visibility & Ordering (NOT Atomicity)',
      mentalModel: '`count++` is 3 CPU instructions. Use AtomicInteger / LongAdder (CAS) for counters and `volatile` for flags & DCL.',
      whenToUse: 'Shared mutable counters, shutdown flags, and double-checked locking.',
    },
  },
  {
    id: 'java-7-jvm-gc',
    trackId: 'java',
    tier: 'intermediate',
    order: 6,
    title: 'JVM Garbage Collection: G1 GC vs. Generational ZGC',
    subtitle: 'Understand STW pauses, colored pointers, and diagnosing off-heap container OOMs',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'G1 GC vs. Generational ZGC (Java 21+)',
        badge: 'JVM Production',
        body: 'Most objects die young (Weak Generational Hypothesis). **G1 GC** (default since Java 9) splits the Heap into regions and collects Eden/Mixed regions with tunable Stop-The-World (STW) pause goals (e.g., `-XX:MaxGCPauseMillis=200`). **Generational ZGC** (`-XX:+UseZGC -XX:+ZGenerational`) uses **colored pointers** and **load barriers** to mark and compact concurrently — keeping STW pauses **under 1 millisecond** even on multi-terabyte heaps!',
        diagram: {
          nodes: [
            { id: 'g1', label: 'G1 GC (Default)', sub: 'Balanced throughput · ~50-200ms pauses', tone: 'blue' },
            { id: 'zgc', label: 'Generational ZGC', sub: '<1ms pauses · Colored pointers + Load barriers', tone: 'emerald' },
            { id: 'nmt', label: 'Off-Heap (NMT)', sub: 'DirectByteBuffer, Metaspace, Thread Stacks', tone: 'amber' },
          ],
          flow: 'Choose G1 for general balanced workloads; choose Generational ZGC for strict P99 latency SLAs (<10ms)!',
        },
        pitfall:
          'A Kubernetes pod can be **OOMKilled (exit 137)** even when Java Heap is only 40% full! Off-heap memory (Netty `DirectByteBuffer`, Metaspace, thread stacks) lives outside `-Xmx` — diagnose with `-XX:NativeMemoryTracking=summary` (`jcmd <pid> VM.native_memory`).',
        takeaway: 'G1 GC = default balanced throughput; Generational ZGC = sub-millisecond pauses; NMT diagnoses off-heap leaks.',
      },
    ],
    interviewQA: [
      {
        question: 'How does ZGC achieve sub-millisecond pause times even on a 100GB heap?',
        answer:
          'ZGC performs marking, relocation, and compaction concurrently while application threads run, using colored pointers (storing GC metadata bits inside 64-bit object references) and load barriers that self-heal pointers on read.',
      },
      {
        question: 'Your container is OOMKilled by Linux (exit 137) even though GC logs show Heap is at 50%. What do you check?',
        answer:
          'Off-heap / native memory! Enable `-XX:NativeMemoryTracking=summary` and inspect Metaspace, DirectByteBuffers (`-XX:MaxDirectMemorySize`), JNI allocations, and total thread count × `-Xss` stack size, plus ensure `-XX:MaxRAMPercentage` leaves ~25% headroom for OS + native memory.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Trading API P99 Latency Spikes to 480ms Every 40s on 32GB Heap',
      severity: 'SEV-2',
      metrics: [
        { label: 'P99 Latency', value: '480ms (SLA < 20ms)', status: 'crit' },
        { label: 'GC Collector', value: 'Parallel / G1 STW', status: 'warn' },
        { label: 'GC Pause Max', value: '410ms STW', status: 'crit' },
        { label: 'Heap Used', value: '24GB / 32GB', status: 'ok' },
      ],
      logs: [
        '[WARN] GC(184) Pause Young (Mixed) 412.6ms — Stop-The-World froze all request threads',
        '[INFO] Running on Java 21 LTS with 16 vCPU and strict <20ms P99 SLA',
      ],
      question: 'Which JVM GC change immediately eliminates 400ms Stop-The-World pauses on Java 21?',
      actions: [
        {
          id: 'zgc',
          label: 'Switch to Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational`)',
          command: 'java -XX:+UseZGC -XX:+ZGenerational -Xmx32G -jar trading.jar',
          outcome: 'Max GC pauses drop from 412ms to 0.35ms! P99 latency stays cleanly at 8ms under peak load.',
        },
        {
          id: 'double-heap',
          label: 'Double Heap to `-Xmx64G` on Serial GC',
          command: 'java -XX:+UseSerialGC -Xmx64G -jar trading.jar',
          outcome: 'Serial GC freezes the entire 64GB heap on a single thread — pauses explode to 12 seconds!',
        },
        {
          id: 'sysgc',
          label: 'Call `System.gc()` After Every HTTP Request',
          command: 'System.gc();',
          outcome: 'Triggers constant Full STW GC storms — throughput collapses to near zero!',
        },
      ],
      correctActionId: 'zgc',
    },
    hints: ['On Java 21 with a large heap and strict <20ms P99 SLA, which collector delivers sub-millisecond pauses?'],
    ahaCard: {
      headline: 'G1 = Balanced Default · Generational ZGC = Sub-Millisecond Pauses',
      mentalModel: 'Always leave ~25% container RAM outside `-Xmx` for Metaspace, Thread Stacks, and DirectByteBuffers.',
      whenToUse: 'JVM latency tuning, container OOM troubleshooting, and senior Java interviews.',
    },
  },

  /* ===================== ADVANCED (7-9) ===================== */
  {
    id: 'java-6-deadlock',
    trackId: 'java',
    tier: 'advanced',
    order: 7,
    title: 'Deadlock Lab, Thread Dumps & `tryLock`',
    subtitle: 'Diagnose circular monitor waits in `jstack` and eliminate them mathematically',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Diagnosing & Breaking Circular Waits',
        badge: 'JVM Production',
        body: 'In a thread dump (`jstack <pid>`), deadlocked threads show state **`BLOCKED`** waiting for a monitor held by each other. Break circular wait permanently by:\n1) **Canonical Lock Ordering**: always acquire locks in ascending ID order (`min(id)` then `max(id)`).\n2) **`ReentrantLock.tryLock(timeout)`**: fail gracefully & back off instead of blocking forever.',
        diagram: {
          nodes: [
            { id: 't1', label: 'Thread 1 (BLOCKED)', sub: 'Holds #101 → Wants #202', tone: 'rose' },
            { id: 't2', label: 'Thread 2 (BLOCKED)', sub: 'Holds #202 → Wants #101', tone: 'rose' },
            { id: 'fix', label: 'Canonical Ordering', sub: 'Both lock #101 then #202!', tone: 'emerald' },
          ],
          flow: 'Global lock order makes circular wait mathematically impossible',
        },
        takeaway: 'Always acquire multiple locks in a consistent global order (sorted by ID) or use `tryLock(timeout)`.',
      },
    ],
    interviewQA: [
      {
        question: 'In a Java thread dump, what is the difference between `BLOCKED` and `WAITING`?',
        answer:
          '`BLOCKED` means a thread is waiting to enter a `synchronized` monitor lock currently held by another thread (classic deadlock or lock contention). `WAITING` means a thread voluntarily parked (`Object.wait()`, `LockSupport.park()`, `Thread.join()`) until notified.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Payment Transfers Frozen — 0 TPS, CPU at 1%',
      severity: 'SEV-1',
      metrics: [
        { label: 'Active Threads', value: '200 / 200 BLOCKED', status: 'crit' },
        { label: 'Transfer TPS', value: '0 req/s', status: 'crit' },
        { label: 'CPU Usage', value: '1.2%', status: 'warn' },
        { label: 'Heap Used', value: '42%', status: 'ok' },
      ],
      logs: [
        '[WARN] jstack detected 1 Java-level deadlock:',
        '[ERROR] "pool-1-thread-4" BLOCKED waiting to lock Account#202 (held by pool-1-thread-9)',
        '[ERROR] "pool-1-thread-9" BLOCKED waiting to lock Account#101 (held by pool-1-thread-4)',
        '[FATAL] Healthcheck timeout: all worker threads exhausted',
      ],
      question: 'What permanent code fix eliminates this circular deadlock?',
      actions: [
        {
          id: 'order',
          label: 'Enforce Global Lock Ordering by Account ID',
          command: 'lock(min(fromId, toId)) -> lock(max(fromId, toId))',
          outcome: 'Deadlock eliminated! Both threads acquire Account#101 first, then Account#202 — circular wait is impossible.',
        },
        {
          id: 'threads',
          label: 'Double the Thread Pool Size to 400',
          command: 'executor.setMaxPoolSize(400)',
          outcome: 'Failed — all 400 threads also get deadlocked within seconds.',
        },
        {
          id: 'heap',
          label: 'Increase JVM Heap (-Xmx16G)',
          command: 'java -Xmx16G -jar payments.jar',
          outcome: 'Heap was only 42% used — memory is not the issue; circular locking is.',
        },
      ],
      correctActionId: 'order',
    },
    hints: [
      'Notice Thread-4 holds #101 waiting for #202, while Thread-9 holds #202 waiting for #101.',
      'If every transfer locks the lower Account ID first, can a cycle ever form?',
    ],
    ahaCard: {
      headline: 'Break Circular Wait with Global Lock Ordering',
      mentalModel: 'If every thread acquires locks in ascending ID order (101 → 202), a deadlock cycle cannot exist.',
      whenToUse: 'Any multi-resource locking in Java (bank transfers, inventory) and SQL transactions.',
    },
  },
  {
    id: 'java-8-virtual-threads',
    trackId: 'java',
    tier: 'advanced',
    order: 8,
    title: 'Virtual Threads (Project Loom) & Carrier Pinning',
    subtitle: 'Scale I/O-bound microservices to 100,000+ concurrent requests without reactive complexity',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'M:N Mounting, Unmounting & The `synchronized` Pinning Trap',
        badge: 'Java 21 LTS',
        body: 'Platform threads map 1:1 to heavy OS kernel threads (~1MB stack each, max a few thousand). **Virtual Threads** (`Executors.newVirtualThreadPerTaskExecutor()`) are lightweight JVM-managed threads mounted M:N onto a small pool of OS **carrier threads**. When a virtual thread hits blocking I/O (HTTP, JDBC), the JVM **unmounts** it automatically so the carrier thread runs another virtual thread!',
        diagram: {
          nodes: [
            { id: 'vt', label: '100,000 Virtual Threads', sub: 'Cheap heap stacks', tone: 'emerald' },
            { id: 'ct', label: '8 OS Carrier Threads', sub: 'ForkJoinPool workers', tone: 'blue' },
            { id: 'pin', label: 'Avoid `synchronized` I/O!', sub: 'Use ReentrantLock (no pinning!)', tone: 'amber' },
          ],
          flow: 'Blocking I/O → JVM unmounts virtual thread → Carrier stays busy! (Unless pinned by `synchronized`!)',
        },
        pitfall:
          'In Java 21, doing blocking I/O inside a **`synchronized`** block **pins** the virtual thread to its OS carrier thread, destroying throughput! Replace `synchronized` around I/O with **`ReentrantLock`** (and remember: don’t pool virtual threads, and limit DB concurrency with a `Semaphore` / HikariCP pool!).',
        takeaway: 'Virtual Threads shine for I/O-bound workloads (NOT CPU-bound math). Replace `synchronized` I/O with `ReentrantLock` to avoid pinning.',
      },
    ],
    interviewQA: [
      {
        question: 'Do Virtual Threads make CPU-bound computations faster?',
        answer:
          'No! Virtual Threads only improve throughput for I/O-bound workloads (waiting on sockets, DBs, APIs) by unmounting during waits. CPU-bound work is still bounded by the number of physical CPU cores.',
      },
      {
        question: 'If Virtual Threads let you run 50,000 concurrent requests, why can your database still crash?',
        answer:
          'Because your downstream Postgres/MySQL database still has a finite connection pool (e.g., HikariCP max 20–50 connections). Use a `Semaphore` or bounded connection pool to apply backpressure instead of flooding the DB.',
        interviewerFollowUp: 'How do you detect carrier pinning in Java 21? Run with `-Djdk.tracePinnedThreads=short` or JFR `jdk.VirtualThreadPinned` events!',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Java 21',
      prompt:
        'After migrating to Java 21 Virtual Threads, throughput suddenly collapsed under load and `-Djdk.tracePinnedThreads=short` fired warnings! Spot the pinning line and fix it.',
      lines: [
        { num: 1, code: 'public class TokenClient {' },
        { num: 2, code: '  private final Object monitor = new Object();' },
        { num: 3, code: '  public String fetchToken() {' },
        { num: 4, code: '    synchronized (monitor) { return httpClient.get("/oauth/token"); }' },
        { num: 5, code: '  }' },
        { num: 6, code: '}' },
      ],
      bugLineNum: 4,
      fixes: [
        {
          id: 'reentrant',
          code: 'Replace `synchronized (monitor)` with `ReentrantLock` (`lock.lock(); try { ... } finally { lock.unlock(); }`)',
          explanation: 'Spot on! `ReentrantLock` allows the JVM to unmount the virtual thread cleanly during the blocking HTTP call — zero carrier pinning!',
        },
        {
          id: 'pool-vt',
          code: 'Create a fixed thread pool of 10 cached virtual threads',
          explanation: 'Anti-pattern! Virtual threads are cheap and should NEVER be pooled — and that still wouldn’t fix `synchronized` pinning.',
        },
      ],
      correctFixId: 'reentrant',
    },
    hints: ['Check line 4: blocking HTTP I/O inside `synchronized` pins the virtual thread to its OS carrier thread in Java 21!'],
    ahaCard: {
      headline: 'Virtual Threads = I/O Scale · Never Pin Carriers with `synchronized` I/O',
      mentalModel: 'Use `ReentrantLock` instead of `synchronized` around blocking calls, never pool virtual threads, and guard downstream DB pools.',
      whenToUse: 'High-concurrency Java 21+ Spring Boot / microservice APIs calling DBs and external HTTP services.',
    },
  },
  {
    id: 'java-9-spring-transactional',
    trackId: 'java',
    tier: 'advanced',
    order: 9,
    title: 'Spring Boot `@Transactional` & AOP Proxy Traps',
    subtitle: 'Why self-invocation silently skips transactions — and checked exception rollback rules',
    estimatedMinutes: 5,
    xpReward: 250,
    lesson: [
      {
        title: 'How Spring AOP Proxies Actually Work',
        badge: 'Spring Boot Interview #1',
        body: 'Spring implements `@Transactional` by wrapping your bean in an **AOP Proxy** (CGLIB / JDK Dynamic Proxy). External callers hit the proxy first → proxy opens the DB transaction → invokes your method → commits or rolls back.\n\n**The Classic Trap (Self-Invocation)**: If `outerMethod()` calls `this.saveOrder()` inside the **same class**, `this` bypasses the AOP proxy completely — `@Transactional` on `saveOrder()` is **silently ignored**!',
        diagram: {
          nodes: [
            { id: 'ext', label: 'Controller → Proxy', sub: 'Starts Tx ✓', tone: 'emerald' },
            { id: 'self', label: 'this.saveOrder()', sub: 'Bypasses Proxy! NO Tx ✗', tone: 'rose' },
            { id: 'fix', label: 'Extract OrderTxService', sub: 'Call goes through Proxy ✓', tone: 'blue' },
          ],
          flow: 'Best fix: extract the `@Transactional` method into a separate injected Spring bean!',
        },
        pitfall:
          'Trap #2: By default, Spring `@Transactional` rolls back ONLY on **unchecked** exceptions (`RuntimeException` / `Error`), NOT checked exceptions (`IOException`, custom checked exceptions) unless you add **`rollbackFor = Exception.class`**!',
        takeaway: 'Never rely on `@Transactional` via `this.method()` self-invocation; extract a separate service bean and know checked-exception rollback rules.',
      },
    ],
    interviewQA: [
      {
        question: 'Why doesn’t `@Transactional` work on a `private` method in Spring Boot?',
        answer:
          'Because Spring AOP proxies (both JDK dynamic proxies and CGLIB subclass proxies) cannot intercept `private` (or `final`) methods. Transactional methods must be `public` (or package-private with CGLIB) and invoked through the proxy.',
      },
      {
        question: 'What happens if a `@Transactional` method throws a checked `IOException`?',
        answer:
          'By default, Spring COMMITS the transaction instead of rolling back! Only `RuntimeException` and `Error` trigger automatic rollback unless you explicitly specify `@Transactional(rollbackFor = Exception.class)`.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Java / Spring Boot',
      prompt:
        'When `createAndCharge()` fails halfway, partial database rows stay committed! Click the line causing the Spring `@Transactional` proxy bypass and apply the cleanest senior fix.',
      lines: [
        { num: 1, code: '@Service public class CheckoutService {' },
        { num: 2, code: '  public void processOrder(Order o) {' },
        { num: 3, code: '    this.saveAndDebit(o); // Expects rollback on error!' },
        { num: 4, code: '  }' },
        { num: 5, code: '  @Transactional public void saveAndDebit(Order o) { repo.save(o); debit(o); }' },
        { num: 6, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'extract',
          code: 'Move `saveAndDebit` into a separate injected `OrderTxService` bean and call `orderTxService.saveAndDebit(o);`',
          explanation: 'Gold-standard fix! Calling another Spring bean goes through its AOP Proxy so the transaction starts and rolls back cleanly.',
        },
        {
          id: 'priv',
          code: 'Make `saveAndDebit` private so nothing else calls it',
          explanation: 'Worse! Spring AOP proxies cannot intercept `private` methods at all!',
        },
      ],
      correctFixId: 'extract',
    },
    hints: ['Check line 3: calling `this.saveAndDebit(o)` inside the same class completely bypasses Spring’s AOP proxy!'],
    ahaCard: {
      headline: 'Spring `@Transactional` Only Fires Through the AOP Proxy',
      mentalModel: '`this.method()` skips the proxy; extract a separate bean (and use `rollbackFor = Exception.class` for checked exceptions).',
      whenToUse: 'Every Spring Boot service using `@Transactional`, `@Cacheable`, or `@Async`.',
    },
  },
];
