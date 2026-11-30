import { adalahCookieSesi } from "@/lib/sesi";

/**
 * P-142-1 (Bob 13:37Z; Sharon's conditions 13:38Z): ONE ORIGIN CHECK FOR EVERY STATE-CHANGING /api REQUEST THAT CARRIES
 * A SESSION. A route handler gets no origin check from Next (a server action does), and SameSite=Lax alone is the only
 * thing that stood between another site and nine routes that change state. src/proxy.ts asks perluPeriksaAsal first,
 * before anything else, and refuses 403 (no-store) when the request is not asalSendiri.
 *
 *  - only a request that can act as someone: one carrying an Auth session cookie (sb-*-auth-token, whole or a chunk)
 *    or one of PINTAR's own (pintar_* / pintar-*). A request with no credentials passes to its own answer, so the
 *    production deploy's anonymous smoke and any curl caller are unchanged (the proxy answers them 401);
 *  - only a state-changing method: GET, HEAD and OPTIONS are never checked;
 *  - the one exception is /api/dev/* (404 outside development). Any other needs Sharon's agreement.
 *
 * Routes may keep their own check (the sign-in and activation doors, whose callers carry no session yet), but the
 * proxy's is the authority for a signed-in caller.
 */
const METODE_AMAN = new Set(["GET", "HEAD", "OPTIONS"]);

export function membawaSesi(namaCookie: readonly string[]): boolean {
  return namaCookie.some((n) => adalahCookieSesi(n) || /^pintar[_-]/.test(n));
}

export function perluPeriksaAsal(metode: string, jalur: string, namaCookie: readonly string[]): boolean {
  if (METODE_AMAN.has(metode.toUpperCase())) return false;
  if (!jalur.startsWith("/api/")) return false;
  if (jalur === "/api/dev" || jalur.startsWith("/api/dev/")) return false;
  return membawaSesi(namaCookie);
}

/**
 * Same origin, by the two signals a browser sets and a page cannot choose. A
 * route handler, unlike the server action it replaces, gets no origin check
 * from Next, so this is it:
 *  - `Sec-Fetch-Site`, when sent, must be `same-origin` (a cross-site or
 *    same-site POST, or one the person did not start from a page, is refused);
 *  - `Origin`, when sent, must be PINTAR's configured origin or the origin the
 *    request was addressed to (the rule Next applies to server actions);
 *  - with neither, the request is refused: every browser sends at least one.
 */
export function asalSendiri(headers: Headers, asalAplikasi: string | null): boolean {
  const situs = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (situs && situs !== "same-origin") return false;
  const origin = headers.get("origin");
  if (!origin) return situs === "same-origin";
  if (origin === "null") return false;
  const izin = new Set<string>();
  if (asalAplikasi) {
    try { izin.add(new URL(asalAplikasi).origin); } catch { /* not configured */ }
  }
  const host = (headers.get("x-forwarded-host") ?? headers.get("host"))?.split(",")[0]?.trim();
  if (host) {
    const proto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    for (const p of proto ? [proto] : ["https", "http"]) izin.add(`${p}://${host}`);
  }
  return izin.has(origin);
}
