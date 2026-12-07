# Build Progress Tracker

> **Purpose**: Tracks every build step so development can be paused and resumed at the exact stopping point across sessions.
>
> **Legend**: `[x]` Done · `[/]` In Progress · `[ ]` Pending

---

## Current Checkpoint

- **Active Phase**: v1.5 Complete — 11 Tracks (96 Dual-Mode Levels), Real Interview Q&A Panel, Dark/Light Mode, Deployed to GitHub Pages
- **Last Completed Step**: Enriched **Java Mastery** (6 → 9 levels: HashMap/ConcurrentHashMap internals, JMM/DCL, Generational ZGC, Virtual Thread Pinning, Spring `@Transactional` Proxy Traps) and **System Design** (6 → 9 levels: Latency Numbers, Cache Stampede/Penetration/Avalanche, Consistent Hashing, Kafka Outbox, Saga vs. 2PC, CAP/PACELC, News Feed/Chat, Ticketmaster Flash Sale) with click-to-reveal **Real Interview Q&A** in Lesson Mode.
- **Next Action (Optional v2 Enhancements)**:
  - Add more advanced levels per track (e.g., Spring Boot internals, Kafka partitioning, Terraform modules, Postgres MVCC vacuuming)
  - Add bilingual UI toggle (e.g., English / Vietnamese)
  - Add sound effects toggle or live browser walkthrough screenshots

---

## Phase 0: Plan & Build Tracker Setup
- [x] Create `PLAN.md` with 7-track curriculum (Java, Algorithms, System Design, Dev Craft, AWS Cloud, DevOps, Database) & Dual-Mode architecture
- [x] Create `PROGRESS.md` for session-to-session checkpoint tracking

## Phase 1: Next.js Static Foundation & Design System
- [x] Scaffold Next.js 14 project (App Router, TypeScript, Tailwind CSS, Lucide Icons)
- [x] Configure `next.config.mjs` with `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`, and dynamic `basePath` for GitHub Pages
- [x] Add `.github/workflows/deploy.yml` for 1-click GitHub Pages static deployment
- [x] Build global theme, typography, color tokens, Dark/Light mode toggle (`ThemeContext.tsx`), and Top HUD / App Shell (`Navbar.tsx`, `layout.tsx`)

## Phase 2: Dual-Mode Framework & Progress Persistence
- [x] Define TypeScript data schemas (`src/types/curriculum.ts`)
- [x] Implement `localStorage` progress store (`src/context/ProgressContext.tsx`) with Lesson Read, Game Stars (1-3), XP, Streak, Free Explore toggle, and JSON Export/Import
- [x] Build Home Dashboard (`src/app/page.tsx`) with 7 Track cards, Player Rank, Resume Quest, and Daily Boss Review
- [x] Build Interactive Campaign Map (`src/app/track/[trackId]/page.tsx`) with Basic → Intermediate → Advanced tiers and direct Lesson Mode / Game Mode launch buttons
- [x] Build **Lesson Mode** viewer (`src/components/LessonPlayer.tsx`) with visual diagrams, code snippets, analogies, pitfalls, takeaways, and 1-click jump to Game Mode
- [x] Build **Game Mode** runner shell (`src/components/GameShell.tsx`) with Mission Brief, Hints Drawer, 1–3 Star Rating, "Aha!" Concept Recap, and Review Lesson toggle

## Phase 3: The 4 Interactive Game Engines
- [x] Engine 1 (`CanvasSimEngine.tsx`): Architecture, Cloud, DevOps & Database Canvas Simulator (nodes, live Latency/Throughput/Availability/Cost gauges, traffic simulation)
- [x] Engine 2 (`AlgoStepperEngine.tsx`): Algorithm & B-Tree/Query Visual Stepper (interactive pointers, array/index states, complexity badges)
- [x] Engine 3 (`CodeLabEngine.tsx`): Java, SQL & Code Execution Lab (block sequencer with Stack/Heap & Transaction Lock trace + interactive Bug/Bottleneck Hunter)
- [x] Engine 4 (`OpsSimEngine.tsx`): Git, CI/CD Pipeline & SRE Incident Simulator (stage ordering with simulated terminal output + SEV-1/SEV-2 live metric & log triage war room)

