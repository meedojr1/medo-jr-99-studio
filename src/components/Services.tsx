import type { ComponentType } from "react";
import {
  LuAppWindow,
  LuMonitor,
  LuMousePointerClick,
  LuPenTool,
  LuServer,
  LuShoppingCart,
  LuSmartphone,
  LuArrowUpRight,
} from "react-icons/lu";
import { useApp } from "@/lib/store";
import type { TKey } from "@/lib/i18n";
import { Reveal, SectionHeader } from "./ui";

const SERVICES: { key: string; icon: ComponentType<{ className?: string }> }[] = [
  { key: "design", icon: LuPenTool },
  { key: "frontend", icon: LuMonitor },
  { key: "backend", icon: LuServer },
  { key: "responsive", icon: LuSmartphone },
  { key: "interactive", icon: LuMousePointerClick },
  { key: "ecommerce", icon: LuShoppingCart },
  { key: "custom", icon: LuAppWindow },
];

export default function Services() {
  const { t } = useApp();
  return (
    <section id="services" className="relative scroll-mt-24 px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={t("services.eyebrow")} title={t("services.title")} subtitle={t("services.subtitle")} />

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {SERVICES.map((s, i) => (
            <Reveal key={s.key} delay={(i % 4) * 90} className="h-full">
              <article className="glass lift group relative h-full overflow-hidden rounded-3xl p-7">
                <div className="absolute -end-16 -bottom-16 h-40 w-40 rounded-full bg-gold/0 blur-3xl transition-all duration-700 group-hover:bg-gold/20" />
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl gold-gradient text-black shadow-[0_10px_30px_-10px_var(--gold-glow)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <LuArrowUpRight className="h-5 w-5 text-ink-muted opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-hover:text-gold rtl:-scale-x-100" />
                </div>
                <h3 className="relative mt-6 font-display text-lg font-semibold">
                  {t(`services.${s.key}.title` as TKey)}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-ink-muted">
                  {t(`services.${s.key}.text` as TKey)}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
