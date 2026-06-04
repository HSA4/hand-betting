import { Type } from 'class-transformer';
import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { CreateScore, SCORE_LIMITS } from '@org/shared-types';

/**
 * Request body for recording a score. Implements the shared `CreateScore`
 * contract and adds runtime validation (applied by the global ValidationPipe).
 */
export class CreateScoreDto implements CreateScore {
  @IsString()
  @MinLength(SCORE_LIMITS.nameMinLength)
  @MaxLength(SCORE_LIMITS.nameMaxLength)
  playerName!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1_000_000)
  score!: number;
}
