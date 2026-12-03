import { Level } from '@/types/curriculum';

export const IT_ENGLISH_LEVELS: Level[] = [
  {
    id: 'it-1-daily-standup',
    trackId: 'it-english',
    tier: 'basic',
    order: 1,
    title: 'Crisp Daily Standups (60-Second Formula)',
    subtitle: 'Sound clear, structured, and proactive in global agile teams',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Yesterday · Today · Blockers (No Rambling!)',
        badge: 'Agile English',
        body: 'A great standup update takes 45–60 seconds and focuses on **outcomes**, not every mouse click. Use crisp dev verbs: **wrapped up**, **merged**, **working on**, **investigating**, **blocked on**, **pair with**.',
        diagram: {
          nodes: [
            { id: 'y', label: '1. Completed', sub: '"Yesterday I wrapped up & merged…"', tone: 'emerald' },
            { id: 't', label: '2. Today’s Focus', sub: '"Today I’m tackling…"', tone: 'blue' },
            { id: 'b', label: '3. Blocker + Ask', sub: '"I’m blocked on X — can we sync after?"', tone: 'amber' },
          ],
          flow: 'Save deep debugging for "parking lot / after standup" so the whole team stays engaged!',
        },
        pitfall: 'Saying *"Yesterday I was reading code and still doing the same thing"* gives zero visibility. Name the ticket, progress, and exact blocker!',
        takeaway: 'Use active outcome verbs: "wrapped up", "opened a PR for", "blocked on", "let’s take this offline".',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'Daily Standup Script',
      prompt: 'Assemble a crisp 45-second standup update for a global engineering team.',
      blocks: [
        { id: 'st3', code: 'Blocker: I’m waiting on staging API keys from DevOps to run integration tests.', comment: 'Clear blocker' },
        { id: 'st1', code: 'Yesterday, I wrapped up the OAuth refresh flow and opened PR #142 for review.', comment: 'Outcome completed' },
        { id: 'st4', code: 'Alex, could we take 5 minutes right after standup to unblock the keys?', comment: 'Specific offline ask' },
        { id: 'st2', code: 'Today, I’m implementing rate limiting on the checkout endpoint.', comment: 'Today’s focus' },
      ],
      correctOrder: ['st1', 'st2', 'st3', 'st4'],
    },
    hints: ['Yesterday’s outcome → Today’s goal → Blocker → Quick offline sync request.'],
    ahaCard: {
      headline: 'Outcomes, Not Activity · Take Deep Dives Offline',
      mentalModel: 'Wrapped up X → Tackling Y → Blocked on Z → Sync with [Name] after standup.',
      whenToUse: 'Every daily standup, async Slack standup, or sprint check-in.',
    },
  },
  {
    id: 'it-2-pr-commits',
    trackId: 'it-english',
    tier: 'basic',
    order: 2,
    title: 'Clear Commit Messages & PR Descriptions',
    subtitle: 'Write commits and PRs that teammates can review in half the time',
    estimatedMinutes: 4,
    xpReward: 100,
    lesson: [
      {
        title: 'Imperative Mood & "Why", Not Just "What"',
        badge: 'Git English',
        body: 'Write commit titles in **imperative mood** (like a command completing *"If applied, this commit will…"*): `fix: prevent duplicate Stripe charges` — NOT `fixed bug` or `updated file`. In PR descriptions, explain **Why** the change exists, **What** changed, and **How** you tested it.',
        code: {
          language: 'text',
          caption: 'Conventional Commit + PR Summary',
          snippet: `fix(payments): enforce Idempotency-Key on /charge retries

Why: Mobile clients retrying on flaky Wi-Fi caused double charges.
What: Added unique idempotency_key lookup before calling Stripe.
Testing: Added unit + integration tests; verified 10 concurrent retries charge once.`,
        },
        takeaway: 'Commit subject = Imperative verb (`add`, `fix`, `refactor`). PR body = Why + What + How Verified.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'debug',
      language: 'Git PR Title & Summary',
      prompt: 'Spot the vague, unhelpful commit title and replace it with a crisp imperative Conventional Commit.',
      lines: [
        { num: 1, code: 'Commit: updated database stuff and fixed slow thing' },
        { num: 2, code: 'Impact: Reduces /api/orders P95 latency from 2.4s to 35ms.' },
        { num: 3, code: 'Verification: Checked EXPLAIN ANALYZE on staging (Index Scan).' },
      ],
      bugLineNum: 1,
      fixes: [
        {
          id: 'conv',
          code: 'perf(orders): add composite index on (tenant_id, created_at)',
          explanation: 'Clean! Imperative verb (`add`), clear scope (`orders`), and explains the exact optimization.',
        },
        {
          id: 'vague2',
          code: 'wip: changes',
          explanation: 'Tells reviewers and future `git log` readers nothing!',
        },
      ],
      correctFixId: 'conv',
    },
    hints: ['Check line 1: use a Conventional Commit prefix (`perf(orders):`) + imperative verb (`add`).'],
    ahaCard: {
      headline: 'Imperative Title + Why/What/Tested PR Body',
      mentalModel: 'Your PR description is a love letter to your reviewer (and your future self 6 months from now).',
      whenToUse: 'Every Git commit, Pull Request, and Jira/Linear ticket update.',
    },
  },
  {
    id: 'it-3-code-review',
    trackId: 'it-english',
    tier: 'intermediate',
    order: 3,
    title: 'Constructive Code Review English',
    subtitle: 'Critique the code — never the coder — using nit, suggestion & question labels',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'High-Trust Code Review Phrasing',
        badge: 'Team Culture',
        body: 'Avoid `"Why did you write this?"` or `"This is wrong."` Use **code-focused, collaborative phrasing** with clear severity prefixes: **`nit:`** (optional style tweak), **`suggestion:`** (better alternative), **`question:`** (seek context), **`blocker:`** (must fix before merge).',
        diagram: {
          nodes: [
            { id: 'bad', label: '"You forgot null check"', sub: 'Sounds accusatory', tone: 'rose' },
            { id: 'good', label: '"Could this throw NPE if user is null?"', sub: 'Focuses on code behavior!', tone: 'emerald' },
          ],
          flow: 'Use "we" / "this function" instead of "you" to keep reviews collaborative and ego-free',
        },
        takeaway: 'Label severity (`nit:`, `blocker:`), ask curious questions, and explain the *why* behind suggestions.',
      },
    ],
    game: {
      engine: 'algo-stepper',
      goal: 'Pick the most constructive, senior-level code review comment in 2 real PR scenarios.',
      complexityBadge: 'High-Trust Reviews',
      steps: [
        {
          visualTitle: 'PR introduces an N+1 SQL query inside a `for` loop',
          items: [{ label: 'Severity', value: 'Performance Blocker', state: 'highlight' }],
          question: 'Which review comment is clearest and most respectful?',
          options: [
            { id: 'great', label: '"blocker: Calling `findUser()` inside this loop triggers an N+1 query. Could we batch-fetch with `WHERE id IN (...)`?"', detail: 'Clear severity + explains why + concrete fix!' },
            { id: 'harsh', label: '"This is terrible code, haven’t you heard of N+1 queries?"', detail: 'Personal attack that hurts team psychological safety' },
          ],
          correctOptionId: 'great',
          explanation: 'Spot on! You flagged the blocker clearly, explained the N+1 impact, and suggested a clean fix.',
        },
        {
          visualTitle: 'Minor variable naming preference (`d` → `durationMs`) — code works fine',
          items: [{ label: 'Severity', value: 'Optional Style Polish', state: 'active' }],
          question: 'How should you comment without blocking the PR?',
          options: [
            { id: 'nit', label: '"nit (non-blocking): Renaming `d` to `durationMs` would make units obvious at a glance."', detail: 'Signals it’s optional and explains the benefit' },
            { id: 'block', label: '"REQUEST CHANGES: Bad variable name."', detail: 'Overreacting to a tiny style nit slows velocity' },
          ],
          correctOptionId: 'nit',
          explanation: 'Exact! Using `nit (non-blocking):` lets the author merge fast while still sharing helpful craft advice.',
        },
      ],
    },
    hints: ['Focus on the code’s behavior, explain the why, and distinguish `blocker:` from `nit:`.'],
    ahaCard: {
      headline: 'Critique the Code, Explain the Why, Label Severity',
      mentalModel: '`blocker:` + impact + suggestion for real bugs; `nit:` for optional polish.',
      whenToUse: 'GitHub/GitLab Pull Requests and design doc reviews.',
    },
  },
  {
    id: 'it-4-architecture-tradeoffs',
    trackId: 'it-english',
    tier: 'intermediate',
    order: 4,
    title: 'Explaining Architecture & Trade-offs',
    subtitle: 'Articulate pros, cons, bottlenecks, and recommendations like a Staff Engineer',
    estimatedMinutes: 5,
    xpReward: 150,
    lesson: [
      {
        title: 'Senior Engineers Speak in Trade-offs',
        badge: 'Tech Communication',
        body: 'Juniors say *"Redis is better."* Senior engineers frame trade-offs: *"Adding Redis cuts read latency from 120ms to 5ms, **at the trade-off of** cache invalidation complexity. **Given** our 95% read ratio, **I recommend** Cache-Aside with a 5-minute TTL."* Key phrases: **bottleneck**, **single point of failure**, **trade-off**, **blast radius**, **horizontally scalable**.',
        takeaway: 'Structure tech proposals as: Problem → Options → Trade-offs → Clear Recommendation.',
      },
    ],
    game: {
      engine: 'code-lab',
      subMode: 'sequence',
      language: 'RFC / Design Pitch',
      prompt: 'Order these 4 statements to pitch an async message queue to your engineering team.',
      blocks: [
        { id: 'ar3', code: 'The trade-off is eventual consistency (~2s delay) and adding a Dead Letter Queue to monitor.', comment: 'Honest trade-off' },
        { id: 'ar1', code: 'Problem: Synchronous PDF generation is our main checkout bottleneck, pushing P99 to 3.5s.', comment: 'Define bottleneck' },
        { id: 'ar4', code: 'Given checkout revenue impact, I recommend offloading PDFs to SQS workers this sprint.', comment: 'Clear recommendation' },
        { id: 'ar2', code: 'Decoupling it via an SQS queue cuts checkout latency to <150ms and absorbs flash-sale spikes.', comment: 'Proposed benefit' },
      ],
      correctOrder: ['ar1', 'ar2', 'ar3', 'ar4'],
    },
    hints: ['Problem/Bottleneck → Benefit of solution → Honest Trade-off → Clear Recommendation.'],
    ahaCard: {
      headline: 'Bottleneck → Benefit → Trade-off → Recommendation',
      mentalModel: 'Naming the downside yourself ("at the trade-off of…") instantly boosts your engineering credibility.',
      whenToUse: 'Architecture RFCs, tech talks, and system design discussions.',
    },
  },
  {
    id: 'it-5-incident-war-room',
    trackId: 'it-english',
    tier: 'advanced',
    order: 5,
    title: 'Leading SEV-1 War Rooms & Blameless Postmortems',
    subtitle: 'Communicate calmly under pressure when production is on fire',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Clear Roles, Short Updates & Blameless Culture',
        badge: 'SRE English',
        body: 'In a SEV-1 war room, clear English saves minutes of downtime: *"I’m taking Incident Commander."*, *"Let’s roll back first to mitigate user impact, then investigate root cause."*, *"Status update: error rate dropped from 18% to 0.1% after rollback."* In postmortems, stay **blameless**: focus on missing guardrails, never who pressed the button!',
        takeaway: 'Mitigate first, investigate second — and write blameless postmortems focused on systemic fixes.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'incident',
      alertTitle: 'SEV-1 Checkout Outage — #incidents Slack Channel Filling with Panic',
      severity: 'SEV-1',
      metrics: [
        { label: '5xx Error Rate', value: '24%', status: 'crit' },
        { label: 'Last Deploy', value: 'v2.14 (6 mins ago)', status: 'warn' },
        { label: 'Customer Impact', value: 'Checkout failing', status: 'crit' },
        { label: 'Status Page', value: 'Not updated yet', status: 'warn' },
      ],
      logs: [
        '[SLACK-PM] "Is checkout down?! Who broke production?!"',
        '[SLACK-DEV] "Looking at logs… might be the new v2.14 migration or cache."',
      ],
      question: 'As Incident Commander, what is the clearest, calmest message to post right now?',
      actions: [
        {
          id: 'ic',
          label: 'Take Command + Roll Back First + Set Update Cadence',
          command: '"I’m IC. Impact: 24% checkout 5xx since v2.14. Action: @Maya rolling back v2.14 now to restore service. Next update in 10 mins."',
          outcome: 'Channel calms down immediately, rollback succeeds in 90s, and stakeholders stay informed!',
        },
        {
          id: 'blame',
          label: 'Ask Who Merged v2.14 Without Testing',
          command: '"Who approved PR #312?! This is unacceptable."',
          outcome: 'Creates panic and wastes critical recovery minutes blaming people instead of restoring service!',
        },
        {
          id: 'silent',
          label: 'Stay Silent Until You Know 100% of the Root Cause',
          command: '(no update for 45 minutes)',
          outcome: 'Support & executives flood engineers with DMs because nobody knows what’s happening.',
        },
      ],
      correctActionId: 'ic',
    },
    hints: ['State who is IC, summarize impact, assign immediate mitigation (rollback), and promise the next update time.'],
    ahaCard: {
      headline: 'Mitigate First · Communicate Every 10–15 Mins · Stay Blameless',
      mentalModel: 'IC + Impact + Action/Owner + Next Update Time = calm, world-class incident leadership.',
      whenToUse: 'Production outages, customer escalations, and postmortem write-ups.',
    },
  },
  {
    id: 'it-6-tech-interview',
    trackId: 'it-english',
    tier: 'advanced',
    order: 6,
    title: 'Acing Global Tech Interviews (STAR & Think-Aloud)',
    subtitle: 'Narrate coding & behavioral answers clearly for international tech roles',
    estimatedMinutes: 5,
    xpReward: 200,
    lesson: [
      {
        title: 'Think Aloud in Coding + STAR for Behavioral',
        badge: 'Career Growth',
        body: 'In English tech interviews, silence is your biggest enemy! **Coding**: *"Let me clarify constraints first… My brute-force intuition is O(n²), and we can optimize to O(n) using a HashMap."* **Behavioral (STAR)**: **S**ituation (15%) → **T**ask (10%) → **A**ction *I took* (55%) → **R**esult with numbers (20%).',
        diagram: {
          nodes: [
            { id: 's', label: 'Situation & Task', sub: 'Brief context (25%)', tone: 'blue' },
            { id: 'a', label: 'Action ("I…")', sub: 'Your exact decisions (55%)', tone: 'amber' },
            { id: 'r', label: 'Measurable Result', sub: '"Cut latency 60%" (20%)', tone: 'emerald' },
          ],
          flow: 'Use "I" for your own actions (not only "we") so the interviewer knows YOUR impact!',
        },
        takeaway: 'Clarify requirements before coding, narrate trade-offs aloud, and quantify your STAR results.',
      },
    ],
    game: {
      engine: 'ops-sim',
      subMode: 'pipeline',
      prompt: 'Order your spoken walkthrough for a Senior Coding / System Design interview question.',
      context: 'Interviewer asks: "Design a URL shortener / solve Two Sum on a live call."',
      stages: [
        { id: 'iv3', label: 'Optimize & State Complexity', command: '"Using a HashMap drops time from O(n²) to O(n) with O(n) space."', durationSec: 45 },
        { id: 'iv1', label: 'Clarify Constraints & Edge Cases', command: '"Before coding, can inputs contain duplicates or negative numbers? What scale?"', durationSec: 30 },
        { id: 'iv4', label: 'Dry-Run Code on an Edge Case', command: '"Let’s trace `[3, 3]` with target 6 step-by-step to verify we don’t reuse index 0."', durationSec: 40 },
        { id: 'iv2', label: 'Share High-Level Approach First', command: '"My naive baseline is nested loops; next I’ll optimize the lookup."', durationSec: 25 },
      ],
      correctOrder: ['iv1', 'iv2', 'iv3', 'iv4'],
      successOutput: [
        'Strong signal: clarified requirements before jumping into code',
        'Clear communication of O(n²) → O(n) trade-off',
        'Caught edge case proactively via dry run — Strong Hire!',
      ],
    },
    hints: ['Clarify constraints → Baseline approach → Optimize & state Big-O → Dry-run on an edge case last!'],
    ahaCard: {
      headline: 'Clarify → Baseline → Optimize (Big-O) → Dry-Run',
      mentalModel: 'Interviewers hire teammates they enjoy thinking with — narrating your reasoning turns interviews into collaboration.',
      whenToUse: 'Live coding interviews, system design rounds, and behavioral STAR stories.',
    },
  },
];
