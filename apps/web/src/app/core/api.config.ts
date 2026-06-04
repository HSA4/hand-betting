/**
 * Resolves the REST API base URL at runtime.
 *
 * Same-origin in production (the built app is served behind the API/gateway),
 * but when running on the Angular dev server (port 4200) the API lives on its
 * own port — so we target it directly. The API enables CORS for this. Doing
 * this at runtime keeps it independent of build-time environment swapping.
 */
export function resolveApiBase(): string {
  if (typeof window === 'undefined') return '/api';
  const { port, hostname, origin } = window.location;
  if (port === '4200') {
    return `http://${hostname}:3000/api`;
  }
  return `${origin}/api`;
}
