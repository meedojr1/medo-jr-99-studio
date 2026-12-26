import { LuAward, LuCode, LuFeather, LuSparkles, LuZap, LuCheck } from "react-icons/lu";
import { useApp, useData } from "@/lib/store";
import { CountUp, Reveal, SectionHeader } from "./ui";

export default function About() {
  const { t } = useApp();
  const { settings } = useData();

  const principles = [
    { icon: LuSparkles, title: t("about.creativity"), text: t("about.creativityText") },
    { icon: LuFeather, title: t("about.simplicity"), text: t("about.simplicityText") },
    { icon: LuZap, title: t("about.performance"), text: t("about.performanceText") },
    { icon: LuAward, title: t("about.quality"), text: t("about.qualityText") },
  ];

  const focus = [t("about.passion"), t("about.focus"), t("about.personal")];

  return (
    <section id="about" className="relative scroll-mt-24 px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={t("about.eyebrow")} title={t("about.title")} />

        <div className="mt-16 grid items-stretch gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          {/* Identity card */}
          <Reveal className="h-full">
            <div className="glass lift relative flex h-full min-h-[360px] flex-col justify-between overflow-hidden rounded-[2rem] p-8 sm:p-10">
              <div className="absolute -end-20 -top-20 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
              <div className="absolute inset-0 grid-bg opacity-40" />
              <div className="relative">
                <span className="gold-text font-display text-7xl font-bold sm:text-8xl">MJ</span>
                <p className="mt-4 font-display text-xl font-semibold">{settings.ownerName}</p>
                <p className="mt-1 text-sm uppercase tracking-[0.25em] text-gold-light">{t("about.role")}</p>
              </div>
              <div className="relative mt-10 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-line bg-glass p-4">
                  <p className="font-display text-3xl font-bold text-ink">
                    <CountUp to={settings.yearsExperience} decimals={1} suffix="+" />
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">{t("about.exp")}</p>
                </div>
                <div className="rounded-2xl border border-line bg-glass p-4">
                  <LuCode className="h-7 w-7 text-gold" />
                  <p className="mt-2 text-xs text-ink-muted">{t("about.focus")}</p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Story */}
          <Reveal delay={150} className="h-full">
            <div className="flex h-full flex-col justify-center gap-6">
              <p className="text-lg leading-relaxed text-ink sm:text-xl">{t("about.p1")}</p>
              <p className="leading-relaxed text-ink-muted">{t("about.p2")}</p>
              <ul className="grid gap-3 sm:grid-cols-1">
                {focus.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-ink">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full gold-gradient text-black">
                      <LuCheck className="h-3.5 w-3.5" />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Philosophy */}
        <div className="mt-24">
          <Reveal>
            <h3 className="text-center font-display text-2xl font-semibold sm:text-3xl">
              <span className="text-ink">{t("about.philosophy")}</span>
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-center text-ink-muted">{t("about.philosophyTitle")}</p>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {principles.map((p, i) => (
              <Reveal key={p.title} delay={i * 100} className="h-full">
                <div className="glass lift group h-full rounded-3xl p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line-strong bg-gold/10 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                    <p.icon className="h-5 w-5 text-gold" />
                  </div>
                  <h4 className="mt-6 font-display text-lg font-semibold">{p.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
