import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { SETTING_KEYS } from "@/lib/constants";
import { getSiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  return Response.json({ settings: await getSiteSettings() });
}

/** Body: partial map of setting key -> value. Empty string hides the item on the public site. */
export async function PUT(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const entries = SETTING_KEYS.filter((key) => typeof body[key] === "string").map(
    (key) => [key, (body[key] as string).trim().slice(0, 300)] as const,
  );

  if (entries.length === 0) {
    return Response.json({ error: "No valid settings provided" }, { status: 400 });
  }

  try {
    await db.transaction(async (tx) => {
      for (const [key, value] of entries) {
        await tx
          .insert(siteSettings)
          .values({ key, value, updatedAt: new Date() })
          .onConflictDoUpdate({
            target: siteSettings.key,
            set: { value, updatedAt: new Date() },
          });
      }
    });
    return Response.json({ settings: await getSiteSettings() });
  } catch {
    return Response.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
