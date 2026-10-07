import { Check, Lock } from "lucide-react";

export type Tier = { gigs_needed: number; bonus_amount: number };

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function BonusMeter({
  completed,
  tiers,
}: {
  completed: number;
  tiers: Tier[];
}) {
  const sorted = [...tiers].sort((a, b) => a.gigs_needed - b.gigs_needed);
  const next = sorted.find((t) => completed < t.gigs_needed);
  const target = next?.gigs_needed ?? sorted[sorted.length - 1]?.gigs_needed ?? 0;
  const pct = target > 0 ? Math.min(100, (completed / target) * 100) : 100;
  const remaining = next ? next.gigs_needed - completed : 0;

  return (
    <section className="panel p-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg">Bonus Meter</h2>
        <span className="text-sm font-semibold text-muted-foreground">
          {completed} / {target || 0} gigs
        </span>
      </div>

      <div className="mt-4 h-4 overflow-hidden rounded-full border-2 bg-secondary">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="mt-2 text-xs font-semibold text-muted-foreground">
        {next ? (
          <>
            Do {remaining} more {remaining === 1 ? "gig" : "gigs"} to unlock{" "}
            <span className="text-foreground">{inr(Number(next.bonus_amount))}</span>
          </>
        ) : (
          <>Every bonus unlocked. Nice work.</>
        )}
      </p>

      <div className="mt-5 grid grid-cols-5 gap-1.5">
        {sorted.map((t) => {
          const done = completed >= t.gigs_needed;
          return (
            <div
              key={t.gigs_needed}
              className={`flex flex-col items-center gap-1 rounded-lg border-2 px-1 py-2 text-center ${
                done ? "border-primary bg-primary/10" : "bg-secondary/60"
              }`}
            >
              {done ? (
                <Check className="size-3.5 text-primary" strokeWidth={3.5} />
              ) : (
                <Lock className="size-3.5 text-accent" strokeWidth={3} />
              )}
              <span className="text-[11px] font-display leading-tight">
                {inr(Number(t.bonus_amount))}
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground">
                {t.gigs_needed} gigs
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
