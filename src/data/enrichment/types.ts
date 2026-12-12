import { ExternalReference, LessonSlide } from '@/types/curriculum';

export interface LevelEnrichment {
  /** Extra interactive deep-dive slide(s) appended to level.lesson (with comparison, tradeoffs, quickCheck) */
  extraSlides: LessonSlide[];
  /** Node detail & metric enrichments keyed by node.id (or positional index fallback) for existing diagram nodes */
  nodeDetails?: Record<string, { details: string; metric?: string }>;
  /** Upgrades merged into the first InterviewQA entry (weakAnswer trap + self-score rubric) */
  qaRubric?: {
    weakAnswer: string;
    rubric: string[];
  };
  /** Curated gold-standard engineering & interview reference links */
  references: ExternalReference[];
}
