import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { isAdminRequest } from "@/lib/auth";
import { getAdminProjects, getSiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!(await isAdminRequest())) {
    return <AdminLogin />;
  }

  const [projects, settings] = await Promise.all([getAdminProjects(), getSiteSettings()]);
  return <AdminDashboard initialProjects={projects} initialSettings={settings} />;
}
