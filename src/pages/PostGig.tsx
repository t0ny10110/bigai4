import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getProfileId, getMyCoords, setMyCoords } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MobileShell from "@/components/MobileShell";
import { toast } from "sonner";
import { MapPin } from "lucide-react";

const PostGig = () => {
  const navigate = useNavigate();
  const profileId = getProfileId();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "labor",
    pay: "",
    workers_needed: "1",
    location_name: "",
    start_time: "",
  });
  const [coords, setCoords] = useState(getMyCoords());
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        setMyCoords(c);
        toast.success("Pinned current location");
      },
      () => toast.error("Permission denied"),
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId) return navigate("/");
    if (!form.title.trim()) return toast.error("Title is required");
    if (!form.location_name.trim()) return toast.error("Location is required");
    if (!form.start_time) return toast.error("Start time is required");
    const pay = Number(form.pay);
    const workers = Number(form.workers_needed);
    if (!pay || pay <= 0) return toast.error("Enter a valid pay amount");
    if (!workers || workers < 1) return toast.error("Need at least 1 worker");

    setLoading(true);
    const { error } = await supabase.from("gigs").insert({
      poster_id: profileId,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category as "catering" | "labor" | "delivery" | "other",
      pay,
      workers_needed: workers,
      slots_left: workers,
      location_name: form.location_name.trim(),
      latitude: coords.lat,
      longitude: coords.lng,
      start_time: new Date(form.start_time).toISOString(),
      status: "open",
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Gig posted!");
    navigate("/my-gigs");
  };

  return (
    <MobileShell title="Post a gig">
      <form onSubmit={submit} className="space-y-4 px-5 py-4">
        <div className="space-y-1.5">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            placeholder="Need 2 helpers for event"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            className="h-12"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="desc">Description</Label>
          <Textarea
            id="desc"
            placeholder="What's the work? Anything workers should bring?"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={3}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Category *</Label>
          <Select value={form.category} onValueChange={(v) => set("category", v)}>
            <SelectTrigger className="h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="catering">Catering</SelectItem>
              <SelectItem value="labor">Labor</SelectItem>
              <SelectItem value="delivery">Delivery</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="pay">Pay (₹) *</Label>
            <Input
              id="pay"
              type="number"
              inputMode="numeric"
              min="0"
              placeholder="500"
              value={form.pay}
              onChange={(e) => set("pay", e.target.value)}
              className="h-12"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="workers">Workers needed *</Label>
            <Input
              id="workers"
              type="number"
              inputMode="numeric"
              min="1"
              value={form.workers_needed}
              onChange={(e) => set("workers_needed", e.target.value)}
              className="h-12"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="loc">Location (area) *</Label>
          <div className="flex gap-2">
            <Input
              id="loc"
              placeholder="Indiranagar, Bengaluru"
              value={form.location_name}
              onChange={(e) => set("location_name", e.target.value)}
              className="h-12"
            />
            <Button type="button" variant="outline" onClick={useMyLocation} className="h-12 shrink-0">
              <MapPin className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Pin: {coords.lat.toFixed(3)}, {coords.lng.toFixed(3)}
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="time">Start time *</Label>
          <Input
            id="time"
            type="datetime-local"
            value={form.start_time}
            onChange={(e) => set("start_time", e.target.value)}
            className="h-12"
          />
        </div>

        <Button type="submit" size="lg" className="h-14 w-full text-base" disabled={loading}>
          {loading ? "Posting…" : "Post Gig"}
        </Button>
      </form>
    </MobileShell>
  );
};

export default PostGig;
