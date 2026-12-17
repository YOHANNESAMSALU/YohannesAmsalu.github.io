import { createHash } from "node:crypto";
export function studioWebOrigin(origin: string | null) {
  if (!origin) return false;
  const configured = process.env.WEB_STUDIO_ORIGIN;
  if (configured && origin === new URL(configured).origin) return true;
  if (process.env.NODE_ENV === "production") return false;
  return /^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/.test(origin);
}

export function isStudioRequest(request: Request) {
  if (request.headers.get("x-portfolio-client") !== "native") return false;
  const origin = request.headers.get("origin");
  return !origin || studioWebOrigin(origin);
}

export function sameOrigin(
  request: Request,
  audience: "admin" | "portfolio" = "admin",
) {
  // Flutter clients use bearer sessions. Cross-origin browser requests
  // require a CORS preflight from an allowed studio origin.
  if (isStudioRequest(request)) return true;
  const expected =
    audience === "admin"
      ? process.env.ADMIN_ORIGIN
      : process.env.PORTFOLIO_ORIGIN;
  if (!expected) throw new Error("Frontend origins must be configured.");
  return request.headers.get("origin") === new URL(expected).origin;
}
export async function readJson(request: Request, maxBytes = 300_000) {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new Error("Expected JSON.");
  if (Number(request.headers.get("content-length")) > maxBytes)
    throw new Error("Request too large.");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing request body.");
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new Error("Request too large.");
    }
    chunks.push(value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export function rateKey(request: Request, scope: string) {
  // server.ts sanitizes this header using the socket unless TRUST_PROXY is enabled.
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "shared";
  return createHash("sha256").update(`${scope}:${ip}`).digest("hex");
}
