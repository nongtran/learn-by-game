import { TrackMeta } from '@/types/curriculum';

export const TRACKS: TrackMeta[] = [
  {
    id: 'java',
    title: 'Java Mastery',
    shortTitle: 'Java',
    tagline: 'From JVM Stack & Heap to High-Throughput Concurrency',
    description:
      'Visualize how Java executes in memory, master OOP & Collections, tame Streams, and conquer multithreading & deadlocks.',
    accent: 'orange',
    icon: 'coffee',
    skills: ['Stack & Heap', 'OOP', 'Collections', 'Streams', 'JVM GC', 'Concurrency'],
  },
  {
    id: 'algorithms',
    title: 'Algorithms & Data Structures',
    shortTitle: 'Algorithms',
    tagline: 'Interactive Pointers, Trees, Graphs & Dynamic Programming',
    description:
      'Step through Big-O, Two Pointers, Binary Search, BFS/DFS, Dijkstra, and DP tables visually until patterns stick.',
    accent: 'cyan',
    icon: 'cpu',
    skills: ['Two Pointers', 'Binary Search', 'BFS/DFS', 'Monotonic Stack', 'Heaps & Intervals', 'DP, Trie & DSU'],
  },
  {
    id: 'system-design',
    title: 'System Design',
    shortTitle: 'System Design',
    tagline: '45-Min Interview Framework, Distributed Systems & Classic HLD Case Studies',
    description:
      'Follow the System Design Handbook roadmap: 45-min framework & capacity math, caching, consistent hashing, Raft/PACELC, plus Bitly, Rate Limiter, Notifications, Crawler, WhatsApp, Twitter, Payments, Ticketmaster, Uber & YouTube.',
    accent: 'violet',
    icon: 'network',
    skills: ['45-Min Framework', 'Bitly & Snowflake', 'Caching & Hashing', 'Kafka & Payments', 'Feed & Chat', 'Uber & YouTube'],
  },
  {
    id: 'dev-craft',
    title: 'Software Development',
    shortTitle: 'Dev Craft',
    tagline: 'Git Fluency, Clean Code, SOLID & Design Patterns',
    description:
      'Master branching & rebasing, refactor smelly code with SOLID principles, apply design patterns, and ship rock-solid tests.',
    accent: 'emerald',
    icon: 'code',
    skills: ['Git Flow', 'Clean Code & SOLID', 'Testing Pyramid', 'Hexagonal Arch', 'API Contracts', 'Race Conditions'],
  },
  {
    id: 'aws-cloud',
    title: 'AWS Cloud',
    shortTitle: 'AWS Cloud',
    tagline: 'IAM, VPC, Serverless & Multi-Region Production Cloud',
    description:
      'Secure IAM & S3, architect VPC subnets, build Serverless APIs with Lambda & DynamoDB, and survive regional failover.',
    accent: 'amber',
    icon: 'cloud',
    skills: ['IAM, S3 & VPC', 'Serverless', 'DynamoDB Internals', 'SNS/SQS/EventBridge', 'Auto Scaling', 'Multi-Region DR'],
  },
  {
    id: 'devops',
    title: 'DevOps & SRE',
    shortTitle: 'DevOps',
    tagline: 'Docker, CI/CD, Kubernetes, Terraform & Incident Triage',
    description:
      'Optimize Docker layers, assemble CI/CD pipelines, orchestrate Kubernetes, roll out Canary releases, and resolve SEV-1 outages.',
    accent: 'sky',
    icon: 'terminal',
    skills: ['Docker & Nginx', 'CI/CD & Terraform', 'K8s & CoreDNS', 'Canary Rollouts', 'Google SRE SLOs', 'SIGTERM & PDBs'],
  },
  {
    id: 'database',
    title: 'Database Engineering',
    shortTitle: 'Database',
    tagline: 'SQL, NoSQL, Indexes, Query Plans, Locks, Partitioning & Sharding',
    description:
      'Master relational joins & NoSQL models, speed up slow queries with B-Tree indexes, prevent lock deadlocks, and scale with partitioning & sharding.',
    accent: 'rose',
    icon: 'database',
    skills: ['SQL & Joins', 'NoSQL', 'B-Tree Index', 'EXPLAIN', 'Transactions & Locks', 'Partitioning & Sharding'],
  },
  {
    id: 'english',
    title: 'English: Fluency, Business & IT',
    shortTitle: 'English',
    tagline: 'Everyday English, Business Communication & Tech English in One Track',
    description:
      'Master core English grammar & phrasal verbs, executive emails & negotiation, plus daily standups, PR reviews, architecture pitches, and tech interviews.',
    accent: 'indigo',
    icon: 'languages',
    skills: ['Core English', 'Business Emails', 'Meetings & Pushback', 'Standups & PRs', 'Code Review', 'Tech Interviews'],
  },
  {
    id: 'ai-engineering',
    title: 'AI & Agentic Engineering',
    shortTitle: 'AI & Agents',
    tagline: 'Agentic AI, Workflows, Automation, AI Enablement, AI SDLC & Token Saving',
    description:
      'Master AI Agents, deterministic workflows, AI automation, team AI enablement (Rules/Skills/MCP), AI-native SDLC, multi-agent systems, and token-saving strategies.',
    accent: 'fuchsia',
    icon: 'bot',
    skills: ['Agentic AI', 'Token Saving', 'AI Workflows', 'AI Automation', 'AI Enablement', 'AI SDLC'],
  },
  {
    id: 'frontend',
    title: 'Frontend: React, Next.js & TypeScript',
    shortTitle: 'Frontend',
    tagline: 'Type-Safe UI, React Rendering, Next.js App Router & Core Web Vitals',
    description:
      'Master TypeScript narrowing & generics, React state/hooks & rendering internals, Next.js Server/Client components & SSG/ISR, and Core Web Vitals.',
    accent: 'teal',
    icon: 'layout',
    skills: ['TypeScript', 'React Hooks', 'Next.js App Router', 'Server Components', 'SSG / ISR', 'Web Vitals'],
  },
  {
    id: 'design-patterns',
    title: 'Design Patterns Mastery',
    shortTitle: 'Design Patterns',
    tagline: 'Creational, Structural & Behavioral Patterns with Visual Mental Models',
    description:
      'Learn when and how to apply Singleton, Factory, Builder, Adapter, Decorator, Facade/Proxy, Strategy, Observer, and Command without over-engineering.',
    accent: 'violet',
    icon: 'shapes',
    skills: ['Singleton', 'Factory', 'Builder', 'Adapter', 'Decorator', 'Strategy', 'Observer', 'Command'],
  },
];

export function getTrackById(id: string): TrackMeta | undefined {
  return TRACKS.find((t) => t.id === id);
}
