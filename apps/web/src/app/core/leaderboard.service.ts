import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CreateScore, LeaderboardEntry } from '@org/shared-types';
import { resolveApiBase } from './api.config';

/**
 * Thin HTTP client for the leaderboard REST API. The base URL is resolved at
 * runtime (same-origin in prod, the API's own port in dev — CORS is enabled).
 */
@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private readonly http = inject(HttpClient);
  private readonly base = `${resolveApiBase()}/leaderboard`;

  getTop(): Observable<LeaderboardEntry[]> {
    return this.http.get<LeaderboardEntry[]>(this.base);
  }

  submit(score: CreateScore): Observable<LeaderboardEntry> {
    return this.http.post<LeaderboardEntry>(this.base, score);
  }
}
