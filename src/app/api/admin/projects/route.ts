import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects, toProject } from "@/lib/data";
import { parseProjectInput, ValidationError } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  try {
    const list = await getAdminProjects();
    return Response.json({ projects: list });
  } catch {
    return Response.json({ error: "Failed to load projects" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const values = parseProjectInput(await request.json(), false);
    if (values.name === undefined) throw new ValidationError("Project name is required");

    const [row] = await db
      .insert(projects)
      .values({ ...values, name: values.name, updatedAt: new Date() })
      .returning();

    return Response.json({ project: toProject(row) }, { status: 201 });
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return Response.json({ error: "Failed to create project" }, { status: 500 });
  }
}
