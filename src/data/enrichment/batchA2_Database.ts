import { LevelEnrichment } from './types';

export const BATCH_A2_DATABASE_ENRICHMENT: Record<string, LevelEnrichment> = {
  'db-1-sql-joins': {
    extraSlides: [
      {
        title: 'Production SQL Lab: The `LEFT JOIN` + `WHERE` Silent Data-Loss Bug',
        badge: 'Use The Index, Luke!',
        body: 'In production analytics & billing reports, the single most common SQL bug is placing a right-table filter inside `WHERE` instead of `ON` during a `LEFT JOIN` — silently dropping every customer who has 0 matching orders! Also compare `Hash Join` vs. `Nested Loop` vs. `Merge Join` chosen by the PostgreSQL query planner:',
        comparison: {
          language: 'sql',
          badTitle: 'Silent Bug: Right-Table Filter in WHERE Kills LEFT JOIN!',
          badCode: `SELECT c.id, c.email, COUNT(o.id) AS paid_orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'PAID' -- BUG: NULL = 'PAID' is UNKNOWN -> drops 0-order users!
GROUP BY c.id, c.email;`,
          goodTitle: 'Senior Fix: Filter Right Table Inside ON Clause',
          goodCode: `SELECT c.id, c.email, COUNT(o.id) AS paid_orders
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
 AND o.status = 'PAID'  -- Preserves customers with 0 paid orders (COUNT = 0)!
GROUP BY c.id, c.email;`,
          whyItMatters: '`COUNT(*)` on a `LEFT JOIN` counts `1` for unmatched `NULL` rows! Always use `COUNT(o.id)` (which ignores `NULL`s) to get an accurate `0`.',
        },
        tradeoffs: {
          title: 'Physical Join Algorithms in PostgreSQL / MySQL',
          headers: ['Join Strategy', 'How Planner Executes It', 'Best When'],
          rows: [
            ['**Nested Loop**', 'For each outer row, B-Tree index-seek inner table', 'Small outer set (<1,000 rows) + indexed inner join column'],
            ['**Hash Join**', 'Build in-memory hash table on smaller side, probe larger side', 'Large unindexed or full-table analytic joins fitting in `work_mem`'],
            ['**Merge Join**', 'Zip two pre-sorted streams in O(N + M)', 'Both inputs already sorted by B-Tree index on the join key'],
          ],
        },
        quickCheck: {
          question: 'On a `LEFT JOIN`, why does `COUNT(*)` return `1` instead of `0` for a customer who has ZERO orders?',
          options: [
            {
              id: 'star',
              label: '`COUNT(*)` counts every output row (including the `NULL`-padded LEFT JOIN row), whereas `COUNT(o.id)` counts only non-NULL order IDs!',
              why: 'Classic senior SQL interview catch! Always write `COUNT(right_table.pk)` on `LEFT JOIN` aggregations.',
            },
            {
              id: 'pgbug',
              label: 'PostgreSQL indexes start counting at 1 instead of 0',
              why: 'Aggregates start at 0 — `COUNT(*)` counts the row itself rather than non-null column values.',
            },
          ],
          correctId: 'star',
        },
        takeaway: 'Filter `LEFT JOIN` right-side columns in `ON`, aggregate with `COUNT(right.id)`, and know Nested Loop vs. Hash Join.',
      },
    ],
    qaRubric: {
      weakAnswer: 'LEFT JOIN keeps left rows and WHERE filters the result.',
      rubric: [
        'Explained three-valued SQL logic (`NULL = value` evaluates to `UNKNOWN`, filtering out unmatched rows)',
        'Placed right-table predicate in `ON` vs. left-table predicate in `WHERE`',
        'Noted `COUNT(o.id)` vs. `COUNT(*)` trap on NULL-extended rows',
      ],
    },
    references: [
      { label: 'PostgreSQL Docs — Table Expressions & JOIN Clauses', url: 'https://www.postgresql.org/docs/current/queries-table-expressions.html' },
      { label: 'Use The Index, Luke! — Join Operations (Nested Loops, Hash, Sort-Merge)', url: 'https://use-the-index-luke.com/sql/join' },
    ],
  },

  'db-2-normalization': {
    extraSlides: [
      {
        title: 'OLTP 3NF vs. Read-Optimized Materialized Views & JSONB',
        badge: 'DDIA Schema Craft',
        body: 'In modern PostgreSQL, you don’t have to jump straight to MongoDB for semi-structured attributes, nor suffer 7-table JOINs on hot dashboards! Keep core transactional entities in **3NF**, use **`JSONB`** for variable metadata, and use **`REFRESH MATERIALIZED VIEW CONCURRENTLY`** for pre-joined read dashboards.',
        comparison: {
          language: 'sql',
          badTitle: 'Write-Anomaly Schema (Duplicated Mutable Customer Name & Live Price Lookup)',
          badCode: `CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  customer_email TEXT, -- Mutable! Stale when user updates email!
  product_id BIGINT REFERENCES products(id)
  -- Missing unit_price_cents snapshot! Price edits corrupt past receipts!
);`,
          goodTitle: '3NF Live References + Immutable Financial Snapshot',
          goodCode: `CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id),
  product_id BIGINT NOT NULL REFERENCES products(id),
  unit_price_cents BIGINT NOT NULL, -- Immutable historical fact!
  product_title_snapshot TEXT NOT NULL
);`,
          whyItMatters: 'Ask one question per column: *"If the source entity changes tomorrow, should old rows change too?"* If YES → Foreign Key (3NF). If NO → Snapshot column!',
        },
        tradeoffs: {
          title: 'Normalization vs. Denormalization Trade-Offs',
          headers: ['Approach', 'Write Path', 'Read Path & Best Use'],
          rows: [
            ['**Strict 3NF**', 'Fast single-row updates, zero anomalies', 'Requires JOINs · Default for core OLTP tables'],
            ['**Denormalized Counter / Column**', 'Extra trigger / app sync on every write', 'O(1) single-row read (`post.comment_count`)'],
            ['**Materialized View (`CONCURRENTLY`)**', 'Zero impact on live OLTP writes!', 'Pre-computed analytics refreshed every 1–5m'],
          ],
        },
        quickCheck: {
          question: 'A user changes their home address today. Should orders shipped 2 years ago show the NEW address or the OLD address?',
          options: [
            {
              id: 'old',
              label: 'The OLD address! Shipping address on a completed order is an immutable historical snapshot, not a live FK to `users.current_address`',
              why: 'Exact! Auditing, tax, and customer support require preserving the exact address where the package was delivered.',
            },
            {
              id: 'new',
              label: 'The NEW address via Foreign Key so 3NF is never violated',
              why: 'Referencing current address mutates historical shipping & tax records — a classic domain modeling bug!',
            },
          ],
          correctId: 'old',
        },
        takeaway: 'Normalize mutable entities (3NF); snapshot immutable historical facts (price/address at purchase).',
      },
    ],
    qaRubric: {
      weakAnswer: '3NF removes duplicate columns; denormalization duplicates columns for speed.',
      rubric: [
        'Defined 1NF (atomic), 2NF (full key dependency), and 3NF (no transitive dependency)',
        'Distinguished mutable live references from immutable historical snapshots',
        'Mentioned Materialized Views / read caches before denormalizing core OLTP tables',
      ],
    },
    references: [
      { label: 'PostgreSQL Docs — Materialized Views (`REFRESH CONCURRENTLY`)', url: 'https://www.postgresql.org/docs/current/rules-materializedviews.html' },
      { label: 'Designing Data-Intensive Applications (DDIA) — Data Models', url: 'https://dataintensive.net/' },
    ],
  },

  'db-3-nosql-models': {
    extraSlides: [
      {
        title: 'Storage Engines Under the Hood: B+Tree vs. LSM-Tree',
        badge: 'DDIA Ch. 3 Internals',
        body: 'Why does Cassandra / ScyllaDB / RocksDB ingest 500k writes/sec per node while PostgreSQL excels at transactional reads and ACID joins? Because of their **on-disk storage engine**:\n• **B+Tree (Postgres, MySQL InnoDB)**: Fixed 8KB/16KB pages updated in-place + WAL → predictable fast reads (`O(log n)`), higher random-write I/O amplification.\n• **LSM-Tree (Cassandra, RocksDB, HBase)**: Sequential WAL + in-memory sorted `MemTable` flushed into immutable `SSTables` + background compaction + **Bloom Filters** to skip SSTables missing a key!',
        comparison: {
          language: 'sql',
          badTitle: 'Anti-Pattern: Relational 5-Collection Joins Simulated Inside MongoDB App Loop',
          badCode: `// App-side N+1 pseudo-join without multi-shard ACID guarantees!
const orders = await db.orders.find({ userId }).toArray();
for (const o of orders) {
  o.items = await db.items.find({ orderId: o._id }).toArray();
  o.ledger = await db.ledgers.findOne({ txId: o.txId });
}`,
          goodTitle: 'Access-Pattern Driven Aggregate Document (or Relational SQL for Ledgers!)',
          goodCode: `// Document DB: Embed bounded 1-to-few data read together atomically!
{
  "_id": "ord_9921",
  "userId": "u_42",
  "items": [{ "sku": "KB-1", "qty": 1, "priceCents": 12900 }],
  "shippingSnapshot": { "city": "Tokyo", "zip": "100-0001" }
}`,
          whyItMatters: 'In Document DBs, embed **bounded** 1-to-few children read together; reference **unbounded** 1-to-millions (like comments on a celebrity post) so documents never hit MongoDB’s 16MB BSON limit!',
        },
        tradeoffs: {
          title: 'Storage Engine & Data Model Matrix',
          headers: ['Engine / Store', 'Disk Structure', 'Sweet Spot & Trade-Off'],
          rows: [
            ['**PostgreSQL / MySQL**', 'B+Tree + WAL + MVCC', 'Strong ACID, complex JOINs, secondary indexes; vertical write ceiling'],
            ['**MongoDB / Document**', 'WiredTiger B-Tree', 'Self-contained JSON aggregates; avoid cross-collection joins & >16MB arrays'],
            ['**Cassandra / ScyllaDB**', 'LSM-Tree + SSTables + Bloom Filter', 'Massive linear write scale & multi-DC AP; no joins, query by Partition Key only'],
          ],
        },
        quickCheck: {
          question: 'In an LSM-Tree database (Cassandra/RocksDB), how does a point read avoid checking 50 immutable SSTable files on disk for a key that doesn’t exist?',
          options: [
            {
              id: 'bloom',
              label: 'Each SSTable keeps an in-memory Bloom Filter — if it says "definitely not present", that SSTable file is skipped with 0 disk I/O!',
              why: 'Exact DDIA Ch. 3 answer! Bloom Filters + Leveled/Size-Tiered Compaction keep LSM reads fast.',
            },
            {
              id: 'scan50',
              label: 'It binary-searches all 50 SSTables on disk on every single read',
              why: 'Without Bloom Filters, negative lookups would indeed hit 50 files — Bloom Filters eliminate ~99% of unnecessary disk seeks!',
            },
          ],
          correctId: 'bloom',
        },
        takeaway: 'B+Trees win on transactional reads & joins; LSM-Trees + Bloom Filters win on massive sequential write ingestion.',
      },
    ],
    qaRubric: {
      weakAnswer: 'SQL has schemas and doesn’t scale; NoSQL is schemaless and scales infinitely.',
      rubric: [
        'Contrasted B+Tree in-place page updates vs. LSM-Tree append-only MemTable/SSTables',
        'Explained Bloom Filters & Compaction in LSM engines',
        'Matched model to access patterns (ACID joins vs. bounded document vs. wide-column time-series)',
      ],
    },
    references: [
      { label: 'DDIA Chapter 3 — Storage and Retrieval (B-Trees vs. LSM-Trees)', url: 'https://dataintensive.net/' },
      { label: 'MongoDB Docs — Data Model Design (Embedding vs. Referencing)', url: 'https://www.mongodb.com/docs/manual/core/data-model-design/' },
    ],
  },

  'db-4-indexes': {
    extraSlides: [
      {
        title: 'Covering Indexes (`INCLUDE`), Partial Indexes & Index Selectivity',
        badge: 'Use The Index, Luke! Deep Dive',
        body: 'A standard index seek still does a **Heap Fetch** (random disk I/O to read the table row). In PostgreSQL, adding **`INCLUDE (total, email)`** creates a **Covering Index** enabling an **Index-Only Scan** (0 heap fetches when the Visibility Map marks the page all-visible)! And if 99% of orders are `ARCHIVED` and your app only queries `PENDING` orders, a **Partial Index** is 100× smaller and fits completely in RAM!',
        comparison: {
          language: 'sql',
          badTitle: 'Bloated Full Index + Extra Heap Lookups (480 MB Index)',
          badCode: `-- Indexes 99% archived rows nobody queries & still fetches heap for total_cents!
CREATE INDEX idx_orders_status
  ON orders (created_at, tenant_id, status); -- Range column first breaks equality seek!`,
          goodTitle: 'Partial Covering Composite Index (6 MB in RAM · Index-Only Scan!)',
          goodCode: `-- Equality first, Range last + INCLUDE payload + Partial filter!
CREATE INDEX CONCURRENTLY idx_orders_active_cover
  ON orders (tenant_id, created_at DESC)
  INCLUDE (total_cents)
  WHERE status = 'PENDING';`,
          whyItMatters: 'Notice 4 senior optimizations in 4 lines: `CONCURRENTLY` (zero write lock), `(equality, range DESC)` (avoids sort!), `INCLUDE` (Index-Only Scan), and `WHERE` (Partial Index 99% smaller)!',
        },
        tradeoffs: {
          title: 'PostgreSQL Index Types Matrix',
          headers: ['Index Type', 'Internal Structure', 'Exact Production Use Case'],
          rows: [
            ['**B-Tree (Default)**', 'Balanced sorted page tree', '`=`, `<`, `<=`, `BETWEEN`, `ORDER BY`, `LIKE \'abc%\'`'],
            ['**GIN (Generalized Inverted)**', 'Key/token → posting list of row IDs', '`JSONB` containment (`@>`), full-text search (`tsvector`), arrays'],
            ['**BRIN (Block Range Index)**', 'Min/Max summary per physical disk block', 'Tiny (1000× smaller!) index on naturally append-ordered `created_at` logs'],
          ],
        },
        quickCheck: {
          question: 'Why can’t a standard B-Tree index accelerate `WHERE email LIKE \'%@gmail.com\'` (leading wildcard)?',
          options: [
            {
              id: 'prefix',
              label: 'B-Trees sort strings left-to-right; a leading `%` has no leftmost prefix! Fix: index `reverse(email)` or use a trigram `pg_trgm` GIN index',
              why: 'Brilliant! Indexing `reverse(email)` turns `LIKE \'%@gmail.com\'` into `reverse(email) LIKE reverse(\'@gmail.com\') || \'%\'` — restoring a fast B-Tree prefix range scan!',
            },
            {
              id: 'varchar',
              label: 'B-Trees only work on `BIGINT` columns, never `TEXT` columns',
              why: 'B-Trees index `TEXT` easily for equality and prefix matches (`LIKE \'ada%\'`).',
            },
          ],
          correctId: 'prefix',
        },
        takeaway: 'Equality first, Range/Sort second, `INCLUDE` for Index-Only Scans, Partial `WHERE` for skewed active subsets, and GIN for `JSONB`/trigrams.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Add an index on every column used in WHERE clauses.',
      rubric: [
        'Applied Equality → Range → INCLUDE (Covering Index) ordering',
        'Recommended Partial Index (`WHERE status = ...`) for skewed active subsets',
        'Knew GIN (`JSONB`/full-text) & BRIN (append-only time-series) beyond plain B-Tree',
      ],
    },
    references: [
      { label: 'Use The Index, Luke! — Concatenated & Covering Indexes', url: 'https://use-the-index-luke.com/sql/where-clause/the-equals-operator/concatenated-keys' },
      { label: 'PostgreSQL Docs — Index-Only Scans and Covering Indexes', url: 'https://www.postgresql.org/docs/current/indexes-index-only-scans.html' },
    ],
  },

  'db-5-query-optimization': {
    extraSlides: [
      {
        title: 'Reading Real `EXPLAIN (ANALYZE, BUFFERS)` Output Like a Principal DBA',
        badge: 'EXPLAIN Mastery',
        body: 'Always run `EXPLAIN (ANALYZE, BUFFERS)` (never bare `EXPLAIN`, which only shows guesses!). Three red flags to spot immediately:\n1) **Estimated rows vs. Actual rows off by 100×** (`rows=5` vs `actual rows=98,400`) → stale table statistics (`ANALYZE table`) causing a disastrous Nested Loop!\n2) **`Buffers: shared read=48200`** → cold disk reads instead of RAM cache (`shared hit`)!\n3) **`Sort Method: external merge Disk: 128400kB`** → sort spilled to disk because `work_mem` was too small or an index didn’t match `ORDER BY`!',
        comparison: {
          language: 'sql',
          badTitle: 'Deep OFFSET Pagination + Non-SARGable Filter (3,920ms · 48k Buffers Read)',
          badCode: `-- Scans & discards 200,000 rows on disk!
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM events
WHERE LOWER(actor_email) = 'ada@acme.io'
ORDER BY created_at DESC
OFFSET 200000 LIMIT 25;`,
          goodTitle: 'Expression Index + Keyset Cursor Pagination (0.9ms · 4 Buffers Hit!)',
          goodCode: `CREATE INDEX CONCURRENTLY idx_events_email_cursor
  ON events (LOWER(actor_email), created_at DESC, id DESC);

SELECT id, event_type, created_at FROM events
WHERE LOWER(actor_email) = 'ada@acme.io'
  AND (created_at, id) < ('2026-11-01T10:00:00Z', 948120)
ORDER BY created_at DESC, id DESC LIMIT 25;`,
          whyItMatters: 'Notice two senior techniques: an **Expression Index** on `LOWER(actor_email)` makes case-insensitive lookup SARGable, and **Keyset `(created_at, id)` pagination** stays `0.9ms` even on page 50,000!',
        },
        tradeoffs: {
          title: 'Fixing Common Query Bottlenecks',
          headers: ['EXPLAIN Symptom', 'Root Cause', 'Production Fix'],
          rows: [
            ['`Seq Scan` despite index', 'Function on column (`LOWER(col)`), type mismatch, or >15% rows matched', 'Rewrite SARGable predicate or create Expression Index'],
            ['`Sort Method: external merge Disk`', 'Unindexed `ORDER BY` spilling `work_mem`', 'Match composite index suffix to `ORDER BY` direction'],
            ['1,001 fast queries (`0.4ms` each = `400ms`)', 'ORM **N+1 Query** inside application loop', '`WHERE id = ANY($1)` batch fetch or single `JOIN`'],
          ],
        },
        quickCheck: {
          question: 'Why is running `EXPLAIN ANALYZE DELETE FROM orders WHERE ...` on production dangerous unless wrapped carefully?',
          options: [
            {
              id: 'exec',
              label: '`EXPLAIN ANALYZE` ACTUALLY EXECUTES the `DELETE`! Always wrap mutating queries in `BEGIN; EXPLAIN (ANALYZE, BUFFERS) ...; ROLLBACK;`',
              why: 'Lifesaving DBA rule! `EXPLAIN` alone plans without running; `EXPLAIN ANALYZE` truly executes the statement and mutates rows unless rolled back!',
            },
            {
              id: 'readonly',
              label: '`EXPLAIN ANALYZE` runs in dry-run simulation mode and never modifies data',
              why: 'Dangerous myth — `ANALYZE` executes the real plan to measure actual timings and buffer hits!',
            },
          ],
          correctId: 'exec',
        },
        takeaway: 'Inspect `BUFFERS` and `estimated vs. actual rows`, replace deep `OFFSET` with `(ts, id)` cursors, and wrap mutating `EXPLAIN ANALYZE` in `BEGIN ... ROLLBACK`.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Run EXPLAIN and add an index if you see a Full Table Scan.',
      rubric: [
        'Used `EXPLAIN (ANALYZE, BUFFERS)` and checked `shared hit` vs `shared read`',
        'Checked planner cardinality estimate mismatch (`rows` vs `actual rows`)',
        'Replaced `OFFSET N` with Keyset `(created_at, id)` cursor pagination',
        'Addressed SARGability / Expression Indexes and ORM N+1 queries',
      ],
    },
    references: [
      { label: 'PostgreSQL Docs — Using EXPLAIN (ANALYZE, BUFFERS)', url: 'https://www.postgresql.org/docs/current/using-explain.html' },
      { label: 'Use The Index, Luke! — We Need Tool Support for Keyset Pagination', url: 'https://use-the-index-luke.com/no-offset' },
    ],
  },

  'db-6-transactions': {
    extraSlides: [
      {
        title: 'Concurrency Anomalies Matrix & PostgreSQL MVCC Internals',
        badge: 'DDIA Ch. 7 Deep Dive',
        body: 'PostgreSQL implements isolation via **MVCC (Multi-Version Concurrency Control)**: `UPDATE` actually inserts a new tuple version (`xmin = current_txid`) and marks the old tuple’s `xmax`! Readers never block writers and writers never block readers — **BUT** `Read Committed` (Postgres default!) still allows **Lost Updates** and **Non-Repeatable Reads**, while `Repeatable Read` still allows **Write Skew**!',
        comparison: {
          language: 'sql',
          badTitle: 'Lost Update Bug Under Default Read Committed Isolation!',
          badCode: `-- Two concurrent requests both read balance = 100 in app code:
BEGIN;
SELECT balance FROM wallets WHERE id = 7; -- Both read 100!
-- App computes 100 - 40 = 60 in both threads...
UPDATE wallets SET balance = 60 WHERE id = 7; -- One debit vanishes!
COMMIT;`,
          goodTitle: 'Atomic In-Place Decrement (or SELECT ... FOR UPDATE)',
          goodCode: `-- Atomic single-statement guard: Postgres re-evaluates row after lock wait!
UPDATE wallets
   SET balance = balance - 40
 WHERE id = 7
   AND balance >= 40
RETURNING balance; -- Zero lost updates, zero overdraws!`,
          whyItMatters: 'Also watch **MVCC Bloat**: long-running idle-in-transaction sessions hold back the global `xmin` horizon, preventing `AUTOVACUUM` from cleaning dead tuples across the entire database!',
        },
        tradeoffs: {
          title: 'SQL Isolation Levels vs. Concurrency Anomalies (Postgres Behavior)',
          headers: ['Isolation Level', 'Anomalies Prevented', 'Anomalies Still Possible / Cost'],
          rows: [
            ['**Read Committed** *(PG Default)*', 'Dirty Reads, Dirty Writes', 'Non-Repeatable Read, Lost Update, Write Skew'],
            ['**Repeatable Read** *(Snapshot)*', 'Above + Non-Repeatable Read & Lost Update (aborts on conflict!)', '**Write Skew** across disjoint rows (`40001` retry needed)'],
            ['**Serializable** *(SSI)*', '**All anomalies** including Write Skew', 'Highest `40001` serialization retry rate under contention'],
          ],
        },
        quickCheck: {
          question: 'Why must applications using `REPEATABLE READ` or `SERIALIZABLE` in PostgreSQL wrap transactions in a retry loop?',
          options: [
            {
              id: '40001',
              label: 'When Postgres detects a concurrent write/serialization conflict, it aborts one transaction with SQLSTATE `40001` (`serialization_failure`), expecting the client to retry!',
              why: 'Exact! Snapshot/SSI isolation avoids pessimistic read locks by aborting conflicting commits — retries make it transparent.',
            },
            {
              id: 'net',
              label: 'Postgres drops TCP connections after every `SERIALIZABLE` commit',
              why: 'Connections stay open cleanly — retries are specifically for `40001` serialization conflict aborts.',
            },
          ],
          correctId: '40001',
        },
        takeaway: 'Know MVCC (`xmin`/`xmax` + `AUTOVACUUM`), never leave `idle in transaction` connections open, and retry `40001` under `REPEATABLE READ` / `SERIALIZABLE`.',
      },
    ],
    qaRubric: {
      weakAnswer: 'ACID means Atomic, Consistent, Isolated, Durable, and transactions prevent all race conditions automatically.',
      rubric: [
        'Knew Postgres defaults to `Read Committed` (which still permits Lost Updates on read-modify-write)',
        'Explained MVCC tuple versioning (`xmin`/`xmax`) & `AUTOVACUUM` dead-tuple cleanup',
        'Distinguished Lost Update (same row) from Write Skew (disjoint rows requiring `SERIALIZABLE` or `FOR UPDATE`)',
      ],
    },
    references: [
      { label: 'PostgreSQL Docs — Transaction Isolation & Concurrency Control', url: 'https://www.postgresql.org/docs/current/transaction-iso.html' },
      { label: 'DDIA Chapter 7 — Transactions (Weak Isolation Levels & Write Skew)', url: 'https://dataintensive.net/' },
    ],
  },

  'db-7-locks-deadlocks': {
    extraSlides: [
      {
        title: 'Zero-Downtime DDL Migrations & `SKIP LOCKED` Worker Queues',
        badge: 'Production DBA Playbook',
        body: 'Even a fast `ALTER TABLE orders ADD CONSTRAINT ...` can queue behind a slow 30-second analytics query — and while that `ACCESS EXCLUSIVE` DDL lock waits in the queue, **EVERY new SELECT and INSERT queues behind it**, causing a total site outage! Always set **`SET lock_timeout = \'2s\'`** in migration scripts so DDL fails fast and retries instead of taking down production!',
        comparison: {
          language: 'sql',
          badTitle: 'Outage Migration: Unbounded Lock Wait + Full Table Validation Scan',
          badCode: `-- Blocks ALL reads & writes if queued behind a long query!
ALTER TABLE orders
  ADD CONSTRAINT fk_orders_user
  FOREIGN KEY (user_id) REFERENCES users(id); -- Scans 80M rows under lock!`,
          goodTitle: 'Zero-Downtime Migration: `lock_timeout` + `NOT VALID` + Separate Validate',
          goodCode: `SET lock_timeout = '2s';
-- Step 1: Instant metadata lock (<5ms), enforces FK on NEW writes immediately!
ALTER TABLE orders
  ADD CONSTRAINT fk_orders_user
  FOREIGN KEY (user_id) REFERENCES users(id) NOT VALID;
-- Step 2: Validates existing 80M rows online WITHOUT blocking reads or writes!
ALTER TABLE orders VALIDATE CONSTRAINT fk_orders_user;`,
          whyItMatters: '`ADD CONSTRAINT ... NOT VALID` + `VALIDATE CONSTRAINT` (and `CREATE INDEX CONCURRENTLY`) are mandatory Staff-level PostgreSQL skills for zero-downtime deployments.',
        },
        tradeoffs: {
          title: 'PostgreSQL Row-Locking Modes Compared',
          headers: ['SQL Lock Clause', 'Behavior Under Contention', 'Ideal Pattern'],
          rows: [
            ['`FOR UPDATE`', 'Blocks waiting for concurrent row lock to commit', 'Bank balance / strict serialized row mutation'],
            ['`FOR UPDATE NOWAIT`', 'Fails immediately with error if row is locked', 'Interactive UI edits where fast failure beats thread exhaustion'],
            ['`FOR UPDATE SKIP LOCKED`', 'Skips locked rows and grabs the next free row!', 'High-throughput Postgres job queue / Transactional Outbox workers'],
          ],
        },
        quickCheck: {
          question: 'Why does a 5-millisecond `ALTER TABLE` cause a 3-minute total READ+WRITE outage when a 3-minute reporting `SELECT` is currently running on that table?',
          options: [
            {
              id: 'queue',
              label: '`ALTER TABLE` requests `ACCESS EXCLUSIVE` and waits behind the `SELECT`; PostgreSQL queues ALL subsequent `SELECT`s and `INSERT`s behind the waiting `ALTER TABLE`!',
              why: '100% accurate! Lock-queue head-of-line blocking is why every production migration MUST set `SET lock_timeout = \'2s\'`!',
            },
            {
              id: 'cpu',
              label: '`ALTER TABLE` uses 100% CPU compiling SQL syntax',
              why: 'Syntax parsing takes microseconds — the outage is pure lock-queue head-of-line blocking!',
            },
          ],
          correctId: 'queue',
        },
        takeaway: 'Always set `lock_timeout` in migrations, use `CREATE INDEX CONCURRENTLY`, add constraints `NOT VALID` then `VALIDATE`, and use `SKIP LOCKED` for DB queues.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Run migrations at midnight when traffic is lower.',
      rubric: [
        'Explained `ACCESS EXCLUSIVE` lock-queue blocking behind long-running `SELECT`s (`SET lock_timeout`)',
        'Used `CREATE INDEX CONCURRENTLY` and `ADD CONSTRAINT ... NOT VALID` + `VALIDATE`',
        'Enforced canonical ascending ID lock ordering & short transactions (no HTTP calls inside `BEGIN..COMMIT`)',
      ],
    },
    references: [
      { label: 'PostgreSQL Docs — Explicit Locking & Lock Modes', url: 'https://www.postgresql.org/docs/current/explicit-locking.html' },
      { label: 'Braintree / GitLab DBA Guide — Zero-Downtime Postgres Migrations', url: 'https://docs.gitlab.com/ee/development/database/avoiding_downtime_in_migrations.html' },
    ],
  },

  'db-8-partitioning': {
    extraSlides: [
      {
        title: 'Declarative Partitioning DDL & Zero-Lock `DETACH CONCURRENTLY`',
        badge: 'Postgres 14+ Internals',
        body: 'In modern PostgreSQL, declarative partitioning (`PARTITION BY RANGE / HASH / LIST`) routes `INSERT`s automatically and skips irrelevant child tables via **Partition Pruning** (both at plan time and execution time!). Even better: before dropping an old month’s partition, run **`ALTER TABLE ... DETACH PARTITION ... CONCURRENTLY`** so live queries never hit an `ACCESS EXCLUSIVE` lock!',
        comparison: {
          language: 'sql',
          badTitle: 'Massive Vacuum Bloat: Deleting 150M Expired Rows on Unpartitioned Table',
          badCode: `-- Locks rows for hours, bloats WAL by 80GB, leaves dead tuples on disk!
DELETE FROM audit_logs
WHERE created_at < '2025-01-01';
VACUUM FULL audit_logs; -- BLOCKS ALL READS & WRITES!`,
          goodTitle: 'Declarative Range Partition + Zero-Lock Concurrent Detach & Drop',
          goodCode: `CREATE TABLE audit_logs (
  id BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  payload JSONB,
  PRIMARY KEY (created_at, id) -- Partition key MUST be part of PK!
) PARTITION BY RANGE (created_at);

-- Retention: Detach online with zero read/write blocking, archive to S3, then drop!
ALTER TABLE audit_logs DETACH PARTITION audit_logs_2025_01 CONCURRENTLY;
DROP TABLE audit_logs_2025_01;`,
          whyItMatters: '`VACUUM FULL` rewrites the entire table under an `ACCESS EXCLUSIVE` lock (production outage!). Partition detaching reclaims 100GB of disk space in milliseconds with zero bloat.',
        },
        tradeoffs: {
          title: 'Choosing Range vs. List vs. Hash Partitioning',
          headers: ['Partition Strategy', 'Partition Key Example', 'Best Fit & Caveat'],
          rows: [
            ['**Range**', '`created_at` (monthly / daily)', 'Time-series logs, orders, instant retention drops; hot writes land on current month'],
            ['**List**', '`region_code` (`US`, `EU`, `APAC`)', 'Data residency / compliance isolation; watch uneven region sizes'],
            ['**Hash**', '`MOD(hash(tenant_id), 16)`', 'Spreads B-Tree index sizes evenly into RAM across 16 slices; no time-drop shortcut'],
          ],
        },
        quickCheck: {
          question: 'What happens if you create 10,000 tiny daily partitions on a PostgreSQL table and run a query missing the partition key?',
          options: [
            {
              id: 'plan-overhead',
              label: 'Planning time & memory explode as Postgres opens metadata/locks across all 10,000 child partitions! Keep partition counts reasonable (e.g., 12–100 monthly slices)',
              why: 'Crucial production lesson! Over-partitioning into thousands of tiny tables degrades planner latency and connection memory.',
            },
            {
              id: 'faster',
              label: 'More partitions always make every query faster linearly',
              why: 'Without partition pruning, scanning 10,000 separate B-Trees is far slower than scanning 12 monthly ones!',
            },
          ],
          correctId: 'plan-overhead',
        },
        takeaway: 'Partition tables >50–100GB into ~12–100 slices, include the partition key in PKs and `WHERE` clauses, and retire data via `DETACH PARTITION CONCURRENTLY`.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Partitioning splits a table across multiple servers to handle more writes.',
      rubric: [
        'Clarified Partitioning (single DB node physical sub-tables) vs. Sharding (multi-node horizontal scale)',
        'Noted Primary/Unique keys must include the Partition Key',
        'Highlighted `DETACH PARTITION CONCURRENTLY` vs. bloated `DELETE` + `VACUUM`',
      ],
    },
    references: [
      { label: 'PostgreSQL Docs — Table Partitioning & Best Practices', url: 'https://www.postgresql.org/docs/current/ddl-partitioning.html' },
      { label: 'DDIA Chapter 6 — Partitioning Key-Value & Relational Data', url: 'https://dataintensive.net/' },
    ],
  },

  'db-9-sharding': {
    extraSlides: [
      {
        title: 'Shard Key Selection, Scatter-Gather Traps & Read-Your-Own-Writes',
        badge: 'Staff Distributed Data',
        body: 'Sharding is a **one-way door** in operational complexity — exhaust Indexing, Connection Pooling (`PgBouncer`), Caching, Read Replicas, and Functional Service Splitting first! When you MUST shard (e.g., 100k+ writes/sec or 50TB+ OLTP via **Vitess / Citus / CockroachDB**), your **Shard Key** makes or breaks the system: co-locate a tenant’s or user’s data (`tenant_id`) so 99% of joins & transactions stay **single-shard**!',
        comparison: {
          language: 'typescript',
          badTitle: 'Stale Read-Replica Bug After User Updates Profile (Replication Lag!)',
          badCode: `await primaryDb.query("UPDATE users SET bio = $1 WHERE id = $2", [bio, uid]);
// User immediately redirects to /profile -> hits async Read Replica 80ms behind!
const profile = await replicaDb.query("SELECT * FROM users WHERE id = $1", [uid]);
// BUG: User sees their OLD bio and thinks Save failed!`,
          goodTitle: 'Read-Your-Own-Writes Routing Guard (Sticky Primary Window / WAL LSN)',
          goodCode: `await primaryDb.query("UPDATE users SET bio = $1 WHERE id = $2", [bio, uid]);
await redis.set(\`recent_write:\${uid}\`, "1", { EX: 5 }); // 5s lag guard!

// On Read: route the author to Primary for 5s; everyone else hits Read Replicas!
const db = (await redis.exists(\`recent_write:\${uid}\`)) ? primaryDb : replicaDb;
const profile = await db.query("SELECT * FROM users WHERE id = $1", [uid]);`,
          whyItMatters: 'Interviewers LOVE asking *"What breaks right after you add Read Replicas?"* Answering **Read-Your-Own-Writes consistency** + **sticky primary window or WAL LSN tracking** is an instant Senior/Staff hire signal!',
        },
        tradeoffs: {
          title: 'Sharding Key Strategies Compared',
          headers: ['Shard Key Choice', 'Write Distribution', 'Query & Hotspot Behavior'],
          rows: [
            ['`hash(user_id / tenant_id)`', 'Uniform across all shards', 'Single-shard user queries! Giant enterprise tenant ("whale") may need isolated shard'],
            ['Range on `created_at`', '100% of live writes slam **1 hot shard**!', 'Avoid for write-scaling! Every new insert hits today’s shard'],
            ['Directory / Lookup Table', 'Flexible custom placement (isolate VIP tenants)', 'Extra lookup hop (cache shard map aggressively in RAM!)'],
          ],
        },
        quickCheck: {
          question: 'In a multi-tenant B2B SaaS sharded by `hash(tenant_id)`, one Fortune-500 customer grows to 40% of total traffic ("Whale Tenant"). How do you isolate them without resharding everyone else?',
          options: [
            {
              id: 'dir',
              label: 'Use a cached Shard Directory mapping (`tenant_id → shard_id`) so you can migrate just that 1 Whale Tenant onto its own dedicated physical shard!',
              why: 'Exact pattern used by Notion, Figma, and Shopify Pods! Directory-based overrides give surgical isolation for whale tenants.',
            },
            {
              id: 'created',
              label: 'Re-shard the entire database by `created_at` timestamp instead',
              why: 'Sharding by timestamp routes 100% of current writes across ALL customers to a single hot shard!',
            },
          ],
          correctId: 'dir',
        },
        takeaway: 'Co-locate queries on a high-cardinality Shard Key (`tenant_id`), isolate whale tenants via directory overrides, and guard Read Replicas against Read-Your-Own-Writes lag.',
      },
    ],
    qaRubric: {
      weakAnswer: 'Split the database into 10 shards using user_id % 10 whenever queries get slow.',
      rubric: [
        'Listed pre-sharding ladder first (Indexes, PgBouncer, Redis, Read Replicas, Partitioning)',
        'Addressed Read-Your-Own-Writes consistency on async Read Replicas (LSN / sticky window)',
        'Analyzed Shard Key hotspots / Whale Tenants, scatter-gather queries, and Consistent Hashing rebalancing',
      ],
    },
    references: [
      { label: 'Notion Engineering — Sharding Postgres at Notion', url: 'https://www.notion.so/blog/sharding-postgres-at-notion' },
      { label: 'Figma Engineering — How Figma’s Databases Team Lived to Tell the Scale', url: 'https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/' },
    ],
  },
};
