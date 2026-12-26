import { FaGithub, FaWhatsapp, FaLinkedinIn, FaXTwitter, FaInstagram } from "react-icons/fa6";
import { LuLock, LuMail } from "react-icons/lu";
import { navigate, scrollToId, useApp, useData } from "@/lib/store";
import type { TKey } from "@/lib/i18n";
import { Logo } from "./Navbar";

const NAV: { id: string; key: TKey }[] = [
  { id: "projects", key: "nav.projects" },
  { id: "featured", key: "nav.featured" },
  { id: "about", key: "nav.about" },
  { id: "services", key: "nav.services" },
  { id: "technologies", key: "nav.tech" },
  { id: "contact", key: "nav.contact" },
];

export default function Footer() {
  const { t } = useApp();
  const { settings } = useData();
  const phone = settings.whatsapp.replace(/[^\d]/g, "");

  const socials = [
    settings.github && { href: settings.github, label: "GitHub", icon: FaGithub },
    phone && { href: `https://wa.me/${phone}`, label: "WhatsApp", icon: FaWhatsapp },
    settings.email && { href: `mailto:${settings.email}`, label: "Email", icon: LuMail },
    settings.linkedin && { href: settings.linkedin, label: "LinkedIn", icon: FaLinkedinIn },
    settings.x && { href: settings.x, label: "X", icon: FaXTwitter },
    settings.instagram && { href: settings.instagram, label: "Instagram", icon: FaInstagram },
  ].filter(Boolean) as { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];

  return (
    <footer className="relative mt-10 border-t border-line">
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-muted">{t("footer.tagline")}</p>
            <p className="mt-6 font-display text-sm uppercase tracking-[0.3em] text-gold-light">{t("hero.tagline")}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-ink">{t("footer.nav")}</h4>
            <ul className="mt-5 space-y-3">
              {NAV.map((l) => (
                <li key={l.id}>
                  <button
                    onClick={() => scrollToId(l.id)}
                    className="text-sm text-ink-muted transition-colors duration-300 hover:text-gold-light"
                  >
                    {t(l.key)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.25em] text-ink">{t("footer.follow")}</h4>
            <div className="mt-5 flex flex-wrap gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-glass text-ink-muted transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:text-gold hover:shadow-[0_0_24px_-4px_var(--gold-glow)]"
                >
                  <s.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 text-center md:flex-row md:text-start">
          <div className="space-y-1">
            <p className="text-xs text-ink-muted">{t("footer.rights")}</p>
            <p className="text-xs text-ink-muted/80">{t("footer.madeWith")}</p>
          </div>
          <button
            onClick={() => navigate("/admin")}
            className="group inline-flex items-center gap-1.5 text-[11px] text-ink-muted/50 transition-colors duration-300 hover:text-gold-light"
            aria-label={t("footer.admin")}
          >
            <LuLock className="h-3 w-3 opacity-60 transition-opacity group-hover:opacity-100" />
            <span>الإدارة / Admin</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
