import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ScoreDocument = HydratedDocument<Score>;

/**
 * A persisted leaderboard entry. `timestamps` adds `createdAt`/`updatedAt`;
 * the toJSON transform exposes a clean `id` (string) and drops Mongo internals
 * so the document matches the shared `LeaderboardEntry` contract.
 */
@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret['id'] = String(ret['_id']);
      delete ret['_id'];
      delete ret['updatedAt'];
      return ret;
    },
  },
})
export class Score {
  @Prop({ required: true, trim: true, maxlength: 20 })
  playerName!: string;

  @Prop({ required: true, min: 0 })
  score!: number;
}

export const ScoreSchema = SchemaFactory.createForClass(Score);

// Index by descending score so the top-N query is index-backed.
ScoreSchema.index({ score: -1, createdAt: 1 });
