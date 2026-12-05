import { Level } from '@/types/curriculum';

export const FRONTEND_LEVELS: Level[] = [
  /* ===================== BASIC (1-3) ===================== */
  {
    id: 'fe-1-ts-types',
    trackId: 'frontend',
    tier: 'basic',
    order: 1,
    title: 'TypeScript: Discriminated Unions & Narrowing',
    subtitle: 'Make impossible UI states unrepresentable at compile time',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Kill Boolean Soup with Discriminated Unions',
        badge: 'TypeScript Core',
        body: 'Modeling async UI with `{ isLoading: boolean; error?: string; data?: User }` allows impossible bugs like `isLoading: true` AND `error: "Failed"` at the same time! A **Discriminated Union** gives every state an explicit `status` tag so TypeScript automatically narrows which fields exist.',
        code: {
          language: 'typescript',
          caption: 'Impossible states prevented by TypeScript',
          snippet: `type FetchState<T> =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: T };

function render(s: FetchState<User>) {
  if (s.status === 'success') return s.data.name; // TS knows data exists!
  if (s.status === 'error') return s.message;     // TS knows message exists!
  return 'Loading...';
}`,
        },
        pitfall: 'Using `any` or non-null assertions (`user!.name`) disables TypeScript’s safety net right where runtime crashes happen!',
        takeaway: 'Use Discriminated Unions (`status: "loading" | "error" | "success"`) so the compiler guarantees you handle every UI state.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'TypeScript',
      prompt:
        'This TypeScript function crashes at runtime when `status === "error"` because it bypassed type safety! Click the unsafe line and fix it with proper narrowing.',
      lines: [
        { num: 1, code: 'type ApiResult = { ok: true; total: number } | { ok: false; err: string };' },
        { num: 2, code: 'function formatTotal(res: ApiResult): string {' },
        { num: 3, code: '  return `$${(res as any).total.toFixed(2)}`;' },
        { num: 4, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'narrow',
          code: 'if (!res.ok) return res.err; return `$${res.total.toFixed(2)}`;',
          explanation: 'Clean! Checking `if (!res.ok)` narrows `res` to the success branch where `total` is guaranteed to be a number.',
        },
        {
          id: 'bang',
          code: 'return `$${res.total!.toFixed(2)}`;',
          explanation: 'Does not even compile cleanly on a union and still crashes when `ok` is false!',
        },
      ],
      correctFixId: 'narrow',
    },
    hints: ['Check line 3: `(res as any)` silences TypeScript and crashes when `res.ok` is `false`.'],
    ahaCard: {
      headline: 'Discriminated Unions Eliminate Impossible UI States',
      mentalModel: 'Tag each variant (`ok: true` / `ok: false`) and let `if` / `switch` narrow types automatically.',
      whenToUse: 'Async data fetching, form states, modals, and Redux/useReducer actions.',
    },
  },
  {
    id: 'fe-2-react-state-render',
    trackId: 'frontend',
    tier: 'basic',
    order: 2,
    title: 'React Mental Model: Immutability & Derived State',
    subtitle: 'Understand why mutating arrays fails to re-render and when NOT to use useState',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'React Compares State by Reference (`Object.is`)',
        badge: 'React Core',
        body: 'Calling `items.push(newItem); setItems(items);` mutates the SAME array reference in memory — React sees `oldRef === newRef` and **skips re-rendering**! Always return a NEW reference (`setItems(prev => [...prev, newItem])`). Also, never duplicate computable values (like `filteredItems` or `cartTotal`) in `useState` — compute them directly during render!',
        diagram: {
          nodes: [
            { id: 's', label: 'Minimal State', sub: 'items[], searchQuery', tone: 'blue' },
            { id: 'd', label: 'Derived on Render', sub: 'filtered = items.filter(...)', tone: 'emerald' },
            { id: 'u', label: 'Fresh UI Output', sub: 'Always 100% in sync!', tone: 'violet' },
          ],
          flow: 'Immutable update → new reference → React schedules re-render → UI updates cleanly',
        },
        pitfall: 'Copying props or filtered lists into extra `useState` + `useEffect` causes stale UI bugs and double renders!',
        takeaway: 'Update state immutably (`[...prev, item]`) and derive computable values directly in render.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'React / TypeScript',
      prompt:
        'Clicking "Add Task" pushes to the array, but the React UI never updates! Click the buggy line and fix it with an immutable functional update.',
      lines: [
        { num: 1, code: 'const [tasks, setTasks] = useState<string[]>(["Ship v1"]);' },
        { num: 2, code: 'function addTask(title: string) {' },
        { num: 3, code: '  tasks.push(title); setTasks(tasks);' },
        { num: 4, code: '}' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'imm',
          code: 'setTasks((prev) => [...prev, title]);',
          explanation: 'Spot on! Returning a brand-new array reference triggers a clean React re-render and avoids stale closures.',
        },
        {
          id: 'force',
          code: 'tasks[tasks.length] = title; setTasks(tasks);',
          explanation: 'Still mutates the exact same array reference — React still skips re-rendering!',
        },
      ],
      correctFixId: 'imm',
    },
    hints: ['Look at line 3: `tasks.push()` mutates the existing array in place instead of creating a new array.'],
    ahaCard: {
      headline: 'New Reference = Re-Render · Derive, Don’t Duplicate State',
      mentalModel: 'Treat React state as read-only snapshots; produce a fresh copy for every update.',
      whenToUse: 'Every `useState` array/object update and form/list component in React.',
    },
  },
  {
    id: 'fe-3-react-hooks',
    trackId: 'frontend',
    tier: 'basic',
    order: 3,
    title: 'React Hooks: `useEffect`, Cleanup & Race Conditions',
    subtitle: 'Avoid infinite effect loops and stale out-of-order fetch responses',
    estimatedMinutes: 5,
    xpReward: 100,
    lesson: [
      {
        title: 'Synchronize with External Systems — and Clean Up!',
        badge: 'React Hooks',
        body: '`useEffect` runs *after* commit to sync with external systems (timers, subscriptions, network fetches). If a user types `"re"` then `"react"`, the slower `"re"` response can arrive LAST and overwrite `"react"` unless you return a **cleanup function** (`AbortController` or `ignore = true`)!',
        diagram: {
          nodes: [
            { id: 'q1', label: 'Fetch "re" (slow)', sub: 'Aborted on cleanup!', tone: 'rose' },
            { id: 'q2', label: 'Fetch "react" (fast)', sub: 'Commits clean result', tone: 'emerald' },
          ],
          flow: 'Always return `() => controller.abort()` in fetch effects & include every reactive dependency!',
        },
        pitfall: 'Updating state inside `useEffect` with NO dependency array (`useEffect(() => setCount(c + 1))`) causes an infinite render loop!',
        takeaway: 'Return a cleanup function (`AbortController` / `clearInterval`) from `useEffect` to prevent race conditions & memory leaks.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'React Hook',
      prompt: 'Assemble a race-condition-safe `useEffect` fetch hook with `AbortController` cleanup.',
      blocks: [
        { id: 'h3', code: 'fetch(`/api/search?q=${query}`, { signal: ctrl.signal }).then(r => r.json()).then(setResults);', comment: 'Pass abort signal to fetch' },
        { id: 'h1', code: 'useEffect(() => {', comment: 'Start effect when query changes' },
        { id: 'h4', code: 'return () => ctrl.abort();', comment: 'Cancel stale request on re-run/unmount' },
        { id: 'h2', code: 'const ctrl = new AbortController();', comment: 'Create cancellation controller' },
        { id: 'h5', code: '}, [query]);', comment: 'Re-run only when query changes' },
      ],
      correctOrder: ['h1', 'h2', 'h3', 'h4', 'h5'],
    },
    hints: ['Open `useEffect` → create `AbortController` → `fetch(..., { signal })` → return cleanup `() => ctrl.abort()` → close with `[query]`.'],
    ahaCard: {
      headline: 'Every Subscription or Fetch Effect Needs a Cleanup',
      mentalModel: 'When dependencies change, React runs the previous effect’s cleanup BEFORE starting the new one.',
      whenToUse: 'Search-as-you-type fetches, WebSockets, event listeners, and intervals.',
    },
  },

  /* ===================== INTERMEDIATE (4-6) ===================== */
  {
    id: 'fe-4-ts-generics',
    trackId: 'frontend',
    tier: 'intermediate',
    order: 4,
    title: 'TypeScript Generics & Utility Types',
    subtitle: 'Write reusable type-safe fetchers and components with `<T>`, `Pick`, `Omit` & `Partial`',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Generics = Type Parameters for Functions & Components',
        badge: 'Intermediate TS',
        body: 'Instead of writing `fetchUser()`, `fetchOrder()`, or losing types with `Promise<any>`, write `async function fetchJson<T>(url: string): Promise<T>`. Pair generics with built-in Utility Types (`Pick<User, "id" | "name">`, `Omit<User, "password">`, `Partial<Settings>`) so types stay DRY and auto-update when your models evolve!',
        takeaway: 'Use `<T>` generics for reusable APIs and `Omit`/`Pick`/`Partial` instead of copy-pasting interfaces.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Pick the right TypeScript Generic & Utility Type for two real frontend scenarios.',
      complexityBadge: 'Zero-Duplication Types',
      steps: [
        {
          visualTitle: 'Model: `interface User { id: string; email: string; passwordHash: string; role: string }`',
          items: [
            { label: 'id', value: 'Keep', state: 'found' },
            { label: 'email', value: 'Keep', state: 'found' },
            { label: 'passwordHash', value: 'Hide!', state: 'eliminated' },
            { label: 'role', value: 'Keep', state: 'found' },
          ],
          question: 'Which Utility Type creates `PublicUser` without `passwordHash` while staying synced with `User`?',
          options: [
            { id: 'omit', label: 'type PublicUser = Omit<User, "passwordHash">', detail: 'Automatically includes any future safe fields added to User!' },
            { id: 'partial', label: 'type PublicUser = Partial<User>', detail: 'Still allows `passwordHash` and makes `id` optional!' },
          ],
          correctOptionId: 'omit',
          explanation: 'Spot on! `Omit<User, "passwordHash">` strips the sensitive field cleanly.',
        },
        {
          visualTitle: 'PATCH `/api/profile` accepts ANY subset of `Profile` fields to update',
          items: [
            { label: 'name?', value: 'Optional', state: 'active' },
            { label: 'bio?', value: 'Optional', state: 'active' },
            { label: 'avatarUrl?', value: 'Optional', state: 'active' },
          ],
          question: 'Which Utility Type types the PATCH payload cleanly?',
          options: [
            { id: 'part', label: 'Partial<Profile>', detail: 'Makes every property of Profile optional!' },
            { id: 'req', label: 'Required<Profile>', detail: 'Forces callers to send every field on a partial PATCH!' },
          ],
          correctOptionId: 'part',
          explanation: 'Exact! `Partial<Profile>` is tailor-made for PATCH/update payloads.',
        },
      ],
    },
    hints: ['Remove specific keys → `Omit<T, K>`. Make all keys optional → `Partial<T>`.'],
    ahaCard: {
      headline: 'Derive Types with `Omit`, `Pick`, `Partial` & `<T>`',
      mentalModel: 'Single source of truth for types: transform existing models instead of copy-pasting interfaces.',
      whenToUse: 'API DTOs, React table/select components, and form update payloads.',
    },
  },
  {
    id: 'fe-5-nextjs-rsc',
    trackId: 'frontend',
    tier: 'intermediate',
    order: 5,
    title: 'Next.js App Router: Server vs. Client Components',
    subtitle: 'Ship zero unnecessary JavaScript by pushing `"use client"` to interactive leaves',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Server by Default, Client at the Leaves',
        badge: 'Next.js App Router',
        body: 'In Next.js App Router, every component is a **React Server Component (RSC)** by default — it renders on the server/build and ships **0 KB** of component JS to the browser! Add `"use client"` ONLY on small interactive leaf components that need `useState`, `useEffect`, `onClick`, or browser APIs (`localStorage`, `window`).',
        diagram: {
          nodes: [
            { id: 'p', label: 'ProductPage (Server)', sub: 'Fetches data · 0KB JS', tone: 'emerald' },
            { id: 'd', label: 'ProductSpecs (Server)', sub: 'Static HTML · 0KB JS', tone: 'emerald' },
            { id: 'b', label: 'AddToCartBtn ("use client")', sub: 'Interactive leaf only!', tone: 'blue' },
          ],
          flow: 'Never slap `"use client"` on your root layout — keep client boundaries small and low in the tree!',
        },
        pitfall: 'Reading `window.localStorage` directly during initial render in a Client Component causes a **React Hydration Mismatch**! Always read browser-only APIs inside `useEffect`.',
        takeaway: 'Default to Server Components; push `"use client"` down to small interactive leaves.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Decide Server vs. Client boundaries for a Next.js e-commerce product page to minimize JS bundle size.',
      complexityBadge: 'Minimal Client JS',
      steps: [
        {
          visualTitle: 'Component A: Renders product markdown description + specs table (no clicks/state)',
          items: [
            { label: 'useState', value: 'No', state: 'default' },
            { label: 'Bundle Size', value: '0 KB goal', state: 'found' },
          ],
          question: 'Should `ProductSpecs` be a Server Component or Client Component?',
          options: [
            { id: 'rsc', label: 'Server Component (no "use client")', detail: 'Renders pure HTML with 0 KB sent to the browser!' },
            { id: 'cc', label: 'Client Component ("use client")', detail: 'Ships unnecessary markdown parser JS to every mobile user' },
          ],
          correctOptionId: 'rsc',
          explanation: 'Spot on! Keeping heavy non-interactive rendering on the server/build keeps the client bundle tiny.',
        },
        {
          visualTitle: 'Component B: `ThemeToggle` reads `localStorage` and handles `onClick`',
          items: [
            { label: 'onClick', value: 'Yes', state: 'active' },
            { label: 'localStorage', value: 'Browser API', state: 'highlight' },
          ],
          question: 'How should `ThemeToggle` be implemented cleanly in Next.js?',
          options: [
            { id: 'leaf-cc', label: 'Small `"use client"` leaf component reading `localStorage` inside `useEffect`', detail: 'Interactive + zero hydration mismatch!' },
            { id: 'root-cc', label: 'Add `"use client"` to the entire root `layout.tsx`', detail: 'Forces the whole app tree into the client bundle!' },
          ],
          correctOptionId: 'leaf-cc',
          explanation: 'Exact! Isolate `"use client"` to the small leaf button and guard browser APIs in `useEffect`.',
        },
      ],
    },
    hints: ['No hooks/events → Server Component. Needs `onClick`/`useState`/`localStorage` → small `"use client"` leaf.'],
    ahaCard: {
      headline: 'Server by Default · `"use client"` Only at Interactive Leaves',
      mentalModel: 'Think of your component tree like a real tree: heavy trunk & branches stay on the Server, only tiny interactive leaves ship JS to the Client.',
      whenToUse: 'Every Next.js App Router page and layout.',
    },
  },
  {
    id: 'fe-6-nextjs-rendering',
    trackId: 'frontend',
    tier: 'intermediate',
    order: 6,
    title: 'Next.js Rendering: SSG vs. SSR vs. ISR',
    subtitle: 'Pick Static Export, Incremental Static Regeneration, or Dynamic SSR per route',
    estimatedMinutes: 4,
    xpReward: 150,
    lesson: [
      {
        title: 'Match Rendering Strategy to Data Freshness',
        badge: 'Next.js Architecture',
        body: '• **SSG (`output: "export"` / `generateStaticParams`)**: Pre-rendered once at build time → instant CDN speed, $0 server cost (ideal for docs, blogs, DevQuest!).\n• **ISR (`revalidate: 60`)**: Static speed + refreshes in the background every N seconds (ideal for e-commerce catalogs).\n• **Dynamic SSR (`cache: "no-store"`)**: Rendered per request (ideal for personalized dashboards or live stock tickers).',
        takeaway: 'Prefer Static/SSG first, ISR for periodic updates, and Dynamic SSR only for truly per-user live data.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Choose the optimal Next.js rendering strategy for two different pages.',
      complexityBadge: 'CDN-First Speed',
      steps: [
        {
          visualTitle: 'Page 1: 50,000 E-commerce product pages whose prices update every ~5 minutes',
          items: [
            { label: 'Traffic', value: 'High', state: 'active' },
            { label: 'Freshness', value: 'Every 5m OK', state: 'found' },
          ],
          question: 'Which strategy gives CDN speed WITHOUT rebuilding all 50,000 pages on every price edit?',
          options: [
            { id: 'isr', label: 'ISR (Incremental Static Regeneration, `revalidate: 300`)', detail: 'Serves fast cached HTML and regenerates stale pages in background!' },
            { id: 'full-rebuild', label: 'Trigger a 40-minute full static rebuild on every price edit', detail: 'Too slow for frequent price updates' },
          ],
          correctOptionId: 'isr',
          explanation: 'Spot on! ISR gives you static CDN latency with automatic background freshness.',
        },
        {
          visualTitle: 'Page 2: Documentation & Interactive Learning Game deployed to GitHub Pages (no Node server)',
          items: [
            { label: 'Host', value: 'GitHub Pages', state: 'highlight' },
            { label: 'Backend', value: 'None', state: 'active' },
          ],
          question: 'Which Next.js config exports pure static HTML/JS/CSS into `out/`?',
          options: [
            { id: 'export', label: '`output: "export"` + `generateStaticParams()`', detail: '100% static files — zero server required!' },
            { id: 'ssr', label: 'Server-side `cookies()` + `no-store` SSR', detail: 'Requires a live Node.js server — cannot run on GitHub Pages!' },
          ],
          correctOptionId: 'export',
          explanation: 'Exact! That is literally how DevQuest itself builds 90+ static pages for GitHub Pages!',
        },
      ],
    },
    hints: ['Periodic freshness at scale → ISR. Zero-server static hosting (GitHub Pages) → `output: "export"`.'],
    ahaCard: {
      headline: 'SSG = Build Time · ISR = Cached + Revalidated · SSR = Per Request',
      mentalModel: 'Push rendering as far toward static/CDN as your data freshness allows.',
      whenToUse: 'Designing Next.js routes, choosing hosting, and optimizing TTFB.',
    },
  },

  /* ===================== ADVANCED (7-9) ===================== */
  {
    id: 'fe-7-react-perf',
    trackId: 'frontend',
    tier: 'advanced',
    order: 7,
    title: 'React Performance: Stable Keys & State Colocation',
    subtitle: 'Fix laggy typing and corrupted list state before reaching for `useMemo`',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Colocate State First; Never Use Array Index as Key on Dynamic Lists',
        badge: 'React Performance',
        body: '1) **State Colocation**: If a search input state lives at the top of a giant `<App>` component, EVERY keystroke re-renders the entire page! Move the input state down into its own `<SearchBox>` component.\n2) **Stable `key`s**: Using `key={index}` on a list where items can be inserted, deleted, or reordered causes React to attach the wrong input state to the wrong item! Always use a stable unique `item.id`.',
        takeaway: 'Move fast-changing state down to the smallest component that needs it, and always key lists by stable `item.id`.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'React JSX',
      prompt:
        'When a user deletes the first row of this editable todo list, the text typed inside Row 2 jumps into Row 1! Spot the buggy line and fix it.',
      lines: [
        { num: 1, code: '<ul>' },
        { num: 2, code: '  {todos.map((todo, idx) => (' },
        { num: 3, code: '    <EditableRow key={idx} todo={todo} onDelete={remove} />' },
        { num: 4, code: '  ))}' },
        { num: 5, code: '</ul>' },
      ],
      bugLineNum: 3,
      fixes: [
        {
          id: 'id-key',
          code: '<EditableRow key={todo.id} todo={todo} onDelete={remove} />',
          explanation: 'Boom! Using stable `todo.id` lets React match each DOM node & internal state to the exact right item across deletes and sorts.',
        },
        {
          id: 'rand-key',
          code: '<EditableRow key={Math.random()} todo={todo} onDelete={remove} />',
          explanation: 'Worse! `Math.random()` destroys and remounts every single row on every render, losing focus on every keystroke!',
        },
      ],
      correctFixId: 'id-key',
    },
    hints: ['Check line 3: what happens to `idx` for every remaining item when item 0 is deleted?'],
    ahaCard: {
      headline: 'Colocate State · Stable `id` Keys (Never Index or Random)',
      mentalModel: 'React’s `key` is an item’s passport — if you pass array index, deleting item 0 swaps everyone’s passport!',
      whenToUse: 'Dynamic lists, drag-and-drop UIs, forms, and eliminating unnecessary re-renders.',
    },
  },
  {
    id: 'fe-8-core-web-vitals',
    trackId: 'frontend',
    tier: 'advanced',
    order: 8,
    title: 'Core Web Vitals: LCP, CLS & INP Optimization',
    subtitle: 'Make web apps feel instant on real mobile devices',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'The 3 Metrics Google & Users Care About',
        badge: 'Web Performance',
        body: '• **LCP (Largest Contentful Paint ≤ 2.5s)**: How fast the hero image/heading appears. Fix: preload/prioritize hero image (`priority`), never `loading="lazy"` on above-the-fold hero images!\n• **CLS (Cumulative Layout Shift ≤ 0.1)**: Stops buttons jumping right as you click them. Fix: always set explicit `width`/`height` or `aspect-ratio` on images & skeletons.\n• **INP (Interaction to Next Paint ≤ 200ms)**: Keeps clicks/typing snappy. Fix: code-split heavy charts/editors with `next/dynamic`.',
        takeaway: 'Hero image = eager + `priority` (LCP). Reserve dimensions (CLS). Lazy-load heavy below-the-fold bundles (INP).',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'Lighthouse Mobile Score Dropped to 42 — Hero LCP 5.4s & Jumping Layout (CLS 0.41)',
      severity: 'SEV-2',
      metrics: [
        { label: 'LCP (Hero)', value: '5.4s (Poor)', status: 'crit' },
        { label: 'CLS (Shift)', value: '0.41 (Poor)', status: 'crit' },
        { label: 'Initial JS', value: '1.8 MB', status: 'crit' },
        { label: 'Hero Img Tag', value: 'loading="lazy", no size', status: 'warn' },
      ],
      logs: [
        '[WARN] Hero banner <img> has loading="lazy" and no width/height attributes',
        '[WARN] Heavy 900KB Chart.js + Monaco Editor imported eagerly on landing page',
      ],
      question: 'Which fix simultaneously repairs LCP, CLS, and initial JS bloat?',
      actions: [
        {
          id: 'cwv-fix',
          label: 'Remove `lazy` & Add `priority` + Explicit Dimensions on Hero; `next/dynamic` Heavy Widgets',
          command: '<Image priority width={1200} height={600} /> + dynamic(() => import("./Editor"))',
          outcome: 'LCP drops from 5.4s → 1.3s, CLS hits 0.00, and Lighthouse jumps to 98/100!',
        },
        {
          id: 'lazy-all',
          label: 'Add `loading="lazy"` to Every Image Including the Hero Banner',
          command: 'img.loading = "lazy"',
          outcome: 'Makes LCP even WORSE because the browser delays fetching the hero image!',
        },
        {
          id: 'spinner',
          label: 'Hide the Entire Page Behind a Full-Screen Loading Spinner for 3 Seconds',
          command: 'setTimeout(() => setReady(true), 3000)',
          outcome: 'Destroys LCP and makes users bounce immediately!',
        },
      ],
      correctActionId: 'cwv-fix',
    },
    hints: ['Never lazy-load the hero LCP image; always reserve width/height for CLS; code-split heavy libraries!'],
    ahaCard: {
      headline: 'Priority Hero (LCP) · Fixed Aspect Ratio (CLS) · Code-Split Heavy JS (INP)',
      mentalModel: 'Load what’s visible NOW first, reserve space so nothing jumps, and defer everything else.',
      whenToUse: 'Landing pages, e-commerce storefronts, and SaaS dashboards.',
    },
  },
  {
    id: 'fe-9-frontend-arch',
    trackId: 'frontend',
    tier: 'advanced',
    order: 9,
    title: 'Production Next.js Frontend Architecture Simulator',
    subtitle: 'Combine Edge CDN, RSC/ISR, Code Splitting & Optimistic UI under global load',
    estimatedMinutes: 5,
    xpReward: 250,
    lesson: [
      {
        title: 'Modern High-Scale Frontend Stack',
        badge: 'Frontend Systems',
        body: 'Fast global Next.js apps combine **Edge CDN caching** for HTML/assets, **Server Components + ISR** to cut JS payloads, **Route-level Code Splitting** for fast INP, and **Optimistic UI** (e.g., instant like/save feedback while the API syncs in the background).',
        takeaway: 'Deliver static/ISR HTML from the Edge and ship minimal client JS for an app that feels native.',
      },
    ],
    game: {
      engine: 'canvas-sim',
      scenario:
        'Your monolithic CSR React bundle (1.9MB JS, 480ms TTFB) feels sluggish globally! Reach ≤ 60ms latency, ≥ 3000 req/s, and ≥ 99.95% availability within $280/mo.',
      baseMetrics: { latencyMs: 480, throughputRps: 400, availabilityPct: 99.0, cost: 60 },
      targets: { maxLatencyMs: 60, minThroughputRps: 3000, minAvailabilityPct: 99.95, maxCost: 280 },
      maxNodes: 4,
      requiredNodeIds: ['edge-cdn', 'rsc-isr', 'code-split'],
      forbiddenNodeIds: ['giant-csr'],
      flowLabels: ['Global Users', 'Edge CDN', 'Next.js RSC + ISR', 'Code-Split Client Leaves'],
      availableNodes: [
        {
          id: 'edge-cdn',
          label: 'Global Edge CDN + Image Optimization',
          category: 'Edge',
          icon: 'globe',
          cost: 70,
          latencyDelta: -240,
          throughputBonus: 1800,
          availabilityBonus: 0.6,
          description: 'Serves static/ISR pages & WebP/AVIF images from edge cities.',
        },
        {
          id: 'rsc-isr',
          label: 'Next.js App Router (RSC + ISR)',
          category: 'Rendering',
          icon: 'server',
          cost: 80,
          latencyDelta: -130,
          throughputBonus: 900,
          availabilityBonus: 0.3,
          description: 'Pre-renders HTML with 0KB server component JS & background revalidation.',
        },
        {
          id: 'code-split',
          label: 'Dynamic Code Splitting + Optimistic UI',
          category: 'UX & Perf',
          icon: 'cpu',
          cost: 40,
          latencyDelta: -60,
          throughputBonus: 200,
          availabilityBonus: 0.08,
          description: 'Lazy-loads heavy editors/charts and gives instant interaction feedback.',
        },
        {
          id: 'giant-csr',
          label: 'Single 2.5MB Client-Side Bundle',
          category: 'Anti-Pattern',
          icon: 'layers',
          cost: 30,
          latencyDelta: 150,
          throughputBonus: 100,
          availabilityBonus: 0,
          description: 'Blank white screen on mobile while 2.5MB of JS downloads & parses!',
        },
      ],
    },
    hints: ['Avoid the 2.5MB Client Bundle; deploy Edge CDN + Next.js RSC/ISR + Dynamic Code Splitting ($250/mo total).'],
    ahaCard: {
      headline: 'Edge CDN + RSC/ISR + Split Client Leaves = Instant Web',
      mentalModel: 'Ship HTML fast from the edge and hydrate only the small interactive islands users touch.',
      whenToUse: 'Production Next.js apps serving global desktop & mobile traffic.',
    },
  },
];
