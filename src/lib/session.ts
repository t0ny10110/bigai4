// Mock-OTP session: stores the current profile id in localStorage.
const KEY = "quickgig.profile_id";

export const getProfileId = (): string | null =>
  typeof window === "undefined" ? null : localStorage.getItem(KEY);

export const setProfileId = (id: string) => localStorage.setItem(KEY, id);

export const clearProfileId = () => localStorage.removeItem(KEY);

// Mock device location (defaults: Bengaluru). User can grant browser geo for real.
const LOC_KEY = "quickgig.location";
export type Coords = { lat: number; lng: number };
const DEFAULT_COORDS: Coords = { lat: 12.9716, lng: 77.5946 };

export const getMyCoords = (): Coords => {
  try {
    const raw = localStorage.getItem(LOC_KEY);
    if (raw) return JSON.parse(raw) as Coords;
  } catch {}
  return DEFAULT_COORDS;
};

export const setMyCoords = (c: Coords) =>
  localStorage.setItem(LOC_KEY, JSON.stringify(c));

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
