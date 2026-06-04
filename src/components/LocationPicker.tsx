import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { MapPin, Navigation, Check, Search } from "lucide-react";
import {
  PRESET_AREAS,
  type Coords,
  getMyCoords,
  setMyCoords,
  getLocationLabel,
  setLocationLabel,
  getRadiusKm,
  setRadiusKm,
} from "@/lib/session";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  radius: number;
  onChange: (next: { label: string; coords: Coords; radius: number }) => void;
};

const LocationPicker = ({ label, radius, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [draftRadius, setDraftRadius] = useState(radius);
  const [selectedLabel, setSelectedLabel] = useState(label);

  const filtered = PRESET_AREAS.filter((p) =>
    p.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const apply = (next: { label: string; coords: Coords; radius: number }) => {
    setMyCoords(next.coords);
    setLocationLabel(next.label);
    setRadiusKm(next.radius);
    onChange(next);
    setOpen(false);
  };

  const pickPreset = (label: string, coords: Coords) => {
    setSelectedLabel(label);
    apply({ label, coords, radius: draftRadius });
  };

  const useGPS = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const label = `My location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`;
        setSelectedLabel(label);
        apply({ label, coords, radius: draftRadius });
        toast.success("Using your current location");
      },
      () => toast.error("Permission denied"),
    );
  };

  const applyRadiusOnly = () => {
    apply({
      label: selectedLabel,
      coords: getMyCoords(),
      radius: draftRadius,
    });
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setDraftRadius(getRadiusKm());
          setSelectedLabel(getLocationLabel());
          setQuery("");
        }
      }}
    >
      <SheetTrigger asChild>
        <button className="flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-left text-xs font-medium shadow-sm hover:bg-accent">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          <span className="max-w-[180px] truncate">{label}</span>
          <span className="text-muted-foreground">· {radius} km</span>
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-2xl p-0">
        <SheetHeader className="border-b px-5 py-4">
          <SheetTitle>Search location</SheetTitle>
        </SheetHeader>

        <div className="space-y-5 px-5 py-4">
          <Button onClick={useGPS} variant="outline" className="h-12 w-full justify-start gap-3">
            <Navigation className="h-4 w-4 text-primary" />
            Use my current location
          </Button>

          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Pick an area
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search areas…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-11 pl-9"
              />
            </div>
            <div className="max-h-56 overflow-y-auto rounded-lg border">
              {filtered.length === 0 ? (
                <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                  No matches
                </p>
              ) : (
                filtered.map((p) => {
                  const active = p.label === selectedLabel;
                  return (
                    <button
                      key={p.label}
                      onClick={() => pickPreset(p.label, p.coords)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 border-b px-3 py-2.5 text-left text-sm last:border-b-0 hover:bg-accent",
                        active && "bg-accent/60",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                        {p.label}
                      </span>
                      {active && <Check className="h-4 w-4 text-primary" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Search radius
              </Label>
              <span className="text-sm font-semibold">{draftRadius} km</span>
            </div>
            <Slider
              min={1}
              max={20}
              step={1}
              value={[draftRadius]}
              onValueChange={(v) => setDraftRadius(v[0])}
            />
            <Button onClick={applyRadiusOnly} className="h-11 w-full">
              Apply
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default LocationPicker;
