import { Test } from '@nestjs/testing';
import { SCORE_LIMITS } from '@org/shared-types';
import { LeaderboardService } from './leaderboard.service';
import { InMemoryLeaderboardRepository, LEADERBOARD_REPOSITORY } from './leaderboard.repository';

describe('LeaderboardService', () => {
  let service: LeaderboardService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [
        LeaderboardService,
        { provide: LEADERBOARD_REPOSITORY, useClass: InMemoryLeaderboardRepository },
      ],
    }).compile();
    service = moduleRef.get(LeaderboardService);
  });

  it('returns scores sorted high-to-low, capped at the top count', async () => {
    for (const score of [10, 50, 30, 5, 80, 20]) {
      await service.add({ playerName: `p${score}`, score });
    }
    const top = await service.getTop();
    expect(top).toHaveLength(SCORE_LIMITS.topCount);
    expect(top.map((e) => e.score)).toEqual([80, 50, 30, 20, 10]);
  });

  it('persists the submitted player and score', async () => {
    const entry = await service.add({ playerName: 'Ada', score: 42 });
    expect(entry).toMatchObject({ playerName: 'Ada', score: 42 });
    expect(entry.id).toBeDefined();
    expect(entry.createdAt).toBeDefined();
  });
});
