export const RECOMMENDATION_SCORING = {
  progressCoefficient: 0.8,
  sessionsCoefficient: 1.2,
  ratingCoefficient: 8,
  noRatingCoefficient: 0.85,
} as const;

export const buildEngagementScoreSql = (alias = 'rp'): string => `(
  ${alias}."progressPercent" * ${RECOMMENDATION_SCORING.progressCoefficient}
  + ${alias}."sessions" * ${RECOMMENDATION_SCORING.sessionsCoefficient}
  + CASE
      WHEN COALESCE(${alias}."rating", 0) > 0
      THEN ${alias}."rating" * ${RECOMMENDATION_SCORING.ratingCoefficient}
      ELSE 0
    END
) * CASE
      WHEN COALESCE(${alias}."rating", 0) > 0
      THEN 1
      ELSE ${RECOMMENDATION_SCORING.noRatingCoefficient}
    END`;
