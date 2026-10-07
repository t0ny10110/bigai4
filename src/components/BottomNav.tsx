import { NavLink } from "react-router-dom";
import { Home, PlusCircle, Wallet, ListChecks, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/post", label: "Post", icon: PlusCircle },
  { to: "/earning", label: "Earning", icon: Wallet },
  { to: "/my-gigs", label: "My Gigs", icon: ListChecks },
  { to: "/profile", label: "Profile", icon: User },
];

const BottomNav = () => (
  <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t-2 bg-card/95 backdrop-blur">
    <ul className="grid grid-cols-5">
      {items.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-1 py-3 text-[11px] font-semibold transition-colors",
                isActive ? "text-primary" : "text-muted-foreground",
              )
            }
          >
            <Icon className="h-6 w-6" strokeWidth={2.4} />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
);

export default BottomNav;
