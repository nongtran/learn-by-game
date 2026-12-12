import { LevelEnrichment } from './types';
import { BATCH_A_ENRICHMENT } from './batchA_BackendData';
import { BATCH_A2_DATABASE_ENRICHMENT } from './batchA2_Database';
import { BATCH_A3_SYSTEM_DESIGN_ENRICHMENT } from './batchA3_SystemDesign';
import { BATCH_B_ENRICHMENT } from './batchB_AlgoPatternsDev';
import { BATCH_C_ENRICHMENT } from './batchC_CloudOpsAi';
import { BATCH_D_ENRICHMENT } from './batchD_FrontendEnglish';

export const ALL_LEVEL_ENRICHMENTS: Record<string, LevelEnrichment> = {
  ...BATCH_A_ENRICHMENT,
  ...BATCH_A2_DATABASE_ENRICHMENT,
  ...BATCH_A3_SYSTEM_DESIGN_ENRICHMENT,
  ...BATCH_B_ENRICHMENT,
  ...BATCH_C_ENRICHMENT,
  ...BATCH_D_ENRICHMENT,
};
