import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import MobileShell from "@/components/MobileShell";
import GigCard from "@/components/GigCard";
import { LocationPicker } from "@/components/LocationPicker";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "@/lib/auth";
import { getRadiusKm, getMyCoords, getLocationLabel } from "@/lib/session";
import {
  distanceKm,
  type Gig,
  type GigCategory,
  CATEGORY_LABELS,
} from "@/lib/gigUtils";
import { ListFilter, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type Row = Gig & { __dist?: number };

const Home = () => {
  const { toast } = useToast();
  const { session } = useSession();
  const userId = session?.user.id;
  const [gigs, setGigs] = useState<Row[]>([]);
  const [acceptedIds, setAcceptedIds] = useState<Set<string>>(new Set());
  const [category, setCategory] = useState<"all" | GigCategory>("all");
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [origin, setOrigin] = useState(getMyCoords());
  const [label, setLabel] = useState(getLocationLabel());
  const [radius, setRadius] = useState(getRadiusKm());

  const reload = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("gigs")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Couldn't load gigs", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }
    const rows = (data as Gig[]).map((g) => ({
      ...g,
      __dist: g.latitude != null && g.longitude != null
        ? distanceKm(origin, { lat: g.latitude, lng: g.longitude })
        : undefined,
    }));
    setGigs(rows);
    if (userId) {
      const { data: acc } = await supabase
        .from("acceptances")
        .select("gig_id")
        .eq("worker_id", userId);
      setAcceptedIds(new Set((acc ?? []).map((a: { gig_id: string }) => a.gig_id)));
    }
    setLoading(false);
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, origin, radius]);

  const visible = useMemo(() => {
    return gigs
      .filter((g) => g.__dist == null || g.__dist <= radius)
      .filter((g) => category === "all" || g.category === category)
      .sort((a, b) => {
        const da = a.__dist ?? 9999;
        const db = b.__dist ?? 9999;
        return da - db;
      });
  }, [gigs, category, radius]);

  const accept = async (gigId: string) => {
    if (!userId) return;
    setAccepting(gigId);
    const { data, error } = await supabase.rpc("accept_gig", {
      _gig_id: gigId,
      _worker_id: userId,
    });
    setAccepting(null);
    const res = (data as { success: boolean; message: string } | null) ?? null;
    if (error) {
      toast({ title: "Couldn't accept", description: error.message, variant: "destructive" });
      return;
    }
    if (res?.success) {
      toast({ title: "Gig accepted", description: res.message });
      setAcceptedIds((s) => new Set(s).add(gigId));
      reload();
    } else {
      toast({ title: "Not accepted", description: res?.message ?? "Please try again." });
    }
  };

  return (
    <MobileShell>
      <div className="sticky top-0 z-20 border-b-2 bg-background/95 px-5 pb-3 pt-6 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl">Gigs near you</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={reload}
            aria-label="Refresh gigs"
          >
            <RefreshCw className="size-5" />
          </Button>
        </div>
        <div className="mt-2">
          <LocationPicker>
            <button className="flex max-w-full items-center gap-1.5 rounded-full border-2 bg-card px-3 py-1.5 text-xs font-semibold shadow-card">
              <ListFilter className="size-3.5 shrink-0" />
              <span className="truncate">
                {label} · {radius} km
              </span>
            </button>
          </LocationPicker>
        </div>
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {(["all", "catering", "labor", "delivery", "other"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full border-2 px-3 py-1 text-xs font-semibold transition-colors ${
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card hover:bg-secondary"
              }`}
            >
              {c === "all" ? "All" : CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 px-5 py-5">
        {loading && <p className="text-center text-sm text-muted-foreground">Loading…</p>}
        {!loading && visible.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No gigs nearby. Try widening your search area.
          </p>
        )}
        {visible.map((g) => (
          <GigCard
            key={g.id}
            gig={g}
            distanceKm={g.__dist ?? null}
            mine={Boolean(userId && g.poster_id === userId)}
            done={acceptedIds.has(g.id)}
            onAccept={
              acceptedIds.has(g.id) || g.poster_id === userId
                ? undefined
                : () => accept(g.id)
            }
            accepting={accepting === g.id}
          />
        ))}
      </div>
    </MobileShell>
  );
};

export default Home;
