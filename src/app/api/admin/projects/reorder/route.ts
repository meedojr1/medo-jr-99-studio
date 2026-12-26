import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { ValidationError } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Body: { ids: number[] } – the full list of project ids in the desired display order. */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = (await request.json()) as { ids?: unknown };
    if (!Array.isArray(body.ids) || body.ids.some((id) => !Number.isInteger(id))) {
      throw new ValidationError("ids must be an array of project ids");
    }
    const ids = body.ids as number[];

    await db.transaction(async (tx) => {
      for (const [index, id] of ids.entries()) {
        await tx
          .update(projects)
          .set({ sortOrder: index * 10, updatedAt: new Date() })
          .where(eq(projects.id, id));
      }
    });

    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Failed to reorder projects" }, { status: 500 });
  }
}
