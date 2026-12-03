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
];
