export type TrackId =
  | 'java'
  | 'algorithms'
  | 'system-design'
  | 'dev-craft'
  | 'aws-cloud'
  | 'devops'
  | 'database'
  | 'english'
  | 'ai-engineering'
  | 'frontend'
  | 'design-patterns';

export type Tier = 'basic' | 'intermediate' | 'advanced';

export type LearningMode = 'lesson' | 'game';

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  tone?: 'blue' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate';
  /** Interactive deep-dive note revealed when learner clicks this diagram node */
  details?: string;
  metric?: string;
}

export interface CodeComparison {
  language: string;
  badTitle: string;
  badCode: string;
  goodTitle: string;
  goodCode: string;
  whyItMatters: string;
}

export interface TradeoffTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface QuickCheck {
  question: string;
  options: { id: string; label: string; why: string }[];
  correctId: string;
}

export interface ExternalReference {
  label: string;
  url: string;
}

export interface LessonSlide {
  title: string;
  badge?: string;
  body: string;
  analogy?: string;
  code?: {
    language: string;
    snippet: string;
    caption?: string;
  };
  comparison?: CodeComparison;
  tradeoffs?: TradeoffTable;
  quickCheck?: QuickCheck;
  diagram?: {
    nodes: DiagramNode[];
    flow: string;
  };
  pitfall?: string;
  takeaway: string;
}

/* ---------------- Engine 1: Architecture / Cloud / Infra / DB Canvas Simulator ---------------- */
export interface CanvasNodeOption {
  id: string;
  label: string;
  category: string;
  icon: string; // lucide icon key
  cost: number; // $/mo or complexity points
  latencyDelta: number; // ms change (negative = faster)
  throughputBonus: number; // req/s added
  availabilityBonus: number; // % added
  description: string;
}

export interface CanvasSimChallenge {
  engine: 'canvas-sim';
  scenario: string;
  baseMetrics: {
    latencyMs: number;
    throughputRps: number;
    availabilityPct: number;
    cost: number;
  };
  targets: {
    maxLatencyMs: number;
    minThroughputRps: number;
    minAvailabilityPct: number;
    maxCost: number;
  };
  availableNodes: CanvasNodeOption[];
  requiredNodeIds: string[]; // key architectural components that must be included
  forbiddenNodeIds?: string[]; // anti-patterns that fail the simulation
  maxNodes: number;
  flowLabels: string[]; // labels shown on animated traffic simulation when passing
}

/* ---------------- Engine 2: Algorithm & Index Visual Stepper ---------------- */
export interface AlgoStepPrompt {
  visualTitle: string;
  items: { label: string; value: string | number; state?: 'default' | 'active' | 'highlight' | 'eliminated' | 'found' }[];
  pointers?: { index: number; label: string; color: 'cyan' | 'amber' | 'emerald' | 'rose' }[];
  question: string;
  options: { id: string; label: string; detail?: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface AlgoStepperChallenge {
  engine: 'algo-stepper';
  goal: string;
  complexityBadge: string;
  steps: AlgoStepPrompt[];
}

/* ---------------- Engine 3: Java, SQL & Code Execution Lab ---------------- */
export interface CodeBlockItem {
  id: string;
  code: string;
  comment?: string;
}

export interface CodeLabSequenceChallenge {
  engine: 'code-lab';
  subMode: 'sequence';
  language: string;
  prompt: string;
  contextCode?: string;
  blocks: CodeBlockItem[];
  correctOrder: string[]; // array of block IDs
  memoryTrace?: { step: string; stack: string[]; heap: string[] }[];
}

export interface CodeLabDebugChallenge {
  engine: 'code-lab';
  subMode: 'debug';
  language: string;
  prompt: string;
  lines: { num: number; code: string }[];
  bugLineNum: number;
  fixes: { id: string; code: string; explanation: string }[];
  correctFixId: string;
}

export type CodeLabChallenge = CodeLabSequenceChallenge | CodeLabDebugChallenge;

/* ---------------- Engine 4: Git, CI/CD Pipeline & SRE Incident Simulator ---------------- */
export interface OpsPipelineStage {
  id: string;
  label: string;
  command: string;
  durationSec: number;
}

export interface OpsPipelineChallenge {
  engine: 'ops-sim';
  subMode: 'pipeline';
  prompt: string;
  context: string;
  stages: OpsPipelineStage[];
  correctOrder: string[];
  successOutput: string[];
}

export interface OpsIncidentChallenge {
  engine: 'ops-sim';
  subMode: 'incident';
  alertTitle: string;
  severity: 'SEV-1' | 'SEV-2';
  metrics: { label: string; value: string; status: 'ok' | 'warn' | 'crit' }[];
  logs: string[];
  question: string;
  actions: { id: string; command: string; label: string; outcome: string }[];
  correctActionId: string;
}

export type OpsSimChallenge = OpsPipelineChallenge | OpsIncidentChallenge;

export type GameChallenge =
  | CanvasSimChallenge
  | AlgoStepperChallenge
  | CodeLabChallenge
  | OpsSimChallenge;

export interface InterviewQA {
  question: string;
  weakAnswer?: string;
  answer: string;
  rubric?: string[];
  interviewerFollowUp?: string;
}

export interface Level {
  id: string;
  trackId: TrackId;
  tier: Tier;
  order: number; // 1..N within track
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  lesson: LessonSlide[];
  interviewQA?: InterviewQA[];
  references?: ExternalReference[];
  game: GameChallenge;
  hints: string[];
  ahaCard: {
    headline: string;
    mentalModel: string;
    whenToUse: string;
  };
}

export interface TrackMeta {
  id: TrackId;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  accent:
    | 'orange'
    | 'cyan'
    | 'violet'
    | 'emerald'
    | 'amber'
    | 'sky'
    | 'rose'
    | 'indigo'
    | 'teal'
    | 'fuchsia';
  icon: string;
  skills: string[];
}

export type HeroClassId = 'architect' | 'debugger' | 'sre' | 'ai-mage';

export type ArcadeRank = 'S' | 'A' | 'B' | 'C';

export interface DailyQuestProgress {
  date: string; // YYYY-MM-DD
  gameClears: number;
  flawlessClears: number;
  bossOrReviewClears: number;
  claimedIds: string[];
}

export interface JourneyChapter {
  id: string;
  title: string;
  subtitle: string;
  levelIds: string[];
  chestId: string;
  chestRewardXp: number;
  chestRelicId?: string;
  bossId: string;
  bossName: string;
  bossTitle: string;
  bossTaunt: string;
  bossRewardXp: number;
  bossRelicId?: string;
}

export interface CareerJourney {
  id: string;
  title: string;
  shortTitle: string;
  roleTag: string;
  tagline: string;
  description: string;
  accent: TrackMeta['accent'];
  icon: string;
  estimatedHours: number;
  completionRelicId: string;
  chapters: JourneyChapter[];
}

export interface LevelProgress {
  lessonCompleted: boolean;
  gameStars: 0 | 1 | 2 | 3;
  bestXp: number;
  attempts: number;
  lastPlayedAt: string;
  bestTimeSec?: number;
  bestRank?: ArcadeRank;
}

export interface UserProgress {
  version: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  freeExplore: boolean;
  lastVisitedLevelId: string | null;
  levels: Record<string, LevelProgress>;
  heroClass: HeroClassId;
  sfxEnabled: boolean;
  claimedChests: string[];
  defeatedBosses: string[];
  unlockedRelics: string[];
  dailyQuests: DailyQuestProgress;
}
