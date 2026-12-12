import { LevelEnrichment } from './types';

export const BATCH_D_ENRICHMENT: Record<string, LevelEnrichment> = {
  /* ========================================================================
   * 1. FRONTEND (9 LEVELS)
   * ======================================================================== */

  'fe-1-ts-types': {
    extraSlides: [
      {
        title: 'Compile-Time Exhaustiveness Checking with `never`',
        badge: 'L5/L6 TypeScript',
        body: 'Discriminated unions shine brightest across multi-year codebases when paired with an exhaustive `never` check. When a teammate adds a fourth variant (like `{ status: "retrying"; attempt: number }`) six months later, assigning the unhandled union branch to `const _exhaustive: never = state` turns forgotten UI states from silent production `undefined` renders into immediate compile-time errors.',
        comparison: {
          language: 'typescript',
          badTitle: 'Unsafe Type Assertion + Silent Fallback',
          badCode: `type PaymentState =
  | { status: 'idle' }
  | { status: 'processing' }
  | { status: 'paid'; receiptUrl: string }
  | { status: 'requires_3ds'; challengeUrl: string };

function renderBanner(state: PaymentState) {
  if (state.status === 'paid') {
    return \`Receipt: \${(state as any).receiptUrl}\`;
  }
  // Bug: 'requires_3ds' silently falls through as "Loading..."!
  return 'Loading...';
}`,
          goodTitle: 'Exhaustive Switch with `assertNever` Guard',
          goodCode: `function assertNever(x: never): never {
  throw new Error(\`Unhandled state: \${JSON.stringify(x)}\`);
}

function renderBanner(state: PaymentState): string {
  switch (state.status) {
    case 'idle':
      return 'Ready to pay';
    case 'processing':
      return 'Authorizing card...';
    case 'paid':
      return \`Receipt: \${state.receiptUrl}\`;
    case 'requires_3ds':
      return \`Verify 3D Secure: \${state.challengeUrl}\`;
    default:
      return assertNever(state); // Compile error if a new status is added!
  }
}`,
          whyItMatters:
            'In large frontend teams, API unions evolve constantly. `assertNever` forces the compiler to pinpoint every `switch` across the app that needs updating before a PR can build.',
        },
        tradeoffs: {
          title: 'TypeScript Narrowing Strategies Compared',
          headers: ['Pattern', 'Compile-Time Safety', 'Best Production Fit'],
          rows: [
            [
              'Discriminated Union + `never`',
              'Maximum — catches newly added variants everywhere',
              'Async fetch states, Redux/useReducer actions, checkout flows',
            ],
            [
              'User-Defined Type Guard (`x is T`)',
              'Medium — trusts your boolean logic blindly',
              'Validating untrusted runtime JSON boundaries (or pair with Zod)',
            ],
            [
              'Type Assertion (`as T` / `!`)',
              'None — overrides compiler & hides runtime `TypeError`',
              'Avoid in app code; restrict to well-tested low-level adapters',
            ],
          ],
        },
        quickCheck: {
          question:
            'You add `| { status: "refunded"; amount: number }` to `PaymentState`. What happens in a `switch (state.status)` whose `default` calls `assertNever(state)`?',
          options: [
            {
              id: 'a',
              label: 'TypeScript fails at compile time: `{ status: "refunded"; amount: number }` is not assignable to `never`',
              why: 'Correct! Because `"refunded"` was not narrowed out by an earlier `case`, `state` in `default` still has type `{ status: "refunded"; ... }`, triggering an instant compiler error.',
            },
            {
              id: 'b',
              label: 'It compiles cleanly and only throws an exception when a user hits a refund in production',
              why: 'That only happens if you typed the `assertNever` parameter as `unknown` or `any` instead of `never`.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Pair discriminated unions with a `default: assertNever(x)` branch so new union members never slip into production unhandled.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'I use interfaces with optional fields like `data?: User` and `error?: string` and check `if (data)` before rendering, or use `as User` when I know the API succeeded.',
      rubric: [
        'Replaces boolean-soup / optional-property bags with a tagged Discriminated Union (`status` literal discriminant) to make impossible UI states unrepresentable.',
        'Demonstrates compile-time exhaustiveness checking via `never` (`assertNever`) so future union extensions fail the build rather than silently falling through.',
        'Distinguishes compile-time narrowing from runtime schema validation (e.g., Zod at `fetch` boundaries) instead of trusting `res.json() as User`.',
        'Explains why `any`, non-null `!`, and unchecked `x is User` predicates erode refactoring safety in shared frontend codebases.',
      ],
    },
    references: [
      {
        label: 'TypeScript Handbook — Narrowing & Exhaustiveness Checking',
        url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html',
      },
      {
        label: 'React TypeScript Docs — Typing useReducer & State Unions',
        url: 'https://react.dev/learn/typescript',
      },
    ],
  },

  'fe-2-react-state-render': {
    extraSlides: [
      {
        title: 'You Might Not Need an Effect: Derived State & `key` Resets',
        badge: 'React Architecture',
        body: 'One of the costliest React anti-patterns is mirroring derived data into `useState` and syncing it inside `useEffect`. Every update runs **two** render passes (first with stale derived state, then after the effect fires) and drifts out of sync as features grow. Compute derived values inline during render (wrapping in `useMemo` only if profiling shows >1ms CPU cost), and reset component state on prop identity changes using `key={userId}` instead of an effect.',
        comparison: {
          language: 'tsx',
          badTitle: 'Redundant State + Double-Render `useEffect` Sync',
          badCode: `function CartSummary({ items, taxRate }: Props) {
  const [subtotal, setSubtotal] = useState(0);
  const [total, setTotal] = useState(0);

  // Anti-pattern: commits stale 0 first, then re-renders!
  useEffect(() => {
    const sub = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    setSubtotal(sub);
    setTotal(sub * (1 + taxRate));
  }, [items, taxRate]);

  return <p>Total: \${total.toFixed(2)} (Sub: \${subtotal.toFixed(2)})</p>;
}`,
          goodTitle: 'Single Source of Truth — Derived Directly in Render',
          goodCode: `function CartSummary({ items, taxRate }: Props) {
  // Pure calculation during render: zero extra renders, never stale
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = subtotal * (1 + taxRate);

  return <p>Total: \${total.toFixed(2)} (Sub: \${subtotal.toFixed(2)})</p>;
}

// Need fresh draft state when switching users? Use a key!
// <ProfileEditor key={activeUser.id} user={activeUser} />`,
          whyItMatters:
            'Eliminating `useEffect` state-sync chains removes cascading renders, prevents transient UI flicker, and cuts state-synchronization bugs entirely.',
        },
        tradeoffs: {
          title: 'Choosing Where Data Should Live in React',
          headers: ['Data Category', 'Right Mechanism', 'Anti-Pattern to Avoid'],
          rows: [
            [
              'Filtered / sorted lists or totals',
              'Compute inline in render (add `useMemo` if >1ms)',
              '`useState` + `useEffect` syncing on prop/state changes',
            ],
            [
              'Resetting form draft when `itemId` changes',
              'Pass `key={itemId}` to the child form component',
              '`useEffect(() => setDraft(item), [item])`',
            ],
            [
              'Selected item across live updates',
              'Store `selectedId` in state; derive `items.find(...)`',
              'Storing a cloned `selectedItem` object that goes stale',
            ],
          ],
        },
        quickCheck: {
          question:
            'You store `const [selectedUser, setSelectedUser] = useState(users[0])`. When `users` refreshes with an updated email for that user, `selectedUser.email` is still old. What is the cleanest fix?',
          options: [
            {
              id: 'a',
              label: 'Add a `useEffect` watching `users` that calls `setSelectedUser` whenever a matching ID changes',
              why: 'Adds an extra render pass and creates fragile synchronization logic.',
            },
            {
              id: 'b',
              label: 'Store only `selectedUserId` in `useState`, and derive `const selectedUser = users.find(u => u.id === selectedUserId)` during render',
              why: 'Correct! Storing minimal ID state guarantees `selectedUser` always reflects the latest `users` snapshot in a single render.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Store minimal normalized state (IDs, raw inputs), derive everything computable during render, and use `key` to reset subtree state cleanly.',
      },
    ],
    nodeDetails: {
      s: {
        details: 'Keep state DRY and normalized: store raw user inputs and selected IDs, never duplicated objects or formatted strings.',
        metric: '1 source of truth',
      },
      d: {
        details: 'Pure JS expressions evaluated during render stay 100% consistent in the same frame with zero extra commit pass.',
        metric: '0 extra renders',
      },
      u: {
        details: 'React diffs the virtual output only when state references change via Object.is, guaranteeing predictable UI frames.',
        metric: 'Object.is check',
      },
    },
    qaRubric: {
      weakAnswer:
        'When state does not update, you forgot to spread the array or you need a `useEffect` to watch props and call `setState` so derived values stay updated.',
      rubric: [
        'Explains `Object.is` reference equality in React’s bailout check and why in-place mutations (`push`, `sort`, property mutation) fail to schedule updates.',
        'Identifies redundant `useEffect` state synchronization as an anti-pattern causing double commits and transient stale renders.',
        'Models state minimally (e.g., storing `selectedId` instead of duplicating the full object) and derives projections inline during render.',
        'Uses React `key` boundaries (`<Form key={record.id} />`) to reset local component state cleanly when entity identity changes.',
      ],
    },
    references: [
      {
        label: 'React Docs — You Might Not Need an Effect',
        url: 'https://react.dev/learn/you-might-not-need-an-effect',
      },
      {
        label: 'React Docs — Choosing the State Structure',
        url: 'https://react.dev/learn/choosing-the-state-structure',
      },
    ],
  },

  'fe-3-react-hooks': {
    extraSlides: [
      {
        title: 'Taming Stale Closures, `AbortError` & StrictMode Double-Mount',
        badge: 'L5/L6 React Hooks',
        body: 'In React 18+ Development StrictMode, React intentionally runs `setup → cleanup → setup` on mount to expose leaky effects. Production-grade `useEffect` hooks must: (1) abort in-flight `fetch` requests **and** ignore `err.name === "AbortError"` so cancelled requests don’t flash error banners, and (2) avoid stale closures in intervals/listeners by using functional state updates (`setCount(c => c + 1)`) rather than capturing an outdated variable from render #1.',
        comparison: {
          language: 'tsx',
          badTitle: 'Race-Prone Fetch + Stale Closure Interval',
          badCode: `function LiveSearch({ query }: { query: string }) {
  const [data, setData] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Bug 1: No cancellation — slow old query overwrites fast new query!
    fetch(\`/api/items?q=\${encodeURIComponent(query)}\`)
      .then((r) => r.json())
      .then(setData)
      .catch((e) => setError(e.message));
  }, [query]);

  return error ? <Alert msg={error} /> : <List items={data} />;
}`,
          goodTitle: 'AbortController Cleanup + AbortError Guard',
          goodCode: `function LiveSearch({ query }: { query: string }) {
  const [data, setData] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);

    (async () => {
      try {
        const res = await fetch(\`/api/items?q=\${encodeURIComponent(query)}\`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
        setData(await res.json());
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Network error');
      }
    })();

    return () => controller.abort();
  }, [query]);

  return error ? <Alert msg={error} /> : <List items={data} />;
}`,
          whyItMatters:
            'Without filtering `AbortError`, cancelling stale requests triggers your `.catch()` block and flashes false error states on every keystroke — while production apps generally prefer TanStack Query / SWR to get deduplication, caching, and cancellation out of the box.',
        },
        tradeoffs: {
          title: 'Async & Effect Patterns in Modern React',
          headers: ['Approach', 'Strengths', 'Hidden Pitfall'],
          rows: [
            [
              'Raw `useEffect` + `AbortController`',
              'Zero dependencies; cancels underlying TCP/HTTP stream',
              'Must ignore `AbortError`; no caching or request deduplication',
            ],
            [
              'TanStack Query / SWR (`useQuery`)',
              'Built-in cache, deduping, retries, background refresh & abort',
              'Adds ~13KB gzipped library + requires `QueryClientProvider`',
            ],
            [
              'Event Handler (`onSubmit` / `onClick`)',
              'Runs only on user intent; survives StrictMode remounts cleanly',
              'Wrong place for mount-driven synchronization; use only for user actions',
            ],
          ],
        },
        quickCheck: {
          question:
            'Why should user-triggered mutations (like `POST /api/checkout` when clicking "Buy") live inside an `onClick` handler rather than inside a `useEffect` watching `isBuying` state?',
          options: [
            {
              id: 'a',
              label: 'Effects represent synchronization with current state and can re-fire on StrictMode remounts or dependency changes, risking duplicate POST charges',
              why: 'Correct! `react.dev` distinguishes Effects (state synchronization that must be idempotent) from Event Handlers (one-off user interactions like buying an item).',
            },
            {
              id: 'b',
              label: '`fetch` does not support `POST` requests inside `useEffect` callbacks in React 18',
              why: 'False — `fetch` works anywhere, which is precisely why putting non-idempotent POSTs inside `useEffect` is a dangerous bug.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Keep `useEffect` strictly idempotent with symmetrical cleanup, swallow `AbortError` on cancelled fetches, and keep user actions in event handlers.',
      },
    ],
    nodeDetails: {
      q1: {
        details: 'When query changes before "re" resolves, React invokes the previous cleanup (() => ctrl.abort()), discarding the stale response.',
        metric: 'Aborted in-flight',
      },
      q2: {
        details: 'Only the latest active effect instance commits setResults, guaranteeing UI matches the current input value.',
        metric: 'Latest wins',
      },
    },
    qaRubric: {
      weakAnswer:
        '`useEffect` is like `componentDidMount`. If it runs twice or loops infinitely, I remove variables from the dependency array and disable the ESLint exhaustive-deps rule.',
      rubric: [
        'Frames `useEffect` as idempotent synchronization with an external system rather than a lifecycle hook, and never suppresses `react-hooks/exhaustive-deps` blindly.',
        'Prevents out-of-order network race conditions with `AbortController` (or a boolean `ignore` flag) and explicitly guards against `AbortError` in `catch`.',
        'Explains why stale closures happen in timers/subscriptions and resolves them via functional updates (`setState(prev => ...)`) or stable refs/effect events.',
        'Recommends dedicated server-state libraries (TanStack Query, SWR) or Server Components over hand-rolled `useEffect` fetching in production apps.',
      ],
    },
    references: [
      {
        label: 'React Docs — Synchronizing with Effects',
        url: 'https://react.dev/learn/synchronizing-with-effects',
      },
      {
        label: 'React Docs — Lifecycle of Reactive Effects',
        url: 'https://react.dev/learn/lifecycle-of-reactive-effects',
      },
    ],
  },

  'fe-4-ts-generics': {
    extraSlides: [
      {
        title: 'Generic Constraints (`extends keyof`), `satisfies` & Type Inference',
        badge: 'Advanced TypeScript',
        body: 'Senior frontend engineers design component and SDK APIs where callers rarely have to pass manual `<TypeArgs>` — TypeScript **infers** them from values! Constrain type parameters with `<T extends object, K extends keyof T>` so invalid column keys fail at compile time, and use `satisfies` on configuration maps to validate shapes without widening literal keys to plain `string`.',
        comparison: {
          language: 'typescript',
          badTitle: 'Unconstrained String Keys + Widened Config',
          badCode: `// Bug 1: accessor accepts ANY string — typos compile silently!
interface Column {
  header: string;
  accessor: string;
}

function DataTable({ rows, columns }: { rows: any[]; columns: Column[] }) {
  return rows.map((r) => columns.map((c) => r[c.accessor]));
}

// Typo 'emal' is not caught until runtime renders undefined:
DataTable({ rows: users, columns: [{ header: 'Email', accessor: 'emal' }] });`,
          goodTitle: 'Key-Constrained Generic Component + `satisfies`',
          goodCode: `interface Column<T, K extends keyof T = keyof T> {
  header: string;
  accessor: K;
  format?: (value: T[K], row: T) => string;
}

function DataTable<T extends { id: string }>(props: {
  rows: readonly T[];
  columns: readonly Column<T>[];
}) { /* ... */ }

// TS infers T = User from rows, validates 'email' in keyof User,
// and types val inside format() automatically!
DataTable({
  rows: users,
  columns: [{ header: 'Email', accessor: 'email', format: (v) => v.toLowerCase() }],
});`,
          whyItMatters:
            'Connecting `rows: T[]` to `columns: Column<T>[]` gives autocomplete on every model property and catches backend schema renames across every table in CI.',
        },
        tradeoffs: {
          title: 'TypeScript Type-Level Tools at a Glance',
          headers: ['Construct', 'What It Solves', 'When to Reach for It'],
          rows: [
            [
              '`<T, K extends keyof T>`',
              'Links property names & value types (`T[K]`) safely',
              'Reusable `<Select>`, `<DataTable>`, form field helpers, `pluck()`',
            ],
            [
              '`Pick<T, K>` / `Omit<T, K>`',
              'Projects subsets of canonical domain types without duplication',
              'Component props derived from API models, sanitized public DTOs',
            ],
            [
              '`satisfies Record<K, V>`',
              'Validates object shape while preserving exact literal narrow types',
              'Route maps, design-token palettes, feature-flag registries',
            ],
          ],
        },
        quickCheck: {
          question:
            'Why is `const routes = { home: "/", user: "/u" } satisfies Record<string, string>` often better than `const routes: Record<string, string> = { ... }`?',
          options: [
            {
              id: 'a',
              label: '`satisfies` checks every value is a `string` while preserving literal keys (`"home" | "user"`), whereas `: Record<string, string>` widens keys so `routes.typo` compiles without error!',
              why: 'Correct! Explicit `: Record<string, string>` erases the exact keys on `routes`, whereas `satisfies` validates the constraint without losing autocomplete or typo checking.',
            },
            {
              id: 'b',
              label: '`satisfies` freezes the object at runtime like `Object.freeze()`',
              why: '`satisfies` is erased completely at compile time and emits zero runtime JavaScript.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Let TypeScript infer `<T>` from arguments, constrain keys with `K extends keyof T`, and use `satisfies` to validate configs without widening literal types.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Generics let a function work on any type by writing `<T>`, which is basically a cleaner version of `any`. Utility types like `Partial` make fields optional.',
      rubric: [
        'Contrasts `<T>` with `any`/`unknown`: generics preserve the exact relationship between inputs and outputs (`(x: T) => T`) rather than erasing type information.',
        'Applies generic constraints (`T extends { id: string }`, `K extends keyof T`, indexed access `T[K]`) to build type-safe reusable UI components.',
        'Derives DTOs and props from a single source of truth using `Pick`, `Omit`, `Partial`, `ReturnType`, and `Awaited` instead of duplicating interfaces.',
        'Explains `as const` and `satisfies` for preserving narrow literal inference while enforcing structural contracts.',
      ],
    },
    references: [
      {
        label: 'TypeScript Handbook — Generics & Type Constraints',
        url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html',
      },
      {
        label: 'TypeScript Handbook — Utility Types Reference',
        url: 'https://www.typescriptlang.org/docs/handbook/utility-types.html',
      },
    ],
  },

  'fe-5-nextjs-rsc': {
    extraSlides: [
      {
        title: 'The RSC "Donut Pattern": Passing Server Components as `children`',
        badge: 'Next.js Composition',
        body: 'A common misconception is that wrapping a page in a `"use client"` provider or collapsible sidebar forces **everything inside it** to become a Client Component. That only happens if the Client Component *imports* the Server Component directly! If a parent Server Component passes `<HeavyServerContent />` into `<ClientShell>{children}</ClientShell>` as `children` (a ReactNode slot), the inner subtree still executes 100% on the server with **0 KB** of client bundle impact.',
        comparison: {
          language: 'tsx',
          badTitle: 'Direct Import Inside `"use client"` Poisons Subtree',
          badCode: `// SidebarShell.tsx
'use client';
import { useState } from 'react';
// Bug: Direct import pulls MarkdownDocs + its 120KB parser into client JS!
import { MarkdownDocs } from './MarkdownDocs';

export function SidebarShell() {
  const [open, setOpen] = useState(true);
  return (
    <div className={open ? 'grid-open' : 'grid-closed'}>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      <MarkdownDocs />
    </div>
  );
}`,
          goodTitle: 'Slot Composition (`children` Donut) Preserves RSC',
          goodCode: `// SidebarShell.tsx ('use client') — receives an already-rendered RSC slot!
'use client';
import { useState, type ReactNode } from 'react';

export function SidebarShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className={open ? 'grid-open' : 'grid-closed'}>
      <button onClick={() => setOpen((o) => !o)}>Toggle</button>
      {children}
    </div>
  );
}

// app/docs/page.tsx (Server Component — 0KB parser shipped!)
export default function DocsPage() {
  return <SidebarShell><MarkdownDocs /></SidebarShell>;
}`,
          whyItMatters:
            'Mastering RSC slot composition lets you build rich interactive shells (modals, tabs, animations, context providers) while keeping data fetching and heavy rendering completely off the client bundle.',
        },
        tradeoffs: {
          title: 'Server vs. Client Component Boundary Rules',
          headers: ['Capability', 'Server Component (Default)', 'Client Component (`"use client"`)'],
          rows: [
            [
              'Direct DB / secret env access & 0KB bundle',
              'Yes — runs only on server/build; code never sent to browser',
              'No — bundled for browser; install `server-only` to guard secrets',
            ],
            [
              'State, Effects & DOM events (`onClick`)',
              'No — stateless async/sync render to RSC payload',
              'Yes — full React hooks + browser APIs (`window` in `useEffect`)',
            ],
            [
              'Props crossing Server → Client boundary',
              'Must be serializable (JSON, Date, JSX slots, Server Actions)',
              'Cannot receive plain functions/classes from a Server parent',
            ],
          ],
        },
        quickCheck: {
          question:
            'Remember: `"use client"` components STILL pre-render HTML on the server during initial page load! What happens if a `"use client"` component renders `<span>{window.innerWidth}</span>` directly in JSX?',
          options: [
            {
              id: 'a',
              label: 'Next.js automatically skips SSR for every `"use client"` file so `window` is always defined',
              why: 'False! Client Components are still SSR’d to HTML for fast First Contentful Paint and SEO unless explicitly wrapped in `dynamic(..., { ssr: false })`.',
            },
            {
              id: 'b',
              label: 'It crashes on the server (`ReferenceError: window is not defined`) or triggers a Hydration Mismatch if branched with `typeof window !== "undefined"`',
              why: 'Correct! Always render deterministic initial markup so server HTML matches client first render, then read `window`/`localStorage` inside `useEffect`.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          '`"use client"` defines the module-import boundary, not the children tree — pass Server Components via `children` slots to keep bundles tiny.',
      },
    ],
    nodeDetails: {
      p: {
        details: 'Async Server Component fetches data close to the database with zero client-side waterfall and zero bundle cost.',
        metric: '0 KB client JS',
      },
      d: {
        details: 'Heavy formatters (syntax highlighters, Markdown, date libs) execute on the server and ship pure HTML.',
        metric: 'Pure RSC payload',
      },
      b: {
        details: 'Only the leaf button crosses the `"use client"` boundary with serializable props (e.g. productId: string).',
        metric: '~1.2 KB hydrated',
      },
    },
    qaRubric: {
      weakAnswer:
        'Server Components run on the server and Client Components only run in the browser. If you need interactivity anywhere on a page, put `"use client"` at the top of `page.tsx`.',
      rubric: [
        'Clarifies that `"use client"` components STILL pre-render HTML on the server during initial request/build, then hydrate in the browser (whereas RSCs never hydrate).',
        'Explains the module-graph boundary: importing a component inside a `"use client"` file pulls it into the client bundle, whereas passing it via `children` preserves RSC execution.',
        'Respects the serialization boundary (props passed from Server to Client must be serializable; use `server-only` package to prevent accidental secret leaks).',
        'Avoids hydration mismatches by keeping initial Client Component render deterministic and deferring `window`/`localStorage` reads to `useEffect` or CSS media queries.',
      ],
    },
    references: [
      {
        label: 'Next.js Docs — Server and Client Component Composition Patterns',
        url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components',
      },
      {
        label: 'Patterns.dev — React Server Components Architecture',
        url: 'https://www.patterns.dev/react/react-server-components',
      },
    ],
  },

  'fe-6-nextjs-rendering': {
    extraSlides: [
      {
        title: 'Streaming `<Suspense>` + On-Demand Tag Revalidation',
        badge: 'L5/L6 Next.js Perf',
        body: 'In traditional all-or-nothing SSR, one slow 1,400ms recommendation microservice blocks the entire HTML response (terrible TTFB!). In Next.js App Router, combine **On-Demand ISR (`revalidateTag`)** for shared catalog data so caches purge the exact second a CMS/webhook fires, and wrap slow personalized widgets in **`<Suspense fallback={<Skeleton />}>`** so the CDN/server flushes the static page shell in <40ms and streams the slow chunk when ready.',
        comparison: {
          language: 'tsx',
          badTitle: 'Sequential Blocking SSR Waterfall (1.6s TTFB)',
          badCode: `// app/products/[slug]/page.tsx
export default async function ProductPage({ params }: Props) {
  // Forces dynamic SSR on every view + blocks HTML on slowest call!
  const product = await fetch(\`https://api.shop/p/\${params.slug}\`, {
    cache: 'no-store',
  }).then((r) => r.json());
  const recs = await fetchSlowRecommendations(product.id); // +1,400ms!

  return (
    <main>
      <ProductHero product={product} />
      <RecommendedGrid items={recs} />
    </main>
  );
}`,
          goodTitle: 'Tag-Cached ISR Shell + Streamed `<Suspense>` Island',
          goodCode: `// app/products/[slug]/page.tsx
import { Suspense } from 'react';

export default async function ProductPage({ params }: Props) {
  // Cached at edge/data cache; purged instantly via revalidateTag('products')
  const product = await fetch(\`https://api.shop/p/\${params.slug}\`, {
    next: { revalidate: 3600, tags: [\`product:\${params.slug}\`] },
  }).then((r) => r.json());

  return (
    <main>
      <ProductHero product={product} />
      <Suspense fallback={<RecsSkeleton />}>
        <RecommendedGrid productId={product.id} />
      </Suspense>
    </main>
  );
}`,
          whyItMatters:
            'Users see the product title, price, and "Add to Cart" button in ~40ms while personalized recommendations stream in progressively without blocking LCP.',
        },
        tradeoffs: {
          title: 'Next.js Rendering & Caching Spectrum',
          headers: ['Strategy', 'TTFB & Origin Load', 'Data Freshness & Trade-off'],
          rows: [
            [
              'Static / SSG (`output: "export"`)',
              'Fastest (~15–30ms CDN); zero origin compute',
              'Updates require rebuild; no per-request server cookies/headers',
            ],
            [
              'ISR (`revalidate` + `revalidateTag`)',
              'CDN-fast hits + tiny background regeneration load',
              'Stale-while-revalidate window unless purged on-demand via webhook',
            ],
            [
              'Streaming SSR (`<Suspense>`)',
              'Instant shell TTFB; per-request origin compute for dynamic holes',
              'Live per-user freshness; avoid leaking user cookies into shared cache!',
            ],
          ],
        },
        quickCheck: {
          question:
            'Your e-commerce product prices rarely change, EXCEPT when merchandisers launch a flash sale and need the new price live within 2 seconds (not waiting 1 hour). Which ISR feature solves this cleanly?',
          options: [
            {
              id: 'a',
              label: 'Switch all 100,000 product pages permanently to `cache: "no-store"` Dynamic SSR',
              why: 'Destroys CDN hit rate and hammers your database right during a high-traffic flash sale!',
            },
            {
              id: 'b',
              label: 'Tag product fetches with `next: { tags: ["product:123"] }` and trigger `revalidateTag("product:123")` from a CMS/admin webhook on price updates',
              why: 'Correct! On-demand tag revalidation keeps 99.9% of flash-sale traffic cached while purging updated SKUs within milliseconds.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Cache shared data aggressively with tag-based ISR, and isolate slow per-user reads behind `<Suspense>` boundaries so TTFB stays instant.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'SSG builds pages once, SSR renders on every request, and ISR refreshes every 60 seconds. Use SSR whenever data changes.',
      rubric: [
        'Matches rendering mode to data volatility and personalization: Static/SSG for immutable content, ISR (time + `revalidateTag`) for shared mutable catalogs, Streaming SSR for user-specific views.',
        'Eliminates server-side waterfalls using `Promise.all` for parallel fetches and `<Suspense>` streaming so slow secondary widgets never block hero TTFB/LCP.',
        'Highlights cache-poisoning risks: never cache personalized responses lacking user-scoped keys or `Vary`/cookie separation on shared CDNs.',
        'Contrasts static export (`output: "export"` for zero-server CDN hosts like GitHub Pages/S3) against Node/Edge runtime requirements.',
      ],
    },
    references: [
      {
        label: 'Next.js Docs — Incremental Static Regeneration (ISR) & Tag Revalidation',
        url: 'https://nextjs.org/docs/app/guides/incremental-static-regeneration',
      },
      {
        label: 'Next.js Docs — Streaming with Loading UI and Suspense',
        url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating',
      },
    ],
  },

  'fe-7-react-perf': {
    extraSlides: [
      {
        title: 'Composition & Virtualization Beat Blanket `React.memo`',
        badge: 'Staff React Perf',
        body: 'Sprinkling `useMemo` and `useCallback` across every prop adds noise and breaks the moment someone passes an inline object or JSX child. First apply **State Colocation** (push fast-changing input/hover state down into a leaf component) or **Slot Composition** (`children`). And when rendering 10,000 rows, even `React.memo` won’t save initial mount cost — **windowing / virtualization** (`@tanstack/react-virtual`) mounts only the ~20 rows visible in the viewport!',
        comparison: {
          language: 'tsx',
          badTitle: 'Top-Level Keystroke State + 10,000 Mounted DOM Rows',
          badCode: `function LogExplorer({ logs }: { logs: LogEntry[] }) {
  // Every keystroke re-renders ALL 10,000 <LogRow> nodes (300ms freeze!)
  const [filterText, setFilterText] = useState('');

  return (
    <div>
      <input value={filterText} onChange={(e) => setFilterText(e.target.value)} />
      {logs.map((log, index) => (
        <LogRow key={index} log={log} />
      ))}
    </div>
  );
}`,
          goodTitle: 'Colocated Input / `useDeferredValue` + Virtualized Stable-Key List',
          goodCode: `function LogExplorer({ logs }: { logs: LogEntry[] }) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query); // Keeps typing 60fps!

  const filtered = useMemo(
    () => logs.filter((l) => l.msg.includes(deferredQuery)),
    [logs, deferredQuery]
  );

  // Virtualizer mounts ONLY ~20 visible rows out of 10,000, keyed by log.id
  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <VirtualLogList rows={filtered} getItemKey={(row) => row.id} />
    </div>
  );
}`,
          whyItMatters:
            'Virtualization drops DOM node count from 100,000+ elements to ~200, while `useDeferredValue` lets React interrupt heavy filtering whenever the user presses the next key.',
        },
        tradeoffs: {
          title: 'React Rendering Optimization Hierarchy',
          headers: ['Technique', 'Impact & Complexity', 'When to Apply'],
          rows: [
            [
              'State Colocation & `children` Composition',
              'High impact · Zero memoization overhead',
              'First choice whenever local input/scroll/modal state re-renders siblings',
            ],
            [
              'List Virtualization (`@tanstack/react-virtual`)',
              'Massive impact on >500 items · Watch dynamic row heights & Ctrl+F',
              'Large tables, log viewers, infinite feeds, dropdowns with 1,000+ options',
            ],
            [
              '`React.memo` + `useMemo` / `useCallback`',
              'Targeted skip of subtree diff · Fragile if one prop reference leaks',
              'After React DevTools Profiler proves a pure subtree takes >2–5ms',
            ],
          ],
        },
        quickCheck: {
          question:
            'You wrap `<ExpensiveChart data={points} onSelect={(pt) => openModal(pt)} />` in `React.memo`, yet React DevTools Profiler shows `<ExpensiveChart>` still re-renders every time its parent re-renders. Why?',
          options: [
            {
              id: 'a',
              label: 'The inline arrow function `onSelect={(pt) => ...}` creates a brand-new function reference on every parent render, failing `React.memo`’s shallow `Object.is` prop check',
              why: 'Correct! `React.memo` compares every prop with `Object.is`. A fresh inline callback (or fresh `{}`/`[]` literal) invalidates `React.memo` unless stabilized or colocated.',
            },
            {
              id: 'b',
              label: '`React.memo` only works on class components, not function components',
              why: '`React.memo` was specifically designed for function components!',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Profile first: colocate fast-changing state, key dynamic lists by stable IDs, virtualize large lists, and use `useDeferredValue` to keep inputs responsive.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'To make React fast, wrap every component in `React.memo` and every function in `useCallback`. Also avoid anonymous functions in JSX.',
      rubric: [
        'Prioritizes structural fixes (state colocation, lifting content up via `children` composition) before adding `React.memo`/`useCallback` ceremony.',
        'Explains why `key={index}` corrupts stateful children and reconciliation on reorder/insert/delete, and why `key={Math.random()}` forces full DOM teardown.',
        'Applies list virtualization/windowing for thousand-row datasets to bound DOM memory and mount latency.',
        'Uses React 18 concurrent primitives (`useTransition`, `useDeferredValue`) and React DevTools Flamegraph profiling to keep urgent input frames under 16ms.',
      ],
    },
    references: [
      {
        label: 'React Docs — Rendering Lists & Why Keys Must Be Stable',
        url: 'https://react.dev/learn/rendering-lists',
      },
      {
        label: 'Patterns.dev — Virtual Lists & Windowing Performance',
        url: 'https://www.patterns.dev/vanilla/virtual-lists',
      },
    ],
  },

  'fe-8-core-web-vitals': {
    extraSlides: [
      {
        title: 'Surgical Fixes for LCP (≤2.5s), CLS (≤0.1) & INP (≤200ms)',
        badge: 'Web Vitals Engineering',
        body: 'In March 2024, **INP (Interaction to Next Paint)** replaced FID as an official Core Web Vital, measuring the worst-case (p98) visual response latency across *every* click, tap, and key press on the page — not just the first! Winning real-user CrUX P75 targets requires eliminating resource load delay on your LCP hero (`fetchPriority="high"`), reserving intrinsic layout boxes for CLS, and breaking up >50ms main-thread Long Tasks for INP.',
        comparison: {
          language: 'tsx',
          badTitle: 'Lazy Hero + Unsized Banner + Main-Thread Freeze',
          badCode: `export function StorefrontHero({ products }: Props) {
  const [tab, setTab] = useState('all');

  function handleTabClick(next: string) {
    // Blocks main thread 380ms BEFORE browser can paint active tab! (Poor INP)
    trackHeavySyncAnalytics(next);
    setTab(next);
  }

  return (
    <>
      {/* Lazy + no width/height = 4.9s LCP & 0.35 CLS jump! */}
      <img src="/hero-4mb.png" loading="lazy" alt="Summer Sale" />
      <TabBar active={tab} onSelect={handleTabClick} />
    </>
  );
}`,
          goodTitle: 'Priority AVIF Hero + Reserved Aspect Ratio + Yielding INP',
          goodCode: `import Image from 'next/image';
import { startTransition } from 'react';

export function StorefrontHero({ products }: Props) {
  const [tab, setTab] = useState('all');
  const [activeTabUI, setActiveTabUI] = useState('all');

  function handleTabClick(next: string) {
    setActiveTabUI(next); // Paints active tab state immediately (<16ms)!
    startTransition(() => setTab(next)); // Interruptible heavy list render
    queueMicrotask(() => navigator.sendBeacon('/api/track', next));
  }

  return (
    <>
      <Image
        src="/hero.avif"
        alt="Summer Sale"
        width={1280}
        height={640}
        priority
        sizes="100vw"
      />
      <TabBar active={activeTabUI} onSelect={handleTabClick} />
    </>
  );
}`,
          whyItMatters:
            'Google evaluates Core Web Vitals at the 75th percentile of real mobile field traffic (CrUX) — directly affecting both Google Search ranking and checkout conversion rates.',
        },
        tradeoffs: {
          title: 'Core Web Vitals Field Targets & Root-Cause Playbook',
          headers: ['Vital (Good P75 Target)', 'Top Production Bottleneck', 'Highest-Leverage Engineering Fix'],
          rows: [
            [
              'LCP ≤ 2.5s',
              'Slow TTFB, CSS-hidden hero, or `loading="lazy"` on LCP image',
              'CDN/ISR HTML + `<Image priority sizes="...">` (`fetchpriority="high"`)',
            ],
            [
              'CLS ≤ 0.10',
              'Unsized images/ads, late-injected top banners, webfont swap shift',
              'Explicit `width`/`height` or `aspect-ratio`, `next/font` `size-adjust`',
            ],
            [
              'INP ≤ 200ms',
              'Hydration storms, 3rd-party tag managers, >50ms sync JS handlers',
              'Paint urgent UI feedback first, `startTransition`, defer non-UI work',
            ],
          ],
        },
        quickCheck: {
          question:
            'Your Lighthouse lab score is 99 on a fast MacBook, yet Google Search Console reports Poor INP (420ms at P75) in field CrUX data. Why the gap?',
          options: [
            {
              id: 'a',
              label: 'Lighthouse page-load runs do not click through real user journeys on throttled mid-tier Android CPUs, where third-party scripts and heavy React re-renders stall interaction frames',
              why: 'Correct! Default Lighthouse audits initial load without user interactions; INP measures real user clicks/taps throughout the session across actual user hardware (RUM / CrUX).',
            },
            {
              id: 'b',
              label: 'INP only measures server database query latency, which Lighthouse ignores',
              why: 'INP measures client-side input delay + processing duration + presentation delay up to the next painted frame.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Measure P75 Real User Monitoring (`web-vitals` JS + CrUX), prioritize only the single LCP hero, lock aspect ratios for CLS, and yield the main thread so INP stays under 200ms.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Core Web Vitals are Lighthouse speed scores. To fix them, minify JavaScript, compress images, and put `loading="lazy"` on all images.',
      rubric: [
        'States all three current CWV metrics and their "Good" P75 thresholds: LCP ≤ 2.5s, CLS ≤ 0.1, and INP ≤ 200ms (noting INP replaced FID).',
        'Breaks LCP into its 4 sub-parts (TTFB, resource load delay, resource load duration, element render delay) and warns against lazy-loading above-the-fold LCP images.',
        'Eliminates CLS via intrinsic dimensions (`width`/`height`, CSS `aspect-ratio`), reserved ad/banner slots, and `next/font` metric-matched fallback fonts.',
        'Diagnoses INP with Chrome DevTools Performance Long Animation Frames (LoAF), splitting urgent visual feedback from deferred computation (`startTransition`, `scheduler.yield`, code-splitting).',
      ],
    },
    references: [
      {
        label: 'web.dev — Core Web Vitals Overview & Thresholds (LCP, CLS, INP)',
        url: 'https://web.dev/articles/vitals',
      },
      {
        label: 'web.dev — Optimize Interaction to Next Paint (INP)',
        url: 'https://web.dev/articles/optimize-inp',
      },
    ],
  },

  'fe-9-frontend-arch': {
    extraSlides: [
      {
        title: 'Resilient Optimistic UI: Snapshot, Mutate & Rollback on Failure',
        badge: 'Staff Frontend Systems',
        body: 'Global apps feel "0ms instant" when high-confidence actions (toggling bookmarks, reordering tasks, posting comments) update the cache **optimistically** before a 250ms trans-oceanic round-trip completes. However, naive optimistic UI corrupts client state if a concurrent query resolves mid-flight or the server returns `500`! Always (1) cancel outgoing refetches, (2) snapshot previous cache data, (3) roll back on error with a toast, and (4) invalidate on settle.',
        comparison: {
          language: 'tsx',
          badTitle: 'Fire-and-Forget Optimistic Toggle (Permanent Drift on 500)',
          badCode: `function StarButton({ repoId, initialStarred }: Props) {
  const [starred, setStarred] = useState(initialStarred);

  async function toggle() {
    setStarred(!starred); // Flips immediately...
    // Bug: If network drops or returns 500, UI lies forever & rapid clicks race!
    await fetch(\`/api/repos/\${repoId}/star\`, { method: 'POST' });
  }

  return <button onClick={toggle}>{starred ? '★ Starred' : '☆ Star'}</button>;
}`,
          goodTitle: 'TanStack Query Optimistic Mutation with Snapshot Rollback',
          goodCode: `const starMutation = useMutation({
  mutationFn: (next: boolean) => api.setStar(repoId, next),
  onMutate: async (next) => {
    await queryClient.cancelQueries({ queryKey: ['repo', repoId] });
    const previous = queryClient.getQueryData<Repo>(['repo', repoId]);
    queryClient.setQueryData<Repo>(['repo', repoId], (old) =>
      old ? { ...old, starred: next } : old
    );
    return { previous }; // Snapshot returned as context
  },
  onError: (_err, _next, ctx) => {
    if (ctx?.previous) queryClient.setQueryData(['repo', repoId], ctx.previous);
    toast.error('Could not save star — reverted.');
  },
  onSettled: () => queryClient.invalidateQueries({ queryKey: ['repo', repoId] }),
});`,
          whyItMatters:
            'Cancelling in-flight queries prevents stale GET responses from overwriting the optimistic state, while snapshot rollback + `onSettled` revalidation guarantees eventual server truth.',
        },
        tradeoffs: {
          title: 'Frontend State & Mutation Architecture Matrix',
          headers: ['Action Type', 'UX Strategy', 'Why This Fit Is Safe'],
          rows: [
            [
              'Likes, stars, Kanban drag, todo check',
              'Optimistic UI + snapshot rollback (`useOptimistic` / TanStack Query)',
              '99%+ success rate; low blast radius if reverted with clear toast',
            ],
            [
              'Credit card charge, wire transfer, seat booking',
              'Pessimistic pending state + disabled/idempotent submit button',
              'Never fake financial confirmation before backend ledger commits!',
            ],
            [
              'Server cache vs. UI-only state',
              'RSC / TanStack Query for server data; Zustand / `useState` for local UI',
              'Avoids dumping server API caches into monolithic Redux boilerplate',
            ],
          ],
        },
        quickCheck: {
          question:
            'In an optimistic mutation lifecycle (`onMutate`), why must you call `await queryClient.cancelQueries({ queryKey })` BEFORE writing the optimistic value into the cache?',
          options: [
            {
              id: 'a',
              label: 'Otherwise, an already-in-flight background GET request for that key could resolve 50ms later with old data and overwrite your optimistic UI update!',
              why: 'Correct! Cancelling active refetches prevents a stale read-response race right in the middle of your mutation.',
            },
            {
              id: 'b',
              label: 'Browser `fetch` throws an exception if a `GET` and `POST` run concurrently to the same origin',
              why: 'Browsers happily multiplex concurrent GET and POST requests over HTTP/2 and HTTP/3.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Separate Server State from Client UI State, stream HTML from the Edge, and pair optimistic UI with query cancellation + deterministic rollback.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Put all API responses in Redux, deploy a single React SPA to S3, and update Redux before the API finishes so buttons feel fast.',
      rubric: [
        'Designs a layered delivery pipeline: Edge CDN caching + Next.js RSC/ISR for fast TTFB/LCP + route/component code-splitting (`next/dynamic`) for low INP.',
        'Cleanly separates Server Cache State (RSC + TanStack Query/SWR) from ephemeral Client UI State (URL searchParams, colocated `useState`, lightweight store).',
        'Implements safe Optimistic UI (cancel in-flight queries → snapshot cache → optimistic write → rollback + toast on error → revalidate on settle) and knows when NOT to use it (payments).',
        'Includes production observability & resilience: Error Boundaries per route/widget, RUM Core Web Vitals telemetry, and strict bundle-size budgets in CI.',
      ],
    },
    references: [
      {
        label: 'TanStack Query Docs — Optimistic Updates & Rollback Patterns',
        url: 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates',
      },
      {
        label: 'Patterns.dev — Modern React & Rendering Architecture Patterns',
        url: 'https://www.patterns.dev/react',
      },
    ],
  },

  /* ========================================================================
   * 2. ENGLISH FLUENCY (6 LEVELS)
   * ======================================================================== */

  'en-1-core-tenses': {
    extraSlides: [
      {
        title: 'Executive Tense Precision: Milestones vs. Current State vs. Ongoing Work',
        badge: 'Global Workplace Fluency',
        body: 'In international engineering and business updates, subtle tense shifts carry huge operational meaning! **Past Simple** signals a closed historical milestone (*"We migrated Auth in Q1"*). **Present Perfect** announces a completed change whose result holds right now (*"We’ve deployed the hotfix — checkout is green"*). **Present Perfect Continuous** signals active work started earlier and still running (*"We’ve been profiling the memory leak since 9 AM"*).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Tense Clash & Ambiguous Status Phrasing',
          badCode: `"Hi team — I have deployed v2.4 yesterday afternoon.
Also, I worked at this company since three years, and right now we investigate why latency spikes since this morning."`,
          goodTitle: 'Crisp Senior Status & Timeline Phrasing',
          goodCode: `"Hi team — I deployed v2.4 yesterday afternoon, and we’ve already seen a 30% drop in errors.
I’ve been with the company for three years, and we’ve been investigating the latency spike since 9 AM (fix is in staging now)."`,
          whyItMatters:
            'Mixing Past Simple with "since" makes listeners unsure if something is still happening; pairing Present Perfect with "yesterday" jars native ears during interviews and leadership updates.',
        },
        tradeoffs: {
          title: 'Workplace Tense Cheat-Sheet Matrix',
          headers: ['Situation', 'Target Tense & Time Markers', 'Natural Senior Example'],
          rows: [
            [
              'Completed milestone at a named past time',
              'Past Simple (`yesterday`, `in Q2`, ` two hours ago`)',
              '"We cut build times by 40% in Q2."',
            ],
            [
              'Recent action with immediate current impact',
              'Present Perfect (`just`, `already`, `yet`, `so far`)',
              '"I’ve merged the patch — staging is unblocked."',
            ],
            [
              'Unfinished effort continuing from past to now',
              'Present Perfect Continuous (`for 2 hours`, `since Monday`)',
              '"We’ve been load-testing the new cluster all week."',
            ],
          ],
        },
        quickCheck: {
          question:
            'In a live incident bridge, you want to report that error alerts started at 10:15 AM and are STILL firing right now. Which sentence communicates that unambiguously?',
          options: [
            {
              id: 'a',
              label: '"Payment 500s triggered since 10:15 AM."',
              why: 'Past Simple ("triggered") sounds like a single finished event and clashes grammatically with "since 10:15 AM".',
            },
            {
              id: 'b',
              label: '"Payment 500s have been firing since 10:15 AM."',
              why: 'Correct! Present Perfect Continuous (`have been firing`) + `since` tells everyone immediately that the issue began at 10:15 AM and is still active.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Anchor closed timestamps (`yesterday`, `in 2024`) to Past Simple, live results to Present Perfect, and ongoing durations (`for` / `since`) to Present Perfect Continuous.',
      },
    ],
    nodeDetails: {
      sim: {
        details: 'Use Present Simple for system invariants & recurring cadences ("Our billing cron runs at 02:00 UTC"), and Past Simple for dated history.',
        metric: 'Fact / Closed Past',
      },
      con: {
        details: 'Use Present Continuous for active sprint or live-call actions ("I’m sharing my screen now", "We’re rolling out v3 this week").',
        metric: 'Active Now',
      },
      prf: {
        details: 'Use Present Perfect when the exact timestamp matters less than the present state ("We’ve hit 99.99% uptime this quarter").',
        metric: 'Past → Present Impact',
      },
    },
    qaRubric: {
      weakAnswer:
        'Past tense is for the past and Present Perfect is just a more formal way to talk about things that happened yesterday.',
      rubric: [
        'Never pairs Present Perfect (`have done`) with finished past time expressions (`yesterday`, `last sprint`, `in 2023`).',
        'Uses `since` + starting point (`since Tuesday`) vs. `for` + duration (`for three sprints`) accurately with Present Perfect / Present Perfect Continuous.',
        'Shifts smoothly from Present Perfect (opening headline experience: "I’ve led three cloud migrations") to Past Simple (specific story details: "At Acme in 2024, I designed...").',
        'Avoids using Continuous forms with stative verbs (*"I understand the requirement"*, never *"I am understanding"*).',
      ],
    },
    references: [
      {
        label: 'British Council — Present Perfect vs. Past Simple Reference',
        url: 'https://learnenglish.britishcouncil.org/grammar/english-grammar-reference/present-perfect',
      },
      {
        label: 'Cambridge Grammar — Verb Tenses & Time Expressions Guide',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
    ],
  },

  'en-2-prepositions': {
    extraSlides: [
      {
        title: 'High-Stakes Workplace Prepositions: `by` vs. `until` & Tech Collocations',
        badge: 'Precision English',
        body: 'Beyond the `IN / ON / AT` pyramid, two preposition distinctions prevent costly scheduling misunderstandings in global teams: **`by Friday`** means a deadline (*at or before Friday*), whereas **`until Friday`** means a continuous state lasting up to Friday (*"I’m on PTO until Friday"*). Likewise, fluent tech professionals pair exact prepositions with work nouns: *work **on** a feature*, *deploy **to** production*, *live **in** production*, *jump **on** a call*, *align **on** scope*.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Confusing Deadline & Tech Preposition Mix-Ups',
          badCode: `"Please review the RFC until Thursday at 5 PM so we can discuss it in Friday morning.
Right now the hotfix is already on production and I will be in a Zoom call with the client."`,
          goodTitle: 'Natural Global Engineering & Business Collocations',
          goodCode: `"Please review the RFC by Thursday at 5 PM so we can discuss it on Friday morning.
Right now the hotfix is live in production, and I’m about to hop on a Zoom call with the client."`,
          whyItMatters:
            'Saying "review until Thursday" makes teammates think they must spend every day reviewing; "by Thursday at 5 PM" sets a crystal-clear delivery deadline.',
        },
        tradeoffs: {
          title: 'Essential Global Workplace Preposition Matrix',
          headers: ['Pair / Context', 'Exact Nuance', 'Executive / Engineering Example'],
          rows: [
            [
              '`by` vs. `until` (Deadlines)',
              '`by` = one-time deadline; `until` = ongoing state up to X',
              '"Send sign-off **by** 3 PM; freeze deploys **until** Monday."',
            ],
            [
              '`in` vs. `on` (Tech Environments & Calls)',
              '`in` production / `in` a meeting; `on` a call / `on` Slack',
              '"The bug reproduces **in** staging — let’s hop **on** a quick call."',
            ],
            [
              'Zero Preposition (`next / last / this`)',
              'Drop `in/on/at` before `this`, `next`, `last`, `every`!',
              '"Let’s sync **next Tuesday**" (NEVER "on next Tuesday").',
            ],
          ],
        },
        quickCheck: {
          question:
            'You need a vendor’s security questionnaire completed no later than Wednesday EOD. Which sentence sets the right contractual expectation?',
          options: [
            {
              id: 'a',
              label: '"We need the completed security questionnaire back by Wednesday EOD."',
              why: 'Correct! `by + deadline` means completed and delivered at any point at or before Wednesday end of day.',
            },
            {
              id: 'b',
              label: '"We need the completed security questionnaire back until Wednesday EOD."',
              why: '`until` implies borrowing it temporarily and returning it after Wednesday, or a continuous state lasting through Wednesday!',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Use IN → ON → AT for time/place scale, `by` for deadlines vs. `until` for continuous duration, and drop prepositions before `this / next / last`.',
      },
    ],
    nodeDetails: {
      in: {
        details: 'Quarters, months, years, cities, and bounded spaces: in Q3, in October, in Singapore, in production, in a meeting.',
        metric: 'Container / Span',
      },
      on: {
        details: 'Calendar days, dates, and digital platforms/channels: on Wednesday, on July 14th, on a Zoom call, on GitHub.',
        metric: 'Day / Platform',
      },
      at: {
        details: 'Exact timestamps, milestones, and pinpoint org locations: at 14:00 UTC, at launch, at Google, at the end of the sprint.',
        metric: 'Exact Point',
      },
    },
    qaRubric: {
      weakAnswer:
        'Use `in` for places, `on` for tables, and `at` for night. For deadlines you can say `until Friday` or `on next Friday`.',
      rubric: [
        'Applies `in` (months/quarters/years), `on` (days/specific dates, even with `on Tuesday afternoon`), and `at` (exact clock times / `at EOD` / `at noon`) effortlessly.',
        'Distinguishes `by` (completion deadline) from `until` (duration up to an endpoint) in project timelines and SLAs.',
        'Omits redundant prepositions before `this`, `next`, `last`, and `every` (*"We ship next Monday"*, not *"on next Monday"*).',
        'Uses idiomatic tech/business collocations (*align on*, *blocked on*, *responsible for*, *impact on*, *deploy to*, *live in production*).',
      ],
    },
    references: [
      {
        label: 'British Council — Prepositions of Time: at, in, on, by & until',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar/prepositions-of-time-at-in-on',
      },
      {
        label: 'Cambridge Dictionary — By vs. Until Usage Guide',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/by',
      },
    ],
  },

  'en-3-phrasal-verbs': {
    extraSlides: [
      {
        title: 'High-Leverage Tech & Leadership Phrasal Verbs (Without Slang Overload)',
        badge: 'Senior Spoken Fluency',
        body: 'In US/UK tech hubs, senior engineers and PMs rely on ~20 core phrasal verbs every single day: **drill down into** (inspect root details), **iron out** (resolve remaining wrinkles), **roll out / roll back** (deploy / revert), **hold off on** (pause intentionally), and **follow up on** (track to closure). Watch pronoun placement on separable phrasal verbs: always place object pronouns (`it`, `them`) in the middle (*"Let’s **iron it out**"* — never *"iron out it"*!).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Stiff Textbook Verbs + Broken Pronoun Word Order',
          badCode: `"We encountered an edge case in billing, so we must investigate deeply the logs to eliminate the discrepancies.
Regarding the v2 migration, let’s postpone out it until we resolve out them."`,
          goodTitle: 'Natural Senior Tech Phrasing + Clean Pronoun Placement',
          goodCode: `"We ran into an edge case in billing, so let’s drill down into the logs and iron out the discrepancies today.
As for the v2 migration, let’s hold off on it until we’ve wrapped those fixes up."`,
          whyItMatters:
            'Fluent phrasal verbs make you sound approachable and native-paced in live discussions while keeping formal RFCs crisp and readable.',
        },
        tradeoffs: {
          title: 'Workplace Phrasal Verb Upgrade Matrix',
          headers: ['Overly Stiff / Junior Phrase', 'Natural Senior Phrasal Verb', 'Real Standup / Meeting Example'],
          rows: [
            [
              '"Postpone launching to everyone"',
              '`hold off on` / `roll out` gradually',
              '"Let’s **hold off on** a 100% **rollout** until canary metrics stabilize."',
            ],
            [
              '"Examine deeply & solve small bugs"',
              '`drill down into` / `iron out`',
              '"Maya and I will **drill down into** the trace and **iron out** the retry logic."',
            ],
            [
              '"Mention a risk & check again later"',
              '`bring up` / `follow up on` / `circle back`',
              '"Glad you **brought that up** — I’ll **follow up on** quota limits and **circle back** by 3 PM."',
            ],
          ],
        },
        quickCheck: {
          question:
            'Which sentence uses correct English pronoun placement with the separable phrasal verb `wrap up` ("finish")?',
          options: [
            {
              id: 'a',
              label: '"The API refactor is 95% done — I’ll wrap up it before lunch."',
              why: 'With separable phrasal verbs (`wrap up`, `put off`, `figure out`, `turn off`), personal pronouns (`it`, `them`) CANNOT go after the particle!',
            },
            {
              id: 'b',
              label: '"The API refactor is 95% done — I’ll wrap it up before lunch."',
              why: 'Correct! Nouns can go in either spot ("wrap up the PR" / "wrap the PR up"), but pronouns (`it`, `them`) always sit right between verb and particle ("wrap it up").',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Use core workplace phrasal verbs (`roll out`, `hold off on`, `iron out`, `follow up on`) and always tuck pronouns (`it`, `them`) inside separable pairs.',
      },
    ],
    nodeDetails: {
      p1: {
        details: 'Separable ("figure it out"): ideal for debugging & root-cause analysis updates.',
        metric: 'figure [it] out',
      },
      p2: {
        details: 'Separable ("put it off"): delaying something; for deliberate strategic pauses, prefer "hold off on".',
        metric: 'put [it] off',
      },
      p3: {
        details: 'Inseparable ("ran into it", never "ran it into"): encountering unexpected bugs, rate limits, or people.',
        metric: 'run into [X]',
      },
      p4: {
        details: 'Separable ("wrap it up"): bringing a task, PR, or meeting cleanly to completion.',
        metric: 'wrap [it] up',
      },
    },
    qaRubric: {
      weakAnswer:
        'Phrasal verbs are informal slang so you should avoid them completely in professional meetings and always say "postpone" or "investigate".',
      rubric: [
        'Uses high-frequency professional phrasal verbs (`follow up on`, `roll out`, `roll back`, `bring up`, `iron out`, `hold off on`) naturally in spoken meetings and Slack.',
        'Applies the separable pronoun rule accurately (*"figure it out"*, *"turn them off"*, *"back it up"*) while keeping inseparable verbs intact (*"run into it"*, *"look into it"*).',
        'Matches register to medium: conversational phrasal verbs in standups/calls, paired with precise verbs (`mitigate`, `deprecate`, `defer`) in formal external docs.',
        'Avoids vague or confusing multi-particle pileups when speaking with global non-native stakeholders.',
      ],
    },
    references: [
      {
        label: 'British Council — Multi-Word & Phrasal Verbs Grammar Reference',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar/phrasal-verbs',
      },
      {
        label: 'Cambridge Grammar — Separable & Inseparable Phrasal Verbs',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/phrasal-verbs-and-multi-word-verbs',
      },
    ],
  },

  'en-4-conditionals': {
    extraSlides: [
      {
        title: 'Strategic Conditionals: SLA Commitments, Scope Trade-offs & Blameless Retrospectives',
        badge: 'Decision Framing',
        body: 'Senior leaders use the 3 conditionals + **Mixed Conditionals** as strategic thinking tools! Use **1st Conditional** (`If + Present → will`) for concrete roadmap/contract commitments. Use **2nd Conditional** (`If + Past → would / could`) to test hypothetical trade-offs safely without sounding committed (*"If we **deferred** SSO, we **could ship** two weeks earlier"*). Use **3rd / Mixed Conditional** (`If + had V3 → would be / would have V3`) in postmortems to analyze systemic guardrails without blaming individuals.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Grammar Errors + Accusatory Postmortem Phrasing',
          badCode: `"If we will add caching, latency would drop below 50ms.
And in yesterday’s outage, if Dan didn’t push that bad config, production wouldn’t crash."`,
          goodTitle: 'Calibrated Trade-off & Blameless Systemic Counterfactual',
          goodCode: `"If we add Redis caching this sprint, P95 latency will drop below 50ms. (1st: concrete plan)
Alternatively, if we shifted reporting to a read replica, we would isolate analytics load with zero app code changes. (2nd: option exploration)
In yesterday’s incident, had our CI pipeline validated schema migrations against prod-sized fixtures, it would have caught the lock before deploy. (3rd: blameless guardrail)"`,
          whyItMatters:
            'Shifting from 1st ("If you sign, we will...") to 2nd ("If you signed a 2-year term, we could...") lets you explore deals and scope cuts hypothetically without locking yourself into a promise.',
        },
        tradeoffs: {
          title: 'Conditional Playbook for Engineers & Leaders',
          headers: ['Conditional Type', 'Structure & Signal', 'High-Impact Workplace Use Case'],
          rows: [
            [
              '1st (Real Commitment)',
              '`If` / `Unless` + Present → `will` / `can`',
              '"**Unless** Legal approves today, launch **will** slip to Monday."',
            ],
            [
              '2nd (Exploratory / Diplomatic)',
              '`If` + Past Simple (`were` / `cut`) → `would` / `could`',
              '"**If** we **trimmed** custom themes from v1, **would** Friday work?"',
            ],
            [
              '3rd & Inverted (`Had we...`)',
              '`If` + `had V3` (or `Had + S + V3`) → `would have V3`',
              '"**Had** the circuit breaker **been** enabled, checkout **would have stayed** up."',
            ],
          ],
        },
        quickCheck: {
          question:
            'In a negotiation call, you want to float a tentative idea WITHOUT making a binding promise yet. Which conditional signals "hypothetical exploration" rather than a firm commitment?',
          options: [
            {
              id: 'a',
              label: '"If we extended the onboarding window by two weeks, would your team be open to phasing Phase 2 into Q3?"',
              why: 'Correct! 2nd Conditional (`extended` ... `would`) deliberately creates psychological distance so both sides can test options safely before committing.',
            },
            {
              id: 'b',
              label: '"If we would extend the onboarding window by two weeks, will your team phase Phase 2 into Q3?"',
              why: 'Ungrammatical (`If we would...`) and mixes hypothetical `would` with direct `will`.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Use 1st Conditional for firm commitments, 2nd Conditional to float diplomatic "what-if" options, and 3rd Conditional (`Had the system...`) for blameless postmortems.',
      },
    ],
    nodeDetails: {
      c1: {
        details: 'High-likelihood operational cause & effect; pair with "unless" (= if not) or "provided that" for crisp SLA conditions.',
        metric: 'Firm Plan / SLA',
      },
      c2: {
        details: 'Tentative option-testing in design reviews & negotiations; use "If I were..." in formal contexts.',
        metric: 'Safe What-If',
      },
      c3: {
        details: 'Retrospective root-cause analysis; focus the subject on systems/guardrails rather than teammates.',
        metric: 'Systemic Retro',
      },
    },
    qaRubric: {
      weakAnswer:
        'Conditionals are sentences with `if`. Just make sure you use `would` when talking about polite things, like "If you would agree, we would start."',
      rubric: [
        'Keeps `will` and `would` strictly out of the `if`-clause in standard 1st/2nd/3rd conditionals.',
        'Leverages the 1st vs. 2nd Conditional shift intentionally to signal firm commitment (`If we add X, latency will...`) vs. tentative option-testing (`If we added X, latency would...`).',
        'Uses conditional connectors beyond `if` (`unless`, `provided that`, `as long as`, `in case`) to express precise operational guardrails.',
        'Frames 3rd/mixed conditionals around system controls (*"Had rate limiting been active..."*) rather than personal blame during retrospectives.',
      ],
    },
    references: [
      {
        label: 'British Council — Conditionals (Zero, First, Second, Third & Mixed)',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar/conditionals-zero-first-second',
      },
      {
        label: 'Google SRE Book — Blameless Postmortem Culture',
        url: 'https://sre.google/sre-book/postmortem-culture/',
      },
    ],
  },

  'en-5-linking-flow': {
    extraSlides: [
      {
        title: 'Executive Discourse Signposting: Concession → Pivot → Consequence',
        badge: 'C1/C2 Cohesion',
        body: 'Junior speakers chain thoughts with endless *"And... Also... But... So..."*, making complex arguments sound unstructured. Senior communicators guide listeners with **discourse signposts** that announce the logical relationship upfront: **Concession + Pivot** (*"While microservices improve team autonomy, they introduce distributed tracing overhead"*), **Direct Contrast** (*"Whereas Option A optimizes cost, Option B minimizes latency"*), and **Causal Resolution** (*"Consequently / Given this constraint, we recommend..."*).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Choppy "And / But / Also" Run-On Monologue',
          badCode: `"GraphQL is flexible for mobile clients.
But despite it reduces over-fetching, it makes HTTP CDN caching harder, and also N+1 queries happen on the backend, so maybe we keep REST for public endpoints."`,
          goodTitle: 'Signposted Concession → Trade-off → Recommendation',
          goodCode: `"While GraphQL eliminates over-fetching for our mobile app, it complicates edge HTTP caching and requires DataLoader discipline to prevent N+1 queries.
Despite these backend costs, it cuts mobile payload size by 65%.
Therefore, let’s adopt GraphQL for the authenticated mobile BFF, whereas public catalog APIs remain cacheable REST."`,
          whyItMatters:
            'Front-loading a concession (`While X is true, Y...`) shows stakeholders you already weighed their perspective before landing your recommendation.',
        },
        tradeoffs: {
          title: 'Grammar & Register Rules for High-Clarity Linkers',
          headers: ['Logical Move', 'Connector + Grammar Pattern', 'Common Trap to Avoid'],
          rows: [
            [
              'Concession (Clause)',
              '`Although` / `While` + **Subject + Verb**',
              'Never add `but` in the second clause! (*"Although X, ~~but~~ Y"*)',
            ],
            [
              'Concession (Noun / -ing)',
              '`Despite` / `In spite of` + **Noun / `-ing` / `the fact that`**',
              'Never write *"Despite of..."* or *"Despite it was slow..."*',
            ],
            [
              'Side-by-Side Comparison & Result',
              '`Whereas` (symmetric contrast) · `Consequently` / `Given X` (result)',
              'Overusing stiff academic words like *"Henceforth"* or *"Notwithstanding"* in Slack',
            ],
          ],
        },
        quickCheck: {
          question:
            'Two of the most frequent C1 grammar slips in Asian and European global teams appear in contrast sentences. Which sentence below is 100% grammatically clean?',
          options: [
            {
              id: 'a',
              label: '"Although the traffic tripled during Black Friday, but despite of the surge, checkout stayed below 120ms."',
              why: 'Contains BOTH classic errors: redundant `Although ..., but ...` AND invalid `despite of`!',
            },
            {
              id: 'b',
              label: '"Although traffic tripled during Black Friday, checkout stayed below 120ms — and despite the surge, error rates held at 0.01%."',
              why: 'Correct! `Although` connects two clauses with NO `but`, and `despite` takes the noun phrase `the surge` directly with NO `of`.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Lead trade-offs with `While / Although + clause` (no `but`!) or `Despite + noun` (no `of`!), contrast options with `whereas`, and land decisions with `Given X, therefore...`.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Use fancy words like "Moreover", "Furthermore", and "Nevertheless" in every sentence so your English sounds advanced.',
      rubric: [
        'Follows exact syntactic constraints: `Although / While + clause` (without redundant `but`), `Despite + noun/-ing` (never `despite of`), and `; however,` / `. However,` across full clauses.',
        'Uses concession-first framing (`While Option A offers..., Option B...`) to build executive credibility when presenting trade-offs.',
        'Avoids mechanical overuse of textbook essay transitions (`Moreover`, `Furthermore`, `Hence`) in everyday speech, preferring natural signposts (`On top of that`, `That said`, `Given that`).',
        'Signals multi-point spoken answers explicitly (*"There are two drivers here — first, latency; second, operational cost..."*) so listeners never lose the thread.',
      ],
    },
    references: [
      {
        label: 'British Council — Contrasting Ideas: Although, Despite & However',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar/contrasting-ideas-although-despite-and-others',
      },
      {
        label: 'Purdue OWL — Transitions & Logical Cohesion in Professional Writing',
        url: 'https://owl.purdue.edu/owl/general_writing/mechanics/transitions_and_transitional_devices/index.html',
      },
    ],
  },

  'en-6-idioms-nuance': {
    extraSlides: [
      {
        title: 'Calibrated Hedging vs. Weak Apologizing in Cross-Cultural Teams',
        badge: 'Executive Nuance',
        body: 'There is a critical line between **diplomatic hedging** (high executive presence) and **self-undermining qualifiers** (sounding unsure). Phrases like *"Sorry, maybe this is a dumb question, I might be totally wrong, but..."* erode your authority. Instead, use **evidence-backed hedging** (*"From a scalability standpoint, one risk worth flagging is..."*, *"My read of the telemetry suggests..."*) — and stick to globally transparent idioms (*trade-off, bottleneck, bandwidth, on the same page*) rather than obscure regional sports metaphors (*"sticky wicket"*, *"inside baseball"*).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Either Over-Blunt OR Over-Apologetic + Obscure Slang',
          badCode: `Blunt extreme: "Your architecture won’t work at scale. You missed the cache stampede."
Apologetic extreme: "Sorry to bother everyone, maybe this is a stupid point, I’m not sure, but isn’t this kind of a sticky wicket if cache expires?"`,
          goodTitle: 'Confident, Diplomatic Senior Calibration',
          goodCode: `"The happy-path design looks really clean. One edge case worth pressure-testing: if a hot cache key expires under peak load, could we hit a cache stampede against Postgres?
If we add request coalescing or jittered TTLs, we’d take that risk off the table."`,
          whyItMatters:
            'You validate your teammate’s work, name the exact technical risk without ego attack or self-deprecation, and offer a constructive path forward.',
        },
        tradeoffs: {
          title: 'Global Communication Calibration Matrix',
          headers: ['Intent', 'Avoid (Blunt or Self-Sabotaging)', 'Use Instead (Calibrated L5/L6)'],
          rows: [
            [
              'Challenging a flawed assumption',
              '"That’s wrong" / "Sorry, dumb question, maybe..."',
              '"Help me pressure-test one assumption here: how does this behave when...?"',
            ],
            [
              'Expressing calibrated certainty (80%)',
              '"I guess maybe it’s DNS?" / "It is 100% definitely DNS."',
              '"Early indicators point to DNS TTL caching — I’m verifying now."',
            ],
            [
              'Using idioms on global calls',
              'Regional sports idioms ("throw a Hail Mary", "sticky wicket")',
              'Universal business/tech idioms ("bottleneck", "bandwidth", "move the needle")',
            ],
          ],
        },
        quickCheck: {
          question:
            'On a global design review with engineers in Tokyo, Berlin, and Austin, you spot a serious race condition in a Principal Engineer’s doc. Which phrasing projects calm Staff-level authority and psychological safety?',
          options: [
            {
              id: 'a',
              label: '"Sorry, I’m probably misunderstanding because you know way more than me, but doesn’t line 4 have some kind of weird bug?"',
              why: 'Over-apologizing forces listeners to discount your expertise and leaves the actual technical failure mode vague.',
            },
            {
              id: 'b',
              label: '"The state machine flow makes a lot of sense. One scenario I’d love to walk through: if two webhooks arrive concurrently before step 4 commits, what prevents a double payout?"',
              why: 'Correct! Zero self-deprecation, zero personal attack — acknowledges the design, isolates the exact concurrency scenario, and invites collaborative problem solving.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Drop apologetic prefaces ("Sorry, dumb question"); hedge claims proportionally to evidence, validate intent first, and choose globally clear idioms.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Memorize lots of native idioms like "hit it out of the park" and "piece of cake" and always say "sorry" before disagreeing so people like you.',
      rubric: [
        'Distinguishes confident diplomatic hedging (*"One risk worth pressure-testing..."*) from authority-eroding apologies (*"Sorry, dumb question..."*).',
        'Calibrates epistemic certainty honestly (*"Telemetry confirms X"* vs. *"My working hypothesis is Y, pending trace data"*).',
        'Selects globally intelligible business/tech idioms (*on the same page, bandwidth, low-hanging fruit, reinvent the wheel*) and avoids opaque regional slang in cross-cultural calls.',
        'Disagrees on ideas without triggering defensiveness by pairing acknowledgment with a specific scenario or question.',
      ],
    },
    references: [
      {
        label: 'British Council — Hedging, Diplomacy & Nuance in Advanced English',
        url: 'https://learnenglish.britishcouncil.org/business-english',
      },
      {
        label: 'Harvard Business Review — Cross-Cultural & Executive Communication',
        url: 'https://hbr.org/topic/subject/communication',
      },
    ],
  },

  /* ========================================================================
   * 3. BUSINESS ENGLISH (6 LEVELS)
   * ======================================================================== */

  'biz-1-executive-email': {
    extraSlides: [
      {
        title: 'VP-Ready Async Memos: Decision Tags, Default Actions & Scannable Options',
        badge: 'Executive Async Comms',
        body: 'Directors and VPs triage 150+ messages a day on mobile screens. Senior leaders supercharge BLUF with three techniques: (1) **Prefix tags** in the subject (`[Decision Needed]`, `[Action Required]`, `[FYI — No Reply Needed]`), (2) **Recommendation + Trade-off Bullets** (never dump a raw problem on an exec without recommending Option A or B), and (3) **Safe Default / Silence Clause** when reversible (*"Unless you flag concerns by Thu 4 PM, we will proceed with Option A"*).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Buried Ask, Chronological Story & Open-Ended Question',
          badCode: `Subject: Vendor update / quick question

Hi Elena,
Over the past three weeks our team talked to three observability vendors. Last Tuesday Datadog gave a demo, then on Friday Grafana Cloud shared pricing, and yesterday we benchmarked log ingestion... [3 paragraphs later] ...Anyway, what do you think we should do?`,
          goodTitle: 'Tagged BLUF + Recommended Option + Clear CTA',
          goodCode: `Subject: [Approval Needed by Thu] Switch Log Pipeline to Vendor B ($38K/yr savings)

Hi Elena — Requesting your sign-off by Thu 3 PM to migrate staging/prod logs to Vendor B before our May 1 renewal.

• Cost & ROI: Cuts annual spend from $92K → $54K (-41%) at our 4 TB/day volume.
• Migration Risk: Low — dual-shipping runs for 7 days with instant DNS rollback.
• Alternative: Renew Vendor A at $92K (+12% YoY hike) if we want zero eng effort (2 dev-days).

Next step: Reply "Approved" for Vendor B (recommended) by Thu 3 PM so Legal can execute prior to the May 1 auto-renewal cutoff.`,
          whyItMatters:
            'An executive reading on their phone between meetings gets the ask, dollar impact, risk mitigation, alternative, and exact one-word reply mechanism in 20 seconds.',
        },
        tradeoffs: {
          title: 'Subject Prefix & Async CTA Cheat-Sheet',
          headers: ['Email Intent', 'Subject Tag & Opening Line', 'Best Closing Call-to-Action (CTA)'],
          rows: [
            [
              'Budget / Scope Sign-Off (1-way door)',
              '`[Approval Needed by <Day>]` + 1-line ask + recommended option',
              '"Please reply \'Approved\' (Option A) or \'Option B\' by Thu 3 PM."',
            ],
            [
              'Reversible Tech / Process Choice (2-way door)',
              '`[Aligning] Moving release cutoff to Tue 2 PM`',
              '"Unless anyone flags a blocker by Wed EOD, we’ll roll this out next sprint."',
            ],
            [
              'Milestone / Executive Visibility Only',
              '`[FYI] Q2 Payments Migration Complete (-35% P99)`',
              '"No action needed — full metrics dashboard linked below for reference."',
            ],
          ],
        },
        quickCheck: {
          question:
            'You are emailing a busy VP about a reversible internal tooling roll-out (a 2-way door) where waiting 5 days for an explicit "yes" would stall your team. Which closing CTA keeps velocity high without surprising leadership?',
          options: [
            {
              id: 'a',
              label: '"Let me know whenever you get a chance to read the attached 12-page doc and tell me your thoughts!"',
              why: 'Vague deadline + heavy homework + open-ended question guarantees your email sits unread for two weeks.',
            },
            {
              id: 'b',
              label: '"Recommendation: Proceed with Cohort 1 rollout on Monday. No reply needed if this looks good — please flag any concerns by Friday 2 PM."',
              why: 'Correct! Stating a clear recommendation with a time-boxed opt-out ("default-to-action" for reversible decisions) respects executive bandwidth and protects team velocity.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Tag the subject (`[Approval Needed]` vs `[FYI]`), put your ask and recommendation in sentence 1, quantify options in 3 bullets, and make replying effortless.',
      },
    ],
    nodeDetails: {
      s: {
        details: 'Front-load status tag + topic + deadline in <65 chars so mobile inbox previews show the full ask.',
        metric: '<65 chars + Tag',
      },
      b: {
        details: 'State the exact decision/approval requested and your recommended option in the very first sentence.',
        metric: 'Sentence #1 Ask',
      },
      c: {
        details: 'Limit context to 3 parallel bullets covering ROI/Impact, Risk/Mitigation, and Viable Alternative.',
        metric: '3 bullets max',
      },
      n: {
        details: 'Name a single DRI, an exact date/timezone cutoff, and a friction-free reply format.',
        metric: 'Owner + Timestamp',
      },
    },
    qaRubric: {
      weakAnswer:
        'Start emails politely with "I hope this email finds you well", explain the full background chronologically so the executive understands how hard the team worked, and end with "Let me know your thoughts."',
      rubric: [
        'Eliminates chronological throat-clearing and opens sentence #1 with the explicit ask, impact, and recommended option (BLUF).',
        'Uses explicit subject-line triage tags (`[Decision Needed by Thu]`, `[FYI — No Action]`) and keeps total body length scannable in <30 seconds.',
        'Presents structured options with quantified business impact and mitigated risks rather than delegating raw problem-solving upward.',
        'Closes with an unambiguous single-owner CTA, timezone-explicit deadline, and (for reversible 2-way doors) a sensible default action.',
      ],
    },
    references: [
      {
        label: 'Harvard Business Review — How to Write Email with Military Precision (BLUF)',
        url: 'https://hbr.org/2016/11/how-to-write-email-with-military-precision',
      },
      {
        label: 'Purdue OWL — Executive Memos & Action-Oriented Business Writing',
        url: 'https://owl.purdue.edu/owl/subject_specific_writing/professional_technical_writing/memos/index.html',
      },
    ],
  },

  'biz-2-meetings': {
    extraSlides: [
      {
        title: 'Facilitating High-Signal Global Meetings: Interjecting, Parking & Locking DRIs',
        badge: 'Meeting Leadership',
        body: 'In cross-timezone video calls, passive attendees get talked over while unmoderated tangents eat 40 minutes without a decision. High-agency contributors steer meetings using three verbal moves: **Smooth Interjection** (*"Building on Maya’s point..."* / *"Quick time-check — before we move past pricing..."*), **The Parking Lot Redirect** (*"Great edge case — let’s park the schema details for a 15-min eng sync so we lock the Q3 launch date with Product first"*), and **The DRI Lock** (*"Who is the single DRI on X, and by what date?"*).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Passive Silence or Abrupt Interruption + Fuzzy Close',
          badCode: `Interrupting: "Stop, you are talking off-topic about CSS."
Closing: "Okay we’re out of time! Someone on backend should probably check the Stripe webhook soon. Bye everyone!"`,
          goodTitle: 'Respectful Redirect + Explicit DRI & Deadline Close',
          goodCode: `Redirecting: "That’s an important UX detail, Raj — to make sure we resolve today’s go/no-go decision in our last 10 minutes, can we park the CSS animation states and take that async in #checkout-ui?"
Closing: "Quick 30-second recap before we drop: (1) We’re greenlit for May 12 launch; (2) Kenji owns the Stripe webhook retry test by Wed EOD; (3) I’ll post these notes in Slack right now."`,
          whyItMatters:
            '"Someone should check X" means NOBODY checks X. Naming one Directly Responsible Individual (DRI) + date + written follow-up turns meetings into shipped outcomes.',
        },
        tradeoffs: {
          title: 'Live Meeting Facilitation Phrase Matrix',
          headers: ['Meeting Moment', 'High-Presence Global Phrase', 'Why It Works'],
          rows: [
            [
              'Jumping into a fast-moving discussion',
              '"Could I jump in for 20 seconds on the latency numbers?"',
              'Time-boxing your interjection ("for 20 seconds") lowers resistance instantly',
            ],
            [
              'Pulling a 10-person call out of a rabbit hole',
              '"To respect everyone’s time, let’s park X for a small-group sync and lock Y now."',
              'Validates the tangent while protecting the room’s primary decision goal',
            ],
            [
              'Testing false consensus before ending',
              '"Just to stress-test alignment: are we agreeing to cut Feature C from May 12?"',
              'Surfaces hidden disagreements in the room instead of 2 weeks later!',
            ],
          ],
        },
        quickCheck: {
          question:
            'Two senior engineers spend 8 minutes debating a low-level database index detail during a 30-minute VP roadmap review. As tech lead, how do you steer the call back without making them lose face?',
          options: [
            {
              id: 'a',
              label: '"Acknowledge & Park: \'Both index designs are solid points — since that won’t change the Q3 headcount estimate, let’s take the benchmark offline right after this call and bring Elena back to slide 3.\'"',
              why: 'Correct! You affirm their technical rigor, explain *why* it can move offline (doesn’t block the VP decision), and smoothly restore the agenda.',
            },
            {
              id: 'b',
              label: '"Stay silent and let them debate for the remaining 22 minutes so you don’t look controlling."',
              why: 'Abdicating facilitation wastes executive review time and leaves your roadmap unapproved.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Time-box your interjections, park two-person rabbit holes kindly, and never end a call without naming `[Single DRI] + [Deliverable] + [Date]`.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Wait until there is a long pause before speaking, never interrupt anyone more senior, and send a calendar invite for another meeting if you run out of time.',
      rubric: [
        'Claims airtime constructively on fast video calls using concise, time-boxed bridges (*"Quick 20-second build on that..."*).',
        'Checks comprehension proactively using paraphrase verification (*"To make sure we’re aligned, does that mean...?"*) rather than nodding along to ambiguity.',
        'Redirects tangents gracefully with the Acknowledge → Park → Refocus pattern without embarrassing teammates.',
        'Closes every discussion by locking a single DRI (never "we" or "backend team"), concrete deliverable, deadline, and written Slack/email recap.',
      ],
    },
    references: [
      {
        label: 'Harvard Business Review — How to Run a Great Virtual Meeting',
        url: 'https://hbr.org/topic/subject/meetings',
      },
      {
        label: 'StaffEng — Facilitating Alignment & Technical Discussions',
        url: 'https://staffeng.com/guides/',
      },
    ],
  },

  'biz-3-polite-pushback': {
    extraSlides: [
      {
        title: 'Executive Pushback: Shared Goal → Constraint Math → Trade-off Menu',
        badge: 'Stakeholder Diplomacy',
        body: 'When stakeholders demand urgent unscheduled work, two instincts fail: **Blunt Refusal** (*"No, our sprint is locked"*) makes you look obstructive, while **People-Pleasing Yes** (*"We’ll squeeze it in"*) causes silent quality collapse and weekend burnout. Senior leaders reframe capacity as a **zero-sum portfolio choice** the stakeholder helps make: *"We’re 100% aligned on unblocking Enterprise Deal X. With 4 engineers this sprint, adding SSO means trading off either (A) Q2 Billing Export or (B) shipping an MVP SAML flow first — which drives higher Q2 impact?"*',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Defensive Gatekeeping vs. Burnout Overcommitment',
          badCode: `Gatekeeping: "Did you read our sprint rules? You can’t drop requests mid-sprint. File a Jira ticket for Q4."
People-pleasing: "Uh, okay, I guess we can try to do both by Friday even though QA won’t have time to test."`,
          goodTitle: 'Collaborative Capacity Math + Executive Choice Menu',
          goodCode: `"Totally see why landing Acme’s custom audit log before quarter-end is high priority.
Right now the squad is 100% allocated to PCI compliance (hard June 30 regulatory deadline) and Self-Serve Onboarding.
To fit Acme in safely with full QA, we have two clean paths:
• Option A: Swap out Self-Serve Onboarding (pushes it 2 weeks to July 14) and ship full Acme audit logs June 27.
• Option B: Keep Onboarding on track and give Acme a signed weekly S3 CSV export on June 27, followed by the UI in July.
Happy to support whichever trade-off maximizes Q2 revenue — should we loop in Product to confirm?"`,
          whyItMatters:
            'You never said "No" — you protected engineering quality and regulatory commitments while making the true opportunity cost transparent.',
        },
        tradeoffs: {
          title: 'Diplomatic Pushback Playbook by Scenario',
          headers: ['Pressure Scenario', 'Ineffective Reflex', 'High-Trust Senior Reframe'],
          rows: [
            [
              'Mid-sprint urgent feature drop',
              '"Impossible — sprint is locked."',
              '"Happy to pull this in! Which current P1 item should we swap out to make room?"',
            ],
            [
              'Arbitrary deadline with unvalidated scope',
              '"We’ll skip tests to hit Friday."',
              '"To keep Friday rock-solid, here’s the MVP slice we can ship safely vs. Phase 2 next week."',
            ],
            [
              'Request outside your team’s charter',
              '"Not my job / ask Infra."',
              '"To keep our critical path unblocked, Infra owns X — let me warm-intro @Dan in thread."',
            ],
          ],
        },
        quickCheck: {
          question:
            'A Sales Director DMs you: *"Can you just quickly add custom PDF branding by tomorrow morning? Should only take an hour!"* In reality it touches 3 services and needs 3 days. What is the strongest reply?',
          options: [
            {
              id: 'a',
              label: '"Actually it’s way harder than an hour because our PDF service uses legacy Puppeteer templates across 3 repos."',
              why: 'Focusing only on internal technical complaints sounds defensive and offers zero business path forward for tomorrow’s demo.',
            },
            {
              id: 'b',
              label: '"Want to help you nail tomorrow’s demo! Full multi-service PDF branding takes ~3 days with QA, so for tomorrow morning we can provide a co-branded static sample PDF for the pitch, and schedule automated branding for next sprint if the deal advances."',
              why: 'Correct! Solves the stakeholder’s *real* immediate business need (tomorrow’s sales pitch) in 30 minutes while protecting production engineering scope.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Align on the business goal first, expose capacity constraints with calm data, and offer a clear swap or MVP option so quality is never the hidden trade-off.',
      },
    ],
    nodeDetails: {
      a: {
        details: 'Show you are on the same team solving the same business goal before introducing any engineering constraint.',
        metric: 'Lower defensiveness',
      },
      c: {
        details: 'State engineering effort and competing commitments neutrally as objective math — never treat QA/testing as optional.',
        metric: 'Protect quality bar',
      },
      o: {
        details: 'Present 2–3 concrete options (Scope MVP vs. Timeline shift vs. Priority swap) and invite joint prioritization.',
        metric: 'Shared agency',
      },
    },
    qaRubric: {
      weakAnswer:
        'Be firm and tell stakeholders "No" immediately so they respect boundaries, or work extra hours quietly so you seem like a team player.',
      rubric: [
        'Validates the underlying business objective first so pushback feels like partnership rather than obstruction.',
        'Treats security, testing, and production stability as non-negotiable constants — trading off scope, timeline, or priority swaps instead.',
        'Translates technical complexity into concrete business options (Option A: fast MVP slice; Option B: full scope via priority swap).',
        'Escalates priority conflicts transparently to shared product/exec owners when two stakeholders claim conflicting P0s.',
      ],
    },
    references: [
      {
        label: 'Harvard Business Review — How to Say No to More Work Politely',
        url: 'https://hbr.org/topic/subject/managing-up',
      },
      {
        label: 'Tech Interview Handbook — Behavioral Conflict & Pushback Questions',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
      },
    ],
  },

  'biz-4-presentations': {
    extraSlides: [
      {
        title: 'Action Titles & The Minto Pyramid: Translating Tech Metrics into Dollars & Risk',
        badge: 'Executive Storytelling',
        body: 'In engineering demos, speakers often build up bottom-up like a mystery novel (*"First we profiled heap allocations, then tuned GC..."*) while executives tune out by slide 2. Flip to Barbara Minto’s **Pyramid Principle**: lead with the **Governing Answer**, put **Action Titles** on every slide (*"Edge Caching Cut Checkout Drop-Off by 18% (+$420K ARR)"* instead of *"Q3 Caching Metrics"*), and translate every technical metric (`ms`, `CPU%`, `error rate`) into **Revenue, Cost, or Risk**.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Topic Title + Reading Raw Chart Axes Aloud',
          badCode: `Slide Title: "Q3 Database & API Latency Chart"
Spoken: "So on this chart, the blue line is June at 850 milliseconds and the green line is September at 190 milliseconds, and CPU went from 78% down to 31% after we added read replicas..."`,
          goodTitle: 'Action Title + Insight → Business Impact → Clear Ask',
          goodCode: `Slide Title: "78% Faster API Response Lifted Trial Conversion by +6.2% ($310K ARR)"
Spoken: "Here’s the headline from Q3: cutting API P95 latency from 850ms to 190ms removed our #1 onboarding drop-off, adding $310K in annualized ARR while halving database CPU headroom risk.
To capture the same lift on EU traffic in Q4, we’re asking for 2 engineer-weeks to replicate this read-replica topology in Frankfurt."`,
          whyItMatters:
            'Even if the CFO only glances at your slide titles for 15 seconds, the Action Titles tell the complete strategic story and justify your Q4 investment ask.',
        },
        tradeoffs: {
          title: 'Translating Engineering Metrics for Executive Audiences',
          headers: ['Raw Engineering Metric', 'Executive "So What?" Translation', 'Crisp Spoken Bridge Phrase'],
          rows: [
            [
              'P95 latency 900ms → 180ms',
              'Conversion lift, lower churn, enterprise SLA compliance',
              '"In customer terms, this means 4.8% more checkouts complete..."',
            ],
            [
              'CI/CD deploy time 55m → 8m',
              'Faster feature time-to-market & 7× faster incident MTTR',
              '"This lets us ship customer fixes in under 10 minutes instead of an hour..."',
            ],
            [
              'Legacy auth tech-debt refactor',
              'Unblocks SOC2 enterprise deals & eliminates SEV-1 breach risk',
              '"Retiring this module unblocks $1.2M in enterprise security reviews..."',
            ],
          ],
        },
        quickCheck: {
          question:
            'You are pitching a 3-week observability refactor to a non-technical VP of Product. Which opening hook wins budget fastest?',
          options: [
            {
              id: 'a',
              label: '"We want to migrate from Winston JSON logs to OpenTelemetry distributed spans with W3C traceparent headers across 14 Node services."',
              why: 'Pure implementation jargon — tells a Product VP zero about why 3 weeks of roadmap capacity should go here.',
            },
            {
              id: 'b',
              label: '"Over the last quarter, slow incident diagnosis cost us 4.5 hours of checkout downtime (~$95K). Spending 3 weeks on unified tracing cuts our mean-time-to-detect from 45 minutes to under 3 minutes before Black Friday."',
              why: 'Correct! Leads with quantified business pain ($95K + Black Friday risk), states the measurable outcome (45m → <3m diagnosis), and justifies the 3-week investment.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Write full-sentence Action Titles on every slide, lead with the Governing Insight, and bridge every technical metric directly to Revenue, Cost, Velocity, or Risk.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Put all your benchmark tables on slides so leaders see the proof, walk chronologically through what your team coded, and wait until the final slide to reveal the conclusion.',
      rubric: [
        'Applies top-down Pyramid structure: leads with the headline business conclusion in the first 30 seconds, backed by 2–3 supporting pillars.',
        'Replaces generic topic labels ("Q3 Performance") with quantified Action Titles ("40% Faster Checkout Added $180K/mo Revenue").',
        'Translates technical metrics (latency, CPU, test coverage, MTTR) into executive currencies: ARR, cloud cost savings, delivery velocity, or regulatory/outage risk.',
        'Uses crisp verbal signposts (*"Notice the inflection point in column 3 — here is why that matters for Q4..."*) and closes with a single concrete decision ask.',
      ],
    },
    references: [
      {
        label: 'Harvard Business Review — Data Storytelling & Executive Presentations',
        url: 'https://hbr.org/topic/subject/presentations',
      },
      {
        label: 'StaffEng — Writing & Presenting Engineering Strategy to Leadership',
        url: 'https://staffeng.com/guides/engineering-strategy/',
      },
    ],
  },

  'biz-5-negotiation': {
    extraSlides: [
      {
        title: 'Principled Negotiation: Uncovering Interests, Anchoring & MESO Packages',
        badge: 'Advanced Negotiation',
        body: 'In vendor, client, compensation, and cross-org negotiations, haggling over a single number turns collaborative partners into adversaries. Apply **Harvard Principled Negotiation** + **MESO (Multiple Equivalent Simultaneous Offers)**: (1) Ask calibrated diagnostic questions (*"What makes Q2 launch a hard constraint on your side?"*) to uncover hidden levers (term length, payment schedule, case-study rights, scope phasing), then (2) present **2–3 packages simultaneously** that all satisfy your margin/capacity floor while letting the counterpart pick what they value most.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Unilateral Concession or Rigid Ultimatum',
          badCode: `Caving: "Okay, since you said our $100K quote is too high, we can drop it to $75K with the exact same scope."
Ultimatum: "Our price is $100K firm. Take it or leave it."`,
          goodTitle: 'Diagnostic Discovery + 3-Package Conditional MESO Offer',
          goodCode: `"We’d love to make this partnership work within your Q2 cash-flow constraints while keeping dedicated 24/7 SRE coverage intact.
Here are three ways we can structure the agreement:
• Package A (Lowest Year-1 Cash): $78K in Year 1 with a 2-year commitment and annual upfront billing.
• Package B (Phased Scope): $75K/yr for Core Platform in Q2, adding the Analytics Module in Q4 when your new budget unlocks.
• Package C (Standard 1-Year): $96K/yr all-inclusive on a 12-month term with quarterly billing.
Which structure aligns best with your CFO’s priorities?"`,
          whyItMatters:
            'Presenting three equivalent packages shifts the counterpart’s brain from *"Can I squeeze them harder?"* to *"Which of these three options works best for us?"* — preserving value and rapport.',
        },
        tradeoffs: {
          title: 'High-Leverage Negotiation Levers & Phrasing Matrix',
          headers: ['Negotiation Move', 'Calibrated Senior Phrase', 'Strategic Effect'],
          rows: [
            [
              'Diagnosing hidden interests behind a demand',
              '"Help me understand what’s driving the 25% target — is it Q2 cash cap or total TCO?"',
              'Uncovers non-price tradeables (billing cadence, multi-year, scope phasing)',
            ],
            [
              'Deflecting an aggressive anchor calmly',
              '"To deliver 99.99% SLA, we wouldn’t be able to do $70K at full scope — let’s look at how we adjust variables to hit your budget."',
              'Says "no" to the unworkable price without rejecting the relationship',
            ],
            [
              'Trading conditional concessions (`If... then...`)',
              '"If you’re able to confirm signature by May 15 and co-author a case study, we can waive the $12K onboarding fee."',
              'Every concession extracts reciprocal value and protects list pricing integrity',
            ],
          ],
        },
        quickCheck: {
          question:
            'During a Staff Engineer compensation negotiation, the recruiter says: *"Base salary is capped at $210K for this band."* Which response uses principled multi-variable negotiation?',
          options: [
            {
              id: 'a',
              label: '"I understand band caps on base salary. Looking at total compensation, if base stays at $210K, could we bridge the $25K gap via an additional RSU grant or a Year-1 sign-on bonus — if so, I’m excited to sign this week."',
              why: 'Correct! Accepts the genuine institutional constraint gracefully, pivots to flexible levers (equity / sign-on), and pairs the ask with a high-value "get" for the recruiter (closing this week).',
            },
            {
              id: 'b',
              label: '"Okay, I guess $210K is fine then, I’ll sign right now." (or "Give me $235K base or I walk.")',
              why: 'Either leaves $25K+ on the table immediately without exploring equity/sign-on levers, or issues a brittle ultimatum against a hard HR band rule.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Probe underlying interests with `"Help me understand..."`, trade across multiple variables (`If you..., we can...`), and offer 2–3 equivalent MESO packages.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Start by asking for double what you want, refuse to budge until the last minute, or split the difference 50/50 quickly to avoid awkwardness.',
      rubric: [
        'Separates surface positions ("25% discount") from underlying interests (quarterly cash cap, risk reduction, go-live timing) using open "How / What" questions.',
        'Anchors on differentiated business value and ROI before discussing price or scope concessions.',
        'Never grants unilateral concessions — pairs every "give" with a conditional "get" (`If we lock X, we can include Y`).',
        'Uses MESO (Multiple Equivalent Simultaneous Offers) across non-price levers (scope phasing, term length, payment terms, equity/sign-on) to expand the pie.',
      ],
    },
    references: [
      {
        label: 'Harvard Program on Negotiation — Principled Negotiation: Focus on Interests to Create Value',
        url: 'https://www.pon.harvard.edu/daily/negotiation-skills-daily/principled-negotiation-focus-interests-create-value/',
      },
      {
        label: 'Harvard Program on Negotiation — Multiple Equivalent Simultaneous Offers (MESO)',
        url: 'https://www.pon.harvard.edu/daily/dealmaking-daily/make-multiple-offers/',
      },
    ],
  },

  'biz-6-stakeholder-alignment': {
    extraSlides: [
      {
        title: 'Early Risk Escalation: The "No-Surprises" Executive Playbook',
        badge: 'Executive Presence',
        body: 'Nothing destroys executive trust faster than reporting *"Green, Green, Green... RED (we missed launch)"*! Senior leaders escalate slipping timelines the **moment** confidence drops below ~70% ("Yellow"), bringing: (1) **Plain Headline Fact** (zero excuses or finger-pointing), (2) **Contained Blast Radius** (what is *still* safe so leaders don’t panic), (3) **Concrete Mitigation & Decisions Needed**, and (4) **Predictable Checkpoint Cadence**.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Late Panic + Finger-Pointing at Another Team',
          badCode: `"Bad news — tomorrow’s enterprise launch is canceled because the Security team took forever reviewing our pen-test tickets and Vendor X’s sandbox broke on Tuesday. We aren’t sure when it’ll be ready, maybe late next week?"`,
          goodTitle: 'Early, Calm Ownership + Contained Impact + Recovery Plan',
          goodCode: `"Heads-up on May 15 Enterprise Launch — flagging a 3-business-day slip on custom webhook signing (moving target go-live to Wednesday, May 20).

• What’s unaffected: Core dashboard & SSO are QA-signed and ready for tomorrow’s pilot cohort (8 of 10 customers).
• Cause & Mitigation: Pen-test surfaced replay-attack hardening needed on webhooks; @Sora and @Liam are pairing on nonce validation today (PR in review by 5 PM, re-test Monday).
• Decision needed: Confirm whether you prefer onboarding the 8 unaffected customers tomorrow as planned (recommended) while holding the 2 webhook customers until Wednesday.
• Next checkpoint: Tomorrow (Fri) at 11 AM ET with pen-test re-verification status."`,
          whyItMatters:
            'Notice the shift from helpless victim ("Security took forever, maybe next week?") to trusted executive partner ("8 of 10 customers can still launch tomorrow; here is the exact Wednesday plan for the other 2").',
        },
        tradeoffs: {
          title: 'Crisis & Slippage Communication Matrix',
          headers: ['Failure Mode to Avoid', 'Why It Breaks Trust', 'Executive-Presence Replacement'],
          rows: [
            [
              'Hiding "Yellow" hoping for a weekend miracle',
              'Robbing Sales/CS/Execs of lead time to manage customers',
              '"Flagging early while we still have 2 weeks of runway to adjust scope..."',
            ],
            [
              'Blaming dependencies ("Infra broke us")',
              'Signals low ownership; leaders see one company to the customer',
              '"An upstream auth constraint surfaced during load testing; we’ve partnered with Infra to..."',
            ],
            [
              'Open-ended uncertainty ("Working on it ASAP")',
              'Triggers executive micromanagement & hourly status pings',
              '"Next verified update: Tue 2 PM UTC (or sooner if staging passes early)."',
            ],
          ],
        },
        quickCheck: {
          question:
            'Ten days before a major launch, integration tests reveal a 40% chance the reporting module slips by 4 days. Should you tell leadership now or wait 7 days to see if overtime fixes it?',
          options: [
            {
              id: 'a',
              label: 'Escalate now as "Amber / At-Risk" with a concrete de-scoping fallback option and a 48-hour checkpoint',
              why: 'Correct! Escalating 10 days out gives Product and Customer Success leverage to trim non-essential scope or stage customer comms smoothly — turning a potential crisis into routine portfolio management.',
            },
            {
              id: 'b',
              label: 'Keep status Green for another week so executives don’t worry needlessly if the team pulls off weekend overtime',
              why: 'Hope is not a strategy — surprising leadership 72 hours before launch burns years of hard-won credibility.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Surface "Yellow" risks early, never throw partner teams under the bus, bound what is NOT impacted, and commit to an exact next update timestamp.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Apologize profusely, explain which upstream vendor or teammate caused the delay so leadership knows it wasn’t your fault, and promise to work all weekend until it’s fixed.',
      rubric: [
        'Escalates proactively when confidence drops ("Amber/Yellow") while leadership still has time to adjust scope or customer expectations.',
        'States the headline impact in sentence #1 without defensiveness, minimization, or blaming sibling teams.',
        'Explicitly bounds the blast radius (clarifying which customers, workflows, or milestones remain unaffected and safe to proceed).',
        'Brings a concrete mitigation owner, revised ETA, optional scope trade-off, and a fixed cadence for the next checkpoint.',
      ],
    },
    references: [
      {
        label: 'Harvard Business Review — How to Deliver Bad News to Stakeholders & Executives',
        url: 'https://hbr.org/topic/subject/crisis-communication',
      },
      {
        label: 'StaffEng — Managing Up & Stakeholder Alignment',
        url: 'https://staffeng.com/guides/',
      },
    ],
  },

  /* ========================================================================
   * 4. IT & ENGINEERING ENGLISH (6 LEVELS)
   * ======================================================================== */

  'it-1-daily-standup': {
    extraSlides: [
      {
        title: 'High-Signal Async & Live Standups: Outcomes, Risk Flags & Offline Parking',
        badge: 'Global Agile Comms',
        body: 'In distributed engineering teams across US/EU/APAC, standup isn’t for proving you were busy — it’s for **synchronizing team dependencies and surfacing risk early**! Replace low-signal activity verbs (*"worked on", "looked at", "attended meetings"*) with verifiable state transitions (*"merged PR #418 to staging", "isolated the OOM spike to PDF workers", "at risk for Friday cutoff unless..."*), and immediately move 2-person debugging to the **post-standup parking lot**.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Vague Activity Log + Dragging 10 People into Debugging',
          badCode: `"Yesterday I was working on the billing ticket, reading some Stripe docs, had two meetings, and fixed some tests. Today I’ll continue working on the same ticket. Oh, by the way Sam, why does line 84 of WebhookController return 400 when metadata is null? Let me share my screen for 10 minutes..."`,
          goodTitle: '45-Second Outcome + Sprint Risk Signal + Crisp Offline Ask',
          goodCode: `"Yesterday: Merged the idempotent retry handler (PR #418) — verified green in staging.
Today: Wiring the Stripe webhook signature check (PAY-209); targeting PR open by 4 PM.
Blocker / Ask: Seeing an unexpected 400 on null metadata in sandbox — @Sam, could you and I hang back for 5 minutes right after standup to check the schema contract?"`,
          whyItMatters:
            'Your PM and teammates know in 30 seconds what shipped, what lands today, and where help is needed — without holding 8 other engineers hostage!',
        },
        tradeoffs: {
          title: 'Standup Phrasing Upgrade Cheat-Sheet',
          headers: ['Fuzzy Junior Update', 'Crisp Senior Engineering Phrase', 'Why Teammates Prefer It'],
          rows: [
            [
              '"Still working on AUTH-104 (Day 4)"',
              '"AUTH-104 is 80% complete (token rotation done; finishing refresh-race tests today — still on track for Thu)."',
              'Makes sub-task progress and sprint deadline confidence visible',
            ],
            [
              '"No blockers" (while stuck for 6 hours)',
              '"Not hard-blocked yet, though if local Kafka keeps flaking past noon I’ll ping @DevOps for a pair."',
              'Time-boxes solo rabbit holes and gives early warning',
            ],
            [
              'Debating architecture mid-standup',
              '"Good design question — let’s park that for a 10-min huddle right after standup with @Mei and @Dan."',
              'Keeps daily standup under 10–15 minutes for the whole squad',
            ],
          ],
        },
        quickCheck: {
          question:
            'You spent all of yesterday investigating a gnarly production race condition and wrote zero lines of PR code yet. How do you report this so your update sounds senior and informative rather than stuck?',
          options: [
            {
              id: 'a',
              label: '"Yesterday I just debugged logs all day, nothing finished yet, today I will keep debugging."',
              why: 'Gives zero signal on what hypotheses were ruled out or how close you are to mitigation.',
            },
            {
              id: 'b',
              label: '"Yesterday I narrowed the checkout race condition down to concurrent session writes in Redis and reproduced it in a local test; today I’m implementing a Lua atomic lock and aiming for a PR by EOD."',
              why: 'Correct! Framing investigation in terms of **eliminated hypotheses + reproduction + today’s concrete fix** shows clear engineering momentum.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Report verifiable state changes (merged, reproduced, PR open by 4 PM), flag timeline risk early, and take 2-person debugging to the post-standup huddle.',
      },
    ],
    nodeDetails: {
      y: {
        details: 'Name concrete state transitions: merged PR #X, deployed to staging, reproduced bug Y, or unblocked teammate Z.',
        metric: '15 sec · Outcomes',
      },
      t: {
        details: 'Commit to one verifiable milestone for the next 24 hours (e.g. "open PR for PAY-209 by 4 PM").',
        metric: '15 sec · Next Milestone',
      },
      b: {
        details: 'Name the exact dependency, person needed (@Name), and propose a 5-min post-standup sync.',
        metric: '15 sec · Unblock Ask',
      },
    },
    qaRubric: {
      weakAnswer:
        'List every meeting you attended and every file you opened chronologically, and if you hit a bug, share your screen during standup so everyone watches you debug.',
      rubric: [
        'Keeps spoken updates within 45–60 seconds focused on ticket/PR state transitions and customer-facing outcomes rather than raw activity.',
        'Turns multi-day tasks or investigations into concrete sub-milestones (*"Reproduced in test yesterday; implementing atomic lock today"*).',
        'Calls out sprint timeline risks proactively (*"On track for Thursday"* vs. *"At risk unless Legal signs off on copy today"*).',
        'Names specific people for blockers and parks technical deep-dives for an immediate post-standup huddle.',
      ],
    },
    references: [
      {
        label: 'Tech Interview Handbook — Cross-Functional & Team Collaboration Signals',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
      },
      {
        label: 'Google Engineering Practices — Fast, High-Signal Developer Communication',
        url: 'https://google.github.io/eng-practices/',
      },
    ],
  },

  'it-2-pr-commits': {
    extraSlides: [
      {
        title: 'Reviewer-Empathy PR Descriptions: Context, Trade-offs, Rollout & Verification',
        badge: 'Google CL Standards',
        body: 'Code tells a reviewer *how* lines changed, but never **why** you rejected simpler alternatives or **how safely it deploys**! Senior engineers write PR descriptions that cut review turnaround in half by covering four crisp blocks: (1) **Context / Why** (link ticket + root bug/user pain), (2) **Key Design Decision & Trade-off** (guide reviewer eyes to the tricky file first!), (3) **Verification Proof** (test commands, `EXPLAIN ANALYZE`, or before/after screenshot), and (4) **Rollout / Rollback Safety** (feature flag, backwards-compatible DB migration).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Zero-Context Commit & Empty PR Body ("Fix stuff")',
          badCode: `Commit: fixed webhook bug and changed db table
PR Description:
Fixes #892. Changed some files in billing/. Please approve quickly need to deploy today.`,
          goodTitle: 'Imperative Conventional Commit + Structured Senior PR Summary',
          goodCode: `fix(billing): deduplicate Stripe invoice.paid webhooks via unique event_id

## Why
Flaky upstream retries delivered duplicate \`invoice.paid\` events within 80ms, crediting 14 accounts twice during May 2 peak (#892).

## What & Key Trade-off
- Added nullable-safe \`stripe_event_id UNIQUE\` constraint + \`INSERT ... ON CONFLICT DO NOTHING\` guard in \`WebhookProcessor.ts\` (start review here!).
- Chose Postgres unique index over Redis TTL lock so deduplication survives Redis failover with ACID guarantees alongside the ledger write.

## Verification & Rollout Safety
- Added concurrency integration test (20 parallel webhook deliveries → exactly 1 ledger row).
- Migration is additive & non-blocking (\`CREATE UNIQUE INDEX CONCURRENTLY\`); safe to roll back app binary independently.`,
          whyItMatters:
            'A staff reviewer can validate your invariants, migration lock safety, and rollback plan in 3 minutes — and `git blame` readers 2 years later inherit priceless institutional memory.',
        },
        tradeoffs: {
          title: 'Commit & PR Writing Cheat-Sheet Matrix',
          headers: ['Artifact Section', 'Gold-Standard Rule', 'Example Phrasing'],
          rows: [
            [
              'Commit Subject (≤50–72 chars)',
              'Type(scope): imperative verb ("If applied, this commit will...")',
              '`feat(auth): enforce PKCE on OAuth2 callback`',
            ],
            [
              'Reviewer Navigation Note',
              'Point out mechanical noise vs. high-risk logic files',
              '"90% of diff is auto-generated types; focus review on `token.ts`."',
            ],
            [
              'Deployment & Migration Blast Radius',
              'State feature flags, backward compatibility & rollback steps',
              '"Guarded behind `ff_new_checkout` (0% default); zero-downtime rollback."',
            ],
          ],
        },
        quickCheck: {
          question:
            'Your PR touches 28 files: 26 files are mechanical variable renames, and 2 files change payment retry logic. What single line in your PR description helps reviewers most?',
          options: [
            {
              id: 'a',
              label: '"Sorry for the big PR, please check everything carefully."',
              why: 'Apologies don’t reduce cognitive load — reviewers often skim all 28 files fatigued and miss a bug in the 2 critical payment files!',
            },
            {
              id: 'b',
              label: '"Review tip: Commit 1 (26 files) is a pure automated IDE rename with zero behavior change; Commit 2 (`RetryPolicy.ts`, `ChargeService.ts`) contains all new retry backoff logic — better yet, split mechanical refactors into a separate prerequisite PR!"',
              why: 'Correct! Guiding reviewers by commit/file (and ideally splitting pure refactors into separate small PRs) drastically improves defect detection and merge speed.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Write imperative Conventional Commits, keep PRs small and single-purpose, and document Why, Rejected Alternatives, Verification, and Rollback Safety.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Write short commit messages like "update code" or "fix bug" because the diff already shows what changed, and put everything into one big PR at the end of the week.',
      rubric: [
        'Formats commit subjects in imperative mood with clear scope (`fix(orders): prevent negative refund totals`) rather than past-tense diary entries (`fixed stuff`).',
        'Explains *Why* the change is needed and *Why* key trade-offs were chosen over alternatives — never just repeating *What* the diff already shows.',
        'Includes concrete verification evidence (automated tests, benchmark deltas, UI screenshots) and explicit rollout/migration/rollback safety notes.',
        'Splits mechanical refactors/renames from behavioral changes into small, atomic PRs (<300–400 LOC) with a clear "where to start reviewing" signpost.',
      ],
    },
    references: [
      {
        label: 'Google Engineering Practices — Writing Good CL / PR Descriptions',
        url: 'https://google.github.io/eng-practices/review/developer/cl-descriptions.html',
      },
      {
        label: 'Conventional Commits v1.0.0 — Specification & Examples',
        url: 'https://www.conventionalcommits.org/en/v1.0.0/',
      },
    ],
  },

  'it-3-code-review': {
    extraSlides: [
      {
        title: 'Google-Standard Code Review Etiquette: Severity Labels, Rationale & Responding Gracefully',
        badge: 'High-Trust Eng Culture',
        body: 'Great code reviews optimize two goals simultaneously: **keeping codebase health rising over time** and **keeping team velocity + psychological safety high**. As a reviewer, label every comment’s blocking intent (`blocker:`, `suggestion:`, `nit (non-blocking):`, `question:`, `praise:`) and approve with nits (`LGTM % nits`) when no defect remains so authors aren’t blocked an extra timezone cycle! Equally important: **responding as a PR author** — never reply defensively; thank reviewers, explain constraints with data, or extract follow-ups into tracked tickets.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Gatekeeping Reviewer + Defensive Author War in PR Comments',
          badCode: `Reviewer: "Why didn’t you use a Map here? Array.find is O(n). Fix this."
Author: "It’s literally only 5 items in the config array, stop nitpicking my PR and slowing down the sprint."`,
          goodTitle: 'Severity-Labeled Review + Data-Driven Collaborative Author Reply',
          goodCode: `Reviewer: "nit (non-blocking): If \`supportedLocales\` grows large, \`Set.has()\` would avoid an O(n) scan per request — totally fine to keep as-is if this stays bounded to ~5 locales. LGTM either way!"
Author: "Good call — \`supportedLocales\` is currently 6 static ISO codes, though wrapping it in a module-level \`ReadonlySet\` takes 30 seconds and makes intent clearer. Updated in 8f3a1c2, thanks!"`,
          whyItMatters:
            'Pre-approving (`LGTM either way!`) saved a 16-hour cross-timezone round-trip while still nudging the code toward a cleaner `ReadonlySet`!',
        },
        tradeoffs: {
          title: 'Code Review Comment Taxonomy & Merge Protocol',
          headers: ['Prefix Label', 'Merge Impact', 'Senior Phrasing Template'],
          rows: [
            [
              '`blocker:` (Bug / Security / Data Loss)',
              'Must resolve before merge',
              '"`blocker:` Without `WHERE tenant_id = $1`, user A can read user B’s invoices. Let’s scope the query + add a cross-tenant test."',
            ],
            [
              '`suggestion:` / `nit (non-blocking):`',
              'Author’s call; pre-approve if only nits remain!',
              '"`nit (non-blocking):` Extracting `parseExpiry()` might simplify unit testing — feel free to merge with or without."',
            ],
            [
              '`question:` / `praise:`',
              'Builds shared understanding & reinforces craft',
              '"`praise:` Love how cleanly `assertNever` catches unhandled webhook types here!"',
            ],
          ],
        },
        quickCheck: {
          question:
            'You review a teammate’s PR from London just before they sign off for the evening. The logic, security, and tests are 100% solid, and your only feedback is renaming two local helper variables for clarity. According to Google’s Code Review guidelines, what should you do?',
          options: [
            {
              id: 'a',
              label: 'Mark `nit (non-blocking):` on the two variable names AND click **Approve** now so they can apply the quick rename and merge tomorrow morning without waiting another full day for re-approval',
              why: 'Correct! Google’s Engineering Practices explicitly recommend approving when only trivial, non-risky nits remain — trusting fellow engineers elevates velocity without sacrificing code quality.',
            },
            {
              id: 'b',
              label: 'Click **Request Changes** so they are forced to re-request your review and wait until tomorrow afternoon',
              why: 'Weaponizing "Request Changes" for minor naming preferences stalls shipping by 24 hours across timezones and breeds resentment.',
            },
          ],
          correctId: 'a',
        },
        takeaway:
          'Critique runtime invariants rather than personal style, label `blocker:` vs. `nit (non-blocking):`, pre-approve nit-only PRs, and celebrate clean craft with `praise:`.',
      },
    ],
    nodeDetails: {
      bad: {
        details: 'Second-person "You forgot / Why did you..." triggers ego defense and shifts focus from code invariants to personal competence.',
        metric: 'Triggers friction',
      },
      good: {
        details: 'Third-person code framing ("If payload.user is null here, this throws...") invites objective joint verification.',
        metric: 'High-trust signal',
      },
    },
    qaRubric: {
      weakAnswer:
        'Be strict on every line, request changes even for formatting preferences so standards stay high, and just comment "Fix this" to save time.',
      rubric: [
        'Addresses comments to the code’s runtime behavior and invariants (*"This retry loop could amplify load during an outage..."*) rather than the author (*"You didn’t think about..."*).',
        'Separates merge-blocking defects (`blocker:`) from optional polish (`nit (non-blocking):`, `suggestion:`) and leaves formatting/style rules to automated CI linters (Prettier/ESLint).',
        'Explains the concrete *why* (performance, security, maintainability) and offers an actionable code snippet or pattern reference.',
        'Balances velocity with rigor by pre-approving nit-only PRs across timezones and escalating prolonged 3+ comment debates to a quick 5-minute sync.',
      ],
    },
    references: [
      {
        label: 'Google Engineering Practices — How to Write Code Review Comments',
        url: 'https://google.github.io/eng-practices/review/reviewer/comments.html',
      },
      {
        label: 'Google Engineering Practices — Standard of Code Review & Velocity',
        url: 'https://google.github.io/eng-practices/review/reviewer/standard.html',
      },
    ],
  },

  'it-4-architecture-tradeoffs': {
    extraSlides: [
      {
        title: 'Staff-Level RFC & ADR Framing: Constraints, Non-Goals & Reversibility',
        badge: 'Staff Eng RFCs',
        body: 'The hallmark of an L6/Staff engineer is never pitching an architecture as a silver bullet. Persuasive RFCs and Architecture Decision Records (ADRs) explicitly establish: (1) **Constraints & Non-Goals** (what we are intentionally *not* solving), (2) **2–3 Viable Alternatives** (no strawman comparisons!), (3) **Steel-Manned Downsides** (*"We accept eventual consistency of ≤3s and operational DLQ overhead in exchange for..."*), and (4) **1-Way vs. 2-Way Door Reversibility & Kill Metrics** (*"If write amplification exceeds 4× at 50K RPS, we pivot to..."*).',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Hype-Driven Pitch Ignoring Operational Cost',
          badCode: `"Our monolith is old and slow, so we should rewrite billing and notifications into Kafka + 12 Go microservices. Netflix uses microservices and Kafka is super scalable so there are basically no downsides."`,
          goodTitle: 'Constraint-Driven Staff RFC Pitch with Explicit Downsides',
          goodCode: `"Constraint: Checkout P99 spikes to 3.4s during flash sales because invoice PDFs and emails run synchronously in the request path; however, we have a 6-person backend team (Non-Goal: full microservice split).

Options Evaluated:
1. Keep monolith + offload PDF/email jobs to managed SQS + worker pool (Recommended).
2. Self-managed Kafka event bus + separate Go services.

Trade-off & Recommendation: Option 1 cuts checkout P99 below 180ms in 2 sprints with near-zero ops burden, **at the trade-off of** eventual consistency (~2–5s email delay) and requiring idempotent job handlers + DLQ alerting. Kafka’s replayability isn’t justified until event throughput exceeds ~10K msg/sec (currently 120 msg/sec)."`,
          whyItMatters:
            'Naming team size (6 engineers), throughput math (120 msg/s), non-goals, and exact failure modes makes Principal Engineers and VPs trust your judgment immediately.',
        },
        tradeoffs: {
          title: 'Staff Architecture Vocabulary & Framing Matrix',
          headers: ['RFC / Design Section', 'High-Credibility Phrase', 'What It Signals to Reviewers'],
          rows: [
            [
              'Scoping boundaries upfront',
              '"Explicit Non-Goal for Phase 1: multi-region active-active writes."',
              'Prevents scope creep & bikeshedding on out-of-scope requirements',
            ],
            [
              'Owning the downside honestly',
              '"This buys us 10× read throughput **at the cost of** cache invalidation staleness (≤30s TTL)."',
              'Proves mature engineering judgment — every distributed choice trades something',
            ],
            [
              'Defining reversibility & exit criteria',
              '"This is a 2-way door behind the `BillingStore` interface; we revisit sharding when table size hits 500 GB."',
              'De-risks decision paralysis by quantifying scale triggers',
            ],
          ],
        },
        quickCheck: {
          question:
            'In a System Design review or Staff RFC defense, someone asks: *"Why didn’t you pick Architecture X?"* What makes an answer sound truly L6/Staff-calibrated?',
          options: [
            {
              id: 'a',
              label: '"Architecture X is outdated and nobody uses monoliths anymore."',
              why: 'Dismissive dogma instantly signals lack of real-world operational scar tissue.',
            },
            {
              id: 'b',
              label: '"Architecture X actually excels when you need strict cross-entity ACID transactions at <5K TPS. Under our specific constraint — 80K bursty geo-distributed reads/sec with tolerable 5-second staleness — Option B avoids cross-region lock contention, and we’d revisit X only if regulatory rules mandate synchronous global consistency."',
              why: 'Correct! Steel-manning *where the alternative wins* before explaining which specific quantitative constraint tipped the scale toward your choice is peak Staff communication.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Anchor proposals in quantitative constraints and team ops capacity, steel-man rejected alternatives, own your downsides upfront, and state future scale triggers.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Say which technology is fastest or most modern (like Kubernetes or Kafka), list all its benefits, and defend your choice against every critique.',
      rubric: [
        'Starts with quantified constraints (RPS, data volume, latency SLO, consistency requirement, AND team operational headcount) plus explicit Non-Goals.',
        'Compares at least 2–3 genuinely viable alternatives fairly (including a boring baseline like Postgres/monolith optimization) rather than strawman options.',
        'Names the downsides and new failure modes of the recommended design proactively (*"at the trade-off of..."*, blast radius, new SPOFs, observability burden).',
        'Classifies reversibility (1-way vs. 2-way door) and specifies quantitative revisit thresholds (*"When write TPS crosses 5,000, we migrate from..."*).',
      ],
    },
    references: [
      {
        label: 'StaffEng — Writing Effective Engineering RFCs & Design Docs',
        url: 'https://staffeng.com/guides/',
      },
      {
        label: 'AWS Architecture Blog — One-Way vs. Two-Way Door Architectural Decisions',
        url: 'https://aws.amazon.com/architecture/well-architected/',
      },
    ],
  },

  'it-5-incident-war-room': {
    extraSlides: [
      {
        title: 'SEV-1 Incident Command Protocol & Blameless 5-Whys Postmortem English',
        badge: 'Google SRE Comms',
        body: 'During a high-stress production outage, ambiguous chat messages (*"Trying something on prod DB"*, *"Wait, did someone already restart pods?"*) cause **friendly-fire secondary outages**! World-class Incident Commanders enforce **Closed-Loop Communication** (assign one named owner, state exact action, get verbal/Slack read-back confirmation), separate **Customer Mitigation** (rollback, feature-flag kill switch, traffic failover) from deep root-cause hunting, and write **Blameless Postmortems** where every "Why" ends at a missing system guardrail — never at *"human error"*.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Chaotic War Room + Person-Blaming Postmortem',
          badCode: `War Room: "Someone check Redis!! Maybe restart the cluster? Also support keeps asking when it’s fixed, tell them soon. Who pushed PR #910 without checking?!"
Postmortem Root Cause: "Junior engineer Alex ran DROP INDEX without noticing table lock on primary DB. Action item: Tell engineers to be more careful next time."`,
          goodTitle: 'Closed-Loop IC Command + Systemic Guardrail Postmortem',
          goodCode: `War Room: "[SEV-1 UPDATE 14:20 UTC | IC: @Nong]
• Customer Impact: 31% of EU checkouts returning 503 since 14:08 UTC (US unaffected).
• Active Mitigation: @Maya is flipping kill-switch \`ff_eu_tax_v2\` OFF now (ETA 2 mins); @Kenji holding off on DB restarts until flag flip metrics report.
• Next Update: 14:30 UTC in #inc-402 and Statuspage."

Postmortem Root Cause & Action Item: "Migration linter allowed an unguarded non-concurrent DDL lock against a 90M-row table during peak hours. Action (P0, @Liam, by Fri): Block non-\`CONCURRENTLY\` index migrations in CI via \`squawk\` linter."`,
          whyItMatters:
            '"Be more careful" prevents 0% of future outages. Turning incidents into automated CI linters, canary auto-rollbacks, and feature-flag kill switches permanently raises platform resilience.',
        },
        tradeoffs: {
          title: 'War Room & Postmortem Phrasing Matrix',
          headers: ['Incident Phase', 'Unsafe / Panic Phrasing', 'Calm SRE Standard Phrasing'],
          rows: [
            [
              'Assigning an urgent prod action',
              '"Can somebody roll back payment-api?"',
              '"@Elena, please roll back `payment-api` to `v2.13.4` and confirm in thread when active."',
            ],
            [
              'Choosing rollback vs. forward-fix',
              '"Give me 25 minutes to write and test a hotfix on main..."',
              '"Customer bleed is live — let’s roll back first to stop bleeding, then debug forward-fix calmly in staging."',
            ],
            [
              'Writing postmortem contributing factors',
              '"Operator failed to notice staging config mismatch."',
              '"Deploy pipeline lacked automated schema-parity validation between staging and prod."',
            ],
          ],
        },
        quickCheck: {
          question:
            '12 minutes into a SEV-1 outage, rollback has not finished yet and your promised 10-minute stakeholder update mark arrives. You still do NOT know the root cause. What should you post?',
          options: [
            {
              id: 'a',
              label: 'Wait another 20 minutes until you have confirmed root cause so you don’t post an incomplete update',
              why: 'Breaking your promised update cadence triggers executive panic and causes 15 stakeholders to jump into the war room asking for status!',
            },
            {
              id: 'b',
              label: 'Post right on time: state current customer impact %, confirm what mitigation action is actively executing (e.g., rollback at 60% pods healthy), note RCA is deferred until service restores, and set the next 10-minute timestamp',
              why: 'Correct! Predictable heartbeat updates ("still mitigating, rollback 60% complete, next update 14:40 UTC") maintain total executive and Customer Support trust even before restoration finishes.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Establish single IC ownership, use closed-loop `@Owner` assignments, mitigate customer bleed before debugging RCA, never miss a status heartbeat, and fix systems — never blame humans.',
      },
    ],
    qaRubric: {
      weakAnswer:
        'Jump straight into production logs to find the exact line of buggy code and write a live hotfix, stay quiet until it’s fixed, and remind the author in the postmortem to test better.',
      rubric: [
        'Establishes explicit roles immediately (Incident Commander, Comms Lead, Ops Lead) and uses closed-loop `@Name` commands so two engineers never run conflicting prod actions.',
        'Prioritizes time-to-mitigation (rollback, feature-flag disable, traffic drain) over root-cause investigation while customer impact is active.',
        'Maintains a strict 10–15 minute structured status cadence (`Impact · Current Mitigation · Next Update UTC`) even when metrics haven’t recovered yet.',
        'Authors blameless postmortems that reject "human error" as a root cause and produce prioritized, owned, automated guardrail action items (CI checks, canary alarms, circuit breakers).',
      ],
    },
    references: [
      {
        label: 'Google SRE Book — Managing Incidents & Incident Command System',
        url: 'https://sre.google/sre-book/managing-incidents/',
      },
      {
        label: 'Google SRE Book — Postmortem Culture: Learning from Failure',
        url: 'https://sre.google/sre-book/postmortem-culture/',
      },
    ],
  },

  'it-6-tech-interview': {
    extraSlides: [
      {
        title: 'L5/L6 Interview Calibration: High-Agency STAR ("I" vs. "We") + Collaborative Think-Aloud',
        badge: 'Senior Hiring Bar',
        body: 'Two communication habits cause strong engineers to get down-leveled from Senior/Staff (L5/L6) to Mid-Level (L4) in global tech interviews: (1) In **Behavioral rounds**, hiding behind *"We decided / Our team built..."* leaves the hiring committee unable to verify *your* architectural judgment, conflict resolution, and measurable business delta; and (2) In **Coding / System Design rounds**, either coding silently for 15 minutes OR ignoring interviewer hints defensively instead of treating them as collaborative signals.',
        comparison: {
          language: 'Spoken / Written English',
          badTitle: 'Vague "We" Ramble + Silent Coding Without Constraints',
          badCode: `Behavioral: "Our team had a slow dashboard project for 6 months. We decided to add caching and refactor SQL queries, and everyone worked really hard and users were much happier afterward."
Coding: (Reads prompt, says nothing for 4 minutes, immediately starts typing nested loops without asking about input scale or duplicates.)`,
          goodTitle: 'L5/L6 Headline-First STAR + Structured Coding Think-Aloud',
          goodCode: `Behavioral (Headline → S/T → My Action & Trade-off → Quantified Result + Learning):
"Headline: I led the redesign of our merchant analytics pipeline, cutting P95 load time from 6.2s to 340ms and reducing enterprise churn by 14%.
Context: At 50M rows/day, live Postgres aggregations were timing out for top merchants.
My Action: While teammates proposed scaling up vertical DB instances ($18K/mo), I benchmarked incremental materialized rollups in ClickHouse, authored the RFC, aligned Product on a 60-second freshness SLA trade-off, and built the dual-write verifier.
Result: Cut query latency 94%, saved $140K/yr in DB spend, and turned the rollup pattern into a template adopted by 3 sibling squads."`,
          whyItMatters:
            'Opening with a 1-sentence Headline hooks the interviewer immediately, explicit "I" actions + trade-off negotiation prove L5/L6 scope, and org-wide adoption signals Staff-level multiplier impact.',
        },
        tradeoffs: {
          title: 'Global Tech Interview Verbal Protocol Matrix',
          headers: ['Interview Round / Moment', 'Junior Habit (Down-Level Signal)', 'Senior / Staff Verbal Signal'],
          rows: [
            [
              'First 90s of Coding / System Design',
              'Jumping straight into code or drawing boxes',
              '"Before diving in, let me align on scale & edge cases: what’s read/write RPS, input bounds, and failure tolerance?"',
            ],
            [
              'Receiving a hint or pushback from interviewer',
              'Getting defensive or silently deleting everything',
              '"Good catch — if duplicates exist, my Set invariant breaks on index lookup. If I switch to `Map<val, lastIdx>`, that preserves O(n)..."',
            ],
            [
              'Behavioral STAR ownership & reflection',
              'Saying "we" 100% of the time + vague happy ending',
              'Give credit to the team’s context, own **your** specific "I" trade-offs, quantify delta, and add *"In hindsight, one thing I’d do earlier is..."*',
            ],
          ],
        },
        quickCheck: {
          question:
            'At the end of a behavioral story ("Tell me about a technical mistake or failure"), what final 20-second beat turns a risky failure story into a Strong-Hire L5/L6 signal?',
          options: [
            {
              id: 'a',
              label: 'Explain that the requirement from Product was unclear so the failure wasn’t really an engineering mistake',
              why: 'Deflecting ownership is one of the fastest behavioral red flags in FAANG/global hiring committees.',
            },
            {
              id: 'b',
              label: 'Own the mistake plainly, then share the durable **systemic guardrail** you instituted afterward (e.g., an automated canary rollback check or RFC checklist item) plus a concrete subsequent launch where that guardrail prevented a repeat incident',
              why: 'Correct! Hiring committees love candidates who convert painful real-world lessons into repeatable team/org mechanisms rather than mere personal intentions.',
            },
          ],
          correctId: 'b',
        },
        takeaway:
          'Open STAR answers with a 1-line Headline, own your exact "I" decisions and trade-offs, quantify results + org leverage, and treat live coding/design as calm aloud collaboration.',
      },
    ],
    nodeDetails: {
      s: {
        details: 'Open with a 1-sentence Headline summary, then cap Situation + Task at ≤30 seconds (scale, business stakes, why it was hard).',
        metric: '≤25% time · Stakes',
      },
      a: {
        details: 'Use "I" for your technical diagnosis, trade-offs evaluated, stakeholder alignment, and execution barriers overcome.',
        metric: '55% time · "I" Scope',
      },
      r: {
        details: 'Quantify before/after metrics (latency, $$$, MTTR, adoption) plus one honest retrospective learning or org mechanism created.',
        metric: '20% time · Metrics + Learning',
      },
    },
    qaRubric: {
      weakAnswer:
        'Spend 3 minutes explaining your company’s product history, say "we did X" throughout the story so you sound humble, and start typing code as fast as possible in coding interviews.',
      rubric: [
        'Opens behavioral answers with a 1-sentence Headline Summary and keeps Situation/Task under 30 seconds so Action + Result get 75% of airtime.',
        'Clearly delineates personal "I" ownership (trade-offs analyzed, cross-team alignment, hard calls made) while giving respectful credit to teammates.',
        'Quantifies business and engineering outcomes (latency, revenue/cost, reliability, org-wide adoption) and includes genuine retrospective self-awareness (+ systemic improvement built).',
        'Runs a structured think-aloud loop in technical rounds: Clarify constraints → State baseline & optimal approach + Big-O → Narrate invariants while coding → Proactively dry-run edge cases.',
      ],
    },
    references: [
      {
        label: 'Tech Interview Handbook — STAR Method & Behavioral Interview Guide',
        url: 'https://www.techinterviewhandbook.org/behavioral-interview/',
      },
      {
        label: 'Tech Interview Handbook — Live Coding Communication & Problem-Solving Rubric',
        url: 'https://www.techinterviewhandbook.org/coding-interview-techniques/',
      },
    ],
  },
};
