"use client";

import { ArrowUpRight, Mail } from "lucide-react";
import type { IconType } from "react-icons";
import { FaLinkedinIn } from "react-icons/fa";
import { SiGithub, SiInstagram, SiWhatsapp, SiX } from "react-icons/si";
import { useApp } from "@/components/providers/AppProviders";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import type { SiteSettings } from "@/lib/types";
import type { TKey } from "@/lib/i18n";

type ContactChannel = {
  key: keyof SiteSettings;
  label: TKey;
  icon: IconType | typeof Mail;
  color: string;
  href: (value: string) => string;
  display: (value: string) => string;
};

const CHANNELS: ContactChannel[] = [
  {
    key: "email",
    label: "contact_email",
    icon: Mail,
    color: "#D4AF37",
    href: (v) => `mailto:${v}`,
    display: (v) => v,
  },
  {
    key: "github",
    label: "contact_github",
    icon: SiGithub,
    color: "currentColor",
    href: (v) => v,
    display: (v) => v.replace(/^https?:\/\//, ""),
  },
  {
    key: "whatsapp",
    label: "contact_whatsapp",
    icon: SiWhatsapp,
    color: "#25D366",
    href: (v) => v,
    display: (v) => v.replace(/^https?:\/\//, ""),
  },
  {
    key: "linkedin",
    label: "contact_linkedin",
    icon: FaLinkedinIn,
    color: "#0A66C2",
    href: (v) => v,
    display: (v) => v.replace(/^https?:\/\//, ""),
  },
  {
    key: "instagram",
    label: "contact_instagram",
    icon: SiInstagram,
    color: "#E4405F",
    href: (v) => v,
    display: (v) => v.replace(/^https?:\/\//, ""),
  },
  {
    key: "x",
    label: "contact_x",
    icon: SiX,
    color: "currentColor",
    href: (v) => v,
    display: (v) => v.replace(/^https?:\/\//, ""),
  },
];

export function Contact({ settings }: { settings: SiteSettings }) {
  const { t } = useApp();

  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t("contact_eyebrow")} title={t("contact_title")} description={t("contact_desc")} />

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <div className="glass gold-glow relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[2rem] p-8 sm:p-10">
              <div className="absolute -end-20 -bottom-20 h-64 w-64 rounded-full bg-gold/20 blur-3xl" />
              <div className="relative flex flex-col gap-4">
                <span className="gold-text text-4xl font-black tracking-tight sm:text-5xl">MEDO JR 99</span>
                <span className="text-sm font-medium uppercase tracking-[0.3em] text-muted">
                  Imagine. Create. Develop.
                </span>
              </div>
              <a
                href={settings.email ? `mailto:${settings.email}` : undefined}
                className="gold-btn relative inline-flex w-fit items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold"
              >
                <Mail className="h-4 w-4" />
                {settings.email || t("contact_not_set")}
              </a>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {CHANNELS.map((channel, index) => {
              const value = settings[channel.key]?.trim() ?? "";
              const Icon = channel.icon;
              const isConfigured = value.length > 0;
              const content = (
                <>
                  <div className="flex items-center justify-between">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-line bg-surface transition-transform duration-500 group-hover:scale-110"
                      style={{ color: channel.color === "currentColor" ? undefined : channel.color }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    {isConfigured ? (
                      <ArrowUpRight className="h-5 w-5 text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold rtl:-scale-x-100" />
                    ) : null}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-bold">{t(channel.label)}</span>
                    <span className="truncate text-xs text-muted">
                      {isConfigured ? channel.display(value) : t("contact_not_set")}
                    </span>
                  </div>
                </>
              );

              return (
                <Reveal key={channel.key} delay={index * 70}>
                  {isConfigured ? (
                    <a
                      href={channel.href(value)}
                      target={channel.key === "email" ? undefined : "_blank"}
                      rel={channel.key === "email" ? undefined : "noopener noreferrer"}
                      className="glass hover-lift group flex h-full flex-col justify-between gap-6 rounded-3xl p-6"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="glass flex h-full flex-col justify-between gap-6 rounded-3xl p-6 opacity-60">
                      {content}
                    </div>
                  )}
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
