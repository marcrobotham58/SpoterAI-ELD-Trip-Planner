/**
 * Nominatim (OpenStreetMap) API client — no API key required.
 * Browser-side usage: CORS is enabled on nominatim.openstreetmap.org.
 */

const BASE = "https://nominatim.openstreetmap.org";

export interface NominatimSuggestion {
  place_id: string;
  display_name: string;
  lat: string;
  lon: string;
}

/** Forward geocode: query string → list of suggestions */
export async function searchAddress(query: string): Promise<NominatimSuggestion[]> {
  if (!query.trim() || query.length < 3) return [];
  const params = new URLSearchParams({ q: query, format: "json", limit: "6", addressdetails: "0" });
  const res = await fetch(`${BASE}/search?${params}`, {
    headers: { "Accept-Language": "en" },
  });
  if (!res.ok) return [];
  return res.json();
}

/** Reverse geocode: lat/lng → human-readable address */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lng), format: "json" });
  const res = await fetch(`${BASE}/reverse?${params}`, {
    headers: { "Accept-Language": "en" },
  });
  if (!res.ok) return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  const data = await res.json();
  return data.display_name ?? `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}
