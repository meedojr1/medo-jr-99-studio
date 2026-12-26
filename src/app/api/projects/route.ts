import { getPublicProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const projects = await getPublicProjects();
    return Response.json({ projects });
  } catch {
    return Response.json({ error: "Failed to load projects" }, { status: 500 });
  }
}
