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
    skills: ['Big-O', 'Two Pointers', 'Binary Search', 'BFS/DFS', 'Dijkstra', 'DP'],
  },
  {
    id: 'system-design',
    title: 'System Design',
    shortTitle: 'System Design',
    tagline: 'Architect Scalable, Resilient Distributed Systems',
    description:
      'Design real architectures with Load Balancers, Caches, Rate Limiters, Message Queues, and Global CDNs under live traffic.',
    accent: 'violet',
    icon: 'network',
    skills: ['Load Balancing', 'Caching', 'Rate Limiting', 'Queues', 'CDN', 'High Availability'],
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
    skills: ['Git Flow', 'Clean Code', 'SOLID', 'Design Patterns', 'Testing', 'Refactoring'],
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
    skills: ['IAM & S3', 'VPC', 'Lambda', 'DynamoDB', 'Auto Scaling', 'Multi-Region'],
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
    skills: ['Docker', 'CI/CD', 'Kubernetes', 'Terraform', 'Canary', 'Observability'],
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
    title: 'English Fluency',
    shortTitle: 'English',
    tagline: 'Core Grammar, Tenses, Phrasal Verbs & Natural Expression',
    description:
      'Build rock-solid everyday English from Basic sentence patterns and prepositions to Intermediate phrasal verbs and Advanced natural idioms.',
    accent: 'indigo',
    icon: 'languages',
    skills: ['Tenses', 'Prepositions', 'Phrasal Verbs', 'Conditionals', 'Linking Words', 'Natural Fluency'],
  },
  {
    id: 'business-english',
    title: 'Business English',
    shortTitle: 'Business EN',
    tagline: 'Emails, Meetings, Presentations, Diplomacy & Executive Negotiation',
    description:
      'Write crisp executive emails, lead meetings confidently, push back politely, tell stories with data, and negotiate win-win outcomes.',
    accent: 'teal',
    icon: 'briefcase',
    skills: ['Emails', 'Meetings', 'Presentations', 'Polite Pushback', 'Negotiation', 'Stakeholders'],
  },
  {
    id: 'it-english',
    title: 'English for IT Guys',
    shortTitle: 'IT English',
    tagline: 'Standups, PR Reviews, Architecture Discussions, War Rooms & Tech Interviews',
    description:
      'Communicate like a senior global engineer: give crisp standups, write constructive code reviews, explain trade-offs, and ace technical interviews.',
    accent: 'fuchsia',
    icon: 'message-square-code',
    skills: ['Daily Standup', 'PR & Commits', 'Code Review', 'Architecture Pitch', 'Incident Comms', 'Tech Interviews'],
  },
];

export function getTrackById(id: string): TrackMeta | undefined {
  return TRACKS.find((t) => t.id === id);
}
