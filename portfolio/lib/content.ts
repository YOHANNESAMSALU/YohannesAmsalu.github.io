import "server-only";
import { cache } from "react";
import { contentSchema } from "./schema";
export const getContent = cache(async () => {
  const base = process.env.BACKEND_URL;
  if (!base) throw new Error("BACKEND_URL is required.");
  const response = await fetch(`${base.replace(/\/$/, "")}/api/portfolio`, {
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("The portfolio API is unavailable.");
  return contentSchema.parse(await response.json());
});
