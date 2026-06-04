// Mock-OTP session: stores the current profile id in localStorage.
const KEY = "quickgig.profile_id";

export const getProfileId = (): string | null =>
  typeof window === "undefined" ? null : localStorage.getItem(KEY);

export const setProfileId = (id: string) => localStorage.setItem(KEY, id);

export const clearProfileId = () => localStorage.removeItem(KEY);

// Search location (where the user wants to look for gigs).
const LOC_KEY = "quickgig.location";
const LOC_LABEL_KEY = "quickgig.location_label";
const RADIUS_KEY = "quickgig.radius_km";

export type Coords = { lat: number; lng: number };
const DEFAULT_COORDS: Coords = { lat: 12.9716, lng: 77.5946 };
const DEFAULT_LABEL = "MG Road, Bengaluru";
const DEFAULT_RADIUS = 5;

export const getMyCoords = (): Coords => {
  try {
    const raw = localStorage.getItem(LOC_KEY);
    if (raw) return JSON.parse(raw) as Coords;
  } catch {}
  return DEFAULT_COORDS;
};

export const setMyCoords = (c: Coords) =>
  localStorage.setItem(LOC_KEY, JSON.stringify(c));

export const getLocationLabel = (): string =>
  localStorage.getItem(LOC_LABEL_KEY) ?? DEFAULT_LABEL;

export const setLocationLabel = (label: string) =>
  localStorage.setItem(LOC_LABEL_KEY, label);

export const getRadiusKm = (): number => {
  const raw = localStorage.getItem(RADIUS_KEY);
  const n = raw ? Number(raw) : DEFAULT_RADIUS;
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_RADIUS;
};

export const setRadiusKm = (km: number) =>
  localStorage.setItem(RADIUS_KEY, String(km));

// Curated preset areas for quick-pick.
export type Preset = { label: string; coords: Coords };
export const PRESET_AREAS: Preset[] = [
  { label: "MG Road, Bengaluru", coords: { lat: 12.9756, lng: 77.6068 } },
  { label: "Indiranagar, Bengaluru", coords: { lat: 12.9719, lng: 77.6412 } },
  { label: "Koramangala, Bengaluru", coords: { lat: 12.9352, lng: 77.6245 } },
  { label: "HSR Layout, Bengaluru", coords: { lat: 12.9116, lng: 77.6446 } },
  { label: "Whitefield, Bengaluru", coords: { lat: 12.9698, lng: 77.7499 } },
  { label: "Jayanagar, Bengaluru", coords: { lat: 12.9250, lng: 77.5938 } },
  { label: "Electronic City, Bengaluru", coords: { lat: 12.8452, lng: 77.6602 } },
  { label: "Marathahalli, Bengaluru", coords: { lat: 12.9591, lng: 77.6974 } },
];

// Haversine km
export const distanceKm = (a: Coords, b: Coords): number => {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
