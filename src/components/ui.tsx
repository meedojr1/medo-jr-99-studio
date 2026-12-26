import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { useApp } from "@/lib/store";
import type { Project, ProjectStatus } from "@/lib/types";

export const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold tracking-wide select-none whitespace-nowrap";

/* ---------- Intersection observer ---------- */
export function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -60px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

/* ---------- Scroll reveal wrapper ---------- */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={cn("reveal", inView && "is-visible", className)}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* ---------- Animated counter ---------- */
export function CountUp({
  to,
  decimals = 0,
  suffix = "",
  duration = 1800,
}: {
  to: number;
  decimals?: number;
  suffix?: string;
  duration?: number;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVal(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(to * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return (
    <span ref={ref} dir="ltr" className="tabular-nums">
      {val.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/* ---------- Section heading ---------- */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <Reveal className={cn("mx-auto max-w-3xl text-center", className)}>
      {eyebrow && (
        <p className="mb-4 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold" />
          {eyebrow}
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold" />
        </p>
      )}
      <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl md:text-5xl">
        <span className="gold-text">{title}</span>
      </h2>
      {subtitle && <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">{subtitle}</p>}
    </Reveal>
  );
}

/* ---------- Status badge ---------- */
const STATUS_STYLE: Record<ProjectStatus, string> = {
  completed: "border-gold/40 bg-gold/10 text-gold-light",
  "in-development": "border-sky-400/30 bg-sky-400/10 text-sky-300",
  "coming-soon": "border-violet-400/30 bg-violet-400/10 text-violet-300",
};
const STATUS_DOT: Record<ProjectStatus, string> = {
  completed: "bg-gold shadow-[0_0_10px_var(--gold)]",
  "in-development": "bg-sky-400 shadow-[0_0_10px_#38bdf8]",
  "coming-soon": "bg-violet-400 shadow-[0_0_10px_#a78bfa]",
};

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const { t } = useApp();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider",
        STATUS_STYLE[status],
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[status])} />
      {t(`status.${status}`)}
    </span>
  );
}

/* ---------- Thumbnail with graceful fallback ---------- */
export function initialsOf(text: string) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]).join("");
  return (letters || "M").toUpperCase();
}

export function ProjectThumb({ project, className }: { project: Project; className?: string }) {
  const { tp } = useApp();
  const [failed, setFailed] = useState(false);
  const src = project.screenshot || project.thumbnail;
  const title = tp(project, "title");
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={title}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={cn("h-full w-full object-cover object-top transition-transform duration-[1200ms] ease-out group-hover:scale-105", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-surface-3 via-surface-2 to-surface",
        className
      )}
      aria-label={title}
      role="img"
    >
      <div className="grid-bg absolute inset-0 opacity-70" />
      <div className="absolute -top-10 end-0 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
      <span className="gold-text relative font-display text-5xl font-bold tracking-widest">{initialsOf(title)}</span>
    </div>
  );
}

/* ---------- Loading skeleton ---------- */
export function CardSkeleton() {
  return (
    <div className="glass overflow-hidden rounded-3xl">
      <div className="skeleton aspect-[16/10] w-full" />
      <div className="space-y-3 p-6">
        <div className="skeleton h-5 w-2/3 rounded-md" />
        <div className="skeleton h-3 w-full rounded-md" />
        <div className="skeleton h-3 w-4/5 rounded-md" />
      </div>
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent",
        className
      )}
      aria-hidden
    />
  );
}
