import { proxy } from "@/lib/proxy";
export const runtime = "nodejs";
const routes: Record<string, string[]> = {
  "/api/auth/login": ["POST"],
  "/api/auth/logout": ["POST"],
  "/api/auth/status": ["GET"],
  "/api/content": ["GET", "PUT"],
  "/api/uploads/image": ["POST"],
  "/api/messages": ["GET"],
  "/api/push/config": ["GET"],
  "/api/push/subscribe": ["POST"],
  "/api/push/unsubscribe": ["POST"],
};
async function handle(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const path = `/api/${(await params).path.join("/")}`;
  const allowed = Boolean(
    routes[path]?.includes(request.method) ||
    (request.method === "PATCH" &&
      /^\/api\/messages\/[a-f0-9-]{36}$/.test(path)),
  );
  return proxy(request, path, allowed, true);
}
export { handle as GET, handle as POST, handle as PUT, handle as PATCH };

