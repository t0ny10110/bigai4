import { ReactNode } from "react";
import BottomNav from "./BottomNav";

const MobileShell = ({
  children,
  showNav = true,
  title,
}: {
  children: ReactNode;
  showNav?: boolean;
  title?: string;
}) => (
  <div className="min-h-screen bg-background">
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      {title && (
        <header className="sticky top-0 z-30 border-b bg-card/90 px-5 py-4 backdrop-blur">
          <h1 className="font-display text-xl font-bold tracking-tight">{title}</h1>
        </header>
      )}
      <main className={`flex-1 ${showNav ? "pb-24" : ""}`}>{children}</main>
      {showNav && <BottomNav />}
    </div>
  </div>
);

export default MobileShell;
