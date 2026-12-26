import type { ComponentType, CSSProperties } from "react";
import { SiCss, SiGithub, SiHtml5, SiJavascript, SiMongodb, SiNodedotjs, SiPython } from "react-icons/si";
import { LuPlug, LuSmartphone } from "react-icons/lu";
import { useApp } from "@/lib/store";
import { Reveal, SectionHeader } from "./ui";

interface Tech {
  name: string;
  icon: ComponentType<{ className?: string; style?: CSSProperties }>;
  color: string;
}

const TECHS: Tech[] = [
  { name: "HTML5", icon: SiHtml5, color: "#E34F26" },
  { name: "CSS3", icon: SiCss, color: "#1572B6" },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Python", icon: SiPython, color: "#3B82C4" },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
  { name: "GitHub", icon: SiGithub, color: "#e5e7eb" },
  { name: "APIs", icon: LuPlug, color: "#d4af37" },
  { name: "Responsive Design", icon: LuSmartphone, color: "#d4af37" },
];

export default function Technologies() {
  const { t } = useApp();
  return (
    <section id="technologies" className="relative scroll-mt-24 px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={t("tech.eyebrow")} title={t("tech.title")} subtitle={t("tech.subtitle")} />

        <div className="mt-16 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
          {TECHS.map((tech, i) => (
            <Reveal key={tech.name} delay={(i % 5) * 80} className="h-full">
              <div
                className="glass group relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl p-6 text-center transition-all duration-700 hover:-translate-y-2 sm:p-8"
                style={{ ["--tech" as string]: tech.color }}
              >
                <div
                  aria-hidden
                  className="absolute inset-x-6 -bottom-px h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-[var(--tech)] to-transparent transition-transform duration-700 group-hover:scale-x-100"
                />
                <div
                  aria-hidden
                  className="absolute -top-12 left-1/2 h-24 w-24 -translate-x-1/2 rounded-full opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-60"
                  style={{ background: tech.color }}
                />
                <tech.icon
                  className="relative h-10 w-10 transition-all duration-700 group-hover:scale-110 sm:h-12 sm:w-12"
                  style={{ color: tech.color }}
                />
                <span className="relative text-sm font-semibold text-ink-muted transition-colors duration-500 group-hover:text-ink">
                  {tech.name}
                </span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
