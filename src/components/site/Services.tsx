"use client";

import {
  AppWindow,
  Monitor,
  Palette,
  Server,
  ShoppingBag,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import type { TKey } from "@/lib/i18n";

const SERVICES: { icon: LucideIcon; title: TKey; desc: TKey }[] = [
  { icon: Palette, title: "svc_design_t", desc: "svc_design_d" },
  { icon: Monitor, title: "svc_frontend_t", desc: "svc_frontend_d" },
  { icon: Server, title: "svc_backend_t", desc: "svc_backend_d" },
  { icon: Smartphone, title: "svc_responsive_t", desc: "svc_responsive_d" },
  { icon: Sparkles, title: "svc_interactive_t", desc: "svc_interactive_d" },
  { icon: ShoppingBag, title: "svc_ecommerce_t", desc: "svc_ecommerce_d" },
  { icon: AppWindow, title: "svc_custom_t", desc: "svc_custom_d" },
];

export function Services() {
  const { t } = useApp();

  return (
    <section id="services" className="relative py-24 sm:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t("services_eyebrow")} title={t("services_title")} description={t("services_desc")} />

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ icon: Icon, title, desc }, index) => (
            <Reveal key={title} delay={(index % 3) * 100} className={index === SERVICES.length - 1 ? "sm:col-span-2 lg:col-span-3" : ""}>
              <div className="glass hover-lift group relative h-full overflow-hidden rounded-3xl p-7 sm:p-8">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10 text-gold ring-1 ring-gold/30 transition-all duration-500 group-hover:bg-gold group-hover:text-black group-hover:shadow-[0_0_30px_-4px_rgba(212,175,55,0.8)]">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-3 text-xl font-bold tracking-tight">{t(title)}</h3>
                <p className="text-sm leading-relaxed text-muted sm:text-base">{t(desc)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
