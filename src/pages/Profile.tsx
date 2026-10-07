import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import MobileShell from "@/components/MobileShell";
import { useSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, Phone, User as UserIcon } from "lucide-react";

type Profile = {
  id: string;
  name: string;
  phone: string;
  role: string;
  photo_url: string | null;
};

const Profile = () => {
  const navigate = useNavigate();
  const { session } = useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => setProfile(data as Profile | null));
  }, [userId]);

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <MobileShell title="Profile">
      <div className="space-y-6 px-5 py-6">
        <div className="panel flex items-center gap-4 p-5">
          <Avatar className="h-16 w-16 border-2">
            <AvatarFallback className="bg-primary font-display text-lg text-primary-foreground">
              {profile?.name?.[0]?.toUpperCase() ?? "?"}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xl">{profile?.name ?? "—"}</p>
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

        <Button
          variant="outline"
          size="lg"
          className="h-14 w-full border-2 font-display shadow-card"
          onClick={logout}
        >
          <LogOut className="h-4 w-4" />
          Log out
        </Button>
      </div>
    </MobileShell>
  );
};

export default Profile;
