import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateScore, LeaderboardEntry } from '@org/shared-types';
import { Score } from './schemas/score.schema';

/** Injection token so the controller/service depend on the abstraction. */
export const LEADERBOARD_REPOSITORY = Symbol('LEADERBOARD_REPOSITORY');

/**
 * Storage-agnostic contract for the leaderboard. Swapping persistence
 * (Mongo ↔ in-memory ↔ a future service) means a new implementation, not a
 * change to the controller.
 */
export interface LeaderboardRepository {
  top(limit: number): Promise<LeaderboardEntry[]>;
  add(score: CreateScore): Promise<LeaderboardEntry>;
}

/** MongoDB-backed implementation (used when MONGODB_URI is configured). */
@Injectable()
export class MongoLeaderboardRepository implements LeaderboardRepository {
  constructor(@InjectModel(Score.name) private readonly model: Model<Score>) {}

  async top(limit: number): Promise<LeaderboardEntry[]> {
    const docs = await this.model.find().sort({ score: -1, createdAt: 1 }).limit(limit).exec();
    return docs.map((d) => d.toJSON() as unknown as LeaderboardEntry);
  }

  async add(score: CreateScore): Promise<LeaderboardEntry> {
    const created = await this.model.create(score);
    return created.toJSON() as unknown as LeaderboardEntry;
  }
}

/**
 * In-memory fallback used when no database is configured, so the API (and the
 * whole app) runs out-of-the-box for local development and the demo video.
 * Data is per-process and resets on restart.
 */
@Injectable()
export class InMemoryLeaderboardRepository implements LeaderboardRepository {
  private readonly entries: LeaderboardEntry[] = [];
  private seq = 0;

  async top(limit: number): Promise<LeaderboardEntry[]> {
    return [...this.entries]
      .sort((a, b) => b.score - a.score || a.createdAt.localeCompare(b.createdAt))
      .slice(0, limit);
  }

  async add(score: CreateScore): Promise<LeaderboardEntry> {
    const entry: LeaderboardEntry = {
      id: String(++this.seq),
      playerName: score.playerName,
      score: score.score,
      createdAt: new Date().toISOString(),
    };
    this.entries.push(entry);
    return entry;
  }
}
