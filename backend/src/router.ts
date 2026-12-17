import { adminConfigured, isAuthenticated } from "./auth.js";
import { getPublicContent, getInquiries } from "./content.js";
import * as login from "./routes/login.js";
import * as logout from "./routes/logout.js";
import * as content from "./routes/content.js";
import * as messages from "./routes/messages.js";
import * as message from "./routes/message.js";
import * as upload from "./routes/upload.js";
import * as push from "./routes/push.js";
export async function route(request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  const method = request.method;
  if (pathname === "/health" && method === "GET")
    return Response.json({ ok: true });
  if (pathname === "/api/portfolio" && method === "GET")
    return Response.json(await getPublicContent());
  if (pathname === "/api/auth/status" && method === "GET")
    return Response.json({
      configured: await adminConfigured(),
      authenticated: await isAuthenticated(request),
    });
  if (pathname === "/api/auth/login" && method === "POST")
    return login.POST(request);
  if (pathname === "/api/auth/logout" && method === "POST")
    return logout.POST(request);
  if (pathname === "/api/uploads/image" && method === "POST")
    return upload.POST(request);
  if (pathname === "/api/content" && method === "GET")
    return content.GET(request);
  if (pathname === "/api/content" && method === "PUT")
    return content.PUT(request);
  if (pathname === "/api/push/config" && method === "GET") return push.GET(request);
  if (pathname === "/api/push/subscribe" && method === "POST") return push.POST(request);
  if (pathname === "/api/push/unsubscribe" && method === "POST") return push.POST(request, true);
  if (pathname === "/api/messages" && method === "POST")
    return messages.POST(request);
  if (pathname === "/api/messages" && method === "GET") {
    if (!(await isAuthenticated(request)))
      return Response.json({ error: "Unauthorized." }, { status: 401 });
    return Response.json(await getInquiries());
  }
  const match = pathname.match(/^\/api\/messages\/([a-f0-9-]{36})$/);
  if (match && method === "PATCH")
    return message.PATCH(request, {
      params: Promise.resolve({ id: match[1] }),
    });
  return Response.json({ error: "Endpoint not found." }, { status: 404 });
}

