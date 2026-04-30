import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getMyCoords, setMyCoords, distanceKm, getProfileId } from "@/lib/session";
import GigCard, { GigCardData } from "@/components/GigCard";
import MobileShell from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { MapPin, RefreshCw, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const RADIUS_KM = 5;

type Row = {
  id: string;
  title: string;
  pay: number;
  start_time: string;
  location_name: string;
  category: string;
  latitude: number | null;
  longitude: number | null;
  slots_left: number;
  workers_needed: number;
  status: "open" | "filled";
  created_at: string;
};

const Home = () => {
  const navigate = useNavigate();
  const profileId = getProfileId();
  const [gigs, setGigs] = useState<GigCardData[]>([]);
  const [accepted, setAccepted] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  useEffect(() => {
    if (!profileId) navigate("/");
  }, [profileId, navigate]);

  const fetchGigs = useCallback(async () => {
    setLoading(true);
    const me = getMyCoords();
    const { data, error } = await supabase
      .from("gigs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    const rows = (data ?? []) as Row[];
    const enriched: GigCardData[] = rows
      .map((g) => {
        const dist =
          g.latitude != null && g.longitude != null
            ? distanceKm(me, { lat: g.latitude, lng: g.longitude })
            : null;
        return {
          id: g.id,
          title: g.title,
          pay: Number(g.pay),
          distanceKm: dist,
          start_time: g.start_time,
          location_name: g.location_name,
          category: g.category,
          slots_left: g.slots_left,
          workers_needed: g.workers_needed,
          status: g.status,
        };
      })
      .filter((g) => g.distanceKm === null || g.distanceKm <= RADIUS_KM)
      .sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });

    setGigs(enriched);

    if (profileId) {
      const { data: accs } = await supabase
        .from("acceptances")
        .select("gig_id")
        .eq("worker_id", profileId);
      setAccepted(new Set((accs ?? []).map((a) => a.gig_id)));
    }
    setLoading(false);
  }, [profileId]);

  useEffect(() => {
    fetchGigs();
  }, [fetchGigs]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("Location updated");
        fetchGigs();
      },
      () => toast.error("Location permission denied"),
    );
  };

  const handleAccept = async (gigId: string) => {
    if (!profileId) return;
    setAcceptingId(gigId);
    const { data, error } = await supabase.rpc("accept_gig", {
      _gig_id: gigId,
      _worker_id: profileId,
    });
    setAcceptingId(null);
    if (error) {
      toast.error(error.message);
      return;
    }
    const result = Array.isArray(data) ? data[0] : data;
    if (result?.success) {
      toast.success(result.message ?? "Accepted!");
      fetchGigs();
    } else {
      toast.error(result?.message ?? "Could not accept");
      fetchGigs();
    }
  };

  return (
    <MobileShell title="Nearby gigs">
      <div className="flex items-center justify-between gap-2 px-5 py-3">
        <button
          onClick={requestLocation}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <MapPin className="h-3.5 w-3.5" />
          Within {RADIUS_KM} km · Update location
        </button>
        <Button variant="ghost" size="sm" onClick={fetchGigs} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : ""} />
        </Button>
      </div>

      <div className="space-y-3 px-5">
        {loading && gigs.length === 0 ? (
          <div className="flex justify-center py-16 text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : gigs.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed bg-card p-10 text-center">
            <p className="font-medium">No gigs nearby</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try expanding your area or post the first one.
            </p>
            <Button className="mt-4" onClick={() => navigate("/post")}>
              Post a gig
            </Button>
          </div>
        ) : (
          gigs.map((g) => (
            <GigCard
              key={g.id}
              gig={g}
              onAccept={() => handleAccept(g.id)}
              accepting={acceptingId === g.id}
              alreadyAccepted={accepted.has(g.id)}
            />
          ))
        )}
      </div>
    </MobileShell>
  );
};

export default Home;
