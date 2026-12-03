import { Level } from '@/types/curriculum';

export const DATABASE_LEVELS: Level[] = [
  /* ===================== BASIC (1-3) ===================== */
  {
    id: 'db-1-sql-joins',
    trackId: 'database',
    tier: 'basic',
    order: 1,
    title: 'SQL Execution Order & Joins',
    subtitle: 'Understand how SQL actually evaluates FROM, JOIN, WHERE, GROUP BY & SELECT',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'SQL Runs in a Different Order Than You Write It!',
        badge: 'SQL Core',
        body: 'Even though you write `SELECT` first, the database engine evaluates `FROM / JOIN` first, then filters rows with `WHERE`, groups them with `GROUP BY`, filters groups with `HAVING`, projects `SELECT`, and finally sorts with `ORDER BY` + `LIMIT`.',
        diagram: {
          nodes: [
            { id: 'f', label: '1. FROM / JOIN', sub: 'Combine tables', tone: 'blue' },
            { id: 'w', label: '2. WHERE', sub: 'Filter raw rows early', tone: 'amber' },
            { id: 'g', label: '3. GROUP BY / HAVING', sub: 'Aggregate', tone: 'violet' },
            { id: 's', label: '4. SELECT → ORDER → LIMIT', sub: 'Final output', tone: 'emerald' },
          ],
          flow: 'Filtering early in WHERE shrinks the dataset BEFORE expensive GROUP BY or ORDER BY runs!',
        },
        analogy: 'You cannot sort or count apples (ORDER BY / GROUP BY) until you first grab the basket (FROM) and throw away rotten ones (WHERE).',
        pitfall: 'Putting a filter on the right table of a `LEFT JOIN` inside `WHERE` accidentally turns it into an `INNER JOIN` (dropping NULL rows)! Put it in the `ON` clause instead.',
        takeaway: 'Remember: FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'SQL',
      prompt:
        'Arrange the SQL clauses in the exact order a database engine EXECUTES them internally (not how you type them!).',
      blocks: [
        { id: 'q4', code: 'SELECT customer_id, SUM(total) AS spent', comment: 'Project columns & aggregates' },
        { id: 'q2', code: 'WHERE o.status = \'PAID\'', comment: 'Filter individual rows early' },
        { id: 'q1', code: 'FROM customers c LEFT JOIN orders o ON c.id = o.customer_id', comment: 'Load & join tables' },
        { id: 'q5', code: 'ORDER BY spent DESC LIMIT 10;', comment: 'Sort & take top 10' },
        { id: 'q3', code: 'GROUP BY customer_id HAVING SUM(total) > 500', comment: 'Aggregate & filter groups' },
      ],
      correctOrder: ['q1', 'q2', 'q3', 'q4', 'q5'],
    },
    hints: [
      'Always start with `FROM / JOIN`, then `WHERE` before `GROUP BY`.',
      '`SELECT` happens AFTER `GROUP BY / HAVING`, and `ORDER BY ... LIMIT` is last.',
    ],
    ahaCard: {
      headline: 'FROM → WHERE → GROUP BY → SELECT → ORDER BY',
      mentalModel: 'Knowing SQL execution order explains why you cannot reference a SELECT alias inside WHERE.',
      whenToUse: 'Writing clean SQL analytics, debugging JOINs, and optimizing slow queries.',
    },
  },
  {
    id: 'db-2-normalization',
    trackId: 'database',
    tier: 'basic',
    order: 2,
    title: 'Normalization vs. Denormalization',
    subtitle: 'Eliminate update anomalies vs. optimize read speed intentionally',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Normalize Until It Hurts, Denormalize Until It Works',
        badge: 'Schema Design',
        body: 'Normalization (3NF) stores each fact in ONE place (e.g., `users.email` lives only in `users`, referenced by `user_id` in `orders`). That prevents inconsistent duplicates. Denormalization intentionally duplicates read-heavy summary data (e.g., `order_count` or snapshot price) to avoid expensive 5-table JOINs.',
        diagram: {
          nodes: [
            { id: 'n', label: 'Normalized (3NF)', sub: 'Zero duplicate data · Fast safe writes', tone: 'blue' },
            { id: 'd', label: 'Denormalized', sub: 'Fewer JOINs · Faster reads', tone: 'amber' },
          ],
          flow: 'Default to 3NF for OLTP consistency; selectively denormalize measured read bottlenecks',
        },
        pitfall: 'Storing `product_price` ONLY by foreign key without snapshotting `unit_price` on `order_items` means changing a product’s price rewrites historical invoices!',
        takeaway: 'Normalize by default for integrity; snapshot immutable facts (like invoice price) and denormalize only when proven necessary.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Make the right schema modeling decisions for an e-commerce database.',
      complexityBadge: 'Clean Schema Design',
      steps: [
        {
          visualTitle: 'Table `orders` currently stores `customer_email` on every single order row',
          items: [
            { label: 'Order #1', value: 'ada@old.io', state: 'highlight' },
            { label: 'Order #2', value: 'ada@new.io', state: 'active' },
            { label: 'Order #3', value: 'ada@old.io', state: 'highlight' },
          ],
          question: 'When Ada changes her email, 1 of 3 rows was missed (Update Anomaly). How should we model `customer_email`?',
          options: [
            { id: '3nf', label: 'Normalize: store email once in `users` & reference `user_id`', detail: 'Single source of truth, zero update anomalies' },
            { id: 'dup', label: 'Keep duplicating email on every order', detail: 'Requires updating thousands of rows when a user changes email' },
          ],
          correctOptionId: '3nf',
          explanation: 'Normalized foreign keys ensure updating `users.email` once updates it everywhere immediately!',
        },
        {
          visualTitle: 'Product price changes from $50 → $65 today',
          items: [
            { label: 'products.price', value: '$65 (today)', state: 'active' },
            { label: 'order_items (last month)', value: '$50 paid', state: 'found' },
          ],
          question: 'Should `order_items` store a denormalized copy of `unit_price_at_purchase`?',
          options: [
            { id: 'snap', label: 'YES — snapshot `unit_price` on `order_items`', detail: 'Historical receipts must never mutate when catalog prices change' },
            { id: 'fk', label: 'NO — always JOIN `products.price`', detail: 'Would retroactively corrupt past financial receipts!' },
          ],
          correctOptionId: 'snap',
          explanation: 'Exact! Historical facts (price paid, shipping address at checkout) should be snapshotted intentionally.',
        },
      ],
    },
    hints: ['Mutable profile info → Normalize. Historical receipt snapshots → Denormalize intentionally.'],
    ahaCard: {
      headline: 'Single Source of Truth for Live Data; Snapshots for History',
      mentalModel: '3NF protects write consistency; targeted denormalization accelerates proven read hotspots.',
      whenToUse: 'Designing every new SQL table schema or migrating legacy databases.',
    },
  },
  {
    id: 'db-3-nosql-models',
    trackId: 'database',
    tier: 'basic',
    order: 3,
    title: 'NoSQL Models: Document, Key-Value & Wide-Column',
    subtitle: 'Pick SQL vs. MongoDB vs. Redis vs. DynamoDB/Cassandra by access pattern',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'Choose the Database That Fits Your Access Pattern',
        badge: 'SQL vs. NoSQL',
        body: 'NoSQL is not one thing — it is a family of specialized engines! **Key-Value (Redis/DynamoDB)** for ultra-fast ID lookups, **Document (MongoDB)** for flexible nested JSON catalogs, **Wide-Column (Cassandra)** for massive time-series/write-heavy logs, and **SQL (Postgres/MySQL)** for complex JOINs & multi-row ACID transactions.',
        diagram: {
          nodes: [
            { id: 'sql', label: 'SQL (Postgres)', sub: 'ACID + JOINs + Banking', tone: 'blue' },
            { id: 'kv', label: 'Key-Value (Redis)', sub: 'Sub-ms cache / sessions', tone: 'emerald' },
            { id: 'doc', label: 'Document (Mongo)', sub: 'Nested product catalogs', tone: 'amber' },
            { id: 'wc', label: 'Wide-Column (Cassandra)', sub: 'Massive IoT / Event writes', tone: 'violet' },
          ],
          flow: 'Design SQL around entities/relations · Design NoSQL around your exact queries!',
        },
        pitfall: 'Choosing MongoDB for a heavily relational financial ledger forces painful manual joins in application code.',
        takeaway: 'Use SQL by default for relational + ACID data; pick NoSQL when scale, latency, or flexible documents demand it.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Match 3 real production workloads to the optimal database engine.',
      complexityBadge: 'Polyglot Persistence',
      steps: [
        {
          visualTitle: 'Workload 1: Financial Ledger with multi-account transfers & strict ACID',
          items: [
            { label: 'ACID', value: 'Strict', state: 'active' },
            { label: 'JOINs', value: 'Complex', state: 'active' },
            { label: 'Consistency', value: 'Strong', state: 'found' },
          ],
          question: 'Which database fits best?',
          options: [
            { id: 'pg', label: 'Relational SQL (PostgreSQL / MySQL)', detail: 'Native ACID transactions, foreign keys & strong consistency' },
            { id: 'redis', label: 'In-Memory Key-Value (Redis)', detail: 'Volatile cache — not a primary financial ledger' },
          ],
          correctOptionId: 'pg',
          explanation: 'PostgreSQL / MySQL excel at relational integrity and strict multi-row ACID transactions.',
        },
        {
          visualTitle: 'Workload 2: 500,000 IoT sensor readings/sec queried by (device_id, timestamp)',
          items: [
            { label: 'Writes/s', value: '500k/s', state: 'highlight' },
            { label: 'JOINs', value: 'None', state: 'default' },
            { label: 'Pattern', value: 'Append-only', state: 'active' },
          ],
          question: 'Which NoSQL engine handles massive linear write throughput effortlessly?',
          options: [
            { id: 'cass', label: 'Wide-Column (Cassandra / ScyllaDB)', detail: 'LSM-Tree append-only writes + partition-key horizontal scale' },
            { id: 'single-sql', label: 'Single-Node SQLite', detail: 'Single writer lock collapses under 500k writes/sec' },
          ],
          correctOptionId: 'cass',
          explanation: 'Wide-Column stores like Cassandra use LSM-Trees and leaderless sharding to ingest hundreds of thousands of writes/sec!',
        },
      ],
    },
    hints: ['Strict relational ACID → SQL. Massive append-only time-series writes → Wide-Column NoSQL.'],
    ahaCard: {
      headline: 'SQL Models Data; NoSQL Models Queries',
      mentalModel: 'Pick the right tool: Postgres for ACID relations, Redis for speed, Mongo for documents, Cassandra/DynamoDB for massive partitioned scale.',
      whenToUse: 'System design interviews and greenfield architecture decisions.',
    },
  },

  /* ===================== INTERMEDIATE (4-6) ===================== */
  {
    id: 'db-4-indexes',
    trackId: 'database',
    tier: 'intermediate',
    order: 4,
    title: 'B-Tree & Composite Indexes',
    subtitle: 'Turn 10-million-row full table scans into 3-hop O(log n) lookups',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'How a B-Tree Index Works & The Leftmost Prefix Rule',
        badge: 'Indexing Mastery',
        body: 'Without an index, `WHERE email = ...` scans EVERY row on disk (O(n)). A **B-Tree Index** keeps sorted keys in a balanced tree just 3–4 levels deep, finding 1 row in 10 million in ~3 disk reads! For a **Composite Index `(a, b, c)`**, queries can use `(a)`, `(a, b)`, or `(a, b, c)` — but NOT `(b)` alone (Leftmost Prefix Rule).',
        diagram: {
          nodes: [
            { id: 'root', label: 'B-Tree Root', sub: 'Hop 1', tone: 'violet' },
            { id: 'br', label: 'Branch Page', sub: 'Hop 2', tone: 'blue' },
            { id: 'leaf', label: 'Leaf Page (Sorted)', sub: 'Hop 3 → Exact Row Pointer!', tone: 'emerald' },
          ],
          flow: 'Composite Index (status, created_at): Equality column FIRST, Range column SECOND!',
        },
        analogy: 'A phone book sorted by `(LastName, FirstName)` lets you look up `"Smith"` or `"Smith, Ada"` instantly — but searching only `"Ada"` forces you to scan every page!',
        pitfall: 'Over-indexing slows down INSERT/UPDATE/DELETE because EVERY index must be updated on every write.',
        takeaway: 'Put Equality columns (`=`) BEFORE Range columns (`>`, `BETWEEN`) in composite indexes.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Design the optimal Composite B-Tree Index for this hot production query: `SELECT id, total FROM orders WHERE tenant_id = 42 AND status = \'PAID\' AND created_at >= \'2026-01-01\'`.',
      complexityBadge: 'O(log n) Index Seek',
      steps: [
        {
          visualTitle: 'Query Predicates: tenant_id (=) · status (=) · created_at (>=)',
          items: [
            { label: 'tenant_id', value: '= 42', state: 'active' },
            { label: 'status', value: '= PAID', state: 'active' },
            { label: 'created_at', value: '>= 2026', state: 'highlight' },
          ],
          question: 'Which composite index column order lets the B-Tree filter ALL THREE columns efficiently?',
          options: [
            { id: 'eq-range', label: 'INDEX (tenant_id, status, created_at)', detail: 'Equality columns first, Range column last!' },
            { id: 'range-first', label: 'INDEX (created_at, tenant_id, status)', detail: 'Range scan on created_at stops index seek on tenant_id & status!' },
          ],
          correctOptionId: 'eq-range',
          explanation: 'Spot on! Equality columns (`tenant_id`, `status`) narrow directly to one contiguous range of `created_at` values.',
        },
        {
          visualTitle: 'Existing Index: `INDEX (tenant_id, status, created_at)`',
          items: [
            { label: 'Col 1', value: 'tenant_id', state: 'eliminated' },
            { label: 'Col 2', value: 'status', state: 'active' },
            { label: 'Col 3', value: 'created_at', state: 'default' },
          ],
          question: 'A developer runs `SELECT * FROM orders WHERE status = \'PAID\'` (no `tenant_id`). Will Postgres use `(tenant_id, status, created_at)` effectively?',
          options: [
            { id: 'no-prefix', label: 'No — violates the Leftmost Prefix Rule', detail: 'Leading column `tenant_id` is missing, causing a full scan' },
            { id: 'yes-magic', label: 'Yes — B-Trees seek any middle column in O(log n)', detail: 'Incorrect! B-Trees are sorted by the leading column first' },
          ],
          correctOptionId: 'no-prefix',
          explanation: 'Exactly! Just like searching a phone book by First Name without Last Name, missing the leftmost column breaks the index seek.',
        },
      ],
    },
    hints: [
      'Rule of thumb: Equality (`=`) columns first, Range (`>`, `<`, `BETWEEN`) column last.',
      'Remember the phone book analogy: you must include the leftmost column.',
    ],
    ahaCard: {
      headline: 'Equality First, Range Last · Respect the Leftmost Prefix',
      mentalModel: 'A B-Tree composite index is a sorted phone book: (Last, First, Date).',
      whenToUse: 'Speeding up slow `WHERE`, `JOIN`, and `ORDER BY` SQL queries.',
    },
  },
  {
    id: 'db-5-query-optimization',
    trackId: 'database',
    tier: 'intermediate',
    order: 5,
    title: 'Query Optimization & EXPLAIN Plans',
    subtitle: 'Eliminate Full Table Scans, non-SARGable functions, and N+1 queries',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Why Wrapping an Indexed Column in a Function Kills the Index',
        badge: 'EXPLAIN ANALYZE',
        body: 'Running `EXPLAIN ANALYZE` shows whether Postgres chose a fast **Index Scan** (2ms) or a slow **Seq Scan** (3,800ms). Even WITH an index on `created_at`, writing `WHERE YEAR(created_at) = 2026` forces a Full Table Scan because the DB must compute `YEAR()` on every single row!',
        code: {
          language: 'sql',
          caption: 'Non-SARGable (Slow) vs. SARGable (Fast Index Scan)',
          snippet: `-- SLOW (Seq Scan: 3,800ms) — function hides the indexed column!
SELECT * FROM orders WHERE YEAR(created_at) = 2026;

-- FAST (Index Range Scan: 4ms) — keeps indexed column bare!
SELECT id, total FROM orders
WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';`,
        },
        pitfall: 'Also avoid `SELECT *` on wide tables (prevents Index-Only Scans) and watch out for ORM N+1 loops (1 query for orders + 1,000 queries for users).',
        takeaway: 'Never wrap indexed columns in functions (`LOWER()`, `YEAR()`, `col + 1`) inside `WHERE` — keep queries SARGable!',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'SQL (EXPLAIN ANALYZE)',
      prompt:
        'Even though `orders.created_at` has a B-Tree index, `EXPLAIN ANALYZE` shows a 4.1-second Seq Scan over 12 million rows! Click the line breaking the index and rewrite it to be SARGable.',
      lines: [
        { num: 1, code: 'SELECT id, customer_id, total' },
        { num: 2, code: 'FROM orders' },
        { num: 3, code: 'WHERE DATE_TRUNC(\'year\', created_at) = \'2026-01-01\'' },
        { num: 4, code: 'ORDER BY created_at DESC' },
        { num: 5, code: 'LIMIT 50;' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'sarg',
          code: "WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'",
          explanation: 'Boom! Keeping `created_at` unwrapped lets Postgres use a B-Tree Index Range Scan — 4,100ms drops to 3ms!',
        },
        {
          id: 'select-star',
          code: 'SELECT * FROM orders',
          explanation: 'Fetching more columns makes I/O worse and doesn’t fix the broken WHERE predicate.',
        },
        {
          id: 'like',
          code: "WHERE CAST(created_at AS TEXT) LIKE '2026%'",
          explanation: 'Casting `created_at` to TEXT still wraps the column in a function and triggers a Full Table Scan!',
        },
      ],
      correctFixId: 'sarg',
    },
    hints: ['Look at line 3: `DATE_TRUNC` wraps the indexed column `created_at`, making the B-Tree unusable!'],
    ahaCard: {
      headline: 'Keep Indexed Columns Bare (SARGable)',
      mentalModel: 'Put expressions/constants on the RIGHT side of `=`, `>=`, `<`, never wrapped around the indexed column.',
      whenToUse: 'Whenever `EXPLAIN ANALYZE` surprises you with a `Seq Scan` on an indexed table.',
    },
  },
  {
    id: 'db-6-transactions',
    trackId: 'database',
    tier: 'intermediate',
    order: 6,
    title: 'ACID Transactions & Isolation Levels',
    subtitle: 'Prevent Dirty Reads, Lost Updates, and Double-Spends',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'ACID & Isolation Trade-offs',
        badge: 'Transactions',
        body: '**Atomicity** means all statements in `BEGIN ... COMMIT` succeed together or `ROLLBACK` completely. **Isolation Levels** trade concurrency speed against anomalies: `Read Committed` (Postgres default) stops Dirty Reads; `Repeatable Read` (MySQL InnoDB default) gives a consistent snapshot; `Serializable` prevents every anomaly (like Write Skew) at higher contention cost.',
        diagram: {
          nodes: [
            { id: 'rc', label: 'Read Committed', sub: 'No Dirty Reads (Fastest)', tone: 'blue' },
            { id: 'rr', label: 'Repeatable Read', sub: 'MVCC Snapshot (Balanced)', tone: 'amber' },
            { id: 'ser', label: 'Serializable', sub: 'Zero anomalies (Strictest)', tone: 'violet' },
          ],
          flow: 'MVCC lets readers read a consistent snapshot WITHOUT blocking writers!',
        },
        pitfall: 'Checking `if (balance >= 100)` in app code and then running `UPDATE balance = balance - 100` in separate statements allows two concurrent requests to double-spend!',
        takeaway: 'Wrap check-and-update flows in a transaction using `SELECT ... FOR UPDATE` (pessimistic) or `WHERE balance >= 100` (atomic update).',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'PostgreSQL Transaction',
      prompt:
        'Assemble a race-condition-proof bank transfer transaction that locks the sender row, verifies balance, updates both accounts atomically, and commits.',
      blocks: [
        { id: 'tx3', code: 'UPDATE accounts SET balance = balance - 100 WHERE id = 1;', comment: 'Debit sender' },
        { id: 'tx1', code: 'BEGIN;', comment: 'Start atomic transaction' },
        { id: 'tx5', code: 'COMMIT;', comment: 'Make both updates durable & release row locks' },
        { id: 'tx2', code: 'SELECT balance FROM accounts WHERE id = 1 FOR UPDATE;', comment: 'Acquire row lock & check balance >= 100' },
        { id: 'tx4', code: 'UPDATE accounts SET balance = balance + 100 WHERE id = 2;', comment: 'Credit receiver' },
      ],
      correctOrder: ['tx1', 'tx2', 'tx3', 'tx4', 'tx5'],
      memoryTrace: [
        { step: '1. BEGIN + FOR UPDATE', stack: ['Tx#1 Active'], heap: ['Row#1: EXCLUSIVE ROW LOCK'] },
        { step: '2. Debit & Credit', stack: ['Tx#1 Pending WAL'], heap: ['Row#1: -100, Row#2: +100 (uncommitted)'] },
        { step: '3. COMMIT', stack: ['Tx#1 Committed'], heap: ['WAL flushed · Locks released!'] },
      ],
    },
    hints: ['Start with `BEGIN;`, lock & read with `FOR UPDATE` BEFORE updating, and finish with `COMMIT;`.'],
    ahaCard: {
      headline: 'Check-Then-Act Needs a Lock or Atomic WHERE Guard',
      mentalModel: '`BEGIN` + `SELECT ... FOR UPDATE` serializes concurrent edits to the exact same row without locking the whole table.',
      whenToUse: 'Wallet balances, seat reservations, coupon redemptions, and inventory decrements.',
    },
  },

  /* ===================== ADVANCED (7-9) ===================== */
  {
    id: 'db-7-locks-deadlocks',
    trackId: 'database',
    tier: 'advanced',
    order: 7,
    title: 'Row/Table Locks & SQL Deadlock Recovery',
    subtitle: 'Prevent DDL table locks and circular row deadlocks in production',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Two Production Lock Killers',
        badge: 'Locks & Concurrency',
        body: '1) **Row Deadlocks**: Tx A locks Row 1 then wants Row 2, while Tx B locks Row 2 then wants Row 1. Fix by always locking rows in sorted primary-key order!\n2) **Table Locks from DDL**: Running `CREATE INDEX idx ON huge_table(col)` takes a `SHARE` lock that BLOCKS all INSERT/UPDATE/DELETE writes for minutes! Always use `CREATE INDEX CONCURRENTLY` in Postgres.',
        diagram: {
          nodes: [
            { id: 'bad', label: 'CREATE INDEX (Blocking)', sub: 'Freezes all writes on 50M rows!', tone: 'rose' },
            { id: 'good', label: 'CREATE INDEX CONCURRENTLY', sub: 'Zero write downtime!', tone: 'emerald' },
          ],
          flow: 'Keep transactions tiny (never call external HTTP APIs inside BEGIN...COMMIT!)',
        },
        pitfall: 'Calling a slow Stripe HTTP API *inside* an open SQL transaction holds row locks for seconds and exhausts the connection pool!',
        takeaway: 'Use `CREATE INDEX CONCURRENTLY`, keep transactions short, and lock multiple rows in ascending ID order.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'All Checkout Writes Frozen During Production Migration!',
      severity: 'SEV-1',
      metrics: [
        { label: 'Blocked Writes', value: '1,420 queries waiting', status: 'crit' },
        { label: 'Active Lock', value: 'SHARE lock on `orders`', status: 'crit' },
        { label: 'Lock Holder', value: 'PID 8821 (CREATE INDEX)', status: 'crit' },
        { label: 'DB CPU', value: '38%', status: 'ok' },
      ],
      logs: [
        '[WARN] Migration started: CREATE INDEX idx_orders_email ON orders(email); (45M rows)',
        '[ERROR] INSERT INTO orders ... waiting for RowExclusiveLock (blocked by PID 8821)',
        '[FATAL] API connection pool 100% saturated — checkout down!',
      ],
      question: 'How do you restore checkout immediately and build the index safely without blocking writes?',
      actions: [
        {
          id: 'conc',
          label: 'Cancel PID 8821 & Rebuild with `CREATE INDEX CONCURRENTLY`',
          command: 'SELECT pg_cancel_backend(8821); CREATE INDEX CONCURRENTLY idx_orders_email ON orders(email);',
          outcome: 'Checkout unblocked in 1 second! The concurrent index builds online while live INSERTs and UPDATEs keep flowing.',
        },
        {
          id: 'wait',
          label: 'Wait 15 Minutes for the Blocking Index to Finish',
          command: 'sleep 900',
          outcome: '15 minutes of complete checkout outage during peak hours!',
        },
        {
          id: 'drop',
          label: 'Run `LOCK TABLE orders IN ACCESS EXCLUSIVE MODE`',
          command: 'LOCK TABLE orders IN ACCESS EXCLUSIVE MODE;',
          outcome: 'Blocks even READ queries — making the outage 10x worse!',
        },
      ],
      correctActionId: 'conc',
    },
    hints: ['In Postgres, standard `CREATE INDEX` blocks writes; which keyword builds an index online without blocking writes?'],
    ahaCard: {
      headline: 'Never Take Blocking Locks on Hot Production Tables',
      mentalModel: 'Use `CREATE INDEX CONCURRENTLY`, never hold DB transactions open during HTTP calls, and lock rows in sorted ID order.',
      whenToUse: 'Every production database migration and high-concurrency transaction.',
    },
  },
  {
    id: 'db-8-partitioning',
    trackId: 'database',
    tier: 'advanced',
    order: 8,
    title: 'Table Partitioning & Partition Pruning',
    subtitle: 'Split billion-row tables by time or hash for instant queries & instant drops',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Partitioning = One Logical Table, Many Physical Slices',
        badge: 'Partitioning',
        body: 'When an `events` table hits 500M rows, indexes stop fitting in RAM and `DELETE FROM events WHERE date < 2025` causes massive vacuum bloat. **Range Partitioning** by month splits it into `events_2026_01`, `events_2026_02`… Queries with `WHERE created_at >= \'2026-02-01\'` use **Partition Pruning** to skip all older partitions completely, and retiring old data is an instant `DROP TABLE events_2025_01`!',
        diagram: {
          nodes: [
            { id: 'p', label: 'events (Parent)', sub: 'PARTITION BY RANGE (created_at)', tone: 'violet' },
            { id: 'p1', label: 'events_2026_01', sub: 'Skipped (Pruned!)', tone: 'slate' },
            { id: 'p2', label: 'events_2026_02', sub: 'Hot Index fits in RAM!', tone: 'emerald' },
          ],
          flow: 'Partition Pruning reads ONLY matching slices · Dropping old data takes 5ms instead of 5 hours!',
        },
        pitfall: 'Every query MUST include the Partition Key in `WHERE` to get Partition Pruning — otherwise the DB scans EVERY partition!',
        takeaway: 'Use Range Partitioning for time-series/logs, Hash Partitioning for even distribution, and always filter by the partition key.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Optimize a 2-billion-row `audit_logs` table partitioned by monthly `created_at` (`audit_2026_01` .. `audit_2026_12`).',
      complexityBadge: 'Partition Pruning',
      steps: [
        {
          visualTitle: 'Monthly Partitions on `audit_logs` (PARTITION BY RANGE created_at)',
          items: [
            { label: '2026-01', value: '180M rows', state: 'eliminated' },
            { label: '2026-02', value: '180M rows', state: 'eliminated' },
            { label: '2026-03', value: '180M rows', state: 'active' },
            { label: '2026-04', value: '180M rows', state: 'eliminated' },
          ],
          question: 'Which query triggers **Partition Pruning** so Postgres ONLY scans `audit_2026_03`?',
          options: [
            { id: 'with-key', label: "WHERE user_id = 9 AND created_at >= '2026-03-01' AND created_at < '2026-04-01'", detail: 'Includes partition key → prunes 11 of 12 partitions!' },
            { id: 'no-key', label: 'WHERE user_id = 9', detail: 'Missing partition key → scans ALL 12 partitions!' },
          ],
          correctOptionId: 'with-key',
          explanation: 'Correct! Including `created_at` lets the planner prune 11 partitions immediately and only touch `audit_2026_03`.',
        },
        {
          visualTitle: 'Retention Policy: Purge 180 Million Rows from `2025-01`',
          items: [
            { label: 'DELETE FROM', value: '4 hours + bloat', state: 'highlight' },
            { label: 'DROP TABLE', value: '5 milliseconds!', state: 'found' },
          ],
          question: 'What is the fastest, zero-bloat way to delete all rows from January 2025?',
          options: [
            { id: 'drop-part', label: 'DROP TABLE audit_2025_01;', detail: 'Instant metadata drop — zero WAL bloat or VACUUM pain!' },
            { id: 'del-rows', label: "DELETE FROM audit_logs WHERE created_at < '2025-02-01';", detail: 'Generates 180M dead tuples and locks/bloats disk!' },
          ],
          correctOptionId: 'drop-part',
          explanation: 'That is one of the biggest superpowers of Range Partitioning: instant O(1) data retention via DROP/DETACH partition!',
        },
      ],
    },
    hints: [
      'Partition pruning only activates when `WHERE` includes the partition key (`created_at`).',
      'Dropping a whole partition file is instant compared to row-by-row DELETE.',
    ],
    ahaCard: {
      headline: 'Partitioning Keeps Hot Indexes in RAM & Makes Purging Instant',
      mentalModel: 'Always include the partition key in WHERE to prune irrelevant slices.',
      whenToUse: 'Tables exceeding ~50–100GB, event logs, invoices, IoT telemetry, and time-based retention.',
    },
  },
  {
    id: 'db-9-sharding',
    trackId: 'database',
    tier: 'advanced',
    order: 9,
    title: 'Horizontal Sharding & Read Replicas',
    subtitle: 'Scale beyond a single database machine when writes exceed 1 server',
    estimatedMinutes: 5,
    xpReward: 250,
    lesson: [
      {
        title: 'Read Replicas vs. Horizontal Sharding',
        badge: 'Massive Scale',
        body: 'First scale READS with **Read Replicas** (async copies of Primary). When WRITES or storage exceed what ONE primary server can handle, use **Horizontal Sharding**: split rows across independent DB servers (`Shard 0`, `Shard 1`, `Shard 2`) using a **Shard Key** (e.g., `hash(tenant_id) % N` or Consistent Hashing).',
        diagram: {
          nodes: [
            { id: 'rt', label: 'Shard Router', sub: 'hash(user_id) → Shard', tone: 'violet' },
            { id: 's1', label: 'Shard 1 (Primary + Replica)', sub: 'Users A–M', tone: 'blue' },
            { id: 's2', label: 'Shard 2 (Primary + Replica)', sub: 'Users N–Z', tone: 'emerald' },
          ],
          flow: 'Shard linearly scales WRITES & storage · Trade-off: cross-shard JOINs & transactions are hard!',
        },
        pitfall: 'Picking a bad Shard Key (like `country` or `created_at`) creates a **Hot Shard** where 90% of traffic hits 1 machine while other shards sit idle!',
        takeaway: 'Scale order: Indexes → Cache → Read Replicas → Partitioning → Sharding (last resort, pick a high-cardinality Shard Key!).',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your global chat app handles 12,000 queries/sec (heavy reads AND heavy writes!) on a single Primary DB that is melting at 350ms latency. Reach ≤ 35ms latency, ≥ 8000 req/s, and ≥ 99.95% availability within $550/mo.',
      baseMetrics: { latencyMs: 350, throughputRps: 1000, availabilityPct: 99.0, cost: 120 },
      targets: { maxLatencyMs: 35, minThroughputRps: 8000, minAvailabilityPct: 99.95, maxCost: 550 },
      maxNodes: 4,
      requiredNodeIds: ['shard-router', 'shards', 'read-replicas'],
      forbiddenNodeIds: ['hot-shard'],
      flowLabels: ['App', 'Consistent-Hash Shard Router', 'Shards (Primary + Read Replicas)'],
      availableNodes: [
        {
          id: 'shard-router',
          label: 'Consistent-Hash Shard Router (by tenant_id)',
          category: 'Routing',
          icon: 'globe',
          cost: 60,
          latencyDelta: -30,
          throughputBonus: 1000,
          availabilityBonus: 0.25,
          description: 'Distributes writes evenly by high-cardinality tenant_id.',
        },
        {
          id: 'shards',
          label: '4 Horizontal DB Shards (Primaries)',
          category: 'Write Scale',
          icon: 'db',
          cost: 220,
          latencyDelta: -180,
          throughputBonus: 4000,
          availabilityBonus: 0.35,
          description: '4× write throughput & smaller B-Tree indexes that fit in RAM.',
        },
        {
          id: 'read-replicas',
          label: 'Read Replicas + Redis Cache',
          category: 'Read Scale',
          icon: 'cache',
          cost: 130,
          latencyDelta: -115,
          throughputBonus: 3000,
          availabilityBonus: 0.38,
          description: 'Offloads heavy read traffic & provides instant failover standbys.',
        },
        {
          id: 'hot-shard',
          label: 'Shard by `created_at` Date',
          category: 'Anti-Pattern',
          icon: 'db',
          cost: 150,
          latencyDelta: 20,
          throughputBonus: 200,
          availabilityBonus: 0,
          description: '100% of today’s writes still slam ONE hot shard!',
        },
      ],
    },
    hints: [
      'Avoid sharding by `created_at` (causes a single Hot Shard for all new writes!).',
      'Combine Consistent-Hash Shard Router + 4 Horizontal DB Shards + Read Replicas + Redis Cache.',
    ],
    ahaCard: {
      headline: 'Read Replicas Scale Reads · Sharding Scales Writes',
      mentalModel: 'Always exhaust Indexes, Caching, and Read Replicas before Sharding — and choose a high-cardinality Shard Key to prevent Hot Shards.',
      whenToUse: 'Massive multi-tenant SaaS, chat platforms, and write-heavy systems exceeding single-node DB limits.',
    },
  },
];
