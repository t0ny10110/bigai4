import { motion } from "framer-motion";
import { Check, Clock, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Gig } from "@/lib/gigUtils";
import { formatDistance, formatStart, payLabel } from "@/lib/gigUtils";

type Props = {
  gig: Gig;
  distanceKm?: number | null;
  onAccept?: () => void;
  accepting?: boolean;
  mine?: boolean;
  done?: boolean;
  onDone?: () => void;
};

const GigCard = ({
  gig,
  distanceKm,
  onAccept,
  accepting,
  mine,
  done,
  onDone,
}: Props) => {
  const isFilled = gig.status === "filled" || gig.slots_left <= 0;
  const showDone = Boolean(onDone) && !mine;

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display text-lg leading-tight">
            {gig.title}
          </h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-muted-foreground">
            <MapPin className="size-3.5" />
            {gig.location_name}
            {distanceKm != null && (
              <span className="ml-1 rounded-md border-2 px-1.5 py-0.5">
                {formatDistance(distanceKm)}
              </span>
            )}
          </p>
        </div>
        <div className="text-right">
          <div className="font-display text-xl leading-none text-primary">
            {payLabel(gig.pay)}
          </div>
          <div className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            {gig.category}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-muted-foreground">
        <span className="flex items-center gap-1">
          <Clock className="size-3.5" /> {formatStart(gig.start_time)}
        </span>
        <span className="flex items-center gap-1">
          <Users className="size-3.5" />
          {isFilled ? "Filled" : `${gig.slots_left} slot${gig.slots_left === 1 ? "" : "s"} left`}
        </span>
        {mine && (
          <span className="ml-auto rounded-md bg-secondary px-2 py-0.5 text-[10px] uppercase">
            Yours
          </span>
        )}
      </div>

      {onAccept && (
        <Button
          className="mt-4 h-12 w-full border-2 font-display shadow-card"
          disabled={isFilled || accepting || Boolean(mine)}
          onClick={onAccept}
        >
          {mine ? "Your gig" : isFilled ? "Filled" : accepting ? "Accepting…" : "Accept Gig"}
        </Button>
      )}

      {showDone && (
        <Button
          variant={done ? "secondary" : "default"}
          className="mt-3 h-12 w-full border-2 font-display shadow-card"
          onClick={onDone}
        >
          {done ? (
            <>
              <Check className="mr-1.5 size-4" strokeWidth={3} /> Done
            </>
          ) : (
            "Mark done"
          )}
        </Button>
      )}
    </motion.article>
  );
};

export default GigCard;
