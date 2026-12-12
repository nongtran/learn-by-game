import { Level } from '@/types/curriculum';

export const DEV_CRAFT_LEVELS: Level[] = [
  {
    id: 'dev-1-git-workflow',
    trackId: 'dev-craft',
    tier: 'basic',
    order: 1,
    title: 'Git Feature Branch & Clean History',
    subtitle: 'Branch, commit atomically, sync main, and open a clean PR',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Never Push Directly to `main`',
        badge: 'Git Fluency',
        body: 'Isolate every feature or bugfix on its own short-lived branch. Pulling latest `main` and rebasing/merging before opening a PR keeps diffs tiny and code reviews painless.',
        diagram: {
          nodes: [
            { id: 'm', label: 'main', sub: 'Always deployable', tone: 'emerald' },
            { id: 'f', label: 'feat/login', sub: 'Isolated commits', tone: 'blue' },
            { id: 'pr', label: 'PR + CI Checks', sub: 'Review → Squash Merge', tone: 'violet' },
          ],
          flow: 'Branch from main → Commit → Sync main → Push → Pull Request',
        },
        pitfall: 'Never run `git rebase` on a shared branch that teammates already pulled — it rewrites commit hashes!',
        takeaway: 'Keep `main` green: create a feature branch, sync with `main`, and merge via reviewed PR.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order the Git commands for a clean, conflict-safe feature branch workflow.',
      context: 'You are starting a new OAuth login feature on a team repository.',
      stages: [
        { id: 'g3', label: 'Stage & Commit Changes', command: 'git add . && git commit -m "feat: add oauth login"', durationSec: 2 },
        { id: 'g1', label: 'Sync Local Main', command: 'git checkout main && git pull origin main', durationSec: 3 },
        { id: 'g4', label: 'Push Feature Branch for PR', command: 'git push -u origin feat/oauth-login', durationSec: 2 },
        { id: 'g2', label: 'Create Feature Branch', command: 'git checkout -b feat/oauth-login', durationSec: 1 },
      ],
      correctOrder: ['g1', 'g2', 'g3', 'g4'],
      successOutput: [
        'Switched to main and fast-forwarded 3 commits',
        'Created branch feat/oauth-login',
        '[feat/oauth-login a91f2c] feat: add oauth login',
        'Remote PR ready: https://github.com/org/repo/pull/42',
      ],
    },
    hints: ['Always pull the latest `main` BEFORE creating your new feature branch.'],
    ahaCard: {
      headline: 'Pull Main → Branch → Commit → Push PR',
      mentalModel: 'Short-lived feature branches prevent merge hell and keep `main` always shippable.',
      whenToUse: 'Every single ticket, bugfix, or refactor on a team codebase.',
    },
  },
  {
    id: 'dev-2-clean-code',
    trackId: 'dev-craft',
    tier: 'basic',
    order: 2,
    title: 'Guard Clauses & Readable Functions',
    subtitle: 'Flatten deeply nested arrow-code into crystal-clear early returns',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Fail Fast with Guard Clauses',
        badge: 'Clean Code',
        body: 'Deeply nested `if { if { if { ... } } }` forces readers to hold 4 mental conditions in RAM. Guard clauses handle edge cases at the top and return early, leaving the happy path flat and obvious.',
        code: {
          language: 'typescript',
          caption: 'Guard Clauses vs Nested Pyramid',
          snippet: `function shipOrder(order?: Order) {
  if (!order) return 'No order';
  if (!order.isPaid) return 'Unpaid';
  if (order.items.length === 0) return 'Empty';
  return dispatch(order); // Flat, crystal-clear happy path!
}`,
        },
        takeaway: 'Return early on invalid/edge conditions so the main business logic stays unindented.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'TypeScript',
      prompt: 'Order the Guard Clauses so invalid states exit early before charging the customer.',
      blocks: [
        { id: 'c4', code: 'return chargeCard(user.card, cart.total);', comment: 'Happy path at root indentation' },
        { id: 'c2', code: 'if (cart.items.length === 0) throw new Error("Empty cart");', comment: 'Guard: cart must have items' },
        { id: 'c1', code: 'if (!user.isAuthenticated) throw new Error("Login required");', comment: 'Guard: check auth first' },
        { id: 'c3', code: 'if (!user.card.isValid) throw new Error("Invalid card");', comment: 'Guard: check payment method' },
      ],
      correctOrder: ['c1', 'c2', 'c3', 'c4'],
    },
    hints: ['Check authentication first, then cart contents, then card validity, then execute the charge last.'],
    ahaCard: {
      headline: 'Guard Clauses Kill Nested Arrow-Code',
      mentalModel: 'Validate and exit early at the top; keep the happy path at indentation level 1.',
      whenToUse: 'Any function with 2+ preconditions or validation checks.',
    },
  },
  {
    id: 'dev-3-solid',
    trackId: 'dev-craft',
    tier: 'intermediate',
    order: 3,
    title: 'SOLID: Single Responsibility & Open/Closed',
    subtitle: 'Decouple god-classes so features scale without breaking old code',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'S & O: The Two Highest-Leverage SOLID Rules',
        badge: 'Architecture Craft',
        body: 'Single Responsibility (SRP): a class should have only one reason to change (don’t mix SQL queries, PDF rendering, and SMTP emails in `InvoiceManager`). Open/Closed (OCP): open for extension (add a new DiscountStrategy), closed for modification.',
        diagram: {
          nodes: [
            { id: 'r', label: 'InvoiceRepo', sub: 'DB persistence only', tone: 'blue' },
            { id: 'p', label: 'PdfRenderer', sub: 'PDF layout only', tone: 'amber' },
            { id: 'e', label: 'EmailSender', sub: 'Delivery only', tone: 'emerald' },
          ],
          flow: 'Each class has 1 job → easy to unit test in isolation without mocking the universe',
        },
        takeaway: 'Split unrelated responsibilities and inject dependencies via constructor interfaces.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'TypeScript',
      prompt:
        'This `OrderService` violates Dependency Inversion & Open/Closed, making it impossible to unit test without hitting the real Stripe API! Spot the tightly-coupled line and fix it.',
      lines: [
        { num: 1, code: 'class OrderService {' },
        { num: 2, code: '  private gateway = new StripeLiveGateway();' },
        { num: 3, code: '  checkout(amount: number) {' },
        { num: 4, code: '    return this.gateway.charge(amount);' },
        { num: 5, code: '  }' },
        { num: 6, code: '}' },
      ],
      bugLineNum: 2,
      fixes: [
        {
          id: 'di',
          code: 'constructor(private readonly gateway: PaymentGateway) {}',
          explanation: 'Clean! Constructor Dependency Injection lets you swap Stripe, PayPal, or a MockGateway in tests.',
        },
        {
          id: 'static',
          code: 'private static gateway = new StripeLiveGateway();',
          explanation: 'Static global state makes testing even harder!',
        },
        {
          id: 'global',
          code: 'private gateway = window.stripe;',
          explanation: 'Hidden global dependencies create fragile, untestable code.',
        },
      ],
      correctFixId: 'di',
    },
    hints: ['Look at line 2: `OrderService` hard-codes `new StripeLiveGateway()` inside itself.'],
    ahaCard: {
      headline: 'Inject Dependencies — Don’t `new` Them Inside Business Logic',
      mentalModel: 'Pass interfaces through the constructor so production and test implementations plug in cleanly.',
      whenToUse: 'Any service talking to databases, payment gateways, clocks, or external HTTP APIs.',
    },
  },
  {
    id: 'dev-4-patterns',
    trackId: 'dev-craft',
    tier: 'intermediate',
    order: 4,
    title: 'Design Patterns: Strategy & Observer',
    subtitle: 'Swap algorithms at runtime and decouple event subscribers',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Strategy vs. Observer',
        badge: 'Design Patterns',
        body: 'Strategy encapsulates interchangeable algorithms (e.g., StandardShipping, ExpressShipping, FreeShipping) behind one interface. Observer lets a publisher emit an event (`OrderPlaced`) while independent listeners (Analytics, Email, Inventory) react automatically.',
        diagram: {
          nodes: [
            { id: 'st', label: 'Strategy', sub: '1-to-1 swappable algorithm', tone: 'blue' },
            { id: 'ob', label: 'Observer / Pub-Sub', sub: '1-to-many event listeners', tone: 'violet' },
          ],
          flow: 'Use Strategy to kill giant switch statements; use Observer to decouple side effects',
        },
        takeaway: 'Reach for patterns only when they remove real duplication or coupling — never for show.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Choose the right Design Pattern for two real-world engineering scenarios.',
      complexityBadge: 'Maintainable Design',
      steps: [
        {
          visualTitle: 'Scenario 1: Pricing engine has 9 nested `if (promoType === ...)` branches',
          items: [
            { label: 'BOGO', value: 'if', state: 'highlight' },
            { label: 'VIP 20%', value: 'else if', state: 'highlight' },
            { label: 'Holiday', value: 'else if', state: 'highlight' },
          ],
          question: 'Which pattern cleanly replaces this growing if/else chain?',
          options: [
            { id: 'strategy', label: 'Strategy Pattern', detail: 'Each promo implements `DiscountStrategy.apply(cart)`' },
            { id: 'singleton', label: 'Singleton Pattern', detail: 'Only restricts instance count — doesn’t fix branching' },
          ],
          correctOptionId: 'strategy',
          explanation: 'Strategy lets you add new promotions as separate small classes without touching the core checkout calculator.',
        },
        {
          visualTitle: 'Scenario 2: When a user signs up, trigger Welcome Email, Slack Alert, and CRM Sync',
          items: [
            { label: 'AuthService', value: 'Emits Event', state: 'active' },
            { label: 'Email', value: 'Sub 1', state: 'found' },
            { label: 'Slack', value: 'Sub 2', state: 'found' },
            { label: 'CRM', value: 'Sub 3', state: 'found' },
          ],
          question: 'Which pattern keeps `AuthService` completely unaware of Email, Slack, and CRM?',
          options: [
            { id: 'observer', label: 'Observer / Event Bus', detail: 'AuthService emits `UserRegistered`; listeners subscribe independently' },
            { id: 'builder', label: 'Builder Pattern', detail: 'Builder constructs complex objects step-by-step' },
          ],
          correctOptionId: 'observer',
          explanation: 'Observer decouples the core signup flow from every downstream notification or analytics hook.',
        },
      ],
    },
    hints: ['Interchangeable calculation = Strategy. Multiple independent reactions to an event = Observer.'],
    ahaCard: {
      headline: 'Strategy Swaps Behavior; Observer Broadcasts Events',
      mentalModel: 'Strategy = plug-in algorithm. Observer = radio broadcast with any number of listeners.',
      whenToUse: 'Pricing/routing rules (Strategy) and domain events/webhooks (Observer).',
    },
  },
  {
    id: 'dev-5-testing-pyramid',
    trackId: 'dev-craft',
    tier: 'advanced',
    order: 5,
    title: 'The Testing Pyramid & Fast Feedback',
    subtitle: 'Balance Unit, Integration, and E2E tests for speed + confidence',
    estimatedMinutes: 4,
    xpReward: 200,
    lesson: [
      {
        title: 'Fast Base, Thin Top',
        badge: 'Quality Engineering',
        body: 'Write many fast Unit Tests (ms) for pure business logic, focused Integration Tests (seconds) for DB/API boundaries, and a small suite of End-to-End (E2E) tests for critical user journeys (login, checkout).',
        diagram: {
          nodes: [
            { id: 'u', label: 'Unit Tests (70%)', sub: 'Milliseconds · Pure logic', tone: 'emerald' },
            { id: 'i', label: 'Integration (20%)', sub: 'Seconds · DB + API contracts', tone: 'blue' },
            { id: 'e', label: 'E2E Tests (10%)', sub: 'Minutes · Real browser flows', tone: 'amber' },
          ],
          flow: 'Inverted ice-cream cone (90% E2E) = slow, flaky CI pipelines that developers ignore',
        },
        takeaway: 'Catch logic bugs in milliseconds with Unit tests; verify wiring with Integration & critical-path E2E tests.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order the automated quality gates from fastest feedback to slowest so broken PRs fail in seconds, not 20 minutes.',
      context: 'Every pull request triggers this verification suite.',
      stages: [
        { id: 't3', label: 'Integration Tests (Testcontainers DB)', command: 'npm run test:integration', durationSec: 35 },
        { id: 't1', label: 'Static Typecheck & Lint', command: 'npm run lint && tsc --noEmit', durationSec: 4 },
        { id: 't4', label: 'Critical-Path E2E (Playwright)', command: 'npx playwright test checkout.spec.ts', durationSec: 90 },
        { id: 't2', label: 'Unit Test Suite (420 tests)', command: 'npm run test:unit', durationSec: 6 },
      ],
      correctOrder: ['t1', 't2', 't3', 't4'],
      successOutput: [
        'Lint & TypeScript: 0 errors (4s)',
        'Unit Tests: 420/420 passed (6s)',
        'Integration Tests: 28/28 passed (35s)',
        'E2E Checkout Flow: green (90s) — Ready to merge!',
      ],
    },
    hints: ['Fastest checks first: Lint/Types (4s) → Unit (6s) → Integration (35s) → E2E (90s).'],
    ahaCard: {
      headline: 'Fail Fast: Seconds Before Minutes',
      mentalModel: 'Run cheap static & unit checks first so developers get instant feedback before heavy E2E runs.',
      whenToUse: 'Every CI pipeline and local pre-push workflow.',
    },
  },
  {
    id: 'dev-6-debugging-incident',
    trackId: 'dev-craft',
    tier: 'advanced',
    order: 6,
    title: 'Production Memory Leak Investigation',
    subtitle: 'Spot unbounded caches and event listener leaks before OOM',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'The Classic Unbounded Map Leak',
        badge: 'Production Craft',
        body: 'Storing user sessions or responses in a plain global `Map` or `HashMap` without a max size (LRU eviction) or TTL causes RAM to climb linearly until the container crashes with OOMKilled (exit 137).',
        takeaway: 'Never put an unbounded in-memory Map in a long-running server — always bound size (LRU) + TTL.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'API Pods Restarting Every 6 Hours with OOMKilled (Exit 137)',
      severity: 'SEV-2',
      metrics: [
        { label: 'RSS Memory', value: 'Sawtooth → 4GB OOM', status: 'crit' },
        { label: 'Pod Restarts', value: '14 in 24h', status: 'crit' },
        { label: 'CPU', value: '22%', status: 'ok' },
        { label: 'Top Heap Retainer', value: 'GlobalCache Map (3.4GB)', status: 'crit' },
      ],
      logs: [
        '[WARN] Heap snapshot diff: `responseCache` Map holds 1,840,000 entries and never shrinks',
        '[ERROR] container "api" terminated: OOMKilled (exit code 137)',
      ],
      question: 'What is the root-cause fix for this memory leak?',
      actions: [
        {
          id: 'lru',
          label: 'Replace Unbounded Map with Bounded LRU Cache + TTL (or Redis)',
          command: 'new LRUCache({ max: 10_000, ttl: 5 * 60 * 1000 })',
          outcome: 'Memory plateaus cleanly at 280MB with zero OOMKilled restarts!',
        },
        {
          id: 'cron',
          label: 'Add a Cron Job to Restart Pods Every 4 Hours',
          command: '0 */4 * * * kubectl rollout restart deploy/api',
          outcome: 'Hides the leak temporarily and still drops active requests during traffic spikes!',
        },
        {
          id: 'ram',
          label: 'Upgrade Pod RAM from 4GB to 16GB',
          command: 'memory: 16Gi',
          outcome: 'Pods still crash — just every 24 hours instead of 6, at 4× the cloud bill!',
        },
      ],
      correctActionId: 'lru',
    },
    hints: ['A sawtooth memory graph climbing to OOM with a huge Map means entries are never evicted.'],
    ahaCard: {
      headline: 'Every In-Memory Cache Needs a Size Cap + TTL',
      mentalModel: 'Unbounded Map in a server = guaranteed memory leak over time.',
      whenToUse: 'Any memoization, caching, or session storage in Node.js, Java, or Go services.',
    },
  },
  {
    id: 'dev-7-hexagonal-clean-arch',
    trackId: 'dev-craft',
    tier: 'intermediate',
    order: 7,
    title: 'Hexagonal / Clean Architecture (Ports & Adapters)',
    subtitle: 'Keep core domain logic 100% free of SQL, HTTP, and framework coupling',
    estimatedMinutes: 6,
    xpReward: 175,
    lesson: [
      {
        title: 'Dependencies Must Point INWARD Toward the Domain',
        badge: 'Senior LLD / Architecture',
        body: 'In messy layered apps, `OrderService` imports HTTP `Request` objects, `@Entity` ORM annotations, and Stripe SDK types directly — making business rules impossible to test without booting Postgres + HTTP! **Hexagonal Architecture (Ports & Adapters)** puts pure **Domain & Use-Cases** in the center:\n• **Inbound Adapters** (REST Controllers, Kafka Consumers, CLI) call Inbound Use-Case Ports.\n• **Outbound Ports** (interfaces owned by Domain, e.g., `OrderRepository`, `PaymentPort`) are implemented by **Outbound Adapters** (`PostgresOrderRepo`, `StripePaymentAdapter`).',
        diagram: {
          nodes: [
            {
              id: 'in',
              label: 'Inbound Adapters',
              sub: 'REST / GraphQL / Kafka',
              tone: 'blue',
              metric: 'Translates DTO → Domain',
              details: 'Parses HTTP/JSON, validates transport DTOs, and calls pure domain use-cases.',
            },
            {
              id: 'dom',
              label: 'Core Domain & Ports',
              sub: 'Pure Java/TS · Zero ORM/SDK imports!',
              tone: 'emerald',
              metric: 'Unit tests run in <5ms',
              details: 'Owns business invariants AND defines outbound Port interfaces (`PaymentPort`). Zero framework annotations required!',
            },
            {
              id: 'out',
              label: 'Outbound Adapters',
              sub: 'Postgres / Stripe / Redis',
              tone: 'amber',
              metric: 'Implements Domain Ports',
              details: 'Infrastructure depends on the Domain interface (Dependency Inversion) — swap Postgres or Stripe without touching business rules!',
            },
          ],
          flow: 'Dependency Rule: Infrastructure depends on Domain — Domain NEVER imports Infrastructure!',
        },
        pitfall: 'Returning raw JPA/Prisma database entities directly from REST endpoints leaks password hashes/internal columns and breaks public API clients whenever you rename a DB column!',
        takeaway: 'Keep Domain pure in the center; map HTTP DTOs at the inbound edge and DB Entities at the outbound edge.',
      },
      {
        title: 'Before vs. After: Decoupling a Tangled Use-Case',
        badge: 'Refactoring Lab',
        body: 'Compare a framework-coupled service against a clean Hexagonal use-case tested in 2 milliseconds:',
        comparison: {
          language: 'typescript',
          badTitle: 'Coupled Controller-Service (Leaks HTTP + ORM + Stripe SDK)',
          badCode: `async function checkout(req: Express.Request, res: Express.Response) {
  const row = await prisma.cart.findUnique({ where: { id: req.body.id } });
  const charge = await stripe.charges.create({ amount: row!.cents });
  return res.status(200).json(row); // Leaks internal DB schema!
}`,
          goodTitle: 'Pure Domain Use-Case + Injected Ports (100% Testable)',
          goodCode: `export class PlaceOrderUseCase {
  constructor(
    private readonly carts: CartPort,
    private readonly payments: PaymentPort,
  ) {}
  async execute(cmd: PlaceOrderCommand): Promise<OrderReceipt> {
    const cart = await this.carts.getById(cmd.cartId);
    cart.assertPayable(); // Rich domain invariant!
    return this.payments.charge(cart.idempotencyKey, cart.total);
  }
}`,
          whyItMatters: 'In Senior Low-Level Design (LLD) interviews, separating Domain Entities + Ports from Transport/Persistence adapters is a top hiring rubric signal.',
        },
        quickCheck: {
          question: 'In Hexagonal Architecture, WHICH package owns the `OrderRepository` interface definition?',
          options: [
            {
              id: 'domain',
              label: 'The Core Domain / Application layer owns the interface; the Postgres adapter package implements it',
              why: 'Exact! That is Dependency Inversion in action — arrows point inward toward the domain.',
            },
            {
              id: 'infra',
              label: 'The `infra/postgres` package defines it and the Domain imports it from `infra/postgres`',
              why: 'If Domain imports from `infra/postgres`, the dependency arrow points outward and breaks Clean Architecture!',
            },
          ],
          correctId: 'domain',
        },
        takeaway: 'Domain defines the Port interfaces; Infrastructure implements them.',
      },
    ],
    interviewQA: [
      {
        question: 'When is full Hexagonal / Clean Architecture overkill, and how do you avoid boilerplate fatigue?',
        weakAnswer: 'Always apply full Clean Architecture with 6 mapper layers to every CRUD microservice.',
        answer:
          'For simple internal CRUD admin apps with zero complex business rules, 5 layers of DTO→Command→Domain→Entity mappers is pure accidental complexity! Apply Hexagonal boundaries selectively to **core domain modules** with rich invariants, multiple triggers (HTTP + Kafka + Cron), or volatile external integrations — starting as a **Modular Monolith** before splitting microservices.',
        rubric: [
          'Acknowledged trade-off against mapper boilerplate on simple CRUD',
          'Recommended Modular Monolith with clean package boundaries before microservices',
          'Tied Hexagonal payoff to rich domain invariants and multi-adapter testability',
        ],
      },
    ],
    references: [
      { label: 'Alistair Cockburn — Hexagonal Architecture', url: 'https://alistair.cockburn.us/hexagonal-architecture/' },
      { label: 'Martin Fowler — PresentationDomainDataLayering', url: 'https://martinfowler.com/bliki/PresentationDomainDataLayering.html' },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'TypeScript (Clean Architecture)',
      prompt: 'A PR violated the Clean Architecture Dependency Rule inside `src/domain/Order.ts`! Click the offending import line and fix it.',
      lines: [
        { num: 1, code: '// File: src/domain/OrderService.ts' },
        { num: 2, code: 'import { Money } from "./Money";' },
        { num: 3, code: 'import { PrismaClient } from "@prisma/client";' },
        { num: 4, code: 'export class OrderService {' },
        { num: 5, code: '  // core domain pricing & invariant checks' },
        { num: 6, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'port',
          code: 'import type { OrderRepositoryPort } from "./ports/OrderRepositoryPort";',
          explanation: 'Spot on! The domain depends only on its own pure Port interface; Prisma lives in `src/adapters/postgres/`.',
        },
        {
          id: 'pg',
          code: 'import { Pool } from "pg";',
          explanation: 'Raw `pg` is still an outbound database driver that belongs in the infrastructure adapter layer!',
        },
      ],
      correctFixId: 'port',
    },
    hints: ['Check line 3: should `src/domain/` ever import a database ORM like `@prisma/client`?'],
    ahaCard: {
      headline: 'Arrows Point Inward: Infrastructure Depends on Domain',
      mentalModel: 'Frameworks, databases, and UIs are replaceable plugins around your pure domain core.',
      whenToUse: 'Senior LLD interviews, payment/order engines, and long-lived modular monoliths.',
    },
  },
  {
    id: 'dev-8-api-design-contracts',
    trackId: 'dev-craft',
    tier: 'advanced',
    order: 8,
    title: 'Production API Design: Cursor Pagination, RFC 7807 & Versioning',
    subtitle: 'Design backward-compatible REST/RPC contracts that never break mobile or partner clients',
    estimatedMinutes: 6,
    xpReward: 200,
    lesson: [
      {
        title: 'Backward Compatibility & The Expand-Contract Rule',
        badge: 'Staff API Craft',
        body: 'Once a mobile app or external partner ships against your API, **you cannot force them to upgrade overnight**! Follow **Expand-Contract** evolution:\n1) **Additive changes are non-breaking**: adding optional response fields or new endpoints.\n2) **Breaking changes require versioning or dual-support**: renaming/removing a field, changing types (`"100"` → `100`), or tightening validation.\n3) **Cursor Pagination over `page=50`**: Prevents duplicate/skipped items when new rows insert mid-scroll, and runs in `O(log n)` index seek time!\n4) **Standardized Errors (RFC 7807 / 9457 Problem Details)**: Return `{ type, title, status, detail, traceId }` — never inconsistent `{ error: "..." }` vs `{ msg: "..." }`!',
        diagram: {
          nodes: [
            {
              id: 'cur',
              label: 'Opaque Cursor (?after=...)',
              sub: 'Base64(created_at, id)',
              tone: 'blue',
              metric: 'Zero skipped rows',
              details: 'Encodes `(timestamp, tieBreakerId)` as an opaque token so you can evolve storage later without breaking clients!',
            },
            {
              id: 'idem',
              label: 'Idempotency-Key + 409/422',
              sub: 'Safe POST/PATCH retries',
              tone: 'emerald',
              metric: 'At-least-once safe',
              details: 'GET/PUT/DELETE are naturally idempotent; POST requires an `Idempotency-Key` header!',
            },
            {
              id: 'err',
              label: 'RFC 9457 Error Envelope',
              sub: 'status + code + traceId',
              tone: 'violet',
              metric: 'Instant debuggability',
              details: 'Machine-readable `code` (`INSUFFICIENT_FUNDS`) lets clients localize UI while `traceId` links directly to OTel traces!',
            },
          ],
          flow: 'Opaque Cursor Pagination + Idempotent Mutations + Structured Error Codes = Staff-Grade APIs',
        },
        takeaway: 'Design APIs to evolve additively, paginate with opaque `(timestamp, id)` cursors, and return machine-readable error codes + `traceId`.',
      },
      {
        title: 'Status Codes & Pagination Contract Comparison',
        badge: 'API Review Checklist',
        body: 'Compare common junior REST mistakes against production-hardened API contracts:',
        comparison: {
          language: 'json',
          badTitle: 'Fragile API (200 OK on Error, Offset Skip Bug, Stack Trace Leak)',
          badCode: `// GET /getUsers?page=900&size=20  (HTTP 200 OK?!)
{
  "success": false,
  "error": "NullPointerException at UserDao.java:84"
}`,
          goodTitle: 'Production API (Proper 4xx/5xx, RFC 9457 Problem JSON, Cursor Links)',
          goodCode: `// HTTP 422 Unprocessable Content
{
  "type": "https://api.acme.io/errors/insufficient-funds",
  "title": "Insufficient Funds",
  "status": 422,
  "code": "INSUFFICIENT_FUNDS",
  "detail": "Wallet balance (4000) is less than order total (5500).",
  "traceId": "4bf92f3577b34da6"
}`,
          whyItMatters: 'Returning HTTP `200 OK` with `"success": false` blinds API Gateways, Prometheus 5xx SLO alerts, and CDN caches (which may cache the error as a valid response!).',
        },
        tradeoffs: {
          title: 'HTTP Status Code Precision in Interviews',
          headers: ['Status', 'Exact Meaning', 'Classic Example'],
          rows: [
            ['`400` vs `422`', 'Malformed syntax (`400`) vs. Valid JSON failing domain rule (`422`)', 'Broken JSON (`400`) vs. Insufficient balance (`422`)'],
            ['`401` vs `403`', '**Unauthenticated** (`401` who are you?) vs. **Unauthorized** (`403` forbidden role)', 'Expired JWT (`401`) vs. Basic user calling `/admin` (`403`)'],
            ['`409` vs `429`', 'State conflict / optimistic version mismatch (`409`) vs. Rate limit (`429`)', 'Duplicate edit (`409`) vs. Quota exceeded + `Retry-After` (`429`)'],
          ],
        },
        quickCheck: {
          question: 'Why must a cursor in Cursor Pagination include a unique tie-breaker like `(created_at, id)` instead of `created_at` alone?',
          options: [
            {
              id: 'tie',
              label: 'If 5 rows share the exact same millisecond `created_at`, filtering `created_at < cursorTs` permanently skips sibling rows!',
              why: 'Bullseye! `(created_at, id) < ($ts, $id)` establishes a strict total ordering so zero rows are ever skipped or duplicated.',
            },
            {
              id: 'enc',
              label: 'Base64 encoding requires at least two fields to work',
              why: 'Base64 encodes any byte string — the second field is strictly required for deterministic tie-breaking!',
            },
          ],
          correctId: 'tie',
        },
        takeaway: 'Never return `200 OK` for errors, never expose stack traces, and always tie-break cursors with a unique ID.',
      },
    ],
    interviewQA: [
      {
        question: 'How do you rename a public API JSON field from `user_name` to `username` with ZERO downtime across iOS, Android, and web clients?',
        weakAnswer: 'Deploy backend + web together and tell mobile users to update the app.',
        answer:
          'Use **Expand → Migrate → Contract**: (1) **Expand**: return BOTH `user_name` and `username` in responses (and accept either on input), marking `user_name` `@deprecated` in OpenAPI docs. (2) **Migrate & Observe**: ship client updates and monitor telemetry until reads/inputs relying solely on `user_name` drop to 0%. (3) **Contract**: safely remove `user_name` (or bump `/v2` if external contracts are permanent).',
        rubric: [
          'Described 3-phase Expand → Migrate → Contract rollout',
          'Mentioned instrumenting usage metrics before removal',
          'Accounted for old mobile app versions remaining in the wild for months',
        ],
      },
    ],
    references: [
      { label: 'RFC 9457 — Problem Details for HTTP APIs', url: 'https://www.rfc-editor.org/rfc/rfc9457.html' },
      { label: 'Stripe Engineering — API Versioning & Idempotency', url: 'https://stripe.com/blog/api-versioning' },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order the 4 safe **Expand-Contract** steps to replace `amount_dollars: float` with `amount_cents: integer` on a live public API.',
      context: 'Thousands of active iOS/Android v1 apps are still running in production.',
      stages: [
        { id: 'ac3', label: 'Monitor Telemetry Until Legacy Field Traffic Hits 0%', command: 'promql: sum(rate(api_legacy_field_used[7d])) == 0', durationSec: 15 },
        { id: 'ac1', label: 'Expand: Accept & Return BOTH `amount_cents` and `amount_dollars`', command: 'deploy dual-read/dual-response + OpenAPI @deprecated', durationSec: 20 },
        { id: 'ac4', label: 'Contract: Remove Deprecated `amount_dollars` After Sunset Window', command: 'remove legacy field after 90-day sunset', durationSec: 10 },
        { id: 'ac2', label: 'Migrate Web & Mobile Clients to Send/Read `amount_cents`', command: 'release mobile v2.4 & partner SDK update', durationSec: 25 },
      ],
      correctOrder: ['ac1', 'ac2', 'ac3', 'ac4'],
      successOutput: [
        'Phase 1 (Expand): Dual fields active — zero v1 mobile errors',
        'Phase 2 (Migrate): All web & mobile clients upgraded to amount_cents',
        'Phase 3 (Observe): Legacy field telemetry confirmed 0.00% over 14 days',
        'Phase 4 (Contract): Cleanly retired legacy float field with zero downtime!',
      ],
    },
    hints: ['Expand server first → Migrate clients → Measure legacy usage dropping to 0 → Contract last!'],
    ahaCard: {
      headline: 'Expand → Migrate → Observe → Contract',
      mentalModel: 'Public APIs are forever promises: add new fields alongside old ones and let metrics prove when it’s safe to clean up.',
      whenToUse: 'REST/GraphQL/Protobuf schema evolution and zero-downtime DB column renames.',
    },
  },
  {
    id: 'dev-9-race-conditions-review',
    trackId: 'dev-craft',
    tier: 'advanced',
    order: 9,
    title: 'Code Review Boss: Spotting Check-Then-Act Race Conditions',
    subtitle: 'Catch TOCTOU double-spends, non-atomic read-modify-writes, and async leaks in PRs',
    estimatedMinutes: 6,
    xpReward: 225,
    lesson: [
      {
        title: 'The #1 Bug That Passes Unit Tests and Fails in Production: TOCTOU',
        badge: 'Senior PR Review',
        body: 'Single-threaded unit tests NEVER catch **TOCTOU (Time-Of-Check to Time-Of-Use)** bugs! Whenever code reads state (`const coupon = await db.getCoupon(code); if (!coupon.used)`), awaits I/O, and *then* writes (`await db.markUsed(code)`), 10 concurrent requests sent at the same millisecond ALL pass the `if (!coupon.used)` check before the first write finishes!',
        diagram: {
          nodes: [
            {
              id: 'r1',
              label: 'Req A & B: SELECT used',
              sub: 'Both read `used = false`!',
              tone: 'rose',
              metric: 't = 0ms (Race Window!)',
              details: 'In Node.js (single event loop!) async `await` yields control across network I/O — so Node.js apps suffer DB race conditions just as easily as multithreaded Java!',
            },
            {
              id: 'fx',
              label: 'Atomic Conditional Write',
              sub: 'UPDATE ... WHERE used = false',
              tone: 'emerald',
              metric: 'affectedRows === 1 wins!',
              details: 'Push the check INSIDE the atomic database statement (`WHERE used = false`), then inspect `rowCount === 1`!',
            },
          ],
          flow: 'Even single-threaded Node.js has severe async I/O race conditions across concurrent requests!',
        },
        pitfall: 'Believing *"Node.js is single-threaded so we don’t have race conditions"*! While JS CPU lines don’t interleave, every `await` yields the event loop while concurrent HTTP requests interleave against Redis/Postgres!',
        takeaway: 'Never split Check and Act across two separate `await` / DB round-trips — combine them into one atomic conditional `UPDATE` or locked transaction.',
      },
      {
        title: 'TOCTOU Bug vs. Atomic Conditional Update',
        badge: 'PR Diff Review',
        body: 'Train your eyes to spot split `await read` → `if` → `await write` patterns instantly during code review:',
        comparison: {
          language: 'typescript',
          badTitle: 'Vulnerable TOCTOU Promo Redemption (10x Double-Redeem Exploit!)',
          badCode: `const promo = await db.query("SELECT used FROM promos WHERE code = $1", [code]);
if (promo.rows[0]?.used) throw new ConflictError("Already used");
// <-- 20 concurrent requests ALL pause here while used=false!
await db.query("UPDATE promos SET used = true WHERE code = $1", [code]);
await creditUserWallet(userId, 5000);`,
          goodTitle: 'Atomic Conditional UPDATE Returning RowCount (100% Race-Safe)',
          goodCode: `const claim = await db.query(
  "UPDATE promos SET used = true, used_by = $2 WHERE code = $1 AND used = false RETURNING amount",
  [code, userId]
);
if (claim.rowCount === 0) throw new ConflictError("Invalid or already used");
await creditUserWallet(userId, claim.rows[0].amount); // Runs for EXACTLY 1 winner!`,
          whyItMatters: 'A single atomic `UPDATE ... WHERE used = false` acquires the row lock and flips the flag in 1 round-trip — faster AND mathematically immune to race conditions.',
        },
        quickCheck: {
          question: 'Can a single-process Node.js server experience a double-spend race condition?',
          options: [
            {
              id: 'yes-await',
              label: 'Yes — every `await` yields the event loop, letting concurrent requests interleave DB/Redis reads and writes!',
              why: '100% accurate! Concurrency ≠ Parallelism: single-threaded async event loops interleave I/O constantly.',
            },
            {
              id: 'no-single',
              label: 'No — single-threaded JS executes one HTTP request completely before starting the next',
              why: 'If Node blocked on every 20ms DB query before accepting the next request, max throughput would be 50 req/s!',
            },
          ],
          correctId: 'yes-await',
        },
        takeaway: 'Whenever you review `await get()` followed by `if (...) await update()`, demand an atomic `UPDATE ... WHERE` or transaction lock.',
      },
    ],
    interviewQA: [
      {
        question: 'In a Senior Code Review interview, what 5 categories do you systematically scan a PR diff for?',
        weakAnswer: 'Formatting, variable names, typos, and missing comments.',
        answer:
          'Leave formatting to automated linters! Senior reviewers scan for: (1) **Concurrency & Atomicity** (TOCTOU races, missing idempotency, missing timeouts/cancellation), (2) **Data & Scale** (N+1 queries, unindexed filters, unbounded memory/pagination), (3) **Security** (IDOR/broken object-level auth, SQLi/XSS, leaked secrets/PII in logs), (4) **Backward Compatibility** (breaking API/DB migrations), and (5) **Edge-Case Test Coverage**.',
        rubric: [
          'Delegated formatting/style to CI linters rather than manual nitpicking',
          'Checked concurrency/idempotency & timeout handling',
          'Checked N+1 / unbounded queries and authz (IDOR)',
          'Checked rollout & backward compatibility safety',
        ],
      },
    ],
    references: [
      { label: 'Google Engineering Practices — What to Look For in a Code Review', url: 'https://google.github.io/eng-practices/review/reviewer/looking-for.html' },
      { label: 'OWASP — Race Conditions & TOCTOU', url: 'https://owasp.org/www-community/vulnerabilities/Manipulating_State' },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'TypeScript / SQL',
      prompt: 'Attackers sent 25 parallel requests with one `$20` gift card and drained `$500`! Click the vulnerable non-atomic write line and make it race-proof.',
      lines: [
        { num: 1, code: 'async function redeemGiftCard(cardId: string, userId: string) {' },
        { num: 2, code: '  const card = await db.findCard(cardId);' },
        { num: 3, code: '  if (!card || card.redeemed) throw new Error("Used");' },
        { num: 4, code: '  await db.exec("UPDATE gift_cards SET redeemed = true WHERE id = $1", [cardId]);' },
        { num: 5, code: '  await wallet.credit(userId, card.cents);' },
        { num: 6, code: '}' },
      ],
      bugLineNum: 4,
      fixes: [
        {
          id: 'atomic-where',
          code: 'const res = await db.exec("UPDATE gift_cards SET redeemed = true WHERE id = $1 AND redeemed = false", [cardId]); if (res.rowCount === 0) throw new Error("Used");',
          explanation: 'Rock solid! Even if 25 requests pass line 3 simultaneously, Postgres lets ONLY ONE update match `AND redeemed = false` (`rowCount === 1`).',
        },
        {
          id: 'settimeout',
          code: 'await new Promise(r => setTimeout(r, Math.random() * 50));',
          explanation: 'Random sleeps slow the API and still fail against burst scripts!',
        },
      ],
      correctFixId: 'atomic-where',
    },
    hints: ['Look at line 4: the `UPDATE` overwrites `redeemed = true` unconditionally without checking `AND redeemed = false`!'],
    ahaCard: {
      headline: 'Push Preconditions Into the Atomic Write (`UPDATE ... WHERE state = expected`)',
      mentalModel: 'If Check and Act are two network calls, attackers will squeeze 50 parallel requests right into the gap.',
      whenToUse: 'Gift cards, inventory decrements, state-machine transitions, and job-queue claiming.',
    },
  },
];
