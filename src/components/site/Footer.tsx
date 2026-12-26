"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import type { IconType } from "react-icons";
import { FaLinkedinIn } from "react-icons/fa";
import { SiGithub, SiInstagram, SiWhatsapp, SiX } from "react-icons/si";
import { useApp } from "@/components/providers/AppProviders";
import type { TKey } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/types";
import { Logo } from "./Navbar";

const FOOTER_LINKS: { href: string; key: TKey }[] = [
  { href: "#projects", key: "nav_projects" },
  { href: "#about", key: "nav_about" },
  { href: "#technologies", key: "nav_tech" },
  { href: "#services", key: "nav_services" },
  { href: "#contact", key: "nav_contact" },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const { t } = useApp();
  const year = 2026;

  const socials: { href: string; label: string; icon: IconType }[] = [
    { href: settings.github, label: "GitHub", icon: SiGithub },
    { href: settings.whatsapp, label: "WhatsApp", icon: SiWhatsapp },
    { href: settings.linkedin, label: "LinkedIn", icon: FaLinkedinIn },
    { href: settings.instagram, label: "Instagram", icon: SiInstagram },
    { href: settings.x, label: "X", icon: SiX },
  ].filter((item): item is { href: string; label: string; icon: IconType } => Boolean(item.href?.trim()));

  return (
    <footer className="relative mt-10 overflow-hidden border-t border-line">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="absolute -top-40 start-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl rtl:translate-x-1/2" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-3">
        <div className="flex flex-col gap-5">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted">{t("hero_intro")}</p>
        </div>

        <nav aria-label={t("footer_links")} className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{t("footer_links")}</h3>
          <ul className="grid grid-cols-2 gap-3">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-sm text-muted transition-colors hover:text-gold">
                  {t(link.key)}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{t("contact_social")}</h3>
          <div className="flex flex-wrap gap-3">
            {socials.map(({ href, label, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="ghost-btn flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:text-gold"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="relative border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-6 text-center text-xs text-muted sm:flex-row sm:px-8 sm:text-start">
          <p>
            {t("footer_rights")} {t("footer_made")}
          </p>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline">© {year}</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] text-muted/70 transition-colors hover:text-gold"
            >
              <Lock className="h-3 w-3" />
              {t("footer_admin")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
