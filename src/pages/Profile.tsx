import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { clearProfileId, getProfileId } from "@/lib/session";
import MobileShell from "@/components/MobileShell";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, Phone, User as UserIcon } from "lucide-react";

type Profile = { id: string; name: string; phone: string; role: string; photo_url: string | null };

const Profile = () => {
  const navigate = useNavigate();
  const profileId = getProfileId();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!profileId) {
      navigate("/");
      return;
    }
    supabase
      .from("profiles")
      .select("*")
      .eq("id", profileId)
      .maybeSingle()
      .then(({ data }) => setProfile(data as Profile | null));
  }, [profileId, navigate]);

  const logout = () => {
    clearProfileId();
    navigate("/");
  };

  return (
    <MobileShell title="Profile">
      <div className="space-y-6 px-5 py-6">
        <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-card">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-primary text-lg text-primary-foreground">
              {profile?.name?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl font-bold">{profile?.name ?? "—"}</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Phone className="h-3.5 w-3.5" />
              {profile?.phone}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-xs capitalize text-muted-foreground">
              <UserIcon className="h-3.5 w-3.5" />
              {profile?.role}
            </p>
          </div>
        </div>

        <Button variant="outline" size="lg" className="h-14 w-full" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </div>
    </MobileShell>
  );
};

export default Profile;