## Phase 4: 7-Track Curriculum (45 Dual-Mode Levels: Lesson + Game)
- [x] Track 1: **Java** (`src/data/levels/java.ts` — 9 senior-interview levels with Real Interview Q&A: TLAB/Stack/Heap/Metaspace, Records/Sealed/Polymorphism, HashMap Treeification & ConcurrentHashMap Java 7 vs. 8+, Streams & ForkJoinPool, JMM/volatile/DCL, G1 vs. Generational ZGC, Deadlocks/jstack, Virtual Threads & Pinning, Spring `@Transactional` Proxy Traps)
- [x] Track 2: **Algorithms** (`src/data/levels/algorithms.ts` — 6 levels: Basic → Intermediate → Advanced)
- [x] Track 3: **System Design** (`src/data/levels/systemDesign.ts` — 9 FAANG-interview levels with Real Interview Q&A: L4/L7 & Latency Numbers, Caching & 3 Cache Killers, Consistent Hashing & Virtual Nodes, Rate Limiting Algorithms, Kafka/SQS & Transactional Outbox, Idempotency & Saga vs. 2PC, Multi-Region & CAP/PACELC, News Feed Hybrid Fan-Out & Chat WebSockets, Ticketmaster/Flash Sale Zero-Overselling)
- [x] Track 4: **Dev Craft** (`src/data/levels/devCraft.ts` — 6 levels: Basic → Intermediate → Advanced)
- [x] Track 5: **AWS Cloud** (`src/data/levels/awsCloud.ts` — 6 levels: Basic → Intermediate → Advanced)
- [x] Track 6: **DevOps & SRE** (`src/data/levels/devops.ts` — 6 levels: Basic → Intermediate → Advanced)
- [x] Track 7: **Database Engineering** (`src/data/levels/database.ts` — 9 levels: SQL Joins, Normalization, NoSQL, B-Tree/Composite Indexes, EXPLAIN Query Optimization, ACID Transactions, Locks & Deadlocks, Partitioning & Pruning, Horizontal Sharding & Read Replicas)
- [x] Track 8: **English: Fluency, Business & IT** (`english.ts` + `businessEnglish.ts` + `itEnglish.ts` — 18 unified levels across Basic → Intermediate → Advanced: Core English, Business Communication, and IT/Engineering English)
- [x] Track 9: **AI & Agentic Engineering** (`src/data/levels/aiEngineering.ts` — 9 levels: LLMs vs. Agents, Token Saving & Context Engineering, AI Enablement Rules/Skills/MCP, Deterministic AI Workflows, AI Automation & HITL, AI-Native SDLC, Multi-Agent Orchestration, AI Evals & Observability, Production Agentic Architecture)
- [x] Track 10: **Frontend: React, Next.js & TypeScript** (`src/data/levels/frontend.ts` — 9 levels: TS Discriminated Unions, React Immutability & Derived State, React Hooks & Cleanup, TS Generics & Utility Types, Next.js Server vs. Client Components, SSG/SSR/ISR, React Perf & Stable Keys, Core Web Vitals, Production Next.js Architecture)
- [x] Track 11: **Design Patterns Mastery** (`src/data/levels/designPatterns.ts` — 9 levels: Singleton, Factory, Builder, Adapter, Decorator, Facade & Proxy, Strategy, Observer, Command)

## Phase 5: Retention, Verification & Deployment Readiness
- [x] Build **Daily Boss / Quick Review** mode (`src/app/review/page.tsx`) for active recall of Aha! Concept Cards across all tracks
- [x] Verify static build (`npx tsc --noEmit && npm run build` → 57/57 static pages exported cleanly to `out/`)
- [x] Write `README.md` with local dev, Vercel, and GitHub Pages publish instructions
