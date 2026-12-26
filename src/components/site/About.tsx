"use client";

import { Award, Feather, Gauge, Sparkles } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";

export function About() {
  const { t } = useApp();

  const values = [
    { icon: Sparkles, label: t("philosophy_creativity") },
    { icon: Feather, label: t("philosophy_simplicity") },
    { icon: Gauge, label: t("philosophy_performance") },
    { icon: Award, label: t("philosophy_quality") },
  ];

  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
        <div className="flex flex-col gap-8">
          <SectionHeading
            align="start"
            eyebrow={t("about_eyebrow")}
            title={t("about_title")}
          />
          <Reveal delay={100}>
            <p className="text-base leading-loose text-muted sm:text-lg">{t("about_body")}</p>
          </Reveal>

          <Reveal delay={200}>
            <div className="flex flex-wrap gap-3">
              <span className="glass rounded-full px-4 py-2 text-sm font-semibold">{t("about_role")}</span>
              <span className="glass rounded-full px-4 py-2 text-sm font-semibold text-gold">{t("about_exp")}</span>
              <span className="glass rounded-full px-4 py-2 text-sm font-semibold">{t("about_passion")}</span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={150}>
          <div className="glass gold-glow relative overflow-hidden rounded-[2rem] p-8 sm:p-10">
            <div className="absolute -start-16 -top-16 h-56 w-56 rounded-full bg-gold/20 blur-3xl" />
            <div className="relative flex flex-col gap-8">
              <div className="flex items-center gap-5">
                <div className="gold-btn flex h-20 w-20 items-center justify-center rounded-3xl text-2xl font-black">
                  M99
                </div>
                <div>
                  <p className="gold-text text-2xl font-extrabold tracking-tight">MEDO JR 99</p>
                  <p className="text-sm text-muted">{t("about_role")}</p>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-gold/50 via-line to-transparent" />

              <div>
                <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-gold">
                  {t("philosophy_title")}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {values.map(({ icon: Icon, label }, index) => (
                    <div
                      key={label}
                      className="hover-lift group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5"
                      style={{ transitionDelay: `${index * 40}ms` }}
                    >
                      <Icon className="h-6 w-6 text-gold transition-transform duration-500 group-hover:scale-110" />
                      <span className="font-bold">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
