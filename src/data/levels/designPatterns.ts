import { Level } from '@/types/curriculum';

export const DESIGN_PATTERNS_LEVELS: Level[] = [
  /* ===================== BASIC — CREATIONAL (1-3) ===================== */
  {
    id: 'dp-1-singleton',
    trackId: 'design-patterns',
    tier: 'basic',
    order: 1,
    title: 'Singleton Pattern (One Shared Instance)',
    subtitle: 'Guarantee a single shared resource like a DB pool — and avoid global-state traps',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Controlled Single Instance',
        badge: 'Creational Pattern',
        body: 'The **Singleton** pattern ensures a class has **only one instance** across the app and provides a global access point (`getInstance()`). It is ideal for expensive shared resources like a **Database Connection Pool**, **Config Registry**, or **Logger**.',
        diagram: {
          nodes: [
            { id: 'a', label: 'OrderService', sub: 'getInstance()', tone: 'blue' },
            { id: 'b', label: 'UserService', sub: 'getInstance()', tone: 'blue' },
            { id: 's', label: '1 Shared ConnectionPool', sub: 'Private constructor!', tone: 'emerald' },
          ],
          flow: 'Private constructor prevents `new Pool()` → everyone shares the exact same instance',
        },
        analogy: 'An office building has ONE central printer server instead of buying 500 printers for every desk.',
        pitfall: 'Overusing Singleton for mutable business state turns it into hidden global state that makes unit testing painful! In Spring/NestJS, prefer DI-managed singletons over static `getInstance()`.',
        takeaway: 'Use Singleton for truly single shared infrastructure (pools, config), and prefer Dependency Injection so tests can swap mocks.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'TypeScript / Java',
      prompt:
        'Developers keep accidentally creating 50 separate `DatabasePool` instances, exhausting Postgres connections! Click the broken line that allows outside callers to bypass Singleton and fix it.',
      lines: [
        { num: 1, code: 'export class DatabasePool {' },
        { num: 2, code: '  private static instance: DatabasePool | null = null;' },
        { num: 3, code: '  public constructor() { /* opens 20 DB sockets */ }' },
        { num: 4, code: '  public static getInstance(): DatabasePool {' },
        { num: 5, code: '    if (!this.instance) this.instance = new DatabasePool();' },
        { num: 6, code: '    return this.instance;' },
        { num: 7, code: '  }' },
        { num: 8, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'priv',
          code: 'private constructor() { /* opens 20 DB sockets */ }',
          explanation: 'Exact! Making the constructor `private` prevents `new DatabasePool()` anywhere outside `getInstance()`.',
        },
        {
          id: 'reset',
          code: 'public constructor() { DatabasePool.instance = null; }',
          explanation: 'That destroys the existing singleton every time someone calls `new`!',
        },
      ],
      correctFixId: 'priv',
    },
    hints: ['Look at line 3: why can outside code still run `new DatabasePool()` directly?'],
    ahaCard: {
      headline: 'Private Constructor + Single Shared Instance',
      mentalModel: 'Use Singleton for shared infrastructure (pools/config), ideally managed by your DI container.',
      whenToUse: 'Connection pools, telemetry clients, and immutable app configuration.',
    },
  },
  {
    id: 'dp-2-factory',
    trackId: 'design-patterns',
    tier: 'basic',
    order: 2,
    title: 'Factory Method Pattern',
    subtitle: 'Centralize object creation so callers never depend on concrete `new` classes',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Hide Concrete Creation Behind a Factory',
        badge: 'Creational Pattern',
        body: 'If 12 files scatter `if (type === "EMAIL") new EmailNotifier() else if (type === "SMS") new SmsNotifier()`, adding `SlackNotifier` forces you to edit 12 files! A **Factory** centralizes creation and returns the common `Notifier` interface.',
        diagram: {
          nodes: [
            { id: 'c', label: 'AlertService', sub: 'Calls create("SLACK")', tone: 'blue' },
            { id: 'f', label: 'NotifierFactory', sub: 'Encapsulates `new` logic', tone: 'violet' },
            { id: 'p', label: '<<interface>> Notifier', sub: 'Email / SMS / Slack', tone: 'emerald' },
          ],
          flow: 'Callers depend ONLY on the Notifier interface — never on concrete classes!',
        },
        analogy: 'Ordering coffee at the counter ("One Latte, please"): you don’t walk behind the bar to grind beans and steam milk yourself.',
        takeaway: 'Use Factory when the exact concrete class to instantiate is decided at runtime.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'TypeScript',
      prompt: 'Assemble a clean Factory Method that creates the right `Notifier` implementation without coupling callers.',
      blocks: [
        { id: 'f3', code: '  if (channel === "sms") return new SmsNotifier();', comment: 'Instantiate concrete SMS notifier' },
        { id: 'f1', code: 'function createNotifier(channel: "email" | "sms" | "slack"): Notifier {', comment: 'Return common interface' },
        { id: 'f4', code: '  return new SlackNotifier();', comment: 'Instantiate concrete Slack notifier' },
        { id: 'f2', code: '  if (channel === "email") return new EmailNotifier();', comment: 'Instantiate concrete Email notifier' },
        { id: 'f5', code: '}', comment: 'Close factory function' },
      ],
      correctOrder: ['f1', 'f2', 'f3', 'f4', 'f5'],
    },
    hints: ['Start with the function signature returning `Notifier`, check `"email"`, then `"sms"`, then return `SlackNotifier`, and close `}`.'],
    ahaCard: {
      headline: 'Factory Decouples "What to Use" from "How to Build It"',
      mentalModel: 'Keep `new ConcreteClass()` in ONE factory so adding new types never breaks callers.',
      whenToUse: 'Notification channels, payment providers, database drivers, and file parsers (CSV/JSON/PDF).',
    },
  },
  {
    id: 'dp-3-builder',
    trackId: 'design-patterns',
    tier: 'basic',
    order: 3,
    title: 'Builder Pattern & Fluent APIs',
    subtitle: 'Replace unreadable 8-argument constructors with self-documenting fluent steps',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Kill Telescoping Constructors',
        badge: 'Creational Pattern',
        body: 'What does `new HttpRequest("https://api", "POST", null, true, false, 3000, 3)` mean?! Nobody knows! The **Builder** pattern constructs complex objects step-by-step via readable chainable methods (returning `this`) and validates everything once in `.build()`.',
        code: {
          language: 'java',
          caption: 'Fluent Builder Pattern',
          snippet: `HttpRequest req = new HttpRequest.Builder("https://api.dev/orders")
    .method("POST")
    .timeoutMs(3000)
    .retries(3)
    .bearerToken(token)
    .build(); // Validates & returns immutable HttpRequest!`,
        },
        takeaway: 'Use Builder whenever an object has 4+ optional parameters or needs validation before becoming immutable.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Fluent Builder',
      prompt: 'Chain the Builder steps to construct a validated, immutable SQL Query object.',
      blocks: [
        { id: 'b3', code: '  .where("status = \'PAID\'")', comment: 'Add optional filter' },
        { id: 'b1', code: 'const query = new QueryBuilder("orders")', comment: 'Start builder with required table' },
        { id: 'b5', code: '  .build();', comment: 'Validate & freeze final Query' },
        { id: 'b2', code: '  .select(["id", "total"])', comment: 'Specify columns' },
        { id: 'b4', code: '  .limit(50)', comment: 'Add pagination cap' },
      ],
      correctOrder: ['b1', 'b2', 'b3', 'b4', 'b5'],
    },
    hints: ['Start with `new QueryBuilder("orders")` → `.select(...)` → `.where(...)` → `.limit(50)` → `.build()` last!'],
    ahaCard: {
      headline: 'Builder = Readable Step-by-Step Construction + Immutable Result',
      mentalModel: 'Each setter returns `this` for chaining; `.build()` validates and hands back a clean immutable object.',
      whenToUse: 'HTTP clients, SQL query builders, test data factories, and complex config objects.',
    },
  },

  /* ===================== INTERMEDIATE — STRUCTURAL (4-6) ===================== */
  {
    id: 'dp-4-adapter',
    trackId: 'design-patterns',
    tier: 'intermediate',
    order: 4,
    title: 'Adapter Pattern (Bridge Incompatible APIs)',
    subtitle: 'Plug legacy or 3rd-party SDKs into your clean domain interface without rewriting callers',
    estimatedMinutes: 4,
    xpReward: 150,
    lesson: [
      {
        title: 'The Travel Power Plug of Software',
        badge: 'Structural Pattern',
        body: 'Your app expects `payment.charge(cents: number)`, but a new 3rd-party SDK only exposes `LegacyBankSdk.makeXmlTransfer(dollars: string)`. An **Adapter** wraps `LegacyBankSdk` and translates calls into your clean `PaymentGateway` interface!',
        diagram: {
          nodes: [
            { id: 'a', label: 'CheckoutService', sub: 'Calls charge(5000)', tone: 'blue' },
            { id: 'ad', label: 'LegacyBankAdapter', sub: 'Converts 5000¢ → "$50.00"', tone: 'amber' },
            { id: 'l', label: 'LegacyBankSdk', sub: 'makeXmlTransfer("$50.00")', tone: 'slate' },
          ],
          flow: 'Isolates vendor quirks in ONE adapter class — zero leakage into business logic!',
        },
        analogy: 'A US-to-EU travel plug adapter lets your laptop charge in Paris without rewiring your laptop or the hotel wall.',
        takeaway: 'Wrap messy 3rd-party SDKs and legacy systems in an Adapter so your core code stays clean and vendor-independent.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Identify when Adapter is the right structural pattern in two real engineering problems.',
      complexityBadge: 'Clean Boundaries',
      steps: [
        {
          visualTitle: 'Problem 1: Migrating from Stripe SDK to Adyen SDK without touching 40 checkout files',
          items: [
            { label: 'App Expects', value: 'pay(cents)', state: 'active' },
            { label: 'Adyen SDK', value: 'submitTx(obj)', state: 'highlight' },
          ],
          question: 'Which pattern translates Adyen’s SDK into your existing `PaymentGateway` interface?',
          options: [
            { id: 'adapter', label: 'Adapter Pattern (`AdyenPaymentAdapter`)', detail: 'Implements `PaymentGateway` and delegates to Adyen SDK' },
            { id: 'singleton', label: 'Singleton Pattern', detail: 'Only ensures 1 instance — doesn’t translate incompatible interfaces!' },
          ],
          correctOptionId: 'adapter',
          explanation: 'Spot on! `AdyenPaymentAdapter` lets all 40 checkout files keep calling `pay(cents)` untouched.',
        },
        {
          visualTitle: 'Problem 2: Legacy XML analytics library must feed a modern JSON dashboard',
          items: [
            { label: 'Legacy', value: 'XML string', state: 'highlight' },
            { label: 'Adapter', value: 'XML → JSON', state: 'found' },
            { label: 'Dashboard', value: 'JSON object', state: 'active' },
          ],
          question: 'Where should the XML-to-JSON translation live?',
          options: [
            { id: 'in-adapter', label: 'Inside a dedicated `XmlToJsonMetricsAdapter`', detail: 'Keeps legacy XML parsing isolated in one testable wrapper' },
            { id: 'in-ui', label: 'Copy-paste XML regex parsing inside every React chart component', detail: 'Pollutes the entire UI with legacy XML details!' },
          ],
          correctOptionId: 'in-adapter',
          explanation: 'Exact! Adapters act as an anti-corruption layer protecting modern code from legacy formats.',
        },
      ],
    },
    hints: ['Incompatible interface A ↔ interface B = Adapter (travel plug!).'],
    ahaCard: {
      headline: 'Adapter = Anti-Corruption Layer Between Interfaces',
      mentalModel: 'Translate third-party/legacy APIs at the boundary so your core domain speaks one clean language.',
      whenToUse: 'Payment/email/storage SDK wrappers, legacy migrations, and multi-cloud abstractions.',
    },
  },
  {
    id: 'dp-5-decorator',
    trackId: 'design-patterns',
    tier: 'intermediate',
    order: 5,
    title: 'Decorator Pattern (Stackable Wrappers)',
    subtitle: 'Add caching, logging, and retries dynamically without a subclass explosion',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Wrap Objects Like Russian Nesting Dolls',
        badge: 'Structural Pattern',
        body: 'If you use inheritance for features, you end up with `CachedLoggedCompressedEncryptedStream` — a nightmare subclass explosion! **Decorator** wraps an object implementing the **exact same interface**, adding behavior before/after delegating: `new LoggingRepo(new CachingRepo(new PostgresRepo()))`.',
        diagram: {
          nodes: [
            { id: 'l', label: 'LoggingDecorator', sub: 'Logs timing', tone: 'violet' },
            { id: 'c', label: 'CachingDecorator', sub: 'Checks Redis first', tone: 'amber' },
            { id: 'db', label: 'PostgresRepo', sub: 'Real DB query', tone: 'emerald' },
          ],
          flow: 'Every wrapper implements the SAME `UserRepo` interface — mix & match in any combination!',
        },
        analogy: 'Getting dressed for winter: T-shirt → Sweater → Raincoat. You layer clothes dynamically instead of sewing a permanent "T-Shirt-Sweater-Raincoat" suit!',
        takeaway: 'Use Decorator to layer cross-cutting features (logging, caching, retries, auth) cleanly via composition.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Decorator Composition',
      prompt:
        'Order the execution flow when a request enters `new LoggingClient(new RetryClient(new CachingClient(httpClient)))`.',
      blocks: [
        { id: 'd3', code: '3. CachingClient: cache miss → forward to real HttpClient', comment: 'Check cache before network' },
        { id: 'd1', code: '1. LoggingClient: log start time & forward to RetryClient', comment: 'Outermost wrapper runs first' },
        { id: 'd4', code: '4. HttpClient: perform network call & return response up the stack', comment: 'Innermost core executes' },
        { id: 'd2', code: '2. RetryClient: wrap call in retry loop & forward to CachingClient', comment: 'Handles transient failures' },
      ],
      correctOrder: ['d1', 'd2', 'd3', 'd4'],
    },
    hints: ['Execution peels from the outermost wrapper inward: Logging → Retry → Caching → real HttpClient!'],
    ahaCard: {
      headline: 'Decorator = Same Interface, Layered Behavior via Composition',
      mentalModel: 'Java’s `BufferedInputStream(new GZIPInputStream(new FileInputStream(...)))` is the classic Decorator.',
      whenToUse: 'HTTP middleware, caching/logging/metrics wrappers, and I/O streams.',
    },
  },
  {
    id: 'dp-6-facade-proxy',
    trackId: 'design-patterns',
    tier: 'intermediate',
    order: 6,
    title: 'Facade & Proxy Patterns',
    subtitle: 'Hide complex subsystems behind one simple button (Facade) or guard access (Proxy)',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Facade Simplifies · Proxy Controls Access',
        badge: 'Structural Patterns',
        body: '• **Facade**: Gives callers ONE simple method (`checkoutFacade.placeOrder(cart)`) that orchestrates 5 complex subsystems (Inventory, Tax, Payment, Shipping, Email).\n• **Proxy**: Stands in front of an object with the **same interface** to add lazy loading, access control (RBAC), rate limiting, or remote RPC forwarding.',
        diagram: {
          nodes: [
            { id: 'f', label: 'Facade', sub: '1 simple API → hides 5 subsystems', tone: 'blue' },
            { id: 'p', label: 'Proxy', sub: 'Same interface → Auth / Lazy / Cache gate', tone: 'violet' },
          ],
          flow: 'Facade changes the interface to make it simpler · Proxy keeps the same interface to control access',
        },
        takeaway: 'Use Facade to simplify messy multi-service workflows; use Proxy to guard, cache, or lazy-load an expensive object.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Distinguish Facade vs. Proxy vs. Adapter in two real scenarios.',
      complexityBadge: 'Structural Clarity',
      steps: [
        {
          visualTitle: 'Scenario 1: Video export requires coordinating Codec, AudioMixer, Subtitles, Bitrate & S3Uploader',
          items: [
            { label: 'Subsystems', value: '5 complex classes', state: 'highlight' },
            { label: 'Caller Wants', value: 'exportVideo(id)', state: 'found' },
          ],
          question: 'Which pattern hides all 5 classes behind one clean `VideoExport.run(id)` method?',
          options: [
            { id: 'facade', label: 'Facade Pattern', detail: 'Provides a simple high-level entry point to a complex subsystem' },
            { id: 'proxy', label: 'Proxy Pattern', detail: 'Proxy guards a single object with the same interface' },
          ],
          correctOptionId: 'facade',
          explanation: 'Spot on! Facade wraps a complex multi-step subsystem behind one ergonomic API.',
        },
        {
          visualTitle: 'Scenario 2: Checking JWT admin permissions before allowing calls to `BillingService`',
          items: [
            { label: 'Caller', value: 'BillingService', state: 'active' },
            { label: 'Gate', value: 'Check Role', state: 'highlight' },
          ],
          question: 'Which pattern sits transparently in front of `BillingService` using the exact same interface?',
          options: [
            { id: 'proxy', label: 'Protection Proxy (`AuthBillingProxy`)', detail: 'Enforces authorization before forwarding to real BillingService' },
            { id: 'builder', label: 'Builder Pattern', detail: 'Builder constructs complex objects step-by-step' },
          ],
          correctOptionId: 'proxy',
          explanation: 'Exact! Protection Proxies (and Spring `@PreAuthorize` AOP proxies) guard access transparently.',
        },
      ],
    },
    hints: ['Simplify many subsystems → Facade. Guard/lazy-load 1 object with same interface → Proxy.'],
    ahaCard: {
      headline: 'Adapter Translates · Decorator Layers · Facade Simplifies · Proxy Guards',
      mentalModel: 'Memorize those 4 verbs and you will never confuse Structural patterns again!',
      whenToUse: 'Service orchestration (Facade), auth/ORM lazy loading (Proxy).',
    },
  },

  /* ===================== ADVANCED — BEHAVIORAL (7-9) ===================== */
  {
    id: 'dp-7-strategy',
    trackId: 'design-patterns',
    tier: 'advanced',
    order: 7,
    title: 'Strategy Pattern (Swappable Algorithms)',
    subtitle: 'Eliminate giant `switch` statements by injecting interchangeable behavior objects',
    estimatedMinutes: 4,
    xpReward: 200,
    lesson: [
      {
        title: 'Encapsulate Each Algorithm Behind One Interface',
        badge: 'Behavioral Pattern',
        body: 'When a class has a growing `if/else` or `switch` to pick between algorithms (e.g., `FastestRoute`, `CheapestRoute`, `ScenicRoute` or `StandardTax`, `EuVatTax`), extract each branch into a **Strategy** class implementing `RouteStrategy.calculate()`. Swap strategies at runtime with zero edits to the navigator!',
        diagram: {
          nodes: [
            { id: 'ctx', label: 'Navigator', sub: 'Holds RouteStrategy', tone: 'blue' },
            { id: 's1', label: 'FastestStrategy', sub: 'Highways', tone: 'emerald' },
            { id: 's2', label: 'BikeStrategy', sub: 'Bike lanes', tone: 'amber' },
          ],
          flow: 'Open/Closed Principle in action: add `WalkStrategy` without touching `Navigator`!',
        },
        takeaway: 'Use Strategy whenever you have multiple interchangeable ways to compute or route something.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'TypeScript',
      prompt:
        'This `ShippingCalculator` grows a new `else if` every month, breaking Open/Closed! Click the rigid branching line and replace it with a clean Strategy lookup.',
      lines: [
        { num: 1, code: 'type RateStrategy = (weightKg: number) => number;' },
        { num: 2, code: 'function calcShipping(carrier: string, kg: number) {' },
        { num: 3, code: '  if (carrier === "ups") return kg * 5; else if (carrier === "dhl") return kg * 7; else return kg * 4;' },
        { num: 4, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'strat-map',
          code: 'return (CARRIER_STRATEGIES[carrier] ?? defaultStrategy)(kg);',
          explanation: 'Clean! Registering strategies in a map/registry lets you add FedEx or DroneDelivery without touching `calcShipping`.',
        },
        {
          id: 'more-if',
          code: 'switch (carrier) { case "ups": ... case "dhl": ... }',
          explanation: 'A `switch` is still a rigid conditional that must be edited for every new carrier!',
        },
      ],
      correctFixId: 'strat-map',
    },
    hints: ['Look at line 3: replace the hardcoded `if/else if` chain with a `RateStrategy` registry lookup!'],
    ahaCard: {
      headline: 'Strategy = Plug-In Algorithm Swapped at Runtime',
      mentalModel: 'In TypeScript/Java 8+, a Strategy can even be a clean function/lambda — no boilerplate needed.',
      whenToUse: 'Pricing rules, tax engines, routing, sorting, and authentication providers.',
    },
  },
  {
    id: 'dp-8-observer',
    trackId: 'design-patterns',
    tier: 'advanced',
    order: 8,
    title: 'Observer Pattern & Memory-Safe Subscriptions',
    subtitle: 'Broadcast events to decoupled listeners — and prevent the classic listener memory leak',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: '1-to-Many Decoupled Notifications',
        badge: 'Behavioral Pattern',
        body: 'In **Observer**, a Subject maintains a list of Subscribers and notifies all of them whenever state changes (`subscribe()`, `unsubscribe()`, `notify()`). UI frameworks (React/RxJS), DOM events, and backend event buses all run on Observer!',
        pitfall: 'The #1 Observer bug in production: **Lapsed Listener Memory Leak**! If short-lived components subscribe to a long-lived EventBus and forget to `unsubscribe()` on unmount, the EventBus keeps them alive in RAM forever!',
        takeaway: 'Use Observer for 1-to-many reactions, and ALWAYS return an `unsubscribe()` function to prevent memory leaks.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Browser Tab RAM Climbs to 2.8GB After Opening/Closing Dashboard Modals!',
      severity: 'SEV-2',
      metrics: [
        { label: 'JS Heap', value: '2.8 GB (Leaking)', status: 'crit' },
        { label: 'EventBus Listeners', value: '4,200 stale callbacks', status: 'crit' },
        { label: 'Open Modals', value: '1', status: 'ok' },
        { label: 'FPS', value: '11 fps (Janky)', status: 'crit' },
      ],
      logs: [
        '[WARN] PriceTickerSubject.listeners.size = 4,200 (expected <= 10)',
        '[WARN] Modal mounted -> subscribed to PriceTickerSubject -> unmounted WITHOUT calling unsubscribe()',
      ],
      question: 'What fixes this Observer Lapsed-Listener leak permanently?',
      actions: [
        {
          id: 'unsub',
          label: 'Return `unsubscribe()` from `subscribe()` & Call It in Component Cleanup (`useEffect`)',
          command: 'const unsub = ticker.subscribe(onPrice); return () => unsub();',
          outcome: 'Listeners stay at <= 5, JS Heap drops to 45MB, and UI runs at a silky 60 FPS!',
        },
        {
          id: 'throttle',
          label: 'Throttle Price Updates to Every 5 Seconds',
          command: 'ticker.setInterval(5000)',
          outcome: 'Still leaks thousands of dead modal references into memory forever!',
        },
        {
          id: 'clear-all',
          label: 'Call `ticker.removeAllListeners()` Whenever Any Modal Closes',
          command: 'ticker.removeAllListeners()',
          outcome: 'Breaks live price updates for every other active widget on the page!',
        },
      ],
      correctActionId: 'unsub',
    },
    hints: ['Check the log: modals subscribed on mount and never called `unsubscribe()` on unmount!'],
    ahaCard: {
      headline: 'Every `subscribe()` Must Have a Matching `unsubscribe()`',
      mentalModel: 'Observer decouples publishers from subscribers — just remember to cancel your subscription when leaving.',
      whenToUse: 'DOM events, WebSockets, state stores, and domain event buses.',
    },
  },
  {
    id: 'dp-9-command',
    trackId: 'design-patterns',
    tier: 'advanced',
    order: 9,
    title: 'Command Pattern (Undo/Redo & Action Queues)',
    subtitle: 'Turn actions into first-class objects you can execute, undo, log, and queue',
    estimatedMinutes: 5,
    xpReward: 250,
    lesson: [
      {
        title: 'Actions as Objects (`execute()` + `undo()`)',
        badge: 'Behavioral Pattern',
        body: 'The **Command** pattern wraps a request (like `InsertTextCommand` or `MoveShapeCommand`) inside an object with `execute()` and `undo()`. Push executed commands onto a `historyStack` → pressing **Ctrl+Z** simply pops the top command and calls `cmd.undo()`!',
        diagram: {
          nodes: [
            { id: 'u', label: 'User Action', sub: 'Creates Command obj', tone: 'blue' },
            { id: 'e', label: 'cmd.execute()', sub: 'Applies change', tone: 'emerald' },
            { id: 'h', label: 'Undo Stack', sub: 'Ctrl+Z → pop().undo()!', tone: 'violet' },
          ],
          flow: 'Commands also enable Redo stacks, macro recording, audit logs, and async job queues!',
        },
        takeaway: 'Whenever you need Undo/Redo, transactional rollback, or queued/retriable jobs, reach for the Command pattern.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'TypeScript Editor Undo',
      prompt: 'Order the Command Manager steps to execute a command, record it for Undo, and cleanly handle Ctrl+Z.',
      blocks: [
        { id: 'cm3', code: 'redoStack.clear(); // New action invalidates old redo branch', comment: 'Reset redo branch' },
        { id: 'cm1', code: 'cmd.execute(); // Apply change to document', comment: 'Run command' },
        { id: 'cm4', code: 'function undo() { const last = undoStack.pop(); if (last) { last.undo(); redoStack.push(last); } }', comment: 'Revert & save for Redo' },
        { id: 'cm2', code: 'undoStack.push(cmd); // Record in history stack', comment: 'Push onto undo stack' },
      ],
      correctOrder: ['cm1', 'cm2', 'cm3', 'cm4'],
    },
    hints: ['Execute the command → push to `undoStack` → clear `redoStack` → define `undo()` popping from `undoStack` and pushing to `redoStack`!'],
    ahaCard: {
      headline: 'Command = Action as Data (`execute()` + `undo()`)',
      mentalModel: 'Once an action is an object, you can store it in a stack (Undo), send it over a queue (Jobs), or replay it (Macros).',
      whenToUse: 'Text/design editors (Figma/VS Code Undo), async task queues, and Saga compensating transactions.',
    },
  },
];
