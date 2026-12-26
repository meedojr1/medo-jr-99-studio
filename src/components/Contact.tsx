import type { ComponentType } from "react";
import { FaGithub, FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { LuMail, LuArrowUpRight, LuGlobe } from "react-icons/lu";
import { useApp, useData } from "@/lib/store";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import type { Settings } from "@/lib/types";
import { cn } from "@/utils/cn";
import { btnBase, Reveal, SectionHeader } from "./ui";

interface ContactItem {
  key: string;
  label: string;
  value: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  placeholder: boolean;
  external: boolean;
}

function digitsOnly(phone: string) {
  return phone.replace(/[^\d]/g, "");
}

export default function Contact() {
  const { t } = useApp();
  const { settings } = useData();

  const isPlaceholder = (key: keyof Settings) =>
    String(settings[key] ?? "") === String(DEFAULT_SETTINGS[key] ?? "") && String(settings[key] ?? "") !== "";

  const items: ContactItem[] = [];
  if (settings.email) {
    items.push({
      key: "email",
      label: t("contact.email"),
      value: settings.email,
      href: `mailto:${settings.email}`,
      icon: LuMail,
      placeholder: isPlaceholder("email"),
      external: false,
    });
  }
  const phone = digitsOnly(settings.whatsapp);
  if (phone) {
    items.push({
      key: "whatsapp",
      label: t("contact.whatsapp"),
      value: settings.whatsapp,
      href: `https://wa.me/${phone}`,
      icon: FaWhatsapp,
      placeholder: isPlaceholder("whatsapp"),
      external: true,
    });
  }
  if (settings.github) {
    items.push({
      key: "github",
      label: t("contact.github"),
      value: settings.github.replace(/^https?:\/\//, "").replace(/\/$/, ""),
      href: settings.github,
      icon: FaGithub,
      placeholder: false,
      external: true,
    });
  }

  const socials: { key: keyof Settings; icon: ComponentType<{ className?: string }>; label: string }[] = [
    { key: "linkedin", icon: FaLinkedinIn, label: t("contact.linkedin") },
    { key: "x", icon: FaXTwitter, label: t("contact.x") },
    { key: "instagram", icon: FaInstagram, label: t("contact.instagram") },
  ];
  const activeSocials = socials.filter((s) => typeof settings[s.key] === "string" && settings[s.key]);

  return (
    <section id="contact" className="relative scroll-mt-24 px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={t("contact.eyebrow")} title={t("contact.title")} subtitle={t("contact.subtitle")} />

        <div className="mt-16 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Contact info */}
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((item, i) => (
              <Reveal key={item.key} delay={i * 90} className="h-full">
                <a
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noopener noreferrer" : undefined}
                  className="glass lift group flex h-full flex-col gap-5 rounded-3xl p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line-strong bg-gold/10 text-gold transition-transform duration-500 group-hover:scale-110">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <LuArrowUpRight className="h-5 w-5 text-ink-muted transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold rtl:-scale-x-100" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">{item.label}</p>
                    <p className="mt-1 break-all font-medium text-ink" dir="ltr">
                      {item.value}
                    </p>
                    {item.placeholder && (
                      <span className="mt-2 inline-block rounded-full border border-dashed border-gold/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold-light">
                        {t("common.placeholder")}
                      </span>
                    )}
                  </div>
                </a>
              </Reveal>
            ))}

            {items.length === 0 && (
              <Reveal className="sm:col-span-2">
                <div className="glass rounded-3xl p-6 text-ink-muted">{t("contact.notSet")}</div>
              </Reveal>
            )}

            {activeSocials.length > 0 && (
              <Reveal className="sm:col-span-2">
                <div className="glass rounded-3xl p-6">
                  <p className="mb-4 text-xs uppercase tracking-[0.2em] text-ink-muted">{t("contact.social")}</p>
                  <div className="flex flex-wrap gap-3">
                    {activeSocials.map((s) => (
                      <a
                        key={s.key}
                        href={String(settings[s.key])}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-glass text-ink-muted transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:text-gold hover:shadow-[0_0_24px_-4px_var(--gold-glow)]"
                      >
                        <s.icon className="h-4 w-4" />
                      </a>
                    ))}
                  </div>
                </div>
              </Reveal>
            )}
          </div>

          {/* CTA */}
          <Reveal delay={150} className="h-full">
            <div className="glass-strong relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[2rem] p-8 sm:p-10">
              <div className="absolute -start-16 -top-16 h-56 w-56 rounded-full bg-gold/20 blur-3xl" />
              <div className="relative">
                <LuGlobe className="h-10 w-10 text-gold" />
                <h3 className="mt-6 font-display text-2xl font-semibold sm:text-3xl">
                  <span className="gold-text">MEDO JR 99</span>
                </h3>
                <p className="mt-3 leading-relaxed text-ink-muted">{t("footer.tagline")}</p>
                <p className="mt-4 font-display text-sm uppercase tracking-[0.3em] text-gold-light">{t("hero.tagline")}</p>
              </div>
              <div className="relative flex flex-col gap-3">
                {settings.email && (
                  <a href={`mailto:${settings.email}`} className={cn(btnBase, "btn-gold py-3.5")}>
                    <LuMail className="h-4 w-4" />
                    {t("contact.sendEmail")}
                  </a>
                )}
                {phone && (
                  <a
                    href={`https://wa.me/${phone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(btnBase, "btn-ghost py-3.5")}
                  >
                    <FaWhatsapp className="h-4 w-4" />
                    {t("contact.chat")}
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
