import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import MobileShell from "@/components/MobileShell";
import GigCard from "@/components/GigCard";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { distanceKm, type Gig } from "@/lib/gigUtils";
import { getMyCoords } from "@/lib/session";

type AcceptedRow = {
  id: string;
  gig_id: string;
  completed_at: string | null;
  gigs: Gig | null;
};

const MyGigs = () => {
  const { toast } = useToast();
  const { session } = useSession();
  const userId = session?.user.id;
  const [tab, setTab] = useState<"accepted" | "posted">("accepted");
  const [accepted, setAccepted] = useState<AcceptedRow[]>([]);
  const [posted, setPosted] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    if (!userId) return;
    setLoading(true);
    const [a, p] = await Promise.all([
      supabase
        .from("acceptances")
        .select("id, gig_id, completed_at, gigs(*)")
        .eq("worker_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("gigs")
        .select("*")
        .eq("poster_id", userId)
        .order("created_at", { ascending: false }),
    ]);
    if (a.error)
      toast({ title: "Couldn't load accepted gigs", description: a.error.message, variant: "destructive" });
    if (p.error)
      toast({ title: "Couldn't load your gigs", description: p.error.message, variant: "destructive" });
    setAccepted((a.data as unknown as AcceptedRow[]) ?? []);
    setPosted((p.data as Gig[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const markDone = async (row: AcceptedRow) => {
    const { error } = await supabase
      .from("acceptances")
      .update({ completed_at: row.completed_at ? null : new Date().toISOString() })
      .eq("id", row.id);
    if (error) {
      toast({ title: "Couldn't update that gig", description: error.message, variant: "destructive" });
      return;
    }
    toast({
      title: row.completed_at ? "No longer marked done" : "Marked done",
      description: row.completed_at
        ? "It won't count toward your bonus."
        : "It now counts toward your bonus.",
    });
    reload();
  };

  const origin = getMyCoords();

  return (
    <MobileShell title="My gigs">
      <div className="space-y-4 px-5 py-5">
        <div className="grid grid-cols-2 gap-2 rounded-xl border-2 bg-secondary p-1">
          {(
            [
              { k: "accepted", l: "Accepted" },
              { k: "posted", l: "Posted" },
            ] as const
          ).map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={`rounded-lg py-2.5 text-sm font-display transition-all ${
                tab === t.k
                  ? "bg-background shadow-card"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="w-full border-2 font-semibold"
          onClick={reload}
        >
          <RefreshCw className="mr-1.5 size-4" /> Refresh
        </Button>

        {loading && (
          <p className="py-8 text-center text-sm text-muted-foreground">Loading…</p>
        )}

        {!loading && tab === "accepted" && (
          <div className="space-y-3">
            {accepted.length === 0 && (
              <p className="py-10 text-center text-sm text-muted-foreground">
                You haven't accepted any gigs yet.
              </p>
            )}
            {accepted.map((row) =>
              row.gigs ? (
                <GigCard
                  key={row.id}
                  gig={row.gigs}
                  distanceKm={
                    row.gigs.latitude != null && row.gigs.longitude != null
                      ? distanceKm(origin, {
                          lat: row.gigs.latitude,
                          lng: row.gigs.longitude,
                        })
                      : null
                  }
                  done={Boolean(row.completed_at)}
                  onDone={() => markDone(row)}
                />
              ) : null,
            )}
          </div>
        )}

        {!loading && tab === "posted" && (
          <div className="space-y-3">
            {posted.length === 0 && (
              <p className="py-10 text-center text-sm text-muted-foreground">
                You haven't posted any gigs yet.
              </p>
            )}
            {posted.map((g) => (
              <GigCard key={g.id} gig={g} mine />
            ))}
          </div>
        )}
      </div>
    </MobileShell>
  );
};

export default MyGigs;
