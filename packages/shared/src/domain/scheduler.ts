import { z } from 'zod';
import { idSchema, isoDateSchema } from '../api/common';

/**
 * The scheduler's persisted shape (SPEC §7.2). The math itself lives in
 * `scheduler-math.ts`, which has no runtime dependencies; this module adds the
 * wire schema and re-exports the public surface so `@caly/shared` callers are
 * unchanged.
 */
export {
   AGAIN_DELAY_MINUTES,
   DAY_MS,
   DEFAULT_EASE,
   HARD_NEW_INTERVAL_DAYS,
   INTERVAL_FUZZ,
   MAX_EASE,
   MIN_EASE,
   SCHEDULER_VERSION,
   isDue,
   newLearningState,
   rebuildLearningState,
   scheduleReview,
} from './scheduler-math';

export const learningStateSchema = z.object({
   userId: idSchema,
   cardId: idSchema,
   schedulerVersion: z.number().int().positive(),
   state: z.record(z.string(), z.unknown()),
   dueAt: isoDateSchema.nullable(),
   intervalDays: z.number().nonnegative().nullable(),
   ease: z.number().nullable(),
   repetitions: z.number().int().nonnegative(),
   lapses: z.number().int().nonnegative(),
   lastReviewedAt: isoDateSchema.nullable(),
});

export type LearningState = z.infer<typeof learningStateSchema>;
