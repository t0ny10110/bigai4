import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getProfileId, getMyCoords, distanceKm } from "@/lib/session";
import GigCard, { GigCardData } from "@/components/GigCard";
import MobileShell from "@/components/MobileShell";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";

type Gig = {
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
};

const toCard = (g: Gig): GigCardData => {
  const me = getMyCoords();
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
};

const MyGigs = () => {
  const navigate = useNavigate();
  const profileId = getProfileId();
  const [accepted, setAccepted] = useState<GigCardData[]>([]);
  const [posted, setPosted] = useState<GigCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profileId) {
      navigate("/");
      return;
    }
    (async () => {
      setLoading(true);

      const { data: accs } = await supabase
        .from("acceptances")
        .select("gig_id, gigs(*)")
        .eq("worker_id", profileId)
        .order("created_at", { ascending: false });

      const acceptedGigs = (accs ?? [])
        .map((a: { gigs: Gig | null }) => a.gigs)
        .filter((g): g is Gig => !!g)
        .map(toCard);
      setAccepted(acceptedGigs);

      const { data: mine } = await supabase
        .from("gigs")
        .select("*")
        .eq("poster_id", profileId)
        .order("created_at", { ascending: false });
      setPosted((mine ?? []).map(toCard));

      setLoading(false);
    })();
  }, [profileId, navigate]);

  const Empty = ({ msg }: { msg: string }) => (
    <div className="rounded-xl border-2 border-dashed bg-card p-10 text-center text-sm text-muted-foreground">
      {msg}
    </div>
  );

  return (
    <MobileShell title="My gigs">
      <div className="px-5 py-3">
        <Tabs defaultValue="accepted">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="accepted">Accepted</TabsTrigger>
            <TabsTrigger value="posted">Posted</TabsTrigger>
          </TabsList>

          <TabsContent value="accepted" className="mt-4 space-y-3">
            {loading ? (
              <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-muted-foreground" />
            ) : accepted.length === 0 ? (
              <Empty msg="No accepted gigs yet. Tap Home to find one." />
            ) : (
              accepted.map((g) => <GigCard key={g.id} gig={g} />)
            )}
          </TabsContent>

          <TabsContent value="posted" className="mt-4 space-y-3">
            {loading ? (
              <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-muted-foreground" />
            ) : posted.length === 0 ? (
              <Empty msg="You haven't posted any gigs yet." />
            ) : (
              posted.map((g) => <GigCard key={g.id} gig={g} />)
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MobileShell>
  );
};

export default MyGigs;
