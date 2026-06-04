/**
 * Runtime configuration derived from the environment.
 *
 * When `MONGODB_URI` is set the API persists to MongoDB; otherwise it falls
 * back to an in-memory store so the app runs with zero external dependencies.
 */
import { existsSync } from 'fs';
import { join } from 'path';

export const MONGODB_URI = (process.env.MONGODB_URI ?? '').trim();
export const USE_MONGO = MONGODB_URI.length > 0;
export const PORT = Number(process.env.PORT ?? 3000);

/**
 * Location of the built Angular app. When present, the API serves it from the
 * same origin so the whole game runs on a single port (no cross-origin/port
 * setup needed — ideal for a demo or a simple deployment).
 */
export const WEB_ROOT = join(process.cwd(), 'dist/apps/web/browser');
export const SERVE_WEB = existsSync(join(WEB_ROOT, 'index.html'));
