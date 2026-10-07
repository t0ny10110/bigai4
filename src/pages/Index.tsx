import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

const Index = () => (
  <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center bg-background px-6 py-10">
    <div className="mb-6 grid size-16 place-items-center rounded-2xl border-2 bg-primary text-primary-foreground shadow-card">
      <MapPin className="size-8" />
    </div>
    <h1 className="font-display text-5xl leading-none">QuickGig</h1>
    <p className="mt-3 text-base font-semibold text-muted-foreground">
      Small jobs nearby. Post one, or pick one up and get paid.
    </p>
    <ul className="mt-8 space-y-3">
      {[
        "Gigs within walking distance",
        "Accept in one tap",
        "Earn bonuses as you finish gigs",
      ].map((line) => (
        <li key={line} className="panel px-4 py-3 text-sm font-semibold">
          {line}
        </li>
      ))}
    </ul>
    <Button
      asChild
      className="mt-8 h-14 w-full border-2 font-display text-lg shadow-card"
    >
      <Link to="/login">Get started</Link>
    </Button>
  </div>
);

export default Index;
