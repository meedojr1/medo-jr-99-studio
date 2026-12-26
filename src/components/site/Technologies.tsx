"use client";

import { MonitorSmartphone, Webhook, type LucideIcon } from "lucide-react";
import type { IconType } from "react-icons";
import {
  SiCss,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiNodedotjs,
  SiPython,
} from "react-icons/si";
import { useApp } from "@/components/providers/AppProviders";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import type { TKey } from "@/lib/i18n";

type TechItem = {
  key: TKey;
  color: string;
  brand?: IconType;
  generic?: LucideIcon;
};

const TECHNOLOGIES: TechItem[] = [
  { key: "tech_html5", color: "#E34F26", brand: SiHtml5 },
  { key: "tech_css3", color: "#1572B6", brand: SiCss },
  { key: "tech_js", color: "#F7DF1E", brand: SiJavascript },
  { key: "tech_node", color: "#539E43", brand: SiNodedotjs },
  { key: "tech_python", color: "#3776AB", brand: SiPython },
  { key: "tech_mongo", color: "#47A248", brand: SiMongodb },
  { key: "tech_github", color: "currentColor", brand: SiGithub },
  { key: "tech_apis", color: "#D4AF37", generic: Webhook },
  { key: "tech_responsive", color: "#D4AF37", generic: MonitorSmartphone },
];

export function Technologies() {
  const { t } = useApp();

  return (
    <section id="technologies" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t("tech_eyebrow")} title={t("tech_title")} description={t("tech_desc")} />

        <div className="mt-16 grid grid-cols-3 gap-4 sm:grid-cols-4 sm:gap-6 lg:grid-cols-5">
          {TECHNOLOGIES.map((tech, index) => {
            const Brand = tech.brand;
            const Generic = tech.generic;
            return (
              <Reveal key={tech.key} delay={index * 60} className="h-full">
                <div
                  className="glass hover-lift group relative flex h-full aspect-square flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl p-4 text-center"
                  style={{ ["--tech-color" as string]: tech.color }}
                >
                  <div
                    className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background: `radial-gradient(circle at 50% 35%, color-mix(in srgb, ${tech.color} 25%, transparent), transparent 70%)`,
                    }}
                  />
                  <div className="relative transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110">
                    {Brand ? (
                      <Brand
                        className="h-10 w-10 sm:h-12 sm:w-12"
                        style={{ color: tech.color === "currentColor" ? undefined : tech.color }}
                        aria-hidden="true"
                      />
                    ) : Generic ? (
                      <Generic className="h-10 w-10 text-gold sm:h-12 sm:w-12" aria-hidden="true" />
                    ) : null}
                  </div>
                  <span className="relative text-xs font-semibold sm:text-sm">{t(tech.key)}</span>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
