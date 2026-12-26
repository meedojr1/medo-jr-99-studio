import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_BLOB_BYTES = 5 * 1024 * 1024; // 5 MB via Vercel Blob
const MAX_INLINE_BYTES = 1024 * 1024; // 1 MB fallback stored as data URL

/**
 * Image upload for project thumbnails and screenshots.
 * - With BLOB_READ_WRITE_TOKEN: stores the file in Vercel Blob and returns its public URL.
 * - Without it: returns a base64 data URL (small files only). Nothing is written to disk,
 *   so this works on Vercel's ephemeral serverless filesystem.
 */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let file: File | null = null;
  try {
    const form = await request.formData();
    const value = form.get("file");
    if (value instanceof File) file = value;
  } catch {
    return Response.json({ error: "Invalid upload" }, { status: 400 });
  }

  if (!file) return Response.json({ error: "No file provided" }, { status: 400 });
  if (!file.type.startsWith("image/")) {
    return Response.json({ error: "Only image files are allowed" }, { status: 400 });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;

  if (token) {
    if (file.size > MAX_BLOB_BYTES) {
      return Response.json({ error: "Image must be 5 MB or smaller" }, { status: 413 });
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-80) || "image";
    try {
      const blob = await put(`projects/${Date.now()}-${safeName}`, file, {
        access: "public",
        token,
        addRandomSuffix: true,
        contentType: file.type,
      });
      return Response.json({ url: blob.url, storage: "blob" });
    } catch {
      return Response.json({ error: "Upload to Vercel Blob failed" }, { status: 502 });
    }
  }

  if (file.size > MAX_INLINE_BYTES) {
    return Response.json(
      {
        error:
          "Image is larger than 1 MB. Add BLOB_READ_WRITE_TOKEN for large uploads, or paste an image URL instead.",
      },
      { status: 413 },
    );
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  return Response.json({ url: `data:${file.type};base64,${base64}`, storage: "inline" });
}
