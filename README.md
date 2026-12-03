# DevQuest — Learn Engineering by Playing Games

An interactive, **100% static Next.js** learning platform for mastering **Java**, **Algorithms**, **System Design**, **Software Development**, **AWS Cloud**, **DevOps**, and **Database Engineering** from **Basic → Intermediate → Advanced**.

## Key Features
- **Dual Learning Modes on Every Level**:
  - **Lesson Mode**: Step-by-step visual concept cards, flow diagrams, real-world analogies, pitfalls, and takeaways.
  - **Game Mode**: Hands-on interactive challenges powered by 4 visual engines (Architecture/Cloud/DB Canvas Simulator, Algorithm & Index Stepper, Java/SQL Execution & Debug Lab, Git/CI-CD/SRE Incident Simulator).
- **7 Tracks (45 Dual-Mode Levels)**:
  1. Java Mastery
  2. Algorithms & Data Structures
  3. System Design
  4. Software Development (Dev Craft)
  5. AWS Cloud
  6. DevOps & SRE
  7. Database Engineering (SQL, NoSQL, B-Tree Indexes, EXPLAIN Query Optimization, ACID Transactions & Locks, Partitioning, Sharding)
- **Zero Backend Required**: Progress (XP, Stars, Streaks, Lessons Read) is stored in browser `localStorage` with built-in **JSON Export / Import** backup.
- **Daily Boss Review**: Spaced-repetition flash recall deck across all mental models.
- **Build Tracking**: See [PLAN.md](./PLAN.md) and [PROGRESS.md](./PROGRESS.md) for full roadmap and checkpoint tracking.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Build Static Export (`out/`)

```bash
npm run build
```

All static HTML/CSS/JS files are generated into `./out`.

## Publish to Vercel (Zero Config)
1. Push this repository to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Click **Deploy** — Vercel automatically builds and hosts the static Next.js output.

## Publish to GitHub Pages (Included Workflow)
1. Push this repository to GitHub (`main` branch).
2. In your GitHub repo, go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` automatically sets `GITHUB_PAGES=true` and `REPO_NAME`, builds `./out`, and publishes to GitHub Pages!
