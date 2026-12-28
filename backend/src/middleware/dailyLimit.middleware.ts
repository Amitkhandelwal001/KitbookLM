import { Request, Response, NextFunction } from 'express';
import { DAILY_LIMITS, LIMIT_TIME_ZONE } from '../constants/aiLimits';
import { AppError } from '../utils/AppError';
import prisma from '../utils/prisma';

// Counts one use of an AI feature and blocks the request once today's limit is reached.
// Must run after `protect`.
export const dailyLimit = (feature: keyof typeof DAILY_LIMITS) => async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user!.id;
  const { max, label } = DAILY_LIMITS[feature];
  const day = new Date().toLocaleDateString('en-CA', { timeZone: LIMIT_TIME_ZONE }); // YYYY-MM-DD

  // Check and count in one statement, so parallel requests can't slip past the limit
  const counted = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "AiUsage" ("userId", "feature", "day", "count") VALUES (${userId}, ${feature}, ${day}, 1)
    ON CONFLICT ("userId", "feature", "day") DO UPDATE SET "count" = "AiUsage"."count" + 1
    WHERE "AiUsage"."count" < ${max}
    RETURNING "count"`;

  if (counted.length === 0) {
    return next(new AppError(`You have used all ${max} ${label} for today. Please try again tomorrow.`, 429));
  }

  // Failed requests don't use up the limit
  res.on('finish', () => {
    if (res.statusCode < 400) return;
    prisma.aiUsage
      .updateMany({ where: { userId, feature, day, count: { gt: 0 } }, data: { count: { decrement: 1 } } })
      .catch((error) => console.error('Could not give back AI usage:', error));
  });

  next();
};
