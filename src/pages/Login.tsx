import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MobileShell } from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { hasProfile } from "@/lib/auth";
import { MapPin } from "lucide-react";

type Mode = "signin" | "signup";
type Role = "worker" | "poster" | "both";

export default function Login() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<Role>("worker");
  const [busy, setBusy] = useState(false);

  async function saveProfile(userId: string) {
    const { error } = await supabase.from("profiles").upsert({
      id: userId,
      name: name.trim(),
      phone: phone.trim(),
      role,
    });
    if (error) {
      toast({ title: "Couldn't save your details", description: error.message, variant: "destructive" });
      return false;
    }
    return true;
  }

  async function handleSignIn() {
    setBusy(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) {
      toast({ title: "Sign in failed", description: error.message, variant: "destructive" });
      return;
    }
    if (data.user && !(await hasProfile(data.user.id))) {
      toast({ title: "Welcome", description: "Add your details to finish setting up." });
      setMode("signup");
      return;
    }
    navigate("/home");
  }

  async function handleSignUp() {
    if (!name.trim() || !phone.trim() || !email.trim()) {
      toast({ title: "Fill in your name, phone and email" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Use at least 6 characters for your password" });
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim(), phone: phone.trim(), role } },
    });
    if (error) {
      setBusy(false);
      toast({ title: "Couldn't create account", description: error.message, variant: "destructive" });
      return;
    }
    if (!data.session || !data.user) {
      setBusy(false);
      toast({
        title: "Check your inbox",
        description: "We sent a confirmation link. Open it, then sign in.",
      });
      setMode("signin");
      return;
    }
    const ok = await saveProfile(data.user.id);
    setBusy(false);
    if (ok) {
      toast({ title: `Welcome, ${name.trim().split(" ")[0]}` });
      navigate("/home");
    }
  }

  return (
    <MobileShell>
      <div className="flex min-h-[72vh] flex-col justify-center py-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl border-2 bg-primary text-primary-foreground shadow-card">
            <MapPin className="size-7" />
          </div>
          <h1 className="text-4xl">QuickGig</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Small jobs nearby. Post one or pick one up.
          </p>
        </div>

        <div className="panel p-5">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-xl border-2 bg-secondary p-1">
            {(["signin", "signup"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg py-2.5 text-sm font-display transition-all ${
                  mode === m
                    ? "bg-background shadow-card"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "signin" ? "Sign in" : "New account"}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wide">Your name</Label>
                  <Input
                    className="mt-1.5 h-12 border-2"
                    placeholder="e.g. Priya"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wide">Phone number</Label>
                  <Input
                    className="mt-1.5 h-12 border-2"
                    inputMode="tel"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold uppercase tracking-wide">I want to</Label>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    {(
                      [
                        { v: "worker", l: "Work" },
                        { v: "poster", l: "Post" },
                        { v: "both", l: "Both" },
                      ] as { v: Role; l: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.v}
                        onClick={() => setRole(opt.v)}
                        className={`rounded-xl border-2 py-3 text-sm font-display transition-all ${
                          role === opt.v
                            ? "bg-primary text-primary-foreground shadow-card"
                            : "bg-background hover:bg-secondary"
                        }`}
                      >
                        {opt.l}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <Label className="text-xs font-semibold uppercase tracking-wide">Email</Label>
              <Input
                className="mt-1.5 h-12 border-2"
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wide">Password</Label>
              <Input
                className="mt-1.5 h-12 border-2"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  mode === "signin" ? handleSignIn() : handleSignUp();
                }}
              />
            </div>

            <Button
              className="h-14 w-full border-2 text-lg font-display shadow-card"
              disabled={busy}
              onClick={mode === "signin" ? handleSignIn : handleSignUp}
            >
              {busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}
            </Button>
          </div>
        </div>
      </div>
    </MobileShell>
  );
}
