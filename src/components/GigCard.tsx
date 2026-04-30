import { MapPin, Clock, IndianRupee, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type GigCardData = {
  id: string;
  title: string;
  pay: number;
  distanceKm: number | null;
  start_time: string;
  location_name: string;
  category: string;
  slots_left: number;
  workers_needed: number;
  status: "open" | "filled";
};

const fmtTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  });
};

const GigCard = ({
  gig,
  onAccept,
  accepting,
  alreadyAccepted,
}: {
  gig: GigCardData;
  onAccept?: () => void;
  accepting?: boolean;
  alreadyAccepted?: boolean;
}) => {
  const filled = gig.status === "filled" || gig.slots_left <= 0;
  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="mb-2 flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold leading-snug">{gig.title}</h3>
        <Badge variant={filled ? "secondary" : "default"} className="capitalize">
          {filled ? "Filled" : gig.category}
        </Badge>
      </div>

      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
          <IndianRupee className="h-4 w-4" />
          {gig.pay.toLocaleString("en-IN")}
        </span>
        {gig.distanceKm !== null && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {gig.distanceKm.toFixed(1)} km
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Clock className="h-4 w-4" />
          {fmtTime(gig.start_time)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-4 w-4" />
          {gig.slots_left}/{gig.workers_needed} left
        </span>
      </div>

      <p className="mb-3 truncate text-sm text-muted-foreground">📍 {gig.location_name}</p>

      {onAccept && (
        <Button
          onClick={onAccept}
          disabled={filled || accepting || alreadyAccepted}
          size="lg"
          className={cn("w-full")}
        >
          {alreadyAccepted
            ? "Accepted ✓"
            : filled
              ? "Filled"
              : accepting
                ? "Accepting…"
                : "Accept Gig"}
        </Button>
      )}
    </div>
  );
};

export default GigCard;
