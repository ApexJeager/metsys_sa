/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RANKS } from '../constants.js';
import { Rank, RankProgress } from '../types.js';

/**
 * Returns the highest rank whose threshold <= points.
 * Returns null (Recrue state) if points < 400.
 */
export function getRankByPoints(points: number): Rank | null {
  let highestRank: Rank | null = null;
  for (const rank of RANKS) {
    if (points >= rank.threshold) {
      if (!highestRank || rank.threshold > highestRank.threshold) {
        highestRank = rank;
      }
    }
  }
  return highestRank;
}

/**
 * Returns the rank with the next ID, or null if already at rank 18.
 */
export function getNextRank(currentRankName: string): Rank | null {
  const currentRank = RANKS.find(r => r.name === currentRankName);
  if (!currentRank) {
    // If the child is a "Recrue" (points < 400), their next rank is ID: 1
    return RANKS[0];
  }
  const nextRank = RANKS.find(r => r.id === currentRank.id + 1);
  return nextRank || null;
}

/**
 * Returns true if the child's points qualify them for the next rank
 */
export function isEligibleForPromotion(grandTotal: number, currentRankName: string): boolean {
  const nextRank = getNextRank(currentRankName);
  if (!nextRank) return false;
  return grandTotal >= nextRank.threshold;
}

/**
 * Powers the rank progress bar on child profile views.
 */
export function getPromotionProgress(grandTotal: number, currentRankName: string): RankProgress {
  const currentRank = RANKS.find(r => r.name === currentRankName);
  const nextRank = getNextRank(currentRankName);

  const currentThreshold = currentRank ? currentRank.threshold : 0;
  const nextThreshold = nextRank ? nextRank.threshold : 400;

  // Points earned inside this current rank tier
  const pointsEarned = grandTotal - currentThreshold;
  const totalInTier = nextThreshold - currentThreshold;

  // Limit progress to actual bounds
  const visualPointsEarned = Math.max(0, Math.min(grandTotal - currentThreshold, totalInTier));
  const pointsNeeded = Math.max(0, nextThreshold - grandTotal);
  const percentage = Math.round((visualPointsEarned / totalInTier) * 100);

  return {
    currentThreshold,
    nextThreshold,
    pointsEarned: grandTotal, // absolute total points
    pointsNeeded,
    percentage: Math.min(100, Math.max(0, percentage)),
  };
}
