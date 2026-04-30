import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supabase } from "@/integrations/supabase/client";
import { setProfileId } from "@/lib/session";
import { toast } from "sonner";
import { Zap } from "lucide-react";
import MobileShell from "@/components/MobileShell";

type Step = "phone" | "otp" | "profile";

const Login = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"worker" | "poster" | "both">("both");
  const [loading, setLoading] = useState(false);

  const sendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\+?\d{10,15}$/.test(phone.replace(/\s/g, ""))) {
      toast.error("Enter a valid phone number");
      return;
    }
    toast.success("OTP sent! (Use 123456 for demo)");
    setStep("otp");
  };

  const verifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Enter the 6-digit code");
      return;
    }
    // Mock OTP — accept any 6-digit code
    setLoading(true);
    const { data: existing } = await supabase
      .from("profiles")
      .select("*")
      .eq("phone", phone)
      .maybeSingle();
    setLoading(false);

    if (existing) {
      setProfileId(existing.id);
      toast.success(`Welcome back, ${existing.name}!`);
      navigate("/home");
    } else {
      setStep("profile");
    }
  };

  const createProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Enter your name");
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .insert({ phone, name: name.trim(), role })
      .select()
      .single();
    setLoading(false);
    if (error || !data) {
      toast.error(error?.message ?? "Could not create profile");
      return;
    }
    setProfileId(data.id);
    toast.success("Profile created!");
    navigate("/home");
  };

  return (
    <MobileShell showNav={false}>
      <div className="flex min-h-screen flex-col px-6 pb-10 pt-16">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-elevated">
            <Zap className="h-8 w-8" />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">QuickGig</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Hyperlocal gigs, right around the corner.
          </p>
        </div>

        {step === "phone" && (
          <form onSubmit={sendOtp} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-14 text-base"
                autoFocus
              />
            </div>
            <Button type="submit" size="lg" className="h-14 w-full text-base">
              Send OTP
            </Button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={verifyOtp} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="otp">Enter 6-digit code</Label>
              <Input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="h-14 text-center text-2xl tracking-[0.5em]"
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                Demo mode — any 6-digit code works.
              </p>
            </div>
            <Button type="submit" size="lg" className="h-14 w-full text-base" disabled={loading}>
              {loading ? "Verifying…" : "Verify"}
            </Button>
            <button
              type="button"
              onClick={() => setStep("phone")}
              className="mx-auto block text-sm text-muted-foreground hover:text-foreground"
            >
              Change number
            </button>
          </form>
        )}

        {step === "profile" && (
          <form onSubmit={createProfile} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Your name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-14 text-base"
                placeholder="Asha Kumar"
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label>I want to…</Label>
              <RadioGroup
                value={role}
                onValueChange={(v) => setRole(v as typeof role)}
                className="grid gap-2"
              >
                {[
                  { v: "worker", l: "Find gigs (Worker)" },
                  { v: "poster", l: "Post gigs (Poster)" },
                  { v: "both", l: "Both" },
                ].map((o) => (
                  <label
                    key={o.v}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border bg-card p-4 hover:bg-secondary/50"
                  >
                    <RadioGroupItem value={o.v} />
                    <span className="text-sm font-medium">{o.l}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>
            <Button type="submit" size="lg" className="h-14 w-full text-base" disabled={loading}>
              {loading ? "Creating…" : "Create profile"}
            </Button>
          </form>
        )}
      </div>
    </MobileShell>
  );
};

export default Login;
