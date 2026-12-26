import { About } from "@/components/site/About";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { Hero } from "@/components/site/Hero";
import { Navbar } from "@/components/site/Navbar";
import { ProjectsShowcase } from "@/components/site/ProjectsShowcase";
import { Services } from "@/components/site/Services";
import { StatsSection } from "@/components/site/StatsSection";
import { Technologies } from "@/components/site/Technologies";
import { computeStats, getPublicProjects, getSiteSettings } from "@/lib/data";

// Always render from the database so admin changes are visible immediately.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [projects, settings] = await Promise.all([getPublicProjects(), getSiteSettings()]);
  const stats = computeStats(projects, settings);

  return (
    <>
      <Navbar />
      <main className="overflow-hidden">
        <Hero />
        <StatsSection stats={stats} />
        <ProjectsShowcase projects={projects} />
        <About />
        <Technologies />
        <Services />
        <Contact settings={settings} />
      </main>
      <Footer settings={settings} />
    </>
  );
}
