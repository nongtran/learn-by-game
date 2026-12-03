# Learn by Game (DevQuest) — Master Plan

An interactive, 100% static **Next.js** learning platform where users master **7 core engineering tracks** from **Basic → Intermediate → Advanced** using **Dual Learning Modes**:
- **📖 Lesson Mode**: Step-by-step visual concept cards, mini-diagrams, real-world analogies, common pitfalls, and zero-pressure learning.
- **🎮 Game Mode**: Hands-on visual interactive challenges across 4 reusable game engines with XP, 1–3 Mastery Stars, Streaks, Hints, and "Aha!" Concept Recaps.

Deployable directly to **Vercel** or **GitHub Pages** (`output: 'export'`, zero backend required).

---

## Curriculum Overview (7 Tracks × 3 Tiers = 63 Dual-Mode Levels)

| # | Track | Basic (Foundations) | Intermediate (Core Mastery) | Advanced (Production & Scale) |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Java** | Stack vs. Heap Visualizer, OOP Encapsulation & Polymorphism, Strings & Immutability | Collections (`List`/`Set`/`Map`), Streams & Lambdas, Exception Handling | JVM GC & Memory Tuning, Multithreading & Locks, Deadlock Lab |
| **2** | **Algorithms** | Big-O Visualizer, Two Pointers, Sliding Window | Binary Search, Sorting Race, Trees & BFS/DFS Traversal | Dynamic Programming Table, Dijkstra Shortest Path, Topological Sort & Cycles |
| **3** | **System Design** | Client-Server & HTTP/DNS, Vertical vs. Horizontal Scaling, Stateless Services | Load Balancers, Caching (LRU & Write-Through), API Gateway & Rate Limiting | Event-Driven Queues (Kafka), Distributed Consensus & Idempotency, Global CDN & Multi-Region |
| **4** | **Dev Craft** | Git Branch/Merge/Rebase Visualizer, Clean Naming & Functions, Error Handling | SOLID Refactoring, Design Patterns (Factory/Strategy/Observer), Dependency Injection | Testing Pyramid, Legacy Code Refactoring, Production Debugging Lab |
| **5** | **AWS Cloud** | IAM Least Privilege, S3 Buckets & Policies, EC2 vs. Containers | VPC Subnets & Route Tables, Serverless (API GW + Lambda + DynamoDB), RDS & Read Replicas | Auto-Scaling + ALB, CloudFront + Multi-Region Failover, Well-Architected Cost Optimization |
| **6** | **DevOps** | Linux & Networking Basics, Docker Layers & Containers, Reverse Proxy (Nginx) | CI/CD Pipeline Builder, Kubernetes Pods/Services/Ingress, Terraform IaC & Drift | Blue-Green & Canary Deployments, Observability (Logs/Metrics/Traces), SRE Chaos & Incident Recovery |
| **7** | **Database** | SQL Basics & Joins Visualizer, Normalization vs. Denormalization, NoSQL Data Models (Document/KV/Wide-Column) | B-Tree & Composite Indexes, Query Optimizer & EXPLAIN Plans, ACID Transactions & Isolation Levels | Row/Table Locks & Deadlock Prevention, Table Partitioning (Range/Hash/List), Horizontal Sharding & Replication Lag |

---

## Four Reusable Interactive Game Engines

1. **Architecture, Cloud & Data Canvas Simulator** (`canvas-sim`)
   - *Used by*: System Design, AWS Cloud, DevOps, Database (Sharding/Replication/Partitioning).
   - Place & connect nodes (Load Balancer, Cache, DB Primary/Replica, Shard, K8s Pod, Lambda, S3, VPC, Canary Router), run simulated traffic/queries, and hit latency/throughput/availability/cost targets.
2. **Algorithm & Query Visual Stepper** (`algo-stepper`)
   - *Used by*: Algorithms, Database (B-Tree Index search, Query Execution Plan optimization, Partition pruning).
   - Step through arrays, pointers, graphs, B-Trees, and query plans interactively; predict next moves and optimize operations.
3. **Java, SQL & Code Execution Lab** (`code-lab`)
   - *Used by*: Java, Dev Craft, Database (SQL/NoSQL modeling, Transactions & Locks).
   - Visual Stack/Heap & Transaction Lock timeline tracer + interactive code/query block assembler and bug/refactor hunter.
4. **Git, Pipeline & Incident Simulator** (`ops-sim`)
   - *Used by*: Dev Craft, DevOps, AWS Cloud, Database (Deadlock & Incident triage).
   - Interactive Git DAG, CI/CD & Docker layer optimizer, and live production log/metric triage scenarios.

---

## Build Phases

- **Phase 0**: Plan & Build Tracker (`PLAN.md`, `PROGRESS.md`).
- **Phase 1**: Next.js Static Foundation (`output: 'export'`, Vercel + GitHub Pages CI, Design System, App Shell).
- **Phase 2**: Dual-Mode Framework (`localStorage` Store, Export/Import JSON, Campaign Map, Lesson Mode Shell, Game Mode Shell).
- **Phase 3**: The 4 Interactive Game Engines (`canvas-sim`, `algo-stepper`, `code-lab`, `ops-sim`).
- **Phase 4**: Complete 7-Track Curriculum (63 dual-mode levels: Lesson + Game for every level).
- **Phase 5**: Spaced-Repetition Quick Review ("Daily Boss"), Polish, Static Export Verification & Deployment Docs.
