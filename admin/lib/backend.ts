import "server-only";
import { cookies } from "next/headers";
import type { Inquiry, PortfolioContent } from "./schema";
export async function backendFetch(path: string) {
  const token = (await cookies()).get("portfolio_session")?.value;
  const headers: Record<string, string> = {};
  if (token && /^[a-f0-9]{64}$/.test(token))
    headers.cookie = `portfolio_session=${token}`;
  const base = process.env.BACKEND_URL;
  if (!base) throw new Error("BACKEND_URL is required.");
  return fetch(`${base.replace(/\/$/, "")}${path}`, {
    headers,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
}
export async function getAuthStatus(): Promise<{
  configured: boolean;
  authenticated: boolean;
}> {
  const response = await backendFetch("/api/auth/status");
  if (!response.ok) throw new Error("The backend is unavailable.");
  return response.json();
}
export async function getContentRecord(): Promise<{
  content: PortfolioContent;
  revision: number;
}> {
  const response = await backendFetch("/api/content");
  if (!response.ok) throw new Error("Unable to load the portfolio content.");
  return response.json();
}
export async function getInquiries(): Promise<Inquiry[]> {
  const response = await backendFetch("/api/messages");
  if (!response.ok) throw new Error("Unable to load messages.");
  return response.json();
}
