export type GigCategory = "catering" | "labor" | "delivery" | "other";
export type GigStatus = "open" | "filled";

export type Gig = {
  id: string;
  poster_id: string;
  title: string;
  description: string;
  category: GigCategory;
  pay: number;
  workers_needed: number;
  slots_left: number;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  start_time: string;
  status: GigStatus;
  created_at: string;
};

export const CATEGORIES: GigCategory[] = [
  "catering",
  "labor",
  "delivery",
  "other",
];

export const CATEGORY_LABELS: Record<GigCategory, string> = {
  catering: "Catering",
  labor: "Labor",
  delivery: "Delivery",
  other: "Other",
};

export const payLabel = (pay: number) =>
  `₹${Math.round(pay).toLocaleString("en-IN")}`;

export const formatDistance = (km: number) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

export const formatStart = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export { distanceKm, type Coords } from "./session";
