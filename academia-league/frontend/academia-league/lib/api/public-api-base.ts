/**
 * Origin used for browser `fetch` calls to the Express API.
 * Empty string = same origin; Next.js rewrites `/api/v1/*` to the backend (see `next.config.ts`).
 * Set `NEXT_PUBLIC_API_BASE_URL` only if you are not using that proxy (e.g. split deployment).
 */
export function getPublicApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (typeof raw === "string" && raw.trim() !== "") {
    return raw.replace(/\/$/, "");
  }
  return "";
}
