import { isAuthenticated } from "../auth.js";
import { readJson, sameOrigin } from "../http.js";

const MAX_BYTES = 5 * 1024 * 1024;
const mimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return Response.json(
      { error: "Request origin not allowed." },
      { status: 403 },
    );
  if (!(await isAuthenticated(request)))
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  const {
    CLOUDINARY_CLOUD_NAME: cloud,
    CLOUDINARY_API_KEY: key,
    CLOUDINARY_API_SECRET: secret,
  } = process.env;
  if (!cloud || !key || !secret)
    return Response.json(
      { error: "Cloudinary is not configured." },
      { status: 503 },
    );
  try {
    const body = await readJson(request, 7_200_000);
    if (
      typeof body.data !== "string" ||
      typeof body.mimeType !== "string" ||
      !mimeTypes.has(body.mimeType)
    )
      return Response.json(
        { error: "Choose a JPEG, PNG, WebP, or GIF image." },
        { status: 400 },
      );
    const bytes = Buffer.from(body.data, "base64");
    if (
      !bytes.length ||
      bytes.length > MAX_BYTES ||
      bytes.toString("base64") !== body.data
    )
      return Response.json(
        { error: "Image must be 5 MB or smaller." },
        { status: 400 },
      );
    const form = new FormData();
    form.set(
      "file",
      new Blob([bytes], { type: body.mimeType }),
      "project-image",
    );
    form.set("folder", "portfolio/projects");
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
        },
        body: form,
        signal: AbortSignal.timeout(30_000),
      },
    );
    if (!response.ok)
      return Response.json(
        { error: "Image upload failed. Check the Cloudinary settings." },
        { status: 502 },
      );
    const result = await response.json();
    if (
      typeof result.secure_url !== "string" ||
      !result.secure_url.startsWith("https://res.cloudinary.com/")
    )
      return Response.json(
        { error: "Cloudinary returned an invalid image URL." },
        { status: 502 },
      );
    return Response.json({ url: result.secure_url });
  } catch {
    return Response.json(
      { error: "Unable to upload this image." },
      { status: 400 },
    );
  }
}
