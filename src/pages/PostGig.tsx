import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import MobileShell from "@/components/MobileShell";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  type GigCategory,
} from "@/lib/gigUtils";

const toLocalInput = (d: Date) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const PostGig = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { session } = useSession();
  const userId = session?.user.id;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<GigCategory>("catering");
  const [pay, setPay] = useState("");
  const [workers, setWorkers] = useState("1");
  const [locationName, setLocationName] = useState("");
  const [startTime, setStartTime] = useState(() => {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return toLocalInput(d);
  });
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!userId) {
      navigate("/login");
      return;
    }
    if (!title.trim() || !locationName.trim() || !pay || !workers) {
      toast({ title: "Fill in the required fields" });
      return;
    }
    const payNum = Number(pay);
    const workerNum = Number(workers);
    if (!Number.isFinite(payNum) || payNum <= 0) {
      toast({ title: "Enter a valid pay amount" });
      return;
    }
    if (!Number.isInteger(workerNum) || workerNum < 1) {
      toast({ title: "Workers needed must be 1 or more" });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("gigs").insert({
      poster_id: userId,
      title: title.trim(),
      description: description.trim(),
      category,
      pay: payNum,
      workers_needed: workerNum,
      slots_left: workerNum,
      location_name: locationName.trim(),
      start_time: new Date(startTime).toISOString(),
      status: "open",
    });
    setBusy(false);
    if (error) {
      toast({ title: "Couldn't post gig", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Gig posted", description: "Workers nearby can now accept it." });
    navigate("/my-gigs");
  };

  return (
    <MobileShell title="Post a gig">
      <div className="space-y-5 px-5 py-6">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wide">Title *</Label>
          <Input
            className="mt-1.5 h-12 border-2"
            placeholder="e.g. Help set up wedding buffet"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wide">Description</Label>
          <Textarea
            className="mt-1.5 min-h-24 border-2"
            placeholder="What needs doing?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wide">Category</Label>
          <Select
            value={category}
            onValueChange={(v) => setCategory(v as GigCategory)}
          >
            <SelectTrigger className="mt-1.5 h-12 border-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wide">Pay (₹) *</Label>
            <Input
              className="mt-1.5 h-12 border-2"
              inputMode="numeric"
              placeholder="500"
              value={pay}
              onChange={(e) => setPay(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wide">Workers *</Label>
            <Input
              className="mt-1.5 h-12 border-2"
              inputMode="numeric"
              placeholder="2"
              value={workers}
              onChange={(e) => setWorkers(e.target.value)}
            />
          </div>
        </div>
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wide">Location *</Label>
          <Input
            className="mt-1.5 h-12 border-2"
            placeholder="e.g. HSR Layout, Bengaluru"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
          />
        </div>
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wide">Start time</Label>
          <Input
            className="mt-1.5 h-12 border-2"
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <Button
          className="h-14 w-full border-2 font-display text-lg shadow-card"
          disabled={busy}
          onClick={submit}
        >
          {busy ? "Posting…" : "Post gig"}
        </Button>
      </div>
    </MobileShell>
  );
};

export default PostGig;
