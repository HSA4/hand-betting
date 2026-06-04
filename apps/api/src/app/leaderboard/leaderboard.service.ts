import { Inject, Injectable } from '@nestjs/common';
import { CreateScore, LeaderboardEntry, SCORE_LIMITS } from '@org/shared-types';
import { LEADERBOARD_REPOSITORY, LeaderboardRepository } from './leaderboard.repository';

/**
 * Leaderboard business logic. Thin by design — it owns the "top N" policy and
 * delegates persistence to whichever repository is wired in.
 */
@Injectable()
export class LeaderboardService {
  constructor(
    @Inject(LEADERBOARD_REPOSITORY)
    private readonly repository: LeaderboardRepository
  ) {}

  getTop(): Promise<LeaderboardEntry[]> {
    return this.repository.top(SCORE_LIMITS.topCount);
  }

  add(score: CreateScore): Promise<LeaderboardEntry> {
    return this.repository.add(score);
  }
}
