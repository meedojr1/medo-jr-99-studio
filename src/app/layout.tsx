import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { AppProviders } from "@/components/providers/AppProviders";
import { LANG_COOKIE, THEME_COOKIE } from "@/lib/constants";
import type { Lang } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "MEDO JR 99 | Imagine. Create. Develop.",
    template: "%s | MEDO JR 99",
  },
  description:
    "MEDO JR 99 is a premium digital studio and web development brand crafting modern, interactive websites, online stores, and web applications.",
  applicationName: "MEDO JR 99",
  keywords: ["MEDO JR 99", "digital studio", "web development", "Next.js", "portfolio"],
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const lang: Lang = cookieStore.get(LANG_COOKIE)?.value === "ar" ? "ar" : "en";
  const theme = cookieStore.get(THEME_COOKIE)?.value === "light" ? "light" : "dark";

  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={theme === "dark" ? "dark" : ""}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">
        <AppProviders initialLang={lang} initialTheme={theme}>
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
