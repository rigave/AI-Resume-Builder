/**
 * CORS helpers for the production client.
 *
 * `CLIENT_URL` may list several origins separated by commas and may use `*`
 * for a single URL segment, which is handy for Vercel preview deployments:
 *
 *   CLIENT_URL=https://mg-resume.vercel.app,https://*.vercel.app
 *
 * Requests without an Origin header (health checks, Razorpay webhooks, curl)
 * are not browsers, so they are allowed through without CORS headers.
 */

function normalizeOrigin(origin: string) {
  return origin.trim().replace(/\/+$/, "");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseAllowedOrigins(clientUrl: string): string[] {
  return clientUrl
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);
}

export function isAllowedOrigin(origin: string, allowedOrigins: string[]): boolean {
  const candidate = normalizeOrigin(origin);

  return allowedOrigins.some((pattern) => {
    if (pattern === "*") return true;
    if (!pattern.includes("*")) return pattern === candidate;

    // Escape the literal text, then let each `*` match one URL segment so
    // `https://*.vercel.app` cannot accidentally allow another domain.
    const expression = pattern
      .split("*")
      .map(escapeRegExp)
      .join("[^/]+");

    return new RegExp(`^${expression}$`).test(candidate);
  });
}

/**
 * Builds the `origin` callback used by the cors middleware. Disallowed origins
 * receive no CORS headers instead of a 500 so browser errors stay readable.
 */
export function createCorsOrigin(clientUrl: string) {
  const allowedOrigins = parseAllowedOrigins(clientUrl);

  return (
    origin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void,
  ) => {
    if (!origin) {
      callback(null, false);
      return;
    }

    callback(null, isAllowedOrigin(origin, allowedOrigins));
  };
}
