import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { useSession } from "@/lib/auth";
import { BonusMeter, type Tier } from "@/components/BonusMeter";
import { useToast } from "@/hooks/use-toast";
import { Banknote, CalendarDays, Clock } from "lucide-react";

type Acceptance = {
  id: string;
  created_at: string;
  completed_at: string | null;
  gigs: { pay: number } | null;
};

const PERIODS = ["Daily", "Weekly", "Monthly"] as const;
type Period = (typeof PERIODS)[number];

const periodStart = (p: Period) => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (p === "Weekly") d.setDate(d.getDate() - 7);
  if (p === "Monthly") d.setMonth(d.getMonth() - 1);
  return d;
};

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export default function Earning() {
  const { session } = useSession();
  const { toast } = useToast();
  const [period, setPeriod] = useState<Period>("Weekly");
  const [rows, setRows] = useState<Acceptance[]>([]);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);

  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    (async () => {
      const [acc, bt] = await Promise.all([
        supabase
          .from("acceptances")
          .select("id, created_at, completed_at, gigs(pay)")
          .eq("worker_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("bonus_tiers")
          .select("gigs_needed, bonus_amount")
          .order("gigs_needed", { ascending: true }),
      ]);
      if (!active) return;
      if (acc.error)
        toast({
          title: "Couldn't load your earnings",
          description: acc.error.message,
          variant: "destructive",
        });
      if (bt.error)
        toast({
          title: "Couldn't load the bonus steps",
          description: bt.error.message,
          variant: "destructive",
        });
      setRows((acc.data as unknown as Acceptance[]) ?? []);
      setTiers((bt.data as unknown as Tier[]) ?? []);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [userId]);

  const stats = useMemo(() => {
    const completed = rows.filter((r) => r.completed_at);
    const start = periodStart(period);
    const inPeriod = completed.filter(
      (r) => new Date(r.completed_at as string) >= start,
    );
    const earned = inPeriod.reduce(
      (sum, r) => sum + Number(r.gigs?.pay ?? 0),
      0,
    );
    const daysWorked = new Set(
      inPeriod.map((r) => new Date(r.completed_at as string).toDateString()),
    ).size;
    const unlocked = tiers.filter((t) => t.gigs_needed <= completed.length);
    const bonus = unlocked.reduce((sum, t) => sum + Number(t.bonus_amount), 0);
    return {
      completedCount: completed.length,
      gigsDone: inPeriod.length,
      earned,
      daysWorked,
      bonus,
      total: earned + bonus,
    };
  }, [rows, tiers, period]);

  return (
    <MobileShell title="Earning">
      <div className="space-y-4 px-5 py-5">
        <div className="grid grid-cols-3 gap-2 rounded-xl border-2 bg-secondary p-1">
          {PERIODS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-lg py-2.5 text-sm font-display transition-all ${
                period === p
                  ? "bg-background shadow-card"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <BonusMeter completed={stats.completedCount} tiers={tiers} />

        <div className="grid grid-cols-3 gap-3">
          {[
            {
              label: "Gigs done",
              value: String(stats.gigsDone),
              icon: Clock,
            },
            {
              label: "₹ earned",
              value: inr(stats.earned),
              icon: Banknote,
            },
            {
              label: "Days worked",
              value: String(stats.daysWorked),
              icon: CalendarDays,
            },
          ].map((tile) => (
            <div key={tile.label} className="panel flex flex-col gap-1 p-3">
              <tile.icon className="size-5 text-primary" strokeWidth={2.6} />
              <span className="font-display text-lg leading-tight">
                {tile.value}
              </span>
              <span className="text-[11px] font-semibold text-muted-foreground">
                {tile.label}
              </span>
            </div>
          ))}
        </div>

        <section className="panel p-5">
          <h2 className="font-display text-lg">Payout</h2>
          <p className="mt-1 text-xs font-semibold text-muted-foreground">
            A running total of what you've earned. No money moves here yet.
          </p>
          <dl className="mt-4 space-y-2 text-sm font-semibold">
            <div className="flex items-center justify-between">
              <dt>Base pay · {period.toLowerCase()}</dt>
              <dd>{inr(stats.earned)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt>Bonus unlocked · all time</dt>
              <dd className="text-primary">{inr(stats.bonus)}</dd>
            </div>
            <div className="flex items-center justify-between border-t-2 pt-3 font-display text-lg">
              <dt>Total</dt>
              <dd>{inr(stats.total)}</dd>
            </div>
          </dl>
        </section>

        {!loading && stats.completedCount === 0 && (
          <p className="px-1 text-center text-sm text-muted-foreground">
            Nothing counted yet. Finish a gig and tap{" "}
            <span className="font-semibold text-foreground">Mark done</span> on it
            to start filling your meter.
          </p>
        )}
      </div>
    </MobileShell>
  );
}
