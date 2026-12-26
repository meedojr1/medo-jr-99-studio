import { useEffect, useState } from "react";
import { AppProvider, DataProvider, useApp, usePathname } from "@/lib/store";
import { api, detectMode } from "@/lib/api";
import Background from "@/components/Background";
import { Spinner } from "@/components/ui";
import HomePage from "@/pages/HomePage";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";

type GateState = "checking" | "out" | "in";

/** Guards /admin: the dashboard is only rendered after the session is verified. */
function AdminGate() {
  const { t } = useApp();
  const [state, setState] = useState<GateState>("checking");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await detectMode();
      if (!api.isLoggedIn()) {
        if (!cancelled) setState("out");
        return;
      }
      const valid = await api.verifySession();
      if (!cancelled) setState(valid ? "in" : "out");
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    document.title = "Admin · MEDO JR 99";
    document.querySelector('meta[name="robots"]')?.setAttribute("content", "noindex, nofollow");
    return () => {
      document.querySelector('meta[name="robots"]')?.setAttribute("content", "index, follow");
      const ar = document.documentElement.lang === "ar";
      document.title = ar
        ? "MEDO JR 99 — استوديو رقمي وتطوير مواقع"
        : "MEDO JR 99 — Digital Studio & Web Development";
    };
  }, []);

  if (state === "checking") {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#050505] text-gold">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (state === "out") {
    return (
      <AdminLogin
        notice={notice}
        onAuthenticated={() => {
          setNotice(null);
          setState("in");
        }}
      />
    );
  }

  return (
    <AdminDashboard
      onLogout={() => {
        setNotice(null);
        setState("out");
      }}
      onSessionExpired={() => {
        setNotice(t("admin.sessionExpired"));
        setState("out");
      }}
    />
  );
}

function Router() {
  const path = usePathname();
  if (path === "/admin") return <AdminGate />;
  return (
    <>
      <Background />
      <HomePage />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <DataProvider>
        <Router />
      </DataProvider>
    </AppProvider>
  );
}
