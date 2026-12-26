/** Fixed, decorative ambient background: drifting grid, glowing orbs and grain. */
export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-surface transition-colors duration-500" />
      <div className="grid-bg animate-grid absolute -inset-[64px] opacity-60" />
      <div
        className="absolute -start-32 top-[-10%] h-[38rem] w-[38rem] rounded-full blur-[120px] animate-float"
        style={{ background: "var(--orb-a)" }}
      />
      <div
        className="absolute -end-40 top-[30%] h-[34rem] w-[34rem] rounded-full blur-[120px] animate-float-slow"
        style={{ background: "var(--orb-b)" }}
      />
      <div
        className="absolute start-1/3 bottom-[-15%] h-[30rem] w-[30rem] rounded-full blur-[140px] animate-float"
        style={{ background: "var(--orb-a)" }}
      />
      <div className="noise absolute inset-0" />
    </div>
  );
}
