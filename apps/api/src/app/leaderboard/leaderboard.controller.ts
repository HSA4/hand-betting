import { Body, Controller, Get, Post } from '@nestjs/common';
import { LeaderboardEntry } from '@org/shared-types';
import { CreateScoreDto } from './dto/create-score.dto';
import { LeaderboardService } from './leaderboard.service';

/**
 * REST endpoints for the leaderboard.
 *   GET  /api/leaderboard  → top scores
 *   POST /api/leaderboard  → record a finished game
 */
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboard: LeaderboardService) {}

  @Get()
  getTop(): Promise<LeaderboardEntry[]> {
    return this.leaderboard.getTop();
  }

  @Post()
  add(@Body() dto: CreateScoreDto): Promise<LeaderboardEntry> {
    return this.leaderboard.add(dto);
  }
}
