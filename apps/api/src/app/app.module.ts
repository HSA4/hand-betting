import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MONGODB_URI, USE_MONGO } from './config';
import { LeaderboardModule } from './leaderboard/leaderboard.module';

@Module({
  imports: [
    // Connect to Mongo only when configured; otherwise the leaderboard uses
    // its in-memory fallback and the app needs no external services.
    ...(USE_MONGO ? [MongooseModule.forRoot(MONGODB_URI)] : []),
    LeaderboardModule,
  ],
})
export class AppModule {}
