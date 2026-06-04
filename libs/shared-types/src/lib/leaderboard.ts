/**
 * API contract shared by the Angular client and the NestJS API.
 *
 * Keeping these types in one library means the front-end HTTP client and the
 * back-end controller/DTOs reference the same shape — the contract cannot
 * silently drift between the two sides of the wire.
 */

/** Payload sent by the client to record a finished game. */
export interface CreateScore {
  playerName: string;
  score: number;
}

/** A leaderboard entry as returned by the API. */
export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  /** ISO-8601 timestamp set by the server. */
  createdAt: string;
}

/** Validation bounds shared across client + server. */
export const SCORE_LIMITS = {
  nameMinLength: 1,
  nameMaxLength: 20,
  /** Max entries returned by the leaderboard endpoint. */
  topCount: 5,
} as const;
