import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { toProject } from "@/lib/data";
import { parseId, parseProjectInput, ValidationError } from "@/lib/validation";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: RouteContext) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const id = parseId((await context.params).id);
    const values = parseProjectInput(await request.json(), true);
    if (Object.keys(values).length === 0) {
      throw new ValidationError("Nothing to update");
    }

    const [row] = await db
      .update(projects)
      .set({ ...values, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();

    if (!row) return Response.json({ error: "Project not found" }, { status: 404 });
    return Response.json({ project: toProject(row) });
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Failed to update project" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const id = parseId((await context.params).id);
    const [row] = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning({ id: projects.id });

    if (!row) return Response.json({ error: "Project not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Failed to delete project" }, { status: 500 });
  }
}
