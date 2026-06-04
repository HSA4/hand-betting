import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { USE_MONGO } from '../config';
import { LeaderboardController } from './leaderboard.controller';
import { LeaderboardService } from './leaderboard.service';
import {
  InMemoryLeaderboardRepository,
  LEADERBOARD_REPOSITORY,
  MongoLeaderboardRepository,
} from './leaderboard.repository';
import { Score, ScoreSchema } from './schemas/score.schema';

/**
 * Wires the leaderboard feature. The repository binding is chosen at startup:
 * Mongo when a database is configured, in-memory otherwise. Only the binding
 * changes — the controller and service are persistence-agnostic.
 */
@Module({
  imports: USE_MONGO ? [MongooseModule.forFeature([{ name: Score.name, schema: ScoreSchema }])] : [],
  controllers: [LeaderboardController],
  providers: [
    LeaderboardService,
    {
      provide: LEADERBOARD_REPOSITORY,
      useClass: USE_MONGO ? MongoLeaderboardRepository : InMemoryLeaderboardRepository,
    },
  ],
})
export class LeaderboardModule {}
