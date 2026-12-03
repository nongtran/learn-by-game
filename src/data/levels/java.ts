import { Level } from '@/types/curriculum';

export const JAVA_LEVELS: Level[] = [
  {
    id: 'java-1-stack-heap',
    trackId: 'java',
    tier: 'basic',
    order: 1,
    title: 'JVM Stack vs. Heap Memory',
    subtitle: 'See where primitives, references, and objects actually live',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Two Memory Regions: Stack & Heap',
        badge: 'JVM Basics',
        body: 'Every thread in Java gets its own private Stack for method calls and local primitives (int, boolean) plus references. All actual Objects (new User(), Arrays, Strings) live on the shared Heap.',
        diagram: {
          nodes: [
            { id: 's', label: 'Thread Stack', sub: 'int x = 5; ref u -> #A1', tone: 'emerald' },
            { id: 'h', label: 'Shared Heap', sub: '#A1: User{name:"Ada"}', tone: 'amber' },
            { id: 'gc', label: 'Garbage Collector', sub: 'Frees unreferenced Heap', tone: 'violet' },
          ],
          flow: 'Stack holds fast local frames & pointers → Heap holds objects → GC cleans unused Heap objects',
        },
        analogy:
          'Stack is your desk scratchpad (small, super fast, cleared when you finish a task). Heap is the warehouse (huge, shared, and a janitor/GC clears unlabeled boxes).',
        pitfall:
          'Comparing two String or Object variables with == checks if their Stack references point to the same Heap address, NOT whether their contents match! Use .equals().',
        takeaway: 'Primitives & references live on the Stack; every `new` Object lives on the Heap.',
      },
      {
        title: 'Step-by-Step Allocation',
        badge: 'Memory Trace',
        body: 'When a method runs, JVM pushes a Stack Frame. Creating an object allocates memory on the Heap and stores its address in the local reference variable. When the method exits, the Stack Frame pops instantly.',
        code: {
          language: 'java',
          caption: 'Tracing Stack vs. Heap',
          snippet: `void greet() {
  int count = 3;                 // Stack: count = 3
  User u = new User("Linus");    // Heap: User("Linus") | Stack: u -> ref
  u = null;                      // Heap object now eligible for GC!
}`,
        },
        takeaway: 'Once zero Stack references point to a Heap object, Garbage Collection can reclaim it.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Java',
      prompt:
        'Assemble the Java statements in the exact order that allocates a primitive on the Stack, creates a User on the Heap, prints its name, and makes it eligible for Garbage Collection.',
      blocks: [
        { id: 'b2', code: 'User dev = new User("Maya");', comment: 'Allocate object on Heap' },
        { id: 'b4', code: 'dev = null;', comment: 'Drop reference so GC can reclaim Heap object' },
        { id: 'b1', code: 'int retries = 3;', comment: 'Store primitive directly on Stack' },
        { id: 'b3', code: 'System.out.println(dev.getName());', comment: 'Follow Stack ref to Heap object' },
      ],
      correctOrder: ['b1', 'b2', 'b3', 'b4'],
      memoryTrace: [
        { step: '1. int retries = 3', stack: ['retries = 3'], heap: ['(empty)'] },
        { step: '2. new User("Maya")', stack: ['retries = 3', 'dev -> #0x4F'], heap: ['#0x4F: User("Maya")'] },
        { step: '3. dev = null', stack: ['retries = 3', 'dev = null'], heap: ['#0x4F: unreachable (GC ready)'] },
      ],
    },
    hints: [
      'Start by declaring the local primitive on the Stack.',
      'You must instantiate `dev` before calling `dev.getName()`, and set `dev = null` last.',
    ],
    ahaCard: {
      headline: 'Stack = Fast Local Frames, Heap = Shared Objects',
      mentalModel: 'Stack variables point to Heap objects. Dropping the last pointer hands the object to GC.',
      whenToUse: 'Use this mental model whenever debugging NullPointerException, OutOfMemoryError, or == vs .equals().',
    },
  },
  {
    id: 'java-2-oop-polymorphism',
    trackId: 'java',
    tier: 'basic',
    order: 2,
    title: 'OOP & Polymorphism in Action',
    subtitle: 'Replace rigid if/else chains with clean interfaces',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Program to an Interface, Not an Implementation',
        badge: 'OOP Core',
        body: 'Polymorphism lets one interface reference (PaymentProcessor) invoke different concrete implementations (CardPayment, PayPalPayment) at runtime via dynamic dispatch.',
        diagram: {
          nodes: [
            { id: 'c', label: 'CheckoutService', sub: 'Calls pay(amount)', tone: 'blue' },
            { id: 'i', label: '<<interface>> Payment', sub: 'pay(BigDecimal)', tone: 'violet' },
            { id: 'impl', label: 'Stripe / PayPal / ApplePay', sub: 'Swappable implementations', tone: 'emerald' },
          ],
          flow: 'CheckoutService depends only on the interface → add new payment methods without touching CheckoutService',
        },
        analogy: 'A wall power socket is an interface. You can plug in a lamp, laptop, or fan without rewiring the house.',
        pitfall: 'Checking `if (obj instanceof Stripe)` everywhere defeats polymorphism and forces edits every time a new type arrives.',
        takeaway: 'Depend on interfaces so new behaviors plug in without modifying existing callers.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Java',
      prompt:
        'This String comparison bug causes login to fail even when the user types the exact right password! Find the buggy line and fix it.',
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
          explanation: 'Correct! Calling .equals() on the non-null constant compares characters AND avoids NullPointerException.',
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
      headline: '== Compares Addresses, .equals() Compares Value',
      mentalModel: 'Always put the known non-null constant first: `"ADMIN".equals(input)` prevents NullPointerException.',
      whenToUse: 'Every time you compare Strings, Integer (>127), BigDecimal, or custom value objects in Java.',
    },
  },
  {
    id: 'java-3-collections',
    trackId: 'java',
    tier: 'intermediate',
    order: 3,
    title: 'Collections: List, Set & Map Trade-offs',
    subtitle: 'Pick the right data structure for O(1) vs O(n) lookups',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'HashMap & HashSet: O(1) Powerhouses',
        badge: 'Collections',
        body: 'ArrayList gives O(1) index access, but `.contains()` scans linearly in O(n). HashSet and HashMap compute `hashCode()` to jump directly to a bucket in O(1) average time.',
        diagram: {
          nodes: [
            { id: 'k', label: 'Key ("user_42")', sub: 'hashCode() → 1094', tone: 'blue' },
            { id: 'b', label: 'Bucket [1094 % 16]', sub: 'O(1) direct jump', tone: 'emerald' },
            { id: 'e', label: 'Entry Node', sub: 'equals() confirms match', tone: 'amber' },
          ],
          flow: 'hashCode() finds the bucket → equals() resolves collisions inside the bucket',
        },
        analogy: 'ArrayList is reading a book cover-to-cover to find a word. HashMap is jumping straight to the glossary page.',
        pitfall: 'Overriding `equals()` without overriding `hashCode()` breaks HashMap and HashSet silently!',
        takeaway: 'Use HashSet/HashMap for fast membership checks; always override `equals()` and `hashCode()` together.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'You need to check 100,000 incoming user IDs against a blocklist of 50,000 IDs. Choose the fastest Collection operations at each step.',
      complexityBadge: 'O(1) lookup',
      steps: [
        {
          visualTitle: 'Choosing the Blocklist Structure (50,000 IDs)',
          items: [
            { label: 'ArrayList', value: 'O(n)', state: 'highlight' },
            { label: 'LinkedList', value: 'O(n)', state: 'default' },
            { label: 'HashSet', value: 'O(1)', state: 'active' },
            { label: 'TreeSet', value: 'O(log n)', state: 'default' },
          ],
          question: 'Which Collection gives the fastest `.contains(userId)` check when order does not matter?',
          options: [
            { id: 'hashset', label: 'HashSet<String>', detail: 'Average O(1) lookup via hashCode()' },
            { id: 'arraylist', label: 'ArrayList<String>', detail: 'Scans up to 50,000 elements per call' },
            { id: 'linkedlist', label: 'LinkedList<String>', detail: 'Pointer-chasing O(n) scan' },
            { id: 'vector', label: 'Vector<String>', detail: 'Synchronized O(n) scan' },
          ],
          correctOptionId: 'hashset',
          explanation: 'HashSet hashes the key to jump straight to its bucket in O(1), turning 5 billion comparisons into 100,000!',
        },
        {
          visualTitle: 'Custom Key Class in HashMap<UserKey, Session>',
          items: [
            { label: 'equals()', value: 'Overridden', state: 'found' },
            { label: 'hashCode()', value: 'Missing!', state: 'highlight' },
            { label: 'Bucket', value: 'Mismatch', state: 'eliminated' },
          ],
          question: 'Your `map.get(new UserKey(42))` returns `null` even though you inserted `UserKey(42)`! Why?',
          options: [
            { id: 'hc', label: 'hashCode() was not overridden', detail: 'Two equal objects landed in different buckets' },
            { id: 'cap', label: 'HashMap capacity was too small', detail: 'HashMap resizes automatically' },
            { id: 'gc', label: 'GC deleted the key', detail: 'Strong references are not GCed' },
            { id: 'sync', label: 'Need LinkedHashMap instead', detail: 'LinkedHashMap still relies on hashCode()' },
          ],
          correctOptionId: 'hc',
          explanation: 'HashMap checks `hashCode()` first to pick a bucket. Without overriding `hashCode()`, `new UserKey(42)` hashes its memory address and misses the bucket.',
        },
      ],
    },
    hints: [
      'Hash-based collections trade a little memory for O(1) average lookup.',
      'Java contract: if `a.equals(b)` is true, `a.hashCode()` MUST equal `b.hashCode()`.',
    ],
    ahaCard: {
      headline: 'HashSet/HashMap = O(1) Lookups via hashCode() + equals()',
      mentalModel: 'hashCode() picks the street; equals() picks the exact house number.',
      whenToUse: 'Whenever checking membership, deduplicating, or joining datasets by ID.',
    },
  },
  {
    id: 'java-4-streams',
    trackId: 'java',
    tier: 'intermediate',
    order: 4,
    title: 'Java Streams & Lazy Pipelines',
    subtitle: 'Chain filter, map, and collect cleanly without mutating state',
    estimatedMinutes: 4,
    xpReward: 150,
    lesson: [
      {
        title: 'Intermediate vs. Terminal Operations',
        badge: 'Functional Java',
        body: 'Stream pipelines are LAZY: intermediate operations like `.filter()` and `.map()` do zero work until a terminal operation like `.toList()` or `.count()` triggers execution.',
        diagram: {
          nodes: [
            { id: 'src', label: 'orders.stream()', sub: 'Source', tone: 'blue' },
            { id: 'flt', label: '.filter(PAID)', sub: 'Lazy intermediate', tone: 'amber' },
            { id: 'map', label: '.map(Order::total)', sub: 'Lazy intermediate', tone: 'amber' },
            { id: 'sum', label: '.reduce(0, Integer::sum)', sub: 'Terminal trigger!', tone: 'emerald' },
          ],
          flow: 'Elements flow one-by-one vertically through filter → map → terminal (no wasted intermediate lists!)',
        },
        pitfall: 'A Stream can only be consumed ONCE. Reusing the same Stream variable throws `IllegalStateException`.',
        takeaway: 'Put `.filter()` BEFORE `.map()` so you never transform elements you were going to discard.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Java',
      prompt:
        'Build an optimal Stream pipeline that takes `orders`, keeps only PAID orders, extracts their uppercase customer emails, deduplicates them, and collects into a List.',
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
      headline: 'Filter Early, Map Late, Trigger Once',
      mentalModel: 'Streams are like a water pipe: nothing flows until you open the terminal faucet.',
      whenToUse: 'Clean, declarative data transformations over collections.',
    },
  },
  {
    id: 'java-5-concurrency',
    trackId: 'java',
    tier: 'advanced',
    order: 5,
    title: 'Multithreading, Race Conditions & Atomics',
    subtitle: 'Why count++ breaks under multiple threads and how to fix it',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Why `count++` Is NOT Atomic',
        badge: 'Concurrency',
        body: 'A single line `count++` compiles to 3 separate CPU steps: READ value → ADD 1 → WRITE value back. Two threads interleaving these steps overwrite each other, losing updates!',
        diagram: {
          nodes: [
            { id: 't1', label: 'Thread A reads 10', sub: 'Computes 11', tone: 'blue' },
            { id: 't2', label: 'Thread B reads 10', sub: 'Computes 11', tone: 'rose' },
            { id: 'w', label: 'Both write 11!', sub: 'Lost update (should be 12)', tone: 'amber' },
          ],
          flow: 'Fix with AtomicInteger (lock-free CAS) or synchronized block',
        },
        analogy: 'Two cashiers read the same sticky note ("10 items left"), both subtract 1 in their head, and both write "9" instead of "8".',
        pitfall: '`volatile` guarantees visibility across CPU caches, NOT atomicity for `count++`!',
        takeaway: 'Use `AtomicInteger` (CAS) for lock-free counters, or `ConcurrentHashMap` for shared maps.',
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
          explanation: 'Spot on! AtomicInteger uses hardware Compare-And-Swap (CAS) so increments are atomic and fast.',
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
      '`volatile` only fixes visibility, not read-modify-write operations like `++`.',
      'Look at `java.util.concurrent.atomic.AtomicInteger`.',
    ],
    ahaCard: {
      headline: 'volatile ≠ Atomic',
      mentalModel: 'count++ is 3 CPU instructions. Use AtomicInteger (CAS) for counters and ConcurrentHashMap for maps.',
      whenToUse: 'Any shared mutable state accessed by multiple threads in web servers or worker pools.',
    },
  },
  {
    id: 'java-6-deadlock',
    trackId: 'java',
    tier: 'advanced',
    order: 6,
    title: 'Deadlock Lab & Lock Ordering',
    subtitle: 'Diagnose circular lock waits in production thread dumps',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'How Deadlocks Happen',
        badge: 'JVM Production',
        body: 'Thread 1 locks Account A and waits for Account B. Simultaneously, Thread 2 locks Account B and waits for Account A. Both threads freeze forever.',
        diagram: {
          nodes: [
            { id: 't1', label: 'Thread 1', sub: 'Holds Lock(A) → Wants Lock(B)', tone: 'rose' },
            { id: 't2', label: 'Thread 2', sub: 'Holds Lock(B) → Wants Lock(A)', tone: 'rose' },
            { id: 'fix', label: 'Canonical Ordering', sub: 'Always lock min(id) then max(id)', tone: 'emerald' },
          ],
          flow: 'Break circular wait by enforcing a global lock acquisition order',
        },
        takeaway: 'Always acquire multiple locks in a consistent global order (e.g., sorted by account ID) or use `tryLock(timeout)`.',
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
        '[ERROR] "pool-1-thread-4" waiting to lock monitor Account#202 (held by pool-1-thread-9)',
        '[ERROR] "pool-1-thread-9" waiting to lock monitor Account#101 (held by pool-1-thread-4)',
        '[FATAL] Healthcheck timeout: all worker threads exhausted',
      ],
      question: 'What permanent code fix eliminates this circular deadlock?',
      actions: [
        {
          id: 'order',
          label: 'Enforce Global Lock Ordering by Account ID',
          command: 'lock(min(fromId, toId)) -> lock(max(fromId, toId))',
          outcome: 'Deadlock eliminated! Both threads acquire Account#101 first, then Account#202 — circular wait is mathematically impossible.',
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
        {
          id: 'gc',
          label: 'Switch to ZGC Garbage Collector',
          command: 'java -XX:+UseZGC -jar payments.jar',
          outcome: 'GC pauses were not involved — threads are permanently BLOCKED on monitors.',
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
      whenToUse: 'Any multi-resource locking in Java (bank transfers, inventory reservations) and SQL transactions.',
    },
  },
];
